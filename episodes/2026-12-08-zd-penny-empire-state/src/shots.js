import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { tower, city, penny, pen, leaf, sidewalk } from './city.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 34.66;
export const CAPTIONS = [
  [0.16, 'If you dropped'], [0.64, 'a *penny*'], [1.2, 'from the top of'], [1.84, 'the *Empire State*'], [2.6, '*Building*'],
  [3.44, 'could it *kill*'], [4.16, 'someone below?'], [5.28, 'It falls almost'], [6.32, '*400 meters*'],
  [7.92, 'so a lot'], [8.4, 'of people think'], [9.04, 'it would hit'], [9.6, 'like a *bullet*'],
  [10.4, 'And *without air*'], [11.6, 'it really would'], [12.16, 'hit the ground'], [12.8, 'at nearly'], [13.55, '*200 mph*'],
  [14.96, 'But a penny'], [15.6, 'is *light* and *flat*'], [16.72, 'After about'], [17.4, '*15 meters*'],
  [18.48, '*air resistance*'], [19.3, 'stops it'], [19.76, 'from speeding up'], [20.88, 'So it just'],
  [21.36, '*flutters* down'], [22.1, 'like a *leaf*'], [23.2, 'at around'], [23.8, '*40 km/h*'],
  [25.52, 'If it hit you'], [26.48, 'it would feel'], [26.96, 'like a *flick*'], [27.68, 'on the forehead'],
  [28.56, 'But a *ballpoint*'], [29.44, '*pen*?'], [30.08, 'That can fall'], [30.8, 'like a *dart*'],
  [31.84, 'Now that could'], [32.64, 'actually be *dangerous*', 34.46],
];
export const FADES = [[14.78, 14.92, 14.98, 15.1]];
const counter = (to, dur, unit) => (lt) => `${Math.round(to * easeOut(Math.min(1, lt / dur)))} ${unit}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [6.2, 10.2, counter(381, 1.2, 'm'), 50, 12, 'big'],
  [9.6, 10.3, 'BULLET?', 70, 40, 'red'],
  [12.6, 14.9, counter(200, 1.4, 'MPH'), 50, 12, 'big red'],
  [11.0, 14.9, 'NO AIR', 26, 30, 'white'],
  [15.7, 16.6, '2.5 g', 50, 20, 'big'],
  [17.4, 20.8, 'TERMINAL VELOCITY', 50, 15, ''],
  [18.6, 20.8, 'AIR', 24, 32, 'white'], [18.9, 20.8, 'GRAVITY', 76, 66, 'red'],
  [23.6, 25.4, '~40 KM/H', 50, 17, 'big green'],
  [27.0, 28.5, 'FLICK!', 66, 22, 'white big'],
  [30.9, 32.5, '200+ KM/H', 50, 17, 'big red'],
  [32.7, 34.6, 'DANGEROUS', 50, 27, 'big red'],
];

const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
const DECK = 366.2;
function cityStage(makeStage, opts = {}) {
  const scene = makeStage({ shadowSize: opts.shadowSize ?? 4, sunDir: opts.sunDir ?? [-4, 6, 3], sun: 2.6 });
  scene.fog = new THREE.Fog(0xbfd8ef, opts.fogNear ?? 120, opts.fogFar ?? 1400);
  const tw = tower(); scene.add(tw); scene.add(city());
  scene.userData.sky.material.uniforms.horizon.value.set(0xcfe2f4);
  return scene;
}
// spin of a fluttering coin
function flutter(c, t, amp = 1) { c.rotation.set(Math.sin(t * 3.1) * 0.9 * amp + 0.3, t * 2.2, Math.cos(t * 2.4) * 0.7 * amp); }

// ============ 1: on the observation deck, the penny is let go ============
function shot1({ makeStage }) {
  const scene = cityStage(makeStage);
  const man = makeHuman('casual'); man.root.position.set(10.6, DECK, 1.0); man.root.rotation.y = Math.PI / 2 + 0.15; scene.add(man.root);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.05, 6), new THREE.MeshStandardMaterial({ color: 0x5c6168, metalness: 0.7, roughness: 0.4 }));
  rail.position.set(11.55, DECK + 0.52, 1.0); scene.add(rail);
  const p = penny(6); scene.add(p);
  const glint = glowSprite(0xfff0c0, 0.05); scene.add(glint);
  const c = cam(36); const TR = 3.25;
  return {
    scene, camera: c,
    update(t) {
      pose(man, t, { rSh: [-1.35, 0, -0.05], rEl: [-0.15, 0, 0], neck: [0.35, 0, 0], head: [0.15, 0, 0], spine: [0.1, 0, 0] });
      man.root.updateMatrixWorld(true);
      const hand = man.j.rWr.localToWorld(V(0, -0.07, 0.03));
      if (t < TR) { p.position.copy(hand); p.rotation.set(1.4, 0.2, 0); }
      else { const ft = t - TR; p.position.copy(hand).add(V(0.05 * ft, -4.9 * ft * ft * 0.6, 0)); flutter(p, ft * 2, 0.6); }
      glint.position.copy(p.position); glint.material.opacity = 0.5 + 0.4 * Math.sin(t * 6); glint.scale.setScalar(0.05);
      const k = easeInOut(range(t, 0, 5.15));
      const look = V(lerp(11.2, 11.6, k), DECK + lerp(1.45, 1.1, easeIn(range(t, TR, 5.15))), 1.0);
      const fol = easeInOut(range(t, TR, TR + 0.8));
      const tgt = V(lerp(11.3, 11.6, k), DECK + 0.9, 0.9).lerp(p.position, fol);
      place(c, [lerp(14.6, 13.9, k), DECK + lerp(2.9, 2.5, k), lerp(3.4, 2.9, k)], [tgt.x, tgt.y, tgt.z]);
      return { dof: { focus: c.position.distanceTo(V(11, DECK + 1.4, 1)), aperture: 0.003, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}
// ============ 2: riding down the facade with the falling penny ============
function shot2({ makeStage }) {
  const scene = cityStage(makeStage, { shadowSize: 30 });
  const p = penny(90); scene.add(p);
  const st = streak(0xfff0d0); scene.add(st);
  const c = cam(44);
  return {
    scene, camera: c,
    update(t) {
      const y = 340 - t * 58;
      p.position.set(31, y, 2); flutter(p, t * 3, 0.4);
      st.set(V(31, y + 1, 2), V(31, y + 14, 2), 0.25, 0.3);
      const s = shake(t, 0.4);
      place(c, [35 + s[0], y + 3 + s[1], 7], [29.5, y - 2, 0.5]);
      return { dof: { focus: c.position.distanceTo(p.position), aperture: 0.0008, maxblur: 0.006 }, bloom: 0.45 };
    },
  };
}
// ============ 3: no air: straight down, glowing red, speed counter ============
function shot3({ makeStage }) {
  const scene = cityStage(makeStage, { shadowSize: 30, fogFar: 900 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x1a2433); u.mid.value.set(0x2d3a4e); u.horizon.value.set(0x56647a);
  const p = penny(90); scene.add(p);
  const glow = glowSprite(0xff4a2a, 3); scene.add(glow);
  const st = streak(0xff6a3a); scene.add(st);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const y = 300 - 4.9 * (t + 1.5) * (t + 1.5) * 1.6;
      p.position.set(31, y, 2); p.rotation.set(Math.PI / 2, 0, 0);
      glow.position.copy(p.position); glow.material.opacity = 0.3 + 0.4 * smooth(range(t, 0.5, 3)); glow.scale.setScalar(2.5);
      st.set(V(31, y + 0.5, 2), V(31, y + 30, 2), 0.35, 0.7);
      const s = shake(t, 1.2 + t * 0.4);
      place(c, [35 + s[0], y + 3.2 + s[1], 6.5], [30, y - 2.5, 1]);
      return { dof: { focus: c.position.distanceTo(p.position), aperture: 0.0012, maxblur: 0.008 }, bloom: 0.9, exposure: 0.85 };
    },
  };
}
// ============ 4: macro: light and flat ============
function shot4({ makeStage }) {
  const scene = makeStage({ shadowSize: 0.5, sun: 3 });
  const p = penny(1); scene.add(p); p.position.set(0, 1.4, 0);
  const c = cam(30);
  return {
    scene, camera: c,
    update(t) {
      p.rotation.set(1.2 + Math.sin(t) * 0.2, t * 1.4, 0.2);
      place(c, [Math.sin(t * 0.4) * 0.06, 1.41, 0.07], [0, 1.4, 0]);
      return { dof: { focus: 0.07, aperture: 0.05, maxblur: 0.012 }, bloom: 0.7 };
    },
  };
}
// arrow helper (shaft + head), points along +y
function arrow3(color, len) {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.4 });
  const s = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * len, 0.08 * len, len * 0.7, 16), m); s.position.y = len * 0.35; g.add(s);
  const h = new THREE.Mesh(new THREE.ConeGeometry(0.2 * len, len * 0.32, 20), m); h.position.y = len * 0.84; g.add(h); return g;
}
// ============ 5: air resistance vs gravity ============
function shot5({ makeStage }) {
  const scene = makeStage({ shadowSize: 1, sun: 2.4 });
  const p = penny(4); scene.add(p);
  const up = arrow3(0x3ab0ff, 0.12), down = arrow3(0xff3b3b, 0.12); down.rotation.z = Math.PI; scene.add(up, down);
  const winds = []; for (let i = 0; i < 14; i++) { const s = streak(0xffffff); scene.add(s); winds.push(s); }
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const y = 1.4; p.position.set(0, y, 0); flutter(p, t * 1.5, 0.35);
      const k = smooth(range(t, 1.5, 2.6));
      up.position.set(-0.075, y - 0.02, 0.0); up.scale.setScalar(lerp(0.3, 0.75, k));
      down.position.set(0.075, y + 0.02, 0.0); down.scale.setScalar(0.75);
      winds.forEach((s, i) => { const x = -0.12 + (i % 7) * 0.04, z = (i < 7 ? -0.03 : 0.04); const ph = ((t * 1.6 + i * 0.37) % 1); const yy = y - 0.35 + ph * 0.7; s.set(V(x, yy, z), V(x, yy + 0.08, z), 0.0015, 0.5 * Math.sin(ph * Math.PI)); });
      const kk = easeInOut(range(t, 0, 4.2));
      place(c, [lerp(0.1, -0.05, kk), y + 0.06, lerp(0.58, 0.5, kk)], [0, y, 0]);
      return { dof: { focus: 0.55, aperture: 0.008, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 6: flutters down like a leaf ============
function shot6({ makeStage }) {
  const scene = cityStage(makeStage, { shadowSize: 3 });
  const p = penny(6); scene.add(p); const lf = leaf(); lf.scale.setScalar(1.6); scene.add(lf);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const y = 22 - t * 1.1;
      p.position.set(37 + Math.sin(t * 2.2) * 0.07, y, 37 + Math.cos(t * 1.7) * 0.04); flutter(p, t, 1.1);
      lf.position.set(37.1 + Math.sin(t * 1.6 + 1) * 0.06, y + 0.24, 36.97); lf.rotation.set(Math.sin(t * 2) * 0.9, t * 1.3, Math.cos(t * 1.5) * 0.8);
      const mid = V(37.05, y + 0.1, 37);
      place(c, [mid.x + 0.12, mid.y + 0.06, mid.z + 1.05], [mid.x, mid.y, mid.z]);
      return { dof: { focus: 0.95, aperture: 0.005, maxblur: 0.012 }, bloom: 0.45 };
    },
  };
}
// ============ 7: street: it bonks the forehead ============
function street(makeStage) {
  const scene = cityStage(makeStage, { shadowSize: 3, sunDir: [-3, 7, 5] });
  const sw = sidewalk(); sw.position.set(40, 0.01, 40); scene.add(sw);
  const man = makeHuman('casual'); man.root.position.set(40, 0, 40); man.root.rotation.y = 0.3; scene.add(man.root);
  return { scene, man, sw };
}
function shot7({ makeStage }) {
  const { scene, man } = street(makeStage);
  const p = penny(1.5); scene.add(p);
  const sp = sparks(30, { speed: 0.5, spread: 1.5, gravity: -2, life: 0.5, size: 0.006, seed: 7, color: [1, 0.85, 0.5] }); scene.add(sp);
  const c = cam(34); const TH = 1.45;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TH, hit = it > 0 ? Math.exp(-it * 4) : 0;
      const rub = smooth(range(t, TH + 0.45, TH + 0.9));
      pose(man, t, { neck: [-0.55 + 0.35 * hit + 0.3 * rub, 0, 0], head: [-0.25 + 0.2 * hit, 0, 0], spine: [-0.05 + 0.08 * hit, 0, 0] });
      man.root.updateMatrixWorld(true);
      if (rub > 0) ikArm(man, 'r', man.j.head.localToWorld(V(0.02, 0.12, 0.13)), man.root.localToWorld(V(-0.6, 1.2, 0.3)), V(0, -1, 0));
      man.setMouth(it > 0 ? 0.6 * smooth(range(it, 0, 0.2)) : 0.15);
      const fh = man.j.head.localToWorld(V(0, 0.14, 0.12));
      if (it < 0) { p.position.copy(fh).add(V(0, -it * 2.2, 0)); flutter(p, t * 1.5, 0.5); }
      else { p.position.copy(fh).add(V(0.12 * it, 0.25 * it - 2.5 * it * it, 0.2 * it)); p.rotation.x += 0.3; }
      if (it > 0) sp.position.copy(fh); sp.update(it);
      const k = easeInOut(range(t, 0, 3.1)); const s = shake(t, it > 0 ? 3 * Math.exp(-it * 4) : 0.2, 2);
      place(c, [40 + lerp(0.6, 0.45, k) + s[0] * 0.2, lerp(1.55, 1.65, k) + s[1] * 0.2, 40 + lerp(1.0, 0.8, k)], [40, 1.62, 40]);
      return { dof: { focus: c.position.distanceTo(V(40, 1.6, 40)), aperture: 0.005, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}
// ============ 8: the pen falls like a dart ============
function shot8({ makeStage }) {
  const { scene, man, sw } = street(makeStage);
  man.root.position.set(39.2, 0, 40.1); man.root.rotation.y = 0.9;
  const pn = pen(); pn.scale.setScalar(4); scene.add(pn);
  const st = streak(0xffffff); scene.add(st);
  const rp = rippleOverlay(sw);
  const sp = sparks(90, { speed: 1.2, spread: 1.4, gravity: -6, life: 0.7, size: 0.01, seed: 9, dir: V(0, 1, 0), color: [1, 0.7, 0.35] }); scene.add(sp);
  const c = cam(36); const TI = 2.45; const P0 = V(40.25, 0, 40.35);
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      const jump = it > 0 ? smooth(range(it, 0, 0.35)) : 0;
      pose(man, t, { neck: [-0.4 + 0.5 * jump, -0.4, 0], spine: [-0.25 * jump, 0, 0], lSh: [-0.9 * jump, 0, 0.5 * jump], rSh: [-0.9 * jump, 0, -0.5 * jump], lEl: [-1.4 * jump, 0, 0], rEl: [-1.4 * jump, 0, 0], drop: -0.05 * jump });
      man.setMouth(0.9 * jump);
      const y = it < 0 ? 0.15 - it * 9 : 0.15 - Math.min(0.04, it * 0.5);
      pn.position.set(P0.x, y, P0.z); pn.rotation.set(0.12, 0, 0.05);
      st.set(V(P0.x, y + 0.3, P0.z), V(P0.x, y + 3.5, P0.z), 0.012, it < 0 ? 0.6 : Math.max(0, 0.6 - it * 3));
      sp.position.copy(P0).add(V(0, 0.02, 0)); sp.update(it);
      const u = rp.material.uniforms; u.uCenter.value.copy(sw.worldToLocal(P0.clone()));
      u.uAmp.value = it > 0 ? Math.min(1, it * 5) : 0; u.uRadius.value = it > 0 ? 0.05 + easeOut(range(it, 0, 2)) * 0.9 : 0; u.uTime.value = t; u.uRings.value = 60; u.uSpot.value = 0.12;
      const k = easeInOut(range(t, 0, 6)); const s = shake(t, it > 0 ? 4 * Math.exp(-it * 3) : 0.3, 5);
      place(c, [P0.x + lerp(1.5, 1.2, k) + s[0] * 0.3, lerp(1.2, 1.0, k) + s[1] * 0.3, P0.z + lerp(2.9, 2.5, k)], [P0.x - 0.35, lerp(0.75, 0.6, k), P0.z]);
      return { dof: { focus: c.position.distanceTo(P0), aperture: 0.003, maxblur: 0.01 }, bloom: 0.6 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 5.15, build: shot1 },
  { start: 5.15, end: 10.27, build: shot2 },
  { start: 10.27, end: 14.95, build: shot3 },
  { start: 14.95, end: 16.6, build: shot4 },
  { start: 16.6, end: 20.85, build: shot5 },
  { start: 20.85, end: 25.4, build: shot6 },
  { start: 25.4, end: 28.5, build: shot7 },
  { start: 28.5, end: DURATION + 1, build: shot8 },
];
