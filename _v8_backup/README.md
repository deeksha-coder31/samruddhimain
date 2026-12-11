# Samruddhi Infra website (v8, real-time 3D)

Vite + Three.js + Lenis. No framework.

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # outputs dist/ (deploy dist on Vercel, framework "Vite")

## Pages
- `index.html` : the main page. One continuous 3D world; scrolling flies the camera
  past a station for each work area (no videos on this page).
- `infra.html` : Samruddhi Infras. Both explainer films at the top (`public/media/infra-*.mp4`).
- `trade.html`, `fisheries.html`, `metals.html`, `rewards.html` : same layout, with a
  marked video placeholder. To add a film, put it in `public/media/` (e.g. `trade.mp4`)
  and copy the `<figure class="film ...">` block from `infra.html` in place of the placeholder.

## Code
- `src/three/stations.js` : the 3D models (emblem, pillars, township, globe, ocean, metals, rewards)
- `src/three/world.js` : camera path for the main page
- `src/three/engine.js` : renderer, lighting, bloom, gold dust
- `src/home.js`, `src/page.js`, `src/ui.js` : scroll, text motion, transitions, video players
- `public/img/` : images cropped from the brochure

Items marked "Placeholder" on the pages still need real content (contact details, plot prices,
terms, three more Bengaluru advantages, and the four films).

The previous version's page files are in `_v7_backup/`.
