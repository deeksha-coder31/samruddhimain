import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource-variable/manrope";
import "./styles.css";
import { CONFIG } from "./config.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const phone = innerWidth / innerHeight < 1.05 || innerWidth < 760;
const ROUTES = ["home", "trade", "fisheries", "metals", "rewards", "projects", "contact"];
const INFO = {
  trade:     { n: 1, t: "Global Trade",     eb: "Exports & imports",     fx: 50 },
  fisheries: { n: 2, t: "Fisheries",        eb: "Fisheries trading",     fx: 40 },
  metals:    { n: 3, t: "Gold & Copper",    eb: "Gold & copper imports", fx: 55 },
  rewards:   { n: 4, t: "Income & Rewards", eb: "Income, awards & rewards", fx: 50 },
  projects:  { n: 5, t: "Ongoing Projects", eb: "Ongoing projects",      fx: 50 },
  contact:   { n: 6, t: "Get in touch",     eb: "Strong foundations. Brighter tomorrows.", fx: 55 },
};
const CAPS = {
  trade:     [[0.3, "From Karnataka's farms"], [4.5, "to ports across the world."], [10, "Connecting markets."], [14.5, "Creating opportunities."]],
  fisheries: [[0.3, "Every morning, the harbour wakes."], [5, "Fresh catch, traded daily."], [10.5, "Quality. Hygiene. Freshness."], [15, "From ocean to opportunity."]],
  metals:    [[0.3, "Gold at 999.9 purity."], [5, "Secure. Certified. Documented."], [10.5, "Copper cathodes, billets & rods."], [15, "Precious metals. Reliable sourcing."]],
  rewards:   [[0.3, "Rewarding people."], [5, "Silver · Gold · Platinum · Diamond"], [10.5, "From a Dubai trip to a Mercedes."], [15, "Building bigger tomorrows."]],
  projects:  [[0.3, "Premium villa townships."], [5, "Manipal · Kapu · Udupi"], [10.5, "Plots near Bengaluru Airport."], [15, "Hejamadi · Mysuru · Bangalore"]],
  contact:   [[0.3, "Strong foundations."], [4.5, "Brighter tomorrows."]],
};
const src = (n) => `./film/c${n}${phone ? "-720" : ""}.mp4`;

// poster images (resolved against the page so they work in dev and in the build)
$$("[data-img]").forEach((el) => el.style.setProperty("--img", `url("${new URL(el.dataset.img, document.baseURI).href}")`));

// ---------- hero video (home only) ----------
const hv = $("#hv");
hv.src = src(0);
hv.play().catch(() => {});

// ---------- film overlay ----------
const film = $("#film"), fv = $("#fv"), fprog = $("#f-prog"), fspin = $("#f-spin"), fcap0 = null;
let filmRoute = null, filmTimer = 0, onDone = null;
const primed = {};
function prime(r) { // start downloading a film as soon as the finger / mouse touches its card
  if (!INFO[r] || primed[r]) return;
  const v = document.createElement("video"); v.muted = true; v.preload = "auto"; v.src = src(INFO[r].n); v.load(); primed[r] = v;
}
function openFilm(r, done) {
  const info = INFO[r]; if (!info) return done();
  filmRoute = r; onDone = done;
  $("#f-title").textContent = info.t; $("#f-eb").textContent = info.eb;
  fv.style.objectPosition = `${info.fx}% 50%`;
  capIdx = -1; fcap.classList.remove("show"); fv.src = src(info.n); fv.currentTime = 0; fv.muted = !soundOn; $("#f-mute").textContent = soundOn ? "Sound on" : "Sound off"; fprog.style.transform = "scaleX(0)";
  film.classList.add("open"); film.setAttribute("aria-hidden", "false"); document.body.classList.add("lock");
  fspin.classList.add("on");
  fv.play().catch(() => { fv.muted = true; $("#f-mute").textContent = "Tap for sound"; fv.play().catch(() => {}); });
  clearTimeout(filmTimer); filmTimer = setTimeout(() => { if (fv.readyState < 3) finishFilm(); }, 12000); // never trap the visitor
}
function closeFilmUI() {
  clearTimeout(filmTimer); fv.pause();
  film.classList.remove("open"); film.setAttribute("aria-hidden", "true"); document.body.classList.remove("lock");
}
function finishFilm() { const d = onDone; onDone = null; filmRoute = null; if (d) d(); closeFilmUI(); }
fv.addEventListener("playing", () => { fspin.classList.remove("on"); clearTimeout(filmTimer); });
fv.addEventListener("waiting", () => fspin.classList.add("on"));
const fcap = $("#f-cap");
let capIdx = -1;
function updateCap() {
  const list = CAPS[filmRoute] || []; let k = -1;
  for (let i = 0; i < list.length; i++) if (fv.currentTime >= list[i][0]) k = i;
  if (k === capIdx) return; capIdx = k;
  fcap.classList.remove("show");
  if (k < 0) return;
  void fcap.offsetWidth; fcap.textContent = list[k][1]; fcap.classList.add("show");
}
fv.addEventListener("timeupdate", () => { if (fv.duration) fprog.style.transform = `scaleX(${fv.currentTime / fv.duration})`; updateCap(); });
fv.addEventListener("ended", () => { if (filmRoute) finishFilm(); });
fv.addEventListener("error", () => { if (filmRoute) finishFilm(); });
$("#f-skip").addEventListener("click", finishFilm);
$("#f-back").addEventListener("click", () => { onDone = null; filmRoute = null; closeFilmUI(); location.hash = "#/"; });
let soundOn = true;
$("#f-mute").addEventListener("click", (e) => { soundOn = fv.muted ? true : !soundOn; fv.muted = !soundOn; e.currentTarget.textContent = soundOn ? "Sound on" : "Sound off"; e.currentTarget.setAttribute("aria-pressed", String(soundOn)); });
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (em.classList.contains("open")) closeEnq(); else if (filmRoute) finishFilm(); } });

