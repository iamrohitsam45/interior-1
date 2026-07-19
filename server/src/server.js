import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";

import {
  connectDB,
  registerConnectionEvents,
  disconnectDB,
} from "./config/db.js";

import galleryRoutes from "./routes/gallery.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import pricingRoutes from "./routes/pricing.routes.js";
import projectsRoutes from "./routes/projects.routes.js";
import authRoutes from "./routes/auth.routes.js";

import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();

const PORT = process.env.PORT || 5000;

// ✅ FIXED: use the real env var instead of a hardcoded string
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI environment variable is missing.");
  process.exit(1);
}

// Allowed frontend URLs
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean);

console.log("✅ Allowed CORS origins:", allowedOrigins);

// Middleware
app.use(
  cors({
    origin(origin, callback) {
      // Allow Postman/server-to-server requests (no origin header)
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // ✅ Log rejected origins so you can see mismatches in Render logs
      console.log("❌ CORS rejected origin:", origin, "Allowed:", allowedOrigins);
      return callback(new Error("CORS: Origin not allowed"));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(
  morgan(process.env.NODE_ENV === "production" ? "combined" : "dev")
);

// Static files
app.use("/uploads", express.static(path.resolve("uploads")));

// Root Route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 Interior Design API is running successfully.",
    version: "1.0.0",
    health: "/api/health",
  });
});

// Health Check
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use("/api/gallery", galleryRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/pricing", pricingRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/auth", authRoutes);

// 404 Handler
app.use(notFound);

// Error Handler
app.use(errorHandler);

let server;

async function start() {
  try {
    registerConnectionEvents();

    await connectDB(MONGO_URI);

    server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🌐 Local: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Failed to start server:", err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n${signal} received. Shutting down...`);

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }

    await disconnectDB();

    console.log(" Server stopped.");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

start();