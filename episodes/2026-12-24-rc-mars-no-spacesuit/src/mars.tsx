// "Mars without a spacesuit" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the MARS plain (sky dome, red ground, rocks, far mesas, the hab), the 1966 LAB (vacuum chamber with a porthole,
// console, gauge, lever) and every story prop driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {HAB, DOOR, PANEL, PW, PH, pw, LAB, CH, PORT, CONS, GAUGE, LEVER, ALARM, type V3} from './mars_data';

// ---- cast for this story (no 1930s hats): "you" = youngman, the 1966 test subject in a white suit = man, the technician = goldman
LOOKS.youngman = {...LOOKS.youngman, hat: undefined, outfit: 'vest', main: '#2f6f73', second: '#f4ead6', accent: '#f2b234', pants: '#384a6b'};
LOOKS.man = {...LOOKS.man, hat: undefined, mustache: false, outfit: 'overalls', main: '#eef0ee', second: '#dfe3e2', accent: '#d0532f', bigArms: false, wide: 1.1, shoe: '#5a6068'};
LOOKS.goldman = {...LOOKS.goldman, hat: undefined, apron: false, outfit: 'suit', main: '#ece9e1', second: '#cfd9e6', accent: '#2c3449', pants: '#3a4252'};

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
const skyTex = () => card('msky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#c98a5e'); v.addColorStop(0.35, '#dba175'); v.addColorStop(0.47, '#efc49a'); v.addColorStop(0.5, '#f3d1ac'); v.addColorStop(1, '#e8b48c');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const groundTex = () => { const t = card('mground', 512, 512, (g, w, h) => {
  g.fillStyle = '#c56a3e'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = hash(i) * w, y = hash(i + 99) * h, r = 2 + hash(i + 7) * 7; g.fillStyle = hash(i + 3) > 0.5 ? 'rgba(150,70,40,0.35)' : 'rgba(230,150,100,0.3)'; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(44, 44); return t; };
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
const plaque = (key: string, lines: [string, string, number][], bg: string, W = 768, H = 300, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => card('pl:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();
  const left = icon ? h * 0.85 : 0; if (icon) { g.save(); icon(g, h * 0.95, h - sh); g.restore(); }
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90 - left, size); g.fillText(t, (cw + left) / 2, ch * (i + 0.5) / n + 6); });
});
const thermoIcon = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const x = w * 0.55, top = h * 0.18, bot = h * 0.72; g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(x - 20, top, 40, bot - top, 20); g.fill(); g.stroke(); g.beginPath(); g.arc(x, bot + 18, 36, 0, 7); g.fillStyle = '#d0202a'; g.fill(); g.stroke();
  g.fillStyle = '#d0202a'; g.fillRect(x - 9, top + 40, 18, bot - top - 20);
};
const boomTex = () => card('mboom', 700, 560, (g, w, h) => {
  const cx = w / 2, cy = h / 2, n = 14; g.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 175 + 25 * hash(i) : 268 + 18 * hash(i + 4); const x = cx + Math.cos(a) * r * 1.18, y = cy + Math.sin(a) * r * 0.95; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fillStyle = '#ffd23a'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; fit(g, 'BOOM?', 380, 150); g.fillText('BOOM?', cx, cy + 8);
});
const clapBodyTex = () => card('mclap', 600, 420, (g, w, h) => {
  g.fillStyle = '#2a2530'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#f4ead6'; g.lineWidth = 6; g.beginPath(); g.moveTo(40, h * 0.62); g.lineTo(w - 40, h * 0.62); g.stroke();
  g.fillStyle = '#f4ead6'; fit(g, 'MOVIES', w - 90, 128); g.fillText('MOVIES', w / 2, h * 0.36);
  g.font = `900 52px ${FONT}`; g.fillText('TAKE 1', w / 2, h * 0.8);
});
const clapStickTex = () => card('mstick', 600, 110, (g, w, h) => {
  g.fillStyle = '#f4ead6'; g.fillRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#2a2530'; for (let x = 0; x < w + 80; x += 110) { g.beginPath(); g.moveTo(x, 6); g.lineTo(x + 55, 6); g.lineTo(x + 5, h - 6); g.lineTo(x - 50, h - 6); g.closePath(); g.fill(); }
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
});
const xTex = () => card('mx', 400, 400, (g, w, h) => {
  g.lineCap = 'round'; for (const [c, lw] of [[INK, 96], ['#e0262f', 62]] as [string, number][]) { g.strokeStyle = c; g.lineWidth = lw;
    g.beginPath(); g.moveTo(70, 70); g.lineTo(w - 70, h - 70); g.moveTo(w - 70, 70); g.lineTo(70, h - 70); g.stroke(); }
});
const panelTex = () => card('mpanel', PW * 2, PH * 2, (g) => {
  g.scale(2, 2); const w = PW, h = PH;
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 30); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; fit(g, 'AIR', w - 120, 104); g.fillText('AIR', w / 2, 92);
  g.lineWidth = 8; g.beginPath(); g.moveTo(60, 690); g.lineTo(w - 60, 690); g.stroke();
  for (const [t, x, bg] of [['EARTH', 170, '#2f7fc8'], ['MARS', 430, '#c8432a']] as [string, number, string][]) {
    g.fillStyle = bg; g.beginPath(); g.roundRect(x - 118, 706, 236, 72, 20); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff'; fit(g, t, 200, 54); g.fillText(t, x, 744); }
});
const timerTex = (n: number) => card('mtimer' + n, 400, 460, (g, w) => {
  const cx = w / 2, cy = 250, R = 170;
  g.fillStyle = INK; g.fillRect(cx - 30, 30, 60, 50); g.beginPath(); g.roundRect(cx - 60, 14, 120, 34, 12); g.fill();
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#e0533f'; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R - 20, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (n / 15)); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
  g.fillStyle = INK; fit(g, String(n), 220, 170); g.fillText(String(n), cx, cy - 10);
  g.font = `900 52px ${FONT}`; g.fillText('SEC', cx, cy + 92);
});
const helmetTex = () => card('mhelm', 512, 512, (g, w, h) => {
  const cx = w / 2, cy = h / 2 - 10, R = 210;
  g.fillStyle = 'rgba(200,228,240,0.22)'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, R - 34, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
  // neck ring
  g.fillStyle = '#c9cfd4'; g.beginPath(); g.roundRect(cx - 150, cy + R - 40, 300, 56, 24); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
});
const bubTex = () => card('mbub', 128, 128, (g, w, h) => {
  g.fillStyle = '#d8f6ff'; g.beginPath(); g.arc(w / 2, h / 2, 50, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, 30, Math.PI * 1.1, Math.PI * 1.5); g.stroke();
});
const arrowTex = () => card('marrow', 200, 260, (g) => {
  g.fillStyle = '#9fe0f0'; g.strokeStyle = INK; g.lineWidth = 12;
  g.beginPath(); g.moveTo(70, 14); g.lineTo(130, 14); g.lineTo(130, 140); g.lineTo(180, 140); g.lineTo(100, 240); g.lineTo(20, 140); g.lineTo(70, 140); g.closePath(); g.fill(); g.stroke();
});
const stampTex = (key: string, text: string) => card('mst:' + key, 760, 260, (g, w, h) => {
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 26); g.fill();
  g.lineWidth = 20; g.strokeStyle = '#c0242c'; g.stroke(); g.lineWidth = 7; g.beginPath(); g.roundRect(40, 40, w - 80, h - 80, 16); g.stroke();
  g.fillStyle = '#c0242c'; fit(g, text, w - 120, 140); g.fillText(text, w / 2, h / 2 + 6);
});
const puffTex = () => card('mpuff', 128, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.6, 'rgba(255,255,255,0.8)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const veilTex = () => card('mveil', 256, 256, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w * 0.7); r.addColorStop(0, 'rgba(0,0,0,0.55)'); r.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});

// ---------------- MARS (static) ----------------
export const MarsSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(0, -10, 0); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lookToon({map: groundTex()})); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; out.push(gr);
  const b = new Build();
  // rocks: scattered, none in the walking lane (x -1.6..1.6, z 5..8)
  for (let i = 0; i < 140; i++) {
    const a = hash(i * 3.1) * Math.PI * 2, d = 2.2 + Math.pow(hash(i * 5.7), 1.4) * 38, x = Math.cos(a) * d, z = 6 + Math.sin(a) * d;
    if (Math.abs(x) < 1.9 && z > 4.2 && z < 9.5) continue;
    if (Math.hypot(x - HAB.c[0], z - HAB.c[1]) < 1.3) continue;
    const s = 0.05 + hash(i * 1.3) * (d < 6 ? 0.16 : 0.45);
    b.add('col', ROCK, hash(i) > 0.5 ? '#8e4a30' : '#a95c3b', [x, s * 0.35, z], [s * 1.3, s * 0.8, s], [hash(i + 1) * 3, hash(i + 2) * 3, 0]);
  }
  // craters: rim ring + darker floor
  for (const [x, z, r] of [[3.4, 2.2, 1.3], [-4.6, 9.8, 0.9], [6.5, -6, 2.6], [-9, -3, 3.2]] as [number, number, number][]) {
    b.add('col', TOR, '#b8603a', [x, 0.02, z], [r, r, 1.6], [Math.PI / 2, 0, 0]);
    b.add('col', DISC, '#a5552f', [x, 0.012, z], [r, r, 1], [-Math.PI / 2, 0, 0]);
  }
  // far mesas and hills (fog tints them)
  for (let i = 0; i < 16; i++) { const a = -Math.PI * 0.15 - (i / 16) * Math.PI * 0.7 - 0.1 * hash(i), d = 55 + hash(i + 9) * 50;
    const x = Math.cos(a) * d * 1.3, z = 6 + Math.sin(a) * d, s = 6 + hash(i + 3) * 10;
    b.add('far', CONE, hash(i + 4) > 0.5 ? '#b5653f' : '#a65a3a', [x, s * 0.3, z], [s * 1.8, s * 0.6, s * 1.2], [0, hash(i) * 3, 0]); }
  // the hab: white cylinder, orange band, door frame, round window, legs, solar panel, antenna mast
  const [hx, hz] = HAB.c, r = HAB.r;
  b.add('col', CYL, '#eceae4', [hx, HAB.h / 2 + 0.06, hz], [r, HAB.h, r]);
  b.add('col', CYL, '#d0532f', [hx, HAB.h * 0.82, hz], [r + 0.012, 0.14, r + 0.012]);
  b.add('col', SPH, '#dedbd3', [hx, HAB.h + 0.06, hz], [r, 0.34, r]);
  b.add('col', CYL, '#9aa0a8', [hx, 0.04, hz], [r + 0.1, 0.08, r + 0.1]);
  b.box('col', '#7d838c', [hx - 0.36, 0.78, hz + r + 0.02], [0.07, 1.5, 0.08]); b.box('col', '#7d838c', [hx + 0.36, 0.78, hz + r + 0.02], [0.07, 1.5, 0.08]);
  b.box('col', '#7d838c', [hx, 1.53, hz + r + 0.02], [0.79, 0.08, 0.08]);
  b.box('col', '#9aa0a8', [hx, 0.08, hz + r + 0.18], [0.7, 0.06, 0.32]);   // door step
  b.add('col', CYL, '#7d838c', [hx + 0.55, 1.08, hz + 0.62], [0.17, 0.05, 0.17], [Math.PI / 2, 0, -0.75]);
  b.add('col', CYL, '#5f9ac8', [hx + 0.555, 1.08, hz + 0.625], [0.12, 0.052, 0.12], [Math.PI / 2, 0, -0.75]);
  b.box('col', '#7d838c', [hx - r - 0.5, 0.75, hz], [0.05, 1.3, 0.05]);
  b.box('col', '#2d4f86', [hx - r - 0.5, 1.35, hz], [0.9, 0.04, 0.55], [0.5, 0, 0]);
  b.box('col', '#7d838c', [hx + 0.25, HAB.h + 0.55, hz - 0.2], [0.04, 0.7, 0.04]);
  const meshes = b.meshes({col: lookToon({vertexColors: true}), far: lookToon({vertexColors: true})});
  meshes[1] && (meshes[1].castShadow = false);
  out.push(...meshes);
  const door = new THREE.Mesh(PLANE, lookToon({map: doorTex(), transparent: true, alphaTest: 0.05})); door.position.set(DOOR[0], 0.8, DOOR[2] + 0.005); door.scale.set(0.66, 1.42, 1); out.push(door);
  return out;
}} />;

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

