const API_BASE = "https://interior-1-mwyb.onrender.com";

export const api = {
  login: (payload) =>
    fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),

  signup: (payload) =>
    fetch(`${API_BASE}/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),

  getGallery: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE}/api/gallery${qs ? `?${qs}` : ""}`, {
      headers: buildAuthHeaders(),
    }).then(handle);
  },

  uploadGalleryImages: (formData) =>
    fetch(`${API_BASE}/api/gallery`, {
      method: "POST",
      body: formData,
      headers: buildAuthHeaders(),
    }).then(handle),

  deleteGalleryImage: (id) =>
    fetch(`${API_BASE}/api/gallery/${id}`, {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }).then(handle),

  getDashboardContent: () =>
    fetch(`${API_BASE}/api/dashboard`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateDashboardContent: (payload) =>
    fetch(`${API_BASE}/api/dashboard`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  getPricingContent: () =>
    fetch(`${API_BASE}/api/pricing`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updatePricingContent: (payload) =>
    fetch(`${API_BASE}/api/pricing`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  getProjectsContent: () =>
    fetch(`${API_BASE}/api/projects`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateProjectsContent: (payload) =>
    fetch(`${API_BASE}/api/projects`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  sendContactMessage: (payload) =>
    fetch(`${API_BASE}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),
};