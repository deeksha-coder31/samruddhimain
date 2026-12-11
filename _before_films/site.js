// One continuous motion page. The menu scrolls to a section; product details open on their own page.
import { CONTACT, INFO, TRADE, FISH, slug } from "./data.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

const NAV = [["", "Home"], ["about", "About"], ["trade", "Trade"], ["fisheries", "Fisheries"], ["metals", "Gold & Copper"], ["rewards", "Rewards"], ["projects", "Projects"], ["contact", "Contact"]];

// ---------- building blocks ----------
const words = t => t.split(" ").map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" ");
const head = (eyebrow, a, b, lede, video = "") => (video ? film(video) : "") + `<header class="head wrap ${video ? "under" : ""}"><p class="eyebrow">${eyebrow}</p>
  <h1>${words(a)} <em>${words(b)}</em></h1>${lede ? `<p class="lede rv">${lede}</p>` : ""}</header>`;

// Whole 16:9 film, never cropped. A 4K file (cN-4k.mp4) is used on very large screens if it exists.
function film(n) {
  const px = innerWidth * devicePixelRatio;
  const file = px > 2200 ? `film/${n}-4k.mp4` : px < 1000 ? `film/${n}-720.mp4` : `film/${n}.mp4`;
  return `<figure class="film wide grow"><video muted loop playsinline preload="metadata" src="${file}" data-fallback="film/${n}.mp4"></video>${controls}</figure>`;
}
const tall = (src, title) => `<figure class="film tall rv"><video muted playsinline preload="metadata" src="${src}#t=1"></video>${controls}<figcaption>${title}</figcaption></figure>`;
const controls = `<div class="ctl"><button type="button" data-v="play">Play</button><button type="button" data-v="sound">Sound</button><button type="button" data-v="full">Full screen</button></div>`;

const photo = name => `<div class="ph"><span>${name}</span><img src="photos/${INFO[name].photo}.jpg" alt="${name}" loading="lazy"></div>`;
const products = (list, base) => `<div class="cards">${list.map((n, i) => `<a class="card rv tilt" href="#/${base}/${slug(n)}" style="--d:${i * 80}ms">
  ${photo(n)}<div><small>0${i + 1}</small><h3>${n}</h3><p>${INFO[n].parts[0][1]}</p><b>Read more →</b></div></a>`).join("")}</div>`;
const blocks = items => `<div class="blocks">${items.map(([t, d], i) => `<article class="rv tilt" style="--d:${i * 80}ms"><small>0${i + 1}</small><h3>${t}</h3><p>${d}</p></article>`).join("")}</div>`;
const sec = (title, body) => `<section class="wrap sec"><h2 class="rv">${title}</h2>${body}</section>`;

const VERTICALS = [
  ["projects", "Infrastructure", "Townships and plot developments across Karnataka.", "c5"],
  ["trade", "Exports & imports", "Coffee, spices, silk, sugar and cashew.", "c1"],
  ["fisheries", "Fisheries", "Daily buying and selling of seafood.", "c2"],
  ["metals", "Gold & copper", "Imports with documentation and secure handling.", "c3"],
  ["rewards", "Income & rewards", "10 Lakh joining package with awards.", "c4"],
];

