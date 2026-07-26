import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { api, hasContentEditAccess } from "../lib/api";

const defaultContent = {
  eyebrow: "Planning & Pricing",
  heading: "Three ways to bring us in, priced plainly.",
  subtext:
    "Every plan starts with a site measure. What changes is how much of the build we carry for you.",
  plans: [
    {
      name: "Consult",
      price: "₹15,000",
      unit: "flat",
      tag: "01",
      desc: "A single working session for a room that just needs direction.",
      items: [
        "90-minute in-home walkthrough",
        "Furniture layout sketch",
        "Shoppable materials list",
        "Follow-up call",
      ],
    },
    {
      name: "Room Plan",
      price: "₹85,000",
      unit: "per room",
      tag: "02",
      desc: "Full design and sourcing for one space, drawn and specified.",
      items: [
        "Measured floor plan & elevations",
        "3D concept views",
        "Full furniture & finish sourcing",
        "2 rounds of revisions",
        "Vendor coordination",
      ],
      featured: true,
    },
    {
      name: "Full Residence",
      price: "Custom",
      unit: "quoted",
      tag: "03",
      desc: "End-to-end planning and execution across an entire home.",
      items: [
        "Whole-home spatial plan",
        "Structural & lighting coordination",
        "On-site project management",
        "Dedicated designer + weekly reviews",
      ],
    },
  ],
};

