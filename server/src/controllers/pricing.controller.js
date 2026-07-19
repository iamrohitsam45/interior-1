import PricingContent from "../models/PricingContent.js";

export async function getPricingContent(req, res, next) {
  try {
    let content = await PricingContent.findOne().sort({ createdAt: -1 });

    if (!content) {
      content = await PricingContent.create({
        eyebrow: "Planning & Pricing",
        heading: "Three ways to bring us in, priced plainly.",
        subtext: "Every plan starts with a site measure. What changes is how much of the build we carry for you.",
        plans: [
          {
            name: "Consult",
            price: "₹15,000",
            unit: "flat",
            tag: "01",
            desc: "A single working session for a room that just needs direction.",
            items: ["90-minute in-home walkthrough", "Furniture layout sketch", "Shoppable materials list", "Follow-up call"],
          },
          {
            name: "Room Plan",
            price: "₹85,000",
            unit: "per room",
            tag: "02",
            desc: "Full design and sourcing for one space, drawn and specified.",
            items: ["Measured floor plan & elevations", "3D concept views", "Full furniture & finish sourcing", "2 rounds of revisions", "Vendor coordination"],
            featured: true,
          },
          {
            name: "Full Residence",
            price: "Custom",
            unit: "quoted",
            tag: "03",
            desc: "End-to-end planning and execution across an entire home.",
            items: ["Whole-home spatial plan", "Structural & lighting coordination", "On-site project management", "Dedicated designer + weekly reviews"],
          },
        ],
      });
    }

    res.json(content);
  } catch (err) {
    next(err);
  }
}

export async function updatePricingContent(req, res, next) {
  try {
    const role = String(req.get("x-user-role") || "").toLowerCase();
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({ error: "Admin or manager access required." });
    }

    const payload = req.body || {};

    const content = await PricingContent.findOneAndUpdate(
      {},
      {
        $set: {
          eyebrow: payload.eyebrow || "Planning & Pricing",
          heading: payload.heading || "Three ways to bring us in, priced plainly.",
          subtext: payload.subtext || "Every plan starts with a site measure. What changes is how much of the build we carry for you.",
          plans: payload.plans || [],
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(content);
  } catch (err) {
    next(err);
  }
}
