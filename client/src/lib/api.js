export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

async function handle(res) {
  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await res.json().catch(() => ({}))
    : await res.text().then((text) => (text ? { error: text } : {}));

  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export function assetUrl(path) {
  if (!path) return "";
  if (/^(https?:)?\/\//i.test(path) || path.startsWith("data:") || path.startsWith("blob:")) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export const api = {
  getGallery: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/api/gallery${qs ? `?${qs}` : ""}`).then(handle);
  },
  uploadGalleryImages: (formData) =>
    fetch(`${API_BASE_URL}/api/gallery`, { method: "POST", body: formData }).then(handle),
  deleteGalleryImage: (id) =>
    fetch(`${API_BASE_URL}/api/gallery/${id}`, { method: "DELETE" }).then(handle),
  sendContactMessage: (payload) =>
    fetch(`${API_BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),
};
