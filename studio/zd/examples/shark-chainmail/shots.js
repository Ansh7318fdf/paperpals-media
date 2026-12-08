import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, rippleOverlay } from './props.js';
import { seaStage, shark, bubbles } from './ocean.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 32.66;

// [start, text, end?]
export const CAPTIONS = [
  [0.16, 'If a great'], [0.56, 'white shark'], [1.52, 'bit you'], [1.92, 'wearing'], [2.4, 'chain mail'],
  [3.52, 'would you survive?'], [4.80, 'Some people think'], [5.68, 'armor would be'], [6.64, 'useless underwater'],
  [7.92, 'But divers'], [8.88, 'have actually worn'], [10.0, 'steel mesh suits'], [11.04, 'around sharks'],
  [12.0, 'since the'], [12.59, '1970s'], [13.60, 'Each suit'], [14.48, 'is thousands'], [15.3, 'of tiny'],
  [15.92, 'steel rings'], [17.36, 'So when'], [17.8, 'a shark'], [18.08, 'bites'], [18.80, 'its razor-sharp'],
  [19.5, 'teeth'], [20.16, "can't slice"], [20.7, 'through'], [21.04, 'the links'], [21.84, 'But a big'],
  [22.32, 'great white'], [23.2, 'can bite'], [23.84, 'with up to'], [24.61, '1.8 tonnes'], [25.3, 'of force'],
  [25.84, 'So the mesh'], [26.48, 'stops the cuts'], [27.6, 'but not'], [28.0, 'the crushing'], [28.48, 'pressure'],
  [29.12, "You'd keep"], [29.6, 'your skin'], [30.48, 'but maybe not'], [31.2, 'your bones', 32.46],
];
// dip to black on the "But" turn
export const FADES = [[7.7, 7.86, 7.9, 8.05]];

function surfaceHit(scene, target, from, to) {
  scene.updateMatrixWorld(true);
  const rc = new THREE.Raycaster(from, to.clone().sub(from).normalize(), 0, 10);
  const hits = rc.intersectObject(target, false);
  if (!hits.length) return { point: to.clone(), normal: from.clone().sub(to).normalize() };
  return { point: hits[0].point, normal: hits[0].face.normal.clone().transformDirection(target.matrixWorld) };
}
const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
// "standing" on the sea floor, arms slightly floating
const FLOAT = {
  lSh: [0.1, 0, 0.35], rSh: [0.1, 0, -0.35], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0],
  lHip: [0.05, 0, 0.08], rHip: [-0.05, 0, -0.08], lKn: [0.15, 0, 0], rKn: [0.1, 0, 0], lAn: [0.5, 0, -0.08], rAn: [0.45, 0, 0.08],
};
function floatPose(h, t, extra = {}) {
  const p = { ...FLOAT, ...extra };
  const w = Math.sin(t * 1.3);
  p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0];
  p.lSh = [p.lSh[0] + 0.06 * w, p.lSh[1], p.lSh[2] + 0.05 * w]; p.rSh = [p.rSh[0] - 0.06 * w, p.rSh[1], p.rSh[2] - 0.05 * w];
  p.drop = (extra.drop || 0) + 0.02 * Math.sin(t * 0.9);
  h.setPose(p);
}
function handsOnHips(h) {
  for (const [s, k] of [[1, 'l'], [-1, 'r']]) {
    h.root.updateMatrixWorld(true);
    const T = h.root.localToWorld(V(s * 0.21, 0.98, 0.03));
    const P = h.root.localToWorld(V(s * 0.75, 1.15, -0.25));
    const hint = h.root.localToWorld(V(-s, 0, 0)).sub(h.root.getWorldPosition(V(0, 0, 0)));
    ikArm(h, k, T, P, hint);
  }
}
function diverWithBubbles(scene) {
  const man = makeHuman('diver'); scene.add(man.root);
  const bb = bubbles(18, 7); scene.add(bb);
  return { man, bb, bubbleAt: () => { man.root.updateMatrixWorld(true); bb.position.copy(man.j.head.localToWorld(V(0.06, 0.04, 0.16))); } };
}
const SEA = (scene, t, c) => scene.userData.seaUpdate(t, c);

