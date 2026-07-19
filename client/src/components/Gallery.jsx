import { useEffect, useMemo, useState } from "react";
import { api, assetUrl } from "../lib/api";

const FALLBACK_IMAGES = [
  { url: "https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80", alt: "Living room with linen sofa and brass floor lamp", span: "tall" },
  { url: "https://images.unsplash.com/photo-1615873968403-89e068629265?auto=format&fit=crop&w=800&q=80", alt: "Minimal bedroom with wood headboard" },
  { url: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=80", alt: "Kitchen with open wood shelving" },
  { url: "https://images.unsplash.com/photo-1554995207-c18c203602cb?auto=format&fit=crop&w=800&q=80", alt: "Reading nook by a window", span: "tall" },
  { url: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80", alt: "Dining area with pendant lighting" },
  { url: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80", alt: "Bathroom with stone finishes" },
];

const CATEGORIES = ["Residential", "Hospitality", "Commercial", "Other"];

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
          setGalleryError(err.message || "Could not load gallery.");
          setGalleryStatus("error");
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
    const files = formData.getAll("images").filter((file) => file instanceof File && file.size > 0);

    if (files.length === 0) {
      setUploadStatus("error");
      setUploadMessage("Choose at least one image.");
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
      setUploadMessage(`Uploaded ${files.length} image${files.length > 1 ? "s" : ""}.`);
      form.reset();
    } catch (err) {
      setUploadStatus("error");
      setUploadMessage(err.message || "Upload failed.");
    }
  };

  return (
    <section id="gallery" className="section gallery">
      <div className="section-head">
        <div>
          <span className="eyebrow">Gallery</span>
          <h2 className="section-title">Details worth a closer look.</h2>
        </div>
        <div className="gallery__side">
          <p className="section-sub">A working mood board of finishes, textures and corners from recent installs.</p>
          <form className="gallery-upload" onSubmit={handleUpload}>
            <div className="gallery-upload__row">
              <label className="gallery-upload__file" htmlFor="gallery-images">
                {selectedCount > 0 ? `${selectedCount} selected` : "Choose photos"}
              </label>
              <input
                className="gallery-upload__input"
                id="gallery-images"
                name="images"
                type="file"
                accept="image/png, image/jpeg, image/webp, image/gif, image/avif"
                multiple
                onChange={(event) => setSelectedCount(event.target.files?.length || 0)}
              />
              <select name="category" defaultValue="Residential" aria-label="Gallery category">
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              <input name="title" type="text" placeholder="Project title" aria-label="Project title" maxLength={80} />
              <button className="btn primary" type="submit" disabled={uploadStatus === "uploading"}>
                {uploadStatus === "uploading" ? "Uploading..." : "Upload photos"}
              </button>
            </div>
            {uploadMessage && (
              <p className={`gallery-upload__note ${uploadStatus === "error" ? "gallery-upload__note--error" : ""}`}>
                {uploadMessage}
              </p>
            )}
          </form>
        </div>
      </div>

      {galleryStatus === "loading" && <p className="gallery__status">Loading gallery from server...</p>}
      {galleryStatus === "error" && (
        <p className="gallery__status gallery__status--error">
          Server gallery is unavailable: {galleryError}. Showing sample work.
        </p>
      )}
      {galleryStatus === "ready" && serverImages.length === 0 && (
        <p className="gallery__empty">No gallery photos in the database yet.</p>
      )}

      {displayImages.length > 0 && (
        <div className="gallery__grid">
          {displayImages.map((img) => (
            <figure className={`gallery__item ${img.span === "tall" ? "gallery__item--tall" : ""}`} key={img.id}>
              <img src={img.url} alt={img.alt} loading="lazy" />
              {(img.title || img.category) && (
                <figcaption className="gallery__caption">
                  {img.title && <span>{img.title}</span>}
                  {img.category && <small>{img.category}</small>}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
