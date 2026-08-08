require("dotenv").config();

const express = require("express");
const http = require("http");

const config = require("./config/config");
const connectDB = require("./config/database");
const endpoints = require("./endpoints");

const timezone = require("./middlewares/timezone");
const globalErrorHandler = require("./middlewares/globalErrorHandler");

const app = express();
const server = http.createServer(app);

const PORT = config.port || 3000;

// ===========================
// Middleware
// ===========================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.set("trust proxy", 1);

app.use(timezone);

// ===========================
// Routes
// ===========================
app.use(endpoints);

// ===========================
// Global Error Handler
// ===========================
app.use(globalErrorHandler);

// ===========================
// Connect to MongoDB
// ===========================
connectDB()
  .then(() => {
    console.log("✅ MongoDB connected");

    server.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err);
  });
