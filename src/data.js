// All editable content is here.
export const CONTACT = { Phone: "+91 98448 28248", WhatsApp: "+91 98448 28248", Email: "admin@samruddhisiriinfra.com", Address: "No. 1/21, 1st Floor, Sri Ramanamaharshi Road, Rajmahal Vilas Extension, Sadashivanagar, Bengaluru, Karnataka – 560080" };

// Product pages. Sharp photos go in public/photos/<photo>.jpg and appear automatically.
export const INFO = {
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

export const TRADE = ["Coffee and spices", "Silk and sandalwood products", "Sugar", "Cashew and marine products"];
export const FISH = ["Fresh fish", "Shrimp & prawns", "Squid & octopus", "Shellfish"];
export const slug = n => n.toLowerCase().replace(/[^a-z]+/g, "-").replace(/-+$/, "");
