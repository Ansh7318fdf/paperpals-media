import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak } from './props.js';
import { makeBull, arena, cloth, flagPole, recolor, cowboyHat, dustBurst, dustTrail, coneCell } from './bull.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 33.6;
export const CAPTIONS = [
  [0.00, 'Does the color'], [0.64, '*red*'], [1.12, 'really make'], [1.60, 'a bull *charge*?'],
  [2.88, 'Most people'], [3.52, 'think so'], [4.40, 'That\'s why the cape'], [5.28, 'is *red*'], [5.84, 'right?'],
  [6.32, 'But bulls are'], [7.17, '*red-green*'], [7.76, '*color blind*'], [8.96, 'Their eyes'], [9.68, 'only have'], [10.16, '*2 kinds*'], [10.56, 'of color cones'],
  [11.76, 'So that red cape'], [12.80, 'doesn\'t look'], [13.36, '*bright red*'], [13.92, 'to a bull'], [14.56, 'at all'],
  [15.04, 'When TV'], [15.60, '*myth testers*'], [16.40, 'waved *red*'], [17.20, '*blue*'], [17.60, 'and *white*'], [18.08, 'flags'],
  [18.88, 'the bull'], [19.44, '*charged*'], [19.92, 'them *all the same*'],
  [20.88, 'Then a person'], [21.44, 'in *red*'], [22.00, 'stood *still*'], [22.96, 'while two cowboys'], [24.16, 'in other colors'], [24.88, '*moved*'],
  [25.44, 'The bull'], [25.92, '*ignored* the red'], [26.88, 'and *chased*'], [27.44, 'the moving cowboys'],
  [28.80, 'So it\'s not'], [29.28, 'the *color*'], [29.92, 'It\'s the *movement*'], [30.96, 'The red is just'], [31.92, '*tradition*', 33.2],
];
export const FADES = [[6.16, 6.28, 6.34, 6.46]];
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [0.64, 2.85, 'RED = ANGRY?', 50, 13, 'red'],
  [4.5, 6.3, 'MYTH?', 72, 22, 'big'],
  [7.2, 8.95, 'COLOR BLIND', 50, 14, 'big red'],
  [10.16, 11.75, (lt) => `${Math.min(2, 1 + Math.floor(lt / 0.24))} CONES`, 50, 12, 'big'],
  [10.9, 11.75, 'HUMANS HAVE 3', 50, 21, 'white'],
  [11.9, 13.3, 'YOUR VIEW', 50, 13, 'white'],
  [13.4, 15.0, 'BULL VIEW', 50, 13, 'green big'],
  [16.72, 18.85, 'RED', 78, 14, 'red'], [17.2, 18.85, 'BLUE', 52, 21, 'white'], [17.76, 18.85, 'WHITE', 27, 27, 'white'],
  [19.9, 20.85, 'SAME!', 50, 14, 'big'],
  [21.6, 25.4, 'STILL', 50, 22, 'red'],
  [24.2, 25.4, 'MOVING', 50, 13, 'white big'],
  [26.0, 28.75, 'IGNORED', 68, 26, 'red'],
  [27.1, 28.75, 'CHASE!', 34, 15, 'big'],
  [29.3, 29.9, 'NOT COLOR', 50, 13, 'white'],
  [30.0, 31.0, 'MOVEMENT', 50, 13, 'big green'],
  [31.1, 33.6, 'RED = TRADITION', 50, 13, 'white'],
];

