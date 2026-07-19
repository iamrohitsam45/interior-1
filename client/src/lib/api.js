export const API_BASE_URL = (import.meta.env.VITE_API_URL || "https://interior-1-mwyb.onrender.com").replace(/\/+$/, "");

export const AUTH_STORAGE_KEY = "contentAuthUser";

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

export function getCurrentUserRole() {
  if (typeof window === "undefined") return "";

  const queryRole = new URLSearchParams(window.location.search).get("role");
  if (queryRole) {
    const normalizedRole = queryRole.trim().toLowerCase();
    localStorage.setItem("userRole", normalizedRole);
    return normalizedRole;
  }

  return (localStorage.getItem("userRole") || "").trim().toLowerCase();
}

export function setCurrentUserRole(role) {
  const normalizedRole = String(role || "").trim().toLowerCase();

  if (typeof window !== "undefined") {
    if (normalizedRole) {
      localStorage.setItem("userRole", normalizedRole);
    } else {
      localStorage.removeItem("userRole");
    }
  }

  return normalizedRole;
}

export function setAuthUser(user) {
  if (typeof window !== "undefined") {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }
}

export function getAuthUser() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function hasContentEditAccess() {
  const role = getCurrentUserRole();
  return role === "admin" || role === "manager";
}

function buildAuthHeaders() {
  const role = getCurrentUserRole();
  return role ? { "x-user-role": role } : {};
}

function buildJsonHeaders() {
  return {
    "Content-Type": "application/json",
    ...buildAuthHeaders(),
  };
}

export const api = {
  getGallery: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/api/gallery${qs ? `?${qs}` : ""}`, { headers: buildAuthHeaders() }).then(handle);
  },
  uploadGalleryImages: (formData) =>
    fetch(`${API_BASE_URL}/api/gallery`, { method: "POST", body: formData, headers: buildAuthHeaders() }).then(handle),
  deleteGalleryImage: (id) =>
    fetch(`${API_BASE_URL}/api/gallery/${id}`, { method: "DELETE", headers: buildAuthHeaders() }).then(handle),
  getDashboardContent: () => fetch(`${API_BASE_URL}/api/dashboard`, { headers: buildAuthHeaders() }).then(handle),
  updateDashboardContent: (payload) =>
    fetch(`${API_BASE_URL}/api/dashboard`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),
  getPricingContent: () => fetch(`${API_BASE_URL}/api/pricing`, { headers: buildAuthHeaders() }).then(handle),
  updatePricingContent: (payload) =>
    fetch(`${API_BASE_URL}/api/pricing`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),
  getProjectsContent: () => fetch(`${API_BASE_URL}/api/projects`, { headers: buildAuthHeaders() }).then(handle),
  updateProjectsContent: (payload) =>
    fetch(`${API_BASE_URL}/api/projects`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),
  sendContactMessage: (payload) =>
    fetch(`${API_BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(handle),
};
