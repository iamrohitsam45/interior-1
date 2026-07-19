import mongoose from "mongoose";

const galleryImageSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "" },
    alt: { type: String, trim: true, required: [true, "alt text is required"] },
    category: {
      type: String,
      enum: ["Residential", "Hospitality", "Commercial", "Other"],
      default: "Other",
    },
    filename: { type: String, required: true }, // name on disk
    url: { type: String, required: true }, // public path e.g. /uploads/gallery/xyz.jpg
    mimetype: { type: String, required: true },
    size: { type: Number, required: true }, // bytes
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("GalleryImage", galleryImageSchema);
