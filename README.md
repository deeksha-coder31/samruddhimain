# Samruddhi Infra website

Frontend only (Vite + vanilla JS). `npm install && npm run dev` to run. Vercel: framework Vite, output `dist`.

- Contact details and product text: `src/data.js` (enquiry form sends to WhatsApp once `WhatsApp` is filled, with country code)
- Pages: `src/site.js` · Look and motion: `src/site.css` · Chat answers: `src/chat.js`
- 3D flats (floors and flats per floor at the top): `src/flats.js`
- Product photos: `public/photos/<name>.jpg`
- Films: `public/film/`. Optional 4K: `bash scripts/upscale-4k.sh` on a Mac makes `cN-4k.mp4`, used automatically on large screens
- Version before this rebuild: `_before_rebuild/`
