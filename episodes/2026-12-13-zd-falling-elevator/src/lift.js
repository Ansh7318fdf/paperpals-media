import * as THREE from 'three';
import { rng } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const box = (w, h, d, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };

let _con;
function concreteTex() {
  if (_con) return _con;
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const R = rng(5);
  g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const v = 130 + R() * 60; g.fillStyle = `rgba(${v},${v + 4},${v + 10},0.35)`; g.fillRect(R() * 256, R() * 256, 1 + R() * 3, 1 + R() * 3); }
  g.fillStyle = 'rgba(60,64,70,0.35)'; g.fillRect(0, 0, 256, 3); g.fillRect(0, 0, 3, 256);
  _con = new THREE.CanvasTexture(c); _con.wrapS = _con.wrapT = THREE.RepeatWrapping; _con.colorSpace = THREE.SRGBColorSpace; return _con;
}
function labelTex(text, bg = '#ffd83a', fg = '#111') {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128); g.fillStyle = fg; g.font = 'bold 84px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 128, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const FLOOR_H = 3.2;
// shaft along +y from y=0 (pit) to floors*FLOOR_H; open toward +z; rails on the side walls (x = +-RX)
export const SW = 2.4, SD = 2.3, RX = 1.12;
export function shaft(floors = 16) {
  const g = new THREE.Group(); const H = floors * FLOOR_H + 4;
  const t = concreteTex().clone(); t.needsUpdate = true; t.repeat.set(2, H / 2.5);
  const wall = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, color: 0xd6d8dc });
  g.add(box(SW + 0.4, H, 0.2, wall, 0, H / 2, -SD / 2 - 0.1));
  for (const s of [1, -1]) g.add(box(0.2, H, SD + 0.2, wall, s * (SW / 2 + 0.1), H / 2, 0));
  g.add(box(SW + 0.4, 0.3, SD + 0.2, wall, 0, -0.15, 0));
  // rails
  const steel = new THREE.MeshStandardMaterial({ color: 0x8b9199, metalness: 0.85, roughness: 0.35 });
  for (const s of [1, -1]) { g.add(box(0.06, H, 0.14, steel, s * (RX + 0.04), H / 2, 0)); g.add(box(0.03, H, 0.04, steel, s * RX, H / 2, 0)); }
  // floor beams + door openings marks + numbers
  const beam = new THREE.MeshStandardMaterial({ color: 0x5b6068, roughness: 0.6, metalness: 0.3 });
  for (let f = 0; f < floors; f++) {
    const y = f * FLOOR_H + 0.1;
    g.add(box(SW, 0.16, 0.12, beam, 0, y, -SD / 2 + 0.06));
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshStandardMaterial({ map: labelTex(String(f + 1)), roughness: 0.6 }));
    lab.position.set(-0.55, y + 1.6, -SD / 2 + 0.01); g.add(lab);
  }
  // buffers in the pit
  const yel = new THREE.MeshStandardMaterial({ color: 0xf2c230, roughness: 0.5 });
  for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 20), yel); b.position.set(s * 0.5, 0.25, 0); g.add(b); }
  // pit floor for ripple
  const pit = new THREE.Mesh(new THREE.PlaneGeometry(SW, SD), new THREE.MeshStandardMaterial({ color: 0x8e939a, roughness: 0.9 }));
  pit.rotation.x = -Math.PI / 2; pit.position.y = 0.005; g.add(pit); g.userData.pit = pit;
  // top: machine + sheave wheel
  const top = H - 1.2;
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 40), new THREE.MeshStandardMaterial({ color: 0x3a3e45, metalness: 0.8, roughness: 0.35 }));
  wheel.rotation.x = Math.PI / 2; wheel.rotation.z = Math.PI / 2; wheel.position.set(0, top, 0); g.add(wheel); g.userData.wheel = wheel; g.userData.top = top;
  const motor = box(0.8, 0.7, 0.9, new THREE.MeshStandardMaterial({ color: 0x2f6fd0, roughness: 0.5, metalness: 0.3 }), 0.75, top + 0.2, -0.3); g.add(motor);
  g.add(box(SW, 0.2, SD, beam, 0, top + 0.75, 0));
  return shadow(g);
}

