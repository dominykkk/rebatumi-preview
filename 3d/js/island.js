// reBatumi preview-3d — stylised, illustrative 3D maquette of Ambassadori Island,
// traced from the developer's public master-plan render. NOT an exact project model.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const COL = {
  land: 0xEDE5D5, rock: 0x8F8472, park: 0x5F8B4E, park2: 0x7FA463, road: 0xD8D1C3,
  villa: 0xF8F6F1, pool: 0x58D0DE, dome: 0xFBFAF6, glass: 0x8DB3BD, cognac: 0x8A5A35,
  yacht: 0xFFFFFF, city: 0xC9C8C2, hill: 0x56705A,
};
const clamp01 = t => Math.min(1, Math.max(0, t));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeInOut = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = t => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const D = Math.PI / 180;

// Stages (progress 0..1). Facts from islandambassadori.com (Dec 2026) via reBatumi island page.
export const STAGES = [
  { at: 0.00, end: 0.30, key: 's1' }, // land formation — 48 ha accepted
  { at: 0.30, end: 0.46, key: 's2' }, // 199 piles × 65 m, 4-storey parking 300+ cars
  { at: 0.46, end: 0.72, key: 's3' }, // master plan: 49 % green, villas, yacht club, events centre
  { at: 0.72, end: 1.00, key: 's4' }, // Ambassadori First — 58 floors, planned 2029
];
export const FLOORS = 58;

// ---------- 2D shape helpers (shape coords: x = right, y = towards the sea) ----------
function band(cx, cy, r, t, a0, a1, n = 56) {
  const P = [], ro = r + t / 2, ri = r - t / 2, h = t / 2;
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; P.push([cx + ro * Math.cos(a), cy + ro * Math.sin(a)]); }
  const e = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
  for (let i = 1; i < 12; i++) { const f = a1 + Math.PI * i / 12; P.push([e[0] + h * Math.cos(f), e[1] + h * Math.sin(f)]); }
  for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n; P.push([cx + ri * Math.cos(a), cy + ri * Math.sin(a)]); }
  const s = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
  for (let i = 1; i < 12; i++) { const f = a0 + Math.PI + Math.PI * i / 12; P.push([s[0] + h * Math.cos(f), s[1] + h * Math.sin(f)]); }
  return P;
}
function circle(cx, cy, r, n = 48) { const P = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return P; }
function rrect(x0, y0, x1, y1, r, n = 6) {
  const P = [], c = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, s] of c) for (let i = 0; i <= n; i++) { const a = (s + 90 * i / n) * D; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  return P;
}
function stroke(p0, p1, w, n = 10) {
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, h = w / 2, a = Math.atan2(ny, nx), P = [];
  P.push([p0[0] + nx * h, p0[1] + ny * h], [p1[0] + nx * h, p1[1] + ny * h]);
  for (let i = 1; i < n; i++) { const f = a - Math.PI * i / n; P.push([p1[0] + h * Math.cos(f), p1[1] + h * Math.sin(f)]); }
  P.push([p1[0] - nx * h, p1[1] - ny * h], [p0[0] - nx * h, p0[1] - ny * h]);
  for (let i = 1; i < n; i++) { const f = a + Math.PI - Math.PI * i / n; P.push([p0[0] + h * Math.cos(f), p0[1] + h * Math.sin(f)]); }
  return P;
}
const toShape = P => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
const W = (x, y, h = 0) => new THREE.Vector3(x, h, -y); // shape → world

// ---------- master-plan layout (traced from the public plan render, scale ≈ 1 unit : 10 m) ----------
const CRES = {
  innerL: [-23, 31.8, 21.5, 9, 129 * D, 290 * D],
  innerR: [23, 31.8, 21.5, 9, -110 * D, 51 * D],
  outerL: [-30, 25, 35, 9, 140 * D, 255 * D],
  outerR: [30, 25, 35, 9, -75 * D, 40 * D],
};
const DOME = [0, 57.3];
const BW = { L: [[-84, 54], [-36, 59.3]], R: [[84, 54], [36, 59.3]] };
const TOWER = [16, 3.5];
export const SHORE = -16;

function landPieces() {
  return [
    { id: 'base', P: rrect(-48, -2, 48, 9, 4), win: [0.00, 0.10], top: 0.60 },
    { id: 'cause', P: rrect(-3.5, SHORE - 1, 3.5, 0, 1.5), win: [0.00, 0.08], top: 0.58 },
    { id: 'spine', P: rrect(-8, 0, 8, 52, 2), win: [0.03, 0.14], top: 0.62 },
    { id: 'innerL', P: band(...CRES.innerL), win: [0.07, 0.19], top: 0.64 },
    { id: 'innerR', P: band(...CRES.innerR), win: [0.08, 0.20], top: 0.64 },
    { id: 'outerL', P: band(...CRES.outerL), win: [0.12, 0.24], top: 0.66 },
    { id: 'outerR', P: band(...CRES.outerR), win: [0.13, 0.25], top: 0.66 },
    { id: 'domeP', P: circle(DOME[0], DOME[1], 12.5), win: [0.15, 0.26], top: 0.68 },
    { id: 'bwL', P: stroke(BW.L[0], BW.L[1], 2.6), win: [0.18, 0.28], top: 0.56 },
    { id: 'bwR', P: stroke(BW.R[0], BW.R[1], 2.6), win: [0.18, 0.28], top: 0.56 },
    { id: 'platL', P: circle(BW.L[1][0], BW.L[1][1], 6.5), win: [0.20, 0.30], top: 0.70 },
    { id: 'platR', P: circle(BW.R[1][0], BW.R[1][1], 6.5), win: [0.20, 0.30], top: 0.70 },
  ];
}

// mulberry32 — deterministic "random" so the maquette is identical on every load
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- shallow-water mask (canvas) ----------
function maskTexture(pieces) {
  const w = 512, h = 350, X = x => (x + 110) / 220 * w, Y = y => h - (y + 30) / 150 * h;
  const a = document.createElement('canvas'); a.width = w; a.height = h; const c = a.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff';
  for (const p of pieces) { c.beginPath(); p.P.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.fill(); }
  c.fillRect(0, Y(SHORE), w, h);
  const b = document.createElement('canvas'); b.width = w; b.height = h; const d = b.getContext('2d');
  d.fillStyle = '#000'; d.fillRect(0, 0, w, h); d.globalAlpha = 0.055;
  for (let r = 1; r <= 16; r += 1.5) for (let k = 0; k < 12; k++) { const f = k / 12 * Math.PI * 2; d.drawImage(a, Math.cos(f) * r, Math.sin(f) * r); }
  d.globalAlpha = 1; d.globalCompositeOperation = 'lighter'; d.globalAlpha = 0.35; d.drawImage(a, 0, 0);
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; return t;
}

function floorTexture() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 32); g.addColorStop(0, '#7fa6b1'); g.addColorStop(1, '#cfe2e6');
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); x.fillStyle = '#f1ece2'; x.fillRect(0, 27, 32, 5);
  x.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 32; i += 8) x.fillRect(i, 0, 1, 27);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- scene ----------
export function createIsland(canvas, opts = {}) {
  const mobile = opts.mobile, reduced = opts.reduced;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  const maxDPR = mobile ? 1.5 : 2;
  renderer.setPixelRatio(Math.min(devicePixelRatio, maxDPR));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !mobile; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const FOG = new THREE.Color(0xE6DED2);
  scene.fog = new THREE.Fog(FOG, 150, 640);
  const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 2000);
  const root = new THREE.Group(); scene.add(root);
  const disposables = [];
  const track = o => (disposables.push(o), o);

  // lights — late-afternoon sun from the sea
  const sunDir = new THREE.Vector3(-0.75, 0.38, -0.55).normalize();
  scene.add(new THREE.HemisphereLight(0xD7E8F0, 0x8A7A60, 1.05));
  const sun = new THREE.DirectionalLight(0xFFE2BC, 2.4);
  sun.position.copy(sunDir).multiplyScalar(160); sun.target.position.set(0, 0, -28);
  sun.castShadow = !mobile; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -95, right: 95, top: 95, bottom: -95, near: 20, far: 420 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // sky dome
  const sky = new THREE.Mesh(track(new THREE.SphereGeometry(900, 32, 16)), track(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: { value: new THREE.Color(0x7FAFC8) }, uHor: { value: new THREE.Color(0xF1DDC4) }, uSunC: { value: new THREE.Color(0xFFD7A0) }, uSun: { value: sunDir } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 uTop,uHor,uSunC,uSun; varying vec3 vD;
      void main(){ float y = vD.y; vec3 c = mix(uHor, uTop, smoothstep(-0.02, 0.5, y));
        float s = max(dot(normalize(vD), uSun), 0.); c += uSunC*(pow(s, 18.)*0.45 + pow(s, 900.)*3.0);
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));
  scene.add(sky);
  { const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(); es.add(new THREE.Mesh(sky.geometry, sky.material));
    const rt = pm.fromScene(es, 0.02, 1, 2000); scene.environment = rt.texture; disposables.push(rt, pm); }

  // land
  const pieces = landPieces();
  const landTop = track(new THREE.MeshStandardMaterial({ color: COL.land, roughness: .92 }));
  const landSide = track(new THREE.MeshStandardMaterial({ color: COL.rock, roughness: 1 }));
  const land = {};
  for (const p of pieces) {
    const g = track(new THREE.ExtrudeGeometry(toShape(p.P), { depth: 2.2, bevelEnabled: true, bevelThickness: .25, bevelSize: .35, bevelSegments: 2, curveSegments: 4 }));
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, [landTop, landSide]); m.castShadow = m.receiveShadow = !mobile;
    m.userData = { win: p.win, top: p.top - 2.45 }; m.position.y = -4; root.add(m); land[p.id] = m;
  }

  // sea
  const mask = track(maskTexture(pieces));
  const seaMat = track(new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 }, uMask: { value: mask }, uSun: { value: sunDir },
      uDeep: { value: new THREE.Color(0x0B4560) }, uMid: { value: new THREE.Color(0x12788C) }, uShallow: { value: new THREE.Color(0x52CFC3) },
      uSky: { value: new THREE.Color(0xCFE0E2) }, uFog: { value: FOG }, uFogN: { value: 150 }, uFogF: { value: 640 }, uBuilt: { value: 0 },
    },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform float uTime,uFogN,uFogF,uBuilt; uniform sampler2D uMask; uniform vec3 uSun,uDeep,uMid,uShallow,uSky,uFog; varying vec3 vW;
      float h(vec2 p){ return sin(p.x*.31+uTime*.8)*.5 + sin(p.y*.37-uTime*.65)*.5 + sin((p.x+p.y)*.83+uTime*1.5)*.22 + sin((p.x-p.y)*1.9-uTime*2.2)*.1; }
      void main(){
        vec2 sp = vec2(vW.x, -vW.z); vec2 uv = vec2((sp.x+110.)/220., (sp.y+30.)/150.);
        float m = 0.; if(uv.x>0. && uv.x<1. && uv.y>0. && uv.y<1.) m = texture2D(uMask, uv).r;
        m *= mix(0.25, 1., uBuilt); if (sp.y < ${SHORE.toFixed(1)}) m = max(m, .9);
        vec2 q = vW.xz; float e = .2; float amp = .5/(1.+.018*length(cameraPosition - vW));
        vec3 n = normalize(vec3(-(h(q+vec2(e,0.))-h(q-vec2(e,0.)))*amp, 1., -(h(q+vec2(0.,e))-h(q-vec2(0.,e)))*amp));
        vec3 V = normalize(cameraPosition - vW);
        float fr = pow(1. - max(dot(n,V),0.), 4.);
        vec3 c = mix(uDeep, uMid, smoothstep(0., .4, m)); c = mix(c, uShallow, smoothstep(.35, .98, m));
        c = mix(c, uSky, fr*.6);
        float sp1 = pow(max(dot(reflect(-uSun,n),V),0.), 240.);
        c += vec3(1.,.9,.75)*sp1*1.4;
        float foam = smoothstep(.9,.95,m)*(1.-smoothstep(.97,1.,m))*(.55+.45*sin(uTime*1.7+sp.x*.9+sp.y*.6));
        c = mix(c, vec3(.97,.98,.96), foam*.35);
        float d = length(cameraPosition - vW); c = mix(c, uFog, smoothstep(uFogN, uFogF, d));
        gl_FragColor = vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  const sea = new THREE.Mesh(track(new THREE.PlaneGeometry(2400, 2400)), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.y = 0; scene.add(sea);

  // mainland (Batumi shore) + city massing + hills — background only, generic
  const main = new THREE.Mesh(track(new THREE.BoxGeometry(1200, 3, 400)), track(new THREE.MeshStandardMaterial({ color: 0xA3A892, roughness: 1 })));
  main.position.set(0, -1, -SHORE + 200 + 2); main.receiveShadow = !mobile; scene.add(main);
  const beach = new THREE.Mesh(track(new THREE.BoxGeometry(1200, 3, 4)), track(new THREE.MeshStandardMaterial({ color: 0xE7DCC3, roughness: 1 })));
  beach.position.set(0, -1.15, -SHORE + 1.6); scene.add(beach);
  const R = rng(7); const o0 = new THREE.Object3D();
  {
    const n = mobile ? 90 : 170, g = track(new THREE.BoxGeometry(1, 1, 1)); g.translate(0, .5, 0);
    const city = new THREE.InstancedMesh(g, track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .8 })), n);
    const o = new THREE.Object3D(), cc = new THREE.Color();
    for (let i = 0; i < n; i++) {
      let x = (R() - .5) * 380; if (Math.abs(x) < 9) x += 18 * Math.sign(x || 1);
      const z = -SHORE + 16 + R() * 120, near = z < -SHORE + 34, tall = !near && R() < .1, hgt = tall ? 7 + R() * 7 : near ? 1 + R() * 2 : 1.2 + R() * 4;
      o.position.set(x, .5, z); o.scale.set(1.6 + R() * 2.2, hgt, 1.6 + R() * 2.2); o.rotation.y = (R() - .5) * .3; o.updateMatrix();
      city.setMatrixAt(i, o.matrix); city.setColorAt(i, cc.setHSL(.08 + R() * .05, .1 + R() * .1, .82 + R() * .1));
    }
    city.castShadow = !mobile; city.receiveShadow = !mobile; scene.add(city);
    const hg = track(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)); const hm = track(new THREE.MeshStandardMaterial({ color: 0x6F8C74, roughness: 1 }));
    for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(hg, hm); const s = 60 + R() * 70; m.scale.set(s, 16 + R() * 26, s * .7); m.position.set((i - 8.5) * 58 + (R() - .5) * 30, -2, -SHORE + 250 + R() * 110); scene.add(m); }
    const bt = new THREE.InstancedMesh(track(new THREE.IcosahedronGeometry(.9, 0)), track(new THREE.MeshStandardMaterial({ color: 0x5E8250, roughness: 1, flatShading: true })), 120);
    for (let i = 0; i < 120; i++) { const x = -240 + i * 4 + (R() - .5); if (Math.abs(x) < 6) { o0.scale.setScalar(.0001); } else o0.scale.setScalar(.8 + R() * .5); o0.position.set(x, 1.2, -SHORE + 5 + R() * 2); o0.updateMatrix(); bt.setMatrixAt(i, o0.matrix); } scene.add(bt);
  }

  // ---------- island detail ----------
  const top = id => land[id].userData.top + 2.45; // final top height of piece
  const o = new THREE.Object3D();
  const parkMat = track(new THREE.MeshStandardMaterial({ color: COL.park, roughness: 1 }));
  const roadMat = track(new THREE.MeshStandardMaterial({ color: COL.road, roughness: .95 }));
  const overlay = [];
  function flat(P, mat, id, lift = .03) {
    const g = track(new THREE.ShapeGeometry(toShape(P))); g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, mat); m.receiveShadow = !mobile; m.position.y = top(id) + lift; m.userData.id = id; root.add(m); overlay.push(m); return m;
  }
  flat(rrect(-4.6, 6, 4.6, 46, 1.2), parkMat, 'spine');
  flat(rrect(-.9, 6, .9, 46, .4), roadMat, 'spine', .045);
  const lawnMat = track(new THREE.MeshStandardMaterial({ color: 0x86A964, roughness: 1 }));
  for (const k of Object.keys(CRES)) { const [cx, cy, r, t, a0, a1] = CRES[k]; flat(band(cx, cy, r, t * .84, a0, a1), lawnMat, k); flat(band(cx, cy, r, t * .13, a0, a1), roadMat, k, .045); }

  // villas + pools along crescents (instanced)
  const villaSpots = [];
  for (const k of Object.keys(CRES)) {
    const [cx, cy, r, t, a0, a1] = CRES[k];
    for (const off of [-t * .28, t * .28]) {
      const rr = r + off, L = Math.abs(a1 - a0) * rr, n = Math.floor(L / 2.55);
      for (let i = 1; i < n - 1; i++) {
        const a = a0 + (a1 - a0) * (i + .5) / n, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
        if (y < 10 && Math.abs(x) < 48) continue; // keep base clear
        villaSpots.push({ x, y, a, out: Math.sign(off), id: k });
      }
    }
  }
  const nV = villaSpots.length;
  const vg = track(new THREE.BoxGeometry(1.55, .72, 1.15)); vg.translate(0, .36, 0);
  const villas = new THREE.InstancedMesh(vg, track(new THREE.MeshStandardMaterial({ color: COL.villa, roughness: .6 })), nV);
  const pg = track(new THREE.BoxGeometry(.75, .06, .5));
  const pools = new THREE.InstancedMesh(pg, track(new THREE.MeshStandardMaterial({ color: COL.pool, roughness: .15, metalness: .1, emissive: 0x0f5d66, emissiveIntensity: .25 })), nV);
  villas.castShadow = villas.receiveShadow = !mobile; root.add(villas, pools);

  // trees
  const trees = [];
  { const Rt = rng(21);
    for (let i = 0; i < (mobile ? 140 : 260); i++) trees.push({ x: (Rt() - .5) * 8.4, y: 7 + Rt() * 38.5, s: .55 + Rt() * .5, id: 'spine' });
    for (const k of Object.keys(CRES)) { const [cx, cy, r, t, a0, a1] = CRES[k];
      for (let i = 0; i < (mobile ? 40 : 70); i++) { const a = a0 + (a1 - a0) * Rt(), rr = r + (Rt() < .5 ? -1 : 1) * t * (.42 + Rt() * .05), x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); if (y < 10 && Math.abs(x) < 48) continue; trees.push({ x, y, s: .4 + Rt() * .35, id: k }); } }
    for (let i = 0; i < 40; i++) { const x = -46 + Rt() * 92; if (Math.abs(x - TOWER[0]) < 7 || Math.abs(x + 16) < 6) continue; trees.push({ x, y: -1 + Rt() * 2, s: .45 + Rt() * .3, id: 'base' }); }
  }
  const tg = track(new THREE.IcosahedronGeometry(1, 0)); tg.translate(0, 1, 0);
  const treeMesh = new THREE.InstancedMesh(tg, track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true })), trees.length);
  { const c = new THREE.Color(), Rc = rng(5); trees.forEach((t, i) => treeMesh.setColorAt(i, c.set(Rc() < .5 ? COL.park : COL.park2).offsetHSL(0, 0, (Rc() - .5) * .08))); }
  treeMesh.castShadow = !mobile; root.add(treeMesh);

  // events centre dome
  const domeMat = track(new THREE.MeshStandardMaterial({ color: COL.dome, roughness: .35, metalness: .05 }));
  const dome = new THREE.Mesh(track(new THREE.SphereGeometry(9.2, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2)), domeMat);
  dome.position.copy(W(DOME[0], DOME[1], top('domeP'))); dome.castShadow = !mobile; root.add(dome);
  const domeRing = new THREE.Mesh(track(new THREE.TorusGeometry(9.3, .18, 8, 64)), track(new THREE.MeshStandardMaterial({ color: COL.cognac, roughness: .4, metalness: .4 })));
  domeRing.rotation.x = Math.PI / 2; domeRing.position.copy(dome.position).add(new THREE.Vector3(0, .25, 0)); root.add(domeRing);
  const plat = id => { const p = BW[id === 'platL' ? 'L' : 'R'][1]; const m = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.9, .9, 32)), domeMat); m.position.copy(W(p[0], p[1], top(id) + .45)); m.castShadow = !mobile; root.add(m); return m; };
  const pavL = plat('platL'), pavR = plat('platR');

  // yachts
  const yachts = [];
  for (let a = -64; a <= 244; a += 7.2) { const r = 14.3, x = DOME[0] + r * Math.cos(a * D), y = DOME[1] + r * Math.sin(a * D); yachts.push({ x, y, rot: a * D, id: 'domeP' }); }
  for (const s of ['L', 'R']) { const [p0, p1] = BW[s]; const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let d = 4; d < L - 8; d += 2.2) { const f = d / L, x = p0[0] + (p1[0] - p0[0]) * f, y = p0[1] + (p1[1] - p0[1]) * f - 2.2; yachts.push({ x, y, rot: -90 * D, id: 'bw' + s }); } }
  for (let y = 18; y < 44; y += 2.3) for (const sx of [-1, 1]) yachts.push({ x: sx * 10.4, y, rot: 0, id: 'spine' });
  const yg = track(new THREE.CapsuleGeometry(.32, 1.4, 2, 6)); yg.rotateZ(Math.PI / 2); yg.scale(1, .45, 1);
  const yachtMesh = new THREE.InstancedMesh(yg, track(new THREE.MeshStandardMaterial({ color: COL.yacht, roughness: .3 })), yachts.length);
  root.add(yachtMesh);

  // moving speedboats with wakes
  const boats = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    const hull = new THREE.Mesh(yg, yachtMesh.material); hull.scale.set(1.2, 1.2, 1.2); g.add(hull);
    const wake = new THREE.Mesh(track(new THREE.PlaneGeometry(9, 1.4)), track(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .35, depthWrite: false })));
    wake.rotation.x = -Math.PI / 2; wake.position.x = -5.2; wake.position.y = -.1; g.add(wake);
    g.position.y = .15; g.visible = false; scene.add(g);
    boats.push({ g, r: [26, 70, 48, 82][i], c: [[-24, 44], [0, 30], [24, 44], [0, 20]][i], s: [.05, .025, -.04, -.02][i], ph: i * 1.7 });
  }

  // construction: 199 piles (Oct–Nov 2026) + 4-storey parking, at the First Tower site (illustrative placement)
  const piles = new THREE.InstancedMesh(track(new THREE.CylinderGeometry(.09, .09, 1, 6).translate(0, .5, 0)), track(new THREE.MeshStandardMaterial({ color: 0xBDB6A8, roughness: .9 })), 199);
  const pileSpots = []; for (let i = 0; i < 199; i++) { const gx = i % 15, gz = Math.floor(i / 15); pileSpots.push([TOWER[0] - 2.8 + gx * .4, TOWER[1] - 2.6 + gz * .4]); }
  root.add(piles);
  const parking = new THREE.Mesh(track(new THREE.BoxGeometry(7.5, 1.4, 4.2).translate(0, .7, 0)), track(new THREE.MeshStandardMaterial({ color: 0xD9D2C4, roughness: .9 })));
  parking.position.copy(W(TOWER[0] + 9, TOWER[1] - .3, top('base'))); parking.castShadow = !mobile; root.add(parking);

  // Ambassadori First — 58 floors (floor-by-floor growth)
  const FH = .35, ftex = track(floorTexture());
  const towerMat = track(new THREE.MeshStandardMaterial({ map: ftex, roughness: .35, metalness: .05, emissive: 0x16323a, emissiveIntensity: .25 }));
  const tower = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 1, 4.4).translate(0, .5, 0)), towerMat);
  tower.position.copy(W(TOWER[0], TOWER[1], top('base'))); tower.castShadow = !mobile; root.add(tower);
  const crown = new THREE.Mesh(track(new THREE.BoxGeometry(4.7, .28, 4.7)), track(new THREE.MeshStandardMaterial({ color: COL.cognac, roughness: .35, metalness: .5 })));
  root.add(crown);
  const crane = new THREE.Group();
  { const cm = track(new THREE.MeshStandardMaterial({ color: 0xE2A23B, roughness: .6 }));
    const mast = new THREE.Mesh(track(new THREE.BoxGeometry(.22, 5, .22).translate(0, 2.5, 0)), cm);
    const jib = new THREE.Mesh(track(new THREE.BoxGeometry(7, .2, .2).translate(2.2, 5, 0)), cm); crane.add(mast, jib); }
  root.add(crane);
  // planned towers on the master plan — ghosted, marked as "planned"
  const ghostMat = track(new THREE.MeshPhysicalMaterial({ color: 0xB7D2D8, roughness: .1, transmission: 0, transparent: true, opacity: 0, depthWrite: false }));
  const ghosts = [[-16, 3.5, 15], [-31, 2.2, 11], [31, 2.2, 12], [-6, -1, 8], [6, -1, 8]].map(([x, y, h]) => {
    const m = new THREE.Mesh(track(new THREE.BoxGeometry(3.6, h, 3.6).translate(0, h / 2, 0)), ghostMat);
    m.position.copy(W(x, y, top('base'))); root.add(m); return m;
  });

  // ---------- detailed kit (Blender: preview-3d/blender/build_assets.py → assets/island-kit.glb) ----------
  // Prototypes modelled after the developer's public renders; placed here on the traced master plan.
  const KIT = { ready: false, parts: {} };
  const kitURL = opts.kitURL || new URL('../assets/island-kit.glb', import.meta.url).href;
  const PODIUM = .72, CROWN = 1.25, FT_W = 5.0;
  // other towers on the developer's master plan (planned) — [x, y, heightScale, rotation]
  const PLAN = { A: [[-16, 3.5, 1, 0], [-40, 3, .85, .2], [38, 3, .8, -.15]], B: [[-6, -1, .62, 0], [6, -1, .62, 0], [31, 2.2, 1, 0], [-24, 0, .75, .3]], T: [[-31, 2.2, .9, .4]] };
  // spots
  const Rk = rng(99);
  const kVilla = [], kTown = [], kPalm = [], kTree = [], kCyp = [], kRock = [], kSail = [];
  for (const k of ['innerL', 'innerR']) { const [cx, cy, r, t, a0, a1] = CRES[k];
    for (const s of [-1, 1]) { const rr = r + s * t * .27, L = Math.abs(a1 - a0) * rr, n = Math.floor(L / 2.25);
      for (let i = 1; i < n - 1; i++) { const a = a0 + (a1 - a0) * (i + .5) / n, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); if (y < 10 && Math.abs(x) < 48) continue; kVilla.push({ x, y, rot: a + (s < 0 ? Math.PI : 0), id: k, j: Rk() }); } } }
  for (const k of ['outerL', 'outerR']) { const [cx, cy, r, t, a0, a1] = CRES[k];
    for (const s of [-1, 1]) { const rr = r + s * t * .25, L = Math.abs(a1 - a0) * rr, n = Math.floor(L / .8);
      for (let i = 2; i < n - 2; i++) { if (i % 9 === 8) continue; const a = a0 + (a1 - a0) * (i + .5) / n, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); if (y < 10 && Math.abs(x) < 48) continue; kTown.push({ x, y, rot: a + (s < 0 ? Math.PI : 0), id: k, j: Rk() }); } } }
  // palms on promenades (crescent rims, spine edges, base), park trees + cypresses on the spine
  for (const k of Object.keys(CRES)) { const [cx, cy, r, t, a0, a1] = CRES[k];
    for (const s of [-1, 1]) { const rr = r + s * t * .46, L = Math.abs(a1 - a0) * rr, n = Math.floor(L / (mobile ? 3.2 : 1.9));
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * (i + .5) / n, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); if (y < 10 && Math.abs(x) < 48) continue; kPalm.push({ x, y, s: .8 + Rk() * .4, rot: Rk() * 6.3, id: k }); } }
    for (let i = 0; i < (mobile ? 20 : 45); i++) { const a = a0 + (a1 - a0) * Rk(), rr = r + (Rk() - .5) * t * .2, x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a); if (y < 10 && Math.abs(x) < 48) continue; (Rk() < .5 ? kCyp : kTree).push({ x, y, s: .5 + Rk() * .3, rot: Rk() * 6.3, id: k }); } }
  for (let y = 4; y < 48; y += mobile ? 2.6 : 1.6) for (const sx of [-1, 1]) kPalm.push({ x: sx * 6.6, y, s: .85 + Rk() * .3, rot: Rk() * 6.3, id: 'spine' });
  for (let i = 0; i < (mobile ? 170 : 380); i++) { const y = 7 + Rk() * 38, hw = 4.3 * (1 - (y - 7) / 46) + .4, x = (Rk() - .5) * 2 * hw; if (Math.abs(x) < .9) continue; (Rk() < .22 ? kCyp : kTree).push({ x, y, s: .7 + Rk() * .5, rot: Rk() * 6.3, id: 'spine' }); }
  for (let x = -46; x <= 46; x += mobile ? 3 : 2) { if (Math.abs(x - TOWER[0]) < 5 || Math.abs(x - TOWER[0] - 9) < 5) continue; kPalm.push({ x, y: 8 + Rk() * .3, s: .9, rot: Rk() * 6.3, id: 'base' }); }
  // revetment rocks along every land edge
  for (const pc of pieces) { if (pc.id === 'cause') continue; const P = pc.P; let acc = 0; const step = mobile ? 1.6 : .95;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      for (let d = (step - acc); d < L; d += step) { const f = d / L; kRock.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, s: .7 + Rk() * .6, rot: Rk() * 6.3, id: pc.id }); acc = 0; }
      acc = (acc + L) % step; } }
  for (let i = 0; i < 7; i++) kSail.push({ x: -70 + Rk() * 140, y: 70 + Rk() * 40, rot: Rk() * 6.3 });

  function instancer(proto, n, matOverride) {
    const out = []; proto.updateMatrixWorld(true); const inv = proto.matrixWorld.clone().invert();
    proto.traverse(m => { if (!m.isMesh) return; const im = new THREE.InstancedMesh(m.geometry, matOverride || m.material, Math.max(1, n));
      im.userData.local = inv.clone().multiply(m.matrixWorld); im.frustumCulled = false; im.castShadow = !mobile && !matOverride; im.receiveShadow = !mobile; im.count = n; root.add(im); out.push(im); });
    const M = new THREE.Matrix4();
    return { meshes: out, n, set(i, mtx) { for (const im of out) { M.multiplyMatrices(mtx, im.userData.local); im.setMatrixAt(i, M); } },
      done() { out.forEach(im => (im.instanceMatrix.needsUpdate = true)); }, show(v) { out.forEach(im => (im.visible = v)); } };
  }
  function tuneMaterials(gl) {
    gl.scene.traverse(m => { if (!m.isMesh) return; const mt = m.material; mt.envMapIntensity = 1;
      if (mt.name === 'glass') { mt.metalness = .55; mt.roughness = .05; mt.envMapIntensity = 1.35; }
      if (mt.name === 'water') { mt.emissive = new THREE.Color(0x0f6d78); mt.emissiveIntensity = .35; mt.roughness = .05; }
      if (mt.name === 'palmleaf' || mt.name === 'leaf' || mt.name === 'leaf2') mt.side = THREE.DoubleSide;
      if (mt.name === 'hull') mt.envMapIntensity = .8; });
  }
  new GLTFLoader().load(kitURL, gl => {
    tuneMaterials(gl); const P = n => gl.scene.getObjectByName(n);
    const pk = KIT.parts;
    pk.villa = instancer(P('villa'), kVilla.length); pk.town = instancer(P('townhouse'), kTown.length);
    pk.palm = instancer(P('palm'), kPalm.length); pk.tree = instancer(P('tree'), kTree.length); pk.cyp = instancer(P('cypress'), kCyp.length);
    pk.rock = instancer(P('rock'), kRock.length); pk.yacht = instancer(P('yacht'), yachts.length); pk.sail = instancer(P('sailboat'), kSail.length);
    pk.floor = instancer(P('first_floor'), FLOORS); pk.podium = instancer(P('first_podium'), 1); pk.crown = instancer(P('first_crown'), 1);
    pk.parking = instancer(P('parking'), 1); pk.dome = instancer(P('dome'), 1); pk.heli = instancer(P('pav_heli'), 1); pk.round = instancer(P('pav_round'), 1);
    pk.gA = instancer(P('tower_a'), PLAN.A.length, ghostMat); pk.gB = instancer(P('tower_b'), PLAN.B.length, ghostMat); pk.gT = instancer(P('tree_tower'), PLAN.T.length, ghostMat);
    ghostMat.color.set(0xF1F3F1); ghostMat.roughness = .45; ghostMat.depthWrite = true;
    pk.rock.meshes.forEach(m => (m.castShadow = false));
    // retire the simple placeholder meshes
    KIT.old = [villas, pools, treeMesh, yachtMesh, parking, tower, crown, dome, domeRing, pavL, pavR, ...ghosts];
    KIT.ready = true; KIT.gl = gl; shown = -1;
  }, undefined, err => console.warn('kit not loaded, keeping simple model', err));

  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const put = (part, i, x, y, h, rot, sx, sy = sx, sz = sx) => { pos.copy(W(x, y, h)); q.setFromAxisAngle(up, rot); sc.set(sx || 1e-4, sy || 1e-4, sz || 1e-4); mtx.compose(pos, q, sc); part.set(i, mtx); };
  function applyKit(p) {
    KIT.old.forEach(m => (m.visible = false));
    const pk = KIT.parts; const landK = id => { const m = land[id]; return m ? (m.position.y + 4) / (m.userData.top + 4) : 1; };
    kRock.forEach((r, i) => { const k = clamp01(landK(r.id)); put(pk.rock, i, r.x, r.y, -1.6 + (top(r.id) - .55 + 1.6) * k, r.rot, r.s * (k > .02 ? 1 : 0), r.s * .8 * (k > .02 ? 1 : 0), r.s); }); pk.rock.done();
    const gT = n => clamp01(seg(p, .46, .64) * 1.8 - n * .8);
    kPalm.forEach((t, i) => { const k = backOut(gT((i % 41) / 41)); put(pk.palm, i, t.x, t.y, top(t.id), t.rot, k * t.s); }); pk.palm.done();
    kTree.forEach((t, i) => { const k = backOut(gT((i % 37) / 37)); put(pk.tree, i, t.x, t.y, top(t.id), t.rot, k * t.s); }); pk.tree.done();
    kCyp.forEach((t, i) => { const k = backOut(gT((i % 29) / 29)); put(pk.cyp, i, t.x, t.y, top(t.id), t.rot, k * t.s); }); pk.cyp.done();
    kVilla.forEach((v, i) => { const k = backOut(clamp01(seg(p, .5, .68) * 1.7 - (i / kVilla.length) * .7)); put(pk.villa, i, v.x, v.y, top(v.id) + .01, v.rot, k < .02 ? 0 : 1, k < .02 ? 0 : k); }); pk.villa.done();
    kTown.forEach((v, i) => { const k = backOut(clamp01(seg(p, .52, .7) * 1.7 - (i / kTown.length) * .7)); put(pk.town, i, v.x, v.y, top(v.id) + .01, v.rot, k < .02 ? 0 : 1, k < .02 ? 0 : k); }); pk.town.done();
    yachts.forEach((y, i) => { const k = clamp01(seg(p, .6, .74) * 2 - (i / yachts.length)); put(pk.yacht, i, y.x, y.y, .02 - (1 - k) * .6, y.rot, k); }); pk.yacht.done();
    kSail.forEach((s, i) => { const k = seg(p, .7, .8); put(pk.sail, i, s.x, s.y, 0, s.rot, k); }); pk.sail.done();
    const kd = easeOut(seg(p, .55, .68));
    put(pk.dome, 0, DOME[0], DOME[1], top('domeP'), 0, 1, Math.max(1e-3, kd), 1); pk.dome.done(); pk.dome.show(kd > 0);
    put(pk.heli, 0, BW.L[1][0], BW.L[1][1], top('platL'), 0, kd); pk.heli.done();
    put(pk.round, 0, BW.R[1][0], BW.R[1][1], top('platR'), 0, kd); pk.round.done();
    const kk = easeOut(seg(p, .38, .46)); put(pk.parking, 0, TOWER[0] + 9, TOWER[1] - .3, top('base'), 0, 1, kk, 1); pk.parking.done(); pk.parking.show(kk > 0);
    const kt = seg(p, .72, .96), floors = Math.round(kt * FLOORS), b0 = top('base');
    put(pk.podium, 0, TOWER[0], TOWER[1], b0, 0, floors > 0 ? 1 : 0); pk.podium.done();
    for (let f = 0; f < FLOORS; f++) put(pk.floor, f, TOWER[0], TOWER[1], b0 + PODIUM + f * FH, 0, f < floors ? 1 : 0); pk.floor.done();
    put(pk.crown, 0, TOWER[0], TOWER[1], b0 + PODIUM + FLOORS * FH, 0, floors >= FLOORS ? 1 : 0); pk.crown.done();
    crane.position.copy(W(TOWER[0] - 3.2, TOWER[1] - 1.8, b0 + PODIUM + floors * FH)); crane.visible = floors > 0 && floors < FLOORS;
    const kg = seg(p, .88, 1); ghostMat.opacity = .25 + kg * .6;
    for (const [key, part] of [['A', pk.gA], ['B', pk.gB], ['T', pk.gT]]) { PLAN[key].forEach(([x, y, sy, r], i) => { const k = easeOut(clamp01(kg * 1.6 - i * .15)); put(part, i, x, y, b0, r, k > 0 ? 1 : 0, k * sy, k > 0 ? 1 : 0); }); part.done(); }
    return floors;
  }

  // ---------- hotspots (projected to screen by the UI) ----------
  const hotspots = [
    { key: 'h_first', pos: () => W(TOWER[0], TOWER[1], top('base') + (KIT.ready ? PODIUM + CROWN : 0) + FLOORS * FH + 1.5), stage: 3 },
    { key: 'h_dome', pos: () => W(DOME[0], DOME[1], top('domeP') + 10.5), stage: 2 },
    { key: 'h_park', pos: () => W(0, 28, top('spine') + 3), stage: 2 },
    { key: 'h_villas', pos: () => W(-58, 30, top('outerL') + 2.5), stage: 2 },
    { key: 'h_yacht', pos: () => W(36, 59.3, top('platR') + 3.5), stage: 2 },
  ];

  // ---------- camera / controls ----------
  const target = new THREE.Vector3(0, 2, -24);
  const controls = new OrbitControls(camera, canvas);
  controls.target.copy(target); controls.enableDamping = true; controls.dampingFactor = .06;
  controls.enableZoom = false; controls.enablePan = false; controls.rotateSpeed = .55;
  controls.minPolarAngle = .35; controls.maxPolarAngle = 1.28;
  controls.enabled = !mobile;
  // OrbitControls sets inline touch-action:none — keep page scroll on touch unless rotation is on
  canvas.style.touchAction = mobile ? 'pan-y' : 'none';
  let dist = 1; // zoom factor via buttons
  const HERO_DIR = new THREE.Vector3(.58, .40, -.78).normalize();
  const INTRO_DIR = new THREE.Vector3(.22, .95, -.25).normalize();
  let baseR = 150;
  function frameDistance() { const a = camera.aspect, k = (opts.frame && opts.frame.dist) || 1; return k * (a >= 1 ? 205 : 205 * Math.min(1.6, .82 / a)); }
  function placeCamera(dir, r) { camera.position.copy(target).addScaledVector(dir, r); camera.lookAt(target); }

  // ---------- state ----------
  let progress = 0, shown = -1, t0 = performance.now(), introCam = 1, scrollQ = 0, pointer = { x: 0, y: 0 }, ptr = { x: 0, y: 0 };
  let running = true, raf = 0, autoRotate = false, lastInteract = performance.now(), camTween = null;
  function toHero() { if (introCam > 0) { introCam = 0; camTween = { from: camera.position.clone(), t0: performance.now() }; } }
  controls.addEventListener('start', () => { lastInteract = performance.now(); introCam = 0; camTween = null; });

  function apply(p) {
    // land rises from the sea
    for (const id in land) { const m = land[id], [a, b] = m.userData.win; const k = easeOut(seg(p, a, b)); m.position.y = -4 + (m.userData.top + 4) * k; }
    for (const m of overlay) { const k = seg(p, .40, .52); m.visible = k > 0; m.material.opacity = 1; m.scale.setScalar(1); }
    seaMat.uniforms.uBuilt.value = seg(p, 0, .3);
    // piles + parking
    const kp = seg(p, .30, .40);
    for (let i = 0; i < 199; i++) { const ki = clamp01(kp * 1.6 - i / 199 * .6); const [x, y] = pileSpots[i]; o.position.copy(W(x, y, top('base'))); o.rotation.set(0, 0, 0); o.scale.set(1, Math.max(.001, ki * 1.1), 1); o.updateMatrix(); piles.setMatrixAt(i, o.matrix); }
    piles.instanceMatrix.needsUpdate = true; piles.visible = kp > 0 && p < .8;
    const kk = easeOut(seg(p, .38, .46)); parking.scale.set(1, Math.max(.001, kk), 1); parking.visible = kk > 0;
    // greenery
    trees.forEach((t, i) => { const k = backOut(clamp01(seg(p, .46, .62) * 1.8 - (i % 37) / 37 * .8)); o.position.copy(W(t.x, t.y, top(t.id) + .02)); o.rotation.set(0, i, 0); o.scale.setScalar(Math.max(.001, k * t.s)); o.updateMatrix(); treeMesh.setMatrixAt(i, o.matrix); });
    treeMesh.instanceMatrix.needsUpdate = true;
    // villas + pools
    villaSpots.forEach((v, i) => { const k = backOut(clamp01(seg(p, .5, .68) * 1.7 - (i / nV) * .7));
      o.position.copy(W(v.x, v.y, top(v.id) + .02)); o.rotation.set(0, v.a, 0); if (k < .02) o.scale.setScalar(.0001); else o.scale.set(1, k, 1); o.updateMatrix(); villas.setMatrixAt(i, o.matrix);
      const px = v.x + Math.cos(v.a) * v.out * 1.25, py = v.y + Math.sin(v.a) * v.out * 1.25; o.position.copy(W(px, py, top(v.id) + .05)); o.scale.setScalar(k < .02 ? .0001 : k); o.updateMatrix(); pools.setMatrixAt(i, o.matrix); });
    villas.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true;
    // dome + pavilions
    const kd = easeOut(seg(p, .55, .68)); dome.scale.set(1, Math.max(.001, kd * .42), 1); domeRing.visible = kd > .95;
    pavL.scale.setScalar(Math.max(.001, kd)); pavR.scale.setScalar(Math.max(.001, kd));
    // yachts
    yachts.forEach((y, i) => { const k = clamp01(seg(p, .6, .74) * 2 - (i / yachts.length)); o.position.copy(W(y.x, y.y, .08 - (1 - k) * .6)); o.rotation.set(0, y.rot, 0); o.scale.setScalar(Math.max(.001, k)); o.updateMatrix(); yachtMesh.setMatrixAt(i, o.matrix); });
    yachtMesh.instanceMatrix.needsUpdate = true;
    boats.forEach(b => (b.g.visible = p > .7));
    // First Tower floor by floor
    const kt = seg(p, .72, .96), floors = Math.round(kt * FLOORS);
    const h = Math.max(.001, floors * FH);
    tower.scale.set(1, h, 1); tower.visible = floors > 0; ftex.repeat.set(2, Math.max(1, floors));
    crown.visible = floors >= FLOORS; crown.position.copy(tower.position).add(new THREE.Vector3(0, h + .14, 0));
    crane.visible = floors > 0 && floors < FLOORS; crane.position.copy(tower.position).add(new THREE.Vector3(-1.5, h, -1.5));
    const kg = seg(p, .9, 1); ghostMat.opacity = kg * .42; ghosts.forEach(g => (g.visible = kg > 0 && !KIT.ready));
    if (KIT.ready) return applyKit(p);
    return floors;
  }

  let floorsNow = 0;
  function setProgress(p) { progress = clamp01(p); }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const fr = opts.frame || {}; if (w / h > 1.15) camera.setViewOffset(w, h, -w * (fr.x ?? .17), 0, w, h); else if (w / h < .95) camera.setViewOffset(w, h, 0, h * (fr.y ?? -.08), w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); baseR = frameDistance();
    if (introCam > 0) placeCamera(HERO_DIR, baseR * dist);
  }
  const ro = new ResizeObserver(resize); ro.observe(canvas); resize();
  placeCamera(INTRO_DIR, baseR * 1.35);

  const v3 = new THREE.Vector3();
  function project(fn) { v3.copy(fn()); root.localToWorld(v3); v3.project(camera); return { x: (v3.x * .5 + .5) * canvas.clientWidth, y: (-v3.y * .5 + .5) * canvas.clientHeight, behind: v3.z > 1 }; }

  // adaptive quality: drop DPR + shadows when the first seconds run slow
  let frames = 0, fpsStart = performance.now(), adapted = false;
  function tick(now) {
    raf = requestAnimationFrame(tick);
    if (!running) return;
    const t = (now - t0) / 1000;
    seaMat.uniforms.uTime.value = reduced ? 0 : t;
    if (progress !== shown) { floorsNow = apply(progress); shown = progress; }
    // intro camera glide (until the user grabs the model)
    if (introCam > 0) { const k = easeInOut(clamp01(progress / .55)); const d = INTRO_DIR.clone().lerp(HERO_DIR, k).normalize(); placeCamera(d, baseR * dist * (1.35 - .35 * k)); controls.target.copy(target); }
    // gentle idle orbit after the build, desktop pointer parallax, scroll tilt
    if (!reduced && autoRotate && performance.now() - lastInteract > 6000 && introCam === 0) { const off = camera.position.clone().sub(controls.target); off.applyAxisAngle(new THREE.Vector3(0, 1, 0), .0007); camera.position.copy(controls.target).add(off); }
    ptr.x += (pointer.x - ptr.x) * .05; ptr.y += (pointer.y - ptr.y) * .05;
    root.rotation.y = reduced ? 0 : ptr.x * .045; root.rotation.x = reduced ? 0 : ptr.y * .02 + scrollQ * .06;
    root.position.y = -scrollQ * 5;
    if (!reduced) boats.forEach(b => { if (!b.g.visible) return; const a = b.ph + t * b.s; const x = b.c[0] + Math.cos(a) * b.r * .5, y = b.c[1] + 40 + Math.sin(a) * b.r * .35; b.g.position.set(x, .15, -y); b.g.rotation.y = -a - Math.sign(b.s) * Math.PI / 2 + Math.PI; });
    if (camTween) { const k = easeInOut(clamp01((now - camTween.t0) / 1300)); const to = target.clone().addScaledVector(HERO_DIR, baseR * dist); camera.position.lerpVectors(camTween.from, to, k); camera.lookAt(controls.target); if (k >= 1) camTween = null; }
    else if (introCam === 0) controls.update();
    renderer.render(scene, camera);
    if (!adapted && ++frames === 90) { const fps = 90000 / (performance.now() - fpsStart); adapted = true; if (fps < 40) { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; sun.castShadow = false; resize(); } }
  }
  raf = requestAnimationFrame(tick);

  const onCtxLost = e => { e.preventDefault(); running = false; opts.onLost && opts.onLost(); };
  canvas.addEventListener('webglcontextlost', onCtxLost);

  return {
    STAGES, FLOORS,
    setProgress, get progress() { return progress; }, get floors() { return floorsNow; },
    project, hotspots,
    setRunning(v) { running = v; },
    setPointer(x, y) { pointer.x = x; pointer.y = y; },
    setScroll(q) { scrollQ = q; },
    setAutoRotate(v) { autoRotate = v; },
    setControls(v) { controls.enabled = v; canvas.style.touchAction = v ? 'none' : 'pan-y'; if (v) lastInteract = performance.now(); },
    zoom(f) { toHero(); camTween = null; dist = Math.min(1.5, Math.max(.55, dist * f)); const off = camera.position.clone().sub(controls.target).setLength(baseR * dist); camera.position.copy(controls.target).add(off); lastInteract = performance.now(); },
    reset() { dist = 1; introCam = 0; camTween = null; controls.target.copy(target); placeCamera(HERO_DIR, baseR); controls.update(); lastInteract = performance.now(); },
    releaseIntro: toHero,
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); controls.dispose(); canvas.removeEventListener('webglcontextlost', onCtxLost); disposables.forEach(d => d.dispose && d.dispose()); [villas, pools, treeMesh, yachtMesh, piles].forEach(m => m.dispose()); renderer.dispose(); },
  };
}
