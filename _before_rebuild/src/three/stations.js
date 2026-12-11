// Procedural 3D "stations" — one per business area. Each builder returns
// { group, update(time, local) } where local is 0..1 visibility progress.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const rand = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = v => Math.min(1, Math.max(0, v));
const ease = t => 1 - Math.pow(1 - clamp01(t), 3);

export const M = {
  gold: () => new THREE.MeshStandardMaterial({ color: 0xf0bd55, metalness: 1, roughness: 0.2, envMapIntensity: 1.4 }),
  goldGlow: () => new THREE.MeshStandardMaterial({ color: 0xf0bd55, metalness: 1, roughness: 0.25, emissive: 0xb8862b, emissiveIntensity: 0.55 }),
  copper: () => new THREE.MeshStandardMaterial({ color: 0xc8744a, metalness: 1, roughness: 0.32, envMapIntensity: 0.9 }),
  glass: () => new THREE.MeshPhysicalMaterial({ color: 0x0d1934, metalness: 0.5, roughness: 0.18, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: 0.3 }),
  dark: () => new THREE.MeshStandardMaterial({ color: 0x0b1226, metalness: 0.3, roughness: 0.6 }),
};

// ---- shared textures ----
let _win;
export function windowTexture() {
  if (_win) return _win;
  const c = document.createElement("canvas"); c.width = 64; c.height = 128;
  const g = c.getContext("2d");
  g.fillStyle = "#000"; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
    const r = rand();
    if (r > 0.42) { g.fillStyle = r > 0.9 ? "#fff3cf" : r > 0.7 ? "#ffcf7a" : "#d99a3f"; g.globalAlpha = 0.45 + r * 0.55; g.fillRect(x, y, 4, 5); }
  }
  _win = new THREE.CanvasTexture(c); _win.colorSpace = THREE.SRGBColorSpace;
  _win.wrapS = _win.wrapT = THREE.RepeatWrapping; _win.magFilter = THREE.NearestFilter;
  return _win;
}
export function glowSprite(color = "#ffd27a") {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, color); gr.addColorStop(0.25, color + "88"); gr.addColorStop(1, color + "00");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

let _villa;
function villaTexture() {
  if (_villa) return _villa;
  const c = document.createElement("canvas"); c.width = 128; c.height = 64;
  const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 128, 64);
  for (let x = 10; x < 128; x += 40) { const r = rand(); if (r < 0.2) continue; g.fillStyle = r > 0.6 ? "#ffcf7a" : "#e6a24a"; g.globalAlpha = 0.6 + r * 0.4; g.fillRect(x, 18, 24, 30); }
  _villa = new THREE.CanvasTexture(c); _villa.colorSpace = THREE.SRGBColorSpace; return _villa;
}
function villaMat(color) {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.1, roughness: 0.55, emissive: 0xffc46a, emissiveMap: villaTexture(), emissiveIntensity: 0.9 });
}
function towerMat(w = 1, h = 4, color = 0x0c1631, metal = 0.6, glow = 1.15) {
  const tex = windowTexture().clone(); tex.needsUpdate = true; tex.repeat.set(w, h);
  return new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: 0.3, emissive: 0xffc46a, emissiveMap: tex, emissiveIntensity: glow });
}

