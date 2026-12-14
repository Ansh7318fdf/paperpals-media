import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { goldfish, bowl, room, tank, tankInside, leverRig, clock, card, calendar, flakes, recolor, shadow } from './fish.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 29.3;
export const CAPTIONS = [
  [0.0, 'Does a *goldfish*'], [1.2, 'really *forget*'], [2.08, 'everything'], [2.4, 'after *3 seconds*?'],
  [3.76, 'Most people'], [4.4, 'think'], [4.64, 'its *memory*'], [5.36, 'is that *short*'],
  [6.32, 'But scientists'], [7.04, 'have *tested it*'], [8.0, '*again* and *again*'],
  [9.12, 'At the'], [9.44, '*University*'], [10.0, 'of *Plymouth*'], [10.96, '*goldfish*'], [11.68, 'learned to'], [12.08, '*push a lever*'], [12.8, 'to get *food*'],
  [13.6, 'Then the lever'], [14.4, 'only worked'], [15.04, 'for *1 hour*'], [15.76, '*each day*'],
  [16.48, 'So the fish'], [17.04, 'learned to'], [17.52, 'push it'], [17.92, 'at the *right time*'],
  [19.04, '*Goldfish*'], [19.68, 'can even'], [20.16, 'learn to tell'], [20.88, '*colors* apart'],
  [22.0, 'and *remember*'], [22.88, 'things'], [23.12, 'for at least'], [23.76, '*3 months*'],
  [24.56, 'So that goldfish'], [25.6, '*isn\'t* forgetting you'], [26.8, 'It\'s waiting'], [27.44, 'for *dinner*', 28.7],
];
export const FADES = [[6.14, 6.26, 6.32, 6.44]];
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [2.4, 3.72, (lt) => `${Math.max(1, 3 - Math.floor(lt / 0.45))}`, 50, 11, 'big red'],
  [2.9, 3.72, '3-SECOND MEMORY?', 50, 20, 'white'],
  [4.5, 6.3, '???', 70, 24, 'big white'],
  [5.36, 6.3, 'MYTH?', 50, 11, 'big red'],
  [7.2, 9.1, 'TESTED', 50, 11, 'big green'],
  [8.0, 9.1, (lt) => `TEST #${Math.min(40, 1 + Math.floor(lt * 36))}`, 50, 20, 'white'],
  [9.5, 11.9, 'UNIVERSITY OF PLYMOUTH', 50, 11, ''],
  [12.1, 13.58, 'PUSH = FOOD', 50, 11, 'big green'],
  [14.4, 16.45, (lt) => lt < 0.64 ? 'ONLY' : '1 HOUR', 50, 11, 'big'],
  [15.76, 16.45, 'A DAY', 50, 20, 'white'],
  [16.6, 17.9, 'WAITING...', 50, 11, 'white'],
  [17.95, 19.0, 'RIGHT ON TIME!', 50, 11, 'big green'],
  [20.9, 21.97, 'PICKS RED!', 50, 11, 'big red'],
  [22.2, 24.54, (lt) => lt < 1.56 ? `MONTH ${Math.min(3, 1 + Math.floor(lt / 0.52))}` : '3+ MONTHS', 50, 11, 'big green'],
  [25.6, 26.78, 'NOT FORGETTING', 50, 11, 'white'],
  [27.5, 29.3, 'DINNER TIME!', 50, 11, 'big green'],
];

const idle = (t) => Math.sin(t * 1.6) * 0.012;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
const heading = (dx, dz) => Math.atan2(-dz, dx);
const BR = 0.25;
function bowlOnTable(scene, x = 0, z = 0) { const b = bowl(BR); const Y = scene.userData.tableY; b.position.set(x, Y - b.userData.bottom, z); scene.add(b); return b; }

