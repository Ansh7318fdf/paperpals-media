import * as THREE from 'three';
import { rng } from './textures.js';
import { materials } from './materials.js';
import { makeHuman } from './human.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };

// dark space stage: no ground, black/blue sky, stars that follow the camera
export function spaceStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 3, sunDir: opts.sunDir ?? [-5, 3, 4], sun: opts.sun ?? 3.0 });
  scene.children.forEach(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const u = scene.userData.sky.material.uniforms;
  u.top.value.set(0x010208); u.mid.value.set(0x03060f); u.horizon.value.set(0x07102a); u.floorC.value.set(0x03060f);
  scene.environmentIntensity = 0.55;
  const st = stars(opts.nStars ?? 1600); scene.add(st); scene.userData.stars = st;
  return scene;
}
let _dot;
function dotTex() {
  if (_dot) return _dot;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); _dot = new THREE.CanvasTexture(c); return _dot;
}
export function stars(n = 1600, seed = 4) {
  const R = rng(seed); const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(70);
    pos.set([v.x, v.y, v.z], i * 3); const b = 0.4 + R() * R() * 2.2; const w = R();
    col.set([b * (0.85 + 0.15 * w), b * 0.92, b * (1.1 - 0.2 * w)], i * 3);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const p = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.55, map: dotTex(), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, sizeAttenuation: true }));
  p.frustumCulled = false; p.renderOrder = -9; return p;
}
// call each frame: stars stay "at infinity"
export function pinStars(scene, camera) { scene.userData.stars.position.copy(camera.position); }

