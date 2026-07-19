import mongoose from "mongoose";

const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "name is required"], trim: true },
    email: {
      type: String,
      required: [true, "email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "email is invalid"],
    },
    space: {
      type: String,
      enum: ["Home", "Office", "Café / Restaurant", "Retail", "Other"],
      default: "Home",
    },
    message: { type: String, required: [true, "message is required"], trim: true },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
  },
  { timestamps: true }
);

export default mongoose.model("ContactMessage", contactMessageSchema);
