import * as THREE from 'three';
import { rng, woodTexture } from './textures.js';

export const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const sph = (r, mat, pos = [0, 0, 0], scl = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 36, 24), mat); m.position.set(...pos); m.scale.set(...scl); return m; };
export const canvasTex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function recolor(h, { shirt, jeans } = {}) {
  const map = new Map();
  h.root.traverse(o => {
    if (!o.isMesh || !o.material || !o.material.color) return;
    const hex = o.material.color.getHex(); let to = null;
    if (hex === 0xff7a1a && shirt !== undefined) to = shirt; else if (hex === 0x2f4d7a && jeans !== undefined) to = jeans;
    if (to === null) return;
    if (!map.has(o.material.uuid)) { const m = o.material.clone(); m.color.setHex(to); map.set(o.material.uuid, m); }
    o.material = map.get(o.material.uuid);
  });
  return h;
}

// ---------- cartoon goldfish: nose along +x, about 2.7 units long; scale it ----------
export function goldfish(scale = 0.08) {
  const root = new THREE.Group(); const g = new THREE.Group(); root.add(g);
  const skin = new THREE.MeshPhysicalMaterial({ color: 0xff5e00, roughness: 0.3, clearcoat: 0.9, clearcoatRoughness: 0.15, sheen: 0.2, sheenColor: new THREE.Color(0xffa040) });
  const belly = new THREE.MeshPhysicalMaterial({ color: 0xffc04a, roughness: 0.35, clearcoat: 0.6 });
  const fin = new THREE.MeshPhysicalMaterial({ color: 0xffa23a, roughness: 0.3, transparent: true, opacity: 0.85, side: THREE.DoubleSide, clearcoat: 0.5, emissive: 0xff6a00, emissiveIntensity: 0.12 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.1, clearcoat: 1 });
  const black = new THREE.MeshPhysicalMaterial({ color: 0x0b0b10, roughness: 0.1, clearcoat: 1 });
  const lip = new THREE.MeshStandardMaterial({ color: 0xd8452a, roughness: 0.4 });
  g.add(sph(1, skin, [0, 0, 0], [1.3, 0.98, 0.72]));
  g.add(sph(0.85, belly, [0.1, -0.3, 0], [1.2, 0.7, 0.62]));
  const eyes = [];
  for (const s of [1, -1]) {
    g.add(sph(0.34, white, [0.72, 0.28, s * 0.46]));
    const pu = sph(0.19, black, [0.86, 0.3, s * 0.66]); g.add(pu); eyes.push(pu);
    g.add(sph(0.06, white, [0.93, 0.4, s * 0.79]));
    // pectoral fin
    const pf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 12), fin); pf.scale.set(1.2, 0.5, 0.08); pf.position.set(0.25, -0.45, s * 0.62); pf.rotation.set(s * 0.6, s * 0.5, -0.5); g.add(pf); pf.userData.s = s; eyes.push(pf);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.06, 12, 24), lip); mouth.position.set(1.27, -0.12, 0); mouth.rotation.y = Math.PI / 2; g.add(mouth);
  const mouthIn = sph(0.11, new THREE.MeshBasicMaterial({ color: 0x3a0a08 }), [1.27, -0.12, 0], [0.5, 1, 1]); g.add(mouthIn);
  // tail: two fan lobes on a pivot
  const tail = new THREE.Group(); tail.position.set(-1.15, 0, 0); g.add(tail);
  const lobe = (up) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.bezierCurveTo(-0.5, up * 0.2, -1.1, up * 0.7, -1.3, up * 1.05); sh.bezierCurveTo(-1.0, up * 0.75, -0.7, up * 0.35, -0.55, up * 0.08); sh.lineTo(0, 0); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), fin); return m; };
  tail.add(lobe(1), lobe(-1));
  const tailFill = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24, Math.PI * 0.75, Math.PI * 0.5), fin); tail.add(tailFill);
  // dorsal fin
  const ds = new THREE.Shape(); ds.moveTo(0.4, 0); ds.bezierCurveTo(0.2, 0.6, -0.3, 0.7, -0.7, 0.45); ds.lineTo(-0.6, 0); ds.lineTo(0.4, 0);
  const dorsal = new THREE.Mesh(new THREE.ShapeGeometry(ds, 20), fin); dorsal.position.set(0, 0.82, 0); g.add(dorsal);
  const anal = new THREE.Mesh(new THREE.ShapeGeometry(ds, 20), fin); anal.position.set(-0.5, -0.72, 0); anal.scale.set(0.6, -0.5, 1); g.add(anal);
  shadow(root); root.scale.setScalar(scale);
  root.swim = (t, f = 7, amp = 0.45) => { tail.rotation.y = Math.sin(t * f) * amp; g.rotation.y = -Math.sin(t * f) * amp * 0.12; dorsal.rotation.x = Math.sin(t * f * 0.5) * 0.1; for (const e of eyes) if (e.userData.s) e.rotation.x = e.userData.s * (0.6 + Math.sin(t * f * 0.8) * 0.3); };
  root.mouth = (v) => { const k = 0.6 + v * 0.9; mouth.scale.set(k, k, 1); mouthIn.scale.set(0.5, k, k); };
  root.look = (dx, dy) => { for (const e of eyes) if (!e.userData.s && e.userData.s !== 0) { } };
  return root;
}

