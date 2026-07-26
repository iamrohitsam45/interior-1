import { useEffect, useMemo, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { api, assetUrl } from "../lib/api";
import Gallery3DPreview from "./Gallery3DPreview";

const FALLBACK_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80",
    alt: "Living room with linen sofa and brass floor lamp",
    span: "tall",
  },
  {
    url: "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=800&q=80",
    alt: "Minimal bedroom with wood headboard",
  },
  {
    url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80",
    alt: "Kitchen with open wood shelving",
  },
  {
    url: "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80",
    alt: "Reading nook by a window",
    span: "tall",
  },
  {
    url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80",
    alt: "Dining area with pendant lighting",
  },
  {
    url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80",
    alt: "Bathroom with stone finishes",
  },
];

const CATEGORIES = ["Residential", "Hospitality", "Commercial", "Other"];

function getToastTheme() {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "light") return "light";
  if (attr === "dark") return "dark";
  return window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";
}

function normalizeImages(images) {
  return images.map((img, index) => ({
    id: img._id || img.id || `${img.url}-${index}`,
    url: assetUrl(img.url),
    alt: img.alt || img.title || "Interior project photo",
    title: img.title || "",
    category: img.category || "",
    span: img.span || (img.featured || index % 5 === 0 ? "tall" : ""),
  }));
}

