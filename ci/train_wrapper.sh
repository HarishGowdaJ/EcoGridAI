#!/usr/bin/env bash
set -euo pipefail


# run this from repo root
python -m pip install --upgrade pip
pip install -r requirements.txt
# (optional) install only CI/test deps if you want a smaller set
# pip install -r requirements-ci.txt


# run the training CLI
python -m models.train_model --data data/processed_synthetic_data_30days.csv --target co2_emission --out_dir DevOps/models --model_name model.pkl