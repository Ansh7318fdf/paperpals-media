import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { rng, glowTexture } from './textures.js';

const shadow = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } }); return o; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- stormy road stage ----------
export function stormStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 5, sun: opts.sun ?? 1.1, sunDir: [-3, 7, 3] });
  const u = scene.userData.sky.material.uniforms;
  u.top.value.set(0x141a24); u.mid.value.set(0x26303e); u.horizon.value.set(0x4a5668); u.floorC.value.set(0x2a3038);
  const fogC = new THREE.Color(0x3a4554);
  scene.fog = new THREE.FogExp2(fogC, opts.fog ?? 0.018);
  const hemi = scene.children.find(c => c.isHemisphereLight); hemi.intensity = 0.55;
  const key = scene.userData.key; key.color.set(0xbfd0ff);
  // road + grass
  const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 400), new THREE.MeshPhysicalMaterial({ color: 0x1e2126, roughness: 0.22, metalness: 0.15, clearcoat: 0.8, clearcoatRoughness: 0.15 }));
  road.rotation.x = -Math.PI / 2; road.rotation.z = Math.PI / 2; road.position.y = 0.005; road.receiveShadow = true; scene.add(road);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), new THREE.MeshStandardMaterial({ color: 0x2c4430, roughness: 0.95 }));
  grass.rotation.x = -Math.PI / 2; grass.receiveShadow = true; scene.add(grass);
  const lineM = new THREE.MeshStandardMaterial({ color: 0xf2f0e6, roughness: 0.4, emissive: 0x222222 });
  for (let x = -200; x < 200; x += 6) { const d = new THREE.Mesh(new THREE.BoxGeometry(3, 0.01, 0.15), lineM); d.position.set(x, 0.01, -1.8); scene.add(d); }
  for (const z of [4.3, -4.3]) { const e = new THREE.Mesh(new THREE.BoxGeometry(400, 0.012, 0.12), lineM); e.position.set(0, 0.01, z); scene.add(e); }
  // trees + poles for depth
  const R = rng(opts.seed ?? 4);
  const trunk = new THREE.MeshStandardMaterial({ color: 0x3b2a1e, roughness: 0.9 }), leafM = new THREE.MeshStandardMaterial({ color: 0x1f3b26, roughness: 0.9 });
  for (let i = 0; i < 70; i++) {
    const x = (R() - 0.5) * 300, side = R() < 0.5 ? 1 : -1, z = side * (8 + R() * 60);
    const h = 4 + R() * 6; const tg = new THREE.Group(); tg.position.set(x, 0, z);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.25, h * 0.4, 8), trunk); tr.position.y = h * 0.2; tg.add(tr);
    const cn = new THREE.Mesh(new THREE.ConeGeometry(h * 0.28, h * 0.8, 10), leafM); cn.position.y = h * 0.6; tg.add(cn);
    scene.add(tg);
  }
  const poleM = new THREE.MeshStandardMaterial({ color: 0x5a4a3a, roughness: 0.8 });
  for (let x = -120; x < 120; x += 24) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 8, 8), poleM); p.position.set(x, 4, -6.5); scene.add(p); }
  // storm clouds
  const cloudM = new THREE.MeshStandardMaterial({ color: 0x3a4250, roughness: 1, emissive: 0x0, fog: true });
  const clouds = new THREE.Group(); scene.add(clouds);
  for (let i = 0; i < 90; i++) {
    const s = new THREE.Mesh(new THREE.IcosahedronGeometry(6 + R() * 10, 2), cloudM);
    s.position.set((R() - 0.5) * 220, 42 + R() * 10, (R() - 0.5) * 220); s.scale.y = 0.45; clouds.add(s);
  }
  shadow(scene); road.castShadow = false; grass.castShadow = false;
  // rain
  const N = 2200, pos = new Float32Array(N * 6), base = [];
  for (let i = 0; i < N; i++) base.push([(R() - 0.5) * 16, R() * 12, (R() - 0.5) * 16, 8 + R() * 4]);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: 0xb8c8de, transparent: true, opacity: 0.35, depthWrite: false }));
  rain.frustumCulled = false; scene.add(rain);
  const sky0 = [0x141a24, 0x26303e, 0x4a5668].map(c => new THREE.Color(c));
  scene.userData.storm = {
    road, clouds, cloudM,
    update(t, center = V(0, 0, 0), flash = 0) {
      for (let i = 0; i < N; i++) {
        const b = base[i]; const y = 12 - ((b[1] + t * b[3]) % 12);
        const x = center.x + b[0], z = center.z + b[2];
        pos.set([x, center.y + y, z, x + 0.02, center.y + y + 0.35, z], i * 6);
      }
      rg.attributes.position.needsUpdate = true;
      hemi.intensity = 0.55 + flash * 2.6; key.intensity = (opts.sun ?? 1.1) + flash * 2;
      u.top.value.copy(sky0[0]).lerp(new THREE.Color(0x8fa6d6), flash * 0.6);
      u.mid.value.copy(sky0[1]).lerp(new THREE.Color(0xa9bbe6), flash * 0.6);
      u.horizon.value.copy(sky0[2]).lerp(new THREE.Color(0xc6d3f0), flash * 0.6);
      cloudM.emissive.setRGB(0.35 * flash, 0.4 * flash, 0.6 * flash);
      scene.fog.color.copy(fogC).lerp(new THREE.Color(0x8796b5), flash * 0.5);
    },
  };
  return scene;
}

