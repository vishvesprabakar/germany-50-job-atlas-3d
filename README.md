# Germany Job Atlas — 50 Job Websites (Interactive 3D)

An interactive 3D spatial web guide organizing 50 job websites for Germany across 11 field categories.

## Key Features
- **Procedural 3D World (Zero External Assets):** Custom GLSL iridescent prism core, Fresnel shell shaders, brushed-brass astrolabe rings, chapter sculptures, and an `InstancedMesh` ambient field built procedurally in Three.js / React Three Fiber.
- **Scroll-Driven Camera Choreography:** `Lenis` inertial scrolling synced with `GSAP` `ScrollTrigger` moves the camera smoothly across 6 architectural Z-depth chapters (`00 / 05` through `05 / 05`), shifting lighting moods and focal targets.
- **50 Job Portals Across 11 Categories:** Interactive 3D spatial nodes, selectable semantic HTML cards, keyword search, tag filters, direct outbound links, and dual-language (`EN ↔ DE`) job title examples.
- **Interactive "Pick 3 to 5" Stack Builder:** Persistent `localStorage` shortlist with live balance feedback, one-click checklist copy, and offline CSV export.
- **Optional Web Audio Soundscape:** Subtle generative chord drone and UI tick synthesis (muted by default).
- **Accessible & Mobile-Ready:** Respects `prefers-reduced-motion`, adapts FOV and particle density below `768px`, and keeps every portal readable and keyboard-accessible.

## Tech Stack
- React 18 + Vite 6
- Three.js + `@react-three/fiber` + `@react-three/drei`
- GSAP (`ScrollTrigger`) + Lenis
- Tailwind CSS + `lucide-react`

## Local Development
```bash
npm install
npm run dev
```

## Production Build & Preview
```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages
1. Create a new GitHub repository (e.g. `germany-50-job-atlas-3d`).
2. Push this project to `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Germany Job Atlas 3D"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/germany-50-job-atlas-3d.git
   git push -u origin main
   ```
3. In your GitHub repo, open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow builds and deploys automatically on every push to `main`.

> `vite.config.js` uses `base: './'`, so asset paths work seamlessly under any GitHub Pages repository name, custom domain, or local preview.

## Notes
All links were checked on **10 December 2026**. Websites change over time, so verify availability when applying.