// ============ 0. Emblem: gold towers wrapped by an S ribbon ============
export function emblem() {
  const group = new THREE.Group();
  const towers = [];
  const spec = [[-3.2, 4.5], [-1.9, 7], [-0.6, 10.5], [0.7, 13], [2, 9.5], [3.3, 6.5], [-2.6, 3, 1.4], [1.3, 5, 1.5], [2.8, 3.5, 1.4]];
  spec.forEach(([x, h, z = -0.4], i) => {
    const w = i > 5 ? 1.1 : 1.2;
    const geo = new RoundedBoxGeometry(w, h, w, 2, 0.06); geo.translate(0, h / 2, 0);
    const mesh = new THREE.Mesh(geo, towerMat(1, Math.round(h / 1.5)));
    mesh.position.set(x, 0, z);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, w).translate(0, h / 2, 0)), new THREE.LineBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.55 }));
    mesh.add(edge);
    mesh.userData.delay = i * 0.06;
    group.add(mesh); towers.push(mesh);
  });
  // S ribbon
  const pts = [];
  for (let i = 0; i <= 120; i++) {
    const t = i / 120, a = t * Math.PI * 2.4 - 0.4;
    pts.push(new THREE.Vector3(Math.cos(a) * (4.6 - t * 0.6) * (t < 0.5 ? 1 : 0.92), 1 + t * 10.5, Math.sin(a) * 2.6 + 0.4));
  }
  const ribbonCurve = new THREE.CatmullRomCurve3(pts);
  const ribbonGeo = new THREE.TubeGeometry(ribbonCurve, 400, 0.24, 20, false);
  const ribbon = new THREE.Mesh(ribbonGeo, M.goldGlow());
  group.add(ribbon);
  const total = ribbonGeo.index.count;
  // plinth rings
  for (let r = 0; r < 3; r++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6 + r * 1.6, 0.03, 8, 160), new THREE.MeshBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.5 - r * 0.13 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; group.add(ring); ring.userData.ring = r;
  }
  const disc = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ color: 0x0a1226, metalness: 0.9, roughness: 0.3 }));
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.01; group.add(disc);
  return {
    group,
    update(t, local, intro = 1) {
      towers.forEach(m => { const k = ease((intro - m.userData.delay) * 1.6); m.scale.set(1, Math.max(0.001, k), 1); });
      ribbon.geometry.setDrawRange(0, Math.floor(total * ease(intro * 1.1 - 0.25) / 3) * 3);
      group.rotation.y = Math.sin(t * 0.15) * 0.25 + local * 0.6;
      group.children.forEach(c => { if (c.userData.ring !== undefined) c.scale.setScalar(1 + Math.sin(t * 1.2 + c.userData.ring) * 0.02); });
    },
  };
}

// ============ 1. Pillars ============
export function pillars() {
  const group = new THREE.Group();
  const cols = [];
  [-6, 0, 6].forEach((x, i) => {
    const h = 12;
    const col = new THREE.Mesh(new RoundedBoxGeometry(2.4, h, 2.4, 3, 0.2).translate(0, h / 2, 0), M.glass());
    col.position.set(x, 0, i === 1 ? -2 : 0);
    const cap = new THREE.Mesh(new RoundedBoxGeometry(3, 0.35, 3, 2, 0.1), M.gold()); cap.position.y = h + 0.17; col.add(cap);
    const base = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.5, 3.2, 2, 0.1), M.gold()); base.position.y = 0.25; col.add(base);
    // light rings travelling up
    const rings = [];
    for (let k = 0; k < 3; k++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.035, 8, 80), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true }));
      r.rotation.x = Math.PI / 2; col.add(r); rings.push(r);
    }
    col.userData.rings = rings; col.userData.i = i;
    group.add(col); cols.push(col);
  });
  const slab = new THREE.Mesh(new RoundedBoxGeometry(22, 0.6, 8, 2, 0.15), M.dark()); slab.position.y = -0.3; group.add(slab);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.06, 8.2), new THREE.MeshBasicMaterial({ color: 0xe9b44c })); edge.position.y = 0.01; group.add(edge);
  return {
    group,
    update(t, local) {
      cols.forEach(c => {
        const k = ease(local * 2.2 - c.userData.i * 0.18);
        c.scale.y = Math.max(0.001, k);
        c.userData.rings.forEach((r, j) => { const p = (t * 0.25 + j / 3 + c.userData.i * 0.1) % 1; r.position.y = p * 12; r.material.opacity = Math.sin(p * Math.PI) * 0.9; });
      });
    },
  };
}

