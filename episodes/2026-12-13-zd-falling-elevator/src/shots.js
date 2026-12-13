import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { shaft, cabin, cables, arrow3, FLOOR_H, RX } from './lift.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 32.6;
export const CAPTIONS = [
  [0.16, 'If your *elevator*'], [0.96, '*fell*'], [1.52, 'could you *jump*'], [2.16, 'at the last'], [2.72, 'second and *survive?*'],
  [4.0, 'Lots of people'], [4.72, 'think the *jump*'], [5.52, 'would *cancel* the fall'],
  [6.72, 'But your best'], [7.28, 'jump is only'], [8.16, 'about *7 mph*'],
  [10.08, 'Fall *15 floors*'], [11.6, 'and you hit'], [12.08, 'at *72 mph*'],
  [13.04, 'A *perfect* jump'], [14.24, 'only brings that'], [15.2, 'down to *65*'],
  [16.48, 'Jump *too early*'], [17.6, 'and you *smash*'], [18.32, 'your head on the'], [18.88, '*ceiling*'],
  [19.52, '*Good news*'], [20.56, 'elevators hang from'], [21.84, '*4 to 8*'], [22.56, '*steel cables*'],
  [23.6, 'and *one*'], [24.24, 'can hold the car'],
  [25.12, 'And if they'], [25.6, '*all snap*'], [26.4, '*safety brakes*'], [27.6, 'grab the *rails*'],
  [28.4, "So *don't jump*"], [29.52, 'Your elevator'], [30.3, 'already has a *plan*', 32.2],
];
export const FADES = [[6.52, 6.66, 6.72, 6.86]];
const counter = (from, to, dur, unit = '') => (lt) => `${Math.round(from + (to - from) * easeOut(Math.min(1, lt / dur)))}${unit}`;
export const CALLOUTS = [
  [0.96, 2.6, 'SNAP!', 50, 14, 'big red'],
  [4.8, 6.6, 'JUMP ↑', 30, 15, 'green'], [5.2, 6.6, 'FALL ↓', 70, 15, 'red'],
  [5.8, 6.6, 'CANCEL OUT?', 50, 24, 'white'],
  [8.16, 10.0, counter(0, 7, 0.8, ' MPH'), 50, 13, 'big green'],
  [10.1, 12.0, (lt) => `FLOOR ${Math.max(1, 15 - Math.floor(lt * 7.4))}`, 50, 13, 'white'],
  [12.08, 13.0, counter(0, 72, 0.6, ' MPH'), 50, 13, 'big red'],
  [13.1, 15.1, 'PERFECT JUMP', 50, 13, 'white'],
  [15.2, 16.45, '72 → 65 MPH', 50, 44, 'big red'],
  [18.9, 19.5, 'BONK!', 50, 14, 'big white'],
  [19.55, 21.8, 'GOOD NEWS', 50, 13, 'green'],
  [21.84, 23.55, '4–8 CABLES', 50, 13, 'big'],
  [24.2, 25.1, '1 = ENOUGH', 50, 13, 'big green'],
  [25.6, 26.4, 'SNAP!', 50, 13, 'big red'],
  [26.45, 28.35, 'SAFETY BRAKES', 50, 13, 'big green'],
  [28.4, 30.2, "DON'T JUMP", 50, 13, 'big red'],
  [30.3, 32.6, 'SAFETY BRAKES SINCE 1854', 50, 13, 'white'],
];

