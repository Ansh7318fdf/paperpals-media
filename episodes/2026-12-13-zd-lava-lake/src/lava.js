import * as THREE from 'three';
import { rng, glowTexture } from './textures.js';
import { materials } from './materials.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

// ---------- lava textures: dark crust plates with glowing cracks ----------
let _lt;
export function lavaTextures() {
  if (_lt) return _lt;
  const S = 512, R = rng(21);
  const pts = []; for (let i = 0; i < 70; i++) pts.push([R() * S, R() * S]);
  const col = document.createElement('canvas'); col.width = col.height = S; const gc = col.getContext('2d');
  const emi = document.createElement('canvas'); emi.width = emi.height = S; const ge = emi.getContext('2d');
  const ic = gc.createImageData(S, S), ie = ge.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let d1 = 1e9, d2 = 1e9;
    for (const [px, py] of pts) for (let ox = -S; ox <= S; ox += S) for (let oy = -S; oy <= S; oy += S) {
      const dx = x - px - ox, dy = y - py - oy; const d = dx * dx + dy * dy;
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
    }
    const edge = Math.sqrt(d2) - Math.sqrt(d1);           // 0 at crack
    const crack = Math.exp(-edge / 5.5);                   // glow near cracks
    const n = R() * 0.15;
    const i = (y * S + x) * 4;
    const c = 0.09 + n * 0.35;
    ic.data[i] = 255 * Math.min(1, c * 1.1 + crack * 0.7); ic.data[i + 1] = 255 * Math.min(1, c * 0.75 + crack * 0.3); ic.data[i + 2] = 255 * (c * 0.6); ic.data[i + 3] = 255;
    const e = Math.min(1, crack * 1.3 + 0.03);
    ie.data[i] = 255 * e; ie.data[i + 1] = 255 * e * (0.35 + 0.5 * crack); ie.data[i + 2] = 255 * e * 0.08 * crack; ie.data[i + 3] = 255;
  }
  gc.putImageData(ic, 0, 0); ge.putImageData(ie, 0, 0);
  const t1 = new THREE.CanvasTexture(col), t2 = new THREE.CanvasTexture(emi);
  for (const t of [t1, t2]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; }
  _lt = { map: t1, emissiveMap: t2 }; return _lt;
}
export function lavaMaterial(repeat = 3, intensity = 2.6) {
  const { map, emissiveMap } = lavaTextures();
  const m = map.clone(), e = emissiveMap.clone(); m.needsUpdate = e.needsUpdate = true; m.repeat.set(repeat, repeat); e.repeat.set(repeat, repeat);
  const mat = new THREE.MeshStandardMaterial({ map: m, emissiveMap: e, emissive: 0xffffff, emissiveIntensity: intensity, roughness: 0.7, metalness: 0 });
  mat.userData.flow = (t, sx = 0.004, sy = 0.012) => { m.offset.set(t * sx, t * sy); e.offset.set(t * sx, t * sy); };
  return mat;
}
// bright molten (no crust) for drips, blobs, fountains
export const molten = () => new THREE.MeshStandardMaterial({ color: 0xffa040, emissive: 0xff6a10, emissiveIntensity: 3.2, roughness: 0.4 });

let _rock;
function rockMat() {
  if (_rock) return _rock;
  _rock = new THREE.MeshStandardMaterial({ color: 0x3b3230, roughness: 0.95, flatShading: true }); return _rock;
}
// crater: lava lake (radius LR) at y=0 inside a rough rock bowl
export const LR = 7;
export function crater(seed = 4) {
  const g = new THREE.Group(); const R = rng(seed);
  const prof = [[LR - 0.3, -0.4], [LR + 0.2, 0.3], [LR + 0.8, 1.8], [LR + 1.6, 3.4], [LR + 2.6, 4.1], [LR + 3.6, 4.2], [LR + 6, 3.0], [LR + 12, 0.8], [LR + 25, -0.5]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(prof, 120);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x);
    const n = 0.35 * Math.sin(a * 7 + y) + 0.25 * Math.sin(a * 19 + y * 3) + (R() - 0.5) * 0.35;
    const k = 1 + n * 0.05; p.setXYZ(i, x * k, y + n * 0.4 * Math.min(1, Math.max(0, y)), z * k);
  }
  geo.computeVertexNormals();
  const wall = new THREE.Mesh(geo, rockMat()); g.add(wall);
  // boulders on the rim
  for (let i = 0; i < 40; i++) {
    const a = R() * Math.PI * 2, r = LR + 2 + R() * 4;
    const b = new THREE.Mesh(new THREE.DodecahedronGeometry(0.3 + R() * 0.8, 0), rockMat());
    b.position.set(Math.cos(a) * r, 3.6 + R() * 0.6, Math.sin(a) * r); b.rotation.set(R() * 3, R() * 3, R() * 3); b.scale.y = 0.7; g.add(b);
  }
  shadow(g);
  const lakeMat = lavaMaterial(6, 1.7);
  const lake = new THREE.Mesh(new THREE.CircleGeometry(LR + 0.6, 96), lakeMat); lake.rotation.x = -Math.PI / 2; lake.receiveShadow = true; g.add(lake);
  g.userData.lake = lake; g.userData.lakeMat = lakeMat;
  // glow light from the lake
  const pl = new THREE.PointLight(0xff6a20, 60, 30, 1.6); pl.position.set(0, 3.5, 0); g.add(pl); g.userData.light = pl;
  return g;
}

