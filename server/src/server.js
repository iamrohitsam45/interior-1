import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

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
const NODE_ENV = process.env.NODE_ENV || "development";
const LOCAL_MONGO_URI = "mongodb+srv://imrohitsampannavar_db_user:rohit45@cluster0.eumsjxv.mongodb.net/?appName=Cluster0";
const MONGO_URI = process.env.MONGO_URI || (NODE_ENV === "production" ? "" : LOCAL_MONGO_URI);

if (!MONGO_URI) {
  console.error("MONGO_URI environment variable is missing.");
  console.error("Set MONGO_URI in Render environment variables before deploying the server.");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_ROOT = path.resolve(__dirname, "..");
const UPLOAD_IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);

const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://interior-1.onrender.com",
  "https://interior-1-new.onrender.com",
];

const allowedOrigins = [
  ...DEFAULT_ALLOWED_ORIGINS,
  ...(process.env.CLIENT_URL || "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
].map((origin) => origin.replace(/\/+$/, ""));

const allowedOriginSet = new Set(allowedOrigins);

console.log("Allowed CORS origins:", [...allowedOriginSet]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOriginSet.has(origin)) {
        return callback(null, true);
      }

      console.warn("CORS rejected origin:", origin);
      return callback(new Error(`CORS: origin not allowed (${origin})`));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev"));

app.use("/uploads", (req, res, next) => {
  if (!UPLOAD_IMAGE_EXTENSIONS.has(path.extname(req.path).toLowerCase())) {
    return res.status(404).json({ error: "File not found." });
  }
  return next();
}, express.static(path.join(SERVER_ROOT, "uploads")));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Interior Design API is running successfully.",
    version: "1.0.0",
    health: "/api/health",
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    status: "OK",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/gallery", galleryRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/pricing", pricingRoutes);
app.use("/api/projects", projectsRoutes);
app.use("/api/auth", authRoutes);

app.use(notFound);
app.use(errorHandler);

let server;

async function start() {
  try {
    registerConnectionEvents();
    await connectDB(MONGO_URI);

    server = app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Local: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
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
    console.log("Server stopped.");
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
