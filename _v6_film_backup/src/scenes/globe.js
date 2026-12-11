import * as THREE from "three";
import { feature } from "topojson-client";
import land from "world-atlas/land-110m.json";
import { isMobile, lerp, clamp, smooth } from "../stage.js";

const R = 10;
const ll = (lat, lon, r = R) => {
  const φ = (lat * Math.PI) / 180, λ = (lon * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(φ) * Math.sin(λ), r * Math.sin(φ), r * Math.cos(φ) * Math.cos(λ));
};

const PORTS = [
  [12.91, 74.81], // New Mangalore
  [18.95, 72.95], // JNPT
  [13.08, 80.29], // Chennai
  [15.41, 73.8],  // Mormugao
  [22.74, 69.72], // Mundra
  [22.57, 88.3],  // Kolkata
];
const DESTS = [
  [25.2, 55.3], [1.3, 103.8], [51.9, 4.5], [40.7, -74], [31.2, 121.5], [-33.9, 151.2],
  [33.7, -118.2], [-33.9, 18.4], [35.6, 139.7], [51.5, -0.1], [-23.5, -46.6], [30, 31.2],
];

// Dotted world globe with glowing trade routes leaving Indian ports.
export function createGlobeGroup() {
  const root = new THREE.Group();
  const globe = new THREE.Group();
  root.add(globe);

  // ---- land mask -> dots ----
  const W = 1440, H = 720;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const c = cv.getContext("2d");
  c.fillStyle = "#fff";
  const feats = land.type === "Topology" ? feature(land, land.objects.land) : land;
  const geoms = feats.features ? feats.features.map((f) => f.geometry) : [feats.geometry || feats];
  for (const g of geoms) {
    const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
    for (const poly of polys) {
      c.beginPath();
      for (const ring of poly)
        ring.forEach(([lon, lat], i) => {
          const x = ((lon + 180) / 360) * W, y = ((90 - lat) / 180) * H;
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        });
      c.fill("evenodd");
    }
  }
  const data = c.getImageData(0, 0, W, H).data;
  const stepLat = isMobile ? 1.9 : 1.0;
  const pos = [], seed = [];
  for (let lat = 84; lat > -58; lat -= stepLat) {
    const stepLon = stepLat / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180; lon < 180; lon += stepLon) {
      const x = Math.floor(((lon + 180) / 360) * W), y = Math.floor(((90 - lat) / 180) * H);
      if (data[(y * W + x) * 4 + 3] > 128) {
        const v = ll(lat, lon, R * 1.001);
        pos.push(v.x, v.y, v.z);
        seed.push(Math.random());
      }
    }
  }
  const dotGeo = new THREE.BufferGeometry();
  dotGeo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  dotGeo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  const dots = new THREE.Points(
    dotGeo,
    new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, uSize: { value: isMobile ? 0.12 : 0.1 } },
      vertexShader: `
        attribute float aSeed; uniform float uTime, uScale, uSize; varying float vL;
        void main(){
          vec4 mv = modelViewMatrix*vec4(position,1.);
          gl_Position = projectionMatrix*mv;
          gl_PointSize = clamp(uSize*uScale/-mv.z, 1., 6.);
          float wave = .5+.5*sin(uTime*.9 + position.x*.35 + position.y*.2 + aSeed*2.);
          vL = .65 + .35*wave;
        }`,
      fragmentShader: `
        varying float vL;
        void main(){ float d=length(gl_PointCoord-.5)*2.; float a=smoothstep(1.,.35,d); gl_FragColor=vec4(vec3(1.,.8,.45)*vL*1.15, a); }`,
    })
  );
  globe.add(dots);

  // occluder sphere + subtle grid
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(R * 0.995, 96, 64),
    new THREE.ShaderMaterial({
      vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vP = position; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `
        varying vec3 vN; varying vec3 vV; varying vec3 vP;
        void main(){
          vec3 n = normalize(vN);
          float ndv = max(dot(n, vV), 0.);
          float rim = pow(1. - ndv, 2.2);
          // soft key light from upper left, so the ball reads as a lit 3D object
          float lit = clamp(dot(n, normalize(vec3(-.55, .5, .65))) * .5 + .5, 0., 1.);
          vec3 deep = vec3(.015, .035, .095), mid = vec3(.05, .11, .26), glow = vec3(.95, .62, .25);
          vec3 c = mix(deep, mid, lit * lit);
          // faint graticule
          float lat = asin(clamp(vP.y / ${(R * 0.995).toFixed(3)}, -1., 1.));
          float lon = atan(vP.x, vP.z);
          float gl = abs(fract(lat * 5.7296 / 1.5708 * 1.) - .5);
          vec2 g = vec2(abs(fract(lat / .2618 + .5) - .5), abs(fract(lon / .2618 + .5) - .5)) / fwidth(vec2(lat, lon) / .2618);
          float line = 1. - min(min(g.x, g.y), 1.);
          c += vec3(.35, .5, .9) * line * .025;
          c += glow * rim * .55 * (.4 + .6 * lit);
          gl_FragColor = vec4(c, 1.);
        }`,
      extensions: { derivatives: true },
    })
  );
  globe.add(core);
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.13, 48, 32),
    new THREE.ShaderMaterial({
      transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(max(dot(-vN,vV),0.), 2.2); gl_FragColor = vec4(vec3(1.,.66,.28)*f*.55 + vec3(.2,.35,.9)*f*.3, f*.8); }`,
    })
  );
  root.add(atmo);

  // ---- ports + destinations ----
  const portPos = PORTS.map(([a, b]) => ll(a, b, R * 1.004));
  const destPos = DESTS.map(([a, b]) => ll(a, b, R * 1.004));
  function markers(list, size, activeAttr) {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(list.flatMap((v) => [v.x, v.y, v.z]), 3));
    g.setAttribute("aI", new THREE.Float32BufferAttribute(list.map((_, i) => i), 1));
    return new THREE.Points(
      g,
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uScale: { value: 800 }, uSize: { value: size }, uActive: { value: -1 } },
        vertexShader: `
          attribute float aI; uniform float uTime,uScale,uSize,uActive; varying float vA;
          void main(){
            vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
            float pulse = .5+.5*sin(uTime*2.4 + aI*1.7);
            float act = 1. - step(.5, abs(aI-uActive));
            gl_PointSize = clamp(uSize*(1.+.6*pulse+act*1.2)*uScale/-mv.z, 3., 70.);
            vA = .8+.2*pulse;
          }`,
        fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float core=smoothstep(.35,0.,d); float halo=smoothstep(1.,.2,d)*.5; gl_FragColor=vec4(vec3(1.,.82,.45)*(core+halo)*vA, (core+halo)); }`,
      })
    );
  }
  const portPts = markers(portPos, 1.1);
  const destPts = markers(destPos, 0.5);
  globe.add(portPts, destPts);

  // ---- arcs ----
  const arcMats = [];
  const arcs = new THREE.Group();
  let ai = 0;
  PORTS.forEach((_, pi) => {
    for (let k = 0; k < 2; k++) {
      const di = (pi * 2 + k * 5 + 1) % DESTS.length;
      const a = portPos[pi], b = destPos[di];
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dist = a.distanceTo(b);
      mid.normalize().multiplyScalar(R * (1.04 + dist * 0.028));
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const mat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uTime: { value: 0 }, uOff: { value: ai * 0.137 }, uSpeed: { value: 0.16 + (ai % 4) * 0.03 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `
          varying vec2 vUv; uniform float uTime,uOff,uSpeed;
          void main(){
            float head = fract(uTime*uSpeed + uOff);
            float behind = fract(head - vUv.x);
            float pulse = exp(-behind*9.) * step(vUv.x, head + .0001);
            float base = .34;
            float a = base + pulse*1.7;
            gl_FragColor = vec4(vec3(1.,.74,.3)*a, a);
          }`,
      });
      arcMats.push(mat);
      arcs.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 48, isMobile ? 0.075 : 0.06, 4, false), mat));
      ai++;
    }
  });
  globe.add(arcs);

  const tmpKeys = [[-25, 22], [74, 18], [60, 25], [105, 12], [80, 20]];
  function update(t, pxScale, p = 0.5) {
    const f = clamp(p) * (tmpKeys.length - 1);
    const i = Math.min(tmpKeys.length - 2, Math.floor(f));
    const k = smooth(0, 1, f - i);
    const lon = lerp(tmpKeys[i][0], tmpKeys[i + 1][0], k), lat = lerp(tmpKeys[i][1], tmpKeys[i + 1][1], k);
    globe.rotation.y = -(lon * Math.PI) / 180 + t * 0.03;
    globe.rotation.x = ((lat * Math.PI) / 180) * 0.9;
    dots.material.uniforms.uTime.value = t;
    dots.material.uniforms.uScale.value = pxScale;
    [portPts, destPts].forEach((m) => { m.material.uniforms.uTime.value = t; m.material.uniforms.uScale.value = pxScale; });
    portPts.material.uniforms.uActive.value = Math.floor(clamp(p) * 5.99);
    arcMats.forEach((m) => (m.uniforms.uTime.value = t));
  }
  root.scale.setScalar(0.1);
  return { group: root, update, radius: R };
}
