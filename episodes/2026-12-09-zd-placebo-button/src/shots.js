import * as THREE from 'three';
import { makeToon, walk } from './toon.js';
import { streetStage, pedSignal, controlRoom, drawScreen } from './street.js';
import { sparks } from './props.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 50.7;
export const FADES = [];
export const CALLOUTS = [];
// one word at a time (filled from the voice's word timings)
export { CAPTIONS } from './caps.js';

const POLE = V(2.6, 0.16, 5.3);
const MAN = { shirt: '#ffffff', pants: '#2b2f3a', tie: '#c0392b', hair: 'short', hairColor: '#2e2219' };
const LADY = { shirt: '#8e5bd1', skirt: true, hair: 'bun', glasses: true, height: 1.5 };
const WORKER = { shirt: '#2c5aa0', pants: '#3a3f4b', hat: 'hard', vest: '#c8f03c' };
const C = { s: 0.16 };
function street(makeStage, extra = {}) {
  const scene = streetStage(makeStage, { sunDir: [-5, 4.5, -6], ...extra });
  const ped = pedSignal(); ped.position.copy(POLE); ped.rotation.y = Math.PI; scene.add(ped);
  return { scene, ped };
}
function person(scene, look, x, z) { const p = makeToon(look); p.root.position.set(x, C.s, z); scene.add(p.root); return p; }
const PRESS = (k) => ({ armR: lerp(1.9, 2.25, k), bendR: lerp(-0.2, 0.15, k) });
const tap = (t, rate) => Math.max(0, Math.sin(t * Math.PI * 2 * rate)) ** 0.6;

