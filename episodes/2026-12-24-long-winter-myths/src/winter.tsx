// "Mars without a spacesuit" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the MARS plain (sky dome, red ground, rocks, far mesas, the hab), the 1966 LAB (vacuum chamber with a porthole,
// console, gauge, lever) and every story prop driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {LAB, CH, PORT, CONS, GAUGE, LEVER, WILD, STREAM, HOLE, TENT, FIRE, type V3} from './winter_data';

// ---- cast for this story: you = youngman in a red winter coat and NO hat, scientist/doctor = goldman (lab coat), volunteer/soldier = man, Anna = youngwoman in a blue ski jacket
LOOKS.youngman = {...LOOKS.youngman, hat: undefined, outfit: 'suit', main: '#c8432a', second: '#f4ead6', accent: '#f2b234', pants: '#384a6b'};
LOOKS.man = {...LOOKS.man, hat: 'cap', hatCol: '#56603e', mustache: false, outfit: 'overalls', main: '#76804e', second: '#5f6a3e', accent: '#d8c078', bigArms: false, wide: 1.1};
LOOKS.goldman = {...LOOKS.goldman, hat: undefined, apron: false, outfit: 'suit', main: '#ece9e1', second: '#cfd9e6', accent: '#2c3449', pants: '#3a4252'};
LOOKS.youngwoman = {...LOOKS.youngwoman, outfit: 'suit', main: '#2f8ad0', second: '#f4ead6', accent: '#f2b234', pants: '#2c3449'};

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 24), SPH = new THREE.SphereGeometry(1, 20, 14);
const CONE = new THREE.ConeGeometry(1, 1, 7), DISC = new THREE.CircleGeometry(1, 40), ROCK = new THREE.DodecahedronGeometry(1, 0), TOR = new THREE.TorusGeometry(1, 0.08, 8, 40);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, transparent = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide, transparent, alphaTest: transparent ? 0.05 : 0}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
/** flat transparent (no ink, no light): puffs, veil, glass */
const fm = (c: string, o: number, map?: THREE.Texture) => { const q = Math.round(cl(o) * 20), k = 'f' + c + q + (map ? map.uuid : ''); let m = MAT.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), map, transparent: true, opacity: q / 20, depthWrite: false, fog: false, side: THREE.DoubleSide}); MAT.set(k, m); } return m; };

// ---------------- merged vertex-colour builder ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  addM(k: string, geo: THREE.BufferGeometry, col: string, m: THREE.Matrix4) {
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(m); const n = c.attributes.position.count, Ar = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) Ar.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(Ar, 3));
    for (const a of Object.keys(c.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(a)) c.deleteAttribute(a);
    if (!c.attributes.uv) c.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    (this.B[k] ??= []).push(c);
  }
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0]) { _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s)); this.addM(k, geo, col, _m); }
  box(k: string, col: string, p: V3, s: V3, r?: V3) { this.add(k, BOX, col, p, s, r); }
  meshes(mats: Record<string, THREE.Material>, shadow = true) {
    return Object.entries(this.B).map(([k, list]) => { const m = new THREE.Mesh(mergeGeometries(list)!, mats[k]); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m; });
  }
}
const Prims: React.FC<{make: () => THREE.Object3D[]}> = ({make}) => { const out = useMemo(make, []); return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>; };


