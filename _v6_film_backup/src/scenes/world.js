import * as THREE from "three";
import { isMobile, lerp, clamp, smooth } from "../stage.js";
import { url } from "../data/photos.js";
import { createGlobeGroup } from "./globe.js";

// ---------------------------------------------------------------------------
// A single 3D world: one real photograph per chapter hangs in space, with more
// photographs floating nearer to the camera. Scrolling dollies the camera slowly
// through a chapter, then flies it through the photo into the next chapter.
// ---------------------------------------------------------------------------
export const L = 80;       // distance between chapters (world units)
const D = 18;              // distance of a chapter's main photo at the start of the chapter
const ZOOM = 5;            // slow dolly while the text is being read

// [photo key, x, y (as fraction of half-view), nearer-than-main-photo, width (fraction of view), tilt]
const CHAPTERS = [
  { hero: "skyline", sats: [["tower", -0.9, 0.12, 8, 0.34, 0.12], ["glass", 0.92, -0.18, 10, 0.4, -0.1], ["craneSun", 0.1, 0.95, 12, 0.3, 0.05]] },
  { hero: "cranes", sats: [["shipAir", -0.92, 0.2, 9, 0.36, 0.12], ["yard", -0.35, -0.98, 12, 0.34, 0.06]] },
  { hero: "trawlerCity", sats: [["harbour", -0.92, -0.1, 9, 0.4, 0.1], ["boatSun", 0.92, 0.25, 11, 0.36, -0.12], ["trawler", 0.2, -0.98, 12, 0.34, 0.05]] },
  { hero: "gold", sats: [["gold100", 0.95, 0.15, 9, 0.38, -0.12], ["copper", -0.92, -0.2, 11, 0.38, 0.1], ["copper2", -0.2, 0.96, 12, 0.32, 0.04]] },
  { hero: "dubai", sats: [["suv2", -0.92, 0.1, 9, 0.38, 0.12], ["benz", 0.94, -0.22, 11, 0.38, -0.1], ["suv", 0.3, 0.97, 12, 0.3, 0.05]] },
  { hero: "plots", sats: [["kapu", -0.92, 0.18, 9, 0.38, 0.1], ["hill", 0.94, -0.12, 11, 0.38, -0.12], ["airport", -0.1, -0.98, 12, 0.34, 0.05]] },
  { hero: "glass", sats: [["tower", 0.92, 0.1, 10, 0.32, -0.1]] },
];
export const CHAPTER_COUNT = CHAPTERS.length;

const planeVS = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const planeFS = /* glsl */ `
  varying vec2 vUv;
  uniform sampler2D uMap; uniform float uHas, uOpacity, uPlaneA, uImgA, uTime, uBorder, uZoom, uShade;
  uniform vec2 uShift;
  void main(){
    vec2 uv = vUv;
    float pa = uPlaneA, ia = uImgA;
    if (pa > ia) uv.y = (uv.y - .5) * (ia / pa) + .5; else uv.x = (uv.x - .5) * (pa / ia) + .5;
    uv = (uv - .5) / uZoom + .5 + uShift;
    vec3 base = vec3(.02,.04,.1) + vec3(.05,.07,.14) * vUv.y;
    vec3 col = base;
    if (uHas > .5) {
      col = texture2D(uMap, uv).rgb;
      col = (col - .5) * 1.07 + .5;            // a touch of contrast
      col *= vec3(1.03, 1.0, .96);             // warm grade
    }
    // slow golden light sweep
    float sw = sin((vUv.x * 1.1 + vUv.y * .55) * 3.14159 - uTime * .28);
    col += vec3(1., .72, .3) * pow(max(sw, 0.), 10.) * .09;
    // vignette + gradient shade toward the bottom (text legibility)
    vec2 q = vUv - .5;
    col *= 1. - dot(q, q) * .85;
    col *= 1. - uShade * smoothstep(.65, -.1, vUv.y);
    // thin gold frame on floating photos
    float edge = min(min(vUv.x, 1. - vUv.x) * uPlaneA, min(vUv.y, 1. - vUv.y)) ;
    col = mix(col, vec3(1., .8, .45), uBorder * smoothstep(.012, .004, edge) * .85);
    gl_FragColor = vec4(col, uOpacity);
  }`;

