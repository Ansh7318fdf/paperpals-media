import * as THREE from 'three';
import { rng, woodTexture } from './textures.js';

export const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const sph = (r, mat, pos = [0, 0, 0], scl = [1, 1, 1]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 22), mat); m.position.set(...pos); m.scale.set(...scl); return m; };
const canvasTex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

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

// ---------- floor tiles ----------
let _tile;
export function tileMat(rep = 8) {
  _tile = _tile || canvasTex(256, 256, (g, w) => {
    g.fillStyle = '#9aa3ab'; g.fillRect(0, 0, w, w);
    const R = rng(4);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) {
      g.fillStyle = (x + y) % 2 ? '#f1eee6' : '#3f8f9a'; g.fillRect(x * 128 + 3, y * 128 + 3, 122, 122);
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(120,110,100,${R() * 0.08})`; g.fillRect(x * 128 + 3 + R() * 118, y * 128 + 3 + R() * 118, 2 + R() * 6, 2 + R() * 6); }
    }
  });
  const t = _tile.clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
  return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2 });
}
export function kitchen(makeStage, { shadowSize = 2.5, sunDir = [-2, 6, 4] } = {}) {
  const scene = makeStage({ shadowSize, sunDir, sun: 2.4 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0xe8c79a); u.mid.value.set(0xeed3ad); u.horizon.value.set(0xe9c99c); u.floorC.value.set(0xd9b88c);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), tileMat(12)); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.001; fl.receiveShadow = true; scene.add(fl);
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf2b25c, roughness: 0.85 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), wallM); wall.position.set(0, 2, -2.2); wall.receiveShadow = true; scene.add(wall);
  const cabM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }), topM = new THREE.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.3, metalness: 0.1 });
  const handM = new THREE.MeshStandardMaterial({ color: 0xb8bec6, metalness: 0.9, roughness: 0.25 });
  for (let i = -3; i <= 3; i++) {
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.86, 0.6), cabM); c.position.set(i * 0.6, 0.43, -1.9); scene.add(c);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.02), handM); h.position.set(i * 0.6, 0.75, -1.59); scene.add(h);
    const uc = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.7, 0.35), cabM); uc.position.set(i * 0.6, 1.95, -2.02); scene.add(uc);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.05, 0.64), topM); top.position.set(0, 0.885, -1.9); scene.add(top);
  // fridge
  const fr = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.9, 0.7), new THREE.MeshStandardMaterial({ color: 0xdfe5ea, metalness: 0.5, roughness: 0.3 })); fr.position.set(2.6, 0.95, -1.85); scene.add(fr);
  shadow(scene); fl.castShadow = false;
  return scene;
}

// ---------- foods (real size, metres) ----------
export function watermelon(R = 0.11, T = 0.03) {
  const g = new THREE.Group();
  const flesh = new THREE.MeshPhysicalMaterial({ color: 0xff3a4a, roughness: 0.35, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.4, sheenColor: new THREE.Color(0xff9aa0) });
  const white = new THREE.MeshStandardMaterial({ color: 0xe9f5c8, roughness: 0.5 });
  const rind = new THREE.MeshPhysicalMaterial({ color: 0x1f8a2e, roughness: 0.35, clearcoat: 0.5 });
  const seedM = new THREE.MeshPhysicalMaterial({ color: 0x15100c, roughness: 0.2, clearcoat: 1 });
  const half = (r, t, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, t, 64, 1, false, -Math.PI / 2, Math.PI), m); c.rotation.x = Math.PI / 2; return c; };
  g.add(half(R, T * 1.02, rind), half(R * 0.93, T * 1.06, white), half(R * 0.88, T * 1.1, flesh));
  const Rr = rng(2);
  for (let i = 0; i < 14; i++) {
    const a = -Math.PI / 2 + 0.25 + Rr() * (Math.PI - 0.5), d = R * (0.3 + Rr() * 0.45);
    for (const s of [1, -1]) { const sd = sph(R * 0.035, seedM, [d * Math.sin(a), -d * Math.cos(a), s * T * 0.56], [0.7, 1.2, 0.35]); sd.rotation.z = a; g.add(sd); }
  }
  // shift so the arc (rind) is at the bottom, flat edge on top -> rotate group so flat side up
  return shadow(g);
}
export function bread(S = 0.11) {
  const sh = new THREE.Shape();
  sh.moveTo(-0.45, -0.5); sh.lineTo(0.45, -0.5); sh.lineTo(0.45, 0.2);
  sh.absarc(0.25, 0.25, 0.25, -0.2, Math.PI * 0.95, false); sh.absarc(-0.25, 0.25, 0.25, Math.PI * 0.05, Math.PI * 1.2, false); sh.lineTo(-0.45, -0.5);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 24 });
  geo.translate(0, 0, -0.06); geo.scale(S, S, S);
  const crumb = canvasTex(128, 128, (g, w) => { g.fillStyle = '#f4dfb0'; g.fillRect(0, 0, w, w); const R = rng(8); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(190,150,90,${R() * 0.35})`; g.beginPath(); g.arc(R() * w, R() * w, 1 + R() * 3, 0, 7); g.fill(); } }, [8, 8]);
  const m = new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: crumb, roughness: 0.9 }), new THREE.MeshStandardMaterial({ color: 0xb06a2a, roughness: 0.7 })]);
  return shadow(new THREE.Group().add(m));
}
export function gummy(S = 0.025, color = 0x2ad14a) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.88, sheen: 0.5, sheenColor: new THREE.Color(0xffffff) });
  const g = new THREE.Group();
  g.add(sph(0.5, m, [0, 0.5, 0], [0.9, 1.05, 0.7]));            // body
  g.add(sph(0.4, m, [0, 1.25, 0], [1, 0.9, 0.8]));             // head
  for (const s of [1, -1]) {
    g.add(sph(0.15, m, [s * 0.3, 1.58, 0], [1, 1, 0.6]));       // ears
    g.add(sph(0.2, m, [s * 0.5, 0.75, 0.05], [0.8, 1.2, 0.7])); // arms
    g.add(sph(0.22, m, [s * 0.3, 0.08, 0.1], [0.9, 0.7, 1.1]));  // feet
  }
  g.add(sph(0.12, m, [0, 1.15, 0.3], [1.2, 0.8, 0.8]));          // snout
  g.scale.setScalar(S); return shadow(new THREE.Group().add(g));
}

