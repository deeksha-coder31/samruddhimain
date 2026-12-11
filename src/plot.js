// Full-screen "watch it being built" viewer. The construction film plays behind the page and is scrubbed by scrolling;
// each stage brings up its own short explanation (like a guided tour). Press Play to let it run on its own.
const FILM = "film/plot-build.mp4";
const STAGES = [
  [0, "The land", "Every layout begins as open land, chosen for its location and road access."],
  [0.12, "Survey and plot marking", "The site is surveyed and divided into equal, clearly marked plots with proper boundary lines."],
  [0.3, "Roads and avenues", "Wide internal roads are laid and lined with trees, so every plot opens onto a road."],
  [0.46, "Park and entrance", "A central park, pathways and a gated entrance give the layout its character."],
  [0.6, "Plots ready to build", "Marked, levelled and connected to the roads: each plot is ready for its owner to build on."],
  [0.74, "Homes rise", "Owners build on their plots and the layout begins to fill with homes."],
  [0.89, "A living community", "The finished layout: a gated neighbourhood of homes around its own park."],
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function openPlot(name, sub) {
  if (document.querySelector(".plotv")) return;
  const el = document.createElement("div");
  el.className = "plotv";
  el.innerHTML = `<video muted playsinline preload="auto" src="${FILM}"></video>
    <div class="plotv-veil"></div>
    <header><div><small>${esc(sub || "Project")}</small><h2>${esc(name)}</h2></div><button type="button" class="plotv-x" aria-label="Close">×</button></header>
    <ol class="plotv-dots" aria-hidden="true">${STAGES.map(() => "<li></li>").join("")}</ol>
    <div class="plotv-panel"><b class="plotv-n">01</b><div><small class="plotv-k"></small><h3 class="plotv-s"></h3><p class="plotv-d"></p></div></div>
    <div class="plotv-hint">Scroll to build</div>
    <div class="plotv-bar"><button type="button" class="plotv-play">Play</button><input type="range" min="0" max="1000" value="0" aria-label="Construction progress"><span class="plotv-pct">0%</span></div>
    <div class="plotv-scroll"><div></div></div>`;
  document.body.append(el);
  document.documentElement.classList.add("plotv-open");
  const $ = q => el.querySelector(q);
  const v = $("video"), sc = $(".plotv-scroll"), rg = $("input"), panel = $(".plotv-panel"), hint = $(".plotv-hint"),
    nEl = $(".plotv-n"), kEl = $(".plotv-k"), sEl = $(".plotv-s"), dEl = $(".plotv-d"), pc = $(".plotv-pct"), pb = $(".plotv-play"),
    dots = [...el.querySelectorAll(".plotv-dots li")];
  let p = 0, idx = -1, raf = 0, auto = false, last = 0;
  const apply = () => {
    p = Math.min(1, Math.max(0, p));
    if (v.duration) { const t = p * (v.duration - 0.05); if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t; }
    let i = 0; STAGES.forEach(([a], k) => { if (p >= a) i = k; });
    if (i !== idx) {
      idx = i;
      panel.classList.remove("in"); void panel.offsetWidth;
      nEl.textContent = String(i + 1).padStart(2, "0");
      kEl.textContent = `Stage ${i + 1} of ${STAGES.length}`;
      sEl.textContent = STAGES[i][1]; dEl.textContent = STAGES[i][2];
      panel.classList.add("in");
      dots.forEach((d, k) => d.classList.toggle("on", k <= i));
    }
    hint.style.opacity = p > 0.04 ? 0 : 1;
    pc.textContent = Math.round(p * 100) + "%"; rg.value = Math.round(p * 1000);
  };
  const setScroll = () => { sc.scrollTop = p * (sc.scrollHeight - sc.clientHeight); };
  const stopAuto = () => { auto = false; pb.textContent = p >= 1 ? "Replay" : "Play"; };
  sc.addEventListener("scroll", () => { if (auto) return; p = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight); apply(); });
  ["wheel", "touchstart", "pointerdown"].forEach(ev => sc.addEventListener(ev, () => { if (auto) stopAuto(); }, { passive: true }));
  rg.addEventListener("input", () => { stopAuto(); p = rg.value / 1000; setScroll(); apply(); });
  const tick = ts => {
    raf = requestAnimationFrame(tick);
    if (!auto) return;
    const dt = last ? Math.min(0.1, (ts - last) / 1000) : 0; last = ts;
    p += dt / 26; if (p >= 1) { p = 1; stopAuto(); }
    setScroll(); apply();
  };
  pb.onclick = () => { if (auto) { stopAuto(); return; } if (p >= 1) p = 0; auto = true; last = 0; pb.textContent = "Pause"; };
  v.addEventListener("loadedmetadata", apply);
  const close = () => { cancelAnimationFrame(raf); el.remove(); document.documentElement.classList.remove("plotv-open"); removeEventListener("keydown", key); };
  const key = e => {
    if (e.key === "Escape") close();
    else if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); stopAuto(); p = Math.min(1, p + 0.06); setScroll(); apply(); }
    else if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); stopAuto(); p = Math.max(0, p - 0.06); setScroll(); apply(); }
  };
  addEventListener("keydown", key);
  $(".plotv-x").onclick = close;
  apply(); raf = requestAnimationFrame(tick);
  setTimeout(() => { if (p === 0) { auto = true; pb.textContent = "Pause"; } }, 900);
}