// ============ 1: a goldfish circles its bowl ============
function shot1({ makeStage }) {
  const scene = room(makeStage);
  const b = bowlOnTable(scene); const f = goldfish(0.085); b.add(f);
  const bub = sparks(24, { speed: 0.12, spread: 0.6, gravity: 0.25, life: 1.6, size: 0.006, seed: 3, dir: V(0, 1, 0), color: [0.85, 0.95, 1] }); b.add(bub);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const a = t * 1.3 + 0.8; const p = V(Math.cos(a) * 0.1, -0.02 + Math.sin(t * 2) * 0.015, Math.sin(a) * 0.1);
      f.position.copy(p); f.rotation.y = heading(-Math.sin(a), Math.cos(a)); f.swim(t, 8); f.mouth(0.5 + 0.5 * Math.sin(t * 5));
      bub.position.set(p.x, p.y + 0.03, p.z); bub.update((t % 1.6));
      const k = easeInOut(range(t, 0, 3.76)); const ca = lerp(0.6, -0.15, k), d = lerp(1.25, 0.8, k);
      const C = b.position;
      place(c, [C.x + Math.sin(ca) * d, C.y + lerp(0.32, 0.12, k), C.z + Math.cos(ca) * d], [C.x, C.y - 0.04, C.z]);
      return { dof: { focus: d, aperture: 0.003, maxblur: 0.01 }, bloom: 0.45 };
    },
  };
}
// ============ 2: BONK into the glass, confused ============
function shot2({ makeStage }) {
  const scene = room(makeStage, { shadowSize: 0.8 });
  const b = bowlOnTable(scene); const f = goldfish(0.1); b.add(f);
  const bub = sparks(40, { speed: 0.35, spread: 1.4, gravity: 0.5, life: 0.9, size: 0.007, seed: 5, dir: V(0, 0.3, -1), color: [0.9, 0.97, 1] }); b.add(bub);
  const c = cam(32); const TB = 0.64;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TB;
      let z, ry, spin = 0;
      if (it < 0) { z = lerp(-0.08, 0.13, smooth(range(t, 0, TB)) ** 1.5); ry = heading(0, 1); }
      else { z = 0.13 - 0.06 * easeOut(range(it, 0, 0.4)); ry = heading(0, 1) + Math.sin(it * 3) * 0.6 * Math.exp(-it * 0.6); spin = Math.sin(it * 25) * Math.exp(-it * 5) * 0.3; }
      f.position.set(Math.sin(t * 1.5) * 0.01, -0.03 + Math.sin(t * 2.2) * 0.01, z); f.rotation.set(spin, ry, 0);
      f.swim(t, it < 0 ? 10 : 5, it < 0 ? 0.5 : 0.25); f.mouth(it > 0 ? 0.8 + 0.2 * Math.sin(it * 9) : 0.3);
      bub.position.set(0, 0, 0.2); bub.update(it);
      const k = easeInOut(range(t, 0, 2.56)); const sh = shake(t, it > 0 ? 5 * Math.exp(-it * 6) : 0.4, 4);
      const C = b.position;
      place(c, [C.x + lerp(0.12, 0.05, k) + sh[0] * 0.2, C.y + lerp(0.02, -0.01, k) + sh[1] * 0.2, C.z + lerp(0.85, 0.7, k)], [C.x, C.y - 0.05, C.z + 0.05]);
      return { dof: { focus: 0.45, aperture: 0.006, maxblur: 0.01 }, bloom: 0.5 };
    },
  };
}
// ============ 3: the lab tank and a scientist ============
function shot3({ makeStage }) {
  const scene = room(makeStage, { shadowSize: 1.5 });
  scene.traverse(o => { if (o.isMesh && o.material?.color?.getHex?.() === 0x5b8fd0) { o.material = o.material.clone(); o.material.color.setHex(0xdfe8f0); } });
  const Y = scene.userData.tableY; const tk = tank(0.8, 0.42, 0.38); tk.position.set(0, Y, 0); scene.add(tk);
  const f = goldfish(0.09); scene.add(f);
  const sci = recolor(makeHuman('casual'), { shirt: 0xf6f8fa, jeans: 0x3b4250 }); sci.root.position.set(0.32, 0, -0.62); sci.root.rotation.y = -0.25; scene.add(sci.root);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.015), new THREE.MeshStandardMaterial({ color: 0xc89a5a })); const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.2), new THREE.MeshStandardMaterial({ color: 0xffffff })); paper.position.z = 0.009; clip.add(paper); scene.add(clip);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const x = Math.sin(t * 1.1) * 0.25, vx = Math.cos(t * 1.1);
      f.position.set(x, Y + 0.2 + Math.sin(t * 1.7) * 0.03, 0.02); f.rotation.y = heading(vx, 0.15); f.swim(t, 8);
      pose(sci, t, { neck: [0.4, -0.3, 0], head: [0.1, 0, 0], lSh: [-0.9, 0, 0.3], lEl: [-1.3, 0, 0], rSh: [-0.6, 0, -0.1], rEl: [-1.4, 0, 0] });
      sci.setMouth(0.15 + 0.15 * Math.max(0, Math.sin(t * 7)));
      sci.root.updateMatrixWorld(true);
      const hp = sci.j.lWr.localToWorld(V(0, -0.06, 0.06)); clip.position.copy(hp); clip.rotation.set(-0.7, sci.root.rotation.y, 0);
      const k = easeInOut(range(t, 0, 2.8));
      place(c, [lerp(-0.6, -0.3, k), Y + lerp(0.6, 0.5, k), lerp(1.95, 1.6, k)], [0.08, Y + 0.45, -0.15]);
      return { dof: { focus: 1.4, aperture: 0.002, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}
// ============ 4: inside the tank: push the lever -> food ============
function shot4({ makeStage }) {
  const scene = tankInside(makeStage);
  const L = leverRig(); L.scale.setScalar(1.3); L.position.set(0.06, 0.24, 0); scene.add(L);
  const f = goldfish(0.085); scene.add(f);
  const flash = glowSprite(0xfff2b0, 0.25); scene.add(flash);
  const c = cam(36); const TP = 2.96;
  return {
    scene, camera: c,
    update(t) {
      scene.userData.tankUpdate(t);
      L.updateMatrixWorld(true); const knob = L.knob.getWorldPosition(V(0, 0, 0));
      const start = V(-0.22, 0.14, 0.3), near = knob.clone().add(V(-0.02, 0.0, 0.14));
      let p, ry;
      const ap = smooth(range(t, 0.3, TP - 0.4));
      if (t < TP - 0.4) { p = start.clone().lerp(near, ap); p.y += Math.sin(t * 3) * 0.02; ry = heading(near.x - start.x, near.z - start.z); }
      else if (t < TP + 0.35) { const k = range(t, TP - 0.4, TP); const b = range(t, TP, TP + 0.35); p = near.clone().lerp(knob.clone().add(V(0, 0, 0.05)), smooth(k) - smooth(b) * 0.7); ry = heading(0.02, -1); }
      else { const k = smooth(range(t, TP + 0.35, TP + 1.0)); p = near.clone().lerp(V(-0.08, 0.1, 0.14), k).add(V(0, -k * 0.05, 0)); ry = heading(lerp(0.02, -0.5, k), lerp(-1, 0.2, k)); }
      f.position.copy(p); f.rotation.y = ry; f.swim(t, 9); f.mouth(t > TP + 0.6 ? 0.5 + 0.5 * Math.sin(t * 12) : 0.3);
      const press = t > TP - 0.05 ? smooth(range(t, TP - 0.05, TP + 0.1)) * (1 - smooth(range(t, TP + 0.5, TP + 0.8))) : 0;
      L.press(press); L.setLight(t > TP);
      L.feed(t - TP - 0.15);
      flash.position.copy(knob); flash.material.opacity = t > TP ? 0.9 * Math.exp(-(t - TP) * 4) : 0;
      const k = easeInOut(range(t, 0, 4.48)); const sh = shake(t, t > TP ? 3 * Math.exp(-(t - TP) * 5) : 0.4);
      place(c, [lerp(-0.08, 0.02, k) + sh[0] * 0.2, lerp(0.3, 0.27, k) + sh[1] * 0.2, lerp(1.15, 0.95, k)], [lerp(-0.06, 0.0, k), 0.25, 0]);
      return { dof: { focus: 1.0, aperture: 0.003, maxblur: 0.01 }, bloom: 0.55, exposure: 1.05 };
    },
  };
}
// ============ 5: the clock: only one hour a day ============
function shot5({ makeStage }) {
  const scene = room(makeStage, { shadowSize: 1.5 });
  scene.traverse(o => { if (o.isMesh && o.material?.color?.getHex?.() === 0x5b8fd0) { o.material = o.material.clone(); o.material.color.setHex(0xdfe8f0); } });
  const Y = scene.userData.tableY; const tk = tank(0.8, 0.42, 0.38); tk.position.set(0, Y, -0.1); scene.add(tk);
  const f = goldfish(0.09); scene.add(f);
  const ck = clock([0, 1]); ck.scale.setScalar(0.26); ck.position.set(0, Y + 0.85, -1.36); scene.add(ck);
  const L = leverRig(); L.scale.setScalar(0.9); L.position.set(0.12, Y + 0.18, -0.28); scene.add(L);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const h = 9 + t * 2.6; ck.setHours(h);
      const on = (h % 12) < 1; L.setLight(on);
      const x = Math.sin(t * 1.0) * 0.22; f.position.set(x, Y + 0.18 + Math.sin(t * 2) * 0.02, -0.05); f.rotation.y = heading(Math.cos(t), 0.1); f.swim(t, 8);
      const k = easeInOut(range(t, 0, 2.88));
      place(c, [lerp(0.15, 0.0, k), Y + lerp(0.45, 0.7, k), lerp(1.7, 1.0, k)], [0, Y + lerp(0.4, 0.72, k), -0.6]);
      return { dof: { focus: lerp(2.2, 2.3, k), aperture: 0.0015, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}
// ============ 6: waiting by the lever... right on time ============
function shot6({ makeStage }) {
  const scene = tankInside(makeStage);
  const L = leverRig(); L.scale.setScalar(1.3); L.position.set(0.0, 0.22, 0); scene.add(L);
  const ck = clock([0, 1]); ck.scale.setScalar(0.09); ck.position.set(0.0, 0.62, 0.01); scene.add(ck);
  const f = goldfish(0.085); scene.add(f);
  const flash = glowSprite(0xb8ffcf, 0.3); scene.add(flash);
  const c = cam(36); const TP = 1.45;
  return {
    scene, camera: c,
    update(t) {
      scene.userData.tankUpdate(t);
      const h = 11.4 + t * 0.5; ck.setHours(h); const on = h >= 12; L.setLight(on);
      L.updateMatrixWorld(true); const knob = L.knob.getWorldPosition(V(0, 0, 0));
      const wait = knob.clone().add(V(-0.03, -0.02, 0.17));
      const k = range(t, TP - 0.3, TP); const b = range(t, TP, TP + 0.3);
      const p = wait.clone().lerp(knob.clone().add(V(0, 0, 0.05)), smooth(k) - smooth(b) * 0.8); p.y += t < TP - 0.3 ? Math.sin(t * 3) * 0.008 : 0;
      f.position.copy(p); f.rotation.y = heading(0.15 * Math.sin(t * 2) * (t < TP - 0.3 ? 1 : 0) + 0.02, -1); f.swim(t, t < TP - 0.3 ? 4 : 10, t < TP - 0.3 ? 0.25 : 0.5);
      f.mouth(t > TP + 0.5 ? 0.5 + 0.5 * Math.sin(t * 12) : 0.2);
      L.press(t > TP - 0.05 ? smooth(range(t, TP - 0.05, TP + 0.1)) * (1 - smooth(range(t, TP + 0.5, TP + 0.8))) : 0);
      L.feed(t - TP - 0.15);
      flash.position.copy(knob); flash.material.opacity = t > TP ? 0.9 * Math.exp(-(t - TP) * 4) : 0;
      const kk = easeInOut(range(t, 0, 2.56)); const sh = shake(t, t > TP ? 3 * Math.exp(-(t - TP) * 5) : 0.3, 2);
      place(c, [lerp(0.3, 0.15, kk) + sh[0] * 0.2, lerp(0.4, 0.36, kk) + sh[1] * 0.2, lerp(1.2, 1.05, kk)], [0.0, 0.38, 0]);
      return { dof: { focus: 1.1, aperture: 0.003, maxblur: 0.01 }, bloom: 0.6, exposure: 1.05 };
    },
  };
}
// ============ 7: colors: it picks the red card ============
function shot7({ makeStage }) {
  const scene = tankInside(makeStage);
  const cards = [[0x1f5fe0, -0.22], [0x2ad14a, 0.0], [0xe0141e, 0.22]].map(([col, x]) => { const k = card(col, 0.13, 0.18); k.position.set(x * 0.85, 0.24, 0.008); scene.add(k); return k; });
  const f = goldfish(0.08); scene.add(f);
  const glow = glowSprite(0xff4040, 0.35); glow.position.set(0.187, 0.24, 0.03); scene.add(glow);
  const pel = []; for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), new THREE.MeshStandardMaterial({ color: 0x8a4a1a })); scene.add(p); pel.push(p); }
  const c = cam(36); const TT = 1.9;
  return {
    scene, camera: c,
    update(t) {
      scene.userData.tankUpdate(t);
      const path = [[0, V(-0.3, 0.2, 0.16)], [0.9, V(-0.02, 0.26, 0.15)], [TT - 0.2, V(0.17, 0.24, 0.13)], [TT, V(0.187, 0.24, 0.06)], [TT + 0.4, V(0.15, 0.2, 0.15)]];
      const arr = kf(t, path.map(([a, v]) => [a, v.toArray()]));
      const p = V(...arr); const next = V(...kf(t + 0.05, path.map(([a, v]) => [a, v.toArray()])));
      f.position.copy(p); const d = next.sub(p); f.rotation.y = d.lengthSq() > 1e-7 ? heading(d.x, d.z) : heading(0.2, -1); f.swim(t, 9);
      if (t > TT + 0.4) f.rotation.y = heading(-0.2, -1);
      f.mouth(t > TT + 0.4 ? 0.5 + 0.5 * Math.sin(t * 12) : 0.3);
      glow.material.opacity = t > TT ? 0.8 * Math.exp(-(t - TT) * 1.5) : 0;
      cards.forEach((k, i) => { k.scale.setScalar(i === 2 && t > TT ? 1 + 0.12 * Math.exp(-(t - TT) * 4) : 1); });
      pel.forEach((p, i) => { const lt = t - TT - 0.2 - i * 0.06; p.visible = lt > 0; p.position.set(0.2 + Math.sin(i * 2) * 0.03, 0.45 - lt * 0.18, 0.15 + Math.cos(i) * 0.02); });
      const kk = easeInOut(range(t, 0, 2.96));
      place(c, [lerp(-0.1, 0.06, kk), lerp(0.3, 0.28, kk), lerp(1.15, 1.0, kk)], [lerp(-0.06, 0.1, kk), 0.27, 0]);
      return { dof: { focus: 1.05, aperture: 0.003, maxblur: 0.01 }, bloom: 0.55, exposure: 1.05 };
    },
  };
}
// ============ 8: the calendar flips: 3+ months ============
function shot8({ makeStage }) {
  const scene = room(makeStage, { shadowSize: 1.0 });
  const b = bowlOnTable(scene, -0.1, -0.18); const f = goldfish(0.085); b.add(f);
  const cal = calendar(); cal.position.set(0.12, scene.userData.tableY, 0.14); cal.rotation.y = -0.25; cal.scale.setScalar(1.1); scene.add(cal);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      cal.flip(t < 0.2 ? 0 : Math.min(3, (t - 0.2) / 0.52 + 0.0) );
      const a = t * 1.0; f.position.set(Math.cos(a) * 0.08, -0.03, Math.sin(a) * 0.06); f.rotation.y = heading(-Math.sin(a), Math.cos(a)); f.swim(t, 7);
      const k = easeInOut(range(t, 0, 2.56));
      place(c, [lerp(0.25, 0.1, k), scene.userData.tableY + lerp(0.38, 0.3, k), lerp(1.3, 1.05, k)], [0.0, scene.userData.tableY + 0.16, -0.02]);
      return { dof: { focus: 1.1, aperture: 0.002, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}
// ============ 9: dinner time: the fish rushes to its owner ============
function shot9({ makeStage }) {
  const scene = room(makeStage, { shadowSize: 1.6 });
  const b = bowlOnTable(scene, -0.15, 0); const f = goldfish(0.095); b.add(f);
  const man = recolor(makeHuman('casual'), { shirt: 0x2aa6a0 }); scene.add(man.root);
  const shaker = new THREE.Group(); const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.11, 20), new THREE.MeshStandardMaterial({ color: 0xffd23a, roughness: 0.4 })); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0xe0262e })); lid.position.y = 0.065; shaker.add(sc, lid); shadow(shaker); scene.add(shaker);
  const F = flakes(36, 4); scene.add(F);
  const c = cam(36); const TS = 2.9;
  return {
    scene, camera: c,
    update(t) {
      const wk = smooth(range(t, 0, 1.1)); const ph = t * 9;
      man.root.position.set(lerp(1.1, 0.42, wk), 0, lerp(-0.2, -0.35, wk)); man.root.rotation.y = lerp(-1.3, -0.6, wk);
      const s = Math.sin(ph) * (1 - wk);
      pose(man, t, { lHip: [-0.5 * s, 0, 0.07], rHip: [0.5 * s, 0, -0.07], lKn: [0.5 * Math.max(0, -s), 0, 0], rKn: [0.5 * Math.max(0, s), 0, 0], lSh: [0.4 * s, 0, 0.16], neck: [0.3 * wk, 0, 0], head: [0.15 * wk, 0, 0] });
      man.setMouth(t > 1.5 ? 0.35 + 0.1 * Math.sin(t * 6) : 0.15);
      man.root.updateMatrixWorld(true);
      const C = b.position;
      const hk = smooth(range(t, 1.2, 2.4)); const shake2 = t > TS ? Math.sin((t - TS) * 28) * 0.03 : 0;
      const tgt = man.root.localToWorld(V(-0.12, 1.0, 0.3)).lerp(V(C.x + 0.05, C.y + 0.36 + shake2, C.z + 0.02), hk);
      ikArm(man, 'r', tgt, man.root.localToWorld(V(-0.6, 0.9, -0.3)), V(0, -1, 0));
      const hp = man.j.rWr.localToWorld(V(0, -0.08, 0.03)); shaker.position.copy(hp); shaker.rotation.set(0, 0, lerp(0, 2.4, hk));
      // fish: wander, then rush to the side nearest the person and look up
      const rk = smooth(range(t, 0.9, 1.6));
      const a = t * 1.4; const wander = V(Math.cos(a) * 0.09, -0.04, Math.sin(a) * 0.07);
      const front = V(0.07, 0.04, 0.02);
      const p = wander.lerp(front, rk); p.y += rk * Math.sin(t * 4) * 0.008;
      f.position.copy(p); f.rotation.set(0, rk > 0.5 ? heading(1, 0.15) : heading(-Math.sin(a), Math.cos(a)), rk * 0.35); f.swim(t, rk > 0 ? 11 : 7, 0.5);
      f.mouth(rk > 0.3 ? 0.5 + 0.5 * Math.sin(t * 10) : 0.3);
      F.list.forEach(([m, r1, r2, r3], i) => { const lt = t - TS - i * 0.025; m.visible = lt > 0; const y = Math.max(C.y + BR * 0.62 - lt * 0.02 + 0.0, C.y + 0.36 - lt * 1.6); m.position.set(C.x + 0.05 + (r1 - 0.5) * 0.08 + Math.sin(t + i) * 0.005, y, C.z + 0.02 + (r2 - 0.5) * 0.08); m.rotation.set(-Math.PI / 2 + (r3 - 0.5) * 0.5, t * r3, 0); });
      const k = easeInOut(range(t, 0, 4.74));
      place(c, [lerp(-0.55, -0.35, k), lerp(1.15, 1.05, k), lerp(1.2, 0.85, k)], [lerp(0.0, -0.05, k), lerp(1.05, 0.98, k), -0.1]);
      return { dof: { focus: c.position.distanceTo(C), aperture: 0.002, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 3.76, build: shot1 },
  { start: 3.76, end: 6.32, build: shot2 },
  { start: 6.32, end: 9.12, build: shot3 },
  { start: 9.12, end: 13.6, build: shot4 },
  { start: 13.6, end: 16.48, build: shot5 },
  { start: 16.48, end: 19.04, build: shot6 },
  { start: 19.04, end: 22.0, build: shot7 },
  { start: 22.0, end: 24.56, build: shot8 },
  { start: 24.56, end: DURATION + 1, build: shot9 },
];
