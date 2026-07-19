const CLIENTS = [
  "Marlowe & Finch", "Cedar House Hotels", "Nordvale Homes", "The Attic Co.",
  "Birchwood Realty", "Alden Interiors Group", "Loam Living", "Perch Residences",
];

export default function ClientLogos() {
  return (
    <section className="clients">
      <div className="clients__inner">
        <span className="clients__label">Trusted for spaces at</span>
        <div className="clients__row" role="list">
          {CLIENTS.map((c) => (
            <span className="clients__item" role="listitem" key={c}>{c}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