const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const idle = (t) => Math.sin(t * 1.6) * 0.012;
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
function run(h, ph, k = 1) {
  const s = Math.sin(ph), c = Math.cos(ph);
  h.setPose({ ...STAND, spine: [0.2 * k, 0, 0], lHip: [-0.8 * s * k, 0, 0.07], rHip: [0.8 * s * k, 0, -0.07], lKn: [0.9 * Math.max(0, c) * k + 0.2, 0, 0], rKn: [0.9 * Math.max(0, -c) * k + 0.2, 0, 0],
    lSh: [0.9 * s * k, 0, 0.2], rSh: [-0.9 * s * k, 0, -0.2], lEl: [-1.2, 0, 0], rEl: [-1.2, 0, 0], drop: -0.03 * Math.abs(s) });
}
function person(shirt, hat = false, jeans) {
  const h = recolor(makeHuman('casual'), { shirt, jeans });
  if (hat) { const ht = cowboyHat(hat === true ? 0x8a5a2b : hat); ht.position.set(0, 0.2, 0); ht.rotation.x = -0.08; h.j.head.add(ht); }
  return h;
}
// cape: stick along the top, cloth hanging down; origin = the hand end of the stick, stick runs along -x
function cape(color) {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 10), new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 0.6 }));
  stick.rotation.z = Math.PI / 2; stick.position.x = -0.45; g.add(stick);
  const cl = cloth(0.75, 0.9, color, 20); cl.rotation.z = -Math.PI / 2; cl.position.x = -0.03; g.add(cl);
  g.userData.cloth = cl; g.castShadow = true;
  return g;
}
const RED = 0xe0141e, BLUE = 0x1f5fe0, WHITE = 0xf2f2f2;
const handPos = (h, side = 'r') => { h.root.updateMatrixWorld(true); return h.j[side + 'Wr'].localToWorld(V(0, -0.06, 0.02)); };

