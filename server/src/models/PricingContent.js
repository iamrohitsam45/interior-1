import mongoose from "mongoose";

const pricingContentSchema = new mongoose.Schema(
  {
    heading: { type: String, default: "Three ways to bring us in, priced plainly." },
    subtext: { type: String, default: "Every plan starts with a site measure. What changes is how much of the build we carry for you." },
    eyebrow: { type: String, default: "Planning & Pricing" },
    plans: [
      {
        name: { type: String, required: true },
        price: { type: String, default: "" },
        unit: { type: String, default: "" },
        tag: { type: String, default: "" },
        desc: { type: String, default: "" },
        featured: { type: Boolean, default: false },
        items: [{ type: String }],
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("PricingContent", pricingContentSchema, "pricing_content");