// ============ 2. Infrastructure: township that builds itself ============
export function township({ size = 15 } = {}) {
  const group = new THREE.Group();
  const N = size, gap = 4.2, off = (N - 1) * gap / 2;
  const villas = [], towersL = [];
  const baseGeo = new RoundedBoxGeometry(2.2, 1.2, 2.2, 1, 0.08).translate(0, 0.6, 0);
  const topGeo = new RoundedBoxGeometry(1.6, 0.9, 1.9, 1, 0.08).translate(0, 0.45, 0);
  const roofGeo = new THREE.BoxGeometry(2.0, 0.08, 2.3).translate(0, 0.04, 0);
  const vMat = villaMat(0x8a8478), tMat = villaMat(0x9d968a);
  const cells = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = i * gap - off, z = j * gap - off, d = Math.hypot(x, z);
    if (d < 7) continue; // central clubhouse plaza
    if (i % 5 === 2 || j % 5 === 2) continue; // avenues
    cells.push([x, z, d]);
  }
  const count = cells.length;
  const base = new THREE.InstancedMesh(baseGeo, vMat, count);
  const top = new THREE.InstancedMesh(topGeo, tMat, count);
  const roof = new THREE.InstancedMesh(roofGeo, new THREE.MeshStandardMaterial({ color: 0x2a2622, metalness: 0.3, roughness: 0.5 }), count);
  const tree = new THREE.InstancedMesh(new THREE.ConeGeometry(0.45, 1.5, 6).translate(0, 0.75, 0), new THREE.MeshStandardMaterial({ color: 0x1d4a34, roughness: 0.8, emissive: 0x0c2a1c, emissiveIntensity: 0.4 }), count);
  const maxD = Math.hypot(off, off);
  cells.forEach(c => { c[3] = rand() * Math.PI * 2; c[4] = rand(); });
  group.add(base, top, roof, tree);
  // roads (glowing gold strips)
  const roadMat = new THREE.MeshBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.85 });
  for (let k = 0; k < N; k++) if (k % 5 === 2) {
    const p = k * gap - off;
    const a = new THREE.Mesh(new THREE.PlaneGeometry(0.12, N * gap), roadMat); a.rotation.x = -Math.PI / 2; a.position.set(p, 0.03, 0); group.add(a);
    const b = a.clone(); b.rotation.z = Math.PI / 2; b.position.set(0, 0.03, p); group.add(b);
  }
  // street lights
  const lampPos = [];
  for (let k = 0; k < N; k++) if (k % 5 === 2) for (let s = -off; s <= off; s += 2.2) { const p = k * gap - off; lampPos.push([p + 0.9, s], [s, p + 0.9]); }
  const lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), lampPos.length);
  const m4 = new THREE.Matrix4();
  lampPos.forEach(([x, z], i) => { m4.makeTranslation(x, 0.9, z); lamps.setMatrixAt(i, m4); });
  group.add(lamps);
  // clubhouse + pool
  const club = new THREE.Mesh(new RoundedBoxGeometry(5, 1.4, 3, 2, 0.15).translate(0, 0.7, 0), villaMat(0xa39b8d)); club.position.set(0, 0, -2.4); group.add(club);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.6), new THREE.MeshStandardMaterial({ color: 0x1ab0c8, emissive: 0x0b6f86, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.05 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, 0.05, 1.6); group.add(pool);
  // entrance arch
  const arch = new THREE.Group();
  const leg = new THREE.Mesh(new RoundedBoxGeometry(0.8, 3.2, 0.8, 1, 0.06).translate(0, 1.6, 0), M.dark());
  const l2 = leg.clone(); leg.position.x = -2.4; l2.position.x = 2.4;
  const beam = new THREE.Mesh(new RoundedBoxGeometry(6, 0.6, 1, 1, 0.08), M.goldGlow()); beam.position.y = 3.4;
  arch.add(leg, l2, beam); arch.position.set(0, 0, off + 3); group.add(arch);
  const pad = new THREE.Mesh(new THREE.PlaneGeometry(N * gap + 6, N * gap + 6), new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 0.9 }));
  pad.rotation.x = -Math.PI / 2; group.add(pad);
  const q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let last = -1;
  return {
    group,
    update(t, local) {
      const build = clamp01(local * 1.5);
      if (Math.abs(build - last) < 0.002) return; last = build;
      cells.forEach(([x, z, d, rot, r], i) => {
        const k = ease((build - d / maxD * 0.7) * 3);
        q.setFromAxisAngle(up, Math.round(rot / (Math.PI / 2)) * Math.PI / 2);
        s.set(1, Math.max(0.001, k), 1); p.set(x, 0, z);
        m4.compose(p, q, s); base.setMatrixAt(i, m4);
        const k2 = ease((build - d / maxD * 0.7) * 3 - 0.4);
        s.set(1, Math.max(0.001, k2), 1); p.set(x + 0.2, 1.2 * k, z - 0.1); m4.compose(p, q, s); top.setMatrixAt(i, m4);
        s.set(1, 1, 1); p.set(x + 0.2, 1.2 * k + 0.9 * k2, z - 0.1); m4.compose(p, q, k2 > 0.02 ? s : s.set(0.001, 0.001, 0.001)); roof.setMatrixAt(i, m4);
        s.setScalar(Math.max(0.001, ease((build - d / maxD * 0.5) * 2.5)) * (0.7 + r * 0.6)); p.set(x + 1.6, 0, z + 1.5); q.identity(); m4.compose(p, q, s); tree.setMatrixAt(i, m4);
      });
      base.instanceMatrix.needsUpdate = top.instanceMatrix.needsUpdate = roof.instanceMatrix.needsUpdate = tree.instanceMatrix.needsUpdate = true;
    },
  };
}

