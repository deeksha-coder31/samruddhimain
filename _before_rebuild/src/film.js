// Film-first navigation: clicking a section plays its explainer video, then the page
// scrolls to that section's details. Nothing plays on the main page itself.
const $ = (s, r = document) => r.querySelector(s);
const phone = matchMedia("(max-width:760px)").matches;

// own:true = your own finished explainer (has its own logo/captions) — no overlays added.
const FILMS = {
  home:      { src: "film/intro.mp4",    own: true,  title: "Samruddhi Infra" },
  trade:     { src: `film/c1${phone ? "-720" : ""}.mp4`, title: "Global trade",
               place: ["New Mangalore Port", "12.9141° N · 74.8560° E"],
               caps: [[0.3, "From Karnataka's farms"], [4.5, "to ports across the world."], [10, "Connecting markets."], [14.5, "Creating opportunities."]] },
  fisheries: { src: `film/c2${phone ? "-720" : ""}.mp4`, title: "Fisheries",
               place: ["Malpe Harbour, Udupi", "13.3700° N · 74.7000° E"],
               caps: [[0.3, "Fresh from the coast."], [5, "Sorted, weighed and shipped."], [10.5, "Quality you can trust."], [15, "Sustainable growth."]] },
  metals:    { src: `film/c3${phone ? "-720" : ""}.mp4`, title: "Gold & copper",
               place: ["Mumbai Port", "18.9220° N · 72.8347° E"],
               caps: [[0.3, "Gold. Copper."], [4.5, "Sourced from trusted global markets."], [10.5, "Certified purity."], [15, "Secure, documented supply."]] },
  rewards:   { src: `film/c4${phone ? "-720" : ""}.mp4`, title: "Income & rewards",
               place: ["Dubai, UAE", "25.2048° N · 55.2708° E"],
               caps: [[0.3, "Grow with us."], [5, "Rewards that take you further."], [10.5, "From car keys..."], [14.5, "...to Dubai."]] },
  projects:  { src: "film/projects.mp4", own: true,  title: "Ongoing projects" },
  contact:   { src: `film/c6${phone ? "-720" : ""}.mp4`, title: "Enquire",
               place: ["Bengaluru, Karnataka", "12.9716° N · 77.5946° E"],
               caps: [[0.3, "Strong foundations."], [4.5, "Brighter tomorrows."]] },
};

const root = document.createElement("div");
root.id = "film";
root.setAttribute("aria-hidden", "true");
root.innerHTML = `
<video id="fv" playsinline preload="auto"></video>
<div class="fshade"></div>
<img class="flogo" src="logo.png" alt="Samruddhi Infra">
<p class="fcap" id="f-cap"></p>
<div class="floc" id="f-loc"><i></i><div><b></b><small></small></div></div>
<div class="fbot">
  <div class="fctl">
    <button type="button" id="f-mute">Sound on</button>
    <button type="button" id="f-skip">Enter details &rarr;</button>
  </div>
  <div class="fprog"><i id="f-prog"></i></div>
</div>
<div id="f-spin"></div>`;
document.body.appendChild(root);

const fv = $("#fv"), cap = $("#f-cap"), prog = $("#f-prog"), loc = $("#f-loc");
let cur = null, sound = true, finishing = false, watchdog = 0, lastCap = -1;

function goto(id) {
  if (id === "home") { scrollTo({ top: 0, behavior: "auto" }); history.replaceState(null, "", "#home"); return; }
  const el = document.getElementById(id);
  document.documentElement.style.scrollBehavior = "auto";
  if (el) el.scrollIntoView({ block: "start" });
  history.replaceState(null, "", "#" + id);
  setTimeout(() => (document.documentElement.style.scrollBehavior = ""), 60);
  dispatchEvent(new Event("scroll"));
}

function close(go = true) {
  if (finishing || !cur) return;
  finishing = true;
  clearTimeout(watchdog);
  fv.pause();
  root.classList.remove("on");
  root.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lock");
  const id = cur;
  cur = null;
  if (go) goto(id);
  setTimeout(() => { fv.removeAttribute("src"); fv.load(); finishing = false; }, 400);
}

function open(id) {
  const f = FILMS[id];
  if (!f || cur) return;
  cur = id; finishing = false; lastCap = -1;
  root.className = "on" + (f.own ? " own" : "");
  root.setAttribute("aria-hidden", "false");
  document.body.classList.add("lock");
  cap.textContent = ""; cap.classList.remove("in"); prog.style.transform = "scaleX(0)";
  if (f.place) { $("b", loc).textContent = f.place[0]; $("small", loc).textContent = f.place[1]; }
  root.classList.add("loading");
  fv.src = f.src; fv.muted = !sound; fv.currentTime = 0;
  $("#f-mute").textContent = sound ? "Sound on" : "Sound off";
  const p = fv.play();
  if (p && p.catch) p.catch(() => { fv.muted = true; $("#f-mute").textContent = "Tap for sound"; fv.play().catch(() => close()); });
  // never trap the visitor: if the video can't start in 12 s, go straight to the details
  watchdog = setTimeout(() => { if (fv.readyState < 3) close(); }, 12000);
}

fv.addEventListener("playing", () => root.classList.remove("loading"));
fv.addEventListener("ended", () => close());
fv.addEventListener("error", () => close());
fv.addEventListener("timeupdate", () => {
  if (!cur || !fv.duration) return;
  prog.style.transform = `scaleX(${fv.currentTime / fv.duration})`;
  const f = FILMS[cur];
  if (!f.caps) return;
  let k = -1;
  f.caps.forEach((c, i) => { if (fv.currentTime >= c[0]) k = i; });
  if (k !== lastCap) {
    lastCap = k;
    cap.classList.remove("in");
    if (k >= 0) setTimeout(() => { cap.textContent = f.caps[k][1]; cap.classList.add("in"); }, 90);
  }
});

$("#f-skip").addEventListener("click", () => close());
$("#f-mute").addEventListener("click", () => {
  if (fv.muted && $("#f-mute").textContent === "Tap for sound") sound = true; else sound = !sound;
  fv.muted = !sound;
  $("#f-mute").textContent = sound ? "Sound on" : "Sound off";
});
addEventListener("keydown", e => { if (e.key === "Escape" && cur) close(); });

// Intercept every in-page link that points at a film section.
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]');
  if (!a || a.closest("#film")) return;
  const id = a.getAttribute("href").slice(1);
  if (!FILMS[id]) return;
  e.preventDefault();
  const sheet = $("#sheet"); // close mobile menu if open
  if (sheet && sheet.classList.contains("open")) $("#burger").click();
  open(id);
}, true);

// Warm the video on hover/touch so it starts instantly.
const warm = new Set();
function prefetch(id) {
  if (warm.has(id) || !FILMS[id]) return; warm.add(id);
  const l = document.createElement("link"); l.rel = "preload"; l.as = "video"; l.href = FILMS[id].src; document.head.appendChild(l);
}
["pointerenter", "touchstart"].forEach(ev => document.addEventListener(ev, e => {
  const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a) prefetch(a.getAttribute("href").slice(1));
}, { passive: true, capture: true }));
