export const api = {
  // Authentication
  login: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),

  signup: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),

  // Gallery
  getGallery: (params = {}) => {
    const qs = new URLSearchParams(params).toString();

    return fetch(
      `mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/gallery${qs ? `?${qs}` : ""}`,
      {
        headers: buildAuthHeaders(),
      }
    ).then(handle);
  },

  uploadGalleryImages: (formData) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/gallery`, {
      method: "POST",
      body: formData,
      headers: buildAuthHeaders(),
    }).then(handle),

  deleteGalleryImage: (id) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/gallery/${id}`, {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }).then(handle),

  // Dashboard
  getDashboardContent: () =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/dashboard`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateDashboardContent: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/dashboard`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  // Pricing
  getPricingContent: () =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/pricing`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updatePricingContent: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/pricing`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  // Projects
  getProjectsContent: () =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/projects`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateProjectsContent: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/projects`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  // Contact
  sendContactMessage: (payload) =>
    fetch(`mongodb+srv://user1:12345@cluster0.hfq6snl.mongodb.net/?appName=Cluster0/api/contact`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }).then(handle),
  }