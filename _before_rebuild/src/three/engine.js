// Shared WebGL engine: renderer, environment lighting, bloom, gold dust, blueprint ground.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

export const isPhone = matchMedia("(max-width: 760px)").matches;
export const lowPower = isPhone || (navigator.hardwareConcurrency || 8) <= 4;

export function createEngine(canvas, { bloom = 0.85, fog = 0.012, ground = true, dust = 2600, spread = 420 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: "high-performance", alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const bg = new THREE.Color(0x050913);
  scene.background = bg;
  scene.fog = new THREE.FogExp2(0x070c1c, fog);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(isPhone ? 58 : 42, 1, 0.1, 900);

  // warm key + cool rim
  const key = new THREE.DirectionalLight(0xffd59a, 2.2); key.position.set(-30, 40, 20); scene.add(key);
  const rim = new THREE.DirectionalLight(0x6f8cff, 1.1); rim.position.set(40, 20, -40); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0x2a3a6a, 0x0a0805, 0.6));

  // blueprint ground: fine gold grid that fades into the dark
  if (ground) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(2400, 2400), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: "varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }",
      fragmentShader: `varying vec3 w;
        float grid(vec2 p,float s){ vec2 g=abs(fract(p/s-.5)-.5)/fwidth(p/s); return 1.-min(min(g.x,g.y),1.); }
        void main(){ float d=length(cameraPosition.xz-w.xz);
          float a=grid(w.xz,4.)*.18+grid(w.xz,20.)*.42;
          a*=1.-smoothstep(30.,170.,d);
          gl_FragColor=vec4(vec3(.91,.71,.3),a*.55); }`,
    }));
    g.rotation.x = -Math.PI / 2; g.position.y = -0.02; g.renderOrder = -1; scene.add(g);
  }

  // drifting gold dust (screen-size aware, twinkling)
  let dustPts;
  if (dust) {
    const n = lowPower ? Math.floor(dust * 0.5) : dust;
    const pos = new Float32Array(n * 3), seed = new Float32Array(n);
    for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - 0.5) * spread; pos[i * 3 + 1] = Math.random() * 60; pos[i * 3 + 2] = (Math.random() - 0.5) * spread; seed[i] = Math.random(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("seed", new THREE.BufferAttribute(seed, 1));
    dustPts = new THREE.Points(geo, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() } },
      vertexShader: `attribute float seed; uniform float uTime; uniform float uPx; varying float vA;
        void main(){ vec3 p=position; p.y+=sin(uTime*.3+seed*40.)*1.2; p.x+=sin(uTime*.2+seed*20.)*1.5;
          vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
          gl_PointSize=min((2.+seed*3.5)*uPx*(40./-mv.z), 7.*uPx);
          vA=(.35+.65*sin(uTime*1.5+seed*60.))*(1.-smoothstep(60.,160.,-mv.z))*smoothstep(4.,14.,-mv.z); }`,
      fragmentShader: "varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,0.,d); gl_FragColor=vec4(1.,.82,.48,a*vA); }",
    }));
    scene.add(dustPts);
  }

  let composer = null, bloomPass = null;
  if (bloom) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), bloom, 0.5, 0.84);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false);
    if (composer) { composer.setSize(w, h); composer.setPixelRatio(Math.min(renderer.getPixelRatio(), lowPower ? 1 : 1.5)); }
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  addEventListener("resize", resize);

  return {
    THREE, renderer, scene, camera, bg,
    render(t) {
      if (dustPts) dustPts.material.uniforms.uTime.value = t;
      composer ? composer.render() : renderer.render(scene, camera);
    },
    resize,
  };
}