// ---------------- story props ----------------
export type MarsFx = {t: number; cam: V3; hf: V3; sf: V3; tf: V3;
  dust?: number; land?: number; noSuit?: number; clap?: number; clapShut?: number; boom?: number; xk?: number; nope?: number;
  panel?: number; bars?: number; thin?: number; spit?: number; boilTag?: number; temp?: number;
  timer?: number; count?: number; veil?: number; trueStory?: number; year?: number;
  helmet?: number; hose?: number; puff?: number; alarm?: number; leakTag?: number; gauge?: number; bubble?: number; bubTag?: number; faintTag?: number;
  lever?: number; arrows?: number; airTag?: number; fineTag?: number};

export const MarsFX: React.FC<{fx: MarsFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w), icon), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const RED = '#d0202a', GRN = '#1f8a4a', CREAM = '#f3e9d2', YEL = '#ffe8a8';
  const H = fx.hf, S = fx.sf, T = fx.tf;
  // ---- Mars: drifting dust motes everywhere (always moving) ----
  if (fx.dust) for (let i = 0; i < 26; i++) { const u = (t * (0.08 + 0.03 * hash(i)) + hash(i + 5)) % 1, x = H[0] - 3 + u * 6, y = 0.15 + hash(i + 2) * 1.9 + 0.08 * Math.sin(t * 1.3 + i), z = H[2] - 1.6 + hash(i + 8) * 2.8;
    els.push(<mesh key={'du' + i} geometry={SPH} material={cm('#e9b086')} position={[x, y, z]} scale={[0.012, 0.012, 0.012]} />); }
  // dust puff where the foot lands
  if ((fx.land ?? 0) > 0 && fx.land! < 1) { const k = fx.land!; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, rr = 0.08 + 0.32 * sm(k), y = 0.05 + 0.12 * Math.sin(Math.PI * k) * (0.6 + 0.4 * hash(i));
    els.push(<mesh key={'lp' + i} geometry={PLANE} material={fm('#e3a57a', 0.85 * (1 - k), puffTex())} position={[fx.hf[0] + Math.cos(a) * rr, y, fx.hf[2] + 0.1 + Math.sin(a) * rr * 0.4]} scale={[0.22 + 0.2 * k, 0.16 + 0.14 * k, 1]} />); } }
  tag('nosuit', fx.noSuit, [H[0] + 0.05, H[1] + 0.62, H[2] + 0.12], [['NO SUIT?', '#ffffff', 170]], RED, 0.66, 0.2, -0.04);
  // ---- the movie myth: clapperboard snaps, BOOM? starburst, a red X slams over it ----
  if (fx.clap) { const k = fx.clap, q = pop(k), P: V3 = [H[0] - 0.55, H[1] + 0.45 + 0.01 * Math.sin(t * 3), H[2] + 0.12], kk = k < 0 ? 0 : 1;
    const out = k < 0 ? Math.pow(-k, 1.3) : 1, s = (k > 0 ? q : out) * kk + (k < 0 ? out : 0), rot = -0.12 + 0.3 * Math.pow(1 - cl(Math.abs(k)), 2);
    if (s > 0.03) {
      els.push(<mesh key="clapB" geometry={PLANE} material={tm(clapBodyTex(), 'mclap')} position={P} rotation={[0, 0, rot]} scale={[0.56 * s, 0.39 * s, 1]} />);
      const shut = fx.clapShut ?? 0, ang = 0.55 * (1 - sm(shut)) + (shut > 0.6 && shut < 1 ? 0.06 * Math.sin((shut - 0.6) * 40) : 0);
      const hx = P[0] - 0.28 * s * Math.cos(rot), hy = P[1] + 0.195 * s + 0.02 * s;
      els.push(<group key="clapS" position={[hx, hy, P[2] + 0.004]} rotation={[0, 0, rot + ang]}><mesh geometry={PLANE} material={tm(clapStickTex(), 'mstick')} position={[0.28 * s, 0.052 * s, 0]} scale={[0.56 * s, 0.104 * s, 1]} /></group>);
    } }
  if (fx.boom) { const k = fx.boom, s = k > 0 ? pop(k) * (1 + 0.04 * Math.sin(t * 14)) : Math.pow(-k, 1.4); if (s > 0.03) els.push(<mesh key="boom" geometry={PLANE} material={tm(boomTex(), 'mboom', true)} position={[H[0] + 0.45, H[1] + 0.6, H[2] + 0.1]} rotation={[0, 0, 0.08 * Math.sin(t * 6)]} scale={[0.8 * s, 0.64 * s, 1]} />); }
  if (fx.xk) { const k = fx.xk, s = k > 0 ? 1 + 0.9 * Math.pow(1 - cl(k), 2) : Math.pow(-k, 1.4); if (s > 0.03 && k !== 0) els.push(<mesh key="xx" geometry={PLANE} material={tm(xTex(), 'mx', true)} position={[H[0] + 0.45, H[1] + 0.6, H[2] + 0.13]} rotation={[0, 0, -0.1 + 0.3 * Math.pow(1 - cl(Math.abs(k)), 2)]} scale={[0.52 * s, 0.52 * s, 1]} />); }
  tag('nope', fx.nope, [H[0] - 0.32, H[1] + 0.58, H[2] + 0.14], [['NOPE!', '#ffffff', 180]], GRN, 0.48, 0.19, 0.05);
  // ---- air pressure panel: slides in on a post, EARTH bar tall, MARS bar a sliver ----
  if (fx.panel) { const k = cl(fx.panel), dx = (1 - sm(k)) * 1.6, q = pop(k);
    const c: V3 = [PANEL.c[0] + dx, PANEL.y0 + PANEL.h / 2, PANEL.c[1]];
    els.push(<mesh key="pp" geometry={BOX} material={cm('#6b4a2e')} position={[c[0], PANEL.y0 / 2, c[2] - 0.03]} scale={[0.05, PANEL.y0, 0.05]} />);
    els.push(<mesh key="pf" geometry={PLANE} material={tm(panelTex(), 'mpanel')} position={c} rotation={[0, 0, 0.03 * Math.sin(t * 2.2) * (1 - k * 0.5)]} scale={[PANEL.w * q, PANEL.h * q, 1]} />);
    const bars = fx.bars ?? 0, thin = fx.thin ?? 0;
    const bar = (key: string, px: number, hpx: number, col: string) => { const p0 = pw(px, 690, 0.012), hh = hpx / PH * PANEL.h * q;
      if (hh < 0.002) return; els.push(<mesh key={key} geometry={BOX} material={cm(col)} position={[p0[0] + dx, p0[1] + hh / 2, p0[2]]} scale={[0.13 * q, hh, 0.012]} />); };
    bar('be', 170, 520 * sm(bars) + 6 * Math.sin(t * 4) * bars, '#2f7fc8');
    bar('bm', 430, 520 * sm(bars) * (1 - 0.99 * sm(thin)) + 2, '#c8432a'); }
  tag('thin', fx.thin && fx.thin > 0.05 ? cl((fx.thin - 0.05) * 3) : 0, [PANEL.c[0] - 0.02, PANEL.y0 + PANEL.h + 0.12, PANEL.c[1] + 0.1], [['100x THINNER', '#ffffff', 160]], RED, 0.92, 0.22, 0.03);
  // ---- bubbles at the mouth (Mars face close-up, and the 1966 subject inside his helmet) ----
  const bubbles = (key: string, k: number | undefined, P: V3, rate: number, size: number) => { if (!k) return;
    for (let i = 0; i < 12; i++) { const ph = (t * rate * (0.8 + 0.4 * hash(i)) + hash(i + 3)) % 1; if (ph > k * 1.05) continue;
      const side = i % 2 ? 1 : -1, u = sm(Math.min(1, ph * 1.6)), x = P[0] + side * (0.03 + u * (0.3 + 0.1 * hash(i + 11))) + 0.012 * Math.sin(t * 9 + i), y = P[1] + ph * (0.12 + 0.2 * hash(i + 2)), r = size * (0.7 + 0.8 * hash(i + 6)) * (ph < 0.85 ? sm(ph * 6) : 1 + (ph - 0.85) * 4);
      if (ph > 0.95) continue; els.push(<mesh key={key + i} geometry={PLANE} material={tm(bubTex(), 'mbub', true)} position={[x, y, P[2] + 0.05 + 0.02 * hash(i)]} scale={[r * 2, r * 2, 1]} />); } };
  bubbles('sb', fx.spit, [H[0] + 0.0, H[1] - 0.15, H[2] + 0.07], 1.6, 0.022);
  tag('boil', fx.boilTag, [H[0], H[1] + 0.42, H[2] + 0.12], [['SPIT BOILS', '#ffffff', 170]], RED, 0.5, 0.15, -0.04);
  tag('temp', fx.temp, [H[0] - 0.47, H[1] + 0.12, H[2] + 0.14], [['37°C', INK, 190]], YEL, 0.32, 0.15, 0.05, 0.03, thermoIcon);
  // ---- countdown 15 -> 0 ----
  if (fx.timer) { const k = fx.timer, s = k > 0 ? pop(k) : Math.pow(-k, 1.4), n = Math.max(0, Math.min(15, Math.round(fx.count ?? 15)));
    const tick = (fx.count ?? 15) % 1, wob = 0.05 * Math.sin(tick * Math.PI * 2);
    if (s > 0.03) els.push(<mesh key="timer" geometry={PLANE} material={tm(timerTex(n), 'mtimer' + n, true)} position={[H[0] + 0.48, H[1] + 0.28 + 0.01 * Math.sin(t * 4), H[2] + 0.1]} rotation={[0, 0, wob]} scale={[0.34 * s, 0.39 * s, 1]} />); }
  // blackout veil in front of the camera
  if ((fx.veil ?? 0) > 0.01) { const C = new THREE.Vector3(...fx.cam), tgt = new THREE.Vector3(H[0], H[1] - 0.2, H[2]), d = tgt.clone().sub(C).normalize(), P = C.clone().addScaledVector(d, 0.2);
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(P, C, new THREE.Vector3(0, 1, 0)));
    els.push(<mesh key="veil" geometry={PLANE} material={fm('#000000', fx.veil!, veilTex())} position={P.toArray()} quaternion={q} scale={[0.6, 0.6, 1]} renderOrder={999} />); }
  // ---- 1966 lab ----
  if (fx.trueStory) { const k = fx.trueStory, s = 1 + 0.9 * Math.pow(1 - cl(k), 2), r = -0.12 + 0.3 * Math.pow(1 - cl(k), 2);
    els.push(<mesh key="ts" geometry={PLANE} material={tm(stampTex('ts', 'TRUE STORY'), 'mst:ts')} position={[CH.x1 + 0.15, CH.h + 0.5 + 0.01 * Math.sin(t * 3), CH.z1 + 0.6]} rotation={[0, 0, r]} scale={[1.3 * s, 0.44 * s, 1]} />); }
  tag('year', fx.year, [S[0] + 0.62, 1.86, CH.z1 + 0.18], [['1966', INK, 200]], YEL, 0.5, 0.2, 0.04);
  if (fx.helmet) {
    els.push(<mesh key="helm" geometry={PLANE} material={tm(helmetTex(), 'mhelm', true)} position={[S[0], S[1] - 0.02, S[2] + 0.09]} rotation={[0, 0, 0]} scale={[0.66, 0.66, 1]} />);
    els.push(<mesh key="pack" geometry={BOX} material={cm('#c9cfd4')} position={[S[0], S[1] - 0.42, S[2] - 0.12]} scale={[0.36, 0.42, 0.14]} />);
  }
  // the air hose: from the left wall to the suit chest; pops off and whips during the leak
  { const det = fx.hose ?? 0, A = new THREE.Vector3(CH.x0 + 0.1, 1.45, 0.85), suit = new THREE.Vector3(S[0] - 0.14, S[1] - 0.36, S[2] + 0.06);
    const whip = sm(det), free = new THREE.Vector3(S[0] - 0.3 + 0.1 * Math.sin(t * 13) * whip, 0.72 + 0.12 * Math.sin(t * 9 + 1) * whip, S[2] + 0.15);
    const E = suit.clone().lerp(free, whip), M1 = A.clone().lerp(E, 0.35).add(new THREE.Vector3(0, -0.45, 0.15)), M2 = A.clone().lerp(E, 0.75).add(new THREE.Vector3(0, -0.35 + 0.2 * whip, 0.1));
    if (S[0] > 100) { const curve = new THREE.CatmullRomCurve3([A, M1, M2, E]), key = 'hose' + Math.round(det * 30) + '_' + Math.round(t * 30);
      els.push(<mesh key="hose" geometry={new THREE.TubeGeometry(curve, 24, 0.036, 8, false)} material={cm('#4a5058')} userData={{k: key}} />);
      els.push(<mesh key="hoseEnd" geometry={CYL} material={cm('#b8bec4')} position={E.toArray()} scale={[0.04, 0.06, 0.04]} />);
      if ((fx.puff ?? 0) > 0) for (let i = 0; i < 8; i++) { const ph = (t * 1.8 + i / 8) % 1, a = hash(i) * 6.28, P = E.clone().add(new THREE.Vector3(Math.cos(a) * 0.3 * ph, 0.25 * ph, 0.08));
        els.push(<mesh key={'hp' + i} geometry={PLANE} material={fm('#ffffff', 0.95 * (1 - ph) * cl(fx.puff!), puffTex())} position={P.toArray()} scale={[0.16 + 0.36 * ph, 0.16 + 0.36 * ph, 1]} />); } } }
  // red alarm light on the chamber roof: housing + a dark shutter spinning round it (no glow)
  if (S[0] > 100) { const on = fx.alarm ?? 0, a = t * 9 * on;
    els.push(<mesh key="alB" geometry={CYL} material={cm('#3e464d')} position={[ALARM[0], ALARM[1] - 0.06, ALARM[2]]} scale={[0.12, 0.06, 0.12]} />);
    els.push(<mesh key="alD" geometry={SPH} material={cm(on > 0 && Math.sin(t * 18) > -0.3 ? '#ff3b30' : '#8c2a26')} position={ALARM} scale={[0.1, 0.12, 0.1]} />);
    els.push(<mesh key="alS" geometry={BOX} material={cm('#5a1a18')} position={[ALARM[0] + 0.07 * Math.cos(a), ALARM[1], ALARM[2] + 0.07 * Math.sin(a)]} rotation={[0, -a, 0]} scale={[0.02, 0.2, 0.09]} />); }
  tag('leak', fx.leakTag, [S[0] - 0.05, 2.0, CH.z1 + 0.2], [['SUIT LEAK!', '#ffffff', 170]], RED, 0.74, 0.21, -0.04);
  if (S[0] > 100 && fx.gauge !== undefined) { const v = fx.gauge, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, ang = -(a0 + (a1 - a0) * cl(v, -0.02, 1.02)), L = 0.17, c: V3 = [GAUGE[0], GAUGE[1] - 0.017, GAUGE[2] + 0.012];
    els.push(<mesh key="gn" geometry={BOX} material={cm(INK)} position={[c[0] + Math.cos(ang) * L / 2, c[1] + Math.sin(ang) * L / 2, c[2]]} rotation={[0, 0, ang]} scale={[L, 0.018, 0.006]} />);
    els.push(<mesh key="gh" geometry={SPH} material={cm('#d0202a')} position={c} scale={[0.025, 0.025, 0.008]} />); }
  bubbles('lb', fx.bubble, [S[0] + 0.0, S[1] - 0.15, S[2] + 0.07], 1.4, 0.02);
  tag('bub', fx.bubTag, [S[0] - 0.02, S[1] + 0.52, CH.z1 + 0.16], [['SPIT BUBBLED', '#ffffff', 160]], RED, 0.62, 0.17, 0.04);
  tag('faint', fx.faintTag, [S[0] - 0.02, S[1] + 0.52, CH.z1 + 0.18], [['FAINTED', '#ffffff', 170]], RED, 0.5, 0.17, -0.04);
  // the big lever on the console: the technician yanks it down
  if (S[0] > 100) { const k = fx.lever ?? 0, ang = 0.9 - 1.8 * sm(k) + (k > 0.6 && k < 1 ? 0.08 * Math.sin((k - 0.6) * 30) : 0);
    els.push(<group key="lev" position={LEVER} rotation={[ang, 0, 0]}><mesh geometry={CYL} material={cm('#8b97a0')} position={[0, 0.2, 0]} scale={[0.02, 0.4, 0.02]} /><mesh geometry={SPH} material={cm('#d0202a')} position={[0, 0.42, 0]} scale={[0.05, 0.05, 0.05]} /></group>); }
  if ((fx.arrows ?? 0) > 0) for (let i = 0; i < 3; i++) { const ph = (t * 1.6 + i / 3) % 1, q = cl(fx.arrows! * 2) * Math.sin(Math.PI * ph);
    els.push(<mesh key={'ar' + i} geometry={PLANE} material={tm(arrowTex(), 'marrow', true)} position={[CH.x1 + 0.75 - ph * 0.7, 1.95 + 0.02 * Math.sin(t * 6 + i), CH.z1 + 0.25]} rotation={[0, 0, -Math.PI / 2]} scale={[0.16 * q, 0.21 * q, 1]} />); }
  tag('air', fx.airTag, [T[0] + 0.25, T[1] + 0.62, T[2] + 0.12], [['AIR BACK IN', '#ffffff', 160]], GRN, 0.7, 0.2, 0.04);
  tag('fine', fx.fineTag, [S[0] + 0.8, 1.85, CH.z1 + 0.4], [['HE WAS FINE', '#ffffff', 160]], GRN, 1.3, 0.36, -0.03);
  return <>{els}</>;
};
void CONE;
