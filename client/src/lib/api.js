const DEFAULT_LOCAL_API_URL = "http://localhost:5000";
const DEFAULT_RENDER_API_URL = "https://interior-1-mwyb.onrender.com";

function isLoopbackUrl(value) {
  try {
    const url = new URL(value);
    return ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  } catch {
    return false;
  }
}

function isBrowserOnLoopback() {
  if (typeof window === "undefined") return import.meta.env.DEV;
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
}

function resolveApiBaseUrl() {
  const configuredUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || "").trim();

  if (configuredUrl && !(isLoopbackUrl(configuredUrl) && !isBrowserOnLoopback())) {
    return configuredUrl;
  }

  return import.meta.env.DEV ? DEFAULT_LOCAL_API_URL : DEFAULT_RENDER_API_URL;
}

export const API_BASE_URL = resolveApiBaseUrl().replace(/\/+$/, "");

const ROLE_STORAGE_KEY = "interior_user_role";
const USER_STORAGE_KEY = "interior_auth_user";

function getStorage() {
  return typeof window !== "undefined" ? window.localStorage : null;
}

function emitAuthChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth:changed"));
  }
}

export function setCurrentUserRole(role) {
  const storage = getStorage();
  if (!storage) return;

  if (!role) {
    storage.removeItem(ROLE_STORAGE_KEY);
    return;
  }
  storage.setItem(ROLE_STORAGE_KEY, role);
}

export function getCurrentUserRole() {
  return getStorage()?.getItem(ROLE_STORAGE_KEY) || "";
}

export function setAuthUser(user) {
  const storage = getStorage();
  if (!storage) return;

  if (!user) {
    storage.removeItem(USER_STORAGE_KEY);
    setCurrentUserRole("");
    emitAuthChanged();
    return;
  }

  storage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  setCurrentUserRole(user.role || "viewer");
  emitAuthChanged();
}

export function getAuthUser() {
  const saved = getStorage()?.getItem(USER_STORAGE_KEY);
  if (!saved) return null;

  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function hasContentEditAccess() {
  const role = getAuthUser()?.role || getCurrentUserRole();
  return ["admin", "manager"].includes(String(role).toLowerCase());
}

function buildAuthHeaders(extraHeaders = {}) {
  const role = getCurrentUserRole();
  return {
    ...extraHeaders,
    ...(role ? { "x-user-role": role } : {}),
  };
}

function buildJsonHeaders() {
  return buildAuthHeaders({ "Content-Type": "application/json" });
}

async function handle(response) {
  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text().then((text) => (text ? { error: text } : {}));

  if (!response.ok) {
    throw new Error(data.error || data.message || `Request failed (${response.status})`);
  }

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
  login: (payload) =>
    fetch(`${API_BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  signup: (payload) =>
    fetch(`${API_BASE_URL}/api/auth/signup`, {
      method: "POST",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  getGallery: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return fetch(`${API_BASE_URL}/api/gallery${qs ? `?${qs}` : ""}`, {
      headers: buildAuthHeaders(),
    }).then(handle);
  },

  uploadGalleryImages: (formData) =>
    fetch(`${API_BASE_URL}/api/gallery`, {
      method: "POST",
      body: formData,
      headers: buildAuthHeaders(),
    }).then(handle),

  deleteGalleryImage: (id) =>
    fetch(`${API_BASE_URL}/api/gallery/${id}`, {
      method: "DELETE",
      headers: buildAuthHeaders(),
    }).then(handle),

  getDashboardContent: () =>
    fetch(`${API_BASE_URL}/api/dashboard`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateDashboardContent: (payload) =>
    fetch(`${API_BASE_URL}/api/dashboard`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  getPricingContent: () =>
    fetch(`${API_BASE_URL}/api/pricing`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updatePricingContent: (payload) =>
    fetch(`${API_BASE_URL}/api/pricing`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  getProjectsContent: () =>
    fetch(`${API_BASE_URL}/api/projects`, {
      headers: buildAuthHeaders(),
    }).then(handle),

  updateProjectsContent: (payload) =>
    fetch(`${API_BASE_URL}/api/projects`, {
      method: "PUT",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),

  sendContactMessage: (payload) =>
    fetch(`${API_BASE_URL}/api/contact`, {
      method: "POST",
      headers: buildJsonHeaders(),
      body: JSON.stringify(payload),
    }).then(handle),
};
