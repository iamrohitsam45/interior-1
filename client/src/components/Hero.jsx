import Hero3D from "./Hero3D";

export default function Hero() {
  return (
    <section id="home" className="hero">
      <Hero3D />
      <div className="hero__scrim" />
      <div className="hero__content">
        <span className="eyebrow" style={{ color: "var(--brass-bright)" }}>Interior Design &amp; Spatial Planning</span>
        <h1 className="hero__title">
          Rooms drafted<br />around how<br /><em>you</em> actually live.
        </h1>
        <p className="hero__sub">
          Sarvah &nbsp;Interior and Infrastructure plans, sources and builds interiors end to end —
          from the first measured sketch to the last placed cushion.
          Drag your cursor across the blueprint above; it's how we start every room.
        </p>
        <div className="hero__actions">
          <a href="#contact" className="btn primary">Start a project</a>
          <a href="#gallery" className="btn">View the gallery</a>
        </div>
      </div>
      <div className="hero__scroll" aria-hidden="true">
        <span>Scroll</span>
        <div className="hero__scroll-line" />
      </div>
    </section>
  );
}