// ---------------- textures ----------------
const tileTex = () => { const t = card('ltile', 256, 256, (g, w, h) => {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#a59f92' : '#bdb6a6'; g.fillRect(i * 64, j * 64, 64, 64); }
  g.strokeStyle = 'rgba(60,50,50,0.35)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 20); return t; };
/** chamber front wall: riveted steel with a round hole for the porthole (transparent) */
const frontTex = () => card('lfront', 880, 860, (g, w, h) => {
  g.fillStyle = '#9aa6ae'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8b97a0'; for (let y = 0; y < h; y += 215) g.fillRect(0, y, w, 16);
  g.fillStyle = '#5d6870'; for (let y = 30; y < h; y += 215) for (let x = 24; x < w; x += 52) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  // warning stripe band at the bottom
  for (let x = -60; x < w; x += 60) { g.fillStyle = '#f2b234'; g.beginPath(); g.moveTo(x, h - 70); g.lineTo(x + 30, h - 70); g.lineTo(x + 60, h - 12); g.lineTo(x + 30, h - 12); g.closePath(); g.fill(); }
  const cx = (PORT.c[0] - CH.x0) / (CH.x1 - CH.x0) * w, cy = (1 - PORT.c[1] / CH.h) * h, r = PORT.r / (CH.x1 - CH.x0) * w;
  g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
});
const gaugeTex = () => card('lgauge', 600, 600, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 20, R = 250;
  g.fillStyle = '#5d6870'; g.beginPath(); g.arc(cx, cy, R + 22, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = 10; g.stroke();
  const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
  for (const [c, a, b] of [['#d8343a', 0, 0.3], ['#f2c230', 0.3, 0.55], ['#3fae5e', 0.55, 1]] as [string, number, number][]) {
    g.strokeStyle = c; g.lineWidth = 44; g.beginPath(); g.arc(cx, cy, R - 46, a0 + (a1 - a0) * a, a0 + (a1 - a0) * b); g.stroke(); }
  g.fillStyle = INK; fit(g, 'AIR', 300, 92); g.fillText('AIR', cx, cy + 120);
});
const doorTex = () => card('mdoor', 256, 400, (g, w, h) => {
  g.fillStyle = '#16131c'; g.beginPath(); g.roundRect(0, 0, w, h, 60); g.fill();
  g.fillStyle = '#2c2836'; g.fillRect(40, h - 70, w - 80, 40);
  g.fillStyle = '#9aa0a8'; g.fillRect(w - 46, 40, 30, h - 80); g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(w - 46, 40, 30, h - 80);
});
const puffTex = () => card('mpuff', 128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});

// ---------------- LAB (static) ----------------
export const LabSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const {x0, x1, z0, z1, h} = LAB, cx = (x0 + x1) / 2, zc = (z0 + z1) / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), lookToon({map: tileTex()})); fl.rotation.x = -Math.PI / 2; fl.position.set(cx, 0, zc); fl.receiveShadow = true; out.push(fl);
  const b = new Build();
  b.box('col', '#7f9a8a', [cx, h / 2, z0 - 0.1], [x1 - x0, h, 0.2]);                 // back wall, 60s green
  b.box('col', '#5f7a6c', [cx, 0.55, z0 + 0.005], [x1 - x0, 0.06, 0.03]);             // chair rail
  b.box('col', '#6f8a7a', [cx, 0.25, z0 + 0.005], [x1 - x0, 0.5, 0.02]);
  b.box('col', '#879f92', [x1 + 0.1, h / 2, zc], [0.2, h, z1 - z0]);                  // right wall
  b.box('col', '#879f92', [x0 - 0.1, h / 2, zc], [0.2, h, z1 - z0]);                  // left wall
  b.box('col', '#d9d4c8', [cx, h + 0.05, zc], [x1 - x0, 0.1, z1 - z0]);               // ceiling
  for (const z of [0.5, 3.0, 5.5, 8, 10.5, 13]) b.box('col', '#f3efe2', [cx, h - 0.03, z], [2.4, 0.05, 0.35]);   // light fixtures (unlit panels)
  // the chamber: back + sides + roof boxes (inside faces lighter), base plinth, pipes, valve wheel on the side
  const {x0: a0, x1: a1, z0: c0, z1: c1, h: ch} = CH, ax = (a0 + a1) / 2, az = (c0 + c1) / 2;
  b.box('steel', '#9aa6ae', [ax, ch / 2, c0 + 0.04], [a1 - a0, ch, 0.08]);
  b.box('steel', '#9aa6ae', [a0 + 0.04, ch / 2, az], [0.08, ch, c1 - c0]);
  b.box('steel', '#9aa6ae', [a1 - 0.04, ch / 2, az], [0.08, ch, c1 - c0]);
  b.box('steel', '#8b97a0', [ax, ch + 0.05, az], [a1 - a0 + 0.04, 0.1, c1 - c0 + 0.04]);
  b.box('col', '#c8d0d4', [ax, ch / 2, c0 + 0.085], [a1 - a0 - 0.16, ch - 0.1, 0.01]);   // inside back (light)
  b.box('col', '#bcc5ca', [a0 + 0.085, ch / 2, az], [0.01, ch - 0.1, c1 - c0 - 0.1]);
  b.box('col', '#bcc5ca', [a1 - 0.085, ch / 2, az], [0.01, ch - 0.1, c1 - c0 - 0.1]);
  b.box('col', '#5d6870', [ax, 0.05, az], [a1 - a0 + 0.12, 0.1, c1 - c0 + 0.12]);
  b.add('steel', CYL, '#7d8890', [a1 + 0.1, ch / 2 + 0.3, c1 - 0.25], [0.07, ch + 0.6, 0.07]);
  b.add('steel', CYL, '#7d8890', [a1 - 0.25, ch + 0.4, c1 - 0.25], [0.07, 0.7, 0.07], [0, 0, Math.PI / 2]);
  b.add('steel', TOR, '#c0392b', [a0 - 0.02, 1.2, az + 0.2], [0.22, 0.22, 1.6], [0, Math.PI / 2, 0]);
  b.add('steel', CYL, '#7d8890', [a0 - 0.02, 1.2, az + 0.2], [0.04, 0.1, 0.04], [0, 0, Math.PI / 2]);
  // porthole rim + bolts
  b.add('steel', TOR, '#5d6870', [PORT.c[0], PORT.c[1], c1 + 0.03], [PORT.r + 0.02, PORT.r + 0.02, 1.4]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.add('steel', SPH, '#3e464d', [PORT.c[0] + Math.cos(a) * (PORT.r + 0.08), PORT.c[1] + Math.sin(a) * (PORT.r + 0.08), c1 + 0.04], [0.022, 0.022, 0.02]); }
  // console + panel board + buttons
  const {x0: k0, x1: k1, z0: q0, z1: q1, top} = CONS, kx = (k0 + k1) / 2, kz = (q0 + q1) / 2;
  b.box('col', '#6d7f8c', [kx, top / 2, kz], [k1 - k0, top, q1 - q0]);
  b.box('col', '#55636e', [kx, top + 0.03, kz], [k1 - k0 + 0.03, 0.06, q1 - q0 + 0.03], [0.25, 0, 0]);
  b.box('col', '#6d7f8c', [kx, top + 0.45, q0 + 0.06], [k1 - k0, 0.9, 0.12]);
  for (let i = 0; i < 6; i++) b.add('col', CYL, ['#d0532f', '#f2b234', '#3fae5e'][i % 3], [k0 + 0.15 + (i % 3) * 0.13, top + 0.09, kz + 0.06 + Math.floor(i / 3) * 0.1], [0.03, 0.025, 0.03], [0.25, 0, 0]);
  b.add('col', CYL, '#3e464d', [LEVER[0] + 0.0, LEVER[1] - 0.05, LEVER[2]], [0.07, 0.1, 0.07]);
  // a desk + chair at the back for depth
  b.box('col', '#8a6a48', [197.7, 0.72, 0.4], [1.0, 0.05, 0.6]); b.box('col', '#5a4430', [197.7, 0.36, 0.4], [0.9, 0.7, 0.5]);
  b.box('col', '#3d4a66', [202.6, 0.9, -0.85], [0.8, 1.2, 0.05]);   // blackboard
  const meshes = b.meshes({col: lookToon({vertexColors: true}), steel: lookToon({vertexColors: true}, 0.3)});
  out.push(...meshes);
  const front = new THREE.Mesh(PLANE, lookToon({map: frontTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide}));
  front.position.set(ax, ch / 2, c1); front.scale.set(a1 - a0, ch, 1); front.castShadow = true; out.push(front);
  const glass = new THREE.Mesh(DISC, new THREE.MeshBasicMaterial({color: lookColor('#cfe6f0'), transparent: true, opacity: 0.1, depthWrite: false, fog: false}));
  glass.position.set(PORT.c[0], PORT.c[1], c1 + 0.01); glass.scale.set(PORT.r, PORT.r, 1); out.push(glass);
  const gface = new THREE.Mesh(PLANE, lookToon({map: gaugeTex(), transparent: true, alphaTest: 0.05})); gface.position.set(...GAUGE); gface.position.z += 0.0; gface.scale.set(0.5, 0.5, 1); out.push(gface);
  // inside the chamber: a soft light so the subject's surroundings are not black (characters themselves are unlit billboards)
  const pl = new THREE.PointLight(lookColor('#fff4e0'), 3.5, 3.5, 1.5); pl.position.set(ax, ch - 0.2, c0 + 0.5); out.push(pl);
  return out;
}} />;