// A: hook, close on the button being jabbed
function A({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(32);
  return { scene, camera: c, update(t) {
    const k = tap(t, 2.2);
    man.draw({ ...PRESS(k), mouth: 'flat', brows: 0.3, eyes: 'dot', look: -0.6 });
    ped.userData.button.userData.press(k); ped.userData.set('hand');
    const z = easeInOut(range(t, 0, 2.2));
    place(c, [POLE.x + 0.15, 1.35, POLE.z - lerp(1.5, 1.2, z)], [POLE.x + 0.15, 1.3, POLE.z]); man.face(c);
    return { dof: { focus: c.position.distanceTo(V(POLE.x, 1.3, POLE.z)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.5 };
  } };
}
// B: medium, nothing happens
function B({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(38);
  return { scene, camera: c, update(t) {
    const k = t < 0.9 ? tap(t, 2) : 0;
    man.draw({ ...(t < 0.9 ? PRESS(k) : { armR: -0.2 }), mouth: 'flat', look: t > 1.2 ? -0.7 : -0.4, eyes: 'dot', holdR: t < 0.9 ? null : 'bag' });
    ped.userData.button.userData.press(k);
    place(c, [POLE.x + 0.3 - t * 0.08, 1.45, POLE.z - 3.2 + t * 0.15], [POLE.x + 0.25, 1.35, POLE.z]); man.face(c);
    return { dof: { focus: 3.1, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
  } };
}
// C: wide street, he walks to work
function Cw({ makeStage }) {
  const { scene } = street(makeStage);
  const man = person(scene, MAN, 0, 6.4);
  const c = cam(40);
  return { scene, camera: c, update(t) {
    const x = lerp(-6, POLE.x + 0.5, t / 2.25);
    man.root.position.x = x; man.draw({ ...walk(t * 1.6), mouth: 'flat', holdR: 'bag', look: -0.2 });
    place(c, [x + 2.5, 1.8, 1.2], [x - 0.4, 1.0, 6.4]); man.face(c);
    return { dof: { focus: 5.5, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.55 };
  } };
}
// D: low angle at the corner, first press
function D({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(40);
  return { scene, camera: c, update(t) {
    const k = t > 0.6 && t < 1.2 ? Math.sin((t - 0.6) / 0.6 * Math.PI) : 0;
    man.draw({ ...(t > 0.4 ? PRESS(k) : { armR: -0.2 }), holdR: t > 0.4 ? null : 'bag', mouth: 'smile', eyes: 'dot', look: -0.5 });
    ped.userData.button.userData.press(k);
    place(c, [POLE.x - 0.6, 0.55, POLE.z - 2.4 + t * 0.1], [POLE.x + 0.15, 1.6, POLE.z]); man.face(c);
    return { dof: { focus: 2.5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
  } };
}
// E: once, twice, ten times
function E({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    const rate = t < 1.2 ? 1.4 : 5; const k = tap(t, rate);
    const anger = smooth(range(t, 0.8, 2.2));
    man.draw({ ...PRESS(k), mouth: anger > 0.5 ? 'grit' : 'flat', brows: anger, sweat: anger > 0.6, look: -0.5 });
    ped.userData.button.userData.press(k);
    const s = shake(t, anger * 4);
    place(c, [POLE.x + 0.5 + s[0], 1.5 + s[1], POLE.z - lerp(2.0, 1.4, easeInOut(range(t, 0, 2.25)))], [POLE.x + 0.3, 1.3, POLE.z]); man.face(c);
    return { dof: { focus: 1.7, aperture: 0.003, maxblur: 0.009 }, bloom: 0.5 };
  } };
}
// F: the light takes exactly as long (over-the-shoulder at the signal)
function F({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(30);
  return { scene, camera: c, update(t) {
    man.draw({ armR: -0.2, holdR: 'bag', mouth: 'frown', brows: 0.5, look: 0.2, legL: 0.12 + 0.1 * Math.max(0, Math.sin(t * 9)) });
    ped.userData.set('hand');
    place(c, [POLE.x - 0.9, 1.9, POLE.z - 2.6], [POLE.x, 2.75, POLE.z]); man.face(c);
    return { dof: { focus: c.position.distanceTo(V(POLE.x, 3, POLE.z)), aperture: 0.004, maxblur: 0.012 }, bloom: 0.7 };
  } };
}
// G: he smashes it with the briefcase
function G({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.48, POLE.z + 0.05);
  const sp = sparks(50, { speed: 1.2, spread: 1.6, gravity: 3, life: 0.6, size: 0.012, seed: 4, color: [1, 0.8, 0.4] }); scene.add(sp);
  const c = cam(36); const TH = 1.55;
  return { scene, camera: c, update(t) {
    const it = t - TH;
    const wind = smooth(range(t, 0.2, 1.2)), hit = smooth(range(t, 1.2, TH));
    man.draw({ armR: lerp(lerp(-0.2, -2.6, wind), 1.6, hit), bendR: 0, holdR: 'bag', bagRot: lerp(0, -1.2, wind) + hit * 2, mouth: 'grit', brows: 1, eyes: 'dot', look: -0.6, tilt: lerp(0, -0.12, wind) + hit * 0.2 });
    ped.userData.button.userData.press(it > 0 ? Math.exp(-it * 6) : 0);
    sp.position.set(POLE.x, 1.32, POLE.z - 0.12); sp.update(it);
    const s = shake(t, it > 0 ? 8 * Math.exp(-it * 4) : 0.3, 3);
    place(c, [POLE.x + 0.4 + s[0], 1.45 + s[1], POLE.z - 2.3], [POLE.x + 0.3, 1.3, POLE.z]); man.face(c);
    return { dof: { focus: 2.3, aperture: 0.003, maxblur: 0.009 }, bloom: 0.6 };
  } };
}
// H: "Nothing."
function H({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const c = cam(26);
  return { scene, camera: c, update(t) {
    ped.userData.set('hand');
    place(c, [POLE.x, 2.95, POLE.z - 2.0 + t * 0.12], [POLE.x, 3.0, POLE.z]);
    return { dof: { focus: 1.85, aperture: 0.01, maxblur: 0.012 }, bloom: 0.9 };
  } };
}
// I + J: the old lady taps once, light turns green
function lady(makeStage, t0) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.75, POLE.z + 0.25);
  const old = person(scene, LADY, POLE.x - 1.8, POLE.z + 0.15);
  return { scene, ped, man, old };
}
function I({ makeStage }) {
  const { scene, ped, man, old } = lady(makeStage);
  const c = cam(38);
  return { scene, camera: c, update(t) {
    const arrive = easeOut(range(t, 0, 1.6));
    old.root.position.x = lerp(POLE.x - 2.4, POLE.x - 0.32, arrive);
    const k = t > 1.9 && t < 2.4 ? Math.sin((t - 1.9) / 0.5 * Math.PI) : 0;
    old.draw({ ...(arrive < 1 ? walk(t * 1.2, 0.6) : {}), ...(t > 1.7 ? { armL: -1.95 - 0.25 * k } : {}), mouth: 'smile', eyes: 'happy', look: 0.4 });
    man.draw({ armR: -0.2, holdR: 'bag', mouth: 'frown', brows: 0.6, sweat: true, look: 0.7 });
    ped.userData.button.userData.press(k);
    place(c, [POLE.x + 0.1, 1.3, POLE.z - 3.0 + t * 0.15], [POLE.x + 0.1, 1.05, POLE.z]); man.face(c); old.face(c);
    return { dof: { focus: 3, aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
  } };
}
function J({ makeStage }) {
  const { scene, ped, man, old } = lady(makeStage);
  const c = cam(40); const TG = 0.9;
  return { scene, camera: c, update(t) {
    const go = t > TG;
    ped.userData.set(go ? 'walk' : 'hand');
    const cross = easeIn(range(t, TG + 0.4, 2.6));
    old.root.position.set(POLE.x - 0.32 - cross * 0.4, C.s * (1 - cross), POLE.z - cross * 3.2);
    old.draw({ ...(cross > 0 ? walk(t * 1.3, 0.6) : {}), mouth: 'smile', eyes: 'happy' });
    man.draw({ armR: -0.2, holdR: 'bag', mouth: go ? 'open' : 'frown', eyes: go ? 'wide' : 'dot', brows: go ? -0.4 : 0.6, look: 0.6 });
    place(c, [POLE.x - 0.9, 1.6, POLE.z - 2.8], [POLE.x + 0.2, 1.6, POLE.z]); man.face(c); old.face(c);
    return { dof: { focus: 2.9, aperture: 0.002, maxblur: 0.008 }, bloom: 0.6 };
  } };
}
// K: follows a city worker
function K({ makeStage }) {
  const { scene } = street(makeStage);
  const wk = person(scene, WORKER, -2, 7.6); const man = person(scene, MAN, -4, 7.4);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.4, 0.1), new THREE.MeshStandardMaterial({ color: 0x2c6e49 })); door.position.set(4.2, 1.36, 8.95); scene.add(door);
  const c = cam(40);
  return { scene, camera: c, update(t) {
    const xw = lerp(-2, 4.1, t / 2.95), xm = lerp(-4.4, 2.6, t / 2.95);
    wk.root.position.x = xw; wk.draw({ ...walk(t * 1.5), mouth: 'flat', look: -0.3 });
    man.root.position.x = xm; man.draw({ ...walk(t * 1.5 + 0.4), holdR: 'bag', mouth: 'flat', brows: 0.4, look: -0.4 });
    place(c, [xw - 1.5, 1.5, 3.4], [xw - 0.5, 1.2, 7.8]); wk.face(c); man.face(c);
    return { dof: { focus: 4.5, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.55 };
  } };
}
// L/M/N: control room
function room(makeStage) {
  const scene = controlRoom(makeStage);
  const wk = person(scene, WORKER, 1.3, -1.2); const man = person(scene, MAN, -0.7, -0.9);
  return { scene, wk, man };
}
function L({ makeStage }) {
  const { scene, wk, man } = room(makeStage);
  const c = cam(40);
  return { scene, camera: c, update(t) {
    drawScreen(scene.userData.screen, 'timer', t);
    wk.draw({ armL: -1.9, mouth: 'smile', eyes: 'dot', look: -0.4 });
    man.draw({ armR: -0.2, holdR: 'bag', mouth: t > 1.2 ? 'open' : 'flat', eyes: t > 1.2 ? 'wide' : 'dot', look: 0.3 });
    place(c, [lerp(0.4, 0.2, t / 3), 1.7, lerp(3.2, 2.7, t / 3)], [0.2, 1.7, -2.5]); wk.face(c); man.face(c);
    return { dof: { focus: 3.6, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.7 };
  } };
}
function M({ makeStage }) {
  const { scene, man } = room(makeStage);
  man.root.position.set(-2.9, 0, -1.6);
  const c = cam(34);
  return { scene, camera: c, update(t) {
    drawScreen(scene.userData.screen, 'timer', t + 3);
    man.draw({ armR: -0.2, holdR: 'bag', mouth: 'o', eyes: 'wide', sweat: true, look: -0.6 });
    place(c, [-2.7, 1.2, -0.2 - t * 0.1], [-3.55, 0.7, -2.4]); man.face(c);
    return { dof: { focus: 2.3, aperture: 0.004, maxblur: 0.01 }, bloom: 0.5 };
  } };
}
function N({ makeStage }) {
  const { scene, wk, man } = room(makeStage);
  const c = cam(48);
  return { scene, camera: c, update(t) {
    drawScreen(scene.userData.screen, t < 0.6 ? 'timer' : 'count', Math.max(0, t - 0.6));
    wk.draw({ armL: -2.2, bendL: 0.3, mouth: 'smile', look: -0.5 });
    man.draw({ armR: -0.2, holdR: 'bag', mouth: t > 2 ? 'open' : 'flat', eyes: t > 2 ? 'wide' : 'dot', look: 0.4, sweat: t > 3 });
    const k = easeInOut(range(t, 0, 6.9));
    place(c, [lerp(-0.3, 0, k), lerp(1.5, 2.3, k), lerp(4.4, 3.0, k)], [0, lerp(1.8, 2.3, k), -2.8]); wk.face(c); man.face(c);
    return { dof: { focus: c.position.distanceTo(V(0, 2.3, -2.85)), aperture: 0.002, maxblur: 0.007 }, bloom: 0.75 };
  } };
}
// O: why not rip them out? he yanks the box
function O({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.4, POLE.z + 0.05);
  const c = cam(36);
  return { scene, camera: c, update(t) {
    const y = Math.sin(t * 14) * 0.15;
    man.draw({ armR: 2.0 + y, armL: 1.2 + y, bendL: 0.6, mouth: 'grit', brows: 1, sweat: true, tilt: 0.12 + y * 0.3, look: -0.6 });
    const s = shake(t, 3, 4);
    place(c, [POLE.x + 0.4 + s[0], 1.4, POLE.z - 2.2 + s[1]], [POLE.x + 0.25, 1.25, POLE.z]); man.face(c);
    return { dof: { focus: 2.2, aperture: 0.003, maxblur: 0.009 }, bloom: 0.5 };
  } };
}
// P: everyone waits patiently for the walk signal
function P({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const looks = [{ shirt: '#e74c3c', hair: 'short', hairColor: '#7b4a1e' }, { shirt: '#27ae60' }, LADY, { shirt: '#f39c12', hair: 'short' }, MAN];
  const crowd = looks.map((l, i) => person(scene, l, POLE.x + 0.5 + i * 0.55, POLE.z + 0.15 + (i % 2) * 0.35));
  const c = cam(40); const TG = 3.9;
  return { scene, camera: c, update(t) {
    const go = t > TG; ped.userData.set(go ? 'walk' : 'hand');
    const k = t > 0.6 && t < 1.1 ? Math.sin((t - 0.6) / 0.5 * Math.PI) : 0;
    ped.userData.button.userData.press(k);
    crowd.forEach((p, i) => {
      const cross = easeIn(range(t, TG + 0.2 + i * 0.1, TG + 2));
      p.root.position.z = POLE.z + 0.15 + (i % 2) * 0.35 - cross * 3;
      p.draw({ ...(cross > 0 ? walk(t * 1.4 + i * 0.3, 0.7) : {}), ...(i === 0 && t < 1.3 ? { armL: -1.9 - 0.3 * k } : {}), mouth: 'smile', eyes: go ? 'happy' : 'dot', look: 0.2, holdR: i === 4 ? 'bag' : null });
      p.face(c);
    });
    place(c, [POLE.x + 1.3 - t * 0.05, 1.7, POLE.z - 4.2 + t * 0.12], [POLE.x + 1.3, 1.25, POLE.z]);
    return { dof: { focus: 4, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.55 };
  } };
}
// Q: the button smirks: it controls you
function Q({ makeStage }) {
  const { scene, ped } = street(makeStage);
  const man = person(scene, MAN, POLE.x + 0.42, POLE.z + 0.05);
  const c = cam(30);
  return { scene, camera: c, update(t) {
    const k = t > 0.3 && t < 0.8 ? Math.sin((t - 0.3) / 0.5 * Math.PI) : 0;
    man.draw({ ...(t < 1.0 ? PRESS(k) : { armR: -0.2 }), holdR: t < 1.0 ? null : 'bag', mouth: 'smile', eyes: 'happy', look: -0.3 });
    ped.userData.button.userData.press(k); ped.userData.button.userData.face(t > 1.6 ? 'smirk' : null);
    const z = easeInOut(range(t, 0.8, 3.2));
    place(c, [POLE.x + lerp(0.4, 0.02, z), lerp(1.45, 1.32, z), POLE.z - lerp(1.8, 0.42, z)], [POLE.x + lerp(0.25, 0, z), 1.31, POLE.z]); man.face(c);
    return { dof: { focus: c.position.distanceTo(V(POLE.x, 1.31, POLE.z - 0.12)), aperture: 0.006, maxblur: 0.012 }, bloom: 0.55 };
  } };
}

export const SHOTS = [
  { start: 0.0, end: 2.2, build: A }, { start: 2.2, end: 4.35, build: B }, { start: 4.35, end: 6.6, build: Cw },
  { start: 6.6, end: 8.75, build: D }, { start: 8.75, end: 11.0, build: E }, { start: 11.0, end: 13.5, build: F },
  { start: 13.5, end: 17.1, build: G }, { start: 17.1, end: 17.85, build: H }, { start: 17.85, end: 20.5, build: I },
  { start: 20.5, end: 23.05, build: J }, { start: 23.05, end: 26.0, build: K }, { start: 26.0, end: 29.1, build: L },
  { start: 29.1, end: 31.0, build: M }, { start: 31.0, end: 37.95, build: N }, { start: 37.95, end: 41.55, build: O },
  { start: 41.55, end: 47.2, build: P }, { start: 47.2, end: DURATION + 1, build: Q },
];
