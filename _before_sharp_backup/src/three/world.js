// Home page: one continuous 3D world. The camera flies station to station as you scroll.
import * as THREE from "three";
import { createEngine, isPhone } from "./engine.js";
import { emblem, pillars, township, globe, ocean, metals, rewards, util } from "./stations.js";

const { clamp01, ease } = util;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export function createWorld(canvas) {
  const E = createEngine(canvas, { bloom: 0.7, fog: 0.011 });
  const { scene, camera } = E;

  const st = {
    emblem: emblem(), pillars: pillars(), township: township({ size: isPhone ? 11 : 15 }),
    globe: globe(), ocean: ocean(), metals: metals(), rewards: rewards(),
  };
  st.emblem.group.position.set(0, 0, 0);
  st.pillars.group.position.set(0, 0, -70);
  st.township.group.position.set(60, 0, -135);
  st.globe.group.position.set(150, 10, -150);
  st.ocean.group.position.set(300, 0, -60);
  st.metals.group.position.set(300, 0, -300);
  st.rewards.group.position.set(200, 0, -385);
  Object.values(st).forEach(s => scene.add(s.group));

  // local glow lights
  [[0, 8, 6, 0xffc46a, 60], [60, 12, -120, 0xffb35a, 90], [150, 14, -135, 0xffd27a, 70], [300, 9, -292, 0xffd59a, 60]].forEach(([x, y, z, c, d]) => {
    const l = new THREE.PointLight(c, 90, d, 1.8); l.position.set(x, y, z); scene.add(l);
  });

  // camera keyframes, one per page section: [position, target, horizontal view offset, background tint]
  const K = [
    { p: V(0, 17, 38), t: V(0, 13.5, 0), ox: 0, bg: 0x050913 },                 // 0 hero
    { p: V(6, 6, -45), t: V(0, 6, -70), ox: 0.17, bg: 0x060a17 },               // 1 pillars
    { p: V(94, 30, -98), t: V(58, 0, -138), ox: 0.17, bg: 0x070a16 },           // 2 infrastructure
    { p: V(141, 13, -123), t: V(150, 10, -150), ox: 0.19, bg: 0x050a1a },       // 3 trade
    { p: V(296, 5, -36), t: V(302, 3.5, -110), ox: 0.14, bg: 0x0e0b17 },        // 4 fisheries
    { p: V(305, 8.5, -279), t: V(299, 2.2, -300), ox: 0.18, bg: 0x0a0908 },     // 5 metals
    { p: V(200, 7.5, -361), t: V(200, 6, -385), ox: 0.17, bg: 0x07081a },       // 6 rewards
    { p: V(60, 20, -66), t: V(60, 13, -150), ox: 0, bg: 0x050913 },           // 7 contact (aerial over everything)
  ];
  if (isPhone) { K.forEach(k => { k.ox = 0; k.p.lerp(k.t, -0.25); }); K[0].t.y = 16; }
  const pc = new THREE.CatmullRomCurve3(K.map(k => k.p), false, "centripetal");
  const tc = new THREE.CatmullRomCurve3(K.map(k => k.t), false, "centripetal");
  const bgs = K.map(k => new THREE.Color(k.bg));
  const n = K.length - 1;

  const look = new THREE.Vector3(), pos = new THREE.Vector3(), tmp = new THREE.Vector3();
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener("pointermove", e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; }, { passive: true });

  let smooth = 0, ox = 0, intro = 0;
  const locals = new Array(K.length).fill(0);

  // c = continuous camera stop index (e.g. 2.4 = flying from station 2 to 3)
  let lastT = 0;
  function frame(t, c, sectionLocals) {
    const dt = Math.min(0.1, Math.max(0.001, t - lastT)); lastT = t;
    smooth += (c - smooth) * (1 - Math.exp(-dt * 5));
    if (Math.abs(c - smooth) < 0.0005) smooth = c;
    const u = clamp01(smooth / n);
    pc.getPoint(u, pos); tc.getPoint(u, look);
    // gentle orbit while holding on a station
    const i = Math.round(smooth), hold = 1 - Math.min(1, Math.abs(smooth - i) * 2.2);
    const orbit = (sectionLocals[i] || 0) - 0.3;
    tmp.copy(pos).sub(look); tmp.applyAxisAngle(THREE.Object3D.DEFAULT_UP, orbit * 0.35 * hold); pos.copy(look).add(tmp);
    const km = 1 - Math.exp(-dt * 3); mouse.sx += (mouse.x - mouse.sx) * km; mouse.sy += (mouse.y - mouse.sy) * km;
    pos.x += mouse.sx * 1.6; pos.y -= mouse.sy * 1.0;
    pos.y += Math.sin(t * 0.5) * 0.15;
    camera.position.copy(pos); camera.lookAt(look);
    // horizontal composition (objects sit right of the text column)
    const a = Math.floor(smooth), b = Math.min(n, a + 1), f = smooth - a;
    const target = THREE.MathUtils.lerp(K[a].ox, K[b].ox, f);
    ox += (target - ox) * (1 - Math.exp(-dt * 4));
    const w = innerWidth, h = innerHeight;
    camera.setViewOffset(w, h, -w * ox, 0, w, h);
    E.bg.copy(bgs[a]).lerp(bgs[b], f); scene.fog.color.copy(E.bg).multiplyScalar(1.3);

    intro = Math.min(1, intro + dt * 0.4);
    st.emblem.update(t, sectionLocals[0] || 0, intro);
    st.pillars.update(t, near(1, sectionLocals));
    st.township.update(t, near(2, sectionLocals));
    st.globe.update(t, near(3, sectionLocals));
    st.ocean.update(t);
    st.metals.update(t, near(4.6, sectionLocals, 5));
    st.rewards.update(t, near(5.6, sectionLocals, 6));
    E.render(t);
  }
  // progress used to "build" a station: starts as the camera approaches
  function near(i, L, idx = Math.round(i)) {
    const d = smooth - (idx - 0.75);
    return clamp01(d / 1.25);
  }
  void ease; void locals;
  return { frame, engine: E };
}