// ---------- fish bowl (centre of the water sphere at origin, sits on y = -0.92R) ----------
export function bowl(R = 0.25) {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.02, metalness: 0, transparent: true, opacity: 0.1, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.6 });
  const water = new THREE.MeshPhysicalMaterial({ color: 0x5cc4ff, roughness: 0.05, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
  const gl = new THREE.Mesh(new THREE.SphereGeometry(R, 64, 40, 0, Math.PI * 2, 0.5, Math.PI - 0.5 - 0.42), glass); gl.renderOrder = 3; g.add(gl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * Math.sin(0.5), 0.006, 10, 64), glass); rim.rotation.x = Math.PI / 2; rim.position.y = R * Math.cos(0.5); g.add(rim);
  const wl = R * 0.62;
  const ws = new THREE.Mesh(new THREE.CircleGeometry(Math.sqrt(R * R - wl * wl) * 0.99, 48), water); ws.rotation.x = -Math.PI / 2; ws.position.y = wl; ws.renderOrder = 2; g.add(ws);
  const wb = new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 32, 0, Math.PI * 2, Math.acos(0.62), Math.PI - Math.acos(0.62) - 0.42), water); wb.renderOrder = 2; g.add(wb);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R * Math.sin(0.42) * 0.98, R * Math.sin(0.42) * 0.9, 0.01, 40), glass); base.position.y = -R * Math.cos(0.42); g.add(base);
  // gravel
  const Rr = rng(5); const cols = [0x3a8cff, 0xff4d8a, 0xffd23a, 0x39e27a, 0xffffff];
  const gm = cols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 }));
  for (let i = 0; i < 120; i++) { const a = Rr() * 6.28, d = Math.sqrt(Rr()) * R * 0.5; const p = sph(0.008 + Rr() * 0.006, gm[i % 5], [Math.cos(a) * d, -R * 0.88 + Rr() * 0.02 + d * 0.2, Math.sin(a) * d], [1, 0.7, 1]); g.add(p); }
  // little plant
  const pl = new THREE.MeshStandardMaterial({ color: 0x2fa84f, roughness: 0.6 });
  for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.12 + i * 0.015, 4, 8), pl); b.position.set(-0.1 + i * 0.008, -R * 0.72 + 0.04, -0.08); b.rotation.z = (i - 2) * 0.18; g.add(b); }
  g.userData.bottom = -R * Math.cos(0.42); g.userData.waterY = wl;
  return g;
}

