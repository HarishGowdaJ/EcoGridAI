#!/usr/bin/env python3
"""
Monitor the appended CSV forever and trigger training only when
MIN_NEW_ROWS (default 1000) new rows are present since last training.

Usage:
    python ci/monitor_and_train.py

Environment variables (all optional; defaults shown):
    DATA_PATH               -> data/processed_synthetic_data_30days.csv
    METADATA_PATH           -> DevOps/models/metadata.json
    TRAIN_CMD               -> python -m models.train_model --data data/processed_synthetic_data_30days.csv --target co2_emission --out_dir DevOps/models --model_name model.pkl
    CHECK_INTERVAL          -> 60            (seconds between checks)
    MIN_NEW_ROWS            -> 1000
    FILE_SIZE_STABLE_ROUNDS -> 3
    FILE_SIZE_SLEEP         -> 1
    COMMIT_MODEL            -> false         (if true, script will git add/commit/push model & metadata with [skip ci])
    GIT_PUSH_BRANCH         -> main          (branch to push to)
    LOG_PATH                -> (stdout)
"""

import os
import sys
import time
import subprocess
import json
import signal
import tempfile
from datetime import datetime, timezone
from pathlib import Path

# --- Config (override with env vars) ---
DATA_PATH = os.environ.get("DATA_PATH", "data/processed_synthetic_data_30days.csv")
METADATA_PATH = os.environ.get("METADATA_PATH", "DevOps/models/metadata.json")
TRAIN_CMD = os.environ.get("TRAIN_CMD",
                           "python -m models.train_model --data data/processed_synthetic_data_30days.csv --target co2_emission --out_dir DevOps/models --model_name model.pkl")
CHECK_INTERVAL = int(os.environ.get("CHECK_INTERVAL", "60"))  # seconds
MIN_NEW_ROWS = int(os.environ.get("MIN_NEW_ROWS", "1000"))
FILE_SIZE_STABLE_ROUNDS = int(os.environ.get("FILE_SIZE_STABLE_ROUNDS", "3"))
FILE_SIZE_SLEEP = int(os.environ.get("FILE_SIZE_SLEEP", "1"))
COMMIT_MODEL = os.environ.get("COMMIT_MODEL", "false").lower() in ("1", "true", "yes")
GIT_PUSH_BRANCH = os.environ.get("GIT_PUSH_BRANCH", "main")
LOG_PATH = os.environ.get("LOG_PATH", "")  # empty -> stdout

MODEL_PATH = "DevOps/models/model.pkl"

# graceful shutdown flag
RUNNING = True

def log(*parts, level="INFO"):
    ts = datetime.now(timezone.utc).astimezone().isoformat()
    msg = " ".join(str(p) for p in parts)
    out = f"{ts} [{level}] {msg}"
    if LOG_PATH:
        with open(LOG_PATH, "a") as f:
            f.write(out + "\n")
    else:
        print(out, flush=True)

def read_metadata(path):
    try:
        if not os.path.exists(path):
            return {"last_trained_at": "1970-01-01T00:00:00Z", "last_row_count": 0, "last_trained_commit": ""}
        with open(path, "r") as f:
            return json.load(f)
    except Exception as e:
        log("Failed to read metadata, returning defaults:", e, level="WARN")
        return {"last_trained_at": "1970-01-01T00:00:00Z", "last_row_count": 0, "last_trained_commit": ""}

def write_metadata_atomic(path, meta):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmpfd, tmpname = tempfile.mkstemp(prefix="meta-", dir=os.path.dirname(path))
    try:
        with os.fdopen(tmpfd, "w") as f:
            json.dump(meta, f, indent=2)
        os.replace(tmpname, path)
    except Exception as e:
        log("Failed to write metadata atomically:", e, level="ERROR")
        if os.path.exists(tmpname):
            os.remove(tmpname)
        raise

def get_row_count_file_based(data_path):
    """Count rows by counting newline bytes. Heuristically subtract header if present."""
    # ensure file exists
    if not os.path.exists(data_path):
        raise FileNotFoundError(data_path)
    # stability check: wait until file size is stable across rounds
    last_size = None
    stable_rounds = 0
    for _ in range(FILE_SIZE_STABLE_ROUNDS):
        size = os.path.getsize(data_path)
        if last_size is None or size == last_size:
            stable_rounds += 1
        else:
            stable_rounds = 1
        last_size = size
        if stable_rounds >= FILE_SIZE_STABLE_ROUNDS:
            break
        time.sleep(FILE_SIZE_SLEEP)

    # fast newline count
    nl_count = 0
    with open(data_path, "rb") as f:
        for chunk in iter(lambda: f.read(1024*1024), b""):
            nl_count += chunk.count(b"\n")
    # Determine header: check first line for alphabetic chars and comma
    header_line = ""
    with open(data_path, "r", encoding="utf-8", errors="ignore") as f:
        header_line = f.readline().strip()
    if header_line and any(c.isalpha() for c in header_line) and "," in header_line:
        # subtract header newline
        rows = max(0, nl_count - 1)
    else:
        rows = nl_count
    return rows

