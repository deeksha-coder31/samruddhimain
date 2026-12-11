// Project page: the layout is "constructed" in the background as you scroll (land -> plots -> roads -> park -> homes),
// while the details of the project scroll past in front. No player controls: scrolling is the only control.
const FILM = "film/plot-build.mp4";
const PHONE = "919844828248";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const SECTIONS = [
  { k: "The land", h: "Where it begins", p: "Every Samruddhi layout starts as open land, picked for its location, its road access and the way the area is growing.", li: ["Well-connected location", "Easy access from the main road"] },
  { k: "Survey and marking", h: "Divided into plots", p: "The land is surveyed and marked into neat, equal plots with clear boundary lines, so you know exactly what is yours.", li: ["Clearly marked boundaries", "Regular, well-proportioned plots"] },
  { k: "Roads and avenues", h: "Wide roads, tree-lined avenues", p: "Broad internal roads open every plot to the street, with rows of trees on both sides for shade and a calm, green feel.", li: ["Internal roads to every plot", "Avenue plantation"] },
  { k: "Park and entrance", h: "A park at the heart, a gate at the front", p: "A landscaped central park with walking paths, street lights through the layout and a gated entrance for a safe, welcoming address.", li: ["Landscaped central park", "Street lighting", "Gated entrance"] },
  { k: "Ready to build", h: "Ready for your dream home", p: "Each plot is marked, levelled and connected to the roads, ready for you to build the home you have imagined.", li: ["Levelled, ready-to-build plots", "Build to your own design"] },
  { k: "The community", h: "Homes begin to fill the layout", p: "Families move in, gardens come up, and the layout turns into a neighbourhood with its own park, its own streets and its own life.", li: ["A real neighbourhood, not just plots", "Room to grow with your family"] },
];

export function openPlot(name, sub) {
  if (document.querySelector(".plotv")) return;
  const el = document.createElement("div");
  el.className = "plotv";
  const msg = encodeURIComponent(`Hello Samruddhi Siri Infra, I would like to know more about the ${name} project.`);
  el.innerHTML = `<div class="plotv-bg"><video muted playsinline preload="auto" src="${FILM}"></video><div class="plotv-veil"></div></div>
    <header><div><small>${esc(sub || "Project")}</small><h2>${esc(name)}</h2></div><button type="button" class="plotv-x" aria-label="Close">×</button></header>
    <ol class="plotv-dots" aria-hidden="true">${SECTIONS.map(() => "<li></li>").join("")}<li></li></ol>
    <div class="plotv-scroll">
      <section class="plotv-sec plotv-first"><div class="plotv-title"><small>${esc(sub || "Project")}</small><h1>${esc(name)}</h1><p>Scroll to watch this layout come to life.</p><i class="plotv-arrow">↓</i></div></section>
      ${SECTIONS.map(({ k, h, p, li }, i) => `<section class="plotv-sec"><article class="plotv-card"><b>${String(i + 1).padStart(2, "0")}</b><small>${esc(k)}</small><h3>${esc(h)}</h3><p>${esc(p)}</p><ul>${li.map(x => `<li>${esc(x)}</li>`).join("")}</ul></article></section>`).join("")}
      <section class="plotv-sec plotv-last"><article class="plotv-card wide"><small>What we offer</small><h3>${esc(name)}: your plot, your home</h3>
        <p>A thoughtfully planned plotted layout from Samruddhi Siri Infra, with roads, greenery and a gated entrance already in place. You bring the dream; we have prepared the ground.</p>
        <div class="plotv-grid">
          <div><em>Plot sizes</em><span>30 × 40 ft · 30 × 50 ft · 40 × 60 ft, and custom sizes on request</span></div>
          <div><em>Layout</em><span>Marked plots, wide internal roads, tree-lined avenues</span></div>
          <div><em>Amenities</em><span>Central park, street lights, gated entrance</span></div>
          <div><em>Build</em><span>Ready to build, to your own design</span></div>
        </div>
        <div class="plotv-cta"><a class="b1" href="https://wa.me/${PHONE}?text=${msg}" target="_blank" rel="noopener">Enquire on WhatsApp</a><a class="b2" href="tel:+${PHONE}">Call +91 98448 28248</a></div></article></section>
    </div>`;
  document.body.append(el);
  document.documentElement.classList.add("plotv-open");
  const $ = q => el.querySelector(q);
  const hd = $("header > div"), v = $("video"), sc = $(".plotv-scroll"), dots = [...el.querySelectorAll(".plotv-dots li")], secs = [...el.querySelectorAll(".plotv-sec")];
  let target = 0, cur = 0, raf = 0, dur = 0;
  const progress = () => { const max = sc.scrollHeight - sc.clientHeight; return max > 0 ? Math.min(1, sc.scrollTop / (max * 0.84)) : 0; };
  v.addEventListener("loadedmetadata", () => { dur = v.duration || 0; });
  const loop = () => {
    raf = requestAnimationFrame(loop);
    target = progress();
    hd.style.opacity = sc.scrollTop > innerHeight * 0.6 ? 1 : 0;
    cur += (target - cur) * 0.16;
    if (Math.abs(target - cur) < 0.0004) cur = target;
    if (dur) { const t = cur * (dur - 0.05); if (Math.abs(v.currentTime - t) > 0.025 && !v.seeking) v.currentTime = t; }
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    const i = secs.indexOf(e.target);
    e.target.classList.toggle("on", e.isIntersecting);
    if (e.isIntersecting) dots.forEach((d, k) => d.classList.toggle("on", k <= i));
  }), { root: sc, threshold: 0.45 });
  secs.forEach(s => io.observe(s));
  const close = () => { cancelAnimationFrame(raf); io.disconnect(); el.remove(); document.documentElement.classList.remove("plotv-open"); removeEventListener("keydown", key); };
  const key = e => { if (e.key === "Escape") close(); };
  addEventListener("keydown", key);
  $(".plotv-x").onclick = close;
  raf = requestAnimationFrame(loop);
  sc.focus({ preventScroll: true });
}
