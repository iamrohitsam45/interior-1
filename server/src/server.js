import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import path from "path";

import { connectDB, registerConnectionEvents, disconnectDB } from "./config/db.js";
import galleryRoutes from "./routes/gallery.routes.js";
import contactRoutes from "./routes/contact.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import pricingRoutes from "./routes/pricing.routes.js";
import projectsRoutes from "./routes/projects.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0";
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const app = express();

app.use(cors({ origin: CLIENT_URL }));
app.use(express.json({ limit: "2mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Serve uploaded images: e.g. GET /uploads/gallery/<file>
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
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
  registerConnectionEvents();
  await connectDB(MONGO_URI);

  server = app.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`);
  });
}

async function shutdown(signal) {
  console.log(`\n[server] ${signal} received, shutting down gracefully...`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  process.exit(0);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("unhandledRejection", (reason) => {
  console.error("[server] unhandled rejection:", reason);
});

start().catch((err) => {
  console.error("[server] failed to start:", err.message);
  process.exit(1);
});
