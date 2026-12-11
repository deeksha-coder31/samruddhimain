// Sample 3D building: tap a flat to go inside. Change these to match the real project.
import * as THREE from "three";
const FLOORS = 5, PER_FLOOR = 4;

const box = (g, w, h, d, color, x, y, z, opts = {}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...opts }));
  m.position.set(x, y, z); g.add(m); return m;
};

function building() {
  const g = new THREE.Group(), flats = [], W = 3.2, H = 2, D = 4, total = W * PER_FLOOR;
  box(g, 60, 0.2, 60, 0x2c4a34, 0, -0.1, 0);
  box(g, total + 3, 0.1, 4, 0x8a857b, 0, 0.05, D / 2 + 2);
  for (let f = 0; f < FLOORS; f++) for (let i = 0; i < PER_FLOOR; i++) {
    const x = -total / 2 + W * (i + 0.5), y = H * f + H / 2 + 0.1;
    const flat = box(g, W - 0.12, H - 0.16, D, 0xe9e2d3, x, y, 0);
    flat.userData.label = `Flat ${(f + 1) * 100 + i + 1}`; flats.push(flat);
    box(g, 1.2, 1.1, 0.05, 0x6fa8c9, x - 0.7, y, D / 2 + 0.02, { metalness: 0.5, roughness: 0.2 });
    box(g, 0.8, 1.5, 0.05, 0x5b3d28, x + 0.75, y - 0.15, D / 2 + 0.02);
    box(g, W - 0.4, 0.08, 0.7, 0xc9a45c, x, y - H / 2 + 0.12, D / 2 + 0.35);
    box(g, W - 0.4, 0.45, 0.04, 0x33363d, x, y - H / 2 + 0.38, D / 2 + 0.7);
  }
  box(g, total + 0.4, 0.3, D + 0.4, 0xb8862b, 0, FLOORS * H + 0.2, 0);
  for (const x of [-total / 2 - 3, total / 2 + 3]) for (const z of [-3, 3, 7]) {
    box(g, 0.3, 1.4, 0.3, 0x5b3d28, x, 0.7, z);
    const t = new THREE.Mesh(new THREE.SphereGeometry(1.1, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3f7a45 }));
    t.position.set(x, 2.1, z); g.add(t);
  }
  return { g, flats };
}

// A 12 x 10 flat: living (front left), kitchen (front right), bedroom (back left), bathroom (back right).
const ROOMS = { "Living room": [-1, 3.8, 0], "Kitchen": [2, 2.5, -1.2], "Bedroom": [-1.5, -0.8, 0.5], "Bathroom": [2.4, -1.2, -0.5] };
function interior() {
  const g = new THREE.Group(), wall = 0xe8e0cf;
  box(g, 12, 0.2, 10, 0x9a7650, 0, -0.1, 0);
  box(g, 12, 0.2, 10, 0xf4f1ea, 0, 3.1, 0);
  box(g, 12, 3, 0.2, wall, 0, 1.5, -5); box(g, 12, 3, 0.2, wall, 0, 1.5, 5);
  box(g, 0.2, 3, 10, wall, -6, 1.5, 0); box(g, 0.2, 3, 10, wall, 6, 1.5, 0);
  // inner walls with door gaps
  box(g, 3.2, 3, 0.15, wall, -4.4, 1.5, 0); box(g, 3.4, 3, 0.15, wall, 0.7, 1.5, 0); box(g, 2.2, 3, 0.15, wall, 4.9, 1.5, 0);
  box(g, 0.15, 3, 5, 0xd9cdb4, 1, 1.5, -2.5);
  // windows
  for (const [x, z] of [[-3, 4.88], [3, 4.88], [-3, -4.88]]) box(g, 2.4, 1.4, 0.04, 0xa9d6ee, x, 1.7, z, { emissive: 0x4d7f9c });
  // living room
  box(g, 0.9, 0.45, 2.6, 0x2f5d6e, -5.2, 0.23, 2.5); box(g, 0.25, 0.9, 2.6, 0x2f5d6e, -5.7, 0.6, 2.5);
  box(g, 0.9, 0.35, 1.3, 0x5b3d28, -3.6, 0.18, 2.5); box(g, 0.1, 1, 1.8, 0x111318, 0.4, 1.5, 2.5);
  box(g, 3, 0.02, 2.4, 0xa8483a, -3.6, 0.02, 2.5);
  // kitchen
  box(g, 0.9, 0.9, 4, 0x6b4a32, 5.4, 0.45, 2.5); box(g, 1, 0.08, 4.1, 0x222428, 5.4, 0.94, 2.5);
  box(g, 0.5, 0.8, 3.4, 0x6b4a32, 5.65, 2.25, 2.5); box(g, 0.9, 2, 0.9, 0xcfd4d9, 5.4, 1, 0.65, { metalness: 0.6 });
  // bedroom
  box(g, 2.4, 0.5, 2.8, 0x5b3d28, -4.4, 0.25, -3.3); box(g, 2.3, 0.25, 2.5, 0xf2efe8, -4.4, 0.62, -3.2);
  box(g, 1, 0.18, 0.5, 0xc9a45c, -4.4, 0.83, -4.3); box(g, 1.8, 2.4, 0.6, 0x7a5a3c, -0.1, 1.2, -4.55);
  // bathroom
  box(g, 2.2, 0.6, 1.1, 0xffffff, 4.8, 0.3, -4.3); box(g, 0.7, 0.45, 0.8, 0xffffff, 5.5, 0.23, -1.6);
  box(g, 0.9, 0.15, 0.6, 0xffffff, 2, 0.9, -4.6); box(g, 0.9, 1, 0.04, 0xa9d6ee, 2, 1.8, -4.87, { metalness: 0.9, roughness: 0.1 });
  for (const [x, z] of [[-3, 2.5], [3.5, 2.5], [-3, -2.5], [3.5, -2.5]]) {
    const l = new THREE.PointLight(0xffe2b0, 8, 9); l.position.set(x, 2.7, z); g.add(l);
  }
  return g;
}

