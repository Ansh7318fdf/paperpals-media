import * as THREE from 'three';
import { rng } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
let _win = null;
function windowsTexture() {
  if (_win) return _win;
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#c9bfae'; g.fillRect(0, 0, 256, 512);
  const R = rng(3);
  for (let y = 6; y < 512; y += 16) for (let x = 6; x < 256; x += 16) {
    const v = 40 + R() * 50; g.fillStyle = `rgb(${v * 0.7},${v * 0.85},${v + 30})`; g.fillRect(x, y, 9, 11);
  }
  g.fillStyle = 'rgba(255,255,255,0.10)'; for (let x = 0; x < 256; x += 32) g.fillRect(x, 0, 3, 512);
  _win = new THREE.CanvasTexture(c); _win.wrapS = _win.wrapT = THREE.RepeatWrapping; _win.colorSpace = THREE.SRGBColorSpace; _win.anisotropy = 4;
  return _win;
}
export function blockMat(w, h, tint = 0xffffff) {
  const t = windowsTexture().clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, w / 8), Math.max(1, h / 16));
  return new THREE.MeshStandardMaterial({ map: t, color: tint, roughness: 0.7, metalness: 0.05 });
}
export function box(w, h, d, mat, x, y, z) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y + h / 2, z); return m; }

// Art Deco skyscraper (about 381 m), base at origin
export function tower() {
  const g = new THREE.Group();
  const tiers = [[60, 25, 0], [44, 255, 25], [38, 40, 280], [30, 25, 320], [22, 20, 345]];
  for (const [w, h, y] of tiers) g.add(box(w, h, w * 0.8, blockMat(w, h, 0xf2ead8), 0, y, 0));
  // observation deck rim + spire
  const deck = box(24, 1.2, 20, new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.6, roughness: 0.4 }), 0, 365, 0); g.add(deck);
  const steel = new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 0.9, roughness: 0.25 });
  const sp1 = new THREE.Mesh(new THREE.CylinderGeometry(4, 7, 22, 16), steel); sp1.position.y = 377; g.add(sp1);
  const sp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 3, 40, 12), steel); sp2.position.y = 408; g.add(sp2);
  const sp3 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.5, 60, 8), steel); sp3.position.y = 458; g.add(sp3);
  // vertical deco fins
  const fin = new THREE.MeshStandardMaterial({ color: 0xe8dfcc, roughness: 0.6 });
  for (let i = -3; i <= 3; i++) for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.2, 255, 1.2), fin); f.position.set(i * 6, 25 + 127.5, s * 17.8); g.add(f); }
  return shadow(g);
}
// surrounding city blocks
export function city(seed = 7, R0 = 70, R1 = 600, n = 220) {
  const g = new THREE.Group(); const R = rng(seed);
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = R0 + Math.pow(R(), 0.7) * (R1 - R0);
    const w = 18 + R() * 30, h = 20 + Math.pow(R(), 2.2) * 180 * (1 - d / R1 * 0.5);
    const tint = [0xf0e6d6, 0xd8dde4, 0xe6d2bd, 0xc9d3dc][Math.floor(R() * 4)];
    g.add(box(w, h, w * (0.7 + R() * 0.6), blockMat(w, h, tint), Math.cos(a) * d, 0, Math.sin(a) * d));
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), new THREE.MeshStandardMaterial({ color: 0x6d7178, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; g.add(ground);
  // street grid lines
  const lineM = new THREE.MeshBasicMaterial({ color: 0x4a4e55 });
  for (let k = -12; k <= 12; k++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 3000), lineM); s.rotation.x = -Math.PI / 2; s.position.set(k * 75 + 37, 0, 0); g.add(s); const s2 = s.clone(); s2.rotation.z = Math.PI / 2; s2.position.set(0, 0.01, k * 75 + 37); g.add(s2); }
  return g;
}
// US penny: radius 9.5 mm, 1.52 mm thick. Face along +y.
let _coin = null;
function coinTex() {
  if (_coin) return _coin;
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(220, 200, 40, 256, 256, 256); gr.addColorStop(0, '#f6b07a'); gr.addColorStop(0.7, '#c66a35'); gr.addColorStop(1, '#8e4320');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(90,40,15,0.7)'; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 236, 0, Math.PI * 2); g.stroke();
  // profile silhouette (generic bust)
  g.fillStyle = 'rgba(120,55,22,0.55)'; g.beginPath(); g.ellipse(250, 230, 85, 110, -0.15, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.moveTo(170, 330); g.quadraticCurveTo(250, 300, 340, 340); g.lineTo(350, 400); g.lineTo(160, 400); g.fill();
  g.fillStyle = 'rgba(80,35,12,0.8)'; g.font = 'bold 44px serif'; g.textAlign = 'center';
  g.fillText('LIBERTY', 110, 300); g.fillText('2026', 400, 330);
  g.save(); g.translate(256, 256); for (let i = 0; i < 11; i++) { g.rotate(-0.13); } g.restore();
  g.font = 'bold 40px serif'; g.fillText('IN GOD WE TRUST', 256, 80);
  _coin = new THREE.CanvasTexture(c); _coin.colorSpace = THREE.SRGBColorSpace; return _coin;
}
export function penny(scale = 1) {
  const r = 0.0095 * scale, th = 0.0015 * scale;
  const face = new THREE.MeshPhysicalMaterial({ map: coinTex(), metalness: 0.95, roughness: 0.28, clearcoat: 0.3, color: 0xffffff });
  const edge = new THREE.MeshPhysicalMaterial({ color: 0xc56a36, metalness: 1, roughness: 0.3 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, th, 64), [edge, face, face]);
  const g = new THREE.Group(); g.add(m); return shadow(g);
}
// ballpoint pen, tip along -y, length 14 cm
export function pen() {
  const g = new THREE.Group();
  const body = new THREE.MeshPhysicalMaterial({ color: 0x1f4fd8, roughness: 0.25, clearcoat: 0.8 });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f4, roughness: 0.3, clearcoat: 0.6 });
  const metal = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.2 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.11, 6), white); b.position.y = 0.02; g.add(b);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.022, 24), body); cone.rotation.x = Math.PI; cone.position.y = -0.046; g.add(cone);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0012, 0.006, 12), metal); tip.rotation.x = Math.PI; tip.position.y = -0.06; g.add(tip);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.03, 24), body); cap.position.y = 0.075; g.add(cap);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.0022, 0.03, 0.0012), body); clip.position.set(0, 0.068, 0.0055); g.add(clip);
  return shadow(g);
}
export function leaf() {
  const s = new THREE.Shape(); s.moveTo(0, -0.05); s.quadraticCurveTo(0.035, 0, 0, 0.05); s.quadraticCurveTo(-0.035, 0, 0, -0.05);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshStandardMaterial({ color: 0xe0782a, roughness: 0.7, side: THREE.DoubleSide }));
  const g = new THREE.Group(); g.add(m); return shadow(g);
}
// sidewalk slab with cracks texture
export function sidewalk() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#b9b6b0'; g.fillRect(0, 0, 512, 512); const R = rng(9);
  for (let i = 0; i < 4000; i++) { const v = 150 + R() * 60; g.fillStyle = `rgba(${v},${v},${v - 5},0.35)`; g.fillRect(R() * 512, R() * 512, 2, 2); }
  g.strokeStyle = '#8d8a85'; g.lineWidth = 4; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