// ---------- living room table set ----------
export function room(makeStage, { shadowSize = 1.5 } = {}) {
  const scene = makeStage({ shadowSize, sunDir: [-2, 6, 4], sun: 2.5 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x7fb2e0); u.mid.value.set(0x9cc4ea); u.horizon.value.set(0xbcd6ef); u.floorC.value.set(0x8aa6c4);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(14, 5), new THREE.MeshStandardMaterial({ color: 0x5b8fd0, roughness: 0.9 })); wall.position.set(0, 2.5, -1.4); wall.receiveShadow = true; scene.add(wall);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: woodTexture(3), color: 0xc08a5a, roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.001; fl.receiveShadow = true; scene.add(fl);
  const tm = new THREE.MeshStandardMaterial({ map: woodTexture(9), color: 0xe0b080, roughness: 0.45 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.8), tm); top.position.y = 0.78; scene.add(top);
  for (const x of [-0.72, 0.72]) for (const z of [-0.32, 0.32]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.025, 0.76, 12), tm); l.position.set(x, 0.38, z); scene.add(l); }
  // window light patch + picture frames on the wall
  const frameM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  const art = [0xffd23a, 0xff6a5a, 0x39e27a];
  art.forEach((c, i) => { const f = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.03), frameM); f.position.set(-0.6 + i * 0.6, 1.55 + (i % 2) * 0.12, -1.38); scene.add(f); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.26), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); p.position.set(f.position.x, f.position.y, -1.36); scene.add(p); });
  // lamp
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff1c8, emissive: 0xffd890, emissiveIntensity: 0.6 });
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.2, 24, 1, true), lampM); lamp.position.set(0.55, 1.25, -0.15); scene.add(lamp);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8), new THREE.MeshStandardMaterial({ color: 0x333333 })); pole.position.set(0.55, 1.0, -0.15); scene.add(pole);
  shadow(scene); fl.castShadow = false; wall.castShadow = false;
  scene.userData.tableY = 0.805;
  return scene;
}

// ---------- rectangular lab tank (outside view) ----------
export function tank(w = 0.8, h = 0.45, d = 0.4) {
  const g = new THREE.Group();
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff4ff, roughness: 0.02, transparent: true, opacity: 0.15, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const water = new THREE.MeshPhysicalMaterial({ color: 0x4fb8f0, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false });
  const gb = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glass); gb.position.y = h / 2; gb.renderOrder = 3; g.add(gb);
  const wb = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h * 0.85, d * 0.98), water); wb.position.y = h * 0.425; wb.renderOrder = 2; g.add(wb);
  const frameM = new THREE.MeshStandardMaterial({ color: 0x1b1f26, roughness: 0.4, metalness: 0.3 });
  for (const y of [0, h]) for (const z of [-d / 2, d / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.02, 0.02), frameM); b.position.set(0, y, z); g.add(b); }
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.02, h, 0.02), frameM); b.position.set(x, h / 2, z); g.add(b); }
  const Rr = rng(7); const cols = [0xd9c7a0, 0xb8a27a, 0xe8dcc0];
  for (let i = 0; i < 90; i++) { const p = sph(0.01 + Rr() * 0.008, new THREE.MeshStandardMaterial({ color: cols[i % 3], roughness: 0.8 }), [(Rr() - 0.5) * w * 0.95, 0.012, (Rr() - 0.5) * d * 0.95], [1, 0.6, 1]); g.add(p); }
  return g;
}

