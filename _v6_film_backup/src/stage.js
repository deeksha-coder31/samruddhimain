import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const isMobile =
  matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700;
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// One fixed WebGL canvas for the whole site. Only the active scene is rendered.
// Resolution adapts to the device: crisp on 4K / retina, lighter on phones,
// and it automatically steps down if a device ever struggles.
export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    const r = (this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !isMobile,
      alpha: false,
      stencil: false,
      powerPreference: "high-performance",
    }));
    r.setClearColor(0x050a1c, 1);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;

    this.maxDpr = isMobile ? 1.75 : 2;
    this.minDpr = isMobile ? 0.9 : 1;
    this.dpr = Math.min(devicePixelRatio || 1, isMobile ? 1.5 : 2);

    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 900);
    const pm = new THREE.PMREMGenerator(r);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();

    this.scenes = {};
    this.active = null;
    this.pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    this.veil = 0;
    this.time = 0;
    this._ema = 16;
    this._since = 0;
    this._adaptCool = 0;
    this.pxScale = 800;
    this.resize();
    addEventListener("resize", () => this.resize());
    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      this.pointer.x = (e.clientX / innerWidth) * 2 - 1;
      this.pointer.y = -((e.clientY / innerHeight) * 2 - 1);
    });
  }

  resize() {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    // ignore the tiny height jitter caused by mobile address bars
    if (this.w === w && this.h && Math.abs(this.h - h) < 140) return;
    this.w = w;
    this.h = h;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.portrait = w / h < 0.9;
    this._updatePx();
  }

  _updatePx() {
    this.pxScale = (this.h * this.dpr) / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
  }

  setDpr(d) {
    this.dpr = Math.max(this.minDpr, Math.min(this.maxDpr, d));
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.w, this.h, false);
    this._updatePx();
  }

  setWorld(mod) {
    mod.scene.environment = this.env;
    this.world = mod;
  }

  async compileAll() {
    try { await this.renderer.compileAsync(this.world.scene, this.camera); }
    catch (e) { this.renderer.compile(this.world.scene, this.camera); }
  }

  render(dt, st) {
    this.time += dt;
    const p = this.pointer;
    p.sx += (p.x - p.sx) * Math.min(1, dt * 3);
    p.sy += (p.y - p.sy) * Math.min(1, dt * 3);
    if (!this.world) return;
    this.world.update(this.time, dt, st);
    this._updatePx();
    this.renderer.render(this.world.scene, this.camera);

    // adaptive resolution
    this._ema += (dt * 1000 - this._ema) * 0.06;
    this._since += dt;
    this._adaptCool -= dt;
    if (this._since > 1.2 && this._adaptCool <= 0 && this.time > 3) {
      if (this._ema > 26 && this.dpr > this.minDpr) {
        this.setDpr(this.dpr * 0.85);
        this._adaptCool = 1.5;
      } else if (this._ema < 11 && this.dpr < Math.min(devicePixelRatio || 1, this.maxDpr)) {
        this.setDpr(this.dpr * 1.1);
        this._adaptCool = 3;
      }
      this._since = 0;
    }
  }
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// shared GLSL helpers
export const glslNoise = /* glsl */ `
float h11(float n){ return fract(sin(n)*43758.5453123); }
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
`;
