import { CONTACT } from "./data.js";
const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

// ---- Chat assistant (runs in the browser, no server) ----
const reachText = () => {
  const have = Object.entries(CONTACT).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
  return have.length ? have.join("\n") : "Our contact details will be added soon.";
};
const ANSWERS = [
  [/flat|apartment|3d|manipal|kapu/, "We have a township project at Manipal, Kapu (Udupi District). Open Projects for details.", "projects"],
  [/project|plot|township|mysur|bangalore|bengaluru|hijemadi|land/, "Ongoing projects: Manipal, Kapu (township), Hijemadi (township), Mysuru, Shivamogga, Chitradurga, Davangere, Nandi Hill and Bangalore near the airport (plots).", "projects"],
  [/coffee|spice|silk|sandal|sugar|cashew|export|import|trade/, "We trade coffee and spices, silk and sandalwood products, sugar, cashew and marine products. Open any product in Trade for details.", "trade"],
  [/fish|prawn|shrimp|squid|shell|sea/, "We trade fresh fish, shrimp and prawns, squid and octopus, and shellfish at major harbours.", "fisheries"],
  [/gold|copper|metal/, "We support gold and copper imports: sourcing, compliance, documentation and delivery.", "metals"],
  [/contact|phone|call|number|email|address|whatsapp|office/, () => reachText(), "contact"],
  [/about|company|who|what do/, "Samruddhi Siri Infra works in infrastructure, exports and imports, fisheries trading, and gold and copper imports.", "about"],
  [/^(hi|hello|hey|namaste)\b/, "Hello! Ask me about projects, trade, fisheries, gold and copper, or how to contact us."],
];
const bot = el("div", "bot", `<button type="button" class="bot-btn" aria-expanded="false">Chat</button>
<div class="bot-box" role="dialog" aria-label="Chat assistant"><header>Samruddhi Siri assistant<button type="button" aria-label="Close chat">×</button></header>
<div class="bot-log" aria-live="polite"></div><div class="bot-chips"></div>
<form><input aria-label="Your question" placeholder="Type your question" autocomplete="off"><button>Send</button></form></div>`);
document.body.appendChild(bot);
const log = $(".bot-log", bot), toggle = $(".bot-btn", bot), input = $("input", bot);
function say(text, who, link) {
  const m = el("div", "msg " + who); m.textContent = text;
  if (link) {
    const a = el("a"); a.href = "#/" + link; a.textContent = "Go to section →";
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