// ---------- pages ----------
const PAGES = {
  "": () => head("Company profile", "Samruddhi Siri", "Infra", "Building value, brick by brick. A diversified business platform across infrastructure, exports and imports, fisheries trading and metals.", "c0") +
    `<div class="marq" aria-hidden="true"><div>${"<span>Infrastructure</span><span>Exports</span><span>Imports</span><span>Fisheries</span><span>Gold</span><span>Copper</span>".repeat(2)}</div></div>` +
    sec("What we do", `<ul class="index">${VERTICALS.map(([h, t, d, v], i) => `<li class="rv"><a href="#/${h}" data-peek="film/${v}-720.mp4"><small>0${i + 1}</small><span>${t}</span><p>${d}</p><i>→</i></a></li>`).join("")}</ul>`),

  about: () => head("About us", "One company.", "Many activities.", "Samruddhi Siri Infra brings several businesses together under one growth-oriented identity, with strong partnerships, disciplined execution and long-term value creation.") +
    sec("How the company is organised", `<div class="org rv"><div class="org-top">Our company</div><ul>${VERTICALS.map(([h, t, d], i) => `<li style="--d:${i * 120}ms"><a href="#/${h}"><b>${t}</b><span>${d}</span></a></li>`).join("")}</ul></div>`) +
    sec("Company film", tall("film/intro.mp4", "Introducing Samruddhi")),

  trade: () => head("Exports & imports", "Connecting markets.", "Creating opportunities.", "We trade and export top cultivation organic products through structured sourcing, quality control, logistics planning and reliable delivery.", "c1") +sec("Our products", products(TRADE, "trade")) +
    sec("How an order moves", blocks([["Sourcing", "Produce is bought from the growing regions of Karnataka."], ["Quality check", "Goods are graded and checked before packing."], ["Logistics", "Packing, documents and transport are planned."], ["Delivery", "Shipment to domestic and overseas buyers."]])),

  fisheries: () => head("Fisheries trading", "From ocean", "to opportunity.", "We trade seafood daily, buying and selling marine products with responsible sourcing, efficient handling, freshness and hygiene.", "c2") +sec("The catch", products(FISH, "fisheries")),

  metals: () => head("Gold & copper imports", "Trusted sourcing.", "Secure handling.", "We support gold and copper imports through dependable sourcing, compliance coordination, quality-focused handling, documentation support and timely delivery.", "c3") +
    sec("Gold — 999.9 purity", blocks([["Global sourcing", "Sourced from trusted global markets."], ["Certified", "High purity and certified supply."], ["Secure", "Secure handling and storage."], ["Documents", "End-to-end documentation support."]])) +
    sec("Copper", blocks([["Products", "Cathodes, billets, rods and other copper products."], ["Quality", "Quality-focused sourcing."], ["Compliance", "Compliance and documentation coordination."], ["Supply", "Reliable supply for industry needs."]])),

  rewards: () => head("Income and awards & rewards", "Rewarding people.", "Building bigger tomorrows.", "", "c4") +
    `<div class="wrap stats"><div class="rv"><b><span data-count="5">0</span>%</b><p>Referral income · one time</p></div><div class="rv"><b><span data-count="3">0</span>%</b><p>Return on investment · monthly</p></div><div class="rv"><b><span data-count="10">0</span> Lakh</b><p>The only joining package</p></div></div>` +
    sec("Awards and rewards", `<div class="blocks tiers">${[["Silver", 10, "Dubai trip for 4 days with office visit"], ["Gold", 50, "Innova Crysta, fully paid car"], ["Platinum", 100, "Fortuner, fully paid car"], ["Diamond", 200, "Mercedes Benz, fully paid"]].map(([n, m, r], i) => `<article class="rv tilt ${n.toLowerCase()}" style="--d:${i * 80}ms"><h3>${n}</h3><p>${m} members with 10 Lakh</p><em>${r}</em><a class="pill" href="#/contact">Join ${n}</a></article>`).join("")}</div>`),

  projects: () => head("Ongoing projects", "Current developments", "shaping future communities.", "Townships and plot developments across Karnataka.", "c5") +
    sec("Our projects", `<div class="cards">${[["Manipal, Kapu", "Township project · Udupi District"], ["Hijemadi", "Township project · Mangalore Highway"], ["Mysuru", "Plots development · Karnataka"], ["Bangalore", "Plots development · Near Airport"]].map(([n, d], i) => `<article class="card rv tilt ${i ? "" : "feature"}" style="--d:${i * 80}ms"><div><small>0${i + 1}</small><h3>${n}</h3><p>${d}</p>${i ? "" : `<button type="button" class="pill" data-flats="${n}">Walk through the flats in 3D →</button>`}</div></article>`).join("")}</div>`) +
    sec("Project film", tall("film/projects.mp4", "Plots and townships")),

  contact: () => head("Get in touch", "Strong foundations.", "Brighter tomorrows.", "", "c6") +
    `<div class="wrap contact"><div class="reach">${Object.entries(CONTACT).map(([k, v]) => `<div class="rv"><small>${k}</small><b>${v || "To be added"}</b></div>`).join("")}</div>
    <form id="enq" class="rv" novalidate><h2>Send an enquiry</h2>
    <label>Your name<input name="name" autocomplete="name" required></label>
    <label>Mobile number<input name="phone" type="tel" autocomplete="tel" required></label>
    <label>Interested in<select name="topic"><option>10 Lakh joining package</option><option>Projects &amp; plots</option><option>Exports &amp; imports</option><option>Fisheries trading</option><option>Gold &amp; copper imports</option></select></label>
    <button class="pill solid">Send enquiry</button><p role="status"></p></form></div>`,
};