def run_train():
    log("Starting training command:", TRAIN_CMD)
    start = time.time()
    rc = subprocess.call(TRAIN_CMD, shell=True)
    elapsed = time.time() - start
    if rc != 0:
        log(f"Training command failed with exit code {rc} (took {elapsed:.1f}s)", level="ERROR")
        raise RuntimeError(f"Training failed: exit {rc}")
    log(f"Training finished successfully (took {elapsed:.1f}s)")

def git_commit_and_push(files, message):
    try:
        log("Committing files:", files)
        subprocess.check_call(["git", "config", "user.email", "monitor@local"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        subprocess.check_call(["git", "config", "user.name", "monitor-bot"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        # git add
        cmd = ["git", "add"] + files
        subprocess.check_call(cmd)
        # commit (may be no changes)
        subprocess.call(["git", "commit", "-m", message])
        # push
        subprocess.check_call(["git", "push", "origin", GIT_PUSH_BRANCH])
        log("Pushed commit to origin/" + GIT_PUSH_BRANCH)
    except subprocess.CalledProcessError as e:
        log("Git commit/push failed:", e, level="ERROR")
        raise

def handle_shutdown(signum, frame):
    global RUNNING
    log(f"Received signal {signum}, shutting down gracefully...")
    RUNNING = False

# register signal handlers
signal.signal(signal.SIGINT, handle_shutdown)
signal.signal(signal.SIGTERM, handle_shutdown)

def main_loop():
    log("Monitor started. Data path:", DATA_PATH, "Metadata path:", METADATA_PATH,
        f"MIN_NEW_ROWS={MIN_NEW_ROWS}", f"CHECK_INTERVAL={CHECK_INTERVAL}s")
    # if metadata absent, it will be created after first successful train
    while RUNNING:
        try:
            meta = read_metadata(METADATA_PATH)
            last_count = int(meta.get("last_row_count", 0))
            # compute current row count
            try:
                current_count = get_row_count_file_based(DATA_PATH)
            except FileNotFoundError:
                log(f"Data file {DATA_PATH} not found. Sleeping {CHECK_INTERVAL}s.")
                time.sleep(CHECK_INTERVAL)
                continue
            except Exception as e:
                log("Error counting rows:", e, level="ERROR")
                time.sleep(CHECK_INTERVAL)
                continue

            new_rows = current_count - last_count
            log(f"Row counts: last={last_count}, current={current_count}, new_rows={new_rows}")

            if new_rows >= MIN_NEW_ROWS:
                # we will attempt training
                log(f"Threshold reached: {new_rows} >= {MIN_NEW_ROWS}. Preparing to train.")
                # verify file stability one more time (short)
                time.sleep(max(FILE_SIZE_SLEEP, 1))
                # run training
                try:
                    run_train()
                except Exception as e:
                    log("Training failed:", e, level="ERROR")
                    # do not update metadata on failure; wait until next check
                    time.sleep(CHECK_INTERVAL)
                    continue

                # update metadata
                meta["last_trained_at"] = datetime.now(timezone.utc).isoformat()
                meta["last_row_count"] = current_count
                # optional last_trained_commit will be set if we can get HEAD
                try:
                    head = subprocess.check_output(["git", "rev-parse", "HEAD"], stderr=subprocess.DEVNULL).decode().strip()
                except Exception:
                    head = ""
                meta["last_trained_commit"] = head
                try:
                    write_metadata_atomic(METADATA_PATH, meta)
                    log("Updated metadata after training.")
                except Exception as e:
                    log("Failed to write metadata:", e, level="ERROR")

                # optionally commit model & metadata back to repo
                if COMMIT_MODEL:
                    try:
                        # commit model + metadata with [skip ci] to avoid CI loops
                        git_commit_and_push([MODEL_PATH, METADATA_PATH],
                                            f"monitor: update trained model (rows={current_count}) [skip ci]")
                    except Exception as e:
                        log("Failed to git commit/push model:", e, level="ERROR")
                else:
                    log("COMMIT_MODEL is false; skipping git commit/push.")

                # After training, short sleep to avoid immediate retrigger if file didn't grow enough
                time.sleep(5)
            else:
                # nothing to do
                time.sleep(CHECK_INTERVAL)
        except Exception as e:
            log("Unexpected error in monitor loop:", e, level="ERROR")
            # backoff a bit on unexpected errors
            time.sleep(max(CHECK_INTERVAL, 10))

    log("Monitor stopped.")

if __name__ == "__main__":
    try:
        main_loop()
    except Exception as e:
        log("Fatal error, exiting:", e, level="ERROR")
        sys.exit(1)