// ---------- cartoon sedan, nose along +x, ground at y=0 ----------
export function car(color = 0xd8302f) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0x2a6cff, emissiveIntensity: 0 });
  const chrome = new THREE.MeshPhysicalMaterial({ color: 0xd8dce2, metalness: 1, roughness: 0.18 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1c1e22, roughness: 0.6 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x8fb8d8, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.22, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  const body = new THREE.Mesh(new RoundedBoxGeometry(4.3, 0.72, 1.8, 4, 0.22), paint); body.position.y = 0.74; g.add(body);
  const hood = new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.2, 1.7, 3, 0.08), paint); hood.position.set(1.45, 1.08, 0); hood.rotation.z = -0.08; g.add(hood);
  const trunkL = new THREE.Mesh(new RoundedBoxGeometry(0.9, 0.2, 1.7, 3, 0.08), paint); trunkL.position.set(-1.7, 1.08, 0); g.add(trunkL);
  // cabin glass (side profile trapezoid extruded across the car)
  const sh = new THREE.Shape(); sh.moveTo(0.95, 0); sh.lineTo(0.3, 0.66); sh.lineTo(-0.95, 0.66); sh.lineTo(-1.5, 0); sh.lineTo(0.95, 0);
  const gl = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false }), glass); gl.position.set(0, 1.1, -0.75); gl.renderOrder = 3; g.add(gl);
  // metal cage: roof + pillars + sills (glows in the "shell" shots)
  const cage = [];
  const roof = new THREE.Mesh(new RoundedBoxGeometry(1.4, 0.09, 1.62, 3, 0.04), paint); roof.position.set(-0.32, 1.79, 0); g.add(roof); cage.push(roof);
  const pillar = (a, b, z) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.BoxGeometry(0.09, d.length(), 0.08), paint); m.position.copy(a).add(b).multiplyScalar(0.5); m.position.z = z; m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); g.add(m); cage.push(m); return m; };
  for (const z of [0.77, -0.77]) {
    pillar(V(0.95, 1.1, 0), V(0.3, 1.78, 0), z); pillar(V(-0.3, 1.1, 0), V(-0.3, 1.78, 0), z); pillar(V(-1.5, 1.1, 0), V(-0.95, 1.78, 0), z);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 0.08), paint); sill.position.set(-0.28, 1.12, z); g.add(sill); cage.push(sill);
  }
  // lights, grille, mirrors, antenna
  const hl = new THREE.MeshStandardMaterial({ color: 0xfff6dd, emissive: 0xfff0c8, emissiveIntensity: 2.2 });
  const tl = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1a1a, emissiveIntensity: 1.5 });
  for (const z of [0.6, -0.6]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), hl); h.scale.set(0.5, 0.8, 1.3); h.position.set(2.13, 0.86, z); g.add(h);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.14, 0.36), tl); t.position.set(-2.15, 0.88, z); g.add(t);
    const mi = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.12, 0.12, 2, 0.04), paint); mi.position.set(0.72, 1.22, z * 1.55); g.add(mi);
  }
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.8), dark); grille.position.set(2.15, 0.72, 0); g.add(grille);
  const bump = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.16, 1.82, 2, 0.06), chrome); bump.position.set(2.17, 0.5, 0); g.add(bump);
  const bump2 = bump.clone(); bump2.position.x = -2.17; g.add(bump2);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.5, 6), chrome); ant.position.set(-0.8, 2.05, 0); ant.rotation.z = 0.25; g.add(ant);
  // seats + dashboard
  const seatM = new THREE.MeshStandardMaterial({ color: 0x2b2d33, roughness: 0.8 });
  for (const z of [0.4, -0.4]) { const s = new THREE.Mesh(new RoundedBoxGeometry(0.55, 0.12, 0.55, 2, 0.04), seatM); s.position.set(-0.05, 0.62, z); g.add(s); const bk = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.75, 0.52, 2, 0.04), seatM); bk.position.set(-0.36, 1.0, z); bk.rotation.z = 0.15; g.add(bk); }
  const dash = new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.22, 1.5, 2, 0.06), dark); dash.position.set(0.8, 1.05, 0); g.add(dash);
  const screenM = new THREE.MeshStandardMaterial({ color: 0x0a1a2a, emissive: 0x3aa0ff, emissiveIntensity: 1.6 });
  const scr = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.25), screenM); scr.position.set(0.59, 1.12, 0); scr.rotation.z = 0.3; g.add(scr);
  const wheelS = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), dark); wheelS.position.set(0.48, 1.08, 0.4); wheelS.rotation.y = Math.PI / 2; wheelS.rotation.x = 0.4; g.add(wheelS);
  // wheels
  const wheels = [];
  for (const x of [1.35, -1.35]) for (const z of [0.8, -0.8]) {
    const w = new THREE.Group(); w.position.set(x, 0.37, z); g.add(w);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.28, 32), rubber); tire.rotation.x = Math.PI / 2; w.add(tire);
    const tread = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 10, 32), rubber); tread.position.z = Math.sign(z) * 0.12; w.add(tread);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.29, 24), chrome); rim.rotation.x = Math.PI / 2; w.add(rim);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.2, 0.02), dark); sp.position.z = Math.sign(z) * 0.15; sp.rotation.z = k * Math.PI * 2 / 5; sp.position.x = Math.sin(-sp.rotation.z) * 0.1; sp.position.y = Math.cos(sp.rotation.z) * 0.1; w.add(sp); }
    w.userData = { tire, tread, x, z };
    wheels.push(w);
  }
  shadow(g); gl.castShadow = false;
  // current paths: roof -> pillar -> body side -> wheel -> ground
  const paths = [];
  for (const [x, z] of [[1.35, 0.8], [-1.35, 0.8], [1.35, -0.8], [-1.35, -0.8]]) {
    const sz = Math.sign(z), front = x > 0;
    paths.push([V(-0.3, 1.86, 0), V(front ? 0.3 : -0.95, 1.82, sz * 0.8), V(front ? 0.95 : -1.5, 1.12, sz * 0.84), V(x, 0.95, sz * 0.93), V(x, 0.74, sz * 0.96), V(x, 0.02, sz * 0.96)]);
  }
  g.userData = { paint, cage, wheels, paths, hl, tl, screenM, glass, roofTop: V(-0.3, 1.86, 0), antTop: V(-0.74, 2.3, 0) };
  return g;
}

