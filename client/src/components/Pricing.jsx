const PLANS = [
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
];

export default function Pricing() {
  return (
    <section id="pricing" className="section pricing">
      <div className="section-head">
        <div>
          <span className="eyebrow">Planning &amp; Pricing</span>
          <h2 className="section-title">Three ways to bring us in, priced plainly.</h2>
        </div>
        <p className="section-sub">Every plan starts with a site measure. What changes is how much of the build we carry for you.</p>
      </div>

      <div className="pricing__grid">
        {PLANS.map((p) => (
          <div className={`price-card ${p.featured ? "price-card--featured" : ""}`} key={p.name}>
            <div className="price-card__top">
              <span className="price-card__tag">{p.tag}</span>
              {p.featured && <span className="price-card__badge">Most booked</span>}
            </div>
            <h3 className="price-card__name">{p.name}</h3>
            <p className="price-card__desc">{p.desc}</p>
            <div className="price-card__price">
              <span>{p.price}</span>
              <small>{p.unit}</small>
            </div>
            <ul className="price-card__list">
              {p.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
            <a href="#contact" className={`btn ${p.featured ? "primary" : ""}`}>Choose {p.name}</a>
          </div>
        ))}
      </div>
    </section>
  );
}