// cabin: origin at floor centre, open front (+z). Cable hitch at (0, 2.55, 0)
export function cabin() {
  const g = new THREE.Group();
  const panel = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd1, metalness: 0.9, roughness: 0.28, clearcoat: 0.3 });
  const floorM = new THREE.MeshStandardMaterial({ color: 0x3b3f46, roughness: 0.8 });
  const W = 1.8, D = 1.7, H = 2.3;
  g.add(box(W, 0.1, D, floorM, 0, -0.05, 0));
  g.add(box(W, 0.08, D, panel, 0, H + 0.04, 0));
  g.add(box(W, H, 0.06, panel, 0, H / 2, -D / 2));
  for (const s of [1, -1]) g.add(box(0.06, H, D, panel, s * W / 2, H / 2, 0));
  // vertical brushed lines
  const line = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.4 });
  for (let i = -3; i <= 3; i++) g.add(box(0.012, H, 0.01, line, i * 0.25, H / 2, -D / 2 + 0.035));
  // handrail
  const rail = new THREE.MeshStandardMaterial({ color: 0xe6c36a, metalness: 1, roughness: 0.25 });
  g.add(box(W - 0.2, 0.04, 0.04, rail, 0, 0.95, -D / 2 + 0.1));
  // button panel
  g.add(box(0.03, 0.6, 0.25, new THREE.MeshStandardMaterial({ color: 0x24272c, roughness: 0.4 }), W / 2 - 0.04, 1.25, 0.55));
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), new THREE.MeshStandardMaterial({ color: 0xffe08a, emissive: 0xffc040, emissiveIntensity: i === 2 ? 1.5 : 0.3 })); b.rotation.z = Math.PI / 2; b.position.set(W / 2 - 0.06, 1.05 + (i % 3) * 0.12, 0.5 + Math.floor(i / 3) * 0.1); g.add(b); }
  // ceiling light
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.03, 0.6), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff4dd, emissiveIntensity: 0.9 }));
  lamp.position.set(0, H - 0.02, 0); g.add(lamp); g.userData.lamp = lamp;
  const pl = new THREE.PointLight(0xfff0dd, 0.8, 4, 1.5); pl.position.set(0, H - 0.1, 0.8); g.add(pl); g.userData.light = pl;
  // crosshead on top + hitch
  const dark = new THREE.MeshStandardMaterial({ color: 0x40454c, metalness: 0.7, roughness: 0.4 });
  g.add(box(W + 0.3, 0.16, 0.22, dark, 0, H + 0.4, 0));
  for (const s of [1, -1]) g.add(box(0.14, 0.6, 0.2, dark, s * (W / 2 + 0.1), H + 0.1, 0));
  g.add(box(0.4, 0.12, 0.3, dark, 0, H + 0.53, 0));
  // safety brake shoes (move with userData.brake 0..1)
  const red = new THREE.MeshStandardMaterial({ color: 0xd62a2a, roughness: 0.5, metalness: 0.3 });
  const shoes = [];
  for (const s of [1, -1]) { const sh = box(0.16, 0.45, 0.34, red, s * (W / 2 + 0.16), 0.15, 0.3); g.add(sh); shoes.push([sh, s]); }
  g.setBrake = (k) => shoes.forEach(([sh, s]) => { sh.position.x = s * (W / 2 + 0.16 + 0.1 * k); });
  g.userData.hitch = new THREE.Vector3(0, H + 0.6, 0); g.userData.H = H; g.userData.W = W;
  shadow(g); lamp.castShadow = false;
  return g;
}

// steel cables between two y levels; set(n, yBottom, yTop, snapK) ; per-cable color override
export function cables(n = 6) {
  const g = new THREE.Group(); const list = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 10), new THREE.MeshStandardMaterial({ color: 0x6d737b, metalness: 0.9, roughness: 0.35 }));
    m.castShadow = true; g.add(m); list.push(m);
  }
  g.list = list;
  g.set = (yb, yt, x0 = 0, z0 = 0) => list.forEach((m, i) => {
    const x = x0 + (i - (n - 1) / 2) * 0.06;
    m.position.set(x, (yb + yt) / 2, z0); m.scale.set(1, Math.max(0.001, yt - yb), 1);
  });
  return g;
}

export function arrow3(color, len) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * len, 0.08 * len, len * 0.7, 16), m); s.position.y = len * 0.35; g.add(s);
  const h = new THREE.Mesh(new THREE.ConeGeometry(0.2 * len, len * 0.32, 20), m); h.position.y = len * 0.84; g.add(h); return g;
}