function productPage(base, name) {
    return head(base === "trade" ? "Trade" : "Fisheries", name.split(" ")[0], name.split(" ").slice(1).join(" "), "") +
    `<div class="wrap product"><div class="grow">${photo(name)}</div><dl>${INFO[name].parts.map(([k, v], i) => `<div class="rv" style="--d:${i * 60}ms"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
    <a class="pill" href="#/${base}">← All ${base === "trade" ? "products" : "seafood"}</a></div>`;
}

// ---------- motion ----------
let watchers = [];
function animate(root) {
  watchers.forEach(o => o.disconnect()); watchers = [];
  const watch = (els, fn, opt) => {
    const o = new IntersectionObserver(es => es.forEach(e => fn(e, o)), opt);
    els.forEach(el => o.observe(el)); watchers.push(o);
  };
  watch($$(".rv, .head", root), (e, o) => { if (e.isIntersecting) { e.target.classList.add("in"); o.unobserve(e.target); } }, { threshold: 0.12 });
  watch($$("[data-count]", root), (e, o) => {
    if (!e.isIntersecting) return; o.unobserve(e.target);
    const to = +e.target.dataset.count, t0 = performance.now();
    const tick = t => { const k = Math.min(1, (t - t0) / 1300); e.target.textContent = Math.round(to * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, { threshold: 0.5 });
  // films play while on screen
  watch($$("video", root), e => {
    const v = e.target;
    if (e.isIntersecting && !v.dataset.paused && !v.closest(".tall") && !calm) v.play().catch(() => {});
    else if (!e.isIntersecting) v.pause();
  }, { threshold: 0.35 });
  $$("video", root).forEach(v => {
    const b = $('[data-v="play"]', v.parentElement);
    v.onplay = () => (b.textContent = "Pause");
    v.onpause = () => (b.textContent = "Play");
    v.onerror = () => { const f = v.dataset.fallback; if (f && !v.src.endsWith(f)) v.src = f; };
  });
  $$(".ph img", root).forEach(i => (i.onerror = () => i.remove()));
  if (fine && !calm) $$(".tilt", root).forEach(c => {
    c.onpointermove = e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-6px)`; };
    c.onpointerleave = () => (c.style.transform = "");
  });
  if (fine && !calm) $$("[data-peek]", root).forEach(a => {
    a.onpointerenter = () => { peek.src = a.dataset.peek; peek.play().catch(() => {}); peek.classList.add("on"); };
    a.onpointerleave = () => { peek.classList.remove("on"); peek.pause(); };
  });
}
const peek = Object.assign(document.createElement("video"), { id: "peek", muted: true, loop: true, playsInline: true });
document.body.appendChild(peek);

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $("#progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  if (!calm) $$(".grow").forEach(el => {
    const k = Math.min(1, Math.max(0, (innerHeight - el.getBoundingClientRect().top) / (innerHeight * 0.75)));
    el.style.transform = `scale(${0.9 + 0.1 * k})`;
  });
  $("#top").classList.toggle("solid", scrollY > 20);
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);
if (fine) addEventListener("pointermove", e => {
  document.documentElement.style.setProperty("--mx", e.clientX + "px");
  document.documentElement.style.setProperty("--my", e.clientY + "px");
  peek.style.translate = `${Math.min(e.clientX + 28, innerWidth - 380)}px ${e.clientY - 100}px`;
});

