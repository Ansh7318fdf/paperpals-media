import * as THREE from 'three';
import { rng, glowTexture } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const sph = (r, mat, pos = [0, 0, 0], scl = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), mat); m.position.set(...pos); m.scale.set(...scl); return m; };
const capsule = (r, l, mat) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, l, 8, 20), mat); m.position.y = -l / 2; return m; };

// ---------- cartoon bull: origin on the ground under the body centre, faces +z ----------
export function makeBull() {
  const hide = new THREE.MeshPhysicalMaterial({ color: 0x2b1f1a, roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color(0x7a5a48), clearcoat: 0.15 });
  const muzzleM = new THREE.MeshStandardMaterial({ color: 0x7a5d52, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x0d0a09, roughness: 0.4 });
  const hornM = new THREE.MeshStandardMaterial({ color: 0xf1e6cf, roughness: 0.35 });
  const hornTip = new THREE.MeshStandardMaterial({ color: 0x2a2420, roughness: 0.35 });
  const eyeW = new THREE.MeshPhysicalMaterial({ color: 0xf6f2ea, roughness: 0.12, clearcoat: 1 });
  const irisM = new THREE.MeshPhysicalMaterial({ color: 0x3a2216, roughness: 0.15, clearcoat: 1 });
  const g = new THREE.Group(); const body = new THREE.Group(); body.position.y = 1.05; g.add(body);
  body.add(sph(0.55, hide, [0, 0, -0.1], [1, 1.02, 1.85]));
  body.add(sph(0.6, hide, [0, 0.18, 0.45], [1.05, 1.05, 1.0]));          // shoulder hump
  // neck + head
  const neck = new THREE.Group(); neck.position.set(0, 0.15, 0.85); body.add(neck);
  neck.add(sph(0.36, hide, [0, -0.02, 0.15], [1, 1.05, 1.2]));
  const head = new THREE.Group(); head.position.set(0, -0.05, 0.42); neck.add(head);
  head.add(sph(0.3, hide, [0, 0.02, 0.08], [1.05, 1.08, 1.25]));
  head.add(sph(0.22, muzzleM, [0, -0.13, 0.36], [1.15, 0.85, 0.9]));
  for (const s of [1, -1]) {
    head.add(sph(0.04, dark, [s * 0.08, -0.12, 0.54], [1, 0.7, 0.6]));       // nostril
    const ew = sph(0.085, eyeW, [s * 0.2, 0.1, 0.27]); head.add(ew);
    const ir = sph(0.048, irisM, [s * 0.23, 0.1, 0.33]); head.add(ir);
    const pu = sph(0.026, dark, [s * 0.245, 0.1, 0.365]); head.add(pu);
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.12, 6, 12), hide); brow.position.set(s * 0.19, 0.2, 0.31); brow.rotation.z = Math.PI / 2 + s * 0.35; head.add(brow);
    // ear
    const ear = sph(0.09, hide, [s * 0.32, 0.12, -0.02], [1.6, 0.6, 0.9]); ear.rotation.z = s * -0.3; head.add(ear);
    // horn: curve out, then up and forward
    const curve = new THREE.CatmullRomCurve3([V3(s * 0.22, 0.22, 0.02), V3(s * 0.45, 0.26, 0.02), V3(s * 0.62, 0.4, 0.1), V3(s * 0.66, 0.6, 0.26)]);
    const hg = new THREE.TubeGeometry(curve, 24, 1, 12, false);
    const pos = hg.attributes.position; // taper by moving verts toward the curve
    const tmp = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      const seg = Math.floor(i / 13), u = seg / 24; const c = curve.getPointAt(Math.min(1, u)); tmp.set(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(c);
      const r = 0.075 * (1 - u) + 0.012; tmp.setLength(r); pos.setXYZ(i, c.x + tmp.x, c.y + tmp.y, c.z + tmp.z);
    }
    hg.computeVertexNormals();
    head.add(new THREE.Mesh(hg, hornM));
    const tip = sph(0.02, hornTip, [s * 0.66, 0.6, 0.26]); head.add(tip);
  }
  // nose ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 10, 30), new THREE.MeshStandardMaterial({ color: 0xd8b04a, metalness: 0.9, roughness: 0.25 }));
  ring.position.set(0, -0.2, 0.55); head.add(ring);
  // legs
  const legs = {};
  for (const [k, x, z] of [['fl', 0.3, 0.62], ['fr', -0.3, 0.62], ['bl', 0.3, -0.85], ['br', -0.3, -0.85]]) {
    const hip = new THREE.Group(); hip.position.set(x, -0.2, z); body.add(hip);
    hip.add(sph(0.2, hide, [0, 0.05, 0], [1, 1.3, 1.2]));
    hip.add(capsule(0.13, 0.34, hide));
    const knee = new THREE.Group(); knee.position.y = -0.42; hip.add(knee);
    knee.add(capsule(0.085, 0.3, hide));
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.12, 20), dark); hoof.position.y = -0.4; knee.add(hoof);
    legs[k] = { hip, knee };
  }
  // tail
  const tail = new THREE.Group(); tail.position.set(0, 0.2, -1.1); body.add(tail);
  const tailSeg = []; let parent = tail;
  for (let i = 0; i < 5; i++) { const s = new THREE.Group(); s.position.y = i ? -0.14 : 0; parent.add(s); s.add(capsule(0.025, 0.12, hide)); tailSeg.push(s); parent = s; }
  parent.add(sph(0.06, dark, [0, -0.17, 0], [1, 1.8, 1]));
  shadow(g);
  const bull = { root: g, body, neck, head, legs, tail, tailSeg };
  // gait: phase (radians), amt 0..1 (0 = standing), headDown 0..1
  bull.pose = ({ phase = 0, amt = 0, headDown = 0, paw = 0, snort = 0 } = {}) => {
    const P = { fl: 0, fr: 0.5, bl: 0.75, br: 0.25 }; // rotary gallop offsets
    for (const k in legs) {
      const ph = phase + P[k] * Math.PI * 2;
      legs[k].hip.rotation.x = amt * 0.7 * Math.sin(ph);
      legs[k].knee.rotation.x = (k[0] === 'f' ? -1 : 1) * amt * 0.6 * Math.max(0, Math.sin(ph + 1.2)) * (k[0] === 'f' ? -1 : 1);
    }
    if (paw > 0) { legs.fr.hip.rotation.x = -0.45 * paw; legs.fr.knee.rotation.x = 0.9 * paw; }
    body.position.y = 1.05 + amt * 0.08 * Math.abs(Math.sin(phase));
    body.rotation.x = amt * 0.06 * Math.sin(phase * 2) + headDown * 0.06;
    neck.rotation.x = headDown * 0.55; head.rotation.x = headDown * 0.25 - snort * 0.12;
    tailSeg.forEach((s, i) => { s.rotation.x = 0.25 + amt * (0.5 + 0.1 * i) + 0.15 * Math.sin(phase * 0.7 + i); s.rotation.z = 0.2 * Math.sin(phase * 0.5 + i * 0.8); });
  };
  bull.pose();
  return bull;
}
function V3(x, y, z) { return new THREE.Vector3(x, y, z); }

