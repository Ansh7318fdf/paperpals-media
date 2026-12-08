import * as THREE from 'three';
import { materials } from './materials.js';
import { glowTexture, rng } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };

// ---------- underwater stage ----------
export function seaStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: 4, sun: 2.0, sunDir: [-1.5, 8, 2.5], ...opts });
  const u = scene.userData.sky.material.uniforms;
  u.top.value.set(0x5fd0f5); u.mid.value.set(0x1f8fd0); u.horizon.value.set(0x0d5f9e); u.floorC.value.set(0x0b4c80);
  scene.fog = new THREE.FogExp2(0x1270b0, opts.fog ?? 0.075);
  const M = materials();
  const sand = new THREE.Mesh(new THREE.PlaneGeometry(80, 80, 64, 64), M.sand);
  const p = sand.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.04 * Math.sin(x * 2.1 + y * 0.7) + 0.03 * Math.sin(y * 3.3 - x)); }
  sand.geometry.computeVertexNormals();
  sand.rotation.x = -Math.PI / 2; sand.position.y = -0.03; sand.receiveShadow = true; scene.add(sand);
  // rocks + kelp for depth cues
  const R = rng(opts.seed ?? 5);
  const rockM = new THREE.MeshStandardMaterial({ color: 0x4f5d5a, roughness: 0.9 });
  const kelpM = new THREE.MeshStandardMaterial({ color: 0x2f7a46, roughness: 0.7 });
  const kelps = [];
  for (let i = 0; i < 14; i++) {
    const a = R() * Math.PI * 2, d = 3 + R() * 9;
    const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.25 + R() * 0.6, 0), rockM);
    r.position.set(Math.cos(a) * d, 0.05, Math.sin(a) * d); r.rotation.set(R(), R(), R()); r.scale.y = 0.6; scene.add(r);
    if (i % 2 === 0) {
      const k = new THREE.Group(); k.position.copy(r.position); scene.add(k);
      const h = 1.5 + R() * 2.5;
      for (let s = 0; s < 6; s++) { const seg = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, h / 6, 4, 8), kelpM); seg.position.y = (s + 0.5) * h / 6; k.add(seg); }
      k.userData.ph = R() * 6; kelps.push(k);
    }
  }
  shadow(scene);
  scene.userData.key.color.set(0xe8fbff);
  // marine snow
  const N = 500, pos = new Float32Array(N * 3), base = [];
  for (let i = 0; i < N; i++) base.push([(R() - 0.5) * 8, R() * 4, (R() - 0.5) * 8, R() * 10]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.012, color: 0xe6f6ff, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(snow);
  // god rays
  const rays = [];
  const rayTex = glowTexture();
  for (let i = 0; i < 5; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6 + R() * 0.8, 12), new THREE.MeshBasicMaterial({ map: rayTex, color: 0xbff0ff, transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.position.set(-3 + i * 1.6, 5, -3 - R() * 3); m.rotation.z = 0.25; m.userData.ph = R() * 6; scene.add(m); rays.push(m);
  }
  scene.userData.seaUpdate = (t, camera) => {
    for (let i = 0; i < N; i++) {
      const b = base[i];
      pos[i * 3] = b[0] + Math.sin(t * 0.3 + b[3]) * 0.1;
      pos[i * 3 + 1] = ((b[1] + t * 0.05) % 4);
      pos[i * 3 + 2] = b[2] + Math.cos(t * 0.25 + b[3]) * 0.1;
    }
    g.attributes.position.needsUpdate = true;
    for (const k of kelps) k.rotation.z = 0.12 * Math.sin(t * 0.9 + k.userData.ph);
    for (const r of rays) { r.material.opacity = 0.08 + 0.06 * Math.sin(t * 0.7 + r.userData.ph); if (camera) r.quaternion.copy(camera.quaternion), r.rotateZ(0.25); }
  };
  return scene;
}

// ---------- great white shark (nose along +x, length ~3.2 m) ----------
export function shark() {
  const M = materials();
  const L = 3.2, rows = 64, segs = 40;
  const R = (u) => { // u 0 tail .. 1 nose
    const a = Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * 0.42;
    return Math.max(0.025, a * (u > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.9) / 0.1, 2))) * 0.6 + 0.4 : 1));
  };
  const geo = new THREE.BufferGeometry(); const P = [], C = [], I = [];
  const top = new THREE.Color(0x6c7c8b), belly = new THREE.Color(0xf2f2ee);
  for (let i = 0; i <= rows; i++) {
    const u = i / rows, x = (u - 0.5) * L, r = R(u);
    const yc = (u > 0.75 ? (u - 0.75) * 0.25 : 0);
    for (let j = 0; j <= segs; j++) {
      const a = j / segs * Math.PI * 2, cy = Math.cos(a), sz = Math.sin(a);
      P.push(x, yc + cy * r * 1.0, sz * r * 0.86);
      const k = THREE.MathUtils.smoothstep(cy, -0.35, -0.05);
      const c = belly.clone().lerp(top, k); C.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < segs; j++) {
    const a = i * (segs + 1) + j, b = a + segs + 1; I.push(a, b, a + 1, b, b + 1, a + 1);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  geo.setIndex(I); geo.computeVertexNormals();
  const skinM = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.5, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  body.add(new THREE.Mesh(geo, skinM));
  const finShape = (pts) => { const s = new THREE.Shape(); s.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) s.lineTo(p[0], p[1]); return new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); };
  const finM = M.sharkTop;
  const dorsal = new THREE.Mesh(finShape([[0, 0], [0.55, 0], [0.12, 0.62], [-0.02, 0.55]]), finM);
  dorsal.position.set(-0.05, 0.34, -0.017); body.add(dorsal);
  for (const s of [1, -1]) {
    const pec = new THREE.Mesh(finShape([[0, 0], [0.42, 0], [-0.25, -0.62]]), finM);
    pec.position.set(0.45, -0.22, s * 0.3); pec.rotation.set(s * 0.9, 0, -0.15); body.add(pec);
    for (let k = 0; k < 5; k++) { const gill = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.15, 0.008), new THREE.MeshStandardMaterial({ color: 0x3e4a56, roughness: 0.8 })); gill.position.set(0.62 + k * 0.06, 0.0, s * 0.33); gill.rotation.x = s * 0.2; body.add(gill); }
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.038, 16, 12), M.sharkEye); eye.position.set(1.18, 0.12, s * 0.2); body.add(eye);
  }
  // tail (swings)
  const tail = new THREE.Group(); tail.position.set(-L * 0.47, 0.0, 0); body.add(tail);
  const tailFin = new THREE.Mesh(finShape([[0.1, 0], [-0.5, 0.72], [-0.32, 0.05], [-0.4, -0.5], [0.1, -0.02]]), finM);
  tailFin.position.z = -0.017; tail.add(tailFin);
  // mouth: dark cavity + teeth, lower jaw hinged under the head
  const MX = 1.06, MY = -0.2;
  const cavM = new THREE.MeshStandardMaterial({ color: 0x3a0c10, roughness: 0.8 });
  const cav = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), cavM); cav.scale.set(1.0, 0.4, 0.85); cav.position.set(MX + 0.1, MY + 0.06, 0); body.add(cav);
  const upperTeeth = new THREE.Group(); body.add(upperTeeth);
  const jaw = new THREE.Group(); jaw.position.set(MX - 0.05, MY, 0); body.add(jaw);
  const jawM = new THREE.Mesh(new THREE.SphereGeometry(0.3, 28, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skinM);
  jawM.scale.set(1.15, 0.38, 0.9); jawM.position.set(0.2, 0.02, 0); jaw.add(jawM);
  const gumL = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 8, 30, Math.PI), cavM); gumL.rotation.set(Math.PI / 2, 0, -Math.PI / 2); gumL.position.set(0.12, 0.02, 0); gumL.scale.set(1, 1.3, 1); jaw.add(gumL);
  const toothG = new THREE.ConeGeometry(0.02, 0.07, 6); const toothM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, emissive: 0x333333 });
  for (let k = 0; k < 13; k++) {
    const a = -Math.PI / 2 + (k / 12) * Math.PI; // around the U
    const tx = Math.cos(a) * 0.24 * 1.15, tz = Math.sin(a) * 0.24 * 0.9;
    const lo = new THREE.Mesh(toothG, toothM); lo.position.set(0.12 + tx * 0.95, 0.07, tz); jaw.add(lo);
    const up = new THREE.Mesh(toothG, toothM); up.rotation.z = Math.PI; up.position.set(MX + 0.08 + tx, MY - 0.03, tz); upperTeeth.add(up);
  }
  shadow(g);
  g.userData = { L, body, tail, jaw, mouth: new THREE.Vector3(MX + 0.3, MY - 0.05, 0) };
  g.swim = (t, speed = 1, open = 0) => {
    tail.rotation.y = Math.sin(t * 4 * speed) * 0.45;
    body.rotation.y = -Math.sin(t * 4 * speed - 0.8) * 0.05;
    jaw.rotation.z = -open * 0.75; cav.visible = open > 0.05; upperTeeth.visible = open > 0.05;
  };
  return g;
}

// ---------- bubbles from a point ----------
export function bubbles(n = 16, seed = 3) {
  const R = rng(seed); const g = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 });
  const b = []; for (let i = 0; i < n; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012 + R() * 0.018, 10, 8), m); g.add(s); b.push([s, R() * 3, (R() - 0.5) * 0.08, (R() - 0.5) * 0.08]); }
  g.update = (t) => { for (const [s, ph, dx, dz] of b) { const k = ((t + ph) % 3) / 3; s.position.set(dx + Math.sin(t * 5 + ph) * 0.02, k * 1.4, dz); s.visible = k > 0.02; } };
  return g;
}