// ---------- inside-the-tank stage (looking at the back wall at z = 0) ----------
export function tankInside(makeStage) {
  const scene = makeStage({ shadowSize: 0.6, sunDir: [-1, 6, 3], sun: 2.2 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x8fe0ff); u.mid.value.set(0x2fa6e0); u.horizon.value.set(0x1a7fc0); u.floorC.value.set(0x155f96);
  scene.fog = new THREE.FogExp2(0x2a8ccc, 0.6);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ color: 0x2e7fb8, roughness: 0.7 })); back.position.set(0, 0.6, -0.02); back.receiveShadow = true; scene.add(back);
  const Rr = rng(11); const cols = [0xd9c7a0, 0xb8a27a, 0xe8dcc0, 0x9a8a70];
  const gm = cols.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 }));
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ color: 0xc8b48c, roughness: 0.9 })); bed.rotation.x = -Math.PI / 2; bed.position.y = 0; bed.receiveShadow = true; scene.add(bed);
  for (let i = 0; i < 260; i++) { const p = sph(0.008 + Rr() * 0.01, gm[i % 4], [(Rr() - 0.5) * 1.4, 0.004, Rr() * 0.7], [1, 0.6, 1]); p.receiveShadow = true; scene.add(p); }
  const pl = new THREE.MeshStandardMaterial({ color: 0x2fa84f, roughness: 0.6 });
  const plants = [];
  for (const [x, z, n] of [[-0.42, 0.08, 6], [0.45, 0.12, 5], [-0.3, 0.3, 4]]) { const k = new THREE.Group(); k.position.set(x, 0, z); for (let i = 0; i < n; i++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.2 + (i % 3) * 0.07, 4, 8), pl); b.position.set((i - n / 2) * 0.02, 0.12, 0); b.rotation.z = (i - n / 2) * 0.12; k.add(b); } scene.add(k); plants.push(k); }
  const N = 160, pos = new Float32Array(N * 3), base = []; for (let i = 0; i < N; i++) base.push([(Rr() - 0.5) * 1.6, Rr() * 0.8, Rr() * 0.8, Rr() * 6]);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.004, color: 0xe6f6ff, transparent: true, opacity: 0.6, depthWrite: false })));
  scene.userData.tankUpdate = (t) => {
    for (let i = 0; i < N; i++) { const b = base[i]; pos[i * 3] = b[0] + Math.sin(t * 0.4 + b[3]) * 0.02; pos[i * 3 + 1] = (b[1] + t * 0.03) % 0.8; pos[i * 3 + 2] = b[2]; }
    geo.attributes.position.needsUpdate = true; plants.forEach((k, i) => k.rotation.z = 0.1 * Math.sin(t * 1.1 + i));
  };
  shadow(scene); bed.castShadow = false; back.castShadow = false;
  return scene;
}

// ---------- lever on the back wall (pivot at origin, knob up), with a light and a feeder ----------
export function leverRig() {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.02), new THREE.MeshStandardMaterial({ color: 0xdfe5ea, metalness: 0.6, roughness: 0.3 })); plate.position.set(0, 0, 0.01); g.add(plate);
  const arm = new THREE.Group(); arm.position.set(0, -0.02, 0.03); g.add(arm);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.9, roughness: 0.2 })); stick.position.y = 0.07; arm.add(stick);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xff2a3a, roughness: 0.2, clearcoat: 1 })); knob.position.y = 0.145; arm.add(knob);
  arm.rotation.x = 0.35;
  const lightM = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff3b3b, emissiveIntensity: 1.2 });
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.018, 20, 14), lightM); light.position.set(0.055, 0.075, 0.025); g.add(light);
  // feeder tube above
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 20, 1, true), new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })); tube.position.set(-0.12, 0.35, 0.05); g.add(tube);
  const pelM = new THREE.MeshStandardMaterial({ color: 0x8a4a1a, roughness: 0.6 });
  const pellets = []; for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), pelM); g.add(p); pellets.push(p); }
  g.press = (k) => { arm.rotation.x = 0.35 - 0.7 * k; };
  g.setLight = (on) => { lightM.color.setHex(on ? 0x39e27a : 0xff3b3b); lightM.emissive.setHex(on ? 0x39e27a : 0xff3b3b); };
  g.feed = (ft) => { pellets.forEach((p, i) => { const lt = ft - i * 0.04; p.visible = lt > 0; const y = 0.2 - Math.min(0.5, lt * 0.35 + lt * lt * 0.2); p.position.set(-0.12 + Math.sin(i * 2.3) * 0.03 + lt * 0.05 * Math.sin(i), Math.max(-0.38, y), 0.06 + Math.cos(i * 1.7) * 0.03); }); };
  g.knob = knob; g.arm = arm;
  return shadow(g);
}