// ---------- Earth ----------
let _earth, _cloud;
function earthTex() {
  if (_earth) return _earth;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  const R = rng(12);
  g.fillStyle = '#1f5fb8'; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(20,70,150,${0.2 + R() * 0.3})`; g.beginPath(); g.arc(R() * 1024, R() * 512, 30 + R() * 90, 0, 7); g.fill(); }
  // continents: blobby clusters
  const conts = [[200, 180, 1], [330, 330, 0.8], [560, 170, 1.2], [600, 320, 0.9], [820, 200, 1.1], [880, 360, 0.6]];
  for (const [cx, cy, s] of conts) for (let i = 0; i < 26; i++) {
    const x = cx + (R() - 0.5) * 170 * s, y = cy + (R() - 0.5) * 110 * s, r = (18 + R() * 36) * s;
    g.fillStyle = R() < 0.7 ? `rgb(${60 + R() * 30},${130 + R() * 40},${60 + R() * 20})` : `rgb(${170 + R() * 30},${145 + R() * 25},${90 + R() * 20})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  g.fillStyle = '#eef4fa'; g.fillRect(0, 0, 1024, 26); g.fillRect(0, 490, 1024, 22);
  _earth = new THREE.CanvasTexture(c); _earth.colorSpace = THREE.SRGBColorSpace; return _earth;
}
function cloudTex() {
  if (_cloud) return _cloud;
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d'); const R = rng(31);
  for (let i = 0; i < 260; i++) { const x = R() * 1024, y = R() * 512; g.fillStyle = `rgba(255,255,255,${0.12 + R() * 0.3})`; g.beginPath(); g.ellipse(x, y, 20 + R() * 70, 6 + R() * 16, (R() - 0.5) * 0.6, 0, 7); g.fill(); }
  _cloud = new THREE.CanvasTexture(c); _cloud.colorSpace = THREE.SRGBColorSpace; return _cloud;
}
export function earth(r = 30) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 96, 64), new THREE.MeshStandardMaterial({ map: earthTex(), roughness: 0.75, metalness: 0 })); g.add(s);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(r * 1.012, 96, 64), new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, depthWrite: false, roughness: 1 })); g.add(cl);
  const atm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 64, 48), new THREE.ShaderMaterial({
    uniforms: {}, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); gl_FragColor = vec4(vec3(0.35,0.65,1.0)*f*1.6, f); }`,
  })); g.add(atm);
  g.userData.clouds = cl; return g;
}

// ---------- astronaut: casual body re-dressed in a white suit ----------
export function astronaut() {
  const h = makeHuman('casual'); const M = materials();
  const suit = new THREE.MeshPhysicalMaterial({ color: 0xf1f2f4, roughness: 0.62, sheen: 0.4, clearcoat: 0.1 });
  const grey = new THREE.MeshStandardMaterial({ color: 0x8d939c, roughness: 0.5, metalness: 0.3 });
  h.root.traverse(o => { if (o.isMesh) { if (o.material === M.shirt || o.material === M.jeans) o.material = suit; else if (o.material === M.shoe) o.material = grey; } });
  // gloves: recolor fist meshes on wrists
  for (const k of ['lWr', 'rWr']) h.j[k].traverse(o => { if (o.isMesh && o.material === M.skin) o.material = grey; });
  // helmet bubble + gold visor rim + collar
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.19, 48, 32), new THREE.MeshPhysicalMaterial({ color: 0xcfe8ff, roughness: 0.02, metalness: 0.1, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false }));
  helm.position.set(0, 0.04, 0.01); helm.renderOrder = 3; h.j.head.add(helm);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 16, 40), grey); ring.rotation.x = Math.PI / 2; ring.position.y = 0.36; h.j.chest.add(ring);
  // backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.48, 0.18), suit); pack.position.set(0, 0.2, -0.2); h.j.chest.add(pack);
  const pk2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.2), grey); pk2.position.set(0, 0.45, -0.2); h.j.chest.add(pk2);
  // chest control box + flag patch
  const cb = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.06), grey); cb.position.set(0, 0.12, 0.17); h.j.chest.add(cb);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.02, 12), new THREE.MeshStandardMaterial({ color: [0xff3b3b, 0x39e27a, 0xffd83a][i], emissive: [0xff3b3b, 0x39e27a, 0xffd83a][i], emissiveIntensity: 0.6 })); b.rotation.x = Math.PI / 2; b.position.set(-0.05 + i * 0.05, 0.12, 0.205); h.j.chest.add(b); }
  shadow(h.root); helm.castShadow = false;
  return h;
}

// ---------- flame (stacked additive cones), update(t, strength) ----------
export function flame() {
  const g = new THREE.Group(); const parts = [];
  const cols = [0xff4a10, 0xff9a20, 0xffe08a];
  cols.forEach((c, i) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(0.16 - i * 0.04, 0.6 - i * 0.14, 24, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    m.position.y = (0.6 - i * 0.14) / 2; g.add(m); parts.push(m);
  });
  // logs
  const wood = materials().woodDark;
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 12), wood); l.rotation.set(Math.PI / 2, i * 2.1, 0.25); l.position.y = 0.02; g.add(l); }
  g.update = (t, s) => {
    parts.forEach((m, i) => { const f = 1 + 0.12 * Math.sin(t * 17 + i * 2) + 0.08 * Math.sin(t * 29 + i); m.scale.set(s * (1 + 0.05 * Math.sin(t * 11 + i)), Math.max(0.001, s * f), s); m.position.y = m.geometry.parameters.height / 2 * s * f; m.material.opacity = 0.85 * Math.min(1, s * 1.5); m.rotation.y = t * (1 + i); });
  };
  return g;
}
// O2 molecule: two red spheres
export function o2(scale = 1) {
  const g = new THREE.Group(); const m = new THREE.MeshPhysicalMaterial({ color: 0xff3b3b, roughness: 0.25, clearcoat: 0.8 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 24, 16), m); b.position.x = s * 0.035; g.add(b); }
  g.scale.setScalar(scale); return shadow(g);
}

// ---------- cut-away cartridge (case along +y), powder grains with oxidizer specks ----------
export function cartridge() {
  const g = new THREE.Group(); const M = materials();
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xe0b34a, metalness: 1, roughness: 0.28, clearcoat: 0.5 });
  // half case (cut open toward +z)
  const pts = [[0.0, 0], [0.105, 0], [0.105, 0.03], [0.098, 0.04], [0.1, 0.06], [0.1, 0.6]].map(([r, y]) => new THREE.Vector2(r, y));
  const cs = new THREE.Mesh(new THREE.LatheGeometry(pts, 48, Math.PI * 0.5, Math.PI * 1.0), brass);
  cs.material.side = THREE.DoubleSide; g.add(cs);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0, p.x - 0.01), p.y)), 48, Math.PI * 0.5, Math.PI), new THREE.MeshStandardMaterial({ color: 0x8a6a2a, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide }));
  g.add(inner);
  // bullet on top (copper)
  const bp = [[0, 0], [0.1, 0], [0.1, 0.12], [0.085, 0.22], [0.05, 0.3], [0, 0.33]].map(([r, y]) => new THREE.Vector2(r, y));
  const bl = new THREE.Mesh(new THREE.LatheGeometry(bp, 48), M.copper); bl.position.y = 0.55; g.add(bl);
  // primer
  const pr = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 24), new THREE.MeshStandardMaterial({ color: 0xb0b4ba, metalness: 1, roughness: 0.3 })); pr.position.y = -0.002; g.add(pr);
  // grains
  const R = rng(8); const grainM = new THREE.MeshStandardMaterial({ color: 0x2c2f2a, roughness: 0.7 });
  const oxM = new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2a1a, emissiveIntensity: 0.0, roughness: 0.4 });
  const ox = [];
  for (let i = 0; i < 220; i++) {
    const a = Math.PI * 0.5 + R() * Math.PI, r = Math.sqrt(R()) * 0.085, y = 0.03 + R() * 0.5;
    const isOx = R() < 0.28;
    const m = new THREE.Mesh(isOx ? new THREE.SphereGeometry(0.011, 10, 8) : new THREE.CylinderGeometry(0.011, 0.011, 0.02, 8), isOx ? oxM : grainM);
    m.position.set(Math.sin(a) * r, y, Math.cos(a) * r); m.rotation.set(R() * 3, R() * 3, R() * 3); g.add(m); if (isOx) ox.push(m);
  }
  g.userData.oxMat = oxM; g.userData.ox = ox;
  return shadow(g);
}

// ---------- space station (Almaz-like): long cylinder + panels + cannon on the belly ----------
export function station() {
  const g = new THREE.Group();
  const hull = new THREE.MeshPhysicalMaterial({ color: 0xd8dadc, metalness: 0.5, roughness: 0.45, clearcoat: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a3d42, metalness: 0.6, roughness: 0.4 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.35 });
  const panelM = new THREE.MeshPhysicalMaterial({ color: 0x1b3d8f, metalness: 0.4, roughness: 0.25, clearcoat: 1, emissive: 0x081a40, emissiveIntensity: 0.4 });
  const cyl = (r1, r2, h, m, x) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 40), m); c.rotation.z = Math.PI / 2; c.position.x = x; g.add(c); return c; };
  cyl(2.0, 2.0, 6, hull, 0); cyl(1.4, 2.0, 2.0, hull, 4); cyl(1.4, 1.4, 4, gold, 7); cyl(1.0, 1.4, 1.2, hull, 9.6); cyl(0.6, 0.6, 1, dark, 10.6);
  cyl(2.05, 2.05, 0.2, dark, -1.5); cyl(2.05, 2.05, 0.2, dark, 1.5); cyl(1.8, 2.0, 1.5, dark, -3.7);
  for (const s of [1, -1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 3), dark); arm.position.set(1.5, 0, s * 3.4); g.add(arm);
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.06, 6.5), panelM); p.position.set(1.5, 0, s * 8.0); g.add(p);
    for (let i = -2; i <= 2; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.07, 0.05), dark); l.position.set(1.5, 0, s * 8.0 + i * 1.25); g.add(l); }
  }
  // cannon on the belly, barrel along +x
  const gun = new THREE.Group(); gun.position.set(3.2, -2.25, 0); g.add(gun);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.5, 0.8), dark); gun.add(base);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 2.6, 20), dark); barrel.rotation.z = Math.PI / 2; barrel.position.x = 1.7; gun.add(barrel);
  const brake = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.35, 20), dark); brake.rotation.z = Math.PI / 2; brake.position.x = 3.0; gun.add(brake);
  g.userData.muzzle = new THREE.Vector3(6.4, -2.25, 0);
  // red star
  const star = new THREE.Mesh(new THREE.CircleGeometry(0.5, 5), new THREE.MeshStandardMaterial({ color: 0xd61f1f, roughness: 0.5 })); star.position.set(-0.5, 0, 2.02); g.add(star);
  return shadow(g);
}