// ---------- arena: sand floor + wooden fence ----------
function sandTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const R = rng(3);
  g.fillStyle = '#d9b27a'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = R(); g.fillStyle = v > 0.5 ? `rgba(255,236,200,${0.25 * R()})` : `rgba(140,100,60,${0.25 * R()})`; g.fillRect(R() * 512, R() * 512, 1 + R() * 3, 1 + R() * 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function arena(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 5, sunDir: opts.sunDir ?? [-4, 8, 5], sun: 2.5 });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 96), new THREE.MeshStandardMaterial({ map: sandTex(), roughness: 0.95, color: 0xffffff }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground); scene.userData.ground = ground;
  const wood = new THREE.MeshStandardMaterial({ color: 0x8a5a34, roughness: 0.8 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf3efe6, roughness: 0.7 });
  const RR = opts.radius ?? 14, N = 64; const f = new THREE.Group();
  for (let i = 0; i < N; i++) {
    const a = i / N * Math.PI * 2; const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), wood); p.position.set(Math.cos(a) * RR, 0.75, Math.sin(a) * RR); f.add(p);
    const a2 = (i + 0.5) / N * Math.PI * 2; const L = 2 * RR * Math.sin(Math.PI / N) + 0.05;
    for (const [y, m] of [[0.55, wood], [1.05, white], [1.4, wood]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(L, 0.12, 0.06), m); r.position.set(Math.cos(a2) * RR, y, Math.sin(a2) * RR); r.rotation.y = -a2 + Math.PI / 2; f.add(r); }
  }
  shadow(f); scene.add(f);
  // distant hills + trees
  const R = rng(4); const hill = new THREE.MeshStandardMaterial({ color: 0x7fae5a, roughness: 1 }); const tree = new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 0.9 });
  for (let i = 0; i < 14; i++) { const a = R() * Math.PI * 2, d = 38 + R() * 10; const h = new THREE.Mesh(new THREE.SphereGeometry(6 + R() * 6, 24, 12), hill); h.position.set(Math.cos(a) * d, -3, Math.sin(a) * d); h.scale.y = 0.5; scene.add(h); }
  for (let i = 0; i < 30; i++) { const a = R() * Math.PI * 2, d = 18 + R() * 10; const t = new THREE.Mesh(new THREE.ConeGeometry(0.9 + R() * 0.6, 3 + R() * 2, 10), tree); t.position.set(Math.cos(a) * d, 1.8, Math.sin(a) * d); t.castShadow = true; scene.add(t); }
  scene.fog = new THREE.Fog(0xcfe2f4, 30, 80);
  return scene;
}