export function volcanoStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 6, sunDir: opts.sunDir ?? [-5, 9, 4], sun: opts.sun ?? 1.4 });
  const u = scene.userData.sky.material.uniforms;
  u.top.value.set(0x24203f); u.mid.value.set(0x8a4a52); u.horizon.value.set(0xffa060);
  if (u.floorC) u.floorC.value.set(0x2a1a18);
  scene.userData.key.color.set(0xffd6b0);
  scene.fog = new THREE.Fog(0x7a4a40, opts.fogNear ?? 25, opts.fogFar ?? 90);
  const cr = crater(); scene.add(cr); scene.userData.crater = cr;
  // embers
  const N = 260, pos = new Float32Array(N * 3), R = rng(9), base = [];
  for (let i = 0; i < N; i++) base.push([(R() - 0.5) * 14, R() * 8, (R() - 0.5) * 14, R() * 10, 0.3 + R() * 0.7]);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const em = new THREE.Points(eg, new THREE.PointsMaterial({ size: 0.07, map: glowTexture(), color: 0xffa040, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(em);
  scene.userData.volUpdate = (t) => {
    cr.userData.lakeMat.userData.flow(t);
    cr.userData.light.intensity = 60 + 12 * Math.sin(t * 3.1) + 8 * Math.sin(t * 7.3);
    for (let i = 0; i < N; i++) { const b = base[i]; pos[i * 3] = b[0] + Math.sin(t * 0.8 + b[3]) * 0.3; pos[i * 3 + 1] = (b[1] + t * b[4]) % 8; pos[i * 3 + 2] = b[2] + Math.cos(t * 0.6 + b[3]) * 0.3; }
    eg.attributes.position.needsUpdate = true;
  };
  return scene;
}

// ---------- crash-test dummy: recolor a human (materials are shared, so clone) ----------
export function paintDummy(h) {
  const map = new Map();
  h.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const hex = o.material.color.getHex();
    let to = null;
    if (hex === 0xff7a1a || hex === 0xd99b7a) to = 0xf6c21c;      // shirt + skin -> dummy yellow
    else if (hex === 0x2f4d7a) to = 0x1f2024;                     // jeans -> black
    else if (hex === 0xf2f2f2) to = 0x1f2024;                     // shoes
    else if (hex === 0x3a2618) to = 0xf6c21c;                     // hair -> yellow (bald dummy)
    if (to === null) return;
    const key = o.material.uuid;
    if (!map.has(key)) { const m = o.material.clone(); m.color.setHex(to); if (m.sheenColor) m.sheenColor.setHex(0xfff0a0); map.set(key, m); }
    o.material = map.get(key);
  });
  // black-and-yellow target discs on the chest and head
  const disc = () => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f6c21c'; g.fillRect(0, 0, 128, 128);
    g.fillStyle = '#111'; g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 60, 0, Math.PI / 2); g.fill(); g.beginPath(); g.moveTo(64, 64); g.arc(64, 64, 60, Math.PI, Math.PI * 1.5); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const dm = new THREE.MeshStandardMaterial({ map: disc(), roughness: 0.5, transparent: true, alphaTest: 0.5 });
  const cm = new THREE.Mesh(new THREE.CircleGeometry(0.075, 32), dm); cm.position.set(0, 0.12, 0.185); h.j.chest.add(cm);
  for (const s of [1, -1]) { const hm = new THREE.Mesh(new THREE.CircleGeometry(0.05, 32), dm); hm.position.set(s * 0.118, 0.06, 0); hm.rotation.y = s * Math.PI / 2; h.j.head.add(hm); }
  h.dummyMats = [...map.values()];
  return h;
}
// darken the dummy's yellow (heat scorching) 0..1
export function scorch(h, k) {
  for (const m of h.dummyMats || []) { if (m.color.getHex() === 0x1f2024) continue; if (!m.userData.base) m.userData.base = m.color.clone(); m.color.copy(m.userData.base).lerp(new THREE.Color(0x3a2a1a), k * 0.8); }
}