// ---------- cartoon germs: rod bacteria with eyes ----------
export function germs(n = 40, { seed = 3, size = 0.006, color = 0x5be35b } = {}) {
  const R = rng(seed); const g = new THREE.Group(); const list = [];
  const bodyM = new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.7, emissive: color, emissiveIntensity: 0.25 });
  const bodyM2 = bodyM.clone(); bodyM2.color.setHex(0x9be33b); bodyM2.emissive.setHex(0x9be33b);
  const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff }), eyeB = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const bodyGeo = new THREE.CapsuleGeometry(1, 1.6, 6, 14), eyeGeo = new THREE.SphereGeometry(0.42, 12, 10), pupGeo = new THREE.SphereGeometry(0.22, 10, 8);
  for (let i = 0; i < n; i++) {
    const s = new THREE.Group(); const b = new THREE.Mesh(bodyGeo, i % 3 ? bodyM : bodyM2); b.rotation.z = Math.PI / 2; b.castShadow = true; s.add(b);
    for (const k of [1, -1]) { const e = new THREE.Mesh(eyeGeo, eyeW); e.position.set(0.45 * k, 0.35, 0.75); s.add(e); const p = new THREE.Mesh(pupGeo, eyeB); p.position.set(0.45 * k, 0.38, 1.1); s.add(p); }
    s.scale.setScalar(size * (0.75 + R() * 0.5)); g.add(s);
    list.push({ m: s, a: R(), b: R(), c: R(), d: R(), ph: R() * 6.28 });
  }
  g.list = list; return g;
}
// wiggle a germ in place
export function wiggle(gm, t) { gm.m.rotation.set(Math.sin(t * 7 + gm.ph) * 0.25, gm.a * 6.28 + Math.sin(t * 2 + gm.ph) * 0.4, Math.sin(t * 9 + gm.ph) * 0.15); }