// Detect current theme for toast styling
function getToastTheme() {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light") return "light";
  if (attr === "dark") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

export default function Pricing() {
  const [content, setContent] = useState(defaultContent);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [canEdit, setCanEdit] = useState(hasContentEditAccess());

  useEffect(() => {
    async function loadContent() {
      try {
        const data = await api.getPricingContent();
        setContent({
          ...defaultContent,
          ...data,
          plans: data.plans?.length ? data.plans : defaultContent.plans,
        });
      } catch (err) {
        const msg = err.message || "Could not load pricing data.";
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
    if (!canEdit) {
      setEditing(false);
    }
  }, [canEdit]);

  const updateField = (field, value) =>
    setContent((current) => ({ ...current, [field]: value }));

  const updatePlan = (index, field, value) =>
    setContent((current) => ({
      ...current,
      plans: current.plans.map((plan, planIndex) =>
        planIndex === index
          ? { ...plan, [field]: field === "featured" ? Boolean(value) : value }
          : plan
      ),
    }));

  const updatePlanItem = (planIndex, itemIndex, value) =>
    setContent((current) => ({
      ...current,
      plans: current.plans.map((plan, currentPlanIndex) =>
        currentPlanIndex === planIndex
          ? {
              ...plan,
              items: plan.items.map((item, currentItemIndex) =>
                currentItemIndex === itemIndex ? value : item
              ),
            }
          : plan
      ),
    }));

  const addPlan = () => {
    setContent((current) => ({
      ...current,
      plans: [
        ...current.plans,
        {
          name: "New Plan",
          price: "Custom",
          unit: "quoted",
          tag: String(current.plans.length + 1).padStart(2, "0"),
          desc: "Describe the offer here.",
          items: ["New deliverable"],
        },
      ],
    }));
    toast.info("New plan added", { theme: getToastTheme() });
  };

  const removePlan = (planIndex) => {
    const planName = content.plans[planIndex]?.name || "Plan";
    setContent((current) => ({
      ...current,
      plans: current.plans.filter(
        (_, currentPlanIndex) => currentPlanIndex !== planIndex
      ),
    }));
    toast.success(`“${planName}” removed`, { theme: getToastTheme() });
  };

  const addPlanItem = (planIndex) => {
    setContent((current) => ({
      ...current,
      plans: current.plans.map((plan, currentPlanIndex) =>
        currentPlanIndex === planIndex
          ? { ...plan, items: [...plan.items, "New bullet"] }
          : plan
      ),
    }));
    toast.info("Item added", { theme: getToastTheme(), autoClose: 1800 });
  };

  const removePlanItem = (planIndex, itemIndex) => {
    setContent((current) => ({
      ...current,
      plans: current.plans.map((plan, currentPlanIndex) =>
        currentPlanIndex === planIndex
          ? {
              ...plan,
              items: plan.items.filter(
                (_, currentItemIndex) => currentItemIndex !== itemIndex
              ),
            }
          : plan
      ),
    }));
    toast.success("Item removed", { theme: getToastTheme(), autoClose: 1800 });
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusMessage("");

    try {
      await api.updatePricingContent(content);
      setEditing(false);
      setStatusMessage("Pricing updated.");
      toast.success("Pricing saved successfully", {
        theme: getToastTheme(),
      });
    } catch (err) {
      const msg = err.message || "Could not save pricing.";
      setStatusMessage(msg);
      toast.error(msg, { theme: getToastTheme() });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section id="pricing" className="section pricing">
      {/* Toast container – theme follows current site theme */}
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
            {editing ? "Cancel" : canEdit ? "Edit pricing" : "Admin/manager access"}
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
      {loading && <p className="gallery__status">Loading pricing content…</p>}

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
            {(content.plans || []).map((plan, index) => (
              <div className="pricing__editor__plan" key={`${plan.name}-${index}`}>
                <div className="pricing__editor__plan-head">
                  <h3>Plan #{index + 1}</h3>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => removePlan(index)}
                  >
                    Remove
                  </button>
                </div>

                <label className="pricing__field">
                  <span>Plan name</span>
                  <input
                    className="pricing__input"
                    value={plan.name}
                    onChange={(e) => updatePlan(index, "name", e.target.value)}
                  />
                </label>

                <label className="pricing__field">
                  <span>Price</span>
                  <input
                    className="pricing__input"
                    value={plan.price}
                    onChange={(e) => updatePlan(index, "price", e.target.value)}
                  />
                </label>

                <label className="pricing__field">
                  <span>Unit</span>
                  <input
                    className="pricing__input"
                    value={plan.unit}
                    onChange={(e) => updatePlan(index, "unit", e.target.value)}
                  />
                </label>

                <label className="pricing__field">
                  <span>Tag</span>
                  <input
                    className="pricing__input"
                    value={plan.tag}
                    onChange={(e) => updatePlan(index, "tag", e.target.value)}
                  />
                </label>

                <label className="pricing__field">
                  <span>Description</span>
                  <textarea
                    className="pricing__textarea"
                    value={plan.desc}
                    onChange={(e) => updatePlan(index, "desc", e.target.value)}
                  />
                </label>

                <label className="pricing__field pricing__field--checkbox">
                  <input
                    type="checkbox"
                    checked={Boolean(plan.featured)}
                    onChange={(e) =>
                      updatePlan(index, "featured", e.target.checked)
                    }
                  />
                  <span>Featured plan</span>
                </label>

                <div className="pricing__field">
                  <span>Items</span>
                  <div className="pricing__items">
                    {(plan.items || []).map((item, itemIndex) => (
                      <div
                        className="pricing__item-row"
                        key={`${item}-${itemIndex}`}
                      >
                        <input
                          className="pricing__input"
                          value={item}
                          onChange={(e) =>
                            updatePlanItem(index, itemIndex, e.target.value)
                          }
                        />
                        <button
                          className="btn"
                          type="button"
                          onClick={() => removePlanItem(index, itemIndex)}
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    className="btn"
                    type="button"
                    onClick={() => addPlanItem(index)}
                  >
                    Add item
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button className="btn" type="button" onClick={addPlan}>
            Add plan
          </button>
        </div>
      ) : (
        <>
          <p className="section-sub">{content.subtext}</p>
          <div className="pricing__grid">
            {(content.plans || []).map((plan) => (
              <div
                className={`price-card ${
                  plan.featured ? "price-card--featured" : ""
                }`}
                key={`${plan.name}-${plan.tag}`}
              >
                <div className="price-card__top">
                  <span className="price-card__tag">{plan.tag}</span>
                  {plan.featured && (
                    <span className="price-card__badge">Most booked</span>
                  )}
                </div>
                <h3 className="price-card__name">{plan.name}</h3>
                <p className="price-card__desc">{plan.desc}</p>
                <div className="price-card__price">
                  <span>{plan.price}</span>
                  <small>{plan.unit}</small>
                </div>
                <ul className="price-card__list">
                  {(plan.items || []).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <a
                  href="#contact"
                  className={`btn ${plan.featured ? "primary" : ""}`}
                >
                  Choose {plan.name}
                </a>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}