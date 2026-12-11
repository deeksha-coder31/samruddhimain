// About, product details, 3D flats, contact details and the chat assistant.
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

// ---- Contact details: fill these in. Empty values show "To be added". ----
const CONTACT = { Phone: "", WhatsApp: "", Email: "", Address: "" };

// ---- Product information (edit the wording here) ----
const INFO = {
  "Coffee and spices": ["img/g-coffee.jpg", "Coffee and spices from the hill districts of Kodagu, Chikmagalur and Hassan, the heart of India's coffee growing.", ["Arabica and Robusta coffee", "Black pepper and cardamom, often grown alongside coffee", "Sourced with quality control and logistics planning"]],
  "Silk and sandalwood products": ["img/g-silk.jpg", "Mysuru is known across the world for its silk and sandalwood.", ["Mysore silk fabric and sarees", "Sandalwood products such as oil, soap and handicrafts", "Sandalwood trade is regulated and needs the proper permits"]],
  "Sugar": ["img/g-sugar.jpg", "Sugar from Bagalkote and Belagavi, two of Karnataka's main sugarcane districts.", ["Made from locally grown sugarcane", "Bulk supply with quality checks", "Delivery planned through major ports"]],
  "Cashew and marine products": ["img/g-cashew.jpg", "Cashew and seafood from Mangaluru and the coastal districts.", ["Mangaluru is a long-standing cashew processing centre", "Marine products from coastal harbours", "Shipped through New Mangalore Port"]],
  "Fresh fish": ["img/f-fish.jpg", "Sea fish bought and sold daily at major fishing harbours.", ["Responsible sourcing", "Iced and handled hygienically", "Supply for domestic and international markets"]],
  "Shrimp & prawns": ["img/f-prawn.jpg", "Shrimp and prawns, among India's most important seafood exports.", ["Sorted by size and quality", "Kept cold from harbour to buyer", "Domestic and export supply"]],
  "Squid & octopus": ["img/f-squid.jpg", "Squid and octopus landed by coastal fishing boats.", ["Selected for freshness", "Cleaned and chilled quickly", "Supply to buyers in India and abroad"]],
  "Shellfish": ["img/f-shell.jpg", "Shellfish such as crabs, clams and mussels.", ["Handled with care to stay fresh", "Hygiene checks", "Supply depends on season"]],
};

// ---- Pop-up used for product details ----
const info = el("div", "pop", `<div class="pop-back"></div><div class="pop-card" role="dialog" aria-modal="true" aria-labelledby="pop-t">
<button type="button" class="pop-x" aria-label="Close">×</button><img alt=""><h3 id="pop-t"></h3><p></p><ul></ul></div>`);
document.body.appendChild(info);
const closeInfo = () => { info.classList.remove("open"); document.body.classList.remove("lock"); };
$(".pop-back", info).onclick = $(".pop-x", info).onclick = closeInfo;
addEventListener("keydown", e => { if (e.key === "Escape" && info.classList.contains("open")) closeInfo(); });

function openInfo(name) {
  const [img, text, points] = INFO[name];
  const i = $("img", info); i.hidden = false; i.onerror = () => (i.hidden = true); i.src = img; i.alt = name;
  $("h3", info).textContent = name;
  $("p", info).textContent = text;
  $("ul", info).replaceChildren(...points.map(t => { const li = el("li"); li.textContent = t; return li; }));
  info.classList.add("open"); document.body.classList.add("lock");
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
