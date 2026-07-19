import { useEffect, useState } from "react";
import { getAuthUser, setAuthUser } from "../lib/api";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#gallery", label: "Gallery" },
  { href: "#pricing", label: "Planning & Pricing" },
  { href: "#dashboard", label: "Dashboard" },
  { href: "#contact", label: "Contact" },
  { href: "#visit", label: "Visit Us" },
];

export default function Navbar({ activeView = "home", onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState("light");
  const [authUser, setAuthUserState] = useState(getAuthUser());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const savedTheme = window.localStorage.getItem("theme");
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.body.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    const syncAuth = () => setAuthUserState(getAuthUser());
    window.addEventListener("storage", syncAuth);
    return () => window.removeEventListener("storage", syncAuth);
  }, []);

  const handleLogout = () => {
    setAuthUser(null);
    setAuthUserState(null);
    window.dispatchEvent(new Event("auth:changed"));
  };

  const handleNavClick = (event, href) => {
    if (!href.startsWith("#")) return;

    event.preventDefault();
    window.dispatchEvent(new Event("gallery-viewer:close"));
    if (activeView !== "home") {
      onNavigate?.("home");
      setTimeout(() => {
        const target = document.querySelector(href);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 50);
      setOpen(false);
      return;
    }

    const target = document.querySelector(href);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    setOpen(false);
  };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav__inner">
        <a href="#home" className="nav__mark">
          <span className="nav__mark-glyph">S</span>
          <span className="nav__mark-text">
            <span>Sarvah &nbsp;Interior and Infrastructure</span>
            <small>Where Vision Meets Reality</small>
          </span>
        </a>
        <nav className="nav__links">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(event) => handleNavClick(event, l.href)}>{l.label}</a>
          ))}
          <button type="button" className={`nav__pill ${activeView === "studio" ? "nav__pill--active" : ""}`} onClick={() => onNavigate?.("studio")}>Studio</button>
        </nav>
        <button
          type="button"
          className="nav__theme-btn"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
        {authUser ? (
          <div className="nav__user-pill">
            <span className="nav__user-avatar">{authUser.username?.charAt(0)?.toUpperCase() || "U"}</span>
            <span className="nav__user-name">{authUser.username}</span>
            <button type="button" className="nav__logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : null}
        <a href="#contact" className="btn primary nav__cta">Book a Consult</a>
        <button
          className={`nav__toggle ${open ? "is-open" : ""}`}
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span /><span /><span />
        </button>
      </div>
      {open && (
        <div className="nav__mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={(event) => handleNavClick(event, l.href)}>{l.label}</a>
          ))}
          <button type="button" className={`nav__pill ${activeView === "studio" ? "nav__pill--active" : ""}`} onClick={() => { onNavigate?.("studio"); setOpen(false); }}>Studio</button>
          {authUser ? (
            <div className="nav__mobile-user" onClick={() => setOpen(false)}>
              <span className="nav__user-avatar">{authUser.username?.charAt(0)?.toUpperCase() || "U"}</span>
              <span>{authUser.username}</span>
              <button type="button" className="nav__logout-btn" onClick={handleLogout}>Logout</button>
            </div>
          ) : null}
          <a href="#contact" className="btn primary" onClick={() => setOpen(false)}>Book a Consult</a>
        </div>
      )}
    </header>
  );
}