// ============ 1: shark glides in toward the diver ============
function shot1({ makeStage }) {
  const scene = seaStage(makeStage);
  const { man, bb, bubbleAt } = diverWithBubbles(scene); man.root.rotation.y = 0.35;
  const sh = shark(); scene.add(sh);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      floatPose(man, t, { neck: [0, 0.5 * smooth(range(t, 1.5, 3)), 0] });
      bubbleAt(); bb.update(t);
      const k = easeOut(range(t, 0, 4.7));
      sh.position.set(lerp(5.5, 1.9, k), 1.35 + Math.sin(t) * 0.05, lerp(-3.2, -0.7, k));
      sh.rotation.y = Math.PI + 0.35 - 0.2 * k; sh.swim(t, 1, smooth(range(t, 3.0, 4.4)) * 0.8);
      const kk = easeInOut(range(t, 0, 4.7));
      place(c, [lerp(-1.4, -1.1, kk), lerp(1.0, 1.15, kk), lerp(4.6, 3.6, kk)], [0.8, 1.25, -0.4]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(V(0.3, 1.3, -0.2)), aperture: 0.0016, maxblur: 0.006 }, bloom: 0.45 };
    },
  };
}

// ============ 2: "armor would be useless" — diver shrugs ============
function shot2({ makeStage }) {
  const scene = seaStage(makeStage, { seed: 9 });
  const { man, bb, bubbleAt } = diverWithBubbles(scene);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const shrug = Math.max(0, Math.sin(range(t, 0.9, 2.2) * Math.PI));
      floatPose(man, t, {
        lSh: [0.15, 0, 0.55 + 0.5 * shrug], rSh: [0.15, 0, -0.55 - 0.5 * shrug], lEl: [-1.2 * shrug - 0.3, 0, 0], rEl: [-1.2 * shrug - 0.3, 0, 0],
        neck: [0.05, 0.25 * Math.sin(t * 2.4) * smooth(range(t, 0.2, 1.0)), 0.15 * shrug], head: [0, 0, 0],
      });
      bubbleAt(); bb.update(t);
      const k = easeInOut(range(t, 0, 3.1));
      place(c, [lerp(0.55, 0.35, k), lerp(1.55, 1.5, k), lerp(2.2, 1.8, k)], [0, 1.35, 0]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(V(0, 1.4, 0)), aperture: 0.003, maxblur: 0.008 }, bloom: 0.4 };
    },
  };
}

// ============ 3: shark circles the calm diver (orbit) ============
function shot3({ makeStage }) {
  const scene = seaStage(makeStage, { seed: 12 });
  const { man, bb, bubbleAt } = diverWithBubbles(scene);
  const sh = shark(); scene.add(sh);
  const c = cam(42);
  return {
    scene, camera: c,
    update(t) {
      floatPose(man, t, { neck: [0, 0.6 * Math.sin(t * 0.55 + 1.4), 0] });
      handsOnHips(man);
      bubbleAt(); bb.update(t);
      const a = t * 0.55 + 1.2, R = 2.2;
      sh.position.set(Math.cos(a) * R, 1.5 + Math.sin(t * 0.8) * 0.12, Math.sin(a) * R);
      sh.rotation.y = -a - Math.PI / 2 + Math.PI; sh.swim(t, 0.8, 0.1);
      sh.rotation.y = Math.atan2(-Math.cos(a), Math.sin(a)) ;
      const ca = -0.6 + t * 0.12;
      place(c, [Math.sin(ca) * 4.6, 1.9, Math.cos(ca) * 4.6], [0, 1.2, 0]);
      SEA(scene, t, c);
      return { dof: { focus: 4.6, aperture: 0.0012, maxblur: 0.005 }, bloom: 0.45 };
    },
  };
}

// ============ 4: macro across the steel rings ============
function shot4({ makeStage }) {
  const scene = seaStage(makeStage, { seed: 3, fog: 0.04 });
  const { man } = diverWithBubbles(scene);
  const glint = glowSprite(0xe8fbff, 0.05); scene.add(glint);
  const c = cam(30);
  return {
    scene, camera: c,
    update(t) {
      floatPose(man, t, { lSh: [0.1, 0, 0.3], rSh: [0.1, 0, -0.3] });
      const k = easeInOut(range(t, 0, 3.8));
      place(c, [lerp(-0.22, 0.2, k), lerp(1.42, 1.3, k), lerp(0.55, 0.5, k)], [lerp(-0.06, 0.08, k), 1.35, 0.1]);
      const g = range(t, 1.2, 2.6);
      glint.position.set(lerp(-0.12, 0.14, g), 1.38, 0.24); glint.material.opacity = Math.sin(g * Math.PI) * 0.6; glint.scale.setScalar(0.03 + 0.05 * Math.sin(g * Math.PI));
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(V(0, 1.35, 0.2)), aperture: 0.03, maxblur: 0.014 }, bloom: 0.7 };
    },
  };
}

