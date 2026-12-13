import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak } from './props.js';
import { volcanoStage, paintDummy, scorch, smoke, pool, balance, waterCube, lavaCube, oven, thermometer, dripRig, lavaMaterial, molten, LR } from './lava.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 29.2;
export const CAPTIONS = [
  [0.00, 'If you fell'], [0.64, 'into a lake'], [1.28, 'of *lava*'], [2.16, 'would you *sink*'], [2.88, 'like in the *movies*?'],
  [4.16, 'Most people think'], [4.96, 'you\'d slip'], [5.6, 'right *under*'], [6.40, 'like falling'], [7.12, 'into *water*'],
  [7.84, 'But lava is'], [8.72, 'about'], [8.96, '*3 times denser*'], [10.08, 'than your body'],
  [10.88, 'And it\'s *thick*'], [11.68, 'Up to a'], [12.16, '*million times*'], [12.88, 'thicker than water'],
  [14.00, 'So you *wouldn\'t*'], [14.56, '*sink*'], [15.12, 'You\'d land'], [15.68, '*on top*'], [16.16, 'and *float*'],
  [16.96, 'The *problem*?'], [17.84, 'It\'s over'], [18.40, '*1,100 °C*'],
  [20.24, 'That\'s about'], [20.80, '*4 times hotter*'], [21.92, 'than your *oven*'], [22.64, 'on full blast'],
  [23.68, 'So the movies'], [24.56, 'are *wrong*'], [25.04, 'about the sinking'], [26.16, 'But you still'], [26.80, '*never* want'], [27.28, 'to find out', 28.6],
];
export const FADES = [[7.68, 7.8, 7.86, 7.98]];
const fmt = n => n.toLocaleString('en-US');
const counter = (to, dur, pre = '', post = '') => (lt) => `${pre}${fmt(Math.round(to * easeOut(Math.min(1, lt / dur))))}${post}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [0.3, 2.0, 'TEST DUMMY', 50, 13, 'white'],
  [2.56, 4.1, 'SINK?', 70, 26, 'red big'],
  [5.84, 7.8, 'LIKE WATER?', 50, 13, 'white'],
  [8.2, 10.85, 'LAVA', 24, 30, 'red'], [8.2, 10.85, 'WATER', 76, 30, ''],
  [8.96, 10.85, (lt) => `${Math.min(3, 1 + Math.floor(lt / 0.32))}x DENSER`, 50, 12, 'big'],
  [11.2, 13.95, counter(1000000, 1.3, '', 'x'), 50, 11, 'big red'],
  [11.4, 13.95, 'THICKER', 50, 19, 'white'],
  [15.6, 16.9, 'ON TOP', 28, 24, 'white'],
  [16.3, 17.2, 'FLOATS!', 60, 15, 'big green'],
  [17.0, 18.3, 'THE PROBLEM', 50, 14, 'white'],
  [18.4, 20.2, counter(1100, 1.0, '', '+ °C'), 50, 14, 'big red'],
  [20.7, 23.65, counter(275, 0.9, 'OVEN ', ' °C'), 30, 16, 'white'],
  [21.3, 23.65, counter(1150, 1.3, 'LAVA ', ' °C'), 70, 24, 'red'],
  [22.9, 23.65, '4x HOTTER', 50, 34, 'big'],
  [25.0, 26.1, 'NO SINKING', 50, 14, 'green'],
  [26.6, 29.2, 'STAY AWAY!', 50, 15, 'big red'],
];

const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
const idle = (t) => Math.sin(t * 1.6) * 0.012;
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
// flailing fall pose
function flail(h, t, k = 1) {
  const a = Math.sin(t * 9) * 0.5 * k, b = Math.sin(t * 7 + 1) * 0.5 * k;
  h.setPose({ ...STAND, lSh: [-2.5 + a, 0, 0.5], rSh: [-2.5 - a, 0, -0.5], lEl: [-0.5, 0, 0], rEl: [-0.5, 0, 0],
    lHip: [-0.5 + b, 0, 0.25], rHip: [0.2 - b, 0, -0.25], lKn: [0.7, 0, 0], rKn: [0.4, 0, 0], neck: [0.25, 0, 0] });
  h.setMouth(0.85);
}
// spread-eagle lying pose (on the back)
function starfish(h, t, wob = 0) {
  h.setPose({ ...STAND, lSh: [0, 0, 1.2 + wob], rSh: [0, 0, -1.2 - wob], lEl: [-0.2, 0, 0], rEl: [-0.2, 0, 0], lHip: [0, 0, 0.35], rHip: [0, 0, -0.35], lKn: [0.15, 0, 0], rKn: [0.15, 0, 0], neck: [-0.15, 0, 0] });
}
function dummy() { const h = paintDummy(makeHuman('casual')); return h; }
// a dummy lying on its back, centred on its pelvis, inside a group
function lyingDummy() {
  const h = dummy(); const g = new THREE.Group();
  h.root.rotation.x = -Math.PI / 2; h.root.position.set(0, 0, 0.9); g.add(h.root); return { h, g };
}
function ringWave(color = 0xffc060) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 80), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false }));
  m.rotation.x = Math.PI / 2; return m;
}
const RIM = V(0, 4.0, 9.4);

// ============ 1: on the crater rim, the dummy slips ============
function shot1({ makeStage }) {
  const scene = volcanoStage(makeStage, { shadowSize: 8 });
  const h = dummy(); const piv = new THREE.Group(); piv.position.copy(RIM); piv.rotation.y = Math.PI; piv.add(h.root); scene.add(piv);
  const rocks = []; const rm = new THREE.MeshStandardMaterial({ color: 0x4a3c36, roughness: 0.9, flatShading: true });
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.DodecahedronGeometry(0.06 + i * 0.015, 0), rm); r.castShadow = true; scene.add(r); rocks.push(r); }
  const c = cam(40); const TS = 1.3, TF = 2.3;
  return {
    scene, camera: c,
    update(t) {
      scene.userData.volUpdate(t);
      const tip = smooth(range(t, TS, TF)) * 0.5 + easeIn(range(t, TF, 4.2)) * 1.4;
      if (t < TS) { pose(h, t, { neck: [0.45, 0, 0], head: [0.2, 0, 0], spine: [0.15, 0, 0] }); h.setMouth(0.1); }
      else if (t < TF) { const k = range(t, TS, TS + 0.3); const w = Math.sin((t - TS) * 14);
        h.setPose({ ...STAND, lSh: [-1.2 - w * 0.9 * k, 0, 0.9], rSh: [-1.2 + w * 0.9 * k, 0, -0.9], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], neck: [0.3, 0, 0], lHip: [-0.3 * k, 0, 0.07], lKn: [0.4 * k, 0, 0] }); h.setMouth(0.7 * k); }
      else flail(h, t);
      // fall: forward + down into the crater
      const ft = Math.max(0, t - TF);
      piv.position.set(RIM.x, RIM.y - 2.0 * ft * ft, RIM.z - 2.6 * ft);
      h.root.rotation.x = tip;
      rocks.forEach((r, i) => { const rt = Math.max(0, t - TS - i * 0.06); r.position.set(RIM.x - 0.15 + i * 0.06, RIM.y + 0.03 - 4.9 * rt * rt * 0.5, RIM.z - 0.25 - rt * 1.2); r.rotation.set(rt * 5, rt * 3, i); r.visible = t > TS; });
      const k = easeInOut(range(t, 0, 4.16));
      const s = shake(t, t > TS ? 3 : 0.6, 2);
      const look = V(0, lerp(3.9, 1.6, easeIn(range(t, 1.6, 4.16))), lerp(8.6, 6.4, k));
      place(c, [lerp(1.3, 0.8, k) + s[0], lerp(6.9, 7.2, k) + s[1], lerp(13.9, 13.0, k)], [look.x, look.y + 0.4, look.z - 0.6]);
      return { dof: { focus: c.position.distanceTo(RIM), aperture: 0.0015, maxblur: 0.008 }, bloom: 0.75, exposure: 1.0 };
    },
  };
}
// ============ 2: the myth: you'd sink like in water ============
function shot2({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-3, 7, 4] });
  const p = pool(); scene.add(p);
  const h = dummy(); const piv = new THREE.Group(); piv.add(h.root); scene.add(piv);
  const sp = sparks(120, { speed: 2.2, spread: 1.2, gravity: -7, life: 0.9, size: 0.03, seed: 4, dir: V(0, 1, 0), color: [0.85, 0.95, 1] }); scene.add(sp);
  const bub = []; const bm = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1 });
  for (let i = 0; i < 26; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.025 + (i % 5) * 0.01, 10, 8), bm); scene.add(b); bub.push(b); }
  const c = cam(38); const TH = 0.85;
  return {
    scene, camera: c,
    update(t) {
      const it = t - TH;
      let y;
      if (it < 0) y = 0.2 + 3.2 * (-it / TH) ** 2; else y = 0.2 - 1.7 * easeOut(range(it, 0, 2.6)) - it * 0.05;
      piv.position.set(0, y - 0.95, 0); piv.rotation.set(0, 0.4 + t * 0.15, it > 0 ? Math.sin(it * 1.5) * 0.15 : 0);
      flail(h, t, it > 0 ? 0.4 : 1);
      sp.position.set(0, -0.25, 0); sp.update(it);
      p.wave(t, 0, 0, it > 0 ? 0.08 * Math.exp(-it * 1.2) : 0);
      bub.forEach((b, i) => { const ph = (i * 0.37) % 1; const k = ((Math.max(0, it) * 0.9 + ph) % 1); const by = y - 0.6 + k * 1.6; b.visible = it > 0.1 && by < -0.27; b.position.set(Math.sin(i * 2.1) * 0.35, by, Math.cos(i * 1.7) * 0.35); });
      const k = easeInOut(range(t, 0, 3.7)); const s = shake(t, it > 0 ? 3 * Math.exp(-it * 2) + 0.5 : 0.5, 3);
      place(c, [lerp(2.9, 2.3, k) + s[0], lerp(1.6, 0.7, k) + s[1], lerp(4.6, 3.9, k)], [0, lerp(-0.2, -0.95, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(0, -0.6, 0)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.5 };
    },
  };
}
// ============ 3: balance: one lava cube = three water cubes ============
function shot3({ makeStage }) {
  const scene = makeStage({ shadowSize: 2, sunDir: [-2, 6, 4], sun: 2.4 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x1e2a44); u.mid.value.set(0x3a4d72); u.horizon.value.set(0x8aa2c8);
  const bal = balance(0.62); scene.add(bal);
  const lc = lavaCube(0.3); scene.add(lc);
  const wc = [waterCube(0.22), waterCube(0.22), waterCube(0.22)]; wc.forEach(w => scene.add(w));
  const glow = glowSprite(0xff7a2a, 0.9); scene.add(glow);
  const pl = new THREE.PointLight(0xff7030, 3, 3, 1.5); scene.add(pl);
  const LAND = [1.16, 1.48, 1.78]; const OFF = [V(-0.11, 0.11, 0.02), V(0.11, 0.11, -0.02), V(0, 0.33, 0)];
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      const landed = LAND.filter(x => t >= x);
      let tilt = 0.32 - 0.107 * landed.length;
      const last = landed[landed.length - 1];
      if (last !== undefined) tilt += Math.sin((t - last) * 18) * 0.05 * Math.exp(-(t - last) * 5);
      bal.setTilt(tilt);
      const L = bal.panWorld(0), Rp = bal.panWorld(1);
      lc.position.copy(L).add(V(0, 0.15, 0)); lc.rotation.set(0, 0.3, 0);
      glow.position.copy(lc.position); glow.scale.setScalar(0.9); pl.position.copy(lc.position).add(V(0, 0.4, 0.3));
      lc.material.userData.flow(t, 0.02, 0.05);
      wc.forEach((w, i) => { const lt = t - LAND[i]; const tgt = Rp.clone().add(OFF[i]); if (lt < 0) { w.visible = lt > -0.45; w.position.copy(tgt).add(V(0, -lt * 4.5 * (-lt + 0.3), 0)); w.rotation.set(-lt * 4, -lt * 3, 0); } else { w.visible = true; w.position.copy(tgt); w.rotation.set(0, 0.2 * i, 0); } });
      const k = easeInOut(range(t, 0, 3.04)); const a = lerp(-0.45, 0.25, k);
      place(c, [Math.sin(a) * 5.4, lerp(1.7, 1.45, k), Math.cos(a) * 5.4], [0, 1.15, 0]);
      return { dof: { focus: 5.4, aperture: 0.002, maxblur: 0.008 }, bloom: 0.7 };
    },
  };
}
// ============ 4: thick: a slow lava drip vs fast water drops ============
function shot4({ makeStage }) {
  const scene = volcanoStage(makeStage, { shadowSize: 4 });
  const P = V(0.3, 0, 2.4);
  const rig = dripRig(); scene.add(rig);
  const drops = []; const dm = new THREE.MeshPhysicalMaterial({ color: 0x4fc0ff, roughness: 0.05, clearcoat: 1, emissive: 0x0a3050, transparent: true, opacity: 0.9 });
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), dm); d.scale.y = 1.4; scene.add(d); drops.push(d); }
  const st = smoke(10, 5, 0xdcdcdc); scene.add(st);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      scene.userData.volUpdate(t);
      const lift = 0.1 + easeOut(range(t, 0, 2.6)) * 1.5;
      rig.position.set(P.x, lift, P.z); rig.rotation.z = 0.05 * Math.sin(t * 1.3);
      rig.setStretch(lift * 0.92 - 0.02 + 0.03 * Math.sin(t * 2));
      drops.forEach((d, i) => { const k = ((t * 1.6 + i / drops.length) % 1); d.position.set(P.x - 0.75, 2.3 - k * k * 2.3, P.z + 0.1); });
      st.position.set(P.x - 0.75, 0, P.z + 0.1); st.update(t, 0.8, 1.2);
      const k = easeInOut(range(t, 0, 3.12)); const s = shake(t, 0.6, 4);
      place(c, [P.x + lerp(1.1, 0.7, k) + s[0], lerp(1.2, 1.0, k) + s[1], P.z + lerp(3.4, 2.7, k)], [P.x - 0.3, lerp(0.95, 0.85, k), P.z]);
      return { dof: { focus: c.position.distanceTo(P), aperture: 0.002, maxblur: 0.008 }, bloom: 0.9 };
    },
  };
}
// ============ 5: lands on top and floats ============
const FL = V(0, 0, 3.0);
function shot5({ makeStage }) {
  const scene = volcanoStage(makeStage, { shadowSize: 4 });
  const { h, g } = lyingDummy(); scene.add(g);
  const ring = ringWave(); scene.add(ring); const ring2 = ringWave(0xff8a30); scene.add(ring2);
  const sp = sparks(160, { speed: 2.6, spread: 1.3, gravity: -6, life: 1.0, size: 0.05, seed: 5, dir: V(0, 1, 0), color: [1, 0.6, 0.2] }); scene.add(sp);
  const c = cam(38); const TL = 0.9;
  return {
    scene, camera: c,
    update(t) {
      scene.userData.volUpdate(t);
      const it = t - TL;
      let y;
      if (it < 0) { y = 0.1 + 5.5 * (it / TL) ** 2; g.rotation.set(0.35 * it, 0.3, 0.2 * it); flail(h, t, 0.8); }
      else { y = 0.07 + 0.09 * Math.exp(-it * 3) * Math.cos(it * 11); g.rotation.set(0.04 * Math.sin(it * 2), 0.3 + it * 0.05, 0.03 * Math.sin(it * 2.6)); starfish(h, t, 0.1 * Math.exp(-it * 2) * Math.sin(it * 10)); h.setMouth(0.6); }
      g.position.set(FL.x, y, FL.z);
      sp.position.copy(FL); sp.update(it);
      [ring, ring2].forEach((r, i) => { const rt = it - i * 0.18; r.position.set(FL.x, 0.03, FL.z); const sc = rt > 0 ? 0.2 + easeOut(range(rt, 0, 1.6)) * 2.6 : 0.01; r.scale.setScalar(sc); r.material.opacity = rt > 0 ? 0.9 * (1 - range(rt, 0, 1.6)) : 0; });
      const k = easeInOut(range(t, 0, 2.96)); const s = shake(t, it > 0 ? 5 * Math.exp(-it * 3) + 0.4 : 0.4, 5);
      const ly = it < 0 ? lerp(0.6, y, 0.6) : 0.15;
      place(c, [FL.x + lerp(1.6, 1.2, k) + s[0], lerp(2.6, 1.7, k) + s[1], FL.z + lerp(3.6, 2.9, k)], [FL.x, ly, FL.z - 0.2]);
      return { dof: { focus: c.position.distanceTo(FL), aperture: 0.002, maxblur: 0.008 }, bloom: 0.85 };
    },
  };
}
// ============ 6: the problem: over 1,100 °C ============
function shot6({ makeStage }) {
  const scene = volcanoStage(makeStage, { shadowSize: 4 });
  const { h, g } = lyingDummy(); scene.add(g); g.position.set(FL.x, 0.07, FL.z);
  const sm = smoke(22, 8, 0x5a5050); scene.add(sm);
  const hot = glowSprite(0xff5a1a, 3.5); scene.add(hot);
  const c = cam(36);
  return {
    scene, camera: c,
    update(t) {
      scene.userData.volUpdate(t);
      g.rotation.set(0.03 * Math.sin(t * 1.4), 0.35 + t * 0.03, 0.03 * Math.sin(t * 1.9)); g.position.y = 0.07 + 0.015 * Math.sin(t * 1.7);
      starfish(h, t, 0); h.setMouth(0.4 + 0.3 * smooth(range(t, 1.4, 2.0)));
      scorch(h, smooth(range(t, 0.6, 3.2)));
      sm.position.copy(FL); sm.update(t, smooth(range(t, 0, 0.8)) * 1.2, 3.5);
      hot.position.set(FL.x, 0.2, FL.z); hot.scale.setScalar(3.2); hot.material.opacity = 0.35 + 0.15 * Math.sin(t * 5);
      const a = lerp(0.9, -0.2, easeInOut(range(t, 0, 3.28)));
      const s = shake(t, 0.8, 6);
      place(c, [FL.x + Math.sin(a) * 2.6 + s[0], lerp(1.1, 1.6, range(t, 0, 3.3)) + s[1], FL.z + Math.cos(a) * 2.6], [FL.x, 0.25, FL.z]);
      return { dof: { focus: 2.7, aperture: 0.002, maxblur: 0.008 }, bloom: 0.9 };
    },
  };
}
// ============ 7: four times hotter than your oven ============
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 2.5, sunDir: [-2, 6, 4], sun: 2.2 });
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x24203f); u.mid.value.set(0x6a3a4a); u.horizon.value.set(0xd08060);
  const ov = oven(); ov.position.set(-0.45, 0, -0.35); ov.rotation.y = 0.2; scene.add(ov);
  const rock = new THREE.MeshStandardMaterial({ color: 0x3b3230, roughness: 0.95, flatShading: true });
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.5, 12), rock); tub.position.set(0.5, 0.25, 0.35); tub.castShadow = tub.receiveShadow = true; scene.add(tub);
  const lm = lavaMaterial(0.8, 2.8); const top = new THREE.Mesh(new THREE.CircleGeometry(0.44, 40), lm); top.rotation.x = -Math.PI / 2; top.position.set(0.5, 0.505, 0.35); scene.add(top);
  const pl = new THREE.PointLight(0xff6a20, 6, 4, 1.5); pl.position.set(0.5, 0.9, 0.65); scene.add(pl);
  const t1 = thermometer(1.5, 0xff8a2a); t1.position.set(-0.45, 0.95, -0.5); scene.add(t1);
  const t2 = thermometer(1.5, 0xff2a2a); t2.position.set(0.5, 0.5, 0.15); scene.add(t2);
  const sm = smoke(10, 2, 0x7a6a66); sm.position.set(0.5, 0.5, 0.35); scene.add(sm);
  const sp = sparks(60, { speed: 0.8, spread: 0.6, gravity: 1.2, life: 1.4, size: 0.02, seed: 2, dir: V(0, 1, 0), color: [1, 0.6, 0.2] }); scene.add(sp);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      lm.userData.flow(t, 0.01, 0.03);
      const open = smooth(range(t, 0.2, 0.7));
      ov.userData.door.rotation.x = open * 0.5; ov.userData.glow.material.opacity = 0.85 * open;
      t1.setLevel(275 / 1300 * easeOut(range(t, 0.46, 1.36)));
      t2.setLevel(1150 / 1300 * easeOut(range(t, 1.06, 2.36)));
      sm.update(t, 0.8, 1.6); sp.position.set(0.5, 0.52, 0.35); sp.update(t % 1.4);
      const k = easeInOut(range(t, 0, 3.44)); const s = shake(t, t > 2.66 ? 2 : 0.5, 7);
      place(c, [lerp(-0.9, 0.7, k) + s[0], lerp(1.35, 1.2, k) + s[1], lerp(5.0, 4.6, k)], [0.02, lerp(0.95, 1.05, k), 0]);
      return { dof: { focus: 4.8, aperture: 0.0015, maxblur: 0.006 }, bloom: 0.8 };
    },
  };
}
// ============ 8: wide crater pull-back, lava fountain ============
function shot8({ makeStage }) {
  const scene = volcanoStage(makeStage, { shadowSize: 8 });
  const { h, g } = lyingDummy(); scene.add(g); g.position.set(FL.x, 0.07, FL.z);
  scorch(h, 0.6);
  const sm = smoke(18, 9, 0x5a5050); sm.position.copy(FL); scene.add(sm);
  const blobs = []; const mm = molten(); const FP = V(-2.4, 0, -1.8);
  for (let i = 0; i < 30; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 4) * 0.05, 14, 10), mm); scene.add(b); blobs.push([b, (i * 0.618) % 1, (i * 2.4) % (Math.PI * 2), 3 + (i % 5) * 0.8]); }
  const fg = glowSprite(0xff7a2a, 5); fg.position.copy(FP).add(V(0, 1.5, 0)); scene.add(fg);
  const c = cam(40);
  return {
    scene, camera: c,
    update(t) {
      scene.userData.volUpdate(t + 20);
      starfish(h, t, 0); h.setMouth(0.4);
      g.rotation.set(0.03 * Math.sin(t * 1.4), 0.35 + t * 0.02, 0); g.position.y = 0.07 + 0.015 * Math.sin(t * 1.7);
      sm.update(t + 3, 1, 4);
      const on = smooth(range(t, 0.6, 1.4));
      blobs.forEach(([b, ph, ang, v]) => { const k = ((t * 0.55 + ph) % 1) * 1.6; const vx = Math.cos(ang) * 0.9, vz = Math.sin(ang) * 0.9; b.position.set(FP.x + vx * k, FP.y + v * on * k - 4.9 * k * k * 0.5 * 1.2, FP.z + vz * k); b.visible = b.position.y > -0.05 && on > 0.05; });
      fg.material.opacity = 0.6 * on; fg.scale.setScalar(4 + Math.sin(t * 6) * 0.4);
      const k = easeInOut(range(t, 0, 5.5)); const s = shake(t, 1 + on * 1.5, 8);
      place(c, [FL.x + lerp(1.0, 3.6, k) + s[0], lerp(1.0, 5.6, k) + s[1], FL.z + lerp(2.0, 7.0, k)], [lerp(FL.x, -0.8, k), lerp(0.2, 0.6, k), lerp(FL.z, 0.8, k)]);
      return { dof: { focus: c.position.distanceTo(FL), aperture: 0.0012, maxblur: 0.006 }, bloom: 0.9 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 4.16, build: shot1 },
  { start: 4.16, end: 7.84, build: shot2 },
  { start: 7.84, end: 10.88, build: shot3 },
  { start: 10.88, end: 14.0, build: shot4 },
  { start: 14.0, end: 16.96, build: shot5 },
  { start: 16.96, end: 20.24, build: shot6 },
  { start: 20.24, end: 23.68, build: shot7 },
  { start: 23.68, end: DURATION + 1, build: shot8 },
];
