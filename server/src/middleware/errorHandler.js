import multer from "multer";

export function notFound(req, res, _next) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? `File too large. Max size is ${process.env.MAX_FILE_SIZE_MB || 5}MB.`
        : err.message;
    return res.status(400).json({ error: message });
  }

  if (err?.name === "ValidationError") {
    return res.status(400).json({ error: err.message });
  }

  console.error("[error]", err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || "Something went wrong on our end." });
}
