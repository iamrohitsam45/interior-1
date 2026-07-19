import { useMemo, useState } from "react";

const STYLE_OPTIONS = [
  { id: "minimal", label: "Minimal", accent: "#9AA98B" },
  { id: "luxury", label: "Luxury", accent: "#C6A46B" },
  { id: "warm", label: "Warm", accent: "#8D6A4F" },
];

const ROOM_PRESETS = [
  { id: "living", title: "Living Room", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80" },
  { id: "bedroom", title: "Bedroom", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80" },
  { id: "kitchen", title: "Kitchen", image: "https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80" },
];

const ICON_SETS = {
  classic: ["🛋️", "🪑", "💡", "🪴", "🧺", "🖼️"],
  bold: ["🪞", "🧱", "🪟", "🪴", "🧵", "✨"],
  modern: ["📐", "🪵", "💧", "🌿", "☁️", "🕯️"],
};

const VIEW_OPTIONS = ["Mood Board", "Client Preview", "Material Focus"];

export default function InteriorDesignStudio({ onBack }) {
  const [selectedStyle, setSelectedStyle] = useState("minimal");
  const [selectedPreset, setSelectedPreset] = useState("living");
  const [background, setBackground] = useState("linen");
  const [backgroundColor, setBackgroundColor] = useState("#f5efe8");
  const [accentColor, setAccentColor] = useState("#8D6A4F");
  const [iconSet, setIconSet] = useState("classic");
  const [viewMode, setViewMode] = useState("Mood Board");
  const [notes, setNotes] = useState("Layer soft lighting, sculptural seating, and earthy textures.");

  const activeStyle = useMemo(() => STYLE_OPTIONS.find((option) => option.id === selectedStyle) || STYLE_OPTIONS[0], [selectedStyle]);
  const activePreset = useMemo(() => ROOM_PRESETS.find((preset) => preset.id === selectedPreset) || ROOM_PRESETS[0], [selectedPreset]);
  const currentIcons = ICON_SETS[iconSet] || ICON_SETS.classic;

  return (
    <section className="studio-page">
      <div className="studio-page__hero">
        <div>
          <p className="eyebrow">Interior Design Studio</p>
          <h1>Shape the mood of a room before it is built.</h1>
          <p className="section-sub">Blend palettes, materials, lighting, and iconography in a dedicated canvas that feels ready for client review.</p>
        </div>
        <button type="button" className="btn primary" onClick={onBack}>Back to Home</button>
      </div>

      <div className="studio-page__grid">
        <div className="studio-card studio-card--controls">
          <div className="studio-card__header">
            <h3>Customize the concept</h3>
            <p>Switch the style, background, and room story in one place.</p>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Design language</label>
            <div className="studio-pills">
              {STYLE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={`studio-pill ${selectedStyle === option.id ? "studio-pill--active" : ""}`}
                  onClick={() => setSelectedStyle(option.id)}
                  style={{ borderColor: selectedStyle === option.id ? option.accent : undefined }}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Room preset</label>
            <div className="studio-pills">
              {ROOM_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`studio-pill ${selectedPreset === preset.id ? "studio-pill--active" : ""}`}
                  onClick={() => setSelectedPreset(preset.id)}
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Background mood</label>
            <select value={background} onChange={(event) => setBackground(event.target.value)} className="studio-select">
              <option value="linen">Linen warm</option>
              <option value="stone">Stone calm</option>
              <option value="oak">Oak rich</option>
            </select>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Background color</label>
            <input type="color" value={backgroundColor} onChange={(event) => setBackgroundColor(event.target.value)} className="studio-color" />
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Accent color</label>
            <input type="color" value={accentColor} onChange={(event) => setAccentColor(event.target.value)} className="studio-color" />
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Icon set</label>
            <div className="studio-pills">
              {Object.keys(ICON_SETS).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`studio-pill ${iconSet === key ? "studio-pill--active" : ""}`}
                  onClick={() => setIconSet(key)}
                >
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">View mode</label>
            <div className="studio-pills">
              {VIEW_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`studio-pill ${viewMode === option ? "studio-pill--active" : ""}`}
                  onClick={() => setViewMode(option)}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="studio-group">
            <label className="studio-group__label">Designer notes</label>
            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} className="studio-textarea" rows={4} />
          </div>
        </div>

        <div className="studio-card studio-card--visual">
          <div className="studio-visual" style={{ background: `linear-gradient(135deg, ${backgroundColor}, ${accentColor}22)` }}>
            <div className="studio-visual__panel" style={{ borderColor: accentColor }}>
              <div className="studio-visual__header">
                <span className="studio-badge" style={{ background: `${accentColor}22`, color: accentColor }}>{viewMode}</span>
                <h4>{activePreset.title}</h4>
              </div>
              <img src={activePreset.image} alt={activePreset.title} />
              <div className="studio-visual__footer">
                <div className="studio-icons">
                  {currentIcons.map((icon) => (
                    <span key={icon} className="studio-icon">{icon}</span>
                  ))}
                </div>
                <p>{notes}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
