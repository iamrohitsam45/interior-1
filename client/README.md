# Verandah Studio — Interior Design Website

A React + Vite single-page site for an interior design studio, with an
interactive Three.js "blueprint" wireframe as the hero background.

## Sections
- **Home** — hero with a drag/mouse-reactive 3D wireframe room (Three.js)
- **Client logos** — trusted-by strip
- **Projects Handled** — running project log (case studies)
- **Gallery** — image mood board
- **Planning & Pricing** — three pricing tiers
- **Dashboard** — studio stats, yearly bar chart, category donut chart
- **Contact Us** — contact form + details
- **Visit Us** — studio address + stylised map

## Run it

```bash
npm install
npm run dev
```

Open the printed local URL (usually http://localhost:5173).

## Build for production

```bash
npm run build
npm run preview
```

## Customize
- Colors, type and spacing tokens live at the top of `src/index.css`.
- Copy for each section lives directly inside its component in `src/components/`.
- Gallery/Projects images are placeholder Unsplash URLs — swap the `img`/`src`
  fields in `src/components/Gallery.jsx` and `ProjectsHandled.jsx` with your
  own photography.
- The 3D hero (`src/components/Hero3D.jsx`) is plain Three.js — adjust the
  `buildFurniture()` function to change the wireframe layout.
