// Full-screen "watch it being built" viewer. The film is scrubbed by scrolling (or by pressing Play).
const STAGES = [
  [0, "Open land, ready for development"], [0.16, "Survey and plot boundaries marked"], [0.32, "Roads and avenues laid"],
  [0.48, "Park, trees and entrance gate"], [0.62, "Foundations begin on every plot"], [0.76, "Homes rise across the layout"],
  [0.9, "Finishing, gardens and lights"], [0.985, "A complete gated community"],
];
const fileFor = n => "film/plot-" + n.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".mp4";

export function openPlot(name, sub) {
  if (document.querySelector(".plotv")) return;
  const el = document.createElement("div");
  el.className = "plotv";
  el.innerHTML = `<video muted playsinline preload="auto" src="${fileFor(name)}"></video>
    <div class="plotv-veil"></div>
    <header><div><small>${sub || "Project"}</small><h2>${name}</h2></div><button type="button" class="plotv-x" aria-label="Close">×</button></header>
    <div class="plotv-info"><b class="plotv-n">01</b><div><em class="plotv-s"></em><p>Scroll to watch your plot being built</p></div></div>
    <div class="plotv-bar"><button type="button" class="plotv-play">Play</button><input type="range" min="0" max="1000" value="0" aria-label="Construction progress"><span class="plotv-pct">0%</span></div>
    <div class="plotv-scroll"><div></div></div>`;
  document.body.append(el);
  document.documentElement.classList.add("plotv-open");
  const v = el.querySelector("video"), sc = el.querySelector(".plotv-scroll"), rg = el.querySelector("input"),
    sEl = el.querySelector(".plotv-s"), nEl = el.querySelector(".plotv-n"), pc = el.querySelector(".plotv-pct"), pb = el.querySelector(".plotv-play");
  let p = 0, shown = -1, raf = 0, auto = false, last = 0;
  v.addEventListener("error", () => { if (!v.dataset.fb) { v.dataset.fb = 1; v.src = "film/plot-manipal-kapu.mp4"; } }, { once: false });
  const apply = () => {
    p = Math.min(1, Math.max(0, p));
    if (v.duration) { const t = p * (v.duration - 0.05); if (Math.abs(v.currentTime - t) > 0.02) v.currentTime = t; }
    let i = 0; STAGES.forEach(([a], k) => { if (p >= a) i = k; });
    sEl.textContent = STAGES[i][1]; nEl.textContent = String(i + 1).padStart(2, "0");
    pc.textContent = Math.round(p * 100) + "%"; rg.value = Math.round(p * 1000);
  };
  const setScroll = () => { sc.scrollTop = p * (sc.scrollHeight - sc.clientHeight); };
  sc.addEventListener("scroll", () => { if (auto) return; p = sc.scrollTop / Math.max(1, sc.scrollHeight - sc.clientHeight); apply(); });
  rg.addEventListener("input", () => { auto = false; pb.textContent = "Play"; p = rg.value / 1000; setScroll(); apply(); });
  const tick = ts => {
    raf = requestAnimationFrame(tick);
    if (!auto) return;
    const dt = last ? (ts - last) / 1000 : 0; last = ts;
    p += dt / 16; if (p >= 1) { p = 1; auto = false; pb.textContent = "Replay"; }
    setScroll(); apply();
  };
  pb.onclick = () => { if (p >= 1) p = 0; auto = !auto; last = 0; pb.textContent = auto ? "Pause" : "Play"; };
  v.addEventListener("loadedmetadata", apply);
  const close = () => { cancelAnimationFrame(raf); el.remove(); document.documentElement.classList.remove("plotv-open"); removeEventListener("keydown", key); };
  const key = e => { if (e.key === "Escape") close(); };
  addEventListener("keydown", key);
  el.querySelector(".plotv-x").onclick = close;
  apply(); raf = requestAnimationFrame(tick);
  setTimeout(() => { auto = true; pb.textContent = "Pause"; }, 600);
}
