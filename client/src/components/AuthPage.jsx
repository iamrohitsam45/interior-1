import { SignIn, SignUp, useUser, useAuth } from "@clerk/clerk-react";
import { useState, useEffect, useRef } from "react";
import { API_BASE_URL, setCurrentUserRole } from "../lib/api";

export default function AuthPage({ onAuth }) {
  const [mode, setMode] = useState("login");
  const { isLoaded, isSignedIn, user } = useUser();
  const { getToken } = useAuth();

  const [syncing, setSyncing] = useState(false);
  const [needsRole, setNeedsRole] = useState(false);
  const [role, setRole] = useState("manager");
  const [message, setMessage] = useState("");

  // "idle" | "in-flight" | "done"
  const syncStatusRef = useRef("idle");

  const syncUser = async (chosenRole) => {
    if (syncStatusRef.current === "in-flight") return;
    syncStatusRef.current = "in-flight";

    setSyncing(true);
    setMessage("");

    try {
      const token = await getToken();

      const response = await fetch(`${API_BASE_URL}/api/auth/clerk-sync`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          role: chosenRole || undefined,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Could not sync account.");
      }

      if (data.needsRole) {
        setNeedsRole(true);
        syncStatusRef.current = "idle";
        return;
      }

      // Success
      syncStatusRef.current = "done";
      setNeedsRole(false);
      setCurrentUserRole(data.user?.role);

      if (onAuth) {
        onAuth(data.user);
      }
    } catch (err) {
      syncStatusRef.current = "idle";
      setMessage(err.message || "Could not sync account.");
    } finally {
      setSyncing(false);
    }
  };

  // Run once when Clerk finishes loading and the user is signed in
  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && syncStatusRef.current === "idle") {
      syncUser();
      return;
    }

    // User signed out → clean everything
    if (!isSignedIn) {
      syncStatusRef.current = "idle";
      setSyncing(false);
      setNeedsRole(false);
      setMessage("");
      setMode("login");
    }
  }, [isLoaded, isSignedIn]);

  // 1. Still loading Clerk
  if (!isLoaded) {
    return (
      <section className="section auth-page">
        <div className="auth-card">
          <p className="section-sub">Loading...</p>
        </div>
      </section>
    );
  }

  // 2. Signed in + needs to pick a role
  if (isSignedIn && needsRole) {
    return (
      <section className="section auth-page">
        <div className="auth-card">
          <span className="eyebrow">Content access</span>
          <h2 className="section-title">One more step</h2>
          <p className="section-sub">Choose the role for your account.</p>

          <form
            className="auth-form"
            onSubmit={(e) => {
              e.preventDefault();
              syncUser(role);
            }}
          >
            <label className="form-row">
              <span>Role</span>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
            </label>

            <button className="btn primary" type="submit" disabled={syncing}>
              {syncing ? "Please wait..." : "Continue"}
            </button>
          </form>

          {message && <p className="form-note form-note--error">{message}</p>}
        </div>
      </section>
    );
  }

  // 3. Signed in + currently syncing with backend
  if (isSignedIn && (syncing || syncStatusRef.current === "in-flight")) {
    return (
      <section className="section auth-page">
        <div className="auth-card">
          <span className="eyebrow">Content access</span>
          <h2 className="section-title">Finishing sign-in</h2>
          <p className="section-sub">Please wait a moment...</p>
        </div>
      </section>
    );
  }

  // 4. Signed in + sync finished (parent should take over via onAuth)
  if (isSignedIn && syncStatusRef.current === "done") {
    return (
      <section className="section auth-page">
        <div className="auth-card">
          <span className="eyebrow">Content access</span>
          <h2 className="section-title">Signed in</h2>
          <p className="section-sub">Redirecting you...</p>
        </div>
      </section>
    );
  }

  // 5. Not signed in → show the actual login / sign-up UI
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

        {mode === "login" ? (
          <SignIn
            routing="virtual"
            signUpUrl="#"
            appearance={{
              elements: {
                footerAction: { display: "none" }, // hide Clerk's own "Sign up" link
              },
            }}
          />
        ) : (
          <SignUp
            routing="virtual"
            signInUrl="#"
            appearance={{
              elements: {
                footerAction: { display: "none" }, // hide Clerk's own "Sign in" link
              },
            }}
          />
        )}

        <button
          className="btn"
          type="button"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login"
            ? "Need an account? Sign up"
            : "Already have an account? Log in"}
        </button>

        {message && <p className="form-note form-note--error">{message}</p>}
      </div>
    </section>
  );
}