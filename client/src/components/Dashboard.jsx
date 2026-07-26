import { useEffect, useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { api, hasContentEditAccess } from "../lib/api";

const defaultContent = {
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
  headline: "Where the practice stands, in real numbers.",
  subtext: "Pulled from our project log every quarter — no rounding up.",
  yearsLabel: "2021–2026",
  projectsLabel: "Projects handled / year",
  categoriesLabel: "Work by category",
  projectsCount: 214,
};

function getToastTheme() {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light") return "light";
  if (attr === "dark") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export default function Dashboard() {
  const [content, setContent] = useState(defaultContent);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [canEdit, setCanEdit] = useState(hasContentEditAccess());

  useEffect(() => {
    async function loadContent() {
      try {
        const data = await api.getDashboardContent();
        setContent({ ...defaultContent, ...data });
      } catch (err) {
        const msg = err.message || "Could not load dashboard data.";
        setStatusMessage(msg);
        toast.error(msg, { theme: getToastTheme() });
      } finally {
        setLoading(false);
      }
    }

    loadContent();
  }, []);

  useEffect(() => {
    const syncAccess = () => setCanEdit(hasContentEditAccess());
    syncAccess();
    window.addEventListener("storage", syncAccess);
    window.addEventListener("popstate", syncAccess);
    return () => {
      window.removeEventListener("storage", syncAccess);
      window.removeEventListener("popstate", syncAccess);
    };
  }, []);

  useEffect(() => {
    if (!canEdit) setEditing(false);
  }, [canEdit]);

  const maxV = useMemo(
    () => Math.max(...(content.years || []).map((d) => Number(d.v) || 0), 1),
    [content.years]
  );

  let acc = 0;
  const gradientStops = (content.split || [])
    .map((s) => {
      const start = acc;
      acc += Number(s.pct) || 0;
      return `${s.color || "var(--brass)"} ${start}% ${acc}%`;
    })
    .join(", ");

  const updateField = (field, value) =>
    setContent((current) => ({ ...current, [field]: value }));

  const updateStat = (index, field, value) =>
    setContent((current) => ({
      ...current,
      stats: current.stats.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }));

  const updateYear = (index, field, value) =>
    setContent((current) => ({
      ...current,
      years: current.years.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: field === "v" ? Number(value) : value }
          : item
      ),
    }));

  const updateSplit = (index, field, value) =>
    setContent((current) => ({
      ...current,
      split: current.split.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: field === "pct" ? Number(value) : value }
          : item
      ),
    }));

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage("");

    try {
      await api.updateDashboardContent(content);
      setEditing(false);
      setStatusMessage("Dashboard updated.");
      toast.success("Dashboard saved successfully", {
        theme: getToastTheme(),
      });
    } catch (err) {
      const msg = err.message || "Could not save dashboard.";
      setStatusMessage(msg);
      toast.error(msg, { theme: getToastTheme() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="dashboard" className="section dashboard">
      <ToastContainer
        position="bottom-right"
        autoClose={3200}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={getToastTheme()}
        toastStyle={{
          fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
          fontSize: "0.9rem",
          borderRadius: "10px",
        }}
      />

      <div className="section-head">
        <div>
          <span className="eyebrow">Studio Dashboard</span>
          <h2 className="section-title">
            {editing ? (
              <input
                className="dashboard__input dashboard__input--title"
                value={content.headline}
                onChange={(e) => updateField("headline", e.target.value)}
              />
            ) : (
              content.headline
            )}
          </h2>
        </div>

        <div className="dashboard__actions">
          <button
            className="btn"
            type="button"
            onClick={() => setEditing((v) => !v)}
            disabled={!canEdit}
          >
            {editing
              ? "Cancel"
              : canEdit
              ? "Edit dashboard"
              : "Admin/manager access"}
          </button>
          {editing && (
            <button
              className="btn primary"
              type="button"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? "Saving..." : "Save changes"}
            </button>
          )}
        </div>
      </div>

      {statusMessage && <p className="dashboard__status">{statusMessage}</p>}
      {!canEdit && !editing && (
        <p className="dashboard__status">
          Admin or manager access is required to edit this section.
        </p>
      )}
      {loading && (
        <p className="gallery__status">Loading dashboard content…</p>
      )}

      <div className="dashboard__stats">
        {(content.stats || []).map((s, index) => (
          <div className="stat-card" key={`${s.label}-${index}`}>
            {editing ? (
              <>
                <input
                  className="dashboard__input"
                  value={s.value}
                  onChange={(e) => updateStat(index, "value", e.target.value)}
                />
                <input
                  className="dashboard__input dashboard__input--label"
                  value={s.label}
                  onChange={(e) => updateStat(index, "label", e.target.value)}
                />
                <input
                  className="dashboard__input"
                  value={s.note}
                  onChange={(e) => updateStat(index, "note", e.target.value)}
                />
              </>
            ) : (
              <>
                <span className="stat-card__value">{s.value}</span>
                <span className="stat-card__label">{s.label}</span>
                <span className="stat-card__note">{s.note}</span>
              </>
            )}
          </div>
        ))}
      </div>

      <div className="dashboard__panels">
        <div className="panel">
          <div className="panel__head">
            <h3>
              {editing ? (
                <input
                  className="dashboard__input dashboard__input--title"
                  value={content.projectsLabel}
                  onChange={(e) =>
                    updateField("projectsLabel", e.target.value)
                  }
                />
              ) : (
                content.projectsLabel
              )}
            </h3>
            <span className="eyebrow" style={{ fontSize: "0.65rem" }}>
              {editing ? (
                <input
                  className="dashboard__input dashboard__input--year"
                  value={content.yearsLabel}
                  onChange={(e) => updateField("yearsLabel", e.target.value)}
                />
              ) : (
                content.yearsLabel
              )}
            </span>
          </div>

          <div className="bar-chart">
            {(content.years || []).map((d, index) => (
              <div className="bar-chart__col" key={`${d.y}-${index}`}>
                <div className="bar-chart__track">
                  {editing ? (
                    <input
                      className="dashboard__input dashboard__input--bar"
                      type="number"
                      value={d.v}
                      onChange={(e) => updateYear(index, "v", e.target.value)}
                    />
                  ) : (
                    <div
                      className="bar-chart__fill"
                      style={{
                        height: `${(Number(d.v) / maxV) * 100}%`,
                      }}
                    />
                  )}
                </div>
                {editing ? (
                  <input
                    className="dashboard__input dashboard__input--year"
                    value={d.y}
                    onChange={(e) => updateYear(index, "y", e.target.value)}
                  />
                ) : (
                  <>
                    <span className="bar-chart__value">{d.v}</span>
                    <span className="bar-chart__year">{d.y}</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="panel panel--split">
          <div className="panel__head">
            <h3>
              {editing ? (
                <input
                  className="dashboard__input dashboard__input--title"
                  value={content.categoriesLabel}
                  onChange={(e) =>
                    updateField("categoriesLabel", e.target.value)
                  }
                />
              ) : (
                content.categoriesLabel
              )}
            </h3>
          </div>

          <div className="donut-wrap">
            <div
              className="donut"
              style={{ background: `conic-gradient(${gradientStops})` }}
            >
              <div className="donut__hole">
                <span>
                  {editing ? (
                    <input
                      className="dashboard__input dashboard__input--tiny"
                      type="number"
                      value={content.projectsCount}
                      onChange={(e) =>
                        updateField("projectsCount", Number(e.target.value))
                      }
                    />
                  ) : (
                    content.projectsCount
                  )}
                </span>
                <small>projects</small>
              </div>
            </div>

            <ul className="donut__legend">
              {(content.split || []).map((s, index) => (
                <li key={`${s.label}-${index}`}>
                  {editing ? (
                    <>
                      <input
                        className="dashboard__input dashboard__input--legend"
                        value={s.label}
                        onChange={(e) =>
                          updateSplit(index, "label", e.target.value)
                        }
                      />
                      <input
                        className="dashboard__input dashboard__input--legend"
                        type="number"
                        value={s.pct}
                        onChange={(e) =>
                          updateSplit(index, "pct", e.target.value)
                        }
                      />
                      <input
                        className="dashboard__input dashboard__input--legend"
                        value={s.color}
                        onChange={(e) =>
                          updateSplit(index, "color", e.target.value)
                        }
                      />
                    </>
                  ) : (
                    <>
                      <i style={{ background: s.color }} />
                      {s.label} <b>{s.pct}%</b>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}