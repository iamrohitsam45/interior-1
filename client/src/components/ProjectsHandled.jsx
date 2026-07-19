const PROJECTS = [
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
];

export default function ProjectsHandled() {
  return (
    <section id="projects" className="section projects">
      <div className="section-head">
        <div>
          <span className="eyebrow">Projects Handled</span>
          <h2 className="section-title">A running log, not a highlight reel.</h2>
        </div>
        <p className="section-sub">Every project we take on is logged here — including the small ones.</p>
      </div>

      <div className="projects__list">
        {PROJECTS.map((p) => (
          <article className="project-row" key={p.n}>
            <span className="project-row__n">{p.n}</span>
            <div className="project-row__media">
              <img src={p.img} alt={`${p.name} interior`} loading="lazy" />
            </div>
            <div className="project-row__body">
              <div className="project-row__meta">
                <span>{p.type}</span>
                <span>{p.year}</span>
              </div>
              <h3>{p.name}</h3>
              <p>{p.desc}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
