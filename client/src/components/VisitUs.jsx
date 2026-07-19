export default function VisitUs() {
  return (
    <section id="visit" className="visit">
      <div className="visit__inner">
        <div className="visit__text">
          <span className="eyebrow" style={{ color: "var(--brass-bright)" }}>Visit Us</span>
          <h2 className="section-title" style={{ color: "var(--paper)" }}>
            The studio doubles as a materials library — come touch things.
          </h2>
          <address>
            14 Kasturba Cross Road, Ashok Nagar<br />
            Bengaluru, Karnataka 560025
          </address>
          <a className="btn primary" href="https://maps.google.com/?q=Ashok+Nagar+Bengaluru" target="_blank" rel="noreferrer">
            Get directions
          </a>
        </div>
        <div className="visit__map" role="img" aria-label="Stylised map showing the studio location">
          <svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
            <rect width="400" height="300" fill="none" />
            <g stroke="#B8863B" strokeOpacity="0.55" strokeWidth="1">
              <line x1="0" y1="60" x2="400" y2="60" />
              <line x1="0" y1="140" x2="400" y2="140" />
              <line x1="0" y1="220" x2="400" y2="220" />
              <line x1="90" y1="0" x2="90" y2="300" />
              <line x1="210" y1="0" x2="210" y2="300" />
              <line x1="320" y1="0" x2="320" y2="300" />
            </g>
            <path d="M0 180 C 90 160, 140 210, 210 170 S 340 120, 400 150" stroke="#D3A257" strokeWidth="2" fill="none" />
            <circle cx="210" cy="170" r="7" fill="#D3A257" />
            <circle cx="210" cy="170" r="14" fill="none" stroke="#D3A257" strokeWidth="1" opacity="0.6" />
          </svg>
        </div>
      </div>
    </section>
  );
}