// ---------------- extra textures ----------------
const wSkyTex = () => card('wsky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#7f9cc4'); v.addColorStop(0.35, '#a9c0dc'); v.addColorStop(0.48, '#dbe6f0'); v.addColorStop(0.5, '#e9eff4'); v.addColorStop(1, '#dfe7ee');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const snowTex = () => { const t = card('wsnow', 512, 512, (g, w, h) => {
  g.fillStyle = '#eef3f8'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { const x = hash(i) * w, y = hash(i + 99) * h, r = 3 + hash(i + 7) * 10; g.fillStyle = hash(i + 3) > 0.5 ? 'rgba(170,190,215,0.25)' : 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, 7); g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; };
const iceTex = () => { const t = card('wice', 512, 256, (g, w, h) => {
  g.fillStyle = '#bfe0ee'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 4; for (let i = 0; i < 14; i++) { g.beginPath(); const x = hash(i) * w, y = hash(i + 5) * h; g.moveTo(x, y); g.lineTo(x + 40 + 60 * hash(i + 2), y + 20 - 40 * hash(i + 3)); g.stroke(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 1); return t; };

// ---------------- WILD (static) ----------------
export const WildSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [], X = WILD.x, Z = WILD.z;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({map: wSkyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(X, -10, Z); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), lookToon({map: snowTex()})); gr.rotation.x = -Math.PI / 2; gr.position.set(X, 0, Z); gr.receiveShadow = true; out.push(gr);
  const ice = new THREE.Mesh(new THREE.PlaneGeometry(120, STREAM.w), lookToon({map: iceTex()})); ice.rotation.x = -Math.PI / 2; ice.position.set(X, 0.006, STREAM.z); ice.receiveShadow = true; out.push(ice);
  const b = new Build();
  // the hole in the ice: dark water + broken ice rim chunks
  b.add('col', DISC, '#1e3a52', [HOLE[0], 0.012, HOLE[2]], [0.55, 0.38, 1], [-Math.PI / 2, 0, 0]);
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; b.add('col', BOX, '#d9eef6', [HOLE[0] + Math.cos(a) * 0.62, 0.03, HOLE[2] + Math.sin(a) * 0.44], [0.22, 0.05, 0.14], [0, a, 0.1 * hash(i)]); }
  // snow banks along the stream
  for (let i = 0; i < 40; i++) { const x = X - 30 + i * 1.6 + hash(i) * 0.8; for (const s of [-1, 1]) b.add('col', SPH, '#f4f7fb', [x, 0.02, STREAM.z + s * (STREAM.w / 2 + 0.25)], [0.7 + hash(i + s) * 0.5, 0.16, 0.3], [0, hash(i) * 3, 0]); }
  // pines: stacked cones + trunk, snow caps; none in the action area (x +-3 around WILD.x, z 5..9)
  for (let i = 0; i < 120; i++) {
    const a = hash(i * 2.3) * Math.PI * 2, d = 4 + Math.pow(hash(i * 4.1), 1.3) * 45, x = X + Math.cos(a) * d * 1.4, z = Z - 3 + Math.sin(a) * d;
    if (Math.abs(x - X) < 4.5 && z > 2 && z < 11) continue;
    if (Math.abs(z - STREAM.z) < 1.4) continue;
    const s = 0.8 + hash(i + 1) * 1.6;
    b.add('col', CYL, '#5a3e2a', [x, 0.25 * s, z], [0.08 * s, 0.5 * s, 0.08 * s]);
    for (let k = 0; k < 3; k++) { b.add('pine', CONE, hash(i + 9) > 0.5 ? '#2f5e4a' : '#2a5242', [x, (0.75 + k * 0.55) * s, z], [(0.75 - k * 0.18) * s, 0.8 * s, (0.75 - k * 0.18) * s]);
      b.add('col', CONE, '#f2f6fa', [x, (0.95 + k * 0.55) * s, z], [(0.42 - k * 0.1) * s, 0.4 * s, (0.42 - k * 0.1) * s]); }
  }
  // far mountains with snow caps
  for (let i = 0; i < 14; i++) { const a = -Math.PI * 0.12 - (i / 14) * Math.PI * 0.76, d = 60 + hash(i + 9) * 40, x = X + Math.cos(a) * d * 1.3, z = Z + Math.sin(a) * d, s = 10 + hash(i + 3) * 12;
    b.add('far', CONE, '#8ea4bf', [x, s * 0.45, z], [s * 1.6, s * 0.9, s * 1.2], [0, hash(i) * 3, 0]); b.add('far', CONE, '#f4f7fb', [x, s * 0.78, z], [s * 0.62, s * 0.36, s * 0.47], [0, hash(i) * 3, 0]); }
  // tent: orange A-frame + dark door
  const [tx, , tz] = TENT;
  b.box('col', '#e0722f', [tx - 0.33, 0.5, tz], [0.06, 1.2, 1.3], [0, 0, -0.6]); b.box('col', '#d0642a', [tx + 0.33, 0.5, tz], [0.06, 1.2, 1.3], [0, 0, 0.6]); b.add('col', CYL, '#7a5232', [tx, 0.99, tz], [0.03, 1.4, 0.03], [Math.PI / 2, 0, 0]);
  b.add('col', CONE, '#2a2230', [tx, 0.4, tz + 0.66], [0.3, 0.8, 0.02], [0, 0, 0]);
  // campfire: ring of stones + logs (flames are animated in WinterFX)
  const [fx, , fz] = FIRE;
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; b.add('col', ROCK, '#7d838c', [fx + Math.cos(a) * 0.32, 0.06, fz + Math.sin(a) * 0.32], [0.1, 0.07, 0.09], [hash(i), hash(i + 1), 0]); }
  b.add('col', CYL, '#6b4a2e', [fx, 0.06, fz], [0.05, 0.5, 0.05], [0, 0.5, Math.PI / 2]); b.add('col', CYL, '#5a3e2a', [fx, 0.08, fz], [0.05, 0.5, 0.05], [0, -0.7, Math.PI / 2]);
  // a log to sit on
  b.add('col', CYL, '#7a5232', [fx - 1.6, 0.14, fz - 0.9], [0.14, 1.0, 0.14], [0, 0.2, Math.PI / 2]);
  const meshes = b.meshes({col: lookToon({vertexColors: true}), pine: lookToon({vertexColors: true}), far: lookToon({vertexColors: true})});
  out.push(...meshes);
  return out;
}} />;

// ---------------- TOWN snow dressing ----------------
export const TownSnow: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [], b = new Build();
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(92, 4.0), lookToon({map: snowTex()})); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.066, 6.25); walk.receiveShadow = true; out.push(walk);
  const walk2 = walk.clone(); walk2.position.set(0, 0.066, 20.2); out.push(walk2);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 9.6), lookToon({map: snowTex()})); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.034, 13.22); road.receiveShadow = true; out.push(road);
  // tyre tracks (slushy grey lanes) + snow banks along both curbs
  for (const z of [11.3, 12.1, 14.0, 14.8]) b.box('col', '#c9d0d9', [0, 0.036, z], [160, 0.002, 0.32]);
  for (let i = 0; i < 60; i++) { const x = -45 + i * 1.5 + hash(i) * 0.6; for (const z of [8.55, 17.9]) b.add('col', SPH, '#f4f7fb', [x, 0.08, z], [0.6 + hash(i + z) * 0.4, 0.18, 0.28], [0, hash(i) * 3, 0]); }
  out.push(...b.meshes({col: lookToon({vertexColors: true})}));
  return out;
}} />;

