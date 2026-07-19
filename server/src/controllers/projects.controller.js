import ProjectsContent from "../models/ProjectsContent.js";

export async function getProjectsContent(req, res, next) {
  try {
    let content = await ProjectsContent.findOne().sort({ createdAt: -1 });

    if (!content) {
      content = await ProjectsContent.create({
        eyebrow: "Projects Handled",
        heading: "A running log, not a highlight reel.",
        subtext: "Every project we take on is logged here — including the small ones.",
        projects: [
          {
            n: "01",
            name: "Kadam Residence",
            type: "Full home · Bengaluru",
            year: "2025",
            desc: "A 3-bedroom apartment reworked around a single long sightline from the entry to the balcony garden.",
            img: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=80",
          },
          {
            n: "02",
            name: "Whitegate Café",
            type: "Hospitality · Pune",
            year: "2024",
            desc: "Warm-toned oak and brass fittings for a 40-cover café built inside a converted printing press.",
            img: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80",
          },
          {
            n: "03",
            name: "Alden Loft",
            type: "Studio apartment · Mumbai",
            year: "2024",
            desc: "A 480 sq. ft. loft split into distinct zones without a single new wall.",
            img: "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=900&q=80",
          },
          {
            n: "04",
            name: "Fernbrook Office",
            type: "Commercial · Hyderabad",
            year: "2023",
            desc: "A 22-desk studio designed to feel like a living room, not a floor plate.",
            img: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80",
          },
        ],
      });
    }

    res.json(content);
  } catch (err) {
    next(err);
  }
}

export async function updateProjectsContent(req, res, next) {
  try {
    const role = String(req.get("x-user-role") || "").toLowerCase();
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({ error: "Admin or manager access required." });
    }

    const payload = req.body || {};

    const content = await ProjectsContent.findOneAndUpdate(
      {},
      {
        $set: {
          eyebrow: payload.eyebrow || "Projects Handled",
          heading: payload.heading || "A running log, not a highlight reel.",
          subtext: payload.subtext || "Every project we take on is logged here — including the small ones.",
          projects: payload.projects || [],
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(content);
  } catch (err) {
    next(err);
  }
}