// ============ 5: slow-motion bite on the forearm, teeth skid on the mesh ============
function shot5({ makeStage }) {
  const scene = seaStage(makeStage, { seed: 21 });
  const { man, bb, bubbleAt } = diverWithBubbles(scene); man.root.rotation.y = -0.5;
  const sh = shark(); scene.add(sh);
  const sp = sparks(60, { speed: 0.6, spread: 1.4, gravity: 0.3, life: 0.9, size: 0.006, seed: 5, color: [0.85, 0.95, 1] }); scene.add(sp);
  const c = cam(36);
  const TB = 2.0;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TB;
      const flinch = it > 0 ? Math.min(1, it * 4) : 0;
      floatPose(man, t, {
        lSh: [-1.2, 0.2, 0.25], lEl: [-0.15, 0, 0], rSh: [0.2, 0, -0.5 - 0.4 * flinch], rEl: [-0.8, 0, 0],
        neck: [0.15 * flinch, 0.4, 0], chest: [-0.1 * flinch, 0.15 * flinch, 0], spine: [-0.08 * flinch, 0, 0],
      });
      man.setMouth(flinch * 0.9);
      bubbleAt(); bb.update(t * (1 + flinch));
      man.root.updateMatrixWorld(true);
      const hand = man.j.lWr.localToWorld(V(0, 0.08, 0));
      const fore = man.j.lEl.localToWorld(V(0, -0.15, 0));
      // shark lunges in slow motion, mouth around the forearm
      const k = easeOut(range(t, 0, TB));
      const target = fore.clone();
      sh.rotation.y = Math.PI;
      const dir = V(Math.cos(sh.rotation.y), 0, -Math.sin(sh.rotation.y)); // nose direction
      sh.updateMatrixWorld(true);
      const mouthLocal = V(1.12, -0.2, 0);
      const offset = mouthLocal.clone().applyQuaternion(sh.quaternion);
      const endPos = target.clone().sub(offset).add(V(-0.0, 0.0, 0));
      sh.position.copy(endPos).addScaledVector(dir, -(1 - k) * 2.2);
      const open = it < 0 ? smooth(range(t, 0.3, 1.4)) : 1 - 0.75 * easeOut(range(it, 0, 0.35));
      sh.swim(t * 0.5, 1, open);
      if (it > 0) sp.position.copy(fore).add(V(0.02, 0.06, 0.04));
      sp.update(it);
      const kk = easeInOut(range(t, 0, 4.4));
      const s = shake(t, it > 0 ? 2.5 * Math.exp(-it * 3) : 0.3, 4);
      place(c, [fore.x + lerp(0.1, -0.05, kk) + s[0] * 0.3, fore.y + 0.25 + s[1] * 0.3, fore.z + lerp(2.3, 1.9, kk)], [fore.x + 0.02, fore.y + 0.05, fore.z]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(fore), aperture: 0.004, maxblur: 0.01 }, bloom: 0.6 };
    },
  };
}