// ---------- cloth: cape or flag (plane with a wave), pinned on the left edge (x=0) ----------
export function cloth(w, h, color, seg = 24) {
  const geo = new THREE.PlaneGeometry(w, h, seg, Math.round(seg * h / w)); geo.translate(w / 2, -h / 2, 0);
  const base = geo.attributes.position.array.slice();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75, side: THREE.DoubleSide });
  const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true;
  m.wave = (t, amp = 0.08, freq = 6, speed = 6, swing = 0) => {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1]; const u = x / w;
      p.setXYZ(i, x * (1 - 0.04 * u * Math.abs(swing)), y - u * u * 0.05, amp * u * Math.sin(x * freq - t * speed + y * 2) + swing * u * u * w * 0.5);
    }
    p.needsUpdate = true; geo.computeVertexNormals();
  };
  m.wave(0);
  return m;
}
export function flagPole(color) {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 2.4, 14), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.8, roughness: 0.35 }));
  pole.position.y = 1.2; g.add(pole);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.1, 24), new THREE.MeshStandardMaterial({ color: 0x3a3e45, roughness: 0.6 })); base.position.y = 0.05; g.add(base);
  const f = cloth(1.0, 0.7, color); f.position.set(0.03, 2.35, 0); g.add(f); g.userData.flag = f;
  shadow(g); return g;
}

// ---------- recolor a human's shared materials ----------
export function recolor(h, { shirt, jeans, skin } = {}) {
  const map = new Map();
  h.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const hex = o.material.color.getHex(); let to = null;
    if (hex === 0xff7a1a && shirt !== undefined) to = shirt; else if (hex === 0x2f4d7a && jeans !== undefined) to = jeans; else if (hex === 0xd99b7a && skin !== undefined) to = skin;
    if (to === null) return;
    if (!map.has(o.material.uuid)) { const m = o.material.clone(); m.color.setHex(to); map.set(o.material.uuid, m); }
    o.material = map.get(o.material.uuid);
  });
  return h;
}
export function cowboyHat(color = 0x8a5a2b) {
  const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8 });
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.015, 32), m); brim.scale.z = 0.85; g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 24), m); crown.position.y = 0.075; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.132, 0.03, 24), new THREE.MeshStandardMaterial({ color: 0x2a1a10 })); band.position.y = 0.02; g.add(band);
  return shadow(g);
}

// ---------- dust puffs (normal blending sprites) ----------
let _dt;
function dustTex() {
  if (_dt) return _dt; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62); gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.3)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); _dt = new THREE.CanvasTexture(c); return _dt;
}
// burst of dust at t=0 (call update with time since burst)
export function dustBurst(n = 14, seed = 1, color = 0xd9b98a) {
  const g = new THREE.Group(); const R = rng(seed); const it = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex(), color, transparent: true, depthWrite: false })); g.add(s); const a = R() * Math.PI * 2; it.push([s, Math.cos(a) * (0.6 + R()), 0.3 + R() * 0.8, Math.sin(a) * (0.6 + R()), 0.3 + R() * 0.5]); }
  g.update = (t) => { for (const [s, vx, vy, vz, sz] of it) { const k = Math.max(0, t); s.visible = t > 0 && t < 1.8; const e = 1 - Math.exp(-k * 2.5); s.position.set(vx * e, vy * e * 0.8 + sz * 0.5, vz * e); s.scale.setScalar(sz * (0.6 + k * 1.4)); s.material.opacity = 0.75 * Math.max(0, 1 - k / 1.8); } };
  g.update(-1); return g;
}
// trail of hoof dust behind a running animal: positions are a function of t only
export function dustTrail(n = 24, seed = 2) {
  const g = new THREE.Group(); const R = rng(seed); const it = [];
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex(), color: 0xd9b98a, transparent: true, depthWrite: false })); g.add(s); it.push([s, i / n, (R() - 0.5) * 0.8, 0.4 + R() * 0.5]); }
  // pathFn(time) -> Vector3 of the animal; spawn every 1/n of `life` seconds
  g.update = (t, pathFn, life = 1.2, on = 1) => { for (const [s, ph, dx, sz] of it) { const age = (t + ph * life) % life; const born = t - age; const p = pathFn(born); s.position.set(p.x + dx, 0.15 + age * 0.4, p.z); s.scale.setScalar(sz * (0.5 + age * 1.5)); s.material.opacity = on * 0.6 * (1 - age / life); s.visible = born > -0.01 && on > 0; } };
  return g;
}

// ---------- abstract eye / cone props ----------
export function coneCell(color) {
  const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.25, clearcoat: 0.8 });
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.1, 40), m); c.position.y = 0.55; g.add(c);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 20), m); stem.position.y = -0.3; g.add(stem);
  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.22, 30, 20), m); nucleus.position.y = -0.65; g.add(nucleus);
  g.userData.mat = m;
  return shadow(g);
}
