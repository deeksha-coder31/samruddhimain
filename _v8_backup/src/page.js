import { lenis, onFrame, observeReveals, curtainOpen, countUp } from "./ui.js";
import "./page.css";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

curtainOpen();
observeReveals();

// ---- films: one plays at a time, with sound ----
const films = $$(".film:not(.ph-film)");
films.forEach(f => {
  const v = $("video", f), btn = $(".play", f);
  btn && btn.addEventListener("click", () => {
    films.forEach(o => { if (o !== f) { $("video", o).pause(); o.classList.remove("playing"); } });
    v.muted = false; v.controls = true; v.loop = false; v.currentTime = v.dataset.fresh ? v.currentTime : 0; v.dataset.fresh = 1;
    v.play(); f.classList.add("playing");
  });
  v.addEventListener("pause", () => { if (v.ended) f.classList.remove("playing"); });
  v.addEventListener("ended", () => { f.classList.remove("playing"); v.controls = false; });
});
// silent living preview of the first film until the visitor presses play
const first = films[0] && $("video", films[0]);
if (first) { first.muted = true; first.loop = true; first.play().catch(() => {}); }

// ---- statement: words light up as you scroll ----
$$(".statement p").forEach(p => {
  p.innerHTML = p.innerHTML.replace(/(<em>.*?<\/em>)|([^\s<]+)/g, (m, em) => em ? em.replace(/<em>(.*?)<\/em>/, (_, t) => t.split(" ").map(w => `<span class="wd g">${w}</span>`).join(" ")) : `<span class="wd">${m}</span>`);
});
const words = $$(".statement .wd");

// ---- card tilt + light follow ----
$$(".card, .cap-t").forEach(c => {
  c.insertAdjacentHTML("beforeend", '<i class="shine"></i>');
  c.addEventListener("pointermove", e => {
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 10}deg) rotateX(${(0.5 - y) * 8}deg) translateZ(6px)`;
    c.style.setProperty("--mx", x * 100 + "%"); c.style.setProperty("--my", y * 100 + "%");
  });
  c.addEventListener("pointerleave", () => (c.style.transform = ""));
});

// ---- count-ups ----
const cio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } }), { threshold: 0.6 });
$$("[data-count]").forEach(el => cio.observe(el));

// ---- per-frame: parallax images, lit words, dim 3D after hero ----
const pimgs = $$(".pimg img, .next img");
onFrame(() => {
  const vh = innerHeight;
  pimgs.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) return;
    const k = (r.top + r.height / 2 - vh / 2) / vh;
    img.style.transform = `translateY(${k * -8 - 6}%)`;
  });
  words.forEach(w => { const r = w.getBoundingClientRect(); w.classList.toggle("lit", r.top < vh * 0.72); });
  document.body.classList.toggle("deep", scrollY > vh * 0.75);
});

// ---- 3D backdrop: the page's own station, slowly orbiting ----
const canvas = $("#gl");
const which = document.body.dataset.station;
if (canvas && which) setTimeout(() => {
  Promise.all([import("./three/engine.js"), import("./three/stations.js")]).then(([{ createEngine, isPhone }, S]) => {
    const E = createEngine(canvas, { bloom: 0.55, fog: 0.016, dust: 900, spread: 160 });
    const { camera, scene } = E;
    const st = S[which]();
    scene.add(st.group);
    const cfg = {
      township: { r: 46, h: 26, y: 0, look: 0 },
      globe: { r: 24, h: 6, y: 10, look: 10 },
      ocean: { r: 30, h: 5, y: 0, look: 3 },
      metals: { r: 20, h: 8, y: 0, look: 2 },
      rewards: { r: 22, h: 6, y: 0, look: 6.5 },
    }[which];
    const l = new E.THREE.PointLight(0xffd27a, 90, 60, 1.8); l.position.set(0, cfg.look + 8, 6); scene.add(l);
    let t0 = performance.now() / 1000, last = 0;
    onFrame(t => {
      const sc = Math.min(1, scrollY / innerHeight);
      const a = t * 0.06 + sc * 0.8, r = cfg.r * (1 + sc * 0.25);
      camera.position.set(Math.sin(a) * r, cfg.h + sc * 6, Math.cos(a) * r);
      camera.lookAt(0, cfg.look, 0);
      if (!isPhone) camera.setViewOffset(innerWidth, innerHeight, -innerWidth * 0.2 * (1 - sc), 0, innerWidth, innerHeight);
      const local = Math.min(1, (performance.now() / 1000 - t0) / 2.6);
      st.update(t, local);
      if (sc < 1 || t - last > 0.25) { E.render(t); last = t; } // throttle once the hero is gone
    });
    canvas.style.opacity = 1;
  });
}, 1000);
void lenis;