const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const ARMS_UP = { lSh: [-2.6, 0, 0.5], rSh: [-2.6, 0, -0.5], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0] };
const CROUCH = { lHip: [-0.9, 0, 0.1], rHip: [-0.9, 0, -0.1], lKn: [1.5, 0, 0], rKn: [1.5, 0, 0], lAn: [-0.6, 0, 0], rAn: [-0.6, 0, 0], spine: [0.35, 0, 0], drop: -0.32, lSh: [0.6, 0, 0.2], rSh: [0.6, 0, -0.2] };
const AIR = { lHip: [-0.2, 0, 0.1], rHip: [-0.2, 0, -0.1], lKn: [0.4, 0, 0], rKn: [0.4, 0, 0], lAn: [0.3, 0, 0], rAn: [0.3, 0, 0], lSh: [-2.7, 0, 0.3], rSh: [-2.7, 0, -0.3], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0] };
function mix(a, b, k) { const o = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[key] ?? (key === 'drop' ? 0 : [0, 0, 0]), y = b[key] ?? (key === 'drop' ? 0 : [0, 0, 0]); o[key] = key === 'drop' ? lerp(x, y, k) : [lerp(x[0], y[0], k), lerp(x[1], y[1], k), lerp(x[2], y[2], k)]; } return o; }
// jump: crouch from c0..c1, airborne from c1; returns {pose, height}
function jumpAt(t, c0, c1, h = 0.45, dur = 0.7) {
  if (t < c0) return { pose: STAND, y: 0 };
  if (t < c1) return { pose: mix(STAND, CROUCH, smooth(range(t, c0, c1))), y: 0 };
  const a = t - c1; const k = clamp(a / dur);
  return { pose: mix(CROUCH, AIR, smooth(range(a, 0, 0.18))), y: 4 * h * k * (1 - k) };
}
function aimSun(scene, p, dir = [-2, 6, 7]) { const k = scene.userData.key; k.position.set(p.x + dir[0], p.y + dir[1], p.z + dir[2]); k.target.position.copy(p); k.target.updateMatrixWorld(); }
function liftStage(makeStage, size = 4) {
  const scene = makeStage({ shadowSize: size, sunDir: [-2, 6, 7], sun: 2.4 });
  scene.children.forEach(c => { if (c.isMesh && c.material && c.material.isShadowMaterial) c.visible = false; });
  const sh = shaft(16); scene.add(sh);
  const car = cabin(); scene.add(car);
  const man = makeHuman('casual'); car.add(man.root); man.root.position.set(0.1, 0, 0.05);
  const cb = cables(6); scene.add(cb);
  return { scene, sh, car, man, cb };
}
const TOPY = 16 * FLOOR_H + 4 - 1.2;