// ============ 3. Global trade: dotted globe, trade arcs, container ring ============
function ll(lat, lon, r) {
  const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}
export function globe() {
  const group = new THREE.Group();
  const R = 6;
  const core = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 64, 64), new THREE.MeshStandardMaterial({ color: 0x07102a, metalness: 0.4, roughness: 0.5 }));
  group.add(core);
  // dotted land-ish surface (fibonacci sphere, masked by a cheap continent noise)
  const pos = [];
  const n = 9000;
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, rr = Math.sqrt(1 - y * y), th = i * 2.399963;
    const x = Math.cos(th) * rr, z = Math.sin(th) * rr;
    const lat = Math.asin(y) * 180 / Math.PI, lon = Math.atan2(z, -x) * 180 / Math.PI - 180;
    const v = Math.sin(lat * 0.09 + 1.3) * Math.cos(lon * 0.055) + Math.sin(lon * 0.11 + lat * 0.05) * 0.6 + Math.cos(lat * 0.2) * 0.25;
    if (v > 0.32 || (lat > 5 && lat < 30 && lon > 68 && lon < 90)) pos.push(x * R, y * R, z * R);
  }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  const dots = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xe9b44c, size: 0.075, transparent: true, opacity: 0.85 }));
  group.add(dots);
  // atmosphere
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.12, 64, 64), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: "varying vec3 n; varying vec3 v; void main(){ n=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.); v=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }",
    fragmentShader: "varying vec3 n; varying vec3 v; void main(){ float f=pow(1.-abs(dot(n,v)),3.); gl_FragColor=vec4(vec3(1.,.72,.3)*f*.55,f*.5); }",
  }));
  group.add(atm);
  // arcs from Karnataka coast to the world
  const home = [12.9, 74.8];
  const dests = [[25.2, 55.3], [1.35, 103.8], [51.9, 4.5], [40.7, -74], [35.7, 139.7], [-33.9, 151.2], [51.5, 0], [31.2, 121.5], [-26.2, 28], [22.3, 114.2]];
  const arcs = dests.map((d, i) => {
    const a = ll(home[0], home[1], R), b = ll(d[0], d[1], R);
    const mid = a.clone().add(b).multiplyScalar(0.5); const dist = a.distanceTo(b);
    mid.setLength(R + dist * 0.35);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const geo = new THREE.TubeGeometry(curve, 64, 0.03, 6, false);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xffd27a : 0xffffff, transparent: true, opacity: 0.95 }));
    mesh.userData = { total: geo.index.count, off: i * 0.13, curve };
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); pin.position.copy(b);
    group.add(mesh, pin); return mesh;
  });
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); hub.position.copy(ll(home[0], home[1], R)); group.add(hub);
  const pulse = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.28, 32), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, side: THREE.DoubleSide }));
  pulse.position.copy(hub.position); pulse.lookAt(0, 0, 0); group.add(pulse);
  // ring of shipping containers
  const colors = [0xb23a2a, 0x1f5fa8, 0xd8a23a, 0x2f7d5b, 0x8c2f2f, 0x2a3f6e];
  const ring = new THREE.Group();
  const cg = new RoundedBoxGeometry(1.2, 0.5, 0.5, 1, 0.03);
  for (let i = 0; i < 44; i++) {
    const a = i / 44 * Math.PI * 2, rr = 9.4 + (i % 2) * 0.3;
    const c = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: colors[i % colors.length], metalness: 0.5, roughness: 0.45 }));
    c.position.set(Math.cos(a) * rr, (i % 3) * 0.52 - 0.5, Math.sin(a) * rr); c.rotation.y = -a + Math.PI / 2;
    ring.add(c);
  }
  ring.rotation.x = 0.32; ring.rotation.z = -0.12;
  group.add(ring);
  // face India toward camera
  const inner = new THREE.Group(); inner.add(...group.children.filter(c => c !== ring)); group.add(inner);
  inner.rotation.y = -1.25; inner.rotation.x = 0.25;
  return {
    group,
    update(t, local) {
      inner.rotation.y = -1.25 + Math.sin(t * 0.1) * 0.25 + local * 0.5;
      ring.rotation.y = t * 0.08;
      arcs.forEach(a => {
        const p = clamp01((local * 1.6 - a.userData.off * 0.6) * 1.8);
        a.geometry.setDrawRange(0, Math.floor(a.userData.total * ease(p) / 3) * 3);
      });
      const k = (t * 0.6) % 1; pulse.scale.setScalar(1 + k * 4); pulse.material.opacity = 1 - k;
    },
  };
}

