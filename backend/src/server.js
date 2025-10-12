// backend/src/server.js
const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;
const PYTHON_URL = process.env.PYTHON_URL || "http://localhost:5050"; // Flask model port

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:5174'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
  });
}

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running",
    backend: "Node",
    python_service: PYTHON_URL,
    timestamp: new Date().toISOString(),
  });
});

// ===== 🧠 FLASK MODEL PROXY =====
app.post("/api/predict", async (req, res) => {
  try {
    const response = await fetch(`${PYTHON_URL}/api/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body),
    });

    if (!response.ok) {
      const errBody = await response.text();
      console.error("❌ Python service error:", errBody);
      return res.status(response.status).json({
        success: false,
        error: "Python service error",
        detail: errBody,
      });
    }

    const data = await response.json();
    return res.json({ success: true, source: "python", ...data });
  } catch (err) {
    console.error("❌ Proxy error:", err.message);
    return res.status(500).json({
      success: false,
      error: "Backend proxy failed",
      detail: err.message,
    });
  }
});

// ===== EXISTING ROUTES =====
let userRoutes, profileRoutes, errorHandler;

try {
  userRoutes = require("./routes/userRoutes");
} catch (error) {
  console.error("❌ Error loading userRoutes:", error.message);
}

try {
  profileRoutes = require("./routes/profileRoutes");
} catch (error) {
  console.error("❌ Error loading profileRoutes:", error.message);
}

try {
  errorHandler = require("./middleware/errorHandler");
} catch (error) {
  console.error("❌ Error loading errorHandler:", error.message);
}

// Register routes
if (userRoutes) app.use("/api/users", userRoutes);
if (profileRoutes) app.use("/api/profile", profileRoutes);

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handler
if (errorHandler) app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend server running at http://localhost:${PORT}`);
  console.log(`🔗 Connected to Flask model at ${PYTHON_URL}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}\n`);
});

module.exports = app;
