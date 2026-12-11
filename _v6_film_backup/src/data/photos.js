// Free-to-use photos from Unsplash (https://unsplash.com/license), loaded straight from
// Unsplash's image CDN at exactly the size each screen needs (phones get small files,
// 4K screens get 4K files). To use your own renders instead, put a file at
// /public/img/<key>.jpg and it is used automatically (see src/data/photos.js -> url()).
export const PHOTOS = {
  // infrastructure
  skyline:   { id: "1768069803590-3239d33825bf", alt: "City skyline at sunset with dramatic clouds" },
  tower:     { id: "1768463851972-c0a9fc7dc60c", alt: "Modern high-rise with glass facade and balconies" },
  glass:     { id: "1794414146642-9982b5383844", alt: "Glass skyscrapers reflecting warm light above a calm waterfront" },
  // trade
  yard:      { id: "1494412519320-aa613dfb7738", alt: "Aerial view of a shipping container yard" },
  cranes:    { id: "1779300007649-47455e3a7746", alt: "Port cranes silhouetted against a golden sunset" },
  craneSun:  { id: "1775048620819-2531d8ec3095", alt: "Sunset over a harbour with port cranes" },
  shipAir:   { id: "1769144256207-bc4bb75b29db", alt: "Cargo ship loaded with colourful containers at a busy port" },
  ship:      { id: "1636545256808-c2f40f2b6cdb", alt: "Large container ship at sea" },
  pilot:     { id: "1786157953045-7fe70c1eed66", alt: "Container ship and a pilot boat on the open sea" },
  coffee:    { id: "1731246033536-63ff24f591be", alt: "Coffee beans with cinnamon and star anise" },
  silk:      { id: "1616986491129-3e37cb654c82", alt: "Red and green silk textile" },
  cane:      { id: "1794392390016-7c5bbd651496", alt: "Sugarcane harvest in a field" },
  cashew:    { id: "1723466998040-78d7e2ef6d72", alt: "A pile of cashew nuts" },
  // fisheries
  trawler:   { id: "1783515594255-12f4ee6a97c9", alt: "Fishing boat with nets surrounded by seagulls" },
  trawlerCity:{ id: "1768898822457-a63092ea0475", alt: "Fishing boat with net against a city skyline" },
  harbour:   { id: "1704872988405-ea936b8a78b4", alt: "A harbour filled with boats under a cloudy sky" },
  boatSun:   { id: "1600314626178-4d4db62b5cf1", alt: "Boat on the sea at sunset" },
  fish:      { id: "1500732917506-30dc38b6477f", alt: "Fresh fish packed on ice" },
  fish2:     { id: "1563557908-b7787229f123", alt: "Fish on ice" },
  prawn:     { id: "1756364084889-9a8d9ece6112", alt: "Fresh raw shrimp piled on ice" },
  squid:     { id: "1485827329522-c625acce0067", alt: "Octopus on a tray" },
  shell:     { id: "1565011323722-4f7ef929d421", alt: "Fresh mussels" },
  seafood:   { id: "1615141982883-c7ad0e69fd62", alt: "Assorted fresh seafood" },
  // metals
  gold:      { id: "1610375461246-83df859d849d", alt: "Stacked gold bullion bars" },
  gold100:   { id: "1762463176350-baed663b310c", alt: "Stack of fine gold bars" },
  copper:    { id: "1707409464255-e78eb873298a", alt: "Coil of copper wire" },
  copper2:   { id: "1703531228073-1fe38607bb26", alt: "Copper wire close-up" },
  // rewards
  dubai:     { id: "1655309893829-407c54619f1f", alt: "Dubai skyline at sunset" },
  trophy:    { id: "1578269174936-2709b6aeb913", alt: "Gold trophy" },
  suv:       { id: "1786405454372-3fe75969c6b9", alt: "White SUV" },
  suv2:      { id: "1779983625011-e9c207710d11", alt: "White luxury SUV" },
  benz:      { id: "1599912027765-a69c78bfa3aa", alt: "Mercedes-Benz sedan" },
  // projects
  kapu:      { id: "1776149421497-7f8be85cb885", alt: "Aerial view of a township with houses and roads" },
  hill:      { id: "1764222233275-87dc016c11dc", alt: "Aerial view of a hillside township with roads" },
  plots:     { id: "1747854805840-9be7d5e360e6", alt: "New development plots carved out of a grassy area" },
  airport:   { id: "1726592058757-3d5c0ba6af29", alt: "Aerial view of plotted layout with roads" },
};

const has = new Set(); // keys the owner has replaced locally (optional)

// width in px -> best image URL. `local` swaps in /public/img/<key>.jpg if you add your own.
export function url(key, w, local = false) {
  if (local || has.has(key)) return `/img/${key}.jpg`;
  const p = PHOTOS[key];
  const id = p.id;
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=${w > 1600 ? 80 : 72}&w=${Math.round(w)}`;
}
export function srcset(key, widths = [480, 800, 1200, 1800]) {
  return widths.map((w) => `${url(key, w)} ${w}w`).join(", ");
}
