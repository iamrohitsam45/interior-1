import { useRef, useEffect, useState } from "react";
import Hero3D from "./Hero3D";

export default function Hero() {
  const sectionRef = useRef(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 80);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      setMouse({
        x: (e.clientX - r.left) / r.width - 0.5,
        y: (e.clientY - r.top) / r.height - 0.5,
      });
    };
    const onLeave = () => setMouse({ x: 0, y: 0 });

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const contentTransform = {
    transform: `perspective(1400px) rotateY(${mouse.x * 4}deg) rotateX(${-mouse.y * 2.8}deg) translate3d(${mouse.x * 10}px, ${mouse.y * 7}px, 0)`,
    transition: "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)",
  };

  const spotlightStyle = {
    "--spot-x": `${(mouse.x + 0.5) * 100}%`,
    "--spot-y": `${(mouse.y + 0.5) * 100}%`,
  };

  return (
    <>
      <style>{`
        /* ── Theme tokens ─────────────────────────────── */
        .hero-root {
          --bg: #0c0b09;
          --text: #f4f0e8;
          --text-muted: rgba(244, 240, 232, 0.74);
          --brass: #c9a86c;
          --brass-soft: rgba(201, 168, 108, 0.8);
          --brass-glow: rgba(201, 168, 108, 0.38);
          --scrim: radial-gradient(
            ellipse 72% 62% at 50% 42%,
            rgba(12, 11, 9, 0.32) 0%,
            rgba(12, 11, 9, 0.72) 58%,
            rgba(12, 11, 9, 0.94) 100%
          );
          --spot: rgba(201, 168, 108, 0.16);
          --btn-ghost-border: rgba(244, 240, 232, 0.22);
          --scroll: rgba(244, 240, 232, 0.4);

          /* Glass (matches Navbar) */
          --glass-bg: rgba(28, 26, 22, 0.45);
          --glass-bg-strong: rgba(28, 26, 22, 0.62);
          --glass-border: rgba(255, 255, 255, 0.13);
          --glass-highlight: rgba(255, 255, 255, 0.09);
          --glass-shadow: 0 8px 28px rgba(0, 0, 0, 0.38);
        }

        /* Light theme */
        [data-theme="light"] .hero-root,
        @media (prefers-color-scheme: light) {
          .hero-root:not([data-theme="dark"]) {
            --bg: #f7f3eb;
            --text: #1c1915;
            --text-muted: rgba(28, 25, 21, 0.7);
            --brass: #9a7b3c;
            --brass-soft: rgba(154, 123, 60, 0.88);
            --brass-glow: rgba(154, 123, 60, 0.25);
            --scrim: radial-gradient(
              ellipse 72% 62% at 50% 42%,
              rgba(247, 243, 235, 0.18) 0%,
              rgba(247, 243, 235, 0.6) 55%,
              rgba(247, 243, 235, 0.9) 100%
            );
            --spot: rgba(154, 123, 60, 0.11);
            --btn-ghost-border: rgba(28, 25, 21, 0.2);
            --scroll: rgba(28, 25, 21, 0.35);

            --glass-bg: rgba(255, 255, 255, 0.52);
            --glass-bg-strong: rgba(255, 255, 255, 0.72);
            --glass-border: rgba(255, 255, 255, 0.55);
            --glass-highlight: rgba(255, 255, 255, 0.75);
            --glass-shadow: 0 8px 28px rgba(0, 0, 0, 0.1);
          }
        }

        /* Force dark */
        [data-theme="dark"] .hero-root {
          --bg: #0c0b09;
          --text: #f4f0e8;
          --text-muted: rgba(244, 240, 232, 0.74);
          --brass: #c9a86c;
          --brass-soft: rgba(201, 168, 108, 0.8);
          --brass-glow: rgba(201, 168, 108, 0.38);
          --scrim: radial-gradient(
            ellipse 72% 62% at 50% 42%,
            rgba(12, 11, 9, 0.32) 0%,
            rgba(12, 11, 9, 0.72) 58%,
            rgba(12, 11, 9, 0.94) 100%
          );
          --spot: rgba(201, 168, 108, 0.16);
          --btn-ghost-border: rgba(244, 240, 232, 0.22);
          --scroll: rgba(244, 240, 232, 0.4);

          --glass-bg: rgba(28, 26, 22, 0.45);
          --glass-bg-strong: rgba(28, 26, 22, 0.62);
          --glass-border: rgba(255, 255, 255, 0.13);
          --glass-highlight: rgba(255, 255, 255, 0.09);
          --glass-shadow: 0 8px 28px rgba(0, 0, 0, 0.38);
        }

        /* ── Layout ───────────────────────────────────── */
        .hero-root {
          position: relative;
          min-height: 100vh;
          min-height: 100dvh;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          background: var(--bg);
          color: var(--text);
          font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
          transition: background 0.5s ease, color 0.5s ease;
        }

        .hero-canvas {
          position: absolute;
          inset: 0;
          z-index: 1;
        }

        .hero-scrim {
          position: absolute;
          inset: 0;
          z-index: 2;
          background: var(--scrim);
          pointer-events: none;
          transition: background 0.5s ease;
        }

        .hero-spotlight {
          position: absolute;
          inset: 0;
          z-index: 4;
          pointer-events: none;
          background: radial-gradient(
            520px circle at var(--spot-x) var(--spot-y),
            var(--spot) 0%,
            transparent 68%
          );
          transition: background 0.12s linear;
        }

        .hero-grain {
          position: absolute;
          inset: 0;
          z-index: 3;
          opacity: 0.035;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
          pointer-events: none;
        }

        .hero-vignette {
          position: absolute;
          inset: 0;
          z-index: 3;
          background: radial-gradient(
            ellipse 80% 70% at 50% 45%,
            transparent 28%,
            rgba(0, 0, 0, 0.38) 100%
          );
          pointer-events: none;
          mix-blend-mode: multiply;
        }
        [data-theme="light"] .hero-vignette,
        @media (prefers-color-scheme: light) {
          .hero-root:not([data-theme="dark"]) .hero-vignette {
            background: radial-gradient(
              ellipse 80% 70% at 50% 45%,
              transparent 38%,
              rgba(28, 25, 21, 0.13) 100%
            );
            mix-blend-mode: normal;
          }
        }

        /* ── Content ──────────────────────────────────── */
        .hero-content {
          position: relative;
          z-index: 10;
          max-width: 720px;
          width: 100%;
          padding: 0 6vw;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          will-change: transform;
          opacity: 0;
          transform: translateY(36px);
          transition: opacity 1.2s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 1.2s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-content.is-in {
          opacity: 1;
          transform: translateY(0);
        }

        /* Glass eyebrow pill */
        .hero-eyebrow-row {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 1.85rem;
          padding: 8px 22px;
          border-radius: 999px;
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          -webkit-backdrop-filter: saturate(180%) blur(16px);
          backdrop-filter: saturate(180%) blur(16px);
          box-shadow: var(--glass-shadow), inset 0 1px 0 var(--glass-highlight);
          transition: background 0.4s ease, box-shadow 0.4s ease;
        }
        .hero-eyebrow {
          color: var(--brass);
          letter-spacing: 0.22em;
          text-transform: uppercase;
          font-size: 0.65rem;
          font-weight: 500;
          white-space: nowrap;
        }
        .hero-eyebrow-line {
          width: 26px;
          height: 1px;
          background: linear-gradient(90deg, transparent, var(--brass), transparent);
          opacity: 0.55;
        }

        .hero-title {
          font-family: "Cormorant Garamond", "Playfair Display", Georgia, serif;
          font-weight: 400;
          font-size: clamp(2.55rem, 5.8vw, 4.3rem);
          line-height: 1.09;
          letter-spacing: -0.03em;
          margin: 0 0 1.4rem;
          color: var(--text);
        }
        .hero-title span {
          display: block;
          opacity: 0;
          transform: translateY(22px);
          transition: opacity 1s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 1s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-content.is-in .hero-title span:nth-child(1) {
          transition-delay: 0.14s;
          opacity: 1;
          transform: none;
        }
        .hero-content.is-in .hero-title span:nth-child(2) {
          transition-delay: 0.28s;
          opacity: 1;
          transform: none;
        }
        .hero-content.is-in .hero-title span:nth-child(3) {
          transition-delay: 0.42s;
          opacity: 1;
          transform: none;
        }
        .hero-title em {
          font-style: italic;
          color: var(--brass);
          font-weight: 400;
        }

        .hero-sub {
          font-size: 1.05rem;
          line-height: 1.75;
          color: var(--text-muted);
          max-width: 34em;
          margin: 0 auto 0;
          opacity: 0;
          transform: translateY(16px);
          transition: opacity 1s 0.55s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 1s 0.55s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-content.is-in .hero-sub {
          opacity: 1;
          transform: none;
        }

        /* Glass hint chip */
        .hero-sub-hint {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 1.1rem;
          padding: 6px 16px;
          border-radius: 999px;
          font-size: 0.8rem;
          font-style: italic;
          color: var(--brass-soft);
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          -webkit-backdrop-filter: blur(12px);
          backdrop-filter: blur(12px);
          box-shadow: inset 0 1px 0 var(--glass-highlight);
          opacity: 0;
          transform: translateY(12px);
          transition: opacity 0.9s 0.7s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 0.9s 0.7s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-content.is-in .hero-sub-hint {
          opacity: 1;
          transform: none;
        }

        .hero-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 0.9rem;
          margin-top: 2rem;
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 1s 0.82s cubic-bezier(0.22, 1, 0.36, 1),
                      transform 1s 0.82s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-content.is-in .hero-actions {
          opacity: 1;
          transform: none;
        }

        .hero-btn {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          padding: 0.95rem 1.8rem;
          font-size: 0.9rem;
          font-weight: 500;
          letter-spacing: 0.035em;
          text-decoration: none;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }

        .hero-btn-primary {
          background: var(--brass);
          color: #0c0b09;
          border: 1px solid var(--brass);
        }
        [data-theme="light"] .hero-btn-primary,
        @media (prefers-color-scheme: light) {
          .hero-root:not([data-theme="dark"]) .hero-btn-primary {
            color: #f7f3eb;
          }
        }
        .hero-btn-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 36px var(--brass-glow);
          filter: brightness(1.07);
        }
        .hero-btn-primary svg {
          transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-btn-primary:hover svg {
          transform: translateX(5px);
        }

        /* Glass ghost button */
        .hero-btn-ghost {
          color: var(--text);
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          -webkit-backdrop-filter: saturate(180%) blur(16px);
          backdrop-filter: saturate(180%) blur(16px);
          box-shadow: var(--glass-shadow), inset 0 1px 0 var(--glass-highlight);
        }
        .hero-btn-ghost:hover {
          background: var(--glass-bg-strong);
          border-color: var(--brass);
          transform: translateY(-3px);
        }

        /* Scroll indicator */
        .hero-scroll {
          position: absolute;
          bottom: 2.1rem;
          left: 50%;
          transform: translateX(-50%);
          z-index: 10;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          color: var(--scroll);
          font-size: 0.64rem;
          letter-spacing: 0.24em;
          text-transform: uppercase;
          pointer-events: none;
        }
        .hero-scroll-track {
          width: 1px;
          height: 46px;
          background: var(--btn-ghost-border);
          position: relative;
          overflow: hidden;
        }
        .hero-scroll-line {
          position: absolute;
          top: -100%;
          left: 0;
          width: 100%;
          height: 40%;
          background: linear-gradient(to bottom, transparent, var(--brass));
          animation: heroScrollPulse 2.1s cubic-bezier(0.4, 0, 0.2, 1) infinite;
        }
        @keyframes heroScrollPulse {
          0%   { top: -40%; }
          100% { top: 120%; }
        }

        @media (max-width: 680px) {
          .hero-content { padding: 0 5vw; }
          .hero-title { font-size: clamp(2.1rem, 8.2vw, 3rem); }
          .hero-actions { flex-direction: column; width: 100%; }
          .hero-btn { justify-content: center; width: 100%; max-width: 280px; }
          .hero-eyebrow-row { padding: 7px 16px; }
        }
      `}</style>

      <section id="home" className="hero-root" ref={sectionRef}>
        {/* 3D home interior */}
        <div className="hero-canvas">
          <Hero3D />
        </div>

        {/* Atmosphere */}
        <div className="hero-scrim" />
        <div className="hero-spotlight" style={spotlightStyle} aria-hidden="true" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-vignette" aria-hidden="true" />

        {/* Content */}
        <div
          className={`hero-content ${loaded ? "is-in" : ""}`}
          style={contentTransform}
        >
          <div className="hero-eyebrow-row">
            <div className="hero-eyebrow-line" />
            <span className="hero-eyebrow">Interior Design &amp; Spatial Planning</span>
            <div className="hero-eyebrow-line" />
          </div>

          <h1 className="hero-title">
            <span>Rooms drafted</span>
            <span>around how</span>
            <span>
              <em>you</em> actually live.
            </span>
          </h1>

          <p className="hero-sub">
            Sarvah Interior and Infrastructure plans, sources and builds interiors
            end to end — from the first measured sketch to the last placed cushion.
          </p>

          <span className="hero-sub-hint">
            Move your cursor across the room — the light follows you.
          </span>

          <div className="hero-actions">
            <a href="#contact" className="hero-btn hero-btn-primary">
              <span>Start a project</span>
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a href="#gallery" className="hero-btn hero-btn-ghost">
              View the gallery
            </a>
          </div>
        </div>

        <div className="hero-scroll" aria-hidden="true">
          <span>Scroll</span>
          <div className="hero-scroll-track">
            <div className="hero-scroll-line" />
          </div>
        </div>
      </section>
    </>
  );
}