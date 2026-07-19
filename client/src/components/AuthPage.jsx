import { useState } from "react";
import { API_BASE_URL, setCurrentUserRole } from "../lib/api";

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";

const GOOGLE_REDIRECT_URI =
  import.meta.env.VITE_GOOGLE_REDIRECT_URI ||
  `${window.location.origin}/auth/google/callback`;

function buildGoogleOAuthUrl() {
  const params = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    access_type: "offline",
    prompt: "consent",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("manager");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/signup";

      const payload =
        mode === "login"
          ? { username, password }
          : { username, password, role };

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Authentication failed.");
      }

      setCurrentUserRole(data.user?.role || role);

      if (onAuth) {
        onAuth(data.user);
      }
    } catch (err) {
      setMessage(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section auth-page">
      <div className="auth-card">
        <span className="eyebrow">Content access</span>

        <h2 className="section-title">
          {mode === "login" ? "Log in" : "Create account"}
        </h2>

        <p className="section-sub">
          Use admin or manager credentials to edit the website content.
        </p>

        <div className="auth-socials">
          <button
            className="btn auth-social-btn"
            type="button"
            onClick={() => {
              if (!GOOGLE_CLIENT_ID) {
                setMessage(
                  "Google OAuth is not configured yet. Add VITE_GOOGLE_CLIENT_ID."
                );
                return;
              }

              window.location.assign(buildGoogleOAuthUrl());
            }}
          >
            Continue with Google
          </button>

          <button
            className="btn auth-social-btn"
            type="button"
            onClick={() =>
              setMessage("Facebook sign-in will be connected here.")
            }
          >
            Continue with Facebook
          </button>
        </div>

        <div className="auth-divider">
          <span>or continue with email</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="form-row">
            <span>Username</span>

            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>

          <label className="form-row">
            <span>Password</span>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>

          {mode === "signup" && (
            <label className="form-row">
              <span>Role</span>

              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
            </label>
          )}

          <button
            className="btn primary"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "login"
              ? "Log in"
              : "Sign up"}
          </button>
        </form>

        <button
          className="btn"
          type="button"
          onClick={() =>
            setMode(mode === "login" ? "signup" : "login")
          }
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Already have an account? Log in"}
        </button>

        {message && (
          <p className="form-note form-note--error">{message}</p>
        )}
      </div>
    </section>
  );
}