// ---------- smoke puffs (normal blending) ----------
let _smk;
function smokeTex() {
  if (_smk) return _smk;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _smk = new THREE.CanvasTexture(c); return _smk;
}
export function smoke(n = 18, seed = 3, color = 0x6a6262) {
  const g = new THREE.Group(); const R = rng(seed); const items = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color, transparent: true, depthWrite: false, opacity: 0.5 }));
    g.add(s); items.push([s, R() * 10, (R() - 0.5) * 0.6, (R() - 0.5) * 0.6, 0.6 + R() * 0.6]);
  }
  g.update = (t, rate = 1, height = 3) => {
    for (const [s, ph, dx, dz, sp] of items) {
      const k = ((t * 0.35 * sp * rate + ph / 10) % 1);
      s.position.set(dx * (1 + k * 2), k * height, dz * (1 + k * 2)); s.scale.setScalar(0.4 + k * 1.6);
      s.material.opacity = 0.55 * Math.sin(k * Math.PI) * Math.min(1, rate);
    }
  };
  return g;
}

// ---------- water pool (myth shot) ----------
export function pool() {
  const g = new THREE.Group();
  const tileC = document.createElement('canvas'); tileC.width = tileC.height = 128; const tg = tileC.getContext('2d');
  tg.fillStyle = '#e8f4fa'; tg.fillRect(0, 0, 128, 128); tg.fillStyle = '#7fb8d6'; for (let i = 0; i <= 128; i += 32) { tg.fillRect(i - 1, 0, 3, 128); tg.fillRect(0, i - 1, 128, 3); }
  const tt = new THREE.CanvasTexture(tileC); tt.wrapS = tt.wrapT = THREE.RepeatWrapping; tt.repeat.set(6, 3); tt.colorSpace = THREE.SRGBColorSpace;
  const tile = new THREE.MeshStandardMaterial({ map: tt, roughness: 0.4 });
  const W = 4, D = 4, Hd = 2.4;
  g.add(box(W, 0.1, D, tile, 0, -Hd, 0));
  g.add(box(W, Hd, 0.1, tile, 0, -Hd / 2, -D / 2)); g.add(box(0.1, Hd, D, tile, -W / 2, -Hd / 2, 0)); g.add(box(0.1, Hd, D, tile, W / 2, -Hd / 2, 0));
  const deck = new THREE.MeshStandardMaterial({ color: 0xd9cdb8, roughness: 0.8 });
  g.add(box(W + 6, 0.12, 3, deck, 0, 0.06 - 0.12, -D / 2 - 1.5)); g.add(box(3, 0.12, D, deck, -W / 2 - 1.5, -0.06, 0)); g.add(box(3, 0.12, D, deck, W / 2 + 1.5, -0.06, 0));
  shadow(g);
  const water = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, Hd - 0.25, D - 0.1), new THREE.MeshPhysicalMaterial({ color: 0x2aa6e0, transparent: true, opacity: 0.45, roughness: 0.05, clearcoat: 1, depthWrite: false }));
  water.position.y = -(Hd - 0.25) / 2 - 0.25; g.add(water);
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, D - 0.1, 40, 40), new THREE.MeshPhysicalMaterial({ color: 0x5fd0ff, transparent: true, opacity: 0.55, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide }));
  surf.rotation.x = -Math.PI / 2; surf.position.y = -0.25; g.add(surf);
  g.userData.surf = surf; g.userData.level = -0.25;
  g.wave = (t, cx = 0, cz = 0, amp = 0) => {
    const p = surf.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); const d = Math.hypot(x - cx, y + cz); p.setZ(i, amp * Math.sin(d * 7 - t * 9) * Math.exp(-d * 0.8) + 0.01 * Math.sin(x * 3 + t * 2)); }
    p.needsUpdate = true; surf.geometry.computeVertexNormals();
  };
  return g;
}

