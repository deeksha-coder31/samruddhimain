// Shared UI: icons, smooth scroll, header, menu, reveals, page-transition curtain, enquiry form.
import Lenis from "lenis";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource-variable/manrope";
import "./base.css";

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  pin: '<path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.4"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  hand: '<path d="M2 12l4-4 4 1 3-2 4 3 5-1M2 12l5 5 2-1 2 2 2-2 2 1 5-5M13 7l-3 3a2 2 0 003 2"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 010 6M18 14c2 .7 3.5 2.7 3.5 6"/>',
  box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10"/>',
  snow: '<path d="M12 2v20M3.5 7l17 10M3.5 17l17-10M9 4l3 2 3-2M9 20l3-2 3 2"/>',
  leaf: '<path d="M5 19C4 11 9 4 20 4c0 10-6 16-14 15zM5 19c3-5 6-8 10-10"/>',
  doc: '<path d="M6 2h9l4 4v16H6zM14 2v5h5M9 12h7M9 16h7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  coins: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3 3 7 3s7-1.3 7-3v-6"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  road: '<path d="M8 3L4 21M16 3l4 18M12 4v3M12 10v4M12 17v3"/>',
  gate: '<path d="M3 21V8h18v13M3 8l2-4h14l2 4M8 21v-8h8v8"/>',
  cctv: '<rect x="3" y="6" width="13" height="7" rx="1.5" transform="rotate(12 9 9)"/><path d="M15 13l3 2M7 15v5H4"/>',
  drop: '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  pipe: '<path d="M3 8h7v8H3M10 12h11M17 8v8"/>',
  lamp: '<path d="M9 21h6M12 21V8M12 8c0-3 2-5 6-5M15 3h5v3h-5z"/>',
  tree: '<path d="M12 22v-6M12 2l6 8h-3l4 6H5l4-6H6z"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  fish: '<path d="M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3z"/><circle cx="8" cy="11" r=".7"/>',
  building: '<path d="M4 21V5l8-3v19M12 9l8 3v9M2 21h20M8 8v.01M8 12v.01M8 16v.01M16 15v.01M16 18v.01"/>',
  plane: '<path d="M2 16l20-8-4 10-5-3-3 4v-5l9-6-11 5z"/>',
  car: '<path d="M3 16v-4l2-5h14l2 5v4H3zM3 12h18"/><circle cx="7" cy="16.5" r="1.8"/><circle cx="17" cy="16.5" r="1.8"/>',
  gem: '<path d="M6 3h12l4 6-10 12L2 9zM2 9h20M9 3l3 18M15 3l-3 18"/>',
};
const sprite = document.createElement("div");
sprite.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS).map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join("")}</defs></svg>`;
document.body.prepend(sprite.firstChild);

export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
export const lenis = new Lenis({ duration: 1.25, smoothWheel: !reduced, wheelMultiplier: 0.9, touchMultiplier: 1.4 });
const tickers = new Set();
export const onFrame = fn => tickers.add(fn);
function raf(time) { lenis.raf(time); tickers.forEach(f => f(time / 1000)); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

// header
const hud = document.getElementById("hud");
lenis.on("scroll", ({ scroll }) => hud && hud.classList.toggle("solid", scroll > 40));

// burger menu
const burger = document.getElementById("burger");
if (burger) burger.addEventListener("click", () => {
  const open = document.body.classList.toggle("menu-open");
  burger.setAttribute("aria-expanded", open);
  open ? lenis.stop() : lenis.start();
});
document.querySelectorAll(".sheet a").forEach(a => a.addEventListener("click", () => { document.body.classList.remove("menu-open"); lenis.start(); }));

// reveal on view
export function observeReveals(root = document) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  root.querySelectorAll(".rv, .ln, .reveal-group").forEach(el => io.observe(el));
}

// page transitions: curtain closes, then navigate
const curtain = document.getElementById("curtain");
export function curtainOpen() { if (curtain) { void curtain.offsetWidth; setTimeout(() => curtain.classList.add("open"), 40); } }
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a || !curtain) return;
  const href = a.getAttribute("href");
  if (!href || href.startsWith("#") || a.target === "_blank" || e.metaKey || e.ctrlKey || /^(https?:|mailto:|tel:)/.test(href)) return;
  e.preventDefault();
  curtain.classList.remove("open"); curtain.classList.add("close");
  setTimeout(() => (location.href = href), reduced ? 0 : 950);
});
addEventListener("pageshow", e => { if (e.persisted && curtain) { curtain.classList.remove("close"); curtain.classList.add("open"); } });

// count-up numbers
export function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// enquiry form (front-end only until a WhatsApp/email endpoint is set)
document.querySelectorAll("form.enq").forEach(f => f.addEventListener("submit", e => {
  e.preventDefault();
  const ok = [...f.querySelectorAll("[required]")].every(i => i.value.trim());
  if (!ok) { f.classList.add("err"); return; }
  f.classList.remove("err"); f.querySelector(".ok").hidden = false; f.reset();
}));