// ---------- lightning bolt between two points; reveal(k) grows it from the top ----------
export function bolt(from, to, { seed = 1, jag = 0.12, branches = 4, width = 0.05 } = {}) {
  const R = rng(seed);
  const g = new THREE.Group();
  const mkPath = (a, b, depth, rough) => {
    let pts = [a.clone(), b.clone()];
    for (let d = 0; d < depth; d++) {
      const np = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p = pts[i], q = pts[i + 1], L = p.distanceTo(q);
        const m = p.clone().add(q).multiplyScalar(0.5).add(V((R() - 0.5), (R() - 0.5) * 0.3, (R() - 0.5)).multiplyScalar(L * rough));
        np.push(p, m);
      }
      np.push(pts[pts.length - 1]); pts = np;
    }
    return pts;
  };
  const core = new THREE.MeshBasicMaterial({ color: 0xeef6ff, toneMapped: false, transparent: true });
  const halo = new THREE.MeshBasicMaterial({ color: 0x6f9cff, toneMapped: false, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  const tubes = [];
  const add = (pts, w) => {
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1);
    const seg = pts.length * 3;
    const a = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, w, 6), core);
    const b = new THREE.Mesh(new THREE.TubeGeometry(curve, seg, w * 2.5, 8), halo);
    g.add(a, b); tubes.push([a, b, pts[0].y]);
  };
  const main = mkPath(from, to, 6, jag);
  add(main, width);
  for (let i = 0; i < branches; i++) {
    const k = Math.floor((0.1 + R() * 0.6) * main.length); const s = main[k];
    const L = from.distanceTo(to) * (0.1 + R() * 0.18);
    const e = s.clone().add(V((R() - 0.5) * 1.4, -0.8 - R() * 0.5, (R() - 0.5) * 1.4).normalize().multiplyScalar(L));
    add(mkPath(s, e, 4, jag * 2.5), width * 0.45);
  }
  g.userData = { main };
  g.reveal = (k, alpha = 1) => {
    tubes.forEach(([a, b], i) => {
      const f = i === 0 ? Math.min(1, k) : Math.max(0, Math.min(1, (k - 0.35) / 0.65));
      a.geometry.setDrawRange(0, Math.floor(a.geometry.index.count * f / 6) * 6);
      b.geometry.setDrawRange(0, Math.floor(b.geometry.index.count * f / 6) * 6);
    });
    core.opacity = alpha; halo.opacity = 0.35 * alpha; g.visible = alpha > 0.01 && k > 0;
  };
  g.reveal(1);
  return g;
}