export default function Gallery() {
  const [serverImages, setServerImages] = useState([]);
  const [galleryStatus, setGalleryStatus] = useState("loading");
  const [galleryError, setGalleryError] = useState("");
  const [selectedCount, setSelectedCount] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("idle");
  const [uploadMessage, setUploadMessage] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [previewModes, setPreviewModes] = useState({});
  const [viewerImage, setViewerImage] = useState(null);
  const [viewerRotation, setViewerRotation] = useState(0);
  const [viewerDragStart, setViewerDragStart] = useState(null);
  const [wireframe, setWireframe] = useState(true);
  const [edgeOpacity, setEdgeOpacity] = useState(0.85);
  const [zoom, setZoom] = useState(1.03);
  const [rotationSensitivity, setRotationSensitivity] = useState(0.45);

  useEffect(() => {
    let ignore = false;

    async function loadImages() {
      setGalleryStatus("loading");
      setGalleryError("");

      try {
        const data = await api.getGallery({ limit: 24 });
        if (!ignore) {
          setServerImages(Array.isArray(data.images) ? data.images : []);
          setGalleryStatus("ready");
        }
      } catch (err) {
        if (!ignore) {
          const msg = err.message || "Could not load gallery.";
          setGalleryError(msg);
          setGalleryStatus("error");
          toast.error(msg, { theme: getToastTheme() });
        }
      }
    }

    loadImages();

    return () => {
      ignore = true;
    };
  }, []);

  const displayImages = useMemo(() => {
    if (galleryStatus === "error") {
      return normalizeImages(FALLBACK_IMAGES);
    }
    return normalizeImages(serverImages);
  }, [galleryStatus, serverImages]);

  const handleUpload = async (e) => {
    e.preventDefault();

    const form = e.currentTarget;
    const formData = new FormData(form);
    const files = formData
      .getAll("images")
      .filter((file) => file instanceof File && file.size > 0);

    if (files.length === 0) {
      setUploadStatus("error");
      setUploadMessage("Choose at least one image.");
      toast.error("Choose at least one image.", { theme: getToastTheme() });
      return;
    }

    setUploadStatus("uploading");
    setUploadMessage("");

    try {
      const data = await api.uploadGalleryImages(formData);
      setServerImages((current) => [...(data.images || []), ...current]);
      setGalleryStatus("ready");
      setSelectedCount(0);
      setUploadStatus("sent");
      const successMsg = `Uploaded ${files.length} image${
        files.length > 1 ? "s" : ""
      }.`;
      setUploadMessage(successMsg);
      toast.success(successMsg, { theme: getToastTheme() });
      form.reset();
    } catch (err) {
      const msg = err.message || "Upload failed.";
      setUploadStatus("error");
      setUploadMessage(msg);
      toast.error(msg, { theme: getToastTheme() });
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;

    setDeletingId(id);
    try {
      await api.deleteGalleryImage(id);
      setServerImages((current) =>
        current.filter((img) => (img._id || img.id) !== id)
      );
      setPreviewModes((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      setUploadStatus("idle");
      setUploadMessage("Image deleted.");
      toast.success("Image deleted", { theme: getToastTheme() });
    } catch (err) {
      const msg = err.message || "Delete failed.";
      setUploadStatus("error");
      setUploadMessage(msg);
      toast.error(msg, { theme: getToastTheme() });
    } finally {
      setDeletingId(null);
    }
  };

  const setPreviewMode = (id, mode) => {
    if (!id) return;
    setPreviewModes((current) => ({ ...current, [id]: mode }));
  };

  const openViewer = (image) => {
    if (!image) return;
    setViewerImage(image);
    setViewerRotation(0);
    setViewerDragStart(null);
  };

  const closeViewer = () => {
    setViewerImage(null);
    setViewerRotation(0);
    setViewerDragStart(null);
  };

  const handleViewerPointerDown = (event) => {
    setViewerDragStart(event.clientX);
  };

  const handleViewerPointerMove = (event) => {
    if (viewerDragStart === null) return;
    const delta = event.clientX - viewerDragStart;
    setViewerRotation((current) => current + delta * rotationSensitivity);
    setViewerDragStart(event.clientX);
  };

  const handleViewerPointerUp = () => {
    setViewerDragStart(null);
  };

  useEffect(() => {
    if (!viewerImage) return;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        closeViewer();
      }
    };

    const onViewerClose = () => {
      closeViewer();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("gallery-viewer:close", onViewerClose);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("gallery-viewer:close", onViewerClose);
    };
  }, [viewerImage]);

  return (
    <section id="gallery" className="section gallery">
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
          <span className="eyebrow">Gallery</span>
          <h2 className="section-title">Details worth a closer look.</h2>
        </div>
        <div className="gallery__side">
          <p className="section-sub">
            A working mood board of finishes, textures and corners from recent
            installs.
          </p>
          <form className="gallery-upload" onSubmit={handleUpload}>
            <div className="gallery-upload__row">
              <label className="gallery-upload__file" htmlFor="gallery-images">
                {selectedCount > 0
                  ? `${selectedCount} selected`
                  : "Choose photos"}
              </label>
              <input
                className="gallery-upload__input"
                id="gallery-images"
                name="images"
                type="file"
                accept="image/png, image/jpeg, image/webp, image/gif, image/avif"
                multiple
                onChange={(event) =>
                  setSelectedCount(event.target.files?.length || 0)
                }
              />
              <select
                name="category"
                defaultValue="Residential"
                aria-label="Gallery category"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <input
                name="title"
                type="text"
                placeholder="Project title"
                aria-label="Project title"
                maxLength={80}
              />
              <button
                className="btn primary"
                type="submit"
                disabled={uploadStatus === "uploading"}
              >
                {uploadStatus === "uploading" ? "Uploading..." : "Upload photos"}
              </button>
            </div>
            {uploadMessage && (
              <p
                className={`gallery-upload__note ${
                  uploadStatus === "error"
                    ? "gallery-upload__note--error"
                    : ""
                }`}
              >
                {uploadMessage}
              </p>
            )}
          </form>
        </div>
      </div>

      {galleryStatus === "loading" && (
        <p className="gallery__status">Loading gallery from server...</p>
      )}
      {galleryStatus === "error" && (
        <p className="gallery__status gallery__status--error">
          Server gallery is unavailable: {galleryError}. Showing sample work.
        </p>
      )}
      {galleryStatus === "ready" && serverImages.length === 0 && (
        <p className="gallery__empty">No gallery photos in the database yet.</p>
      )}

      {viewerImage && (
        <div
          className="gallery__viewer"
          role="dialog"
          aria-modal="true"
          aria-label="360 degree image preview"
          onPointerUp={handleViewerPointerUp}
          onPointerLeave={handleViewerPointerUp}
        >
          <div className="gallery__viewer__panel">
            <div className="gallery__viewer__toolbar">
              <div>
                <p className="gallery__viewer__eyebrow">Full-screen 360° view</p>
                <h3>{viewerImage.title || viewerImage.alt}</h3>
              </div>
              <button
                type="button"
                className="gallery__viewer__close"
                onClick={closeViewer}
              >
                Close
              </button>
            </div>
            <div className="gallery__viewer__controls">
              <label>
                <span>Wireframe</span>
                <input
                  type="checkbox"
                  checked={wireframe}
                  onChange={(event) => setWireframe(event.target.checked)}
                />
              </label>
              <label>
                <span>Edge opacity</span>
                <input
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={edgeOpacity}
                  onChange={(event) =>
                    setEdgeOpacity(Number(event.target.value))
                  }
                />
              </label>
              <label>
                <span>Zoom</span>
                <input
                  type="range"
                  min="0.9"
                  max="1.4"
                  step="0.01"
                  value={zoom}
                  onChange={(event) => setZoom(Number(event.target.value))}
                />
              </label>
              <label>
                <span>Rotation</span>
                <input
                  type="range"
                  min="0.2"
                  max="1"
                  step="0.05"
                  value={rotationSensitivity}
                  onChange={(event) =>
                    setRotationSensitivity(Number(event.target.value))
                  }
                />
              </label>
            </div>
            <div
              className="gallery__viewer__stage"
              onPointerDown={handleViewerPointerDown}
              onPointerMove={handleViewerPointerMove}
            >
              <Gallery3DPreview
                imageUrl={viewerImage.url}
                rotation={viewerRotation}
                edgeOpacity={edgeOpacity}
                wireframe={wireframe}
                zoom={zoom}
                alt={viewerImage.alt}
              />
            </div>
            <p className="gallery__viewer__hint">
              Drag to rotate, then tune the wireframe look and motion to match
              the space.
            </p>
          </div>
        </div>
      )}

      {displayImages.length > 0 && (
        <div className="gallery__grid">
          {displayImages.map((img) => {
            const mode = previewModes[img.id] || "normal";

            return (
              <figure
                className={`gallery__item ${
                  img.span === "tall" ? "gallery__item--tall" : ""
                }`}
                key={img.id}
              >
                <div
                  className="gallery__view-toggle"
                  role="group"
                  aria-label={`View options for ${img.alt || "image"}`}
                >
                  <button
                    type="button"
                    className={`gallery__view-btn ${
                      mode === "normal" ? "gallery__view-btn--active" : ""
                    }`}
                    onClick={() => setPreviewMode(img.id, "normal")}
                  >
                    Normal
                  </button>
                  <button
                    type="button"
                    className={`gallery__view-btn ${
                      mode === "3d" ? "gallery__view-btn--active" : ""
                    }`}
                    onClick={() => {
                      setPreviewMode(img.id, "3d");
                      openViewer(img);
                    }}
                  >
                    360°
                  </button>
                </div>
                <button
                  type="button"
                  className="gallery__delete"
                  aria-label={`Delete ${img.alt || "image"}`}
                  onClick={() => handleDelete(img.id)}
                  disabled={deletingId === img.id}
                >
                  {deletingId === img.id ? "…" : "✕"}
                </button>
                <img src={img.url} alt={img.alt} loading="lazy" />
                {(img.title || img.category) && (
                  <figcaption className="gallery__caption">
                    {img.title && <span>{img.title}</span>}
                    {img.category && <small>{img.category}</small>}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}
    </section>
  );
}