import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { api, hasContentEditAccess } from "../lib/api";

const defaultContent = {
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

export default function ProjectsHandled() {
  const [content, setContent] = useState(defaultContent);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [canEdit, setCanEdit] = useState(hasContentEditAccess());

  useEffect(() => {
    async function loadContent() {
      try {
        const data = await api.getProjectsContent();
        setContent({
          ...defaultContent,
          ...data,
          projects: data.projects?.length
            ? data.projects
            : defaultContent.projects,
        });
      } catch (err) {
        const msg = err.message || "Could not load projects data.";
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

  const updateField = (field, value) =>
    setContent((current) => ({ ...current, [field]: value }));

  const updateProject = (index, field, value) =>
    setContent((current) => ({
      ...current,
      projects: current.projects.map((project, projectIndex) =>
        projectIndex === index ? { ...project, [field]: value } : project
      ),
    }));

  const addProject = () => {
    setContent((current) => ({
      ...current,
      projects: [
        ...current.projects,
        {
          n: `${current.projects.length + 1}`.padStart(2, "0"),
          name: "New Project",
          type: "New place",
          year: "2026",
          desc: "Add a short project description here.",
          img: "",
        },
      ],
    }));
    toast.info("New project added", { theme: getToastTheme() });
  };

  const removeProject = (index) => {
    const name = content.projects[index]?.name || "Project";
    setContent((current) => ({
      ...current,
      projects: current.projects.filter(
        (_, projectIndex) => projectIndex !== index
      ),
    }));
    toast.success(`“${name}” removed`, { theme: getToastTheme() });
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage("");

    try {
      await api.updateProjectsContent(content);
      setEditing(false);
      setStatusMessage("Projects updated.");
      toast.success("Projects saved successfully", {
        theme: getToastTheme(),
      });
    } catch (err) {
      const msg = err.message || "Could not save projects.";
      setStatusMessage(msg);
      toast.error(msg, { theme: getToastTheme() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="projects" className="section projects">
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
          <span className="eyebrow">
            {editing ? (
              <input
                className="pricing__input pricing__input--eyebrow"
                value={content.eyebrow}
                onChange={(e) => updateField("eyebrow", e.target.value)}
              />
            ) : (
              content.eyebrow
            )}
          </span>
          <h2 className="section-title">
            {editing ? (
              <input
                className="pricing__input pricing__input--title"
                value={content.heading}
                onChange={(e) => updateField("heading", e.target.value)}
              />
            ) : (
              content.heading
            )}
          </h2>
        </div>

        <div className="pricing__actions">
          <button
            className="btn"
            type="button"
            onClick={() => setEditing((value) => !value)}
            disabled={!canEdit}
          >
            {editing
              ? "Cancel"
              : canEdit
              ? "Edit projects"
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
        <p className="gallery__status">Loading projects content…</p>
      )}

      {editing ? (
        <div className="pricing__editor">
          <label className="pricing__field">
            <span>Intro Copy</span>
            <textarea
              className="pricing__textarea"
              value={content.subtext}
              onChange={(e) => updateField("subtext", e.target.value)}
            />
          </label>

          <div className="pricing__editor__plans">
            {(content.projects || []).map((project, index) => (
              <div
                className="pricing__editor__plan"
                key={`${project.name}-${index}`}
              >
                <div className="pricing__editor__plan-head">
                  <h3>Project #{index + 1}</h3>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => removeProject(index)}
                  >
                    Remove
                  </button>
                </div>

                <label className="pricing__field">
                  <span>Number</span>
                  <input
                    className="pricing__input"
                    value={project.n}
                    onChange={(e) => updateProject(index, "n", e.target.value)}
                  />
                </label>

                <label className="pricing__field">
                  <span>Name</span>
                  <input
                    className="pricing__input"
                    value={project.name}
                    onChange={(e) =>
                      updateProject(index, "name", e.target.value)
                    }
                  />
                </label>

                <label className="pricing__field">
                  <span>Type</span>
                  <input
                    className="pricing__input"
                    value={project.type}
                    onChange={(e) =>
                      updateProject(index, "type", e.target.value)
                    }
                  />
                </label>

                <label className="pricing__field">
                  <span>Year</span>
                  <input
                    className="pricing__input"
                    value={project.year}
                    onChange={(e) =>
                      updateProject(index, "year", e.target.value)
                    }
                  />
                </label>

                <label className="pricing__field">
                  <span>Image URL</span>
                  <input
                    className="pricing__input"
                    value={project.img}
                    onChange={(e) =>
                      updateProject(index, "img", e.target.value)
                    }
                  />
                </label>

                <label className="pricing__field">
                  <span>Description</span>
                  <textarea
                    className="pricing__textarea"
                    value={project.desc}
                    onChange={(e) =>
                      updateProject(index, "desc", e.target.value)
                    }
                  />
                </label>
              </div>
            ))}
          </div>

          <button className="btn" type="button" onClick={addProject}>
            Add project
          </button>
        </div>
      ) : (
        <>
          <p className="section-sub">{content.subtext}</p>
          <div className="projects__list">
            {(content.projects || []).map((project) => (
              <article
                className="project-row"
                key={`${project.name}-${project.n}`}
              >
                <span className="project-row__n">{project.n}</span>
                <div className="project-row__media">
                  <img
                    src={
                      project.img ||
                      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80"
                    }
                    alt={`${project.name} interior`}
                    loading="lazy"
                  />
                </div>
                <div className="project-row__body">
                  <div className="project-row__meta">
                    <span>{project.type}</span>
                    <span>{project.year}</span>
                  </div>
                  <h3>{project.name}</h3>
                  <p>{project.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}