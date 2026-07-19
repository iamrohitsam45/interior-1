import { Router } from "express";
import { upload } from "../middleware/upload.js";
import { uploadImages, listImages, deleteImage } from "../controllers/gallery.controller.js";

const router = Router();

router.get("/", listImages);
router.post("/", upload.array("images", 10), uploadImages);
router.delete("/:id", deleteImage);

export default router;
