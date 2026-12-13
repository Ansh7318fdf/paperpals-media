import * as THREE from 'three';
import { pistol, bullet, glowSprite, sparks, streak } from './props.js';
import { spaceStage, pinStars, earth, astronaut, flame, o2, cartridge, station } from './space.js';
import { lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 30.6;
export const CAPTIONS = [
  [0.0, 'If you fired'], [0.64, 'a *gun*'], [1.2, 'in *space*'], [1.76, 'would it'], [2.4, 'even *work?*'],
  [3.04, 'Lots of people'], [3.76, "think it *wouldn't*"], [4.88, 'because *fire*'], [5.4, 'needs'], [6.08, '*oxygen*'],
  [6.88, 'But *gunpowder*'], [8.08, 'carries its'], [8.5, '*own oxygen*'], [9.52, 'locked inside'], [10.3, 'the *chemicals*'],
  [11.28, 'So the gun'], [12.0, '*fires*'], [12.72, 'and the *kick*'], [13.36, 'sends you'], [13.8, '*drifting*'], [14.24, '*backward*'],
  [14.88, 'With *no air*'], [15.52, 'to slow it down'], [16.72, 'the bullet'], [17.3, 'just *keeps going*'],
  [18.32, 'In *deep space*'], [19.28, 'it might'], [19.7, '*never stop*'],
  [20.56, 'And this'], [21.0, '*really* happened'], [22.16, 'In *1975*'], [23.6, 'a *Soviet*'], [24.1, 'space station'],
  [24.8, 'fired a *cannon*'], [26.16, 'in *orbit*'],
  [26.88, "It's still"], [27.4, 'the *only gun*'], [28.2, 'ever fired'], [28.88, 'in *space*', 30.2],
];
export const FADES = [[6.7, 6.84, 6.9, 7.02]];
const counter = (from, to, dur, unit = '') => (lt) => `${Math.round(from + (to - from) * easeOut(Math.min(1, lt / dur)))}${unit}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [2.4, 2.98, '???', 50, 16, 'big'],
  [4.9, 6.0, 'FIRE NEEDS O₂', 50, 14, 'white'],
  [6.1, 6.85, 'NO O₂ = NO FIRE', 50, 14, 'red'],
  [8.2, 11.2, 'ITS OWN OXYGEN', 50, 12, 'green'],
  [9.6, 11.2, 'NO AIR NEEDED', 50, 22, 'white'],
  [12.0, 12.9, 'BANG!', 66, 20, 'big white'],
  [13.4, 14.85, '← ~3 CM/S', 40, 15, 'big'],
  [14.95, 18.3, 'NO AIR = NO DRAG', 50, 13, 'white'],
  [16.5, 18.3, counter(0, 370, 1.2, ' M/S'), 50, 22, 'big'],
  [19.6, 20.55, 'FOREVER?', 50, 16, 'big green'],
  [22.1, 23.6, counter(1950, 1975, 0.9), 50, 14, 'big'],
  [23.8, 26.85, 'SALYUT 3', 50, 12, 'white'],
  [24.9, 26.85, 'BOOM BOOM BOOM', 50, 21, 'red'],
  [27.5, 30.6, 'THE ONLY ONE', 50, 15, 'big red'],
];

const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0] };
const FLOAT = { lHip: [-0.35, 0, 0.1], lKn: [0.6, 0, 0], rHip: [0.1, 0, -0.1], rKn: [0.35, 0, 0], lAn: [0.2, 0, 0], rAn: [0.2, 0, 0] };
function floatPose(h, t, extra = {}) {
  const p = { ...STAND, ...FLOAT, ...extra };
  p.chest = [Math.sin(t * 1.1) * 0.03, 0, 0]; p.lSh = extra.lSh || [Math.sin(t * 0.9) * 0.15 - 0.2, 0, 0.5 + Math.sin(t * 1.3) * 0.1];
  h.setPose(p);
}
// put pistol in the right fist, barrel along the forearm direction
const _m = new THREE.Matrix4();
function holdGun(h, g) {
  h.root.updateMatrixWorld(true);
  const wr = h.j.rWr; const o = wr.getWorldPosition(V(0, 0, 0)); const p = wr.localToWorld(V(0, -0.06, 0.02));
  const fwd = wr.localToWorld(V(0, -1, 0)).sub(o).normalize();
  const up = wr.localToWorld(V(0, 0, 1)).sub(o).normalize();
  const x = fwd.clone(), y = up.clone().addScaledVector(fwd, -up.dot(fwd)).normalize(), z = x.clone().cross(y);
  _m.makeBasis(x, y, z); g.quaternion.setFromRotationMatrix(_m);
  g.position.copy(p).addScaledVector(x, 0.06).addScaledVector(y, 0.03);
  g.updateMatrixWorld(true);
  return { muzzle: g.localToWorld(g.muzzle.clone()), dir: x };
}

// ============ 1: astronaut floats above Earth and raises a pistol ============
function shot1({ makeStage }) {
  const scene = spaceStage(makeStage);
  const e = earth(30); e.position.set(4, -36, -26); scene.add(e);
  const a = astronaut(); scene.add(a.root);
  const g = pistol(); g.scale.setScalar(1.5); scene.add(g);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      const k = easeInOut(range(t, 0.5, 1.7));
      a.root.position.set(0, -0.9 + Math.sin(t * 0.8) * 0.03, 0); a.root.rotation.set(0.05, 0.45 + t * 0.04, Math.sin(t * 0.7) * 0.05);
      floatPose(a, t, { rSh: [lerp(0.05, -1.55, k), 0, lerp(-0.4, -0.05, k)], rEl: [lerp(-0.6, -0.05, k), 0, 0], neck: [0.05, 0, 0] });
      holdGun(a, g);
      e.rotation.y = t * 0.02; e.userData.clouds.rotation.y = t * 0.012;
      const kk = easeInOut(range(t, 0, 3));
      place(c, [lerp(2.2, 1.5, kk), lerp(0.7, 0.5, kk), lerp(4.0, 3.2, kk)], [-0.1, 0.25, 0.1]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(V(0, 0.4, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 2: fire needs oxygen: O2 orbits a flame, then leaves, flame dies ============
function shot2({ makeStage }) {
  const scene = spaceStage(makeStage, { sun: 2.2 });
  const f = flame(); scene.add(f);
  const glow = glowSprite(0xff8a30, 1.4); scene.add(glow);
  const mols = []; for (let i = 0; i < 9; i++) { const m = o2(1.4); scene.add(m); mols.push(m); }
  const light = new THREE.PointLight(0xff8a30, 3, 3); light.position.set(0, 0.3, 0); scene.add(light);
  const c = cam(34); const GONE = 3.05; // 6.05 s: "oxygen"
  return {
    scene, camera: c,
    update(t) {
      const away = easeIn(range(t, GONE, GONE + 0.7));
      const s = lerp(1, 0.02, smooth(range(t, GONE + 0.15, GONE + 0.75)));
      f.update(t, s); glow.material.opacity = 0.8 * s; glow.position.set(0, 0.22, 0); light.intensity = 3 * s;
      mols.forEach((m, i) => {
        const a0 = i / mols.length * Math.PI * 2 + t * (0.8 + (i % 3) * 0.2), r = lerp(0.5, 0.36, smooth(range(t, 1.6, 2.6))) + (i % 2) * 0.08;
        const pos = V(Math.cos(a0) * r, 0.25 + Math.sin(t * 1.5 + i) * 0.12, Math.sin(a0) * r);
        pos.add(pos.clone().setY(0).normalize().multiplyScalar(away * 3.5));
        m.position.copy(pos); m.rotation.set(t + i, t * 1.3 + i, 0);
      });
      const kk = easeInOut(range(t, 0, 3.85));
      place(c, [Math.sin(kk * 0.6) * 1.6, lerp(0.75, 0.5, kk), Math.cos(kk * 0.6) * lerp(1.9, 1.45, kk)], [0, 0.22, 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(V(0, 0.25, 0)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.9 };
    },
  };
}
// ============ 3: cut-away cartridge, oxidizer specks light up ============
function shot3({ makeStage }) {
  const scene = spaceStage(makeStage, { sun: 3.2, sunDir: [3, 5, 6] });
  const cr = cartridge(); cr.scale.setScalar(1.6); cr.position.set(0, -0.6, 0); scene.add(cr);
  const glows = cr.userData.ox.slice(0, 26).map(() => { const s = glowSprite(0xff5040, 0.06); scene.add(s); return s; });
  const c = cam(34); const LIT = 1.25; // 8.1 s "its own oxygen"
  return {
    scene, camera: c,
    update(t) {
      const on = smooth(range(t, LIT, LIT + 0.5));
      cr.userData.oxMat.emissiveIntensity = on * (1.2 + 0.4 * Math.sin(t * 9));
      cr.rotation.y = -0.4 + t * 0.12;
      cr.updateMatrixWorld(true);
      glows.forEach((s, i) => { s.position.copy(cr.userData.ox[i].getWorldPosition(V(0, 0, 0))); s.material.opacity = on * (0.6 + 0.4 * Math.sin(t * 7 + i)); });
      const kk = easeInOut(range(t, 0, 4.4));
      place(c, [lerp(0.5, -0.1, kk), lerp(0.55, 0.15, kk), lerp(2.3, 1.55, kk)], [0, lerp(0.05, -0.05, kk), 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(V(0, -0.1, 0.1)), aperture: 0.004, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 4: the shot: muzzle flash, bullet leaves, astronaut drifts back ============
function shot4({ makeStage }) {
  const scene = spaceStage(makeStage, { shadowSize: 4 });
  const e = earth(30); e.position.set(-10, -40, -30); scene.add(e);
  const a = astronaut(); a.root.rotation.y = Math.PI / 2; scene.add(a.root);
  const g = pistol(); g.scale.setScalar(1.5); scene.add(g);
  const fl = glowSprite(0xffc070, 0.6); scene.add(fl);
  const sp = sparks(70, { speed: 2.2, spread: 0.6, gravity: 0, life: 0.5, size: 0.03, seed: 4, dir: V(1, 0, 0), color: [1, 0.75, 0.35] }); scene.add(sp);
  const b = bullet(8); scene.add(b); const st = streak(0xffe0b0); scene.add(st);
  const c = cam(36); const TF = 0.75;
  return {
    scene, camera: c,
    update(t) {
      const ft = t - TF, kick = ft > 0 ? Math.exp(-ft * 5) * smooth(range(ft, 0, 0.05)) : 0;
      const drift = ft > 0 ? ft * 0.22 : 0;
      a.root.position.set(-drift, -0.9, 0); a.root.rotation.set(0, Math.PI / 2, ft > 0 ? ft * 0.06 : 0);
      floatPose(a, t, { rSh: [-1.55 - 0.5 * kick, 0, -0.05], rEl: [-0.05 - 0.3 * kick, 0, 0], neck: [-0.1 * kick, 0, 0] });
      const { muzzle, dir } = holdGun(a, g);
      fl.position.copy(muzzle); fl.material.opacity = ft > 0 ? Math.exp(-ft * 14) : 0; fl.scale.setScalar(0.5 + 0.6 * (ft > 0 ? Math.exp(-ft * 8) : 0));
      sp.position.copy(muzzle); sp.update(ft);
      if (ft > 0) { const bp = muzzle.clone().addScaledVector(dir, ft * 9 + 0.02); b.position.copy(bp); b.quaternion.setFromUnitVectors(V(0, 1, 0), dir); b.visible = true; st.set(bp.clone().addScaledVector(dir, -Math.min(2.5, ft * 9)), bp, 0.006, 0.6); }
      else { b.visible = false; st.set(V(0, 0, 0), V(0, 0, 0), 0, 0); }
      const s = shake(t, ft > 0 ? 3 * Math.exp(-ft * 4) : 0.3, 3);
      const kk = easeInOut(range(t, 0, 3.6));
      place(c, [lerp(0.7, 0.3, kk) + s[0], 0.45 + s[1], lerp(4.0, 4.5, kk)], [lerp(0.4, 0.15, kk), 0.2, 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(V(0, 0.3, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.7 };
    },
  };
}
// ============ 5: riding with the bullet ============
function shot5({ makeStage }) {
  const scene = spaceStage(makeStage, { shadowSize: 1, sunDir: [-2, 4, 5] });
  const b = bullet(14); b.material.side = THREE.DoubleSide; scene.add(b);
  const gl = glowSprite(0xffb070, 0.35); scene.add(gl);
  const lines = []; for (let i = 0; i < 26; i++) { const s = streak(0xcfe0ff); scene.add(s); lines.push(s); }
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const x = t * 6; b.position.set(x, 0, 0); b.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, 0, 0)); b.rotateY(t * 3);
      gl.position.set(x - 0.05, 0, 0); gl.material.opacity = 0.4;
      lines.forEach((s, i) => { const ph = ((t * 1.4 + i * 0.137) % 1); const yy = ((i * 0.37) % 1 - 0.5) * 0.9, zz = ((i * 0.61) % 1 - 0.5) * 0.9; const lx = x + 1.6 - ph * 3.2; s.set(V(lx, yy, zz), V(lx + 0.35, yy, zz), 0.0018, 0.45 * Math.sin(ph * Math.PI)); });
      const s = shake(t, 0.8, 1);
      const a = lerp(-0.5, 0.6, easeInOut(range(t, 0, 3.45)));
      place(c, [x - 0.2 - 0.5 * Math.sin(a) + s[0], 0.1 + s[1], 0.95 + 0.1 * Math.cos(a)], [x + 0.1, 0, 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(b.position), aperture: 0.004, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 6: deep space: bullet passes a ringed planet and shrinks into the distance ============
function shot6({ makeStage }) {
  const scene = spaceStage(makeStage, { sun: 3, sunDir: [-4, 2, 5] });
  const pl = new THREE.Mesh(new THREE.SphereGeometry(6, 64, 48), new THREE.MeshStandardMaterial({ color: 0xc98a5a, roughness: 0.8 })); pl.position.set(-6, 1, -22); scene.add(pl);
  const ring = new THREE.Mesh(new THREE.RingGeometry(8, 12, 96), new THREE.MeshStandardMaterial({ color: 0xe6c79a, side: THREE.DoubleSide, transparent: true, opacity: 0.75, roughness: 0.9 })); ring.position.copy(pl.position); ring.rotation.set(1.25, 0.2, 0.3); scene.add(ring);
  const b = bullet(22); b.material.side = THREE.DoubleSide; scene.add(b);
  const gl = glowSprite(0xffb070, 0.4); scene.add(gl);
  const st = streak(0xffd8a0); scene.add(st);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const p = V(-0.4 + t * 1.2, 0.0, -t * t * 2.2);
      const d = V(1.2, 0, -4.4 * t).normalize();
      b.position.copy(p); b.quaternion.setFromUnitVectors(V(0, 1, 0), d);
      gl.position.copy(p); gl.material.opacity = 0.5 + 0.3 * smooth(range(t, 0.8, 2.2)); gl.scale.setScalar(0.4 + 0.5 * smooth(range(t, 0.8, 2.2)));
      st.set(p.clone().addScaledVector(d, -1.0), p, 0.004, 0.5);
      pl.rotation.y = t * 0.05;
      const kk = easeInOut(range(t, 0, 2.25));
      place(c, [lerp(-0.6, 0.2, kk), lerp(0.25, 0.4, kk), lerp(1.3, 1.6, kk)], [p.x * 0.6, 0.05, p.z * 0.6]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(p), aperture: 0.001, maxblur: 0.006 }, bloom: 0.8 };
    },
  };
}
function orbitStage(makeStage) {
  const scene = spaceStage(makeStage, { shadowSize: 14, sun: 3.2, sunDir: [-6, 8, 7] });
  const k = scene.userData.key; k.shadow.camera.far = 60; k.position.set(-12, 16, 14); k.shadow.camera.updateProjectionMatrix();
  return scene;
}
// ============ 7: the Soviet station over Earth ============
function shot7({ makeStage }) {
  const scene = orbitStage(makeStage);
  const e = earth(60); e.position.set(0, -75, -20); scene.add(e);
  const s = station(); scene.add(s);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      s.rotation.set(0.05, -0.5 + t * 0.05, 0.08);
      e.rotation.y = t * 0.03; e.userData.clouds.rotation.y = t * 0.02;
      const kk = easeInOut(range(t, 0, 3.05));
      place(c, [lerp(-26, -15, kk), lerp(7, 4, kk), lerp(30, 19, kk)], [2.5, -1.5, 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.length(), aperture: 0.0004, maxblur: 0.004 }, bloom: 0.5 };
    },
  };
}
// ============ 8: the cannon fires bursts ============
function shot8({ makeStage }) {
  const scene = orbitStage(makeStage);
  const e = earth(60); e.position.set(10, -80, -10); scene.add(e);
  const s = station(); scene.add(s);
  const fl = glowSprite(0xffc070, 3); scene.add(fl);
  const tr = []; for (let i = 0; i < 9; i++) { const x = streak(0xffd090); scene.add(x); tr.push(x); }
  const sp = sparks(80, { speed: 6, spread: 0.5, gravity: 0, life: 0.5, size: 0.25, seed: 6, dir: V(1, 0, 0), color: [1, 0.7, 0.3] }); scene.add(sp);
  const c = cam(38); const T0 = 1.3, GAP = 0.14, NB = 9;
  return {
    scene, camera: c,
    update(t) {
      let flash = 0, recoil = 0;
      for (let i = 0; i < NB; i++) { const ft = t - T0 - i * GAP; if (ft > 0) { flash = Math.max(flash, Math.exp(-ft * 18)); recoil = Math.max(recoil, Math.exp(-ft * 10)); } }
      s.rotation.set(0.05, -0.25, 0.08); s.position.set(0, 0, 0); s.updateMatrixWorld(true);
      const dir = s.localToWorld(V(1, 0, 0)).sub(s.localToWorld(V(0, 0, 0))).normalize();
      s.position.copy(dir).multiplyScalar(-0.08 * recoil); s.updateMatrixWorld(true);
      const mz = s.localToWorld(s.userData.muzzle.clone());
      for (let i = 0; i < NB; i++) {
        const ft = t - T0 - i * GAP;
        if (ft > 0 && ft < 1.5) { const p = mz.clone().addScaledVector(dir, ft * 40); tr[i].set(p.clone().addScaledVector(dir, -4), p, 0.07, 0.8); } else tr[i].set(V(0, 0, 0), V(0, 0, 0), 0, 0);
      }
      fl.position.copy(mz); fl.material.opacity = flash; fl.scale.setScalar(2 + 2 * flash);
      sp.position.copy(mz); sp.update(t > T0 && t < T0 + NB * GAP + 0.5 ? ((t - T0) % GAP) : -1);
      const sh = shake(t, t > T0 ? 30 * recoil + 3 : 2, 2);
      const kk = easeInOut(range(t, 0, 3.25));
      place(c, [lerp(-3, 1, kk) + sh[0], lerp(-4.5, -3.8, kk) + sh[1], lerp(17, 14, kk)], [5.5, -1.6, 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.distanceTo(mz), aperture: 0.0006, maxblur: 0.005 }, bloom: 0.9 };
    },
  };
}
// ============ 9: payoff: station drifts on, barrel still glowing; Earth turns below ============
function shot9({ makeStage }) {
  const scene = orbitStage(makeStage);
  const e = earth(45); e.position.set(0, -58, -25); scene.add(e);
  const s = station(); scene.add(s);
  const hot = glowSprite(0xff6a30, 1.6); scene.add(hot);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      s.rotation.set(0.1, 0.6 + t * 0.06, 0.05); s.updateMatrixWorld(true);
      hot.position.copy(s.localToWorld(s.userData.muzzle.clone())); hot.material.opacity = 0.6 + 0.25 * Math.sin(t * 5);
      e.rotation.y = t * 0.03; e.userData.clouds.rotation.y = t * 0.02;
      const kk = easeInOut(range(t, 0, 3.7));
      place(c, [lerp(12, 20, kk), lerp(2, 6, kk), lerp(16, 26, kk)], [3, lerp(-1.5, -3, kk), 0]);
      pinStars(scene, c);
      return { dof: { focus: c.position.length(), aperture: 0.0003, maxblur: 0.004 }, bloom: 0.6 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 3.0, build: shot1 },
  { start: 3.0, end: 6.85, build: shot2 },
  { start: 6.85, end: 11.25, build: shot3 },
  { start: 11.25, end: 14.85, build: shot4 },
  { start: 14.85, end: 18.3, build: shot5 },
  { start: 18.3, end: 20.55, build: shot6 },
  { start: 20.55, end: 23.6, build: shot7 },
  { start: 23.6, end: 26.85, build: shot8 },
  { start: 26.85, end: DURATION + 1, build: shot9 },
];