export function openFlats(name) {
  if (document.getElementById("flats")) return;
  const root = document.createElement("div");
  root.id = "flats";
  root.innerHTML = `<div class="fl-head"><div><h3></h3><p></p></div><button type="button">Close</button></div><div class="fl-bar"></div>`;
  document.body.appendChild(root);
  document.body.classList.add("lock");
  const title = root.querySelector("h3"), note = root.querySelector("p"), bar = root.querySelector(".fl-bar");

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
  catch { title.textContent = name; note.textContent = "3D view is not supported on this device."; root.querySelector("button").onclick = () => { root.remove(); document.body.classList.remove("lock"); }; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  root.prepend(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x182338);
  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
  scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x4a3a28, 1.6));
  const sun = new THREE.DirectionalLight(0xffe0b0, 1.8); sun.position.set(8, 16, 10); scene.add(sun);
  const out = building(), inside = interior();
  scene.add(out.g, inside); inside.visible = false;

  let isIn = false, yaw = 0.5, pitch = 0.2, dist = 24, flatName = "";
  const button = (text, fn) => { const b = document.createElement("button"); b.type = "button"; b.textContent = text; b.onclick = () => fn(b); bar.appendChild(b); return b; };
  function exterior() {
    isIn = false; out.g.visible = true; inside.visible = false;
    yaw = 0.5; pitch = 0.2; camera.fov = 55; resize();
    title.textContent = name;
    note.textContent = `Sample layout: ${FLOORS * PER_FLOOR} flats shown. Final design and number of flats to be confirmed. Drag to rotate, tap a flat to go inside.`;
    bar.replaceChildren();
    button("Enter a sample flat", () => enter(out.flats[0].userData.label));
  }
  function room(r, b) {
    const [x, z, y] = ROOMS[r];
    camera.position.set(x, 1.6, z); yaw = y; pitch = -0.1;
    bar.querySelectorAll("button").forEach(o => o.classList.toggle("on", o === b));
  }
  function enter(label) {
    isIn = true; flatName = label; out.g.visible = false; inside.visible = true;
    camera.fov = 78; resize();
    title.textContent = `${flatName} (sample)`;
    note.textContent = "Illustrative interior. Drag to look around, pick a room below.";
    bar.replaceChildren();
    const first = Object.keys(ROOMS).map(r => button(r, b => room(r, b)))[0];
    button("← Back to building", exterior);
    room("Living room", first);
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    dist = 22 * Math.max(1, 1.15 / camera.aspect);
    camera.updateProjectionMatrix();
  }
  const canvas = renderer.domElement, ray = new THREE.Raycaster();
  let down = null, last = null;
  canvas.onpointerdown = e => { down = last = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = e => {
    if (!last) return;
    const dx = e.clientX - last[0], dy = e.clientY - last[1]; last = [e.clientX, e.clientY];
    if (isIn) { yaw += dx * 0.005; pitch = Math.max(-0.7, Math.min(0.7, pitch + dy * 0.004)); }
    else { yaw -= dx * 0.006; pitch = Math.max(0.05, Math.min(1.2, pitch + dy * 0.004)); }
  };
  canvas.onpointercancel = () => (down = last = null);
  canvas.onpointerup = e => {
    if (down && !isIn && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6) {
      const r = canvas.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const hit = ray.intersectObjects(out.g.children)[0];
      if (hit?.object.userData.label) enter(hit.object.userData.label);
    }
    down = last = null;
  };

  renderer.setAnimationLoop(() => {
    if (isIn) camera.rotation.set(pitch, yaw, 0, "YXZ");
    else {
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, 4 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
      camera.lookAt(0, 4.5, 0);
    }
    renderer.render(scene, camera);
  });
  function close() {
    renderer.setAnimationLoop(null);
    scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    renderer.dispose(); renderer.forceContextLoss();
    root.remove(); document.body.classList.remove("lock");
    removeEventListener("resize", resize); removeEventListener("keydown", esc);
  }
  const esc = e => { if (e.key === "Escape") close(); };
  root.querySelector("button").onclick = close;
  addEventListener("resize", resize); addEventListener("keydown", esc);
  exterior();
}