// ============ 4. Fisheries: living ocean, boats, lighthouse, low sun ============
const waveGLSL = `
float wave(vec2 p, float t){
  return sin(p.x*.18+t*.9)*.45 + sin(p.y*.23+t*1.1)*.35 + sin((p.x+p.y)*.31+t*1.6)*.18 + sin((p.x-p.y)*.6+t*2.)*.07;
}`;
export function wave(x, z, t) {
  return Math.sin(x * 0.18 + t * 0.9) * 0.45 + Math.sin(z * 0.23 + t * 1.1) * 0.35 + Math.sin((x + z) * 0.31 + t * 1.6) * 0.18 + Math.sin((x - z) * 0.6 + t * 2) * 0.07;
}
export function ocean() {
  const group = new THREE.Group();
  const uni = { uTime: { value: 0 }, uSun: { value: new THREE.Vector3(0, 0.12, -1).normalize() } };
  const geo = new THREE.PlaneGeometry(220, 220, 220, 220); geo.rotateX(-Math.PI / 2);
  const mat = new THREE.ShaderMaterial({
    uniforms: uni, fog: false,
    vertexShader: `uniform float uTime; varying vec3 vW; varying vec3 vN; varying float vL; ${waveGLSL}
      void main(){ vec3 p=position; vL=length(p.xz); p.y+=wave(p.xz,uTime);
        float e=.15; float hx=wave(p.xz+vec2(e,0.),uTime)-wave(p.xz-vec2(e,0.),uTime); float hz=wave(p.xz+vec2(0.,e),uTime)-wave(p.xz-vec2(0.,e),uTime);
        vN=normalize(vec3(-hx,2.*e,-hz)); vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uSun; varying vec3 vW; varying vec3 vN; varying float vL;
      void main(){ vec3 v=normalize(cameraPosition-vW); vec3 n=normalize(vN);
        float fr=pow(1.-max(dot(n,v),0.),4.);
        vec3 deep=vec3(.015,.04,.09), sky=vec3(.95,.62,.32);
        vec3 col=mix(deep, vec3(.55,.3,.2)*.32, fr);
        vec3 h=normalize(uSun+v); float sp=pow(max(dot(n,h),0.),220.)*2.2 + pow(max(dot(n,h),0.),24.)*.05;
        col+=vec3(1.,.78,.42)*sp;
        float d=length(cameraPosition-vW); col=mix(col, vec3(.06,.07,.13), smoothstep(40.,110.,d));
        gl_FragColor=vec4(col,1.-smoothstep(78.,108.,vL)); }`, transparent: true,
  });
  const sea = new THREE.Mesh(geo, mat); group.add(sea);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshBasicMaterial({ color: 0xffb860, fog: false }));
  sun.position.set(0, 3.5, -95); group.add(sun);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowSprite("#ffb25a"), blending: THREE.AdditiveBlending, transparent: true, fog: false, depthWrite: false }));
  halo.material.opacity = 0.55; halo.scale.set(38, 38, 1); halo.position.copy(sun.position); group.add(halo);
  // boats
  const boats = [];
  const hullShape = new THREE.Shape(); hullShape.moveTo(-1.6, 0.5); hullShape.lineTo(1.9, 0.5); hullShape.lineTo(1.2, -0.35); hullShape.lineTo(-1.3, -0.35); hullShape.closePath();
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 1.1, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); hullGeo.translate(0, 0, -0.55);
  const hullCols = [0x1f5fa8, 0xb23a2a, 0x2f7d5b, 0xd8a23a, 0x1f5fa8];
  [[-9, -8], [6, -14], [-3, -22], [12, -4], [-15, -18]].forEach(([x, z], i) => {
    const b = new THREE.Group();
    b.add(new THREE.Mesh(hullGeo, new THREE.MeshStandardMaterial({ color: hullCols[i], roughness: 0.5 })));
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.8), new THREE.MeshStandardMaterial({ color: 0xcfc8ba, emissive: 0xffc46a, emissiveIntensity: 0.04 })); cab.position.set(-0.4, 0.85, 0); b.add(cab);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.6), M.dark()); mast.position.set(0.7, 1.7, 0); b.add(mast);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); lamp.position.set(0.7, 3, 0); b.add(lamp);
    b.position.set(x, 0, z); b.rotation.y = rand() * Math.PI * 2; b.userData.r = b.rotation.y; b.userData.sp = 0.2 + rand() * 0.3;
    group.add(b); boats.push(b);
  });
  // lighthouse
  const lh = new THREE.Group();
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(3.2, 1), new THREE.MeshStandardMaterial({ color: 0x1a1f2c, roughness: 1, flatShading: true })); rock.scale.y = 0.45; lh.add(rock);
  for (let k = 0; k < 6; k++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.75 - k * 0.07, 0.8 - k * 0.07, 1.4, 20), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xf4eee1 : 0xb23a2a, roughness: 0.6 }));
    seg.position.y = 1.2 + k * 1.4; lh.add(seg);
  }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfff1c8 })); lamp.position.y = 10; lh.add(lamp);
  const beamGeo = new THREE.ConeGeometry(1.6, 16, 24, 1, true); beamGeo.translate(0, -8, 0); beamGeo.rotateZ(Math.PI / 2);
  const beam = new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = 10; lh.add(beam);
  lh.position.set(20, -0.5, -30); group.add(lh);
  // gulls
  const gulls = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.5, 0.15, 0), new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.5, 0.15, 0)]), new THREE.LineBasicMaterial({ color: 0xf4eee1 }));
    const line = new THREE.Line(g.geometry, g.material);
    line.userData = { r: 8 + rand() * 12, h: 6 + rand() * 6, s: 0.15 + rand() * 0.2, o: rand() * 6 };
    group.add(line); gulls.push(line);
  }
  return {
    group, uni,
    update(t) {
      uni.uTime.value = t;
      boats.forEach(b => {
        const u = b.userData; if (!u.bx) { u.bx = b.position.x; u.bz = b.position.z; }
        const a = t * 0.05 * u.sp + u.r;
        b.position.x = u.bx + Math.cos(a) * 3; b.position.z = u.bz + Math.sin(a) * 3; b.rotation.y = -a;
        b.position.y = wave(b.position.x, b.position.z, t) + 0.2;
        b.rotation.z = (wave(b.position.x + 1, b.position.z, t) - wave(b.position.x - 1, b.position.z, t)) * 0.35;
        b.rotation.x = (wave(b.position.x, b.position.z + 1, t) - wave(b.position.x, b.position.z - 1, t)) * 0.35;
      });
      beam.rotation.y = t * 0.8;
      gulls.forEach(g => { const u = g.userData, a = t * u.s + u.o; g.position.set(Math.cos(a) * u.r - 4, u.h + Math.sin(t * 2 + u.o) * 0.3, Math.sin(a) * u.r - 18); g.rotation.y = -a; g.scale.y = 1 + Math.sin(t * 8 + u.o) * 0.6; });
    },
  };
}

