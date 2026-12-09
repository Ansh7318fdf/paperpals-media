import * as THREE from 'three';
import { makeHuman } from './human.js';
import { glowSprite, sparks, streak } from './props.js';
import { spaceStage, earthCut, tunnel, holeGround, crustBlock, drillBit } from './earth.js';
import { kf, lerp, smooth, easeOut, easeIn, easeInOut, range, clamp, V, cam, place, shake } from './anim.js';

export const DURATION = 30.03;
export const CAPTIONS = [
  [0.0, 'If you dug'], [0.56, 'a *hole*'], [0.96, 'straight through'], [1.44, 'the *Earth*'], [1.92, 'and *jumped in*'],
  [3.04, 'where would you'], [3.52, '*end up*?'],
  [4.32, 'Most people think'], [5.2, 'you\'d fall *forever*'], [6.4, 'or get *stuck*'], [7.2, 'in the middle'],
  [7.92, 'But *gravity*'], [8.48, 'pulls you'], [8.88, 'toward the *center*'], [9.84, 'the whole way down'],
  [10.96, 'You\'d hit about'], [11.6, '*8 km*'], [12.4, '*per second*'], [13.44, 'faster than'], [14.08, 'the *space station*'],
  [15.12, 'After the *center*'], [16.24, 'gravity starts'], [17.04, '*slowing* you down'],
  [18.03, '*38 minutes* later'], [19.68, 'you\'d reach'], [20.24, 'the *other side*'], [20.96, 'of the planet'],
  [21.76, 'The *catch*?'], [22.64, 'The deepest hole'], [23.52, 'we\'ve ever dug'], [24.4, 'is just'], [24.88, '*12 km* deep'],
  [26.4, 'Down there'], [26.96, 'the rock got'], [27.68, 'so *hot*'], [28.24, 'it acted like'], [28.64, '*plastic*', 29.9],
];
export const FADES = [[7.72, 7.86, 7.92, 8.06]];
const counter = (to, dur, unit, pre = '', dec = 0) => (lt) => `${pre}${(to * easeOut(Math.min(1, lt / dur))).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec })}${unit}`;
// [t0, t1, html | fn(localT), x%, y%, class]
export const CALLOUTS = [
  [3.1, 4.25, 'WHERE TO?', 50, 15, 'big'],
  [5.45, 7.9, 'FALL FOREVER?', 50, 12, 'red'],
  [6.85, 7.9, 'STUCK?', 50, 21, 'red big'],
  [8.1, 10.95, 'GRAVITY ↓', 50, 13, 'big'],
  [11.6, 15.05, counter(8, 1.0, ' KM/S'), 50, 12, 'big red'],
  [12.5, 15.05, counter(28800, 1.0, ' KM/H', '≈'), 50, 21, 'white'],
  [13.6, 15.05, 'FASTER THAN THE ISS', 50, 29, ''],
  [15.4, 17.95, 'CENTER', 50, 13, 'white'],
  [16.9, 17.95, 'SLOWING ↓', 50, 21, 'green'],
  [18.1, 21.7, counter(38, 1.2, ' MIN'), 50, 13, 'big'],
  [20.4, 21.7, 'OTHER SIDE!', 50, 22, 'green'],
  [22.5, 26.35, 'KOLA BOREHOLE', 50, 11, 'white'],
  [24.85, 26.35, counter(12.3, 0.9, ' KM', '', 1), 50, 19, 'big red'],
  [25.4, 26.35, '0.1% OF THE WAY', 50, 27, ''],
  [27.7, 30.03, counter(180, 1.2, '°C'), 50, 12, 'big red'],
  [28.7, 30.03, 'LIKE PLASTIC', 50, 21, 'white'],
];

const idle = (t, k = 1) => Math.sin(t * 1.6) * 0.012 * k;
const STAND = { lSh: [0.05, 0, 0.16], rSh: [0.05, 0, -0.16], lEl: [-0.25, 0, 0], rEl: [-0.25, 0, 0], lHip: [0, 0, 0.07], rHip: [0, 0, -0.07], lAn: [0, 0, -0.07], rAn: [0, 0, 0.07] };
function pose(h, t, extra = {}) { const p = { ...STAND, ...extra }; p.chest = [idle(t) + (extra.chest?.[0] || 0), extra.chest?.[1] || 0, extra.chest?.[2] || 0]; h.setPose(p); }
// falling, arms flailing up
function flail(h, t, k = 1) {
  const w = Math.sin(t * 9) * 0.25 * k, w2 = Math.cos(t * 8) * 0.25 * k;
  h.setPose({ lSh: [-2.7 + w, 0, 0.45], rSh: [-2.7 + w2, 0, -0.45], lEl: [-0.4, 0, 0], rEl: [-0.4, 0, 0], lHip: [-0.35 + w2, 0, 0.18], rHip: [0.15 + w, 0, -0.18], lKn: [0.7, 0, 0], rKn: [0.4, 0, 0], neck: [-0.2, 0, 0], chest: [0.05, 0, 0] });
  h.setMouth(0.85);
}
const dot = () => { const g = new THREE.Group(); const s = glowSprite(0xffe066, 0.8); g.add(s); const core = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })); g.add(core); g.userData.s = s; return g; };

