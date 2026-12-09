import * as THREE from 'three';
import { rng, glowTexture } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

// ---------- space backdrop ----------
export function spaceStage(makeStage) {
  const scene = makeStage({ shadowSize: 5, sun: 2.4, sunDir: [-5, 4, 6] });
  scene.children.filter(c => c.isMesh && c.material.isShadowMaterial).forEach(c => c.visible = false);
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x03050c); u.mid.value.set(0x060a18); u.horizon.value.set(0x0b1430); u.floorC.value.set(0x03050c);
  const R = rng(17), N = 1600, p = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const v = V(R() - 0.5, R() - 0.5, R() - 0.5).normalize().multiplyScalar(60); p.set([v.x, v.y, v.z], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.12, color: 0xffffff, map: glowTexture(), transparent: true, depthWrite: false, toneMapped: false }));
  scene.add(stars);
  return scene;
}

// ---------- Earth with a quarter cut away (open wedge faces the -x/-z quadrant) and a tunnel through the poles ----------
export function earthCut(R = 3) {
  const g = new THREE.Group();
  const surf = canvasTex(1024, 512, (x, w, h) => {
    x.fillStyle = '#1f6fc4'; x.fillRect(0, 0, w, h);
    const r = rng(5);
    for (let k = 0; k < 9; k++) { // continents
      const cx = r() * w, cy = h * (0.2 + r() * 0.6), s = 40 + r() * 90;
      for (let i = 0; i < 70; i++) { x.fillStyle = r() < 0.75 ? '#3f9a4a' : '#c9b277'; x.beginPath(); x.ellipse(cx + (r() - 0.5) * s * 2.2, cy + (r() - 0.5) * s, 10 + r() * s * 0.5, 8 + r() * s * 0.35, r() * 3, 0, 7); x.fill(); }
    }
    x.fillStyle = '#eef6ff'; x.fillRect(0, 0, w, 28); x.fillRect(0, h - 28, w, 28);
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.35})`; x.beginPath(); x.ellipse(r() * w, r() * h, 20 + r() * 50, 4 + r() * 8, 0, 0, 7); x.fill(); }
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64, 0, Math.PI * 1.5), new THREE.MeshStandardMaterial({ map: surf, roughness: 0.6, metalness: 0.0, side: THREE.DoubleSide }));
  g.add(shell);
  const layers = canvasTex(1024, 1024, (x, w, h) => {
    const cx = w / 2, cy = h / 2, s = w / 2;
    const ring = (r, c0, c1) => { const gr = x.createRadialGradient(cx, cy, r * s * 0.55, cx, cy, r * s); gr.addColorStop(0, c0); gr.addColorStop(1, c1); x.fillStyle = gr; x.beginPath(); x.arc(cx, cy, r * s, 0, 7); x.fill(); };
    ring(1.0, '#b2431c', '#6b3b22');       // crust edge + mantle
    ring(0.97, '#e0632a', '#b2431c');      // mantle
    ring(0.55, '#ffb030', '#f07a20');      // outer core
    ring(0.19, '#fff6c8', '#ffd24a');      // inner core
    x.fillStyle = '#5a3a24'; x.beginPath(); x.arc(cx, cy, s, 0, 7); x.arc(cx, cy, s * 0.975, 0, 7, true); x.fill('evenodd');
    x.fillStyle = '#0c0a0a'; x.fillRect(cx - 7, 0, 14, h); // the tunnel
  });
  const capM = new THREE.MeshStandardMaterial({ map: layers, roughness: 0.8, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: layers, emissiveIntensity: 0.35 });
  const f1 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.999, 96, Math.PI / 2, Math.PI), capM); g.add(f1);
  const f2 = new THREE.Mesh(new THREE.CircleGeometry(R * 0.999, 96, Math.PI / 2, Math.PI), capM); f2.rotation.y = -Math.PI / 2; g.add(f2);
  // tunnel mouths at both poles
  const holeM = new THREE.MeshBasicMaterial({ color: 0x050505 });
  for (const s of [1, -1]) { const h = new THREE.Mesh(new THREE.CircleGeometry(0.06, 20), holeM); h.position.y = s * R * 1.001; h.rotation.x = -s * Math.PI / 2; g.add(h); }
  const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.04, 64, 32), new THREE.MeshBasicMaterial({ color: 0x6fb6ff, transparent: true, opacity: 0.12, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
  g.add(atm);
  g.userData = { R };
  return g;
}

// ---------- rocky tunnel interior (vertical), scroll(offset) streams the walls ----------
export function tunnel(radius = 1.4, len = 40) {
  const g = new THREE.Group();
  const tex = canvasTex(512, 1024, (x, w, h) => {
    const r = rng(23);
    x.fillStyle = '#6b4a34'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = r(); x.fillStyle = v < 0.4 ? `rgba(40,25,18,${0.5 * r()})` : v < 0.75 ? `rgba(150,105,70,${0.45 * r()})` : `rgba(90,60,40,${0.6 * r()})`; x.beginPath(); x.ellipse(r() * w, r() * h, 4 + r() * 18, 3 + r() * 10, r() * 3, 0, 7); x.fill(); }
    for (let y = 0; y < h; y += 64 + Math.floor(r() * 60)) { x.fillStyle = `rgba(30,18,12,${0.5})`; x.fillRect(0, y, w, 3 + r() * 6); }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(3, len / 6);
  const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 3, roughness: 0.95, side: THREE.BackSide, emissive: 0xff5a10, emissiveIntensity: 0 });
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 48, 1, true), mat); g.add(tube);
  // glowing seams (layer boundaries) that rush past
  const seamM = new THREE.MeshBasicMaterial({ color: 0xffa040, toneMapped: false, transparent: true, opacity: 0.0 });
  const seams = []; for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.995, 0.03, 6, 64), seamM); s.rotation.x = Math.PI / 2; g.add(s); seams.push(s); }
  const light = new THREE.PointLight(0xffd0a0, 6, 12, 1.5); g.add(light);
  g.scroll = (off, heat = 0) => {
    tex.offset.y = off / 6; mat.emissiveIntensity = heat * 0.55;
    seams.forEach((s, i) => { s.position.y = ((i * 5 + off) % 40) - 20; });
    seamM.opacity = 0.2 + heat * 0.8; light.color.setRGB(1, 0.85 - heat * 0.35, 0.7 - heat * 0.5);
  };
  g.userData = { light, mat };
  return g;
}

// ---------- grassy (or sandy) ground with a round hole ----------
export function holeGround(kind = 'grass', r = 1.1) {
  const g = new THREE.Group();
  const col = kind === 'grass' ? 0x5aa848 : 0xe2c98e;
  const ground = new THREE.Mesh(new THREE.RingGeometry(r, 60, 96, 1), new THREE.MeshStandardMaterial({ color: col, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.1, 12, 64), new THREE.MeshStandardMaterial({ color: 0x7a5236, roughness: 0.9 })); rim.rotation.x = Math.PI / 2; g.add(rim);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 12, 48, 12, true), new THREE.MeshStandardMaterial({ color: 0x4a3222, roughness: 1, side: THREE.BackSide }));
  shaft.position.y = -6; g.add(shaft);
  const pos = shaft.geometry.attributes.position, colr = [];
  for (let i = 0; i < pos.count; i++) { const k = Math.max(0, Math.min(1, (pos.getY(i) + 6) / 12)); colr.push(k * k, k * k, k * k); }
  shaft.geometry.setAttribute('color', new THREE.Float32BufferAttribute(colr, 3)); shaft.material.vertexColors = true;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color: 0x000000 })); bottom.rotation.x = -Math.PI / 2; bottom.position.y = -11.9; g.add(bottom);
  // a few rocks / tufts around
  const R = rng(kind === 'grass' ? 3 : 8);
  const tuftM = new THREE.MeshStandardMaterial({ color: kind === 'grass' ? 0x3f8a34 : 0xc8a86a, roughness: 0.9 });
  for (let i = 0; i < 40; i++) { const a = R() * 7, d = r + 0.4 + R() * 6; const m = new THREE.Mesh(new THREE.ConeGeometry(0.05 + R() * 0.08, 0.15 + R() * 0.25, 5), tuftM); m.position.set(Math.cos(a) * d, 0.08, Math.sin(a) * d); g.add(m); }
  const rockM = new THREE.MeshStandardMaterial({ color: 0x8a8378, roughness: 0.9 });
  for (let i = 0; i < 10; i++) { const a = R() * 7, d = r + 0.5 + R() * 4; const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1 + R() * 0.2, 0), rockM); m.position.set(Math.cos(a) * d, 0.05, Math.sin(a) * d); g.add(m); }
  shadow(g); shaft.castShadow = false;
  return g;
}

// ---------- crust block cutaway with a drilling rig and a thin borehole ----------
export function crustBlock(W = 10, H = 8, D = 4) {
  const g = new THREE.Group();
  const strata = canvasTex(512, 512, (x, w, h) => {
    const cols = ['#6f9a4a', '#8a6a48', '#a7825a', '#7c5a40', '#9a6c4a', '#6e4a36', '#8c4a30', '#a2502c'];
    let y = 0; const r = rng(31);
    x.fillStyle = '#5a8a3a'; x.fillRect(0, 0, w, 10); y = 10;
    for (let i = 1; y < h; i++) { const hh = 30 + r() * 60; x.fillStyle = cols[i % cols.length]; x.fillRect(0, y, w, hh); for (let k = 0; k < 120; k++) { x.fillStyle = `rgba(0,0,0,${0.12 * r()})`; x.fillRect(r() * w, y + r() * hh, 3 + r() * 10, 2); } y += hh; }
    const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,80,0,0)'); gr.addColorStop(1, 'rgba(255,80,0,0.45)'); x.fillStyle = gr; x.fillRect(0, 0, w, h);
  });
  const sideM = new THREE.MeshStandardMaterial({ map: strata, roughness: 0.9 });
  const topM = new THREE.MeshStandardMaterial({ color: 0x5aa848, roughness: 0.95 });
  const blk = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), [sideM, sideM, topM, sideM, sideM, sideM]); blk.position.y = -H / 2; g.add(blk);
  // borehole on the front face
  const depth = H * 0.4;
  const holeM = new THREE.MeshBasicMaterial({ color: 0xff7a20, toneMapped: false });
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, depth, 8), holeM); hole.position.set(0, -depth / 2, D / 2 + 0.01); g.add(hole);
  // rig (lattice tower)
  const rig = new THREE.Group(); rig.position.set(0, 0, D / 2 - 0.4); g.add(rig);
  const steel = new THREE.MeshStandardMaterial({ color: 0xd94a2a, metalness: 0.4, roughness: 0.5 });
  const Ht = 1.6, b = 0.35;
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, Ht * 1.01, 6), steel); leg.position.set(sx * b * 0.55, Ht / 2, sz * b * 0.55); leg.rotation.set(sz * 0.1, 0, -sx * 0.1); rig.add(leg); }
  for (let i = 1; i < 6; i++) { const y = i * Ht / 6, w = b * (1.1 - i * 0.14); const bar = new THREE.Mesh(new THREE.TorusGeometry(w * 0.78, 0.012, 4, 4), steel); bar.rotation.set(Math.PI / 2, 0, Math.PI / 4); bar.position.y = y; rig.add(bar); }
  const shed = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.5), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.7 })); shed.position.set(0.8, 0.175, 0); rig.add(shed);
  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.02), steel); flag.position.y = Ht + 0.1; rig.add(flag);
  shadow(g);
  g.userData = { hole, depth, rig, H, D, W };
  return g;
}

// drill bit
export function drillBit() {
  const g = new THREE.Group();
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc8ccd2, metalness: 1, roughness: 0.3 });
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 6, 24), steel); pipe.position.y = 3.3; g.add(pipe);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 0.5, 24), steel); head.position.y = 0.25; g.add(head);
  for (let i = 0; i < 3; i++) { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 12), new THREE.MeshPhysicalMaterial({ color: 0x8a8e96, metalness: 1, roughness: 0.35 })); cone.rotation.x = Math.PI; const a = i * 2.094; cone.position.set(Math.cos(a) * 0.15, -0.1, Math.sin(a) * 0.15); g.add(cone); }
  shadow(g);
  return g;
}
