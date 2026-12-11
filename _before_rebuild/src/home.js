import { lenis, onFrame, countUp } from "./ui.js";
import "./home.css";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sections = $$(".st");
const rail = $$(".rail i");

// split hero words into letters for the kinetic intro
$$(".kin .w").forEach(w => {
  const em = w.querySelector("em"), target = em || w, txt = target.textContent;
  target.innerHTML = [...txt].map((c, i) => `<span class="ch" style="--d:${i * 0.045}s">${c}</span>`).join("");
});

// loader: fake-smooth progress while the world compiles, then lift
const fill = $("#ld-fill"), pc = $("#ld-pc");
let shown = 0, ready = false;
function loaderTick() {
  const goal = ready ? 100 : Math.min(88, shown + 1.4);
  shown += (goal - shown) * 0.12;
  fill.style.transform = `scaleX(${shown / 100})`;
  pc.textContent = `Building the world · ${Math.round(shown)}%`;
  if (shown > 99.4) { document.body.classList.add("ready"); setTimeout(() => $("#loader").remove(), 1200); return; }
  requestAnimationFrame(loaderTick);
}
requestAnimationFrame(loaderTick);

// section scroll state → camera stop index
const locals = new Array(sections.length).fill(0);
let cam = 0, active = -1;
function measure() {
  const vh = innerHeight;
  cam = 0;
  sections.forEach((s, i) => {
    const r = s.getBoundingClientRect();
    const span = Math.max(1, r.height - vh);
    const L = Math.min(1, Math.max(0, -r.top / span));
    locals[i] = L;
    if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) {
      // hold on station i for most of the section, then fly to the next
      const fly = i < sections.length - 1 ? smoothstep(0.58, 1, L) : 0;
      cam = i + fly;
      const vis = L < 0.7 || i === sections.length - 1;
      if (i !== active) setActive(i);
      s.classList.toggle("out", !vis);
    }
  });
}
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function setActive(i) {
  active = i;
  sections.forEach((s, k) => s.classList.toggle("on", k === i));
  rail.forEach((r, k) => r.classList.toggle("on", k === i));
  const s = sections[i];
  if (s.dataset.place) { $("#cplace").textContent = s.dataset.place; $("#cxy").textContent = s.dataset.xy; }
  document.body.classList.toggle("at-top", i === 0);
  document.body.classList.toggle("at-end", i === sections.length - 1);
  $$("[data-count]", s).forEach(el => { if (!el.dataset.done) { el.dataset.done = 1; countUp(el); } });
}

// nav buttons fly to a section
$$("[data-go]").forEach(a => a.addEventListener("click", e => {
  e.preventDefault();
  const s = sections[+a.dataset.go];
  lenis.scrollTo(s, { duration: 2.4, easing: t => 1 - Math.pow(1 - t, 4) });
}));
rail.forEach(r => r.addEventListener("click", () => lenis.scrollTo(sections[+r.dataset.k], { duration: 2.4 })));

// boot the 3D world (lazy so the loader paints first)
let world = null;
const canvas = $("#gl");
import("./three/world.js").then(({ createWorld }) => {
  try {
    world = createWorld(canvas);
    measure();
    world.frame(0, cam, locals); // compile shaders before lifting the curtain
    ready = true;
  } catch (err) {
    console.error(err);
    document.body.classList.add("no-gl"); ready = true;
  }
});

onFrame(t => {
  measure();
  if (world) world.frame(t, cam, locals);
});
addEventListener("resize", measure);