// glowing pulses that run along polylines
export function pulses(paths, n = 4, color = 0x9fd0ff, size = 0.25) {
  const g = new THREE.Group(); const sp = [];
  const tex = glowTexture();
  for (const p of paths) for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
    s.scale.setScalar(size); g.add(s); sp.push([s, p, i / n]);
  }
  const lens = paths.map(p => { const L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + p[i].distanceTo(p[i - 1])); return L; });
  g.update = (t, speed = 1, alpha = 1, tail = 1) => {
    sp.forEach(([s, p, ph]) => {
      const L = lens[paths.indexOf(p)], tot = L[L.length - 1];
      let k = ((t * speed + ph) % 1);
      const d = k * tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
      const f = (d - L[i - 1]) / (L[i] - L[i - 1]);
      s.position.copy(p[i - 1]).lerp(p[i], f);
      s.material.opacity = alpha * (0.6 + 0.4 * Math.sin(k * Math.PI)) * (k < tail ? 1 : 0);
    });
  };
  return g;
}

// thin glowing line along a polyline (the shell highlight)
export function wire(pts, color = 0x6fb6ff, r = 0.02) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 8, r, 6), new THREE.MeshBasicMaterial({ color, toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  return m;
}

// glowing sun ball
export function sunBall(r = 2) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  const R = rng(9); x.fillStyle = '#ff9a1a'; x.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 2500; i++) { const v = R(); x.fillStyle = v > 0.5 ? `rgba(255,230,120,${0.25 * R()})` : `rgba(200,60,0,${0.25 * R()})`; x.beginPath(); x.arc(R() * 512, R() * 256, 2 + R() * 7, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ map: t, toneMapped: false }));
  return m;
}
