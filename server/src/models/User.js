import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    password: { type: String },
    role: { type: String, enum: ["admin", "manager", "viewer"], default: "viewer" },
    googleId: { type: String },
    provider: { type: String, default: "local" },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema, "users");