// ============ 1: standing at the hole, jumps in ============
function shot1({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sun: 2.6, sunDir: [-3, 7, 4] });
  scene.children.filter(c => c.isMesh && c.material.isShadowMaterial).forEach(c => c.visible = false);
  scene.add(holeGround('grass', 1.1));
  const man = makeHuman('casual'); scene.add(man.root);
  const c = cam(40); const TJ = 2.15;
  const dust = sparks(40, { speed: 0.8, spread: 1.5, gravity: -1, life: 0.8, size: 0.05, seed: 3, dir: V(0, 1, 0), color: [0.8, 0.7, 0.5] }); scene.add(dust);
  return {
    scene, camera: c,
    update(t) {
      const jt = t - TJ;
      if (jt < 0) {
        const crouch = smooth(range(t, 1.5, TJ));
        man.root.position.set(0, 0, 1.35); man.root.rotation.set(0, Math.PI, 0);
        pose(man, t, { neck: [0.45, 0, 0], head: [0.2, 0, 0], spine: [0.25 * crouch, 0, 0], lHip: [-0.4 * crouch, 0, 0.07], rHip: [-0.4 * crouch, 0, -0.07], lKn: [0.8 * crouch, 0, 0], rKn: [0.8 * crouch, 0, 0], lSh: [0.6 * crouch, 0, 0.2], rSh: [0.6 * crouch, 0, -0.2], drop: -0.12 * crouch });
        man.setMouth(0.1);
      } else {
        const z = 1.35 - Math.min(1.35, jt * 2.4), y = 0.5 * Math.sin(Math.min(1, jt / 0.45) * Math.PI) * 0.6 - (jt > 0.3 ? 4.9 * (jt - 0.3) ** 2 * 1.4 : 0);
        man.root.position.set(0, y, z); man.root.rotation.set(-Math.min(0.3, jt * 0.6), Math.PI, 0);
        flail(man, t, 1);
      }
      dust.position.set(0, 0.05, 1.35); dust.update(jt);
      const k = easeInOut(range(t, 0, 4.25)); const s = shake(t, jt > 0 ? 1.5 : 0.5, 1);
      place(c, [lerp(2.8, 1.6, k) + s[0], lerp(2.6, 4.6, k) + s[1], lerp(4.6, 2.8, k)], [0, lerp(1.0, -0.6, k), lerp(1.1, 0.3, k)]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.8, 1.2)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.4 };
    },
  };
}
// Earth cutaway, dot in the tunnel
function earthShot(makeStage) {
  const scene = spaceStage(makeStage);
  const E = earthCut(3); scene.add(E);
  const d = dot(); scene.add(d);
  const tr = streak(0xffd84a); scene.add(tr);
  const c = cam(38);
  return { scene, E, d, tr, c };
}
// ============ 2: fall forever? stuck in the middle? ============
function shot2({ makeStage }) {
  const { scene, E, d, tr, c } = earthShot(makeStage);
  const q1 = glowSprite(0xff3b3b, 0.9); scene.add(q1);
  return {
    scene, camera: c,
    update(t) {
      const y = 3 * Math.cos(Math.min(Math.PI / 2, t * 0.55));
      d.position.set(0, y, 0); d.userData.s.scale.setScalar(0.5 + 0.1 * Math.sin(t * 12));
      tr.set(V(0, y, 0), V(0, Math.min(3, y + 0.8), 0), 0.02, 0.6);
      const sk = smooth(range(t, 2.6, 3.0)); q1.position.set(0, 0, 0); q1.scale.setScalar(1.4 * sk * (1 + 0.1 * Math.sin(t * 14))); q1.material.opacity = sk * 0.8;
      const k = easeInOut(range(t, 0, 3.65)); const a = -Math.PI * 0.75 - k * 0.3;
      place(c, [Math.cos(a) * lerp(13, 10.5, k), lerp(4, 2.5, k), Math.sin(a) * lerp(13, 10.5, k)], [0, 0.3, 0]);
      return { dof: { focus: 11, aperture: 0, maxblur: 0 }, bloom: 0.8 };
    },
  };
}
// tunnel shots (human falls feet-first; walls stream up)
function tunnelShot(makeStage, speed0, speed1, dur) {
  const scene = makeStage({ shadowSize: 2, sun: 0.4 });
  const tn = tunnel(1.5, 40); scene.add(tn);
  const man = makeHuman('casual'); scene.add(man.root);
  const lines = []; for (let i = 0; i < 18; i++) { const s = streak(0xffe0b0); scene.add(s); lines.push(s); }
  const c = cam(44);
  const off = (t) => speed0 * t + 0.5 * (speed1 - speed0) / dur * t * t;
  return { scene, tn, man, lines, c, off };
}
// ============ 3: gravity pulls you down the tunnel ============
function shot3({ makeStage }) {
  const { scene, tn, man, lines, c, off } = tunnelShot(makeStage, 6, 14, 3.05);
  const arrows = []; for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.4, 16), new THREE.MeshBasicMaterial({ color: 0xffd83a, toneMapped: false, transparent: true })); a.rotation.x = Math.PI; a.scale.setScalar(0.5); scene.add(a); arrows.push(a); }
  return {
    scene, camera: c,
    update(t) {
      const o = off(t); tn.scroll(o, 0.15 * t / 3);
      man.root.position.set(0, -2.0, 0); man.root.rotation.set(0, 0.6 + t * 0.3, 0); flail(man, t, 1);
      lines.forEach((s, i) => { const a = i * 2.4, r = 1.3; const y = 8 - ((o * 1.3 + i * 0.9) % 16); s.set(V(Math.cos(a) * r, y, Math.sin(a) * r), V(Math.cos(a) * r, y + 1.5, Math.sin(a) * r), 0.008, 0.5); });
      arrows.forEach((a, i) => { const ph = ((t * 1.4 + i / 3) % 1); a.position.set(-0.9, -0.8 - ph * 2.4, 0.2); a.material.opacity = Math.sin(ph * Math.PI) * smooth(range(t, 0.2, 0.6)); });
      tn.userData.light.position.set(0.5, 0.5, 0.8);
      const k = easeInOut(range(t, 0, 3.05)); const s = shake(t, 2, 2);
      place(c, [lerp(0.95, 0.75, k) + s[0], lerp(0.9, 0.5, k) + s[1], lerp(0.95, 0.8, k)], [0, lerp(-1.1, -1.3, k), 0]);
      return { dof: { focus: 1.7, aperture: 0.003, maxblur: 0.01 }, bloom: 0.6 };
    },
  };
}
// ============ 4: 8 km per second ============
function shot4({ makeStage }) {
  const { scene, tn, man, lines, c, off } = tunnelShot(makeStage, 14, 40, 4.1);
  const glow = glowSprite(0xff8a30, 6); glow.position.set(0, -14, 0); scene.add(glow);
  return {
    scene, camera: c,
    update(t) {
      const o = off(t); tn.scroll(o, 0.4 + 0.6 * smooth(range(t, 0, 3)));
      man.root.position.set(0, -1.0, 0); man.root.rotation.set(0.1, -0.4 - t * 0.5, 0); flail(man, t * 1.6, 1.2);
      lines.forEach((s, i) => { const a = i * 2.4, r = 0.9 + (i % 3) * 0.2; const y = 8 - ((o * 1.4 + i * 0.9) % 16); s.set(V(Math.cos(a) * r, y, Math.sin(a) * r), V(Math.cos(a) * r, y + 3, Math.sin(a) * r), 0.01, 0.75); });
      glow.material.opacity = 0.4 + 0.4 * smooth(range(t, 0, 3));
      tn.userData.light.position.set(-0.5, 0.4, 0.8);
      const k = easeInOut(range(t, 0, 4.1)); const s = shake(t, 4 + t * 2, 3);
      place(c, [lerp(-0.4, 0.2, k) + s[0], lerp(-3.4, -2.9, k) + s[1], lerp(0.9, 0.7, k)], [0, -0.8, 0]);
      return { dof: { focus: 2.3, aperture: 0.003, maxblur: 0.01 }, bloom: 1.0, exposure: 1.05 };
    },
  };
}
// ============ 5: through the center, then slowing ============
function shot5({ makeStage }) {
  const { scene, E, d, tr, c } = earthShot(makeStage);
  const ring = glowSprite(0xffffff, 1); scene.add(ring);
  return {
    scene, camera: c,
    update(t) {
      const ph = (t - 0.4) * 0.6; const y = -3 * Math.sin(ph); const vy = -Math.cos(ph);
      d.position.set(0, y, 0); d.userData.s.scale.setScalar(0.9 + 0.15 * Math.sin(t * 12));
      tr.set(V(0, y, 0), V(0, y - vy * 1.2, 0), 0.025, 0.7);
      const ct = t - 0.4; ring.position.set(0, 0, 0); ring.scale.setScalar(ct > 0 ? 0.6 + ct * 3 : 0.01); ring.material.opacity = ct > 0 ? Math.max(0, 0.9 - ct * 0.8) : 0;
      const k = easeInOut(range(t, 0, 2.9)); const a = -Math.PI * 0.75 - 0.05 + k * 0.25;
      place(c, [Math.cos(a) * lerp(9.5, 11.5, k), lerp(0.6, -0.8, k), Math.sin(a) * lerp(9.5, 11.5, k)], [0, lerp(-0.2, -1.0, k), 0]);
      return { dof: { focus: 9, aperture: 0, maxblur: 0 }, bloom: 0.9 };
    },
  };
}
// ============ 6: reaches the other side ============
function shot6({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sun: 2.8, sunDir: [3, 7, 4] });
  scene.children.filter(c => c.isMesh && c.material.isShadowMaterial).forEach(c => c.visible = false);
  const u = scene.userData.sky.material.uniforms; u.top.value.set(0x1f6fd0); u.horizon.value.set(0xbfe3ff);
  scene.add(holeGround('sand', 1.1));
  const man = makeHuman('casual'); scene.add(man.root);
  const c = cam(40); const TP = 1.9;
  const puff = sparks(50, { speed: 1.0, spread: 1.6, gravity: -2, life: 0.9, size: 0.06, seed: 6, dir: V(0, 1, 0), color: [0.9, 0.8, 0.6] }); scene.add(puff);
  return {
    scene, camera: c,
    update(t) {
      const k = smooth(range(t, 0, TP)); const y = lerp(-3.4, -0.95, Math.sin(k * Math.PI / 2));
      man.root.rotation.set(0, 0, 0);
      const grab = smooth(range(t, TP - 0.2, TP + 0.2)), up = smooth(range(t, TP + 0.6, TP + 1.4));
      man.setPose({ lSh: [lerp(-2.7, -2.0, grab), 0, 0.3], rSh: [lerp(-2.7, -2.0, grab), 0, -0.3], lEl: [lerp(-0.3, -0.9, grab), 0, 0], rEl: [lerp(-0.3, -0.9, grab), 0, 0], neck: [lerp(-0.25, 0.1, up), 0, 0], lHip: [-0.2, 0, 0.1], rHip: [0.1, 0, -0.1], lKn: [0.4, 0, 0], rKn: [0.3, 0, 0], chest: [0.1, 0, 0] });
      man.root.position.set(0, y + 0.35 * up, 0.55);
      man.setMouth(0.2 + 0.5 * up);
      puff.position.set(0, 0.05, 0.9); puff.update(t - TP + 0.1);
      const kk = easeInOut(range(t, 0, 3.75)); const s = shake(t, 0.5, 5);
      place(c, [lerp(0.4, 0.9, kk) + s[0], lerp(1.6, 1.45, kk) + s[1], lerp(3.6, 3.0, kk)], [0, lerp(-0.3, 0.55, kk), 0.4]);
      return { dof: { focus: c.position.distanceTo(V(0, 0.5, 0.5)), aperture: 0.002, maxblur: 0.008 }, bloom: 0.45 };
    },
  };
}
// ============ 7: the deepest hole ever: Kola, 12 km ============
function shot7({ makeStage }) {
  const scene = makeStage({ shadowSize: 8, sun: 2.4, sunDir: [-4, 8, 6] });
  scene.children.filter(c => c.isMesh && c.material.isShadowMaterial).forEach(c => c.visible = false);
  const blk = crustBlock(10, 8, 4); scene.add(blk);
  const { hole, depth } = blk.userData;
  const tip = glowSprite(0xff9a30, 0.6); scene.add(tip);
  const c = cam(38);
  return {
    scene, camera: c,
    update(t) {
      const hk = easeOut(range(t, 0.6, 3.2)); hole.scale.y = Math.max(0.001, hk); hole.position.y = -depth * hk / 2;
      tip.position.set(0, -depth * hk, 2.02); tip.scale.setScalar(0.7 + 0.15 * Math.sin(t * 15)); tip.material.opacity = hk > 0.01 ? 1 : 0;
      const k = easeInOut(range(t, 0, 4.65));
      place(c, [lerp(1.6, 3.5, k), lerp(1.4, -0.5, k), lerp(5.2, 15.5, k)], [0, lerp(0.7, -3.0, k), 0]);
      return { dof: { focus: c.position.distanceTo(V(0, -1, 2)), aperture: 0.0008, maxblur: 0.006 }, bloom: 0.6 };
    },
  };
}
// ============ 8: at the bottom: the rock is so hot it flows ============
function shot8({ makeStage }) {
  const scene = makeStage({ shadowSize: 2, sun: 0.3 });
  const tn = tunnel(1.2, 40); scene.add(tn);
  const bit = drillBit(); bit.scale.setScalar(0.5); scene.add(bit);
  const sp = sparks(140, { speed: 1.6, spread: 1.6, gravity: -3, life: 0.8, size: 0.05, seed: 12, dir: V(0, 1, 0), color: [1, 0.55, 0.2] }); scene.add(sp);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.2, 48), new THREE.MeshStandardMaterial({ color: 0x5a2a14, emissive: 0xff4a10, emissiveIntensity: 0.6, roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.35; scene.add(floor);
  const glow = glowSprite(0xff6a20, 3); glow.position.set(0, -0.2, 0); scene.add(glow);
  const blobs = []; const lavaM = new THREE.MeshStandardMaterial({ color: 0x7a3a1c, emissive: 0xff5a10, emissiveIntensity: 0.9, roughness: 0.7 });
  for (let i = 0; i < 6; i++) { const a = Math.PI * 1.25 + (i - 2.5) * 0.45; const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), lavaM); scene.add(m); blobs.push([m, a, i * 1.7]); }
  const c = cam(50);
  const tube = tn.children[0];
  const pos = tube.geometry.attributes.position; const base = pos.array.slice();
  return {
    scene, camera: c,
    update(t) {
      const heat = smooth(range(t, 0, 1.5)); tn.scroll(0, 0.15 + heat * 0.25);
      blobs.forEach(([m, a, ph], i) => { const k = smooth(range(t, 1.2 + i * 0.25, 3.0 + i * 0.2)); const r = lerp(1.15, 0.5, k); m.position.set(Math.cos(a) * r, -0.25 + 0.15 * Math.sin(ph), Math.sin(a) * r); m.scale.set(lerp(0.4, 1.0, k) * (1 + 0.1 * Math.sin(t * 3 + ph)), lerp(0.6, 0.8, k), lerp(0.4, 1.0, k)); m.rotation.y = -a; });
      bit.position.set(0, -0.15 + 0.03 * Math.sin(t * 30), 0); bit.rotation.y = t * 9;
      const sq = smooth(range(t, 1.6, 3.6));
      for (let i = 0; i < pos.count; i++) {
        const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
        const a = Math.atan2(z, x); const near = Math.exp(-((y + 0.3) ** 2) / 4);
        const away = (1 - Math.cos(a - Math.PI / 4)) / 2; const b = 1 - sq * near * away * (0.3 + 0.1 * Math.sin(a * 3 + t * 2 + y));
        pos.setXYZ(i, x * b, y, z * b);
      }
      pos.needsUpdate = true; tube.geometry.computeVertexNormals();
      sp.position.set(0, -0.3, 0); sp.update((t % 1.2));
      glow.material.opacity = 0.5 + 0.3 * heat;
      tn.userData.light.position.set(0.4, 0.8, 0.5);
      const k = easeInOut(range(t, 0, 3.7)); const s = shake(t, 1.6, 7);
      place(c, [lerp(0.72, 0.62, k) + s[0], lerp(0.45, 0.2, k) + s[1], lerp(0.72, 0.62, k)], [-0.1, lerp(-0.2, -0.3, k), -0.1]);
      return { dof: { focus: 1.3, aperture: 0.003, maxblur: 0.01 }, bloom: 1.1 };
    },
  };
}

export const SHOTS = [
  { start: 0.0, end: 4.25, build: shot1 },
  { start: 4.25, end: 7.92, build: shot2 },
  { start: 7.92, end: 10.95, build: shot3 },
  { start: 10.95, end: 15.05, build: shot4 },
  { start: 15.05, end: 17.95, build: shot5 },
  { start: 17.95, end: 21.7, build: shot6 },
  { start: 21.7, end: 26.35, build: shot7 },
  { start: 26.35, end: DURATION + 1, build: shot8 },
];