// ---------- router ----------
const nav = $("#nav"), menu = $("#menu"), app = $("#app");
nav.innerHTML = NAV.map(([h, t]) => `<a href="#/${h}" data-p="${h}">${t}</a>`).join("");
const setMenu = o => { nav.classList.toggle("open", o); menu.setAttribute("aria-expanded", String(o)); menu.textContent = o ? "Close" : "Menu"; };
menu.onclick = () => setMenu(!nav.classList.contains("open"));

const route = () => {
  const [page = "", item] = location.hash.replace(/^#\/?/, "").split("/");
  const list = page === "trade" ? TRADE : page === "fisheries" ? FISH : [];
  return { page: Object.hasOwn(PAGES, page) ? page : "", name: item && list.find(n => slug(n) === item) };
};
const mark = key => $$("a", nav).forEach(a => a.toggleAttribute("aria-current", a.dataset.p === key));
let view = null;
history.scrollRestoration = "manual";

// the menu follows whichever section is on screen
function spy() {
  if (view !== "all") return;
  let key = "";
  $$("section[data-s]", app).forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.45) key = s.dataset.s; });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) key = "contact";
  mark(key);
}
addEventListener("scroll", spy, { passive: true });

const goTo = (key, smooth) => {
  const el = key && $(`section[data-s="${key}"]`, app);
  const top = el ? el.getBoundingClientRect().top + scrollY : 0;
  scrollTo({ top, behavior: smooth && !calm ? "smooth" : "instant" });
};

function render() {
  const { page, name } = route();
  const wanted = name ? `${page}/${name}` : "all";
  const fresh = wanted !== view;
  if (fresh) {
    view = wanted;
    peek.classList.remove("on"); peek.pause();
    app.innerHTML = name ? productPage(page, name)
      : NAV.map(([k]) => `<section class="chapter" data-s="${k}">${PAGES[k]()}</section>`).join("");
    animate(app);
  }
  document.title = name ? `${name} · Samruddhi Siri Infra` : "Samruddhi Siri Infra";
  goTo(name ? "" : page, !fresh);
  mark(page); onScroll();
}
addEventListener("hashchange", () => { setMenu(false); render(); });
// choosing the section you are already on scrolls back to its start
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.getAttribute("href") === (location.hash || "#/")) { setMenu(false); goTo(route().page, true); }
});

// ---------- clicks and forms ----------
app.addEventListener("click", e => {
  const flats = e.target.closest("[data-flats]");
  if (flats) import("./flats.js").then(m => m.openFlats(flats.dataset.flats));
  const b = e.target.closest("[data-v]");
  if (!b) return;
  const v = $("video", b.closest(".film"));
  if (b.dataset.v === "play") { if (v.paused) { delete v.dataset.paused; v.play().catch(() => {}); } else { v.dataset.paused = "1"; v.pause(); } }
  if (b.dataset.v === "sound") { v.muted = !v.muted; b.textContent = v.muted ? "Sound" : "Mute"; if (v.paused) v.play().catch(() => {}); }
  if (b.dataset.v === "full") (v.requestFullscreen || v.webkitEnterFullscreen)?.call(v);
});
app.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, d = new FormData(f), name = String(d.get("name")).trim(), phone = String(d.get("phone")).trim(), out = $("p", f);
  if (!name || phone.replace(/\D/g, "").length < 8) { out.textContent = "Please enter your name and a valid mobile number."; return; }
  const to = CONTACT.WhatsApp.replace(/\D/g, "");
  if (!to) { out.textContent = "Enquiries are not connected yet. Your details were not sent."; return; }
  window.open(`https://wa.me/${to}?text=${encodeURIComponent(`Name: ${name}\nPhone: ${phone}\nInterested in: ${d.get("topic")}`)}`, "_blank", "noopener");
  out.textContent = "WhatsApp is opening. Press send there to reach us.";
});

$("#yr").textContent = new Date().getFullYear();
render();