// ---------------- story FX ----------------
export type WFx = {t: number; cam: V3; loc: string; heads: V3[]; fire?: number};
export const WinterFX: React.FC<{fx: WFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [], C = fx.cam;
  // falling snow in a box around the camera (town + wild)
  if (fx.loc === 'town' || fx.loc === 'wild') for (let i = 0; i < 90; i++) {
    const sp = 0.35 + 0.25 * hash(i + 4), y = 3.2 - ((t * sp + hash(i) * 3.2) % 3.2), x = C[0] - 4 + hash(i + 1) * 8 + 0.15 * Math.sin(t * 1.1 + i), z = C[2] - 7 + hash(i + 2) * 6.5;
    els.push(<mesh key={'sn' + i} geometry={SPH} material={cm('#ffffff')} position={[x, y, z]} scale={[0.018, 0.018, 0.018]} />);
  }
  // breath puffs in the cold (every ~2.2 s per person, a soft white cloud drifting up from the mouth)
  if (fx.loc === 'town' || fx.loc === 'wild') fx.heads.forEach((h, j) => { const ph = (t / 2.2 + j * 0.37) % 1; if (ph > 0.45) return; const k = ph / 0.45;
    els.push(<mesh key={'br' + j} geometry={PLANE} material={fm('#ffffff', 0.7 * (1 - k), puffTex())} position={[h[0] + 0.12 + 0.18 * k, h[1] - 0.12 + 0.12 * k, h[2] + 0.14]} scale={[0.12 + 0.22 * k, 0.1 + 0.16 * k, 1]} />); });
  // campfire flames (flat toon cones that flicker, no glow)
  if (fx.loc === 'wild' && (fx.fire ?? 1) > 0) { const [x, , z] = FIRE;
    for (let i = 0; i < 5; i++) { const fl = 0.75 + 0.25 * Math.sin(t * (9 + i) + i * 2), h = (0.32 - 0.04 * i) * fl;
      els.push(<mesh key={'fl' + i} geometry={CONE} material={cm(i % 2 ? '#ffb43a' : '#f0602a')} position={[x + (i - 2) * 0.06, 0.08 + h / 2, z + 0.02 * (i % 3)]} rotation={[0, 0, 0.12 * Math.sin(t * 5 + i)]} scale={[0.07, h, 0.07]} />); } }
  // ripples on the open water of the hole
  if (fx.loc === 'wild') for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i * 0.5) % 1;
    els.push(<mesh key={'rp' + i} geometry={TOR} material={fm('#cfe8f2', 0.7 * (1 - ph))} position={[HOLE[0], 0.016, HOLE[2]]} rotation={[Math.PI / 2, 0, 0]} scale={[0.1 + 0.35 * ph, 0.07 + 0.24 * ph, 0.3]} />); }
  return <>{els}</>;
};
void PORT; void LEVER; void GAUGE;
