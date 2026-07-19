import mongoose from "mongoose";

const projectContentSchema = new mongoose.Schema(
  {
    eyebrow: { type: String, default: "Projects Handled" },
    heading: { type: String, default: "A running log, not a highlight reel." },
    subtext: { type: String, default: "Every project we take on is logged here — including the small ones." },
    projects: [
      {
        n: { type: String, default: "01" },
        name: { type: String, default: "Project" },
        type: { type: String, default: "" },
        year: { type: String, default: "" },
        desc: { type: String, default: "" },
        img: { type: String, default: "" },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("ProjectsContent", projectContentSchema, "projects_content");
