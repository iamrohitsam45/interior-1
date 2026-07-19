import DashboardContent from "../models/DashboardContent.js";

export async function getDashboardContent(req, res, next) {
  try {
    let content = await DashboardContent.findOne().sort({ createdAt: -1 });

    if (!content) {
      content = await DashboardContent.create({
        stats: [
          { label: "Projects delivered", value: "214", note: "since 2016" },
          { label: "Sq. ft. designed", value: "1.2M", note: "residential + commercial" },
          { label: "Avg. timeline", value: "11", note: "weeks, concept to install" },
          { label: "Client rating", value: "4.9", note: "out of 5, 180 reviews" },
        ],
        years: [
          { y: "2021", v: 28 },
          { y: "2022", v: 41 },
          { y: "2023", v: 47 },
          { y: "2024", v: 55 },
          { y: "2025", v: 61 },
          { y: "2026", v: 34 },
        ],
        split: [
          { label: "Residential", pct: 58, color: "var(--brass)" },
          { label: "Hospitality", pct: 24, color: "var(--sage)" },
          { label: "Commercial", pct: 18, color: "var(--ink-soft)" },
        ],
      });
    }

    res.json(content);
  } catch (err) {
    next(err);
  }
}

export async function updateDashboardContent(req, res, next) {
  try {
    const role = String(req.get("x-user-role") || "").toLowerCase();
    if (!["admin", "manager"].includes(role)) {
      return res.status(403).json({ error: "Admin or manager access required." });
    }

    const payload = req.body || {};

    const content = await DashboardContent.findOneAndUpdate(
      {},
      {
        $set: {
          stats: payload.stats || [],
          years: payload.years || [],
          split: payload.split || [],
          headline: payload.headline || "Where the practice stands, in real numbers.",
          subtext: payload.subtext || "Pulled from our project log every quarter — no rounding up.",
          yearsLabel: payload.yearsLabel || "2021–2026",
          projectsLabel: payload.projectsLabel || "Projects handled / year",
          categoriesLabel: payload.categoriesLabel || "Work by category",
          projectsCount: payload.projectsCount ?? 214,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json(content);
  } catch (err) {
    next(err);
  }
}
