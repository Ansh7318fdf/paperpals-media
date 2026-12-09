import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { stormStage, car, bolt, pulses, wire, sunBall } from './storm.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 31.06;
export const CAPTIONS = [
  [0.16, 'If *lightning* hit'], [0.88, 'your *car*'], [1.44, 'in a storm'], [2.24, 'would you be'], [2.8, '*safe* inside?'],
  [4.0, 'Most people think'], [4.96, '*yes*'], [5.6, 'because of the'], [6.16, '*rubber tires*'],
  [7.2, 'But that bolt'], [8.0, 'just crossed'], [8.56, '*miles* of open sky'],
  [10.32, 'A little rubber'], [11.12, '*won\'t stop it*'],
  [12.0, 'It\'s *30,000*'], [13.04, '*amps*'], [13.76, 'and it heats'], [14.32, 'the air'], [14.8, '*5 times* hotter'], [15.92, 'than the surface'], [16.64, 'of the *sun*'],
  [17.36, 'What really'], [17.84, '*saves* you'], [18.48, 'is the car\'s'], [19.28, '*metal shell*'],
  [20.08, 'The current *races*'], [21.12, 'around the *outside*'], [22.48, 'then through'], [22.96, 'the tires'], [23.68, 'into the *ground*'],
  [24.56, 'It can *blow out*'], [25.28, 'a tire'], [25.92, 'and *fry*'], [26.48, 'the electronics'],
  [27.6, 'But keep your'], [28.16, '*hands off*'], [28.64, 'the metal'], [29.36, 'and you\'ll be'], [29.92, '*fine*', 30.9],
];
export const FADES = [[7.0, 7.14, 7.2, 7.34]];
const counter = (to, dur, unit, pre = '') => (lt) => `${pre}${Math.round(to * easeOut(Math.min(1, lt / dur))).toLocaleString('en-US')}${unit}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [1.2, 3.9, '⚡ STRIKE!', 50, 14, 'big'],
  [6.2, 7.1, 'RUBBER?', 50, 16, 'white big'],
  [8.6, 10.25, 'MILES OF AIR', 50, 14, ''],
  [11.1, 12.0, 'NOPE', 50, 18, 'big red'],
  [12.3, 17.3, counter(30000, 1.2, ' AMPS'), 50, 12, 'big'],
  [14.3, 17.3, counter(50000, 1.2, '°F'), 50, 22, 'big red'],
  [15.3, 17.3, '5× THE SUN', 50, 32, 'white'],
  [19.3, 20.05, 'METAL SHELL', 50, 15, 'big'],
  [21.2, 24.5, 'OUTSIDE ONLY', 50, 13, 'white'],
  [23.7, 24.5, '→ GROUND', 50, 22, 'green'],
  [25.3, 27.5, 'BANG!', 70, 22, 'big red'],
  [26.2, 27.5, 'ELECTRONICS FRIED', 50, 33, 'white'],
  [28.3, 31.06, 'HANDS OFF METAL', 50, 14, 'white'],
  [29.9, 31.06, 'SAFE ✓', 50, 24, 'big green'],
];

const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
// driver seated, facing +x (car nose)
function seated(h, t, extra = {}) {
  h.setPose({
    lHip: [-1.55, 0, 0.08], rHip: [-1.55, 0, -0.08], lKn: [0.75, 0, 0], rKn: [0.75, 0, 0], lAn: [-0.1, 0, 0], rAn: [-0.1, 0, 0],
    lSh: [-0.35, 0, 0.12], rSh: [-0.35, 0, -0.12], lEl: [-0.9, 0, 0], rEl: [-0.9, 0, 0],
    chest: [idle(t), 0, 0], spine: [0.12, 0, 0], drop: -0.3, ...extra,
  });
}
function driver(scene, c) {
  const man = makeHuman('casual'); man.root.position.set(-0.12, 0, 0.4); man.root.rotation.y = Math.PI / 2; c.add(man.root); return man;
}
const flashAt = (t, times) => { let f = 0; for (const a of times) { const d = t - a; if (d >= 0 && d < 0.6) f = Math.max(f, Math.exp(-d * 9) * (d < 0.08 ? 1 : 0.7 + 0.3 * Math.sin(d * 90))); } return f; };

// ============ 1: car on a stormy road, bolt hits it ============
function shot1({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); const man = driver(scene, c0);
  const TB = 0.95;
  const b = bolt(V(-3, 40, -6), c0.userData.antTop, { seed: 3, width: 0.07 }); scene.add(b);
  const g = glowSprite(0xaecbff, 3); scene.add(g);
  const sp = sparks(80, { speed: 2.5, spread: 1.2, gravity: -5, life: 0.7, size: 0.06, seed: 4, dir: V(0, 1, 0), color: [0.7, 0.85, 1] }); scene.add(sp);
  const c = cam(44);
  return {
    scene, camera: c,
    update(t) {
      const drive = -6 + t * 1.5; c0.position.x = Math.min(drive, -6 + TB * 1.5);
      c0.userData.wheels.forEach(w => w.rotation.z = -Math.min(t, TB) * 4);
      seated(man, t, { neck: [0, 0, 0] }); man.setMouth(t > TB + 0.2 ? 0.5 : 0.05);
      const it = t - TB, f = flashAt(t, [TB, TB + 0.35]);
      b.reveal(easeOut(range(t, TB - 0.12, TB)), it < 0 ? 0 : (it < 0.55 ? 1 - 0.3 * Math.sin(it * 60) ** 2 : Math.max(0, 1 - (it - 0.55) * 4)));
      b.position.x = c0.position.x;
      const top = c0.userData.antTop.clone().add(c0.position);
      g.position.copy(top); g.material.opacity = it > 0 ? 0.8 * Math.exp(-it * 3) : 0; g.scale.setScalar(1.6);
      sp.position.copy(top); sp.update(it);
            scene.userData.storm.update(t, V(c0.position.x, 0, 0), f);
      const k = easeInOut(range(t, 0, 4)); const s = shake(t, it > 0 ? 9 * Math.exp(-it * 2.5) : 0.6, 1);
      place(c, [c0.position.x + lerp(5.0, 3.9, k) + s[0], lerp(1.2, 1.5, k) + s[1], lerp(7.0, 6.0, k)], [c0.position.x - 0.4, lerp(2.4, 2.6, k), 0]);
      return { dof: { focus: c.position.distanceTo(c0.position), aperture: 0.0015, maxblur: 0.008 }, bloom: 0.8 + f * 0.5, exposure: 1.0 + f * 0.15 };
    },
  };
}
// ============ 2: close on the rubber tire ============
function shot2({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); driver(scene, c0);
  const w = c0.userData.wheels[0];
  const ring = wire(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2; return V(1.35 + Math.cos(a) * 0.43, 0.37 + Math.sin(a) * 0.43, 0.97); }), 0xffd83a, 0.015); scene.add(ring);
  const far = bolt(V(-25, 40, -40), V(-22, 0, -38), { seed: 8, width: 0.12 }); scene.add(far);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      w.rotation.z = -t * 0.6;
      const f = flashAt(t, [1.0]) * 0.6; far.reveal(easeOut(range(t, 0.9, 1.0)), t > 1.0 && t < 1.4 ? 1 : 0);
      const rk = easeOut(range(t, 2.1, 2.5)); ring.material.opacity = rk * (0.8 + 0.2 * Math.sin(t * 12)); ring.visible = rk > 0;
      scene.userData.storm.update(t, V(1, 0, 1), f);
      const k = easeInOut(range(t, 0, 3.2));
      place(c, [lerp(3.6, 2.6, k), lerp(0.55, 0.45, k), lerp(2.6, 2.1, k)], [1.35, 0.42, 0.8]);
      return { dof: { focus: c.position.distanceTo(V(1.35, 0.4, 0.9)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.7 + f };
    },
  };
}
// ============ 3: the bolt crosses miles of sky (camera rides down with it) ============
function shot3({ makeStage }) {
  const scene = stormStage(makeStage, { fog: 0.008 });
  const c0 = car(); scene.add(c0); driver(scene, c0);
  const b = bolt(V(-4, 46, -3), c0.userData.antTop, { seed: 11, width: 0.3, branches: 6 }); scene.add(b);
  const tip = glowSprite(0xcfe0ff, 3); scene.add(tip);
  const c = cam(46);
  const main = b.userData.main;
  return {
    scene, camera: c,
    update(t) {
      const k = smooth(range(t, 0.0, 2.7));
      b.reveal(k, 0.9 + 0.1 * Math.sin(t * 40));
      const p = main[Math.min(main.length - 1, Math.floor(k * (main.length - 1)))];
      tip.position.copy(p); tip.scale.setScalar(3);
      const f = 0.25 + 0.15 * Math.sin(t * 23) ** 2;
      scene.userData.storm.update(t, V(0, Math.max(0, p.y - 10), 0), f);
      const s = shake(t, 1.5, 3);
      place(c, [12 + s[0] * 10, lerp(40, 3, easeInOut(range(t, 0, 3.05))) + s[1] * 10, 20], [p.x * 0.5 - 1, lerp(p.y - 1, p.y + 1, k), -1]);
      return { dof: { focus: 18, aperture: 0.0004, maxblur: 0.004 }, bloom: 1.3, exposure: 1.1 };
    },
  };
}
// ============ 4: arc jumps straight past the tire ============
function shot4({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); driver(scene, c0);
  const arc = bolt(V(1.35, 0.62, 1.0), V(1.45, 0.0, 1.05), { seed: 21, width: 0.007, branches: 3, jag: 0.25 }); scene.add(arc);
  const sp = sparks(120, { speed: 2.2, spread: 1.6, gravity: -6, life: 0.6, size: 0.05, seed: 5, dir: V(0, 1, 0.3), color: [0.75, 0.88, 1] }); scene.add(sp);
  const g = glowSprite(0xaecbff, 1); scene.add(g);
  const c = cam(34); const TI = 0.4;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI, f = flashAt(t, [TI, TI + 0.45]);
      arc.reveal(easeOut(range(t, TI - 0.05, TI + 0.04)), it < 0 ? 0 : 0.7 + 0.3 * Math.sin(it * 70) ** 2);
      sp.position.set(1.42, 0.02, 1.05); sp.update(it);
      g.position.set(1.42, 0.05, 1.05); g.material.opacity = it > 0 ? 0.6 * Math.exp(-it * 2.5) : 0; g.scale.setScalar(0.7);
      scene.userData.storm.update(t, V(1, 0, 1), f);
      const s = shake(t, it > 0 ? 6 * Math.exp(-it * 3) : 0.5, 2);
      const k = easeOut(range(t, 0, 1.7));
      place(c, [lerp(2.9, 2.5, k) + s[0], 0.4 + s[1], lerp(2.4, 2.0, k)], [1.38, 0.33, 0.95]);
      return { dof: { focus: c.position.distanceTo(V(1.4, 0.35, 1)), aperture: 0.004, maxblur: 0.01 }, bloom: 1.1 + f };
    },
  };
}
// ============ 5: 30,000 amps, hotter than the sun ============
function shot5({ makeStage }) {
  const scene = makeStage({ shadowSize: 2, sun: 0.4 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x05070c); u.mid.value.set(0x0b0f1a); u.horizon.value.set(0x141a2a); u.floorC.value.set(0x05070c);
  const b = bolt(V(-1.2, 9, 0), V(-1.0, -4, 0), { seed: 31, width: 0.09, branches: 5, jag: 0.1 }); scene.add(b);
  const air = glowSprite(0xffffff, 3); scene.add(air);
  const sun = sunBall(1.3); sun.position.set(1.6, 1.6, -1); scene.add(sun);
  const corona = glowSprite(0xff9a2a, 5); corona.position.copy(sun.position); scene.add(corona);
  const heat = []; for (let i = 0; i < 4; i++) { const h = glowSprite(0xffb060, 1); scene.add(h); heat.push(h); }
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      b.reveal(1, 0.85 + 0.15 * Math.sin(t * 37) ** 2);
      const hk = smooth(range(t, 2.2, 3.2));
      air.position.set(-1.1, 2.2, 0.3); air.scale.set(2.2 + hk * 1.5, 8, 1); air.material.opacity = 0.25 + 0.5 * hk;
      const sk = easeOut(range(t, 3.0, 3.8)); sun.scale.setScalar(Math.max(0.001, sk)); corona.scale.setScalar(5 * sk); sun.rotation.y = t * 0.3;
      heat.forEach((h, i) => { const ph = (t * 0.6 + i / 4) % 1; h.position.set(-1.1 + Math.sin(i * 2) * 0.4, -1 + ph * 7, 0.4); h.material.opacity = hk * Math.sin(ph * Math.PI) * 0.6; h.scale.setScalar(1.2); });
      const k = easeInOut(range(t, 0, 5.3));
      place(c, [lerp(-1.6, 0.6, k), lerp(1.2, 2.0, k), lerp(7.5, 9.5, k)], [lerp(-0.9, 0.2, k), lerp(1.8, 1.9, k), 0]);
      return { dof: { focus: 8, aperture: 0, maxblur: 0 }, bloom: 1.6 };
    },
  };
}
// ============ 6: the metal shell lights up ============
function shot6({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); if (location.search.includes('dbg')) c0.children.forEach(ch => { if (!ch.isGroup || ch.children.length < 5) ch.visible = false; }); const man = driver(scene, c0);
  const wires = c0.userData.paths.map(p => { const w = wire(p.slice(0, 5), 0x6fb6ff, 0.035); c0.add(w); return w; });
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      seated(man, t, { neck: [0, 0.3, 0] }); man.setMouth(0.1);
      const gk = smooth(range(t, 1.2, 2.0));
            wires.forEach((w, i) => { w.material.opacity = smooth(range(t, 1.3 + i * 0.12, 1.6 + i * 0.12)); });
      scene.userData.storm.update(t, V(0, 0, 0), 0.05);
      const a = lerp(0.9, 0.2, easeInOut(range(t, 0, 2.7)));
      place(c, [Math.cos(a) * 7.2, lerp(3.4, 2.6, range(t, 0, 2.7)), Math.sin(a) * 7.2], [-0.1, 1.05, 0]);
      return { dof: { focus: 7.2, aperture: 0.001, maxblur: 0.006 }, bloom: 0.9 };
    },
  };
}
// ============ 7: current races around the outside into the ground ============
function shot7({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); const man = driver(scene, c0);
  const b = bolt(V(2, 40, -8), c0.userData.roofTop, { seed: 41, width: 0.07 }); scene.add(b);
  const pl = pulses(c0.userData.paths, 5, 0xbfe0ff, 0.5); c0.add(pl);
  const wires = c0.userData.paths.map(p => { const w = wire(p, 0x6fb6ff, 0.025); c0.add(w); return w; });
  const rp = rippleOverlay(scene.userData.storm.road);
  const sp = sparks(60, { speed: 1.5, spread: 1.5, gravity: -4, life: 0.6, size: 0.05, seed: 9, dir: V(0, 1, 0), color: [0.7, 0.85, 1] }); scene.add(sp);
  const c = cam(38); const TB = 0.2;
  return {
    scene, camera: c,
    update(t) {
      seated(man, t, { neck: [-0.2, 0, 0] }); man.setMouth(0.3);
      const it = t - TB, f = flashAt(t, [TB, TB + 0.5]);
      b.reveal(easeOut(range(t, TB - 0.1, TB)), it < 0 ? 0 : it < 1.2 ? 0.8 + 0.2 * Math.sin(it * 50) ** 2 : Math.max(0, 1 - (it - 1.2) * 3));
      pl.update(t, 0.75, it > 0.1 ? 1 : 0);
      wires.forEach(w => w.material.opacity = smooth(range(t, 0.3, 1.0)) * 0.7);
            sp.position.copy(c0.userData.roofTop); sp.update(it);
      // ripple on the road from the tires
      const rk = t - 2.9; const ru = rp.material.uniforms;
      ru.uCenter.value.set(0, 0, 0); ru.uAmp.value = rk > 0 ? Math.min(1, rk * 4) : 0; ru.uRadius.value = rk > 0 ? 0.5 + easeOut(range(rk, 0, 1.6)) * 4.5 : 0; ru.uTime.value = t; ru.uRings.value = 9; ru.uSpot.value = 1.2;
      scene.userData.storm.update(t, V(0, 0, 0), f);
      const k = easeInOut(range(t, 0, 4.5)); const s = shake(t, it > 0 ? 5 * Math.exp(-it * 3) : 0.3, 4);
      place(c, [lerp(5.2, 4.6, k) + s[0], lerp(4.6, 2.2, k) + s[1], lerp(5.6, 5.0, k)], [0, lerp(1.2, 0.6, k), 0]);
      return { dof: { focus: c.position.length(), aperture: 0.001, maxblur: 0.006 }, bloom: 1.0 + f * 0.5 };
    },
  };
}
// ============ 8: tire blows, electronics fried ============
function shot8({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); driver(scene, c0);
  const w = c0.userData.wheels[0];
  const chunks = []; const R = (i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453 % 1);
  const rub = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.9 });
  for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.06), rub); scene.add(m); chunks.push([m, V(R(i + 1) * 2.5, 1 + R(i + 7) * 3, R(i + 3) * 2 + 0.5)]); }
  const smoke = []; for (let i = 0; i < 8; i++) { const s = glowSprite(0x9aa0a8, 0.5); s.material.blending = THREE.NormalBlending; scene.add(s); smoke.push(s); }
  const sp = sparks(90, { speed: 2.2, spread: 1.3, gravity: -6, life: 0.6, size: 0.05, seed: 13, dir: V(0.4, 1, 0.4), color: [1, 0.75, 0.35] }); scene.add(sp);
  const sp2 = sparks(60, { speed: 1.6, spread: 1.4, gravity: -5, life: 0.5, size: 0.04, seed: 17, dir: V(1, 0.5, 0), color: [0.7, 0.85, 1] }); scene.add(sp2);
  const c = cam(36); const TP = 0.85, TE = 1.65;
  return {
    scene, camera: c,
    update(t) {
      const ip = t - TP, ie = t - TE;
      const flat = ip > 0 ? easeOut(range(ip, 0, 0.25)) : 0;
      w.userData.tire.scale.set(1, 1 - 0.12 * flat, 1); w.userData.tread.scale.set(1, 1 - 0.25 * flat, 1); w.position.y = 0.37 - 0.08 * flat;
      c0.rotation.x = -0.035 * flat;
      chunks.forEach(([m, v], i) => { const tt = Math.max(0, ip); m.visible = ip > 0 && tt < 1.4; m.position.set(1.35 + v.x * 0.4 * tt, 0.1 + v.y * tt - 4.9 * tt * tt, 0.95 + v.z * tt); m.rotation.set(tt * 9 + i, tt * 7, 0); });
      smoke.forEach((s, i) => { const tt = ip - i * 0.06; s.visible = tt > 0; s.position.set(1.35 + i * 0.05, 0.2 + tt * 0.6, 1.0 + i * 0.04); s.scale.setScalar(0.4 + tt * 1.1); s.material.opacity = tt > 0 ? 0.5 * Math.exp(-tt * 1.2) : 0; });
      sp.position.set(1.35, 0.1, 1.0); sp.update(ip);
      const dead = ie > 0 ? (ie < 0.35 ? (Math.sin(ie * 60) > 0 ? 1 : 0.2) : 0) : 1;
      c0.userData.hl.emissiveIntensity = 2.2 * dead; c0.userData.screenM.emissiveIntensity = 1.6 * dead;
      sp2.position.set(2.15, 0.86, 0.6); sp2.update(ie);
      const f = flashAt(t, [TP]) * 0.5;
      scene.userData.storm.update(t, V(1, 0, 1), f);
      const s = shake(t, ip > 0 ? 5 * Math.exp(-ip * 3) : 0.4, 6);
      const k = easeInOut(range(t, 0, 3));
      place(c, [lerp(4.4, 4.9, k) + s[0], lerp(0.7, 1.3, k) + s[1], lerp(3.0, 3.6, k)], [lerp(1.4, 1.7, k), lerp(0.4, 0.75, k), 0.6]);
      return { dof: { focus: c.position.distanceTo(V(1.5, 0.5, 0.8)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.8 + f };
    },
  };
}
// ============ 9: inside: hands off the metal, totally fine ============
function shot9({ makeStage }) {
  const scene = stormStage(makeStage);
  const c0 = car(); scene.add(c0); const man = driver(scene, c0);
  const b = bolt(V(14, 40, -20), V(12, 0, -16), { seed: 51, width: 0.14 }); scene.add(b);
  const c = cam(40); const TF = 1.4;
  return {
    scene, camera: c,
    update(t) {
      const sm = smooth(range(t, 2.3, 2.8));
      seated(man, t, { lSh: [-0.2, 0, 0.35], rSh: [-0.2, 0, -0.35], lEl: [-1.5, 0, 0], rEl: [-1.5, 0, 0], neck: [0, lerp(0.15, -0.5, sm), 0], head: [lerp(0, -0.1, sm), 0, 0] });
      man.setMouth(0.15 + 0.35 * sm);
      const f = flashAt(t, [TF, TF + 0.3]);
      b.reveal(easeOut(range(t, TF - 0.1, TF)), t > TF && t < TF + 0.6 ? 1 : 0);
      scene.userData.storm.update(t, V(0, 0, 0), f);
      const k = easeInOut(range(t, 0, 3.6));
      place(c, [lerp(1.75, 1.45, k), lerp(1.5, 1.45, k), lerp(-1.35, -1.1, k)], [-0.1, 1.38, 0.4]);
      return { dof: { focus: 1.9, aperture: 0.003, maxblur: 0.008 }, bloom: 0.8 + f, exposure: 1.15 + f * 0.3 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 4.0, build: shot1 },
  { start: 4.0, end: 7.2, build: shot2 },
  { start: 7.2, end: 10.3, build: shot3 },
  { start: 10.3, end: 12.0, build: shot4 },
  { start: 12.0, end: 17.33, build: shot5 },
  { start: 17.33, end: 20.05, build: shot6 },
  { start: 20.05, end: 24.5, build: shot7 },
  { start: 24.5, end: 27.5, build: shot8 },
  { start: 27.5, end: DURATION + 1, build: shot9 },
];