// ---------- wall clock (face +z), radius 1 ----------
export function clock(window = [0, 1]) {
  const g = new THREE.Group();
  const face = canvasTex(512, 512, (c) => {
    c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill();
    c.fillStyle = 'rgba(57,226,122,0.85)'; c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 232, -Math.PI / 2 + window[0] / 12 * Math.PI * 2, -Math.PI / 2 + window[1] / 12 * Math.PI * 2); c.fill();
    c.fillStyle = '#111'; c.font = 'bold 64px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); }
  });
  const rimM = new THREE.MeshStandardMaterial({ color: 0x1f2a3a, roughness: 0.4, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 0.18, 64), rimM); body.rotation.x = Math.PI / 2; g.add(body);
  const f = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ map: face, roughness: 0.5 })); f.position.z = 0.091; g.add(f);
  const handM = new THREE.MeshStandardMaterial({ color: 0x111111 });
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = 0.11; g.add(hh, mh);
  const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.02), handM); h1.position.y = 0.22; hh.add(h1);
  const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.02), handM); m1.position.y = 0.36; mh.add(m1);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.25, 16).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xff3b3b })));
  g.setHours = (h) => { hh.rotation.z = -h / 12 * Math.PI * 2; mh.rotation.z = -h * Math.PI * 2; };
  return shadow(g);
}

// ---------- colour card ----------
export function card(color, w = 0.12, h = 0.16) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.012), new THREE.MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.15 }));
  return shadow(new THREE.Group().add(m));
}

// ---------- desk calendar with flipping pages (face +z) ----------
export function calendar() {
  const g = new THREE.Group();
  const pages = ['MONTH 1', 'MONTH 2', 'MONTH 3', 'MONTH 4'].map((txt, i) => canvasTex(256, 300, (c) => {
    c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 300); c.fillStyle = '#e0262e'; c.fillRect(0, 0, 256, 70);
    c.fillStyle = '#fff'; c.font = 'bold 40px sans-serif'; c.textAlign = 'center'; c.fillText(txt, 128, 50);
    c.fillStyle = '#222'; c.font = 'bold 22px sans-serif'; for (let d = 0; d < 30; d++) c.fillText(String(d + 1), 26 + (d % 7) * 34, 110 + Math.floor(d / 7) * 40);
  }));
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.04), new THREE.MeshStandardMaterial({ color: 0x2b2f38 })); base.position.y = 0.15; g.add(base);
  const sheets = pages.map((tx, i) => { const piv = new THREE.Group(); piv.position.set(0, 0.29, 0.022 + (3 - i) * 0.0015); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.27), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.8, side: THREE.DoubleSide })); m.position.y = -0.135; piv.add(m); g.add(piv); return piv; });
  for (let i = 0; i < 2; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.003, 8, 16), new THREE.MeshStandardMaterial({ color: 0xc0c6cc, metalness: 0.9, roughness: 0.2 })); r.position.set(-0.05 + i * 0.1, 0.292, 0.025); g.add(r); }
  g.flip = (n) => { sheets.forEach((s, i) => { const k = Math.min(1, Math.max(0, n - i)); s.rotation.x = -k * Math.PI * 0.95; s.visible = k < 1; }); };
  return shadow(g);
}
// fish food flakes
export function flakes(n = 30, seed = 3) {
  const R = rng(seed); const g = new THREE.Group(); const cols = [0xff6a3a, 0xffc040, 0x8a4a1a];
  const list = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.006 + R() * 0.004, 6), new THREE.MeshStandardMaterial({ color: cols[i % 3], side: THREE.DoubleSide, roughness: 0.7 })); g.add(m); list.push([m, R(), R(), R()]); }
  g.list = list; return g;
}
