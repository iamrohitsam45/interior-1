import fs from "fs/promises";
import path from "path";
import GalleryImage from "../models/GalleryImage.js";
import { GALLERY_UPLOAD_DIR } from "../middleware/upload.js";

// POST /api/gallery — multipart/form-data, field name "images" (up to 10)
export async function uploadImages(req, res, next) {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files received. Attach at least one image under the 'images' field." });
    }

    const { alt, category, title } = req.body;

    const docs = await GalleryImage.insertMany(
      req.files.map((file) => ({
        title: title || "",
        alt: alt || file.originalname,
        category: category || "Other",
        filename: file.filename,
        url: `/uploads/gallery/${file.filename}`,
        mimetype: file.mimetype,
        size: file.size,
      }))
    );

    res.status(201).json({ count: docs.length, images: docs });
  } catch (err) {
    next(err);
  }
}

// GET /api/gallery?category=Residential&page=1&limit=20
export async function listImages(req, res, next) {
  try {
    const { category } = req.query;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Number(req.query.limit) || 24, 100);

    const filter = category ? { category } : {};

    const [images, total] = await Promise.all([
      GalleryImage.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      GalleryImage.countDocuments(filter),
    ]);

    res.json({ page, limit, total, images });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/gallery/:id — removes DB record and the file on disk
export async function deleteImage(req, res, next) {
  try {
    const image = await GalleryImage.findByIdAndDelete(req.params.id);
    if (!image) {
      return res.status(404).json({ error: "Image not found." });
    }

    const filePath = path.join(GALLERY_UPLOAD_DIR, image.filename);
    await fs.unlink(filePath).catch((err) => {
      // Missing file on disk shouldn't block the API response — just log it.
      console.warn(`[gallery] could not remove file ${filePath}:`, err.message);
    });

    res.json({ deleted: true, id: image._id });
  } catch (err) {
    next(err);
  }
}
