import { useEffect, useState } from "react";
import { getAuthUser } from "../lib/api";

const LINKS = [
  { href: "#home", label: "Home" },
  { href: "#projects", label: "Projects" },
  { href: "#gallery", label: "Gallery" },
  { href: "#pricing", label: "Planning & Pricing" },
  { href: "#dashboard", label: "Dashboard" },
  { href: "#contact", label: "Contact" },
  { href: "#visit", label: "Visit Us" },
];

export default function Navbar({ activeView = "home", onNavigate, onLogout }) {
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
    window.addEventListener("auth:changed", syncAuth);
    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth:changed", syncAuth);
    };
  }, []);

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
    <>
      <style>{`
        .nav-glass {
          position: sticky;
          top: 0;
          z-index: 100;
          padding: 14px 18px 0;
        }

        .nav-glass__inner {
          max-width: 1240px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 10px 18px;
          border-radius: 999px;

          background: rgba(255, 255, 255, 0.55);
          -webkit-backdrop-filter: saturate(180%) blur(20px);
          backdrop-filter: saturate(180%) blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.35);
          box-shadow:
            0 1px 1px rgba(0, 0, 0, 0.03),
            0 8px 24px rgba(0, 0, 0, 0.07),
            inset 0 1px 0 rgba(255, 255, 255, 0.6);

          transition: background 0.4s cubic-bezier(0.22,1,0.36,1),
            box-shadow 0.4s cubic-bezier(0.22,1,0.36,1),
            border-color 0.4s cubic-bezier(0.22,1,0.36,1),
            padding 0.35s cubic-bezier(0.22,1,0.36,1);
        }

        .nav-glass--scrolled .nav-glass__inner {
          background: rgba(255, 255, 255, 0.72);
          box-shadow:
            0 1px 1px rgba(0, 0, 0, 0.04),
            0 12px 32px rgba(0, 0, 0, 0.1),
            inset 0 1px 0 rgba(255, 255, 255, 0.7);
          padding-top: 8px;
          padding-bottom: 8px;
        }

        [data-theme="dark"] .nav-glass__inner {
          background: rgba(28, 26, 22, 0.5);
          border-color: rgba(255, 255, 255, 0.09);
          box-shadow:
            0 1px 1px rgba(0, 0, 0, 0.2),
            0 8px 28px rgba(0, 0, 0, 0.35),
            inset 0 1px 0 rgba(255, 255, 255, 0.06);
        }

        [data-theme="dark"] .nav-glass--scrolled .nav-glass__inner {
          background: rgba(20, 18, 15, 0.68);
          box-shadow:
            0 1px 1px rgba(0, 0, 0, 0.25),
            0 14px 36px rgba(0, 0, 0, 0.45),
            inset 0 1px 0 rgba(255, 255, 255, 0.08);
        }

        .nav-glass__mark {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: inherit;
          flex-shrink: 0;
        }
        .nav-glass__glyph {
          width: 34px;
          height: 34px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: "Cormorant Garamond", Georgia, serif;
          font-size: 1.1rem;
          background: rgba(201,168,108,0.18);
          border: 1px solid rgba(201,168,108,0.4);
          color: #a3813f;
          flex-shrink: 0;
        }
        [data-theme="dark"] .nav-glass__glyph {
          color: #e2c288;
        }
        .nav-glass__mark-text {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
          white-space: nowrap;
        }
        .nav-glass__mark-text span {
          font-size: 0.86rem;
          font-weight: 600;
          letter-spacing: -0.01em;
        }
        .nav-glass__mark-text small {
          font-size: 0.66rem;
          opacity: 0.6;
          letter-spacing: 0.03em;
        }

        .nav-glass__links {
          display: flex;
          align-items: center;
          gap: 4px;
          flex: 1;
          overflow-x: auto;
          scrollbar-width: none;
        }
        .nav-glass__links::-webkit-scrollbar { display: none; }

        .nav-glass__links a {
          padding: 8px 13px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 500;
          text-decoration: none;
          color: inherit;
          white-space: nowrap;
          transition: background 0.25s ease, transform 0.25s ease;
        }
        .nav-glass__links a:hover {
          background: rgba(201,168,108,0.14);
          transform: translateY(-1px);
        }

        .nav-glass__pill {
          border: 1px solid rgba(201,168,108,0.5);
          background: rgba(201,168,108,0.1);
          color: inherit;
          padding: 7px 15px;
          border-radius: 999px;
          font-size: 0.85rem;
          font-weight: 500;
          cursor: pointer;
          white-space: nowrap;
          transition: background 0.25s ease, transform 0.25s ease;
        }
        .nav-glass__pill:hover {
          background: rgba(201,168,108,0.22);
          transform: translateY(-1px);
        }
        .nav-glass__pill--active {
          background: #c9a86c;
          color: #0c0b09;
          border-color: #c9a86c;
        }

        .nav-glass__theme-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(120,110,90,0.25);
          background: rgba(255,255,255,0.35);
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.95rem;
          flex-shrink: 0;
          transition: background 0.25s ease, transform 0.25s ease;
        }
        .nav-glass__theme-btn:hover {
          transform: translateY(-1px) rotate(12deg);
        }
        [data-theme="dark"] .nav-glass__theme-btn {
          background: rgba(255,255,255,0.06);
          border-color: rgba(255,255,255,0.14);
        }

        .nav-glass__user-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 5px 6px 5px 5px;
          border-radius: 999px;
          background: rgba(255,255,255,0.4);
          border: 1px solid rgba(120,110,90,0.2);
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          flex-shrink: 0;
        }
        [data-theme="dark"] .nav-glass__user-pill {
          background: rgba(255,255,255,0.07);
          border-color: rgba(255,255,255,0.12);
        }
        .nav-glass__avatar {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: #c9a86c;
          color: #0c0b09;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          font-weight: 700;
          flex-shrink: 0;
        }
        .nav-glass__username {
          font-size: 0.8rem;
          font-weight: 500;
          max-width: 100px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .nav-glass__logout {
          border: none;
          background: rgba(120,110,90,0.14);
          color: inherit;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.25s ease;
        }
        .nav-glass__logout:hover {
          background: rgba(180,70,60,0.18);
          color: #b4463c;
        }

        .nav-glass__cta {
          padding: 9px 18px;
          border-radius: 999px;
          background: #c9a86c;
          color: #0c0b09;
          font-size: 0.85rem;
          font-weight: 600;
          text-decoration: none;
          white-space: nowrap;
          border: 1px solid #c9a86c;
          transition: background 0.25s ease, transform 0.25s ease, box-shadow 0.25s ease;
        }
        .nav-glass__cta:hover {
          background: #dab97f;
          transform: translateY(-1px);
          box-shadow: 0 8px 20px rgba(201,168,108,0.35);
        }

        .nav-glass__toggle {
          display: none;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1px solid rgba(120,110,90,0.25);
          background: rgba(255,255,255,0.35);
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          cursor: pointer;
          flex-shrink: 0;
        }
        .nav-glass__toggle span {
          width: 16px;
          height: 1.5px;
          background: currentColor;
          transition: transform 0.3s ease, opacity 0.3s ease;
        }
        .nav-glass__toggle.is-open span:nth-child(1) { transform: translateY(5.5px) rotate(45deg); }
        .nav-glass__toggle.is-open span:nth-child(2) { opacity: 0; }
        .nav-glass__toggle.is-open span:nth-child(3) { transform: translateY(-5.5px) rotate(-45deg); }

        .nav-glass__mobile {
          max-width: 1240px;
          margin: 8px auto 0;
          padding: 14px 18px;
          border-radius: 20px;
          display: flex;
          flex-direction: column;
          gap: 4px;

          background: rgba(255, 255, 255, 0.75);
          -webkit-backdrop-filter: saturate(180%) blur(24px);
          backdrop-filter: saturate(180%) blur(24px);
          border: 1px solid rgba(255, 255, 255, 0.4);
          box-shadow: 0 16px 40px rgba(0, 0, 0, 0.14), inset 0 1px 0 rgba(255,255,255,0.7);
        }
        [data-theme="dark"] .nav-glass__mobile {
          background: rgba(22, 20, 17, 0.82);
          border-color: rgba(255,255,255,0.1);
        }
        .nav-glass__mobile a {
          padding: 10px 8px;
          border-radius: 10px;
          text-decoration: none;
          color: inherit;
          font-size: 0.92rem;
          font-weight: 500;
        }
        .nav-glass__mobile a:hover {
          background: rgba(201,168,108,0.12);
        }
        .nav-glass__mobile-user {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 8px;
        }
        .nav-glass__mobile-user span:nth-of-type(2) {
          flex: 1;
          font-size: 0.88rem;
          font-weight: 500;
        }

        @media (max-width: 900px) {
          .nav-glass__links { display: none; }
          .nav-glass__toggle { display: flex; }
          .nav-glass__cta { display: none; }
        }
      `}</style>

      <header className={`nav-glass ${scrolled ? "nav-glass--scrolled" : ""}`}>
        <div className="nav-glass__inner">
          <a href="#home" className="nav-glass__mark">
            <span className="nav-glass__glyph">S</span>
            <span className="nav-glass__mark-text">
              <span>Sarvah Interior and Infrastructure</span>
              <small>Where Vision Meets Reality</small>
            </span>
          </a>

          <nav className="nav-glass__links">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={(event) => handleNavClick(event, l.href)}>
                {l.label}
              </a>
            ))}
            <button
              type="button"
              className={`nav-glass__pill ${activeView === "studio" ? "nav-glass__pill--active" : ""}`}
              onClick={() => onNavigate?.("studio")}
            >
              Studio
            </button>
          </nav>

          <button
            type="button"
            className="nav-glass__theme-btn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {authUser ? (
            <div className="nav-glass__user-pill">
              <span className="nav-glass__avatar">
                {authUser.username?.charAt(0)?.toUpperCase() || "U"}
              </span>
              <span className="nav-glass__username">{authUser.username}</span>
              <button type="button" className="nav-glass__logout" onClick={onLogout}>
                Logout
              </button>
            </div>
          ) : null}

          <a href="#contact" className="nav-glass__cta">Book a Consult</a>

          <button
            className={`nav-glass__toggle ${open ? "is-open" : ""}`}
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span /><span /><span />
          </button>
        </div>

        {open && (
          <div className="nav-glass__mobile">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href} onClick={(event) => handleNavClick(event, l.href)}>
                {l.label}
              </a>
            ))}
            <button
              type="button"
              className={`nav-glass__pill ${activeView === "studio" ? "nav-glass__pill--active" : ""}`}
              onClick={() => { onNavigate?.("studio"); setOpen(false); }}
            >
              Studio
            </button>
            {authUser ? (
              <div className="nav-glass__mobile-user" onClick={() => setOpen(false)}>
                <span className="nav-glass__avatar">
                  {authUser.username?.charAt(0)?.toUpperCase() || "U"}
                </span>
                <span>{authUser.username}</span>
                <button type="button" className="nav-glass__logout" onClick={onLogout}>
                  Logout
                </button>
              </div>
            ) : null}
            <a href="#contact" className="nav-glass__cta" onClick={() => setOpen(false)}>
              Book a Consult
            </a>
          </div>
        )}
      </header>
    </>
  );
}