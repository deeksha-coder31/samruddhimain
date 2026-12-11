// About, product details, 3D flats, contact details and the chat assistant.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

// ---- Contact details: fill these in. Empty values show "To be added". ----
const CONTACT = { Phone: "", WhatsApp: "", Email: "", Address: "" };

// ---- Product information (edit the wording here) ----
// Photos live in public/photos/. Add silk.jpg, sugar.jpg, cashew.jpg, prawns.jpg or shellfish.jpg there and they appear automatically.
const INFO = {
  "Coffee and spices": { photo: "coffee", parts: [
    ["What it is", "Coffee and spices grown in the hill districts of Karnataka. Coffee is often grown under shade trees, with pepper vines climbing the same trees."],
    ["Where it comes from", "Kodagu (Coorg), Chikmagalur and Hassan, the main coffee growing districts of India."],
    ["Varieties", "Arabica coffee, known for aroma and milder taste. Robusta coffee, stronger and fuller bodied. Black pepper and cardamom."],
    ["From farm to buyer", "Ripe coffee cherries are picked, dried or washed, hulled to green beans, graded, bagged and shipped. Spices are dried, cleaned and sorted."],
    ["Used for", "Roasted and ground coffee, instant coffee, cooking spices and food processing."]] },
  "Silk and sandalwood products": { photo: "silk", parts: [
    ["What it is", "Mysuru silk and sandalwood goods, two products Mysuru is famous for."],
    ["Silk", "Mulberry silk woven into fabric and sarees, known for a soft feel, steady shine and zari borders."],
    ["Sandalwood", "Fragrant heartwood used for oil, soap, incense and carved handicrafts."],
    ["Good to know", "Sandalwood harvesting and trade are regulated by law, so proper permits are needed."],
    ["Used for", "Clothing, gifts, perfumery, personal care and religious use."]] },
  "Sugar": { photo: "sugar", parts: [
    ["What it is", "Sugar made from sugarcane."],
    ["Where it comes from", "Belagavi and Bagalkote, two of Karnataka's biggest sugarcane districts."],
    ["From farm to buyer", "Cane is cut and crushed, the juice is cleaned and boiled, crystals are separated, dried, graded by size and bagged."],
    ["Used for", "Households, sweets, beverages and food manufacturing."],
    ["Good to know", "Sugar exports from India depend on government rules and quotas, which change from time to time."]] },
  "Cashew and marine products": { photo: "cashew", parts: [
    ["What it is", "Cashew kernels and seafood from coastal Karnataka."],
    ["Where it comes from", "Mangaluru and the coastal districts. Mangaluru has long been a cashew processing centre."],
    ["Cashew processing", "Raw nuts are steamed or roasted, shelled, peeled, graded by size and colour, and packed."],
    ["Marine products", "Fish, prawns and squid, kept iced or frozen from the harbour onward."],
    ["Used for", "Snacks, sweets, cooking, restaurants and seafood buyers."]] },
  "Fresh fish": { photo: "fish", parts: [
    ["What it is", "Sea fish such as mackerel and sardine, landed by coastal fishing boats."],
    ["Daily trading", "We buy at the harbour when the boats come in and sell to domestic and international buyers."],
    ["Handling", "Fish are sorted by type and size, iced at once, weighed and moved in insulated or refrigerated vehicles."],
    ["How to judge freshness", "Clear eyes, firm flesh, red gills and a clean sea smell."]] },
  "Shrimp & prawns": { photo: "prawns", parts: [
    ["What it is", "Prawns and shrimp, among India's most important seafood exports."],
    ["Grading", "Sorted by count per kilogram: a lower count means bigger prawns."],
    ["Handling", "Washed, iced quickly and kept cold. For longer journeys they are frozen."],
    ["Used for", "Restaurants, retailers, processors and export buyers."]] },
  "Squid & octopus": { photo: "squid", parts: [
    ["What it is", "Squid, cuttlefish and octopus landed along the coast."],
    ["Quality signs", "Firm body, bright skin and a mild sea smell."],
    ["Handling", "Cleaned, sorted by size, iced and packed. Frozen for export."],
    ["Used for", "Restaurants, seafood processors and overseas markets."]] },
  "Shellfish": { photo: "shellfish", parts: [
    ["What it is", "Crabs, clams, mussels and similar seafood."],
    ["Handling", "Best moved quickly and kept cool and moist, often alive."],
    ["Season", "Supply changes with the season and with monsoon fishing restrictions."],
    ["Used for", "Local markets, restaurants and seafood buyers."]] },
};

// ---- Pop-up used for product details ----
const info = el("div", "pop", `<div class="pop-back"></div><div class="pop-card" role="dialog" aria-modal="true" aria-labelledby="pop-t">
<button type="button" class="pop-x" aria-label="Close">×</button><img alt=""><div class="pop-body"><h3 id="pop-t"></h3><dl></dl></div></div>`);
document.body.appendChild(info);
const closeInfo = () => { info.classList.remove("open"); document.body.classList.remove("lock"); };
$(".pop-back", info).onclick = $(".pop-x", info).onclick = closeInfo;
addEventListener("keydown", e => { if (e.key === "Escape" && info.classList.contains("open")) closeInfo(); });

function openInfo(name) {
  const { photo, parts } = INFO[name];
  const i = $("img", info); i.hidden = false; i.onerror = () => (i.hidden = true); i.src = `photos/${photo}.jpg`; i.alt = name;
  $("h3", info).textContent = name;
  $("dl", info).replaceChildren(...parts.flatMap(([k, v]) => { const t = el("dt"), d = el("dd"); t.textContent = k; d.textContent = v; return [t, d]; }));
  info.classList.add("open"); document.body.classList.add("lock");
  $(".pop-card", info).scrollTop = 0;
  $(".pop-x", info).focus();
}

function clickable(li, label, fn) {
  li.classList.add("tap"); li.tabIndex = 0; li.setAttribute("role", "button");
  li.appendChild(el("u", "hint", label));
  li.addEventListener("click", fn);
  li.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } });
}
document.querySelectorAll("#trade .rows li, #fisheries .rows li").forEach(li => {
  const name = $("b", li).textContent.trim();
  if (INFO[name]) clickable(li, "Details →", () => openInfo(name));
});

// ---- 3D flats (loaded only when opened) ----
document.querySelectorAll("#projects .rows li").forEach(li => {
  const name = $("b", li).textContent.trim();
  if (name.startsWith("Manipal")) clickable(li, "View flats in 3D →", () => import("./flats.js").then(m => m.openFlats(name)));
});

// ---- Contact details ----
const reach = $("#reach");
for (const [k, v] of Object.entries(CONTACT)) {
  const d = el("div"), s = el("small"), b = el("b");
  s.textContent = k; b.textContent = v || "To be added"; d.append(s, b); reach.appendChild(d);
}

// ---- Chat assistant (runs in the browser, no server) ----
const reachText = () => {
  const have = Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  return have.length ? have.join("\n") : "Our contact details will be added soon.";
};
const ANSWERS = [
  [/flat|apartment|3d|manipal|kapu/, "We have a township project at Manipal, Kapu (Udupi District). Open Projects and tap it to see the sample 3D layout.", "projects"],
  [/project|plot|township|mysur|bangalore|bengaluru|hijemadi|land/, "Ongoing projects: Manipal, Kapu (township), Hijemadi (township), Mysuru (plots) and Bangalore near the airport (plots).", "projects"],
  [/coffee|spice|silk|sandal|sugar|cashew|export|import|trade/, "We trade coffee and spices, silk and sandalwood products, sugar, cashew and marine products. Tap any item in Trade for details.", "trade"],
  [/fish|prawn|shrimp|squid|shell|sea/, "We trade fresh fish, shrimp and prawns, squid and octopus, and shellfish at major harbours.", "fisheries"],
  [/gold|copper|metal/, "We support gold and copper imports: sourcing, compliance, documentation and delivery.", "metals"],
  [/reward|income|return|referral|invest|package|lakh|join|profit/, "The only joining package is 10 Lakh. Please read the Rewards section and ask our team for the written terms and risks before paying anything.", "rewards"],
  [/contact|phone|call|number|email|address|whatsapp|office/, () => reachText(), "contact"],
  [/about|company|who|what do/, "Samruddhi Infra works in infrastructure, exports and imports, fisheries trading, and gold and copper imports.", "about"],
  [/^(hi|hello|hey|namaste)\b/, "Hello! Ask me about projects, trade, fisheries, gold and copper, or how to contact us."],
];
const bot = el("div", "bot", `<button type="button" class="bot-btn" aria-expanded="false">Chat</button>
<div class="bot-box" role="dialog" aria-label="Chat assistant"><header>Samruddhi assistant<button type="button" aria-label="Close chat">×</button></header>
<div class="bot-log" aria-live="polite"></div><div class="bot-chips"></div>
<form><input aria-label="Your question" placeholder="Type your question" autocomplete="off"><button>Send</button></form></div>`);
document.body.appendChild(bot);
const log = $(".bot-log", bot), toggle = $(".bot-btn", bot), input = $("input", bot);
function say(text, who, link) {
  const m = el("div", "msg " + who); m.textContent = text;
  if (link) {
    const a = el("a"); a.href = "#" + link; a.textContent = "Go to section →";
    a.onclick = () => setOpen(false); m.appendChild(a);
  }
  log.appendChild(m); log.scrollTop = log.scrollHeight;
}
function ask(q) {
  say(q, "me");
  const hit = ANSWERS.find(([re]) => re.test(q.toLowerCase()));
  if (!hit) return say("I don't have an answer for that. Please use the enquiry form.", "it", "contact");
  say(typeof hit[1] === "function" ? hit[1]() : hit[1], "it", hit[2]);
}
function setOpen(o) {
  bot.classList.toggle("open", o); toggle.setAttribute("aria-expanded", String(o));
  if (o && !log.children.length) say("Hello! How can I help you?", "it");
}
toggle.onclick = () => setOpen(!bot.classList.contains("open"));
$("header button", bot).onclick = () => setOpen(false);
$("form", bot).onsubmit = e => { e.preventDefault(); const q = input.value.trim(); if (q) ask(q); input.value = ""; };
for (const q of ["Projects", "Trade", "Fisheries", "Contact"]) {
  const b = el("button"); b.type = "button"; b.textContent = q; b.onclick = () => ask(q); $(".bot-chips", bot).appendChild(b);
}