// ---------- balance scale ----------
export function balance(span = 0.62) {
  const g = new THREE.Group();
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a63a, metalness: 0.85, roughness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a2f2a, roughness: 0.6 });
  g.add(box(0.9, 0.12, 0.6, dark, 0, 0.06, 0));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.6, 20), gold); post.position.y = 0.9; g.add(post);
  const beam = new THREE.Group(); beam.position.y = 1.72; g.add(beam);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, span * 2 + 0.1, 16), gold); bar.rotation.z = Math.PI / 2; beam.add(bar);
  beam.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 20, 12), gold));
  const pans = [];
  for (const s of [-1, 1]) {
    const hang = new THREE.Group(); hang.position.x = s * span; beam.add(hang);
    const pan = new THREE.Group(); pan.position.y = -0.75; hang.add(pan);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.05, 32), gold); pan.add(dish);
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.82, 6), gold); w.position.set(Math.cos(a) * 0.14, 0.4, Math.sin(a) * 0.14); w.rotation.set(Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34); pan.add(w); }
    pans.push({ hang, pan });
  }
  g.userData = { beam, pans };
  g.setTilt = (a) => { beam.rotation.z = a; for (const p of pans) p.hang.rotation.z = -a; };
  g.panWorld = (i, v = new THREE.Vector3()) => { g.updateMatrixWorld(true); return pans[i].pan.localToWorld(v.set(0, 0.03, 0)); };
  return shadow(g);
}
export function waterCube(s = 0.3) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshPhysicalMaterial({ color: 0x3fb4f0, transparent: true, opacity: 0.75, roughness: 0.05, clearcoat: 1, transmission: 0 }));
  m.castShadow = true; return m;
}
export function lavaCube(s = 0.3) { const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), lavaMaterial(0.6, 2.4)); m.castShadow = true; return m; }

// ---------- oven + thermometers ----------
export function oven() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.35, metalness: 0.1 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x121212, roughness: 0.1, clearcoat: 1 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb8bcc2, metalness: 0.9, roughness: 0.25 });
  g.add(box(0.9, 0.95, 0.75, white, 0, 0.475, 0));
  const door = new THREE.Group(); door.position.set(0, 0.08, 0.38); g.add(door);
  door.add(box(0.84, 0.66, 0.04, white, 0, 0.33, 0)); door.add(box(0.6, 0.38, 0.045, black, 0, 0.35, 0.002));
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.6, 12), steel); handle.rotation.z = Math.PI / 2; handle.position.set(0, 0.6, 0.06); door.add(handle);
  g.add(box(0.9, 0.16, 0.06, black, 0, 0.87, 0.36));
  for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 16), steel); k.rotation.x = Math.PI / 2; k.position.set(-0.3 + i * 0.2, 0.87, 0.4); g.add(k); }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.36), new THREE.MeshBasicMaterial({ color: 0xff8a30, transparent: true, opacity: 0.0, toneMapped: false }));
  glow.position.set(0, 0.35, 0.025); door.add(glow);
  g.userData = { door, glow };
  return shadow(g);
}
export function thermometer(h = 1.6, color = 0xff2a2a) {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, clearcoat: 1, depthWrite: false });
  const red = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.3 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 24, 1, true), glass); tube.position.y = h / 2 + 0.12; g.add(tube);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass); cap.position.y = h + 0.12; g.add(cap);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), red); bulb.position.y = 0.06; g.add(bulb);
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 16), red); g.add(fill);
  const tickM = new THREE.MeshStandardMaterial({ color: 0x222222 });
  for (let i = 1; i < 10; i++) { const tk = box(0.06, 0.008, 0.008, tickM, 0.1, 0.12 + i * h / 10, 0); g.add(tk); }
  g.setLevel = (k) => { const L = Math.max(0.001, k * h); fill.scale.y = L; fill.position.y = 0.12 + L / 2; };
  g.setLevel(0);
  return g;
}

// ---------- crust stick with a slow lava drip ----------
export function dripRig() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0x6f747c, metalness: 0.85, roughness: 0.35 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.2, 16), steel); rod.position.y = 1.1; g.add(rod);
  const mm = molten();
  const coat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), mm); coat.scale.set(1, 1.6, 1); coat.position.y = 0.05; g.add(coat);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 1, 20), mm); g.add(neck);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), mm); g.add(drop);
  g.setStretch = (L) => { // L: drip length below rod tip
    neck.scale.set(1 - 0.5 * Math.min(1, L / 1.2), Math.max(0.01, L), 1 - 0.5 * Math.min(1, L / 1.2)); neck.position.y = -L / 2;
    drop.position.y = -L - 0.04; drop.scale.set(1, 1.15 + L * 0.15, 1);
  };
  g.setStretch(0.1);
  return g;
}