// ---------- pages + routing ----------
const pages = Object.fromEntries($$(".page").map((p) => [p.dataset.r, p]));
const tabs = $$("#tabs a");
function showPage(r) {
  for (const k in pages) pages[k].hidden = k !== r;
  tabs.forEach((a) => { const on = a.dataset.r === r; a.classList.toggle("on", on); if (on) a.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); });
  document.title = r === "home" ? "Samruddhi Infra — Infrastructure · Global Trade · Fisheries" : `${INFO[r].t} — Samruddhi Infra`;
  if (r === "home") hv.play().catch(() => {}); else hv.pause();
  scrollTo(0, 0);
  requestAnimationFrame(() => observeNew(pages[r]));
}
function routeNow() {
  let r = location.hash.replace(/^#\/?/, "").split("?")[0] || "home";
  if (!ROUTES.includes(r)) r = "home";
  if (filmRoute) { onDone = null; filmRoute = null; closeFilmUI(); }
  if (r === "home") return showPage("home");
  for (const k in pages) pages[k].hidden = true; // film first, details after
  openFilm(r, () => showPage(r));
}
addEventListener("hashchange", routeNow);
$$(".watch").forEach((b) => b.addEventListener("click", () => { const r = b.dataset.r; openFilm(r, () => { scrollTo(0, 0); }); }));
$$(".card").forEach((c) => { ["pointerenter", "touchstart"].forEach((ev) => c.addEventListener(ev, () => prime(c.dataset.r), { passive: true })); });
$$("#tabs a").forEach((a) => ["pointerenter", "touchstart"].forEach((ev) => a.addEventListener(ev, () => prime(a.dataset.r), { passive: true })));
$$("[data-scroll]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); $("#explore").scrollIntoView({ behavior: "smooth" }); }));
addEventListener("click", (e) => { // tapping the tab you are already on = replay / go top
  const a = e.target.closest && e.target.closest("#tabs a, .card, .pnext"); if (!a) return;
  const h = a.getAttribute("href"); if (h === location.hash || (h === "#/" && !location.hash)) { e.preventDefault(); routeNow(); }
});

// ---------- reveals ----------
$$(".ln").forEach((l) => l.style.setProperty("--i", [...l.parentElement.children].indexOf(l)));
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
const co = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const el = e.target, to = +el.dataset.count, t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); co.unobserve(el);
}), { threshold: 0.6 });
let ri = 0;
function observeNew(root) {
  $$(".reveal,.mega,.t1,.t2", root).forEach((el) => { if (el.classList.contains("in") || el.__o) return; el.__o = 1; if (el.classList.contains("reveal")) el.style.setProperty("--d", (ri++ % 3) * 70 + "ms"); io.observe(el); });
  $$("[data-count]", root).forEach((el) => { if (el.__c) return; el.__c = 1; el.textContent = "0"; co.observe(el); });
}
$("#yr").textContent = new Date().getFullYear();

// ---------- enquiry (frontend only) ----------
const em = $("#enqm"), emItem = $("#em-item"), emOk = $("#em-ok");
let emTopic = "";
function send(topic, name, ph) {
  const msg = `Hello Samruddhi Infra, I'm ${name} (${ph}). I'd like to enquire about: ${topic}.`;
  if (CONFIG.whatsapp) window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
  else if (CONFIG.email) location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Enquiry — " + topic)}&body=${encodeURIComponent(msg)}`;
}
function valid(form) {
  const f = new FormData(form), name = (f.get("name") || "").toString().trim(), ph = (f.get("phone") || "").toString().trim();
  if (!name || ph.replace(/\D/g, "").length < 8) { form.querySelector(name ? "[name=phone]" : "[name=name]").focus(); return null; }
  return { name, ph, f };
}
function openEnq(topic) { emTopic = topic; emItem.textContent = topic; emOk.hidden = true; em.classList.add("open"); em.setAttribute("aria-hidden", "false"); document.body.classList.add("lock"); setTimeout(() => $("[name=name]", em).focus(), 60); }
function closeEnq() { em.classList.remove("open"); em.setAttribute("aria-hidden", "true"); if (!filmRoute) document.body.classList.remove("lock"); }
addEventListener("click", (e) => { const b = e.target.closest && e.target.closest(".enq-open"); if (b) openEnq(b.dataset.topic || "General enquiry"); });
$(".em-back").addEventListener("click", closeEnq); $(".em-x").addEventListener("click", closeEnq);
$("#enq2").addEventListener("submit", (e) => { e.preventDefault(); const v = valid(e.target); if (!v) return; send(emTopic, v.name, v.ph); emOk.hidden = false; });
$("#enq").addEventListener("submit", (e) => { e.preventDefault(); const v = valid(e.target); if (!v) return; send(v.f.get("topic"), v.name, v.ph); $("#form-ok").hidden = false; });
// "Enquire to buy" on every product / catch / metal / project row, "Join" on each tier
$$("#pg-trade .rows li, #pg-fisheries .rows li, #pg-metals .rows li, #pg-projects .rows li").forEach((li) => {
  const name = $("b", li).textContent.trim();
  if (/Port|Harbour/.test(name)) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "enq enq-open"; b.dataset.topic = name; b.textContent = "Enquire to buy"; li.appendChild(b);
});
$$(".tier").forEach((t) => { const n = $("h3", t).textContent, b = document.createElement("button"); b.type = "button"; b.className = "enq enq-open"; b.dataset.topic = n + " package"; b.textContent = "Join " + n; t.appendChild(b); });

// ---------- go ----------
observeNew(document);
routeNow();