// ============ 1: bull paws the ground, cape ready ============
function shot1({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 5 });
  const b = makeBull(); b.root.position.set(0, 0, -1.6); scene.add(b.root);
  const m = person(0xf2d23a); m.root.position.set(1.05, 0, 2.4); m.root.rotation.y = Math.PI + 0.25; scene.add(m.root);
  const cp = cape(RED); scene.add(cp);
  const d1 = dustBurst(10, 3), d2 = dustBurst(10, 5); scene.add(d1, d2);
  const steam = [dustBurst(6, 7, 0xffffff), dustBurst(6, 8, 0xffffff)]; steam.forEach(s => { s.scale.setScalar(0.35); scene.add(s); });
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const paw = Math.max(0, Math.sin(t * 5.2)); b.pose({ paw, headDown: 0.45 + 0.1 * Math.sin(t * 2), snort: Math.max(0, Math.sin(t * 3.1)) });
      b.root.updateMatrixWorld(true);
      d1.position.set(-0.3, 0, -1.6 + 0.7); d1.update(((t - 0.3) % 1.2 + 1.2) % 1.2);
      d2.position.set(-0.3, 0, -1.6 + 0.7); d2.update(((t - 0.9) % 1.2 + 1.2) % 1.2);
      const nose = b.head.localToWorld(V(0, -0.12, 0.6));
      steam.forEach((s, i) => { s.position.copy(nose).add(V(i ? 0.08 : -0.08, 0, 0)); s.update(((t - 0.2 - i * 0.05) % 2.0)); });
      pose(m, t, { lSh: [0, 0, 1.25], lEl: [-0.2, 0, 0], rSh: [0.1, 0, -0.2], neck: [0.05, 0, 0] });
      const hp = handPos(m, 'l'); cp.position.copy(hp); cp.rotation.set(0, Math.PI + 0.25 + Math.PI, 0); cp.userData.cloth.wave(t, 0.05, 5, 4);
      const k = easeInOut(range(t, 0, 2.88)); const s = shake(t, 0.8, 1);
      place(c, [lerp(-1.5, -1.0, k) + s[0], lerp(1.15, 1.0, k) + s[1], lerp(5.4, 4.5, k)], [0.15, 0.95, -0.6]);
      return { dof: { focus: c.position.distanceTo(V(0, 1, -1.2)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.35 };
    },
  };
}
// ============ 2: the charge and the cape swish ============
function shot2({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 6 });
  const b = makeBull(); scene.add(b.root);
  const m = person(0xf2d23a); m.root.position.set(0.95, 0, 1.0); m.root.rotation.y = Math.PI; scene.add(m.root);
  const cp = cape(RED); scene.add(cp);
  const tr = dustTrail(26, 3); scene.add(tr);
  const c = cam(40); const SP = 2.7, Z0 = -4.2, TP = 1.9;
  const zb = (t) => Z0 + SP * t;
  return {
    scene, camera: c,
    update(t) {
      b.root.position.set(0, 0, zb(t)); b.pose({ phase: t * 9, amt: 1, headDown: 0.7 });
      tr.update(t, (tt) => V(0, 0, zb(tt) - 1.0), 1.1);
      const sw = smooth(range(t, TP - 0.35, TP + 0.4));
      pose(m, t, { lSh: [-0.2 * sw, 0, 1.25 - 0.3 * sw], lEl: [-0.2, 0, 0], spine: [0, -0.5 * sw, 0], chest: [0, -0.3 * sw, 0], neck: [0, 0.4 * sw, 0] });
      m.root.rotation.y = Math.PI - 0.9 * sw;
      const hp = handPos(m, 'l'); cp.position.copy(hp); cp.rotation.set(0, Math.PI * 2 - 0.9 * sw - 0.4 * sw, 0);
      cp.userData.cloth.wave(t, 0.06 + 0.12 * sw, 5, 7, -1.2 * Math.sin(Math.PI * sw));
      const s = shake(t, 1.5 + 2 * Math.exp(-Math.abs(t - TP) * 3), 2);
      const fz = lerp(zb(t) + 0.6, 1.0, 0.35);
      place(c, [-5.4 + s[0], 1.15 + s[1], fz + 1.6], [0.3, 1.0, fz]);
      return { dof: { focus: 4.2, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}
// ============ 3: extreme close-up of the bull's eye ============
function shot3({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 2 });
  const b = makeBull(); scene.add(b.root);
  const c = cam(34);
  return {
    scene, camera: c,
    update(t) {
      b.pose({ headDown: 0.1 + 0.05 * Math.sin(t * 1.2), snort: 0.3 * Math.max(0, Math.sin(t * 2.5)) }); b.root.updateMatrixWorld(true);
      const eye = b.head.localToWorld(V(-0.23, 0.1, 0.33));
      const k = easeInOut(range(t, 0, 2.64)); const s = shake(t, 0.5, 3);
      const off = V(lerp(-0.75, -0.3, k), lerp(0.08, 0.03, k), lerp(0.75, 0.32, k));
      place(c, [eye.x + off.x + s[0] * 0.3, eye.y + off.y + s[1] * 0.3, eye.z + off.z], [eye.x, eye.y, eye.z]);
      return { dof: { focus: off.length(), aperture: 0.01, maxblur: 0.012 }, bloom: 0.4 };
    },
  };
}
// ============ 4: only two kinds of color cones ============
function shot4({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-2, 6, 4], sun: 2.0 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x140a24); u.mid.value.set(0x351a4a); u.horizon.value.set(0x6a2a5a);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.MeshStandardMaterial({ color: 0x4a1e3a, roughness: 0.7 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // background "rods" for texture
  const rodM = new THREE.MeshStandardMaterial({ color: 0x8a5a7a, roughness: 0.5 });
  for (let i = 0; i < 40; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 12), rodM); r.position.set(-3 + (i % 10) * 0.66 + (Math.floor(i / 10) % 2) * 0.33, 0.45, -1.4 - Math.floor(i / 10) * 0.7); r.castShadow = true; scene.add(r); }
  const blue = coneCell(0x3a6bff), green = coneCell(0xb8e03a); blue.position.set(-0.55, 0.62, 0); green.position.set(0.55, 0.62, 0); scene.add(blue, green);
  const ghost = coneCell(0xff2020); ghost.position.set(0, 0.62, -0.9); ghost.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } }); scene.add(ghost);
  const xm = new THREE.MeshBasicMaterial({ color: 0xff2a2a, toneMapped: false });
  const X = new THREE.Group(); for (const r of [0.8, -0.8]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.4, 0.06), xm); bar.rotation.z = r; X.add(bar); } X.position.set(0, 1.0, -0.6); scene.add(X);
  const sp = sparks(50, { speed: 1.2, spread: 1.5, gravity: -2, life: 0.6, size: 0.03, seed: 3, dir: V(0, 1, 0), color: [1, 1, 0.8] }); scene.add(sp);
  const c = cam(38);
  const pop = (t, t0) => { const k = range(t, t0, t0 + 0.35); return k <= 0 ? 0.001 : easeOut(k) * (1 + 0.25 * Math.sin(k * Math.PI)); };
  return {
    scene, camera: c,
    update(t) {
      blue.scale.setScalar(pop(t, 1.2)); green.scale.setScalar(pop(t, 1.44));
      blue.rotation.y = t * 0.6; green.rotation.y = -t * 0.6;
      const gk = smooth(range(t, 1.9, 2.2)); ghost.visible = gk > 0; ghost.scale.setScalar(Math.max(0.001, gk));
      X.visible = t > 2.15; X.scale.setScalar(X.visible ? easeOut(range(t, 2.15, 2.35)) : 0.001);
      sp.position.set(-0.55, 0.9, 0); sp.update(t - 1.2);
      const k = easeInOut(range(t, 0, 2.8)); const s = shake(t, 0.8, 4);
      place(c, [lerp(0.8, -0.4, k) + s[0], lerp(1.9, 1.5, k) + s[1], lerp(4.6, 3.8, k)], [0, 0.95, -0.2]);
      return { dof: { focus: 4, aperture: 0.002, maxblur: 0.008 }, bloom: 0.6 };
    },
  };
}
// ============ 5: over the horns: the cape in "bull vision" ============
function shot5({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 5 });
  const b = makeBull(); b.root.position.set(0, 0, -1.4); scene.add(b.root);
  const m = person(0xf2d23a); m.root.position.set(0.9, 0, 3.4); m.root.rotation.y = Math.PI + 0.2; scene.add(m.root);
  const cp = cape(RED); scene.add(cp); const clm = cp.userData.cloth.material;
  const sky = scene.userData.sky.material.uniforms; const top0 = sky.top.value.clone(), mid0 = sky.mid.value.clone(), hor0 = sky.horizon.value.clone();
  const ground = scene.userData.ground.material; const g0 = ground.color.clone();
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      b.pose({ headDown: 0.3, snort: 0.2 * Math.max(0, Math.sin(t * 3)) }); b.root.updateMatrixWorld(true);
      pose(m, t, { lSh: [0, 0, 1.25 + 0.1 * Math.sin(t * 3)], lEl: [-0.2, 0, 0] });
      const hp = handPos(m, 'l'); cp.position.copy(hp); cp.rotation.set(0, 2 * Math.PI + 0.2, 0); cp.userData.cloth.wave(t, 0.08, 5, 4);
      const bv = smooth(range(t, 1.6, 2.2));
      clm.color.set(RED).lerp(new THREE.Color(0x6b6038), bv);
      sky.top.value.copy(top0).lerp(new THREE.Color(0x8a90a0), bv * 0.7); sky.mid.value.copy(mid0).lerp(new THREE.Color(0xa0a4a8), bv * 0.7); sky.horizon.value.copy(hor0).lerp(new THREE.Color(0xc0bfb0), bv * 0.6);
      ground.color.copy(g0).lerp(new THREE.Color(0xb0a890), bv * 0.6);
      const hd = b.head.localToWorld(V(0, 0.45, -0.35));
      const k = easeInOut(range(t, 0, 3.28)); const s = shake(t, 0.6, 5);
      place(c, [hd.x + 0.15 + s[0], hd.y + 0.05 + s[1], hd.z - lerp(0.5, 0.15, k)], [hp.x - 0.2, 0.95, hp.z]);
      return { dof: { focus: 3.6, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.3 };
    },
  };
}
// flags layout (shots 6-7): a diagonal row
const FLAGS = [[RED, V(-0.9, 0, 1.4)], [BLUE, V(0, 0, 0)], [WHITE, V(0.9, 0, -1.4)]];
function makeFlags(scene) { return FLAGS.map(([col, p]) => { const f = flagPole(col); f.position.copy(p); f.rotation.y = -0.6; scene.add(f); return f; }); }
// ============ 6: red, blue and white flags ============
function shot6({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 4 });
  const fl = makeFlags(scene);
  const POP = [1.68, 2.16, 2.72];
  const bursts = fl.map((f, i) => { const d = dustBurst(10, 10 + i); d.position.copy(f.position); scene.add(d); return d; });
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      fl.forEach((f, i) => { const k = range(t, POP[i] - 0.3, POP[i]); f.scale.set(1, Math.max(0.001, easeOut(k) * (1 + 0.15 * Math.sin(k * Math.PI))), 1); f.visible = k > 0 || i === 0 && t > 0; f.userData.flag.wave(t + i, 0.1, 6, 6 + i); bursts[i].update(t - POP[i] + 0.3); });
      fl[0].visible = true; if (t < POP[0] - 0.3) fl[0].scale.y = 0.001;
      const k = easeInOut(range(t, 0, 3.84)); const s = shake(t, 0.7, 6);
      place(c, [lerp(-3.6, -3.0, k) + s[0], lerp(1.8, 1.6, k) + s[1], lerp(4.4, 3.6, k)], [lerp(-0.3, 0.2, k), 1.6, lerp(0.4, 0.0, k)]);
      return { dof: { focus: 4.6, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}
// ============ 7: the bull charges them all the same ============
function shot7({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 6 });
  const fl = makeFlags(scene);
  const b = makeBull(); scene.add(b.root);
  const dir = V(0.9, 0, -1.4).normalize(); const SP = 2.8; const HIT = [0.3, 0.9, 1.5];
  const start = FLAGS[0][1].clone().addScaledVector(dir, -(1.4 + SP * HIT[0]));
  const pos = (t) => start.clone().addScaledVector(dir, SP * t);
  const bursts = fl.map((f, i) => { const d = dustBurst(14, 20 + i); d.position.copy(f.position); scene.add(d); return d; });
  const tr = dustTrail(24, 7); scene.add(tr);
  const side = V(dir.z, 0, -dir.x);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      const p = pos(t); b.root.position.copy(p); b.root.rotation.y = Math.atan2(dir.x, dir.z); b.pose({ phase: t * 10, amt: 1, headDown: 0.75 });
      tr.update(t, (tt) => pos(tt).addScaledVector(dir, -1), 1.0);
      fl.forEach((f, i) => { const it = t - HIT[i]; const k = it > 0 ? easeOut(range(it, 0, 0.45)) : 0; f.rotation.set(0, -0.6, 0); f.rotateOnWorldAxis(side, -1.45 * k); f.position.copy(FLAGS[i][1]).addScaledVector(dir, 0.4 * k); f.userData.flag.wave(t + i, 0.1 + 0.2 * k, 6, 9); bursts[i].update(it); });
      const lastHit = HIT.filter(h => t >= h).pop(); const hs = lastHit !== undefined ? Math.exp(-(t - lastHit) * 6) : 0;
      const s = shake(t, 1.5 + 5 * hs, 7);
      const mid = FLAGS[1][1];
      place(c, [mid.x + 4.3 + s[0], 1.35 + s[1], mid.z + 4.0], [lerp(p.x, mid.x, 0.5) + dir.x * 0.6, 1.0, lerp(p.z, mid.z, 0.5) + dir.z * 0.6]);
      return { dof: { focus: 4, aperture: 0.0012, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}
// ============ 8: person in red stands still, two cowboys move ============
function shot8({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 4 });
  const red = person(RED, false, 0x7a1010); scene.add(red.root);
  const cb1 = person(BLUE, true), cb2 = person(WHITE, true, 0x2f4d7a); scene.add(cb1.root, cb2.root);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      pose(red, 0, { lSh: [0.05, 0, 0.1], rSh: [0.05, 0, -0.1] }); red.setMouth(0); red.root.position.set(0, 0, 0.3);
      [[cb1, -1.35, 0], [cb2, 1.35, 1.7]].forEach(([h, x, ph]) => {
        const w = Math.sin(t * 7 + ph), hop = Math.abs(Math.sin(t * 5 + ph));
        h.root.position.set(x * 0.6 + 0.3 * Math.sin(t * 2.4 + ph), 0.12 * hop, -1.7 + 0.2 * Math.cos(t * 2 + ph));
        h.root.rotation.y = 0.3 * Math.sin(t * 2.4 + ph) - Math.sign(x) * 0.25;
        h.setPose({ ...STAND, lSh: [-2.6 + 0.4 * w, 0, 0.5 + 0.3 * w], rSh: [-2.6 - 0.4 * w, 0, -0.5 + 0.3 * w], lEl: [-0.6, 0, 0], rEl: [-0.6, 0, 0], lKn: [0.3 * hop, 0, 0], rKn: [0.3 * hop, 0, 0], lHip: [-0.15 * hop, 0, 0.15], rHip: [-0.15 * hop, 0, -0.15], neck: [0, 0.2 * w, 0] });
        h.setMouth(0.6 + 0.3 * w);
      });
      const k = easeInOut(range(t, 0, 4.56)); const a = lerp(-0.25, 0.25, k); const s = shake(t, 0.6, 8);
      place(c, [Math.sin(a) * lerp(5.4, 4.6, k) + s[0], lerp(1.9, 1.7, k) + s[1], Math.cos(a) * lerp(5.4, 4.6, k)], [0, 1.05, -0.6]);
      return { dof: { focus: 4.6, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.3 };
    },
  };
}
// ============ 9: the bull ignores red and chases the moving cowboys ============
function shot9({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 7 });
  const red = person(RED, false, 0x7a1010); red.root.position.set(1.1, 0, 0.6); red.root.rotation.y = -0.3; scene.add(red.root);
  const cb1 = person(BLUE, true), cb2 = person(WHITE, true, 0x2f4d7a); scene.add(cb1.root, cb2.root);
  const b = makeBull(); scene.add(b.root);
  const P0 = V(0.4, 0, -6.5), P1 = V(0.0, 0, 0.2), P2 = V(-3.0, 0, 3.6);
  const bz = (u) => { const a = P0.clone().multiplyScalar((1 - u) ** 2), bb = P1.clone().multiplyScalar(2 * u * (1 - u)), cc = P2.clone().multiplyScalar(u * u); return a.add(bb).add(cc); };
  const bp = (t) => bz(clamp(t / 3.6, 0, 1));
  const tr = dustTrail(26, 9); scene.add(tr);
  const c = cam(44);
  return {
    scene, camera: c,
    update(t) {
      const p = bp(t), q = bp(t + 0.05); b.root.position.copy(p); b.root.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); b.pose({ phase: t * 10, amt: 1, headDown: 0.6 });
      tr.update(t, (tt) => bp(tt), 1.0);
      pose(red, t, { lSh: [0.05, 0, 0.1], rSh: [0.05, 0, -0.1], neck: [0, smooth(range(t, 1.2, 1.8)) * 0.6, 0] }); red.setMouth(0.3 * smooth(range(t, 1.2, 1.6)));
      const flee = smooth(range(t, 0.6, 1.2));
      [[cb1, V(-0.7, 0, 1.0), 0], [cb2, V(-1.3, 0, 0.3), 1.3]].forEach(([h, s0, ph]) => {
        const d = Math.max(0, t - 0.6); h.root.position.set(s0.x - 1.0 * d * flee, 0, s0.z + 0.95 * d * flee); h.root.rotation.y = lerp(0.3, -0.8, flee);
        if (flee > 0.2) run(h, t * 11 + ph, flee); else h.setPose({ ...STAND, lSh: [-2.6, 0, 0.5], rSh: [-2.6, 0, -0.5] });
        h.setMouth(0.8);
      });
      const k = easeInOut(range(t, 0, 3.36)); const s = shake(t, 2, 9);
      const look = V(lerp(-0.2, -1.9, k), 1.0, lerp(-0.6, 1.4, k));
      place(c, [lerp(1.6, 0.8, k) + s[0], lerp(2.3, 2.0, k) + s[1], lerp(7.6, 8.2, k)], [look.x, look.y, look.z]);
      return { dof: { focus: 5, aperture: 0.001, maxblur: 0.005 }, bloom: 0.3 };
    },
  };
}
// ============ 10: it's the movement: a swishing cape, the bull charges through ============
function shot10({ makeStage }) {
  const scene = arena(makeStage, { shadowSize: 6 });
  const m = person(0xf2d23a); m.root.position.set(0.95, 0, 0.6); m.root.rotation.y = Math.PI; scene.add(m.root);
  const cp = cape(BLUE); scene.add(cp); const clm = cp.userData.cloth.material;
  const b = makeBull(); scene.add(b.root);
  const tr = dustTrail(26, 11); scene.add(tr);
  const sts = []; for (let i = 0; i < 4; i++) { const s = streak(0xffffff); scene.add(s); sts.push(s); }
  const c = cam(38); const Z0 = -6.4, SP = 2.4, TP = 2.55;
  const zb = (t) => Z0 + SP * t;
  return {
    scene, camera: c,
    update(t) {
      b.root.position.set(0, 0, zb(t)); b.pose({ phase: t * 9, amt: 1, headDown: 0.7 });
      tr.update(t, (tt) => V(0, 0, zb(tt) - 1.0), 1.1);
      const wv = Math.sin(t * 6) * (1 - smooth(range(t, TP - 0.4, TP)));
      const sw = smooth(range(t, TP - 0.35, TP + 0.45));
      pose(m, t, { lSh: [-0.2 * sw + 0.25 * wv, 0, 1.2 - 0.3 * sw], lEl: [-0.2, 0, 0], spine: [0, -0.5 * sw, 0], chest: [0, -0.3 * sw + 0.15 * wv, 0] });
      m.root.rotation.y = Math.PI - 0.9 * sw;
      const hp = handPos(m, 'l'); cp.position.copy(hp); cp.rotation.set(0, 2 * Math.PI - 0.9 * sw - 0.4 * sw + 0.35 * wv, 0);
      cp.userData.cloth.wave(t, 0.1 + 0.1 * sw, 5, 8, 0.6 * wv - 1.2 * Math.sin(Math.PI * sw));
      clm.color.set(BLUE).lerp(new THREE.Color(RED), smooth(range(t, 2.2, 2.7)));
      sts.forEach((s, i) => { const y = 0.6 + i * 0.25; s.set(V(-0.1, y, zb(t) - 0.4), V(-0.1, y, zb(t) - 1.6 - i * 0.3), 0.006, t < TP + 0.5 ? 0.5 : 0); });
      const s = shake(t, 1 + 3 * Math.exp(-Math.abs(t - TP) * 3), 10);
      const k = easeInOut(range(t, 0, 4.8));
      place(c, [lerp(-2.4, -3.2, k) + s[0], lerp(0.7, 1.0, k) + s[1], lerp(4.6, 5.4, k)], [0.3, 1.0, lerp(0, 0.6, k)]);
      return { dof: { focus: 3.8, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.35 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 2.88, build: shot1 },
  { start: 2.88, end: 6.32, build: shot2 },
  { start: 6.32, end: 8.96, build: shot3 },
  { start: 8.96, end: 11.76, build: shot4 },
  { start: 11.76, end: 15.04, build: shot5 },
  { start: 15.04, end: 18.88, build: shot6 },
  { start: 18.88, end: 20.88, build: shot7 },
  { start: 20.88, end: 25.44, build: shot8 },
  { start: 25.44, end: 28.8, build: shot9 },
  { start: 28.8, end: DURATION + 1, build: shot10 },
];