// ============ 5. Gold & copper ============
export function metals() {
  const group = new THREE.Group();
  const turn = new THREE.Group(); group.add(turn);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(7, 7.4, 1, 64), new THREE.MeshStandardMaterial({ color: 0x0a1020, metalness: 0.9, roughness: 0.25 }));
  ped.position.y = -0.5; turn.add(ped);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(7.05, 0.05, 8, 160), new THREE.MeshBasicMaterial({ color: 0xe9b44c })); rim.rotation.x = Math.PI / 2; turn.add(rim);
  // gold bar: trapezoid prism
  const barShape = new THREE.Shape(); barShape.moveTo(-1, 0); barShape.lineTo(1, 0); barShape.lineTo(0.78, 0.55); barShape.lineTo(-0.78, 0.55); barShape.closePath();
  const barGeo = new THREE.ExtrudeGeometry(barShape, { depth: 0.9, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3 }); barGeo.translate(0, 0, -0.45);
  const gold = M.gold();
  const bars = [];
  const rows = [5, 4, 3, 2, 1];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) for (let d = 0; d < 2; d++) {
      const b = new THREE.Mesh(barGeo, gold);
      b.position.set((i - (n - 1) / 2) * 2.15 - 1.8, r * 0.66, (d - 0.5) * 1.05 + 0.6);
      b.userData = { y: b.position.y, delay: (r * 4 + i) * 0.03 };
      turn.add(b); bars.push(b);
    }
  });
  // copper coils
  const copper = M.copper();
  const coils = [];
  for (let k = 0; k < 3; k++) {
    const c = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.42, 24, 64), copper);
    c.rotation.x = Math.PI / 2; c.position.set(4.3, 0.42 + k * 0.86, -1.6); turn.add(c); coils.push(c);
  }
  // copper cathode sheets
  for (let k = 0; k < 9; k++) {
    const s = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.08, 2.2, 1, 0.02), copper);
    s.position.set(4.4, 0.05 + k * 0.1, 2.3); s.rotation.y = (rand() - 0.5) * 0.08; turn.add(s);
  }
  // rods
  for (let k = 0; k < 7; k++) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.6, 16), copper);
    rod.rotation.z = Math.PI / 2; rod.position.set(-4.4 + (k % 4) * 0.27, 0.15 + Math.floor(k / 4) * 0.24, -3.4 + (k % 4) * 0.05); turn.add(rod);
  }
  const sparks = new THREE.Group();
  const sp = new THREE.SpriteMaterial({ map: glowSprite("#fff0c4"), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  for (let i = 0; i < 16; i++) { const s = new THREE.Sprite(sp); s.scale.setScalar(0.5); s.userData.o = rand() * 10; sparks.add(s); }
  group.add(sparks);
  return {
    group,
    update(t, local) {
      turn.rotation.y = t * 0.12 + local * 1.2;
      bars.forEach(b => { const k = ease((local * 1.6 - b.userData.delay) * 2.2); b.position.y = b.userData.y + (1 - k) * 8; b.visible = k > 0.001; });
      sparks.children.forEach(s => { const a = t * 0.4 + s.userData.o; s.position.set(Math.cos(a * 1.3) * 5, 1.5 + Math.sin(a) * 2.5 + 1.5, Math.sin(a * 0.7) * 4); s.material.opacity = 0.5 + Math.sin(t * 3 + s.userData.o) * 0.5; });
    },
  };
}

// ============ 6. Rewards: coin vortex + tier gems ============
export function rewards() {
  const group = new THREE.Group();
  const coinGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.07, 36);
  const coinMat = M.gold(); coinMat.roughness = 0.38; coinMat.envMapIntensity = 0.45; coinMat.color.set(0xd9a441);
  const coins = new THREE.InstancedMesh(coinGeo, coinMat, 90);
  group.add(coins);
  const data = Array.from({ length: 90 }, (_, i) => ({ a: rand() * Math.PI * 2, h: rand() * 14, r: 3 + rand() * 4.5, s: 0.2 + rand() * 0.5, sp: rand() * 3 }));
  const gems = [];
  const tiers = [
    { c: 0xc9ced8, g: new THREE.IcosahedronGeometry(0.9, 0) },
    { c: 0xf0bd55, g: new THREE.IcosahedronGeometry(0.95, 0) },
    { c: 0xe5e4e2, g: new THREE.DodecahedronGeometry(1, 0) },
    { c: 0x9fe6ff, g: new THREE.OctahedronGeometry(1.25, 0) },
  ];
  tiers.forEach((tr, i) => {
    const m = new THREE.Mesh(tr.g, new THREE.MeshPhysicalMaterial({ color: tr.c, metalness: i === 3 ? 0 : 1, roughness: 0.08, transmission: i === 3 ? 0.9 : 0, thickness: 1.2, ior: 2.4, iridescence: i === 3 ? 1 : 0, clearcoat: 1, flatShading: true, emissive: tr.c, emissiveIntensity: i === 3 ? 0.12 : 0.02 }));
    m.position.set((i - 1.5) * 3.2, 7 + (i === 3 ? 1.2 : 0), 0); group.add(m); gems.push(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.025, 8, 80), new THREE.MeshBasicMaterial({ color: 0xe9b44c, transparent: true, opacity: 0.6 }));
    ring.position.copy(m.position); group.add(ring); m.userData.ring = ring;
  });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3(1, 1, 1);
  return {
    group,
    update(t, local) {
      data.forEach((d, i) => {
        const a = d.a + t * d.s * 0.6, h = (d.h + t * d.s * 1.2) % 14;
        p.set(Math.cos(a) * d.r * (1 - h / 30), h, Math.sin(a) * d.r * (1 - h / 30));
        e.set(t * d.s * 2 + d.sp, a, Math.PI / 2 * Math.sin(t * d.s + d.sp)); q.setFromEuler(e);
        s.setScalar(ease(local * 2 - i / 400));
        m4.compose(p, q, s); coins.setMatrixAt(i, m4);
      });
      coins.instanceMatrix.needsUpdate = true;
      gems.forEach((g, i) => { g.rotation.y = t * 0.6 + i; g.rotation.x = Math.sin(t * 0.5 + i) * 0.3; g.position.y = 7 + (i === 3 ? 1.2 : 0) + Math.sin(t * 1.2 + i) * 0.25; g.userData.ring.rotation.set(Math.PI / 2 + Math.sin(t + i) * 0.4, t * 0.5, 0); g.userData.ring.position.y = g.position.y; g.scale.setScalar(ease(local * 2.2 - i * 0.12) + 0.001); });
    },
  };
}

export const util = { lerp, clamp01, ease };
