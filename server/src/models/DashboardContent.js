import mongoose from "mongoose";

const dashboardContentSchema = new mongoose.Schema(
  {
    stats: [
      {
        label: { type: String, required: true },
        value: { type: String, required: true },
        note: { type: String, default: "" },
      },
    ],
    years: [
      {
        y: { type: String, required: true },
        v: { type: Number, required: true },
      },
    ],
    split: [
      {
        label: { type: String, required: true },
        pct: { type: Number, required: true },
        color: { type: String, default: "" },
      },
    ],
    headline: { type: String, default: "Where the practice stands, in real numbers." },
    subtext: { type: String, default: "Pulled from our project log every quarter — no rounding up." },
    yearsLabel: { type: String, default: "2021–2026" },
    projectsLabel: { type: String, default: "Projects handled / year" },
    categoriesLabel: { type: String, default: "Work by category" },
    projectsCount: { type: Number, default: 214 },
  },
  { timestamps: true }
);

export default mongoose.model("DashboardContent", dashboardContentSchema, "dashboard_content");
