import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak, rippleOverlay } from './props.js';
import { kitchen, watermelon, bread, gummy, germs, wiggle, stopwatch, sample, labTable, droplet, recolor, shadow } from './food.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake, ikArm } from './anim.js';

export const DURATION = 33.7;
export const CAPTIONS = [
  [0.16, 'If you *drop*'], [0.72, 'food on'], [1.2, 'the *floor*'], [2.0, 'do you really'], [2.56, 'have *5 seconds*'], [3.76, 'before the *germs*'], [4.56, 'get on it?'],
  [5.28, 'Most people'], [5.76, 'trust the'], [6.16, '*5-second rule*'],
  [7.44, 'But scientists'], [8.32, 'at *Rutgers*'], [9.2, '*University*'], [10.08, 'actually'], [10.48, '*tested it*'],
  [11.28, 'They dropped'], [11.84, '*watermelon*'], [12.8, '*bread*'], [13.28, 'and *gummy candy*'], [14.24, 'onto *4 kinds*'], [15.04, 'of floor'], [15.92, '*thousands*'], [16.48, 'of times'],
  [17.2, '*Bacteria*'], [17.92, '*jumped* onto'], [18.56, 'the food'], [19.12, 'in less than'], [19.76, '*1 second*'],
  [20.56, 'The *wetter*'], [21.04, 'the food'], [21.84, 'the *more germs*'], [22.64, 'it grabbed'], [23.6, 'because bacteria'], [24.56, '*travel*'], [24.96, 'with *moisture*'],
  [25.84, '*Watermelon*'], [26.56, 'picked up'], [26.96, 'the *most*'], [27.68, '*Gummy candy*'], [28.56, 'the *least*'],
  [29.2, 'So the'], [29.68, '*5-second rule*?'], [30.88, 'It\'s really a'], [31.68, '*zero*-second'], [32.32, '*rule*', 33.4],
];
export const FADES = [[7.26, 7.38, 7.44, 7.56]];
const counter = (to, dur, unit, fmt = (x) => Math.round(x).toLocaleString('en-US')) => (lt) => `${fmt(to * easeOut(Math.min(1, lt / dur)))}${unit}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [2.6, 5.25, (lt) => `${Math.min(5, Math.floor(lt / 0.5) + 1)} SECONDS?`, 50, 12, 'big'],
  [3.9, 5.25, 'GERMS!', 72, 30, 'red'],
  [5.4, 7.35, (lt) => `${Math.max(1, 5 - Math.floor(lt / 0.4))}`, 50, 12, 'big green'],
  [6.2, 7.35, 'SAFE?', 72, 26, 'white'],
  [8.4, 11.25, 'RUTGERS UNIVERSITY', 50, 11, ''],
  [9.4, 11.25, '2016 STUDY', 50, 19, 'white'],
  [11.9, 14.2, 'WATERMELON', 28, 16, 'red'], [12.85, 14.2, 'BREAD', 66, 24, 'white'], [13.45, 14.2, 'GUMMY', 70, 14, 'green'],
  [14.6, 17.15, 'STEEL', 28, 24, 'white'], [14.85, 17.15, 'TILE', 72, 24, 'white'], [15.05, 17.15, 'WOOD', 28, 58, 'white'], [15.25, 17.15, 'CARPET', 72, 58, 'white'],
  [15.92, 17.15, counter(2560, 1.0, ' TESTS'), 50, 11, 'big'],
  [17.95, 20.5, (lt) => `${Math.min(0.9, lt * 0.9).toFixed(1)} s`, 50, 11, 'big red'],
  [19.8, 20.5, 'UNDER 1 SECOND', 50, 20, 'white'],
  [20.7, 23.55, 'WETTER', 50, 11, 'big'],
  [21.9, 23.55, '= MORE GERMS', 50, 20, 'red'],
  [24.6, 25.8, 'MOISTURE', 50, 12, 'big white'],
  [26.96, 29.15, 'MOST', 30, 14, 'big red'],
  [28.56, 29.15, 'LEAST', 70, 14, 'big green'],
  [29.7, 31.6, '5-SECOND RULE?', 50, 11, 'white'],
  [31.7, 33.7, '0-SECOND RULE', 50, 11, 'big red'],
];

const idle = (t) => Math.sin(t * 1.6) * 0.012;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
const T = 0.03, R = 0.11;
// slice lying flat, red face up: top face spans x in [-R,R], z in [0,R]
function flatSlice(s = 1) { const w = watermelon(); const g = new THREE.Group(); w.rotation.x = -Math.PI / 2; w.position.y = T / 2; g.add(w); g.scale.setScalar(s); return g; }
function topPoint(r, a, d) { return V(d * R * Math.sin(a), T + 0.004, d * R * Math.cos(a)); }
// scatter germs on the floor around (cx, cz)
function scatter(G, cx, cz, r0, r1, seed = 1) { let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); G.list.forEach(g => { const a = rnd() * 6.28, d = r0 + rnd() * (r1 - r0); g.home = V(cx + Math.cos(a) * d, 0.006, cz + Math.sin(a) * d); g.m.position.copy(g.home); }); }
function faceTo(g, x, z) { const p = g.m.position; g.m.rotation.y = Math.atan2(x - p.x, z - p.z); }

// ============ 1: the slice slips out of the hand (slow motion) ============
function shot1({ makeStage }) {
  const scene = kitchen(makeStage);
  const man = makeHuman('casual'); scene.add(man.root);
  const w = watermelon(0.16, 0.04); scene.add(w);
  const G = germs(36, { seed: 4, size: 0.009 }); scene.add(G); scatter(G, -0.3, 0.35, 0.12, 0.6, 5);
  const c = cam(40); const TR = 0.5;
  return {
    scene, camera: c,
    update(t) {
      pose(man, t, { rSh: [-0.75, 0, -0.1], rEl: [-0.6, 0, 0], neck: [0.25 + 0.2 * smooth(range(t, TR, TR + 0.6)), 0, 0], spine: [0.05, 0, 0] });
      man.setMouth(0.7 * smooth(range(t, TR + 0.2, TR + 0.6)));
      man.root.updateMatrixWorld(true);
      ikArm(man, 'r', V(-0.32, 1.0 + 0.03 * Math.sin(t * 2), 0.42), V(-0.8, 0.7, 0.0), V(0, 0, 1));
      const hand = man.j.rWr.localToWorld(V(0, -0.09, 0.05));
      const ft = Math.max(0, t - TR) * 0.33;
      w.position.set(hand.x, Math.max(0.12, hand.y - 4.9 * ft * ft), hand.z + ft * 0.15);
      w.rotation.set(0.2 + ft * 3.5, 0.3 + ft * 2, ft * 1.5);
      G.list.forEach(g => { wiggle(g, t); faceTo(g, w.position.x, w.position.z); });
      const k = easeInOut(range(t, 0, 2));
      place(c, [lerp(-0.85, -0.75, k), lerp(0.5, 0.35, k), lerp(1.9, 1.75, k)], [lerp(-0.15, -0.25, k), lerp(0.95, 0.4, k), 0.25]);
      return { dof: { focus: c.position.distanceTo(w.position), aperture: 0.004, maxblur: 0.01 }, bloom: 0.45, exposure: 0.9 };
    },
  };
}
// ============ 2: SPLAT on the tile, germs look up ============
function shot2({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 1.2 });
  const s = flatSlice(); scene.add(s);
  const G = germs(40, { seed: 6, size: 0.008 }); scene.add(G); scatter(G, 0, 0.05, 0.14, 0.42, 9);
  const sw = stopwatch(); sw.scale.setScalar(0.07); sw.position.set(-0.16, 0.16, -0.22); scene.add(sw);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshBasicMaterial({ visible: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; scene.add(fl);
  const rp = rippleOverlay(fl);
  const sp = sparks(60, { speed: 0.9, spread: 1.6, gravity: -5, life: 0.6, size: 0.008, seed: 3, dir: V(0, 1, 0), color: [1, 0.35, 0.4] }); scene.add(sp);
  const c = cam(36); const TL = 0.2;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TL;
      const sq = it > 0 ? Math.exp(-it * 6) * Math.sin(it * 30) * 0.12 : 0;
      s.position.set(0, it < 0 ? -it * 0.6 : 0, 0); s.scale.set(1 + sq, 1 - sq, 1 + sq); s.rotation.y = 0.3;
      sp.position.set(0, 0.02, 0.05); sp.update(it);
      G.list.forEach((g, i) => {
        const hop = it > 0 ? Math.max(0, Math.sin((it - (i % 7) * 0.05) * 9)) * Math.exp(-it * 2) * 0.03 : 0;
        g.m.position.copy(g.home).add(V(0, hop, 0)); wiggle(g, t); faceTo(g, 0, 0.05);
      });
      sw.setSeconds(Math.max(0, t - 0.5) * 1.5); sw.rotation.y = 0.4 + Math.sin(t) * 0.1;
      const u = rp.material.uniforms; u.uCenter.value.set(0, 0.05, 0); u.uAmp.value = it > 0 ? Math.min(1, it * 6) * Math.exp(-it * 0.6) : 0; u.uRadius.value = it > 0 ? 0.03 + easeOut(range(it, 0, 1.5)) * 0.5 : 0; u.uTime.value = t; u.uRings.value = 90; u.uSpot.value = 0.05;
      const k = easeInOut(range(t, 0, 3.3)); const sh = shake(t, it > 0 ? 5 * Math.exp(-it * 5) : 0.3, 2);
      place(c, [lerp(0.3, 0.18, k) + sh[0] * 0.2, lerp(0.2, 0.15, k) + sh[1] * 0.2, lerp(0.55, 0.45, k)], [-0.03, 0.07, -0.02]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.02, 0.05)), aperture: 0.01, maxblur: 0.012 }, bloom: 0.5, exposure: 0.9 };
    },
  };
}
// ============ 3: 5-second rule: he grabs it, stopwatch counts ============
function shot3({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 2 });
  const man = makeHuman('casual'); man.root.position.set(0, 0, -0.45); scene.add(man.root);
  const s = flatSlice(); s.position.set(0.1, 0, 0.02); s.rotation.y = 0.3; scene.add(s);
  const sw = stopwatch(); sw.scale.setScalar(0.16); scene.add(sw);
  const G = germs(26, { seed: 2, size: 0.008 }); scene.add(G); scatter(G, 0.1, 0.05, 0.16, 0.45, 3);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const b = smooth(range(t, 0.1, 1.0));
      pose(man, t, { spine: [0.55 * b, 0, 0], chest: [0.35 * b, 0, 0], neck: [0.35 * b, 0, 0], lHip: [-0.5 * b, 0, 0.07], rHip: [-0.5 * b, 0, -0.07], lKn: [0.9 * b, 0, 0], rKn: [0.9 * b, 0, 0], lAn: [-0.35 * b, 0, -0.07], rAn: [-0.35 * b, 0, 0.07], drop: -0.12 * b, lSh: [-0.3, 0, 0.3] });
      man.setMouth(0.25 + 0.1 * Math.sin(t * 3));
      man.root.updateMatrixWorld(true);
      const target = V(0.1, lerp(0.35, 0.08, b), lerp(0.0, 0.05, b));
      ikArm(man, 'r', target, man.root.localToWorld(V(-0.7, 1.0, -0.2)), V(0, -1, 0));
      G.list.forEach(g => { wiggle(g, t); faceTo(g, 0.1, 0.05); });
      sw.position.set(-0.32, 1.25, -0.2); sw.rotation.set(0, 0.25, 0); sw.setSeconds(1 + t * 1.9);
      const k = easeInOut(range(t, 0, 2.2));
      place(c, [lerp(1.15, 0.9, k), lerp(0.95, 0.85, k), lerp(2.6, 2.3, k)], [-0.05, 0.6, -0.15]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.5, -0.1)), aperture: 0.002, maxblur: 0.01 }, bloom: 0.45, exposure: 0.9 };
    },
  };
}
// ============ 4: the lab: Rutgers tests it ============
function shot4({ makeStage }) {
  const scene = labTable(makeStage); const Y = scene.userData.tableY;
  const kinds = ['steel', 'tile', 'wood', 'carpet']; kinds.forEach((k, i) => { const m = sample(k, 0.26); m.position.set(-0.45 + i * 0.3, Y, 0.05); scene.add(m); });
  const sci = recolor(makeHuman('casual'), { shirt: 0xf6f8fa, jeans: 0x3b4250 }); sci.root.position.set(0.0, 0, -0.55); scene.add(sci.root);
  const w = watermelon(); w.scale.setScalar(1.2); scene.add(w);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ visible: false })); disc.rotation.x = -Math.PI / 2; disc.position.set(-0.15, Y + 0.022, 0.05); scene.add(disc);
  const rp = rippleOverlay(disc);
  const c = cam(36); const TD = 3.0;
  return {
    scene, camera: c,
    update(t) {
      pose(sci, t, { rSh: [-0.95, 0, -0.2], rEl: [-0.7, 0, 0], neck: [0.35, 0, 0], spine: [0.12, 0, 0], lSh: [-0.6, 0, 0.25], lEl: [-1.2, 0, 0] });
      sci.setMouth(0.15 + 0.1 * Math.sin(t * 2));
      sci.root.updateMatrixWorld(true);
      const hand = sci.j.rWr.localToWorld(V(0, -0.08, 0.04));
      const it = t - TD; const above = V(-0.15, Y + 0.16, 0.05);
      if (it < 0) { const k = smooth(range(t, 0.2, 2.2)); w.position.copy(hand.clone().add(V(0, -0.05, 0.03)).lerp(above, k)); w.rotation.set(0.1, 0.4, 0); }
      else { const y = Math.max(Y + 0.002, above.y - 4.9 * it * it); w.position.set(above.x, y, above.z); w.rotation.set(-Math.PI / 2 * smooth(range(it, 0, 0.15)) + 0.1, 0.4, 0); }
      const hit = it > 0.17 ? it - 0.17 : -1;
      const u = rp.material.uniforms; u.uCenter.value.set(0, 0, 0); u.uAmp.value = hit > 0 ? Math.min(1, hit * 6) : 0; u.uRadius.value = hit > 0 ? 0.02 + easeOut(range(hit, 0, 0.8)) * 0.18 : 0; u.uTime.value = t; u.uRings.value = 60; u.uSpot.value = 0.04;
      const k = easeInOut(range(t, 0, 3.85)); const a = lerp(0.9, 0.2, k);
      const sh = shake(t, hit > 0 ? 3 * Math.exp(-hit * 5) : 0.2);
      place(c, [Math.sin(a) * 1.5 + sh[0], Y + lerp(0.55, 0.45, k) + sh[1], 0.05 + Math.cos(a) * 1.5], [-0.1, Y + 0.38, -0.2]);
      return { dof: { focus: 1.5, aperture: 0.002, maxblur: 0.008 }, bloom: 0.45, exposure: 0.9 };
    },
  };
}
// ============ 5: watermelon, bread, gummy candy fall in slow motion ============
function shot5({ makeStage }) {
  const scene = labTable(makeStage); const Y = scene.userData.tableY;
  const tl = sample('tile', 0.7); tl.position.set(0, Y, 0); scene.add(tl);
  const w = watermelon(); w.scale.setScalar(0.75); const b = bread(0.1); const g = gummy(0.045, 0xff3d8a); scene.add(w, b, g);
  const items = [[w, 0.56, -0.07, 0.06], [b, 1.52, 0.04, -0.08], [g, 2.16, 0.07, 0.1]];
  const sps = items.map((_, i) => { const s = sparks(30, { speed: 0.5, spread: 1.6, gravity: -4, life: 0.4, size: 0.006, seed: 11 + i, dir: V(0, 1, 0), color: [1, 0.95, 0.85] }); scene.add(s); return s; });
  const c = cam(34); const land = Math.sqrt(0.33 / 4.9);
  return {
    scene, camera: c,
    update(t) {
      items.forEach(([o, t0, x, z], i) => {
        const ft = (t - t0) * 0.5;
        const y = ft < 0 ? 2 : ft < land ? Y + 0.35 - 4.9 * ft * ft : Y + 0.021;
        o.position.set(x, y + (i === 0 ? 0.012 : i === 1 ? 0.01 : 0), z); o.visible = ft > -0.05;
        const r = Math.min(ft, land);
        if (i === 0) { if (ft >= land) o.rotation.set(-Math.PI / 2, 0.4, 0); else o.rotation.set(0.6 + r * 6, r * 3, 0); }
        if (i === 1) { if (ft >= land) o.rotation.set(-Math.PI / 2, 0, 0.3); else o.rotation.set(0.4 + r * 5, r * 2, 0); }
        if (i === 2) { if (ft >= land) o.rotation.set(0, -0.3, 0); else o.rotation.set(r * 4, r * 6, 0.3); }
        sps[i].position.set(x, Y + 0.01, z); sps[i].update((ft - land) / 0.5);
      });
      const k = easeInOut(range(t, 0, 2.96));
      place(c, [lerp(0.15, 0.03, k), Y + lerp(0.2, 0.26, k), lerp(0.8, 0.7, k)], [0, Y + 0.15, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, Y + 0.1, 0)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.45, exposure: 0.9 };
    },
  };
}
// ============ 6: four floors, rapid-fire tests ============
function shot6({ makeStage }) {
  const scene = labTable(makeStage); const Y = scene.userData.tableY;
  const kinds = ['steel', 'tile', 'wood', 'carpet']; const pos = [[-0.15, -0.15], [0.15, -0.15], [-0.15, 0.15], [0.15, 0.15]];
  kinds.forEach((k, i) => { const m = sample(k, 0.27); m.position.set(pos[i][0], Y, pos[i][1]); scene.add(m); });
  const foods = []; for (let i = 0; i < 12; i++) { const f = i % 3 === 0 ? watermelon() : i % 3 === 1 ? bread(0.07) : gummy(0.025, [0xff3d8a, 0x2ad14a, 0xffb020][i % 3]); if (i % 3 === 0) f.scale.setScalar(0.45); scene.add(f); foods.push(f); }
  const flashes = pos.map(() => { const s = glowSprite(0xffffff, 0.2); scene.add(s); return s; });
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      foods.forEach((f, i) => {
        const si = i % 4, per = 0.9, ph = t - 0.2 - i * 0.225; const lt = ((ph % per) + per) % per;
        const y = Y + Math.max(0.012, 0.5 - 6 * lt * lt);
        f.visible = ph > 0;
        f.position.set(pos[si][0] + ((i * 37) % 7 - 3) * 0.012, y, pos[si][1] + ((i * 53) % 5 - 2) * 0.012);
        f.rotation.set(lt * 5 + i, i, 0);
      });
      flashes.forEach((s, i) => { const lt = (((t - 0.2 - i * 0.225) % 0.9) + 0.9) % 0.9; s.position.set(pos[i][0], Y + 0.03, pos[i][1]); s.material.opacity = t > 0.4 ? Math.max(0, 0.6 - Math.abs(lt - 0.29) * 4) : 0; });
      const k = easeInOut(range(t, 0, 2.96)); const a = lerp(-0.25, 0.25, k);
      place(c, [Math.sin(a) * 0.45, Y + lerp(1.05, 0.95, k), Math.cos(a) * 0.45], [0, Y, 0.0]);
      return { dof: { focus: 1.0, aperture: 0.0, maxblur: 0 }, bloom: 0.4 };
    },
  };
}
// ============ 7: macro: the germs JUMP on in under a second ============
function shot7({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 0.6 });
  const s = flatSlice(); scene.add(s);
  const G = germs(34, { seed: 8, size: 0.007 }); scene.add(G); scatter(G, 0, 0.05, 0.15, 0.32, 21);
  G.list.forEach((g, i) => { const a = -1.3 + (i * 0.6180339 % 1) * 2.6, d = 0.2 + ((i * 0.37) % 1) * 0.6; g.dest = topPoint(R, a, d); g.t0 = 0.72 + (i % 11) * 0.07; });
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.6, 48), new THREE.MeshBasicMaterial({ visible: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; scene.add(fl);
  const rp = rippleOverlay(fl);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      G.list.forEach(g => {
        const k = range(t, g.t0, g.t0 + 0.28);
        const p = g.home.clone().lerp(g.dest, k); p.y += Math.sin(k * Math.PI) * 0.07; g.m.position.copy(p);
        wiggle(g, t); if (k <= 0) faceTo(g, 0, 0.05); else if (k < 1) g.m.rotation.x += k * 6;
      });
      const it = t - 0.9;
      const u = rp.material.uniforms; u.uCenter.value.set(0, 0.05, 0); u.uAmp.value = it > 0 ? Math.min(1, it * 4) : 0; u.uRadius.value = it > 0 ? 0.05 + easeOut(range(it, 0, 1.6)) * 0.35 : 0; u.uTime.value = t; u.uRings.value = 80; u.uSpot.value = 0.05;
      const k = easeInOut(range(t, 0, 3.36)); const a = lerp(0.7, -0.2, k); const sh = shake(t, 0.5);
      place(c, [Math.sin(a) * 0.42 + sh[0] * 0.1, lerp(0.2, 0.24, k), 0.05 + Math.cos(a) * 0.42], [0, 0.02, 0.05]);
      return { dof: { focus: 0.42, aperture: 0.012, maxblur: 0.01 }, bloom: 0.5, exposure: 0.9 };
    },
  };
}
// ============ 8: wet watermelon grabs more germs than dry bread ============
function shot8({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 0.6 });
  const s = flatSlice(); s.position.set(-0.02, 0, -0.12); scene.add(s);
  const b = bread(0.1); b.rotation.set(-Math.PI / 2, 0, 0.2); b.position.set(0.03, 0.017, 0.12); scene.add(b);
  const drops = []; for (let i = 0; i < 26; i++) { const d = droplet(0.003 + (i % 4) * 0.0012); const a = -1.3 + (i * 0.618 % 1) * 2.6, dd = 0.15 + (i * 0.41 % 1) * 0.75; d.position.copy(topPoint(R, a, dd)).add(V(-0.02, -0.002, -0.12)); scene.add(d); drops.push(d); }
  const G = germs(40, { seed: 12, size: 0.006 }); scene.add(G); scatter(G, 0.0, 0.0, 0.22, 0.36, 33);
  G.list.forEach((g, i) => { if (i < 36) { const a = -1.3 + (i * 0.71 % 1) * 2.6, d = 0.15 + ((i * 0.29) % 1) * 0.7; g.dest = topPoint(R, a, d).add(V(-0.02, 0, -0.12)); } else { g.dest = V(0.0 + (i - 36) * 0.02, 0.03, 0.12 + (i % 2) * 0.02); } g.t0 = 0.3 + i * 0.065; });
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      G.list.forEach(g => { const k = range(t, g.t0, g.t0 + 0.3); const p = g.home.clone().lerp(g.dest, k); p.y += Math.sin(k * Math.PI) * 0.05; g.m.position.copy(p); wiggle(g, t); });
      drops.forEach((d, i) => { const q = 1 + 0.08 * Math.sin(t * 3 + i); d.scale.set(q, q * 0.6, q); });
      const k = easeInOut(range(t, 0, 3.04));
      place(c, [lerp(0.1, -0.05, k), lerp(0.4, 0.34, k), lerp(0.62, 0.55, k)], [0.0, 0.0, -0.02]);
      return { dof: { focus: 0.45, aperture: 0.01, maxblur: 0.01 }, bloom: 0.8 };
    },
  };
}
// ============ 9: ultra macro: a germ rides a droplet up into the food ============
function shot9({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 0.3 });
  const s = flatSlice(); s.position.set(0, 0, -0.06); scene.add(s);
  const D = droplet(0.018); scene.add(D);
  const G = germs(5, { seed: 14, size: 0.004 }); scene.add(G);
  const trail = []; for (let i = 0; i < 8; i++) { const d = droplet(0.004 - i * 0.0003); scene.add(d); trail.push(d); }
  const c = cam(30);
  const path = (k) => { const z = lerp(0.1, -0.0, k); const y = k < 0.55 ? 0.014 : 0.014 + smooth(range(k, 0.55, 0.85)) * 0.03; return V(0, y, z); };
  return {
    scene, camera: c,
    update(t) {
      const k = smooth(range(t, 0.1, 2.0)); const p = path(k);
      D.position.copy(p); D.scale.set(1.15, 0.75 + 0.05 * Math.sin(t * 8), 1.0);
      G.list.forEach((g, i) => { g.m.position.copy(p).add(V(Math.sin(t * 3 + i * 1.3) * 0.008, Math.sin(t * 2 + i) * 0.004, Math.cos(t * 3 + i * 1.3) * 0.008)); wiggle(g, t); });
      trail.forEach((d, i) => { const pk = Math.max(0, k - (i + 1) * 0.06); d.position.copy(path(pk)); d.position.y -= 0.01; d.visible = k > (i + 1) * 0.06; d.scale.y = 0.5; });
      const kk = easeInOut(range(t, 0, 2.24));
      place(c, [lerp(0.13, 0.1, kk), lerp(0.06, 0.08, kk), lerp(0.16, 0.08, kk) + p.z * 0.5], [p.x, p.y, p.z]);
      return { dof: { focus: c.position.distanceTo(p), aperture: 0.03, maxblur: 0.012 }, bloom: 0.9 };
    },
  };
}
// ============ 10: most vs least: watermelon swarmed, gummy almost clean ============
function shot10({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 0.7 });
  const s = flatSlice(); s.position.set(-0.13, 0, -0.06); scene.add(s);
  const g = gummy(0.06, 0xff3d8a); g.position.set(0.16, 0, 0.02); g.rotation.y = -0.5; scene.add(g);
  const G = germs(48, { seed: 17, size: 0.006 }); scene.add(G);
  G.list.forEach((gm, i) => { if (i < 46) { const a = -1.4 + (i * 0.618 % 1) * 2.8, d = 0.1 + (i * 0.377 % 1) * 0.82; gm.p = topPoint(R, a, d).add(V(-0.13, 0, -0.06)); } else gm.p = V(0.16 + (i - 46) * 0.03, 0.045 + (i - 46) * 0.03, 0.05); });
  const c = cam(32);
  return {
    scene, camera: c,
    update(t) {
      G.list.forEach((gm, i) => { gm.m.position.copy(gm.p).add(V(0, Math.abs(Math.sin(t * 5 + i)) * 0.006, 0)); wiggle(gm, t); });
      g.rotation.y = -0.5 + Math.sin(t * 1.5) * 0.08;
      const k = easeInOut(range(t, 0.6, 3.1));
      const look = V(lerp(-0.12, 0.15, k), lerp(0.02, 0.05, k), lerp(-0.02, 0.02, k));
      place(c, [look.x + 0.08, lerp(0.22, 0.17, k), look.z + 0.38], [look.x, look.y, look.z]);
      return { dof: { focus: 0.42, aperture: 0.01, maxblur: 0.01 }, bloom: 0.5, exposure: 0.9 };
    },
  };
}
// ============ 11: payoff: the stopwatch snaps to ZERO ============
function shot11({ makeStage }) {
  const scene = kitchen(makeStage, { shadowSize: 1 });
  const s = flatSlice(); s.position.set(0, 0, 0.12); scene.add(s);
  const sw = stopwatch(); sw.scale.setScalar(0.1); sw.position.set(0, 0.24, -0.14); scene.add(sw);
  const G = germs(40, { seed: 19, size: 0.007 }); scene.add(G);
  G.list.forEach((gm, i) => { const a = -1.4 + (i * 0.618 % 1) * 2.8, d = 0.1 + (i * 0.377 % 1) * 0.82; gm.p = topPoint(R, a, d).add(V(0, 0, 0.12)); });
  const glow = glowSprite(0xff3b3b, 0.6); glow.position.set(0, 0.24, -0.1); scene.add(glow);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.8, 48), new THREE.MeshBasicMaterial({ visible: false })); fl.rotation.x = -Math.PI / 2; fl.position.y = 0.002; scene.add(fl);
  const rp = rippleOverlay(fl);
  const c = cam(36); const TZ = 2.48;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TZ;
      sw.setSeconds(it < 0 ? 5 * smooth(range(t, 0, 1.2)) : 5 * (1 - easeOut(range(it, 0, 0.25))));
      sw.rotation.set(0, Math.sin(t * 0.8) * 0.12, it > 0 ? Math.sin(it * 40) * Math.exp(-it * 6) * 0.15 : 0);
      glow.material.opacity = it > 0 ? 0.8 * Math.exp(-it * 1.5) : 0; glow.scale.setScalar(0.4 + (it > 0 ? it * 0.3 : 0));
      G.list.forEach((gm, i) => { gm.m.position.copy(gm.p).add(V(0, Math.abs(Math.sin(t * 6 + i)) * (it > 0 ? 0.015 : 0.005), 0)); wiggle(gm, t); });
      const u = rp.material.uniforms; u.uCenter.value.set(0, 0.12, 0); u.uAmp.value = it > 0 ? Math.min(1, it * 5) : 0; u.uRadius.value = it > 0 ? 0.05 + easeOut(range(it, 0, 1.5)) * 0.6 : 0; u.uTime.value = t; u.uRings.value = 70; u.uSpot.value = 0.05;
      const k = easeInOut(range(t, 0, 4.5)); const sh = shake(t, it > 0 ? 4 * Math.exp(-it * 4) : 0.3, 3);
      place(c, [lerp(0.25, 0.06, k) + sh[0] * 0.2, lerp(0.46, 0.42, k) + sh[1] * 0.2, lerp(1.1, 0.95, k)], [0, 0.04, 0]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.3, -0.05)), aperture: 0.004, maxblur: 0.01 }, bloom: 0.6 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.0, build: shot1 },
  { start: 2.0, end: 5.28, build: shot2 },
  { start: 5.28, end: 7.44, build: shot3 },
  { start: 7.44, end: 11.28, build: shot4 },
  { start: 11.28, end: 14.24, build: shot5 },
  { start: 14.24, end: 17.2, build: shot6 },
  { start: 17.2, end: 20.56, build: shot7 },
  { start: 20.56, end: 23.6, build: shot8 },
  { start: 23.6, end: 25.84, build: shot9 },
  { start: 25.84, end: 29.2, build: shot10 },
  { start: 29.2, end: DURATION + 1, build: shot11 },
];