// ============ 1: cable snaps, the car drops ============
function shot1({ makeStage }) {
  const { scene, sh, car, man, cb } = liftStage(makeStage);
  const y0 = 12 * FLOOR_H; const TS = 0.85;
  const sp = sparks(90, { speed: 2.5, spread: 1.2, gravity: -4, life: 0.8, size: 0.05, seed: 3, dir: V(0, 1, 0), color: [1, 0.8, 0.4] }); scene.add(sp);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const ft = Math.max(0, t - TS); const y = y0 - 0.5 * 5.5 * ft * ft;
      car.position.set(0, y, 0); car.rotation.z = ft > 0 ? Math.sin(t * 9) * 0.01 : 0;
      const top = car.position.y + car.userData.hitch.y;
      // cables: before snap span to top; after, the broken end whips up with the car side going slack
      cb.set(top, ft > 0 ? Math.min(TOPY, top + 1.2 + ft * 6) : TOPY);
      cb.visible = true;
      sp.position.set(0, top + 0.1, 0); sp.update(t - TS);
      const k = smooth(range(ft, 0, 0.35));
      man.setPose(mix({ ...STAND, neck: [-0.3, 0, 0] }, { ...ARMS_UP, lHip: [-0.3, 0, 0.1], rKn: [0.5, 0, 0], neck: [0.15, 0, 0] }, k));
      man.root.position.y = 0.25 * k; man.setMouth(0.15 + 0.75 * k);
      car.userData.lamp.material.emissiveIntensity = ft > 0 ? 0.6 + 0.5 * Math.sin(t * 40) : 0.9;
      aimSun(scene, car.position);
      const s = shake(t, ft > 0 ? 4 : 0.3, 1);
      const camY = y + lerp(2.2, 1.6, smooth(range(t, 0, 3.95))) + (ft > 0 ? 0.35 * ft * ft : 0);
      place(c, [lerp(0.9, 0.4, smooth(range(t, 0, 3.95))) + s[0], camY + s[1], 5.2], [0, y + 1.5 + (ft > 0 ? 0.3 * ft : 0), 0]);
      return { dof: { focus: 5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 2: falling, he jumps; up/down arrows ============
function shot2({ makeStage }) {
  const { scene, car, man, cb } = liftStage(makeStage);
  const up = arrow3(0x39e27a, 0.6), dn = arrow3(0xff3b3b, 0.6); dn.rotation.z = Math.PI; scene.add(up, dn);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const y = 30 - 9 * t - 1.5 * t * t;
      car.position.set(0, y, 0); cb.set(y + car.userData.hitch.y, y + car.userData.hitch.y + 3);
      const j = jumpAt(t, 0.6, 0.95, 0.5, 0.8);
      man.setPose({ ...j.pose, neck: [0.1, 0, 0] }); man.root.position.y = j.y; man.setMouth(0.6);
      const ka = smooth(range(t, 0.9, 1.3)), kb = smooth(range(t, 1.3, 1.7));
      up.position.set(-1.35, y + 0.9, 0.9); up.scale.setScalar(Math.max(0.001, ka)); dn.position.set(1.35, y + 2.0, 0.9); dn.scale.setScalar(Math.max(0.001, kb));
      aimSun(scene, car.position);
      const s = shake(t, 2.5, 2); const kk = easeInOut(range(t, 0, 2.75));
      place(c, [lerp(-0.6, 0.6, kk) + s[0], y + 1.4 + s[1], lerp(5.6, 4.8, kk)], [0, y + 1.25, 0]);
      return { dof: { focus: 5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 3: studio: the best human jump, slow motion ============
function shot3({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sun: 2.6 });
  const man = makeHuman('casual'); scene.add(man.root); man.root.rotation.y = 0.35;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(2.5, 64), new THREE.MeshStandardMaterial({ color: 0xdfe6ee, roughness: 0.9 })); disc.rotation.x = -Math.PI / 2; disc.position.y = 0.002; disc.receiveShadow = true; scene.add(disc);
  const rp = rippleOverlay(disc);
  const up = arrow3(0x39e27a, 0.9); scene.add(up);
  const c = cam(36); const TO = 1.2;
  return {
    scene, camera: c,
    update(t) {
      const j = jumpAt(t, 0.5, TO, 0.42, 2.4);
      man.setPose({ ...j.pose, neck: [-0.15, 0, 0] }); man.root.position.y = j.y; man.setMouth(t > TO ? 0.35 : 0.1);
      const it = t - TO; const u = rp.material.uniforms;
      u.uCenter.value.set(0, 0, 0); u.uAmp.value = it > 0 ? Math.max(0, 1 - it * 0.6) : 0; u.uRadius.value = it > 0 ? 0.1 + easeOut(range(it, 0, 1.6)) * 1.8 : 0; u.uTime.value = t; u.uRings.value = 40; u.uSpot.value = 0.15;
      up.position.set(0.75, 0.2 + j.y, 0.3); up.scale.setScalar(Math.max(0.001, smooth(range(t, TO, TO + 0.4))));
      const kk = easeInOut(range(t, 0, 3.35));
      place(c, [lerp(1.6, 0.9, kk), lerp(0.9, 1.1, kk), lerp(4.6, 4.0, kk)], [0.15, 1.05 + j.y * 0.5, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 1, 0)), aperture: 0.003, maxblur: 0.01 }, bloom: 0.4 };
    },
  };
}
// ============ 4: the car falls 15 floors past the numbers ============
function shot4({ makeStage }) {
  const { scene, car, man, cb } = liftStage(makeStage);
  const st = []; for (let i = 0; i < 8; i++) { const s = streak(0xffffff); scene.add(s); st.push(s); }
  const c = cam(44);
  return {
    scene, camera: c,
    update(t) {
      const y = 15 * FLOOR_H - 0.5 * 4.6 * Math.pow(t + 0.5, 2) + 0.5 * 4.6 * 0.25;
      car.position.set(0, y, 0); cb.set(y + car.userData.hitch.y, y + car.userData.hitch.y + 2.5);
      man.setPose({ ...ARMS_UP, neck: [0.3, 0, 0], lHip: [-0.4, 0, 0.1], rKn: [0.6, 0, 0] }); man.root.position.y = 0.3 + Math.sin(t * 7) * 0.03; man.setMouth(0.9);
      st.forEach((s, i) => { const x = -1.0 + i * 0.28; s.set(V(x, y + 2.8, 1.0), V(x, y + 2.8 + 3 + i % 3, 1.0), 0.006, 0.35); });
      aimSun(scene, car.position);
      const s = shake(t, 3, 4);
      place(c, [1.9 + s[0], y + 3.8 + s[1], 6.2], [0, y + 0.6, 0]);
      return { dof: { focus: 6.5, aperture: 0.001, maxblur: 0.006 }, bloom: 0.5 };
    },
  };
}
// ============ 5: the perfect jump at impact (still 65 mph) ============
function shot5({ makeStage }) {
  const { scene, sh, car, man, cb } = liftStage(makeStage);
  const rp = rippleOverlay(sh.userData.pit);
  const sp = sparks(120, { speed: 3, spread: 1.5, gravity: -6, life: 0.8, size: 0.05, seed: 5, dir: V(0, 1, 0), color: [1, 0.7, 0.35] }); scene.add(sp);
  const c = cam(40); const TI = 2.2;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TI;
      const y = it < 0 ? 0.72 - it * 9 : 0.72 - 0.18 * smooth(range(it, 0, 0.08));
      car.position.set(0, y, 0); car.rotation.z = it > 0 ? Math.exp(-it * 6) * 0.04 * Math.sin(it * 40) : 0; cb.set(y + car.userData.hitch.y, y + car.userData.hitch.y + 3);
      const j = jumpAt(t, 1.6, 2.0, 0.3, 0.6);
      man.setPose({ ...j.pose, neck: [0.1, 0, 0] }); man.root.position.y = j.y; man.setMouth(0.7);
      sp.position.set(0, 0.1, 0.6); sp.update(it);
      const u = rp.material.uniforms; u.uCenter.value.set(0, 0, 0); u.uAmp.value = it > 0 ? Math.min(1, it * 6) * Math.max(0, 1 - it * 0.5) : 0; u.uRadius.value = it > 0 ? 0.1 + easeOut(range(it, 0, 1)) * 1.6 : 0; u.uTime.value = t; u.uRings.value = 50; u.uSpot.value = 0.2;
      car.userData.lamp.material.emissiveIntensity = it > 0 && it < 0.4 ? 0.2 : 0.9;
      aimSun(scene, V(0, 1, 0));
      const s = shake(t, it > 0 ? 9 * Math.exp(-it * 3) : 1.5, 5); const kk = easeInOut(range(t, 0, 3.45));
      const ty = it < 0 ? Math.max(1.4, y + 1.2) : 1.3;
      place(c, [lerp(1.2, 0.6, kk) + s[0], ty + 0.4 + s[1], lerp(5.6, 5.0, kk)], [0, ty, 0]);
      return { dof: { focus: 5.2, aperture: 0.002, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 6: jump too early: head hits the ceiling ============
function shot6({ makeStage }) {
  const { scene, car, man, cb } = liftStage(makeStage);
  const sp = sparks(40, { speed: 1.2, spread: 1.5, gravity: 0, life: 0.6, size: 0.04, seed: 8, dir: V(0, -1, 0), color: [1, 0.9, 0.5] }); scene.add(sp);
  const c = cam(38); const TH = 2.42;
  return {
    scene, camera: c,
    update(t) {
      const y = 20 - 6 * t; car.position.set(0, y, 0); cb.set(y + car.userData.hitch.y, y + car.userData.hitch.y + 3);
      const j = jumpAt(t, 1.4, 1.75, 0.8, 1.4);
      let hy = j.y; const it = t - TH;
      if (it > 0) hy = Math.max(0, 0.48 - it * 0.9);
      man.setPose({ ...j.pose, neck: [it > 0 ? 0.5 * Math.exp(-it * 3) : -0.2, 0, 0] }); man.root.position.y = Math.min(hy, 0.48); man.setMouth(it > 0 ? 0.9 : 0.3);
      man.root.updateMatrixWorld(true);
      sp.position.copy(man.j.head.localToWorld(V(0, 0.18, 0))); sp.update(it);
      car.userData.lamp.material.emissiveIntensity = it > 0 && it < 0.5 ? 0.4 + 0.5 * Math.sin(it * 60) : 0.9;
      aimSun(scene, car.position);
      const s = shake(t, it > 0 ? 6 * Math.exp(-it * 4) : 1, 6); const kk = easeInOut(range(t, 0, 3.05));
      place(c, [lerp(-1.0, -0.6, kk) + s[0], y + lerp(1.5, 1.7, kk) + s[1], lerp(4.9, 4.4, kk)], [0.05, y + 1.55, 0]);
      return { dof: { focus: 3.6, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 7: good news: tilt up the steel cables to the sheave ============
function shot7({ makeStage }) {
  const { scene, sh, car, man, cb } = liftStage(makeStage, 6);
  const y = 6 * FLOOR_H; car.position.set(0, y, 0);
  const top = sh.userData.top;
  const c = cam(42);
  return {
    scene, camera: c,
    update(t) {
      cb.set(y + car.userData.hitch.y, top);
      man.setPose({ ...STAND, neck: [-0.4, 0, 0], head: [-0.2, 0, 0] }); man.setMouth(0.1);
      sh.userData.wheel.rotation.y = t * 0.6;
      const k = easeInOut(range(t, 0, 4.05));
      const ly = lerp(y + 2.4, top - 4, k);
      aimSun(scene, V(0, ly, 0));
      place(c, [lerp(1.0, -0.6, k), ly - lerp(1.5, 3.5, k), lerp(4.6, 5.6, k)], [0, ly, 0]);
      cb.list.forEach((m, i) => { m.material.emissive = new THREE.Color(0x3a6ad0); m.material.emissiveIntensity = 0.5 * smooth(range(t, 2.3 + i * 0.08, 2.6 + i * 0.08)); });
      return { dof: { focus: 5, aperture: 0.001, maxblur: 0.006 }, bloom: 0.5 };
    },
  };
}
// ============ 8: one cable is enough ============
function shot8({ makeStage }) {
  const { scene, sh, car, man, cb } = liftStage(makeStage);
  const y = 6 * FLOOR_H; car.position.set(0, y, 0);
  const gl = glowSprite(0x39e27a, 0.5); scene.add(gl);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      cb.set(y + car.userData.hitch.y, sh.userData.top);
      const fade = smooth(range(t, 0.2, 0.7));
      cb.list.forEach((m, i) => { if (i === 2) { m.material.color.set(0x39e27a); m.material.emissive = new THREE.Color(0x39e27a); m.material.emissiveIntensity = 0.6 * fade; m.visible = true; } else m.visible = fade < 0.5; });
      car.position.y = y - Math.sin(t * 3) * 0.02;
      gl.position.set(-0.03, y + car.userData.hitch.y + 0.3, 0); gl.material.opacity = 0.7 * fade;
      man.setPose({ ...STAND, neck: [-0.3, 0, 0] }); man.setMouth(0.1);
      aimSun(scene, car.position);
      const kk = easeInOut(range(t, 0, 1.55));
      place(c, [lerp(0.4, -0.2, kk), y + lerp(4.6, 4.2, kk), lerp(4.4, 4.0, kk)], [0, y + 2.6, 0]);
      return { dof: { focus: 4.5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 9: all snap; safety brakes clamp the rails ============
function shot9({ makeStage }) {
  const { scene, car, man, cb } = liftStage(makeStage);
  const y0 = 6 * FLOOR_H; const TS = 0.5, TB = 1.35;
  const sp = sparks(90, { speed: 2.5, spread: 1.2, gravity: -4, life: 0.8, size: 0.05, seed: 3, dir: V(0, 1, 0), color: [1, 0.8, 0.4] }); scene.add(sp);
  const rs = [1, -1].map((s, i) => { const p = sparks(160, { speed: 2.4, spread: 1.0, gravity: -6, life: 0.8, size: 0.075, seed: 11 + i, dir: V(s * 0.6, 0.5, 0.6), color: [1, 0.65, 0.3] }); scene.add(p); return p; });
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const ft = Math.max(0, t - TS), fb = Math.min(ft, TB - TS);
      let y = y0 - 0.5 * 6 * fb * fb; const vb = 6 * (TB - TS);
      if (t > TB) { const bt = t - TB; const dur = 0.3; const k = Math.min(bt, dur); y -= vb * k - 0.5 * (vb / dur) * k * k; }
      car.position.set(0, y, 0);
      const top = y + car.userData.hitch.y;
      cb.set(top, ft > 0 ? top + 1.0 + ft * 3 : top + 8);
      sp.position.set(0, top, 0); sp.update(t - TS);
      const bk = smooth(range(t, TB - 0.05, TB + 0.05)); car.setBrake(bk);
      rs.forEach((p, i) => { p.position.set((i ? -1 : 1) * (RX - 0.02), y + 0.15, 0.35); p.update(t - TB); });
      const k = smooth(range(ft, 0, 0.3)), calm = smooth(range(t, TB + 0.5, TB + 1.4));
      man.setPose(mix(mix(STAND, { ...ARMS_UP, neck: [0.2, 0, 0] }, k), { ...STAND, neck: [-0.1, 0, 0] }, calm)); man.root.position.y = 0.2 * k * (1 - smooth(range(t, TB, TB + 0.2))); man.setMouth(0.8 * k * (1 - calm) + 0.1);
      aimSun(scene, car.position);
      const s = shake(t, t > TB ? 8 * Math.exp(-(t - TB) * 3) : ft > 0 ? 3 : 0.3, 7);
      const kk = easeInOut(range(t, 0, 3.25));
      place(c, [lerp(1.6, 1.1, kk) + s[0], y + 1.2 + s[1], lerp(6.6, 6.0, kk)], [0, y + 0.75, 0]);
      return { dof: { focus: 5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 10: safe: relieved, hands on hips, camera pulls back ============
function shot10({ makeStage }) {
  const { scene, car, man, cb } = liftStage(makeStage);
  const y = 6 * FLOOR_H - 3.6; car.position.set(0, y, 0); car.setBrake(1);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      cb.set(y + car.userData.hitch.y, y + car.userData.hitch.y + 1.0);
      const k = smooth(range(t, 0.2, 0.9));
      man.setPose(mix({ ...STAND, neck: [-0.1, 0, 0] }, { ...STAND, lSh: [0.3, 0, 0.9], rSh: [0.3, 0, -0.9], lEl: [-1.9, 0, 0], rEl: [-1.9, 0, 0], neck: [0.05, 0, 0], chest: [-0.05 + Math.sin(t * 2) * 0.02, 0, 0] }, k));
      man.setMouth(0.25 + 0.15 * Math.sin(t * 3));
      aimSun(scene, car.position);
      const kk = easeInOut(range(t, 0, 4.25));
      place(c, [lerp(0.5, 1.2, kk), y + lerp(1.55, 2.3, kk), lerp(2.8, 6.0, kk)], [0.05, y + lerp(1.55, 1.25, kk), 0]);
      return { dof: { focus: c.position.distanceTo(V(0, y + 1.5, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 3.95, build: shot1 },
  { start: 3.95, end: 6.7, build: shot2 },
  { start: 6.7, end: 10.05, build: shot3 },
  { start: 10.05, end: 13.0, build: shot4 },
  { start: 13.0, end: 16.45, build: shot5 },
  { start: 16.45, end: 19.5, build: shot6 },
  { start: 19.5, end: 23.55, build: shot7 },
  { start: 23.55, end: 25.1, build: shot8 },
  { start: 25.1, end: 28.35, build: shot9 },
  { start: 28.35, end: DURATION + 1, build: shot10 },
];