export function createWorld(stage) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050a1c);

  const geo = new THREE.PlaneGeometry(1, 1);
  const loader = { queue: [], busy: 0 };
  const cache = new Map();

  function pickWidth(hero) {
    const px = innerWidth * (devicePixelRatio || 1);
    if (hero) return isMobile ? Math.min(1280, Math.max(900, px)) : Math.min(2800, Math.max(1600, px));
    return isMobile ? 640 : px > 2400 ? 1400 : 1000;
  }

  function loadTexture(key, w) {
    const k = key + "@" + w;
    if (cache.has(k)) return cache.get(k);
    const entry = { tex: null, aspect: 1.5, state: "idle", cbs: [] };
    cache.set(k, entry);
    entry.start = () => {
      if (entry.state !== "idle") return;
      entry.state = "loading";
      fetch(url(key, w), { mode: "cors" })
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }))
        .then((bmp) => {
          const t = new THREE.Texture(bmp);
          t.flipY = false;
          t.colorSpace = THREE.SRGBColorSpace;
          t.minFilter = THREE.LinearMipmapLinearFilter;
          t.generateMipmaps = true;
          t.anisotropy = Math.min(4, stage.renderer.capabilities.getMaxAnisotropy());
          t.needsUpdate = true;
          entry.tex = t;
          entry.aspect = bmp.width / bmp.height;
          entry.state = "ready";
          entry.cbs.forEach((f) => f(entry));
        })
        .catch(() => { entry.state = "error"; });
    };
    return entry;
  }

  // ---- planes ----
  const planes = [];
  function makePlane(key, chapter, opts) {
    const hero = !!opts.hero;
    const entry = loadTexture(key, pickWidth(hero));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: {
        uMap: { value: null }, uHas: { value: 0 }, uOpacity: { value: 0 }, uPlaneA: { value: 1.5 }, uImgA: { value: 1.5 },
        uTime: { value: 0 }, uBorder: { value: hero ? 0 : 1 }, uZoom: { value: 1 }, uShift: { value: new THREE.Vector2() }, uShade: { value: hero ? 0.55 : 0.0 },
      },
      vertexShader: planeVS, fragmentShader: planeFS,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    scene.add(mesh);
    const p = { key, chapter, hero, mesh, mat, entry, ...opts, seed: Math.random() * 6.28 };
    const apply = (e) => {
      mat.uniforms.uMap.value = e.tex;
      mat.uniforms.uHas.value = 1;
      mat.uniforms.uImgA.value = e.aspect;
      p.ready = true;
      layout(p);
    };
    if (entry.state === "ready") apply(entry); else entry.cbs.push(apply);
    planes.push(p);
    return p;
  }

  const halfH = (dist) => dist * Math.tan((stage.camera.fov * Math.PI) / 360);
  function layout(p) {
    const cam = stage.camera;
    const dist = p.hero ? D : D - p.dz;
    const hh = halfH(dist), hw = hh * cam.aspect;
    const zc = -p.chapter * L - D + (p.hero ? 0 : p.dz);
    if (p.hero) {
      const s = 1.14; // bleed so the dolly and parallax never show edges
      p.mesh.scale.set(hw * 2 * s, hh * 2 * s, 1);
      p.mesh.position.set(0, 0, zc);
      p.mat.uniforms.uPlaneA.value = cam.aspect;
    } else {
      const w = hw * 2 * p.w * (cam.aspect < 1 ? 1.3 : 1);
      const a = p.entry.aspect || 1.5;
      const h = w / a;
      p.mesh.scale.set(w, h, 1);
      p.mesh.position.set(p.ox * hw, p.oy * hh, zc);
      p.mesh.rotation.y = p.tilt * (p.ox > 0 ? -1 : 1) * -1;
      p.mat.uniforms.uPlaneA.value = a;
      p.base = p.mesh.position.clone();
    }
  }

  CHAPTERS.forEach((c, i) => {
    makePlane(c.hero, i, { hero: true, dz: 0 });
    c.sats.forEach(([key, ox, oy, dz, w, tilt]) => makePlane(key, i, { hero: false, ox, oy, dz, w, tilt }));
  });

  // ---- optional film: public/film/c0.mp4 ... c6.mp4 (+ c0-720.mp4 for phones) ----
  // When a clip exists it replaces that chapter's still photo, and scrolling scrubs through it.
  function attachFilm(chapter) {
    const hero = planes.find((q) => q.chapter === chapter && q.hero);
    const px = Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2);
    const net = navigator.connection || {};
    const slow = net.saveData || /2g|3g/.test(net.effectiveType || "");
    // 4K screens get the 4K file, normal desktops 1080p, phones 720p
    const tier = isMobile || slow ? "-720" : px >= 3000 ? "-4k" : "";
    const file = `film/c${chapter}${tier}.mp4`;
    const v = document.createElement("video");
    v.muted = true; v.playsInline = true; v.preload = "auto"; v.crossOrigin = "anonymous";
    v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    v.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none;z-index:-1";
    v.addEventListener("loadeddata", () => {
      document.body.appendChild(v);
      const t = new THREE.VideoTexture(v);
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
      hero.mat.uniforms.uMap.value = t;
      hero.mat.uniforms.uHas.value = 1;
      hero.mat.uniforms.uImgA.value = v.videoWidth / v.videoHeight;
      hero.video = v; hero.vt = 0;
      v.play().then(() => v.pause()).catch(() => {});
    });
    // if the 4K file is missing, fall back to the 1080p one
    v.addEventListener("error", () => {
      if (tier === "-4k" && !v.dataset.retry) { v.dataset.retry = "1"; v.src = `film/c${chapter}.mp4`; }
    });
    v.src = file;
  }
  for (let c = 0; c < CHAPTERS.length; c++) attachFilm(c);

  // chapter loading: current chapter first, then the next ones
  const started = new Set();
  function ensureChapters(k) {
    for (let c = k; c <= Math.min(CHAPTERS.length - 1, k + 2); c++) {
      if (started.has(c)) continue;
      started.add(c);
      planes.filter((p) => p.chapter === c).sort((a, b) => b.hero - a.hero).forEach((p) => p.entry.start());
    }
  }
  ensureChapters(0);

  // ---- globe (Global Trade chapter) ----
  const globe = createGlobeGroup();
  scene.add(globe.group);

  // ---- camera rig ----
  let camZ = 0, ready = false;
  const look = new THREE.Vector3();

  function relayout() {
    stage.camera.fov = stage.portrait ? 62 : 48;
    stage.camera.updateProjectionMatrix();
    planes.forEach(layout);
    stage._updatePx();
  }
  relayout();
  addEventListener("resize", () => setTimeout(relayout, 60));

  // state: { chapter, text (0..1 while reading), warp (0..1 flying to next chapter) }
  function update(t, dt, st) {
    const cam = stage.camera;
    const ease = (x) => x * x * (3 - 2 * x);
    const e = ease(clamp(st.warp));
    const target = -st.chapter * L - ZOOM * clamp(st.text);
    if (!ready) { camZ = target; ready = true; }
    camZ += (target - camZ) * (1 - Math.exp(-dt * 7.5));

    const px = stage.pointer.sx, py = stage.pointer.sy;
    const drift = Math.sin(t * 0.21) * 0.35, driftY = Math.cos(t * 0.17) * 0.22;
    const cx = px * 1.3 + drift;
    const cy = py * 0.8 + driftY;
    cam.position.set(cx, cy, camZ);
    look.set(cx * 0.25, cy * 0.25, camZ - 10);
    cam.lookAt(look);

    ensureChapters(st.chapter);

    planes.forEach((p) => {
      const d = p.chapter - st.chapter;
      let op = 0;
      const hasFilm = planes.some((q) => q.chapter === p.chapter && q.hero && q.video);
      if (d === 0) op = p.hero ? 1 - e : clamp(1 - e * 1.7);
      else if (d === 1) op = p.hero ? e : clamp(e * 1.7 - 0.7);
      if (hasFilm && !p.hero) op = 0;
      const vis = op > 0.003;
      p.mesh.visible = vis;
      if (!vis) return;
      // current chapter keeps its place; next chapter glides in from slightly further back
      const rel = D - p.dz;
      p.mesh.position.z = d === 0 ? -st.chapter * L - D + p.dz - e * 3 : camZ - rel - 5 * (1 - e);
      p.mat.uniforms.uOpacity.value = p.ready ? op : op * 0.9;
      p.mat.uniforms.uTime.value = t;
      if (p.hero) {
        const local = d === 0 ? clamp(st.text) : 0;
        if (p.video && p.video.duration) {
          const want = (d === 0 ? clamp(st.text * 0.92 + e * 0.08) : 0) * (p.video.duration - 0.05);
          p.vt += (want - p.vt) * (1 - Math.exp(-dt * 10));
          if (!p.video.seeking && Math.abs(p.video.currentTime - p.vt) > 0.02) p.video.currentTime = p.vt;
        }
        p.mat.uniforms.uZoom.value = 1 + 0.06 * local;
        p.mat.uniforms.uShift.value.set((local - 0.5) * 0.012 + px * 0.004, py * 0.003);
      } else if (p.base) {
        p.mesh.position.x = p.base.x + Math.sin(t * 0.4 + p.seed) * 0.12;
        p.mesh.position.y = p.base.y + Math.cos(t * 0.33 + p.seed) * 0.12;
        p.mesh.rotation.x = Math.sin(t * 0.25 + p.seed) * 0.015;
      }
    });

    // globe in chapter 1
    const gv = st.chapter === 1 ? 1 - e : st.chapter === 0 ? e : 0;
    globe.group.visible = gv > 0.01;
    if (globe.group.visible) {
      const gz = camZ - 9;
      const hh = halfH(9), hw = hh * cam.aspect;
      const portrait = cam.aspect < 0.9;
      const sc = (portrait ? 0.13 : 0.2) * gv;
      globe.group.scale.setScalar(Math.max(0.001, sc));
      globe.group.position.set(portrait ? 0 : hw * 0.55, portrait ? hh * 0.52 : hh * 0.02, gz);
      globe.update(t, stage.pxScale, st.chapter === 1 ? clamp(st.text) : st.chapter > 1 ? 1 : 0);
    }
  }

  return { scene, update, ensureChapters, firstReady: () => cache.get("skyline@" + pickWidth(true)) };
}