// ============ 6: 1.8 tonnes — jaws clamp the torso, red force ripple ============
function biteTorso(makeStage, seed) {
  const scene = seaStage(makeStage, { seed });
  const { man, bb, bubbleAt } = diverWithBubbles(scene);
  floatPose(man, 0);
  const sh = shark(); scene.add(sh);
  const hit = surfaceHit(scene, man.armor.plate, V(0.9, 1.25, 0.3), V(0.0, 1.2, 0.0));
  sh.rotation.y = Math.PI + 0.25;
  sh.updateMatrixWorld(true);
  const off = V(1.12, -0.2, 0).applyQuaternion(sh.quaternion);
  sh.position.copy(hit.point).sub(off).add(V(0.12, -0.02, 0.03));
  const rp = rippleOverlay(man.armor.plate);
  return { scene, man, bb, bubbleAt, sh, hit, rp };
}
function shot6({ makeStage }) {
  const { scene, man, bb, bubbleAt, sh, hit, rp } = biteTorso(makeStage, 30);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const sq = 0.5 + 0.5 * Math.sin(t * 9);
      floatPose(man, t, { spine: [0, 0, 0.08], chest: [0.04, -0.08, 0.04], neck: [0.2, -0.4, 0], lSh: [-0.4, 0, 0.9], rSh: [0.3, 0, -0.9], lEl: [-1.4, 0, 0], rEl: [-1.0, 0, 0] });
      man.setMouth(0.7 + 0.2 * sq);
      bubbleAt(); bb.update(t * 1.6);
      sh.swim(t * 0.3, 1, 0.25 + 0.05 * sq);
      const u = rp.material.uniforms;
      u.uCenter.value.copy(man.armor.plate.worldToLocal(hit.point.clone()));
      u.uAmp.value = Math.min(1, t * 3); u.uRadius.value = 0.04 + easeOut(range(t, 0, 3.5)) * 0.32; u.uTime.value = t; u.uRings.value = 300; u.uSpot.value = 0.05;
      const k = easeInOut(range(t, 0, 4));
      const s = shake(t, 1.6, 9);
      place(c, [lerp(0.9, 0.7, k) + s[0], 1.55 + s[1], lerp(1.9, 1.5, k)], [0.25, 1.25, 0]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(hit.point), aperture: 0.003, maxblur: 0.008 }, bloom: 0.55 };
    },
  };
}
// ============ 7: cuts stopped, pressure not — close on the face + ripple ============
function shot7({ makeStage }) {
  const { scene, man, bb, bubbleAt, sh, hit, rp } = biteTorso(makeStage, 31);
  const c = cam(32);
  return {
    scene, camera: c,
    update(t) {
      floatPose(man, t, { spine: [0, 0, 0.08], chest: [0.04, -0.08, 0.04], neck: [0.25, -0.5, 0], head: [0.1, 0, 0], lSh: [-0.4, 0, 0.9], rSh: [0.3, 0, -0.9], lEl: [-1.4, 0, 0], rEl: [-1.0, 0, 0] });
      man.setMouth(0.85 + 0.1 * Math.sin(t * 7));
      bubbleAt(); bb.update(t * 2);
      sh.swim(t * 0.3, 1, 0.2);
      const u = rp.material.uniforms;
      u.uCenter.value.copy(man.armor.plate.worldToLocal(hit.point.clone()));
      u.uAmp.value = 1; u.uRadius.value = 0.3 + easeOut(range(t, 0, 3)) * 0.3; u.uTime.value = t * 0.8; u.uRings.value = 360;
      u.uBlot.value = 0; u.uSpotAmp.value = 0.9;
      const k = easeInOut(range(t, 0, 3.2));
      const s = shake(t, 0.8, 2);
      place(c, [lerp(-0.55, -0.4, k) + s[0], lerp(1.45, 1.5, k) + s[1], lerp(1.35, 1.1, k)], [0.1, lerp(1.35, 1.45, k), 0.05]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(V(0.05, 1.5, 0.1)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.55 };
    },
  };
}
// ============ 8: shark leaves, diver holds his ribs ============
function shot8({ makeStage }) {
  const scene = seaStage(makeStage, { seed: 40 });
  const { man, bb, bubbleAt } = diverWithBubbles(scene); man.root.rotation.y = 0.3;
  const sh = shark(); scene.add(sh);
  const rp = rippleOverlay(man.armor.plate);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      floatPose(man, t, { spine: [0.15, 0, 0.1], chest: [0.12, 0, 0.05], neck: [0.2, 0.3 * Math.sin(t * 0.8), 0], drop: -0.06 });
      man.root.updateMatrixWorld(true);
      // left hand clutches the ribs
      ikArm(man, 'l', man.root.localToWorld(V(0.12, 1.25, 0.12)), man.root.localToWorld(V(0.7, 1.0, -0.2)), V(1, -0.3, 0));
      man.setMouth(0.35 + 0.15 * Math.sin(t * 3));
      bubbleAt(); bb.update(t);
      const k = easeIn(range(t, 0, 3.6));
      sh.position.set(lerp(0.9, -5, k), 1.6 + k * 0.4, lerp(-0.8, -3.5, k)); sh.rotation.y = Math.PI - 0.5; sh.swim(t, 1.3, 0);
      const u = rp.material.uniforms;
      u.uCenter.value.set(0.12, 0.05, 0.12); u.uAmp.value = 0.6; u.uRadius.value = 0.25; u.uTime.value = t; u.uBlot.value = 0;
      const kk = easeInOut(range(t, 0, 3.6));
      place(c, [lerp(-0.4, -0.9, kk), lerp(1.5, 1.6, kk), lerp(2.0, 3.6, kk)], [0, 1.3, 0]);
      SEA(scene, t, c);
      return { dof: { focus: c.position.distanceTo(V(0, 1.3, 0)), aperture: 0.002, maxblur: 0.006 }, bloom: 0.45, exposure: lerp(1, 0.85, kk) };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 4.75, build: shot1 },
  { start: 4.75, end: 7.88, build: shot2 },
  { start: 7.88, end: 13.55, build: shot3 },
  { start: 13.55, end: 17.3, build: shot4 },
  { start: 17.3, end: 21.78, build: shot5 },
  { start: 21.78, end: 25.82, build: shot6 },
  { start: 25.82, end: 29.05, build: shot7 },
  { start: 29.05, end: DURATION + 1, build: shot8 },
];
