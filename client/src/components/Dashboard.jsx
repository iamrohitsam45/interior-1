const STATS = [
  { label: "Projects delivered", value: "214", note: "since 2016" },
  { label: "Sq. ft. designed", value: "1.2M", note: "residential + commercial" },
  { label: "Avg. timeline", value: "11", note: "weeks, concept to install" },
  { label: "Client rating", value: "4.9", note: "out of 5, 180 reviews" },
];

const YEARS = [
  { y: "2021", v: 28 }, { y: "2022", v: 41 }, { y: "2023", v: 47 },
  { y: "2024", v: 55 }, { y: "2025", v: 61 }, { y: "2026", v: 34 },
];
const maxV = Math.max(...YEARS.map((d) => d.v));

const SPLIT = [
  { label: "Residential", pct: 58, color: "var(--brass)" },
  { label: "Hospitality", pct: 24, color: "var(--sage)" },
  { label: "Commercial", pct: 18, color: "var(--ink-soft)" },
];

export default function Dashboard() {
  let acc = 0;
  const gradientStops = SPLIT.map((s) => {
    const start = acc;
    acc += s.pct;
    return `${s.color} ${start}% ${acc}%`;
  }).join(", ");

  return (
    <section id="dashboard" className="section dashboard">
      <div className="section-head">
        <div>
          <span className="eyebrow">Studio Dashboard</span>
          <h2 className="section-title">Where the practice stands, in real numbers.</h2>
        </div>
        <p className="section-sub">Pulled from our project log every quarter — no rounding up.</p>
      </div>

      <div className="dashboard__stats">
        {STATS.map((s) => (
          <div className="stat-card" key={s.label}>
            <span className="stat-card__value">{s.value}</span>
            <span className="stat-card__label">{s.label}</span>
            <span className="stat-card__note">{s.note}</span>
          </div>
        ))}
      </div>

      <div className="dashboard__panels">
        <div className="panel">
          <div className="panel__head">
            <h3>Projects handled / year</h3>
            <span className="eyebrow" style={{ fontSize: "0.65rem" }}>2021–2026</span>
          </div>
          <div className="bar-chart">
            {YEARS.map((d) => (
              <div className="bar-chart__col" key={d.y}>
                <div className="bar-chart__track">
                  <div className="bar-chart__fill" style={{ height: `${(d.v / maxV) * 100}%` }} />
                </div>
                <span className="bar-chart__value">{d.v}</span>
                <span className="bar-chart__year">{d.y}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel panel--split">
          <div className="panel__head">
            <h3>Work by category</h3>
          </div>
          <div className="donut-wrap">
            <div className="donut" style={{ background: `conic-gradient(${gradientStops})` }}>
              <div className="donut__hole">
                <span>214</span>
                <small>projects</small>
              </div>
            </div>
            <ul className="donut__legend">
              {SPLIT.map((s) => (
                <li key={s.label}>
                  <i style={{ background: s.color }} />
                  {s.label} <b>{s.pct}%</b>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