// ---------- stopwatch (face along +z), radius 1 ----------
export function stopwatch() {
  const g = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xd6dbe0, metalness: 0.95, roughness: 0.18 });
  const face = canvasTex(512, 512, (c, w) => {
    c.fillStyle = '#fbfbf7'; c.beginPath(); c.arc(256, 256, 256, 0, 7); c.fill();
    c.strokeStyle = '#222'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 220 : 196; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 240, 256 - Math.cos(a) * 240); c.stroke(); }
    c.fillStyle = '#e0262e'; c.beginPath(); c.moveTo(256, 256); c.arc(256, 256, 186, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 / 12); c.fill();
    c.fillStyle = '#111'; c.font = 'bold 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.fillText(String(i * 5 || 60), 256 + Math.sin(a) * 150, 256 - Math.cos(a) * 150); }
  });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.34, 64), steel); body.rotation.x = Math.PI / 2; g.add(body);
  const f = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshStandardMaterial({ map: face, roughness: 0.4 })); f.position.z = 0.171; g.add(f);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.02, 48, 16, 0, Math.PI * 2, 0, 0.35), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0, transparent: true, opacity: 0.12, clearcoat: 1 })); glass.rotation.x = Math.PI / 2; glass.position.z = -0.78; g.add(glass);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.3, 24), steel); crown.position.y = 1.25; g.add(crown);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xe0262e, roughness: 0.3 })); btn.position.y = 1.44; g.add(btn);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 12, 30), steel); ring.position.y = 1.62; g.add(ring);
  const hand = new THREE.Group(); hand.position.z = 0.2; g.add(hand);
  const hm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.9, 0.02), new THREE.MeshStandardMaterial({ color: 0xe0262e })); hm.position.y = 0.38; hand.add(hm);
  hand.add(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 20).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x111111 })));
  g.setSeconds = s => { hand.rotation.z = -s / 60 * Math.PI * 2; };
  return shadow(g);
}

// ---------- floor samples for the lab ----------
export function sample(kind, size = 0.3) {
  let mat;
  if (kind === 'steel') mat = new THREE.MeshStandardMaterial({ color: 0xc9ced4, metalness: 0.95, roughness: 0.28 });
  else if (kind === 'tile') mat = tileMat(1.5);
  else if (kind === 'wood') { const t = woodTexture(5); t.repeat?.set?.(1, 1); mat = new THREE.MeshStandardMaterial({ map: t, color: 0xd9a066, roughness: 0.6 }); }
  else mat = new THREE.MeshStandardMaterial({ map: canvasTex(128, 128, (g, w) => { g.fillStyle = '#5a6fb0'; g.fillRect(0, 0, w, w); const R = rng(9); for (let i = 0; i < 2000; i++) { const v = R(); g.fillStyle = `rgba(${v > 0.5 ? 140 : 40},${v > 0.5 ? 160 : 60},${v > 0.5 ? 230 : 120},0.5)`; g.fillRect(R() * w, R() * w, 1.5, 1.5); } }, [3, 3]), roughness: 1 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(size, kind === 'carpet' ? 0.03 : 0.02, size), mat); m.position.y = kind === 'carpet' ? 0.015 : 0.01;
  return shadow(new THREE.Group().add(m));
}
export function labTable(makeStage) {
  const scene = makeStage({ shadowSize: 1.4, sunDir: [-2, 6, 3], sun: 2.5 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0xdfe9f2); u.mid.value.set(0xe8f0f6); u.horizon.value.set(0xf2f6f9); u.floorC.value.set(0xcfd8e0);
  const top = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 1.1), new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.35 })); top.position.y = 0.87; scene.add(top);
  const leg = new THREE.MeshStandardMaterial({ color: 0x7b8794, metalness: 0.7, roughness: 0.3 });
  for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.84, 0.05), leg); l.position.set(x, 0.42, z); scene.add(l); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ color: 0xb9c6d2, roughness: 0.6 })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.001; fl.receiveShadow = true; scene.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshStandardMaterial({ color: 0xe4ecf3, roughness: 0.9 })); wall.position.set(0, 2, -1.6); scene.add(wall);
  // shelves with flasks for a lab feel
  const glassM = new THREE.MeshPhysicalMaterial({ color: 0xbfe8ff, roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1 });
  const liq = [0x5be35b, 0x3ab0ff, 0xff5a7a, 0xffd23a];
  for (let i = 0; i < 6; i++) {
    const x = -1.0 + i * 0.4; const fl1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.09, 0.22, 24), glassM); fl1.position.set(x, 1.65, -1.45); scene.add(fl1);
    const lq = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 0.1, 24), new THREE.MeshStandardMaterial({ color: liq[i % 4], emissive: liq[i % 4], emissiveIntensity: 0.3, roughness: 0.2 })); lq.position.set(x, 1.59, -1.45); scene.add(lq);
  }
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.03, 0.25), new THREE.MeshStandardMaterial({ color: 0xffffff })); shelf.position.set(0, 1.525, -1.47); scene.add(shelf);
  const ST = top.position.y + 0.03;
  shadow(scene); fl.castShadow = false; scene.userData.tableY = ST;
  return scene;
}
// water droplet
export function droplet(r = 0.004) { return new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, roughness: 0.02, transparent: true, opacity: 0.55, clearcoat: 1, ior: 1.33, emissive: 0x2a6a9a, emissiveIntensity: 0.15 })); }
