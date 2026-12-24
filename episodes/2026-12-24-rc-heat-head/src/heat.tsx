// "Do you lose most of your heat through your head?" set pieces in the kit's language (flat toon solids, painted canvas cards;
// the ink pass outlines everything): a SNOWY PARK (pale winter sky dome, snow ground, pines, snowman, bench, lamp posts, far
// white hills, falling snow) and every story prop driven by stage().fx (heat squiggles, army manual, 45% stamp, thermometer...).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {MOM, KID, SGT, FLAG, SUBJ, RES, THERMO, GUY, PANTS, type V3} from './heat_data';

// ---- cast (winter clothes): mom = woman (red coat), kid (teal cap = his hat), sergeant = cop in olive, the arctic-suit subject = man
// (puffy olive suit, no hat), the researcher = goldman (lab coat), the hatless guy = shopper2 (no hat), the no-pants guy = youngman (bare legs)
LOOKS.woman = {...LOOKS.woman, main: '#b8322a', accent: '#5a1a14', dots: undefined};
LOOKS.cop = {...LOOKS.cop, main: '#5b6b3a', pants: '#4a5530', hatCol: '#4a5530', accent: '#d8b040', second: '#e8e2cc'};
LOOKS.man = {...LOOKS.man, hat: undefined, mustache: false, outfit: 'overalls', main: '#7d8a52', second: '#6b7845', accent: '#d0532f', bigArms: true, wide: 1.32, shoe: '#3a3028'};
LOOKS.goldman = {...LOOKS.goldman, hat: undefined, apron: false, outfit: 'suit', main: '#ece9e1', second: '#cfd9e6', accent: '#2c3449', pants: '#3a4252'};
LOOKS.shopper2 = {...LOOKS.shopper2, hat: undefined, main: '#2f6f73', pants: '#384a6b', accent: '#f2b234'};
LOOKS.youngman = {...LOOKS.youngman, hat: 'cap', hatCol: '#d0532f', outfit: 'vest', main: '#3d4a66', second: '#f4ead6', accent: '#f2b234', pants: '#f29bb0', shoe: '#3a2620'};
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
const plaque = (key: string, lines: [string, string, number][], bg: string, W = 768, H = 300, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => card('pl:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();
  const left = icon ? h * 0.85 : 0; if (icon) { g.save(); icon(g, h * 0.95, h - sh); g.restore(); }
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90 - left, size); g.fillText(t, (cw + left) / 2, ch * (i + 0.5) / n + 6); });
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

// ---------------- textures ----------------
const skyTex = () => card('hsky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#6f9ad0'); v.addColorStop(0.36, '#9dbde2'); v.addColorStop(0.48, '#dbe7f2'); v.addColorStop(0.5, '#eef3f7'); v.addColorStop(1, '#e4ecf4');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const snowTex = () => { const t = card('hsnow', 512, 512, (g, w, h) => {
  g.fillStyle = '#e9f0f7'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { const x = hash(i) * w, y = hash(i + 99) * h, r = 3 + hash(i + 7) * 10; g.fillStyle = hash(i + 3) > 0.5 ? 'rgba(170,190,220,0.28)' : 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(x, y, r * 1.8, r, 0, 0, 7); g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; };
/** a wavy heat arrow rising (orange -> red), the "heat escaping" sign */
const heatTex = () => card('hheat', 160, 320, (g, w, h) => {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const path = () => { g.beginPath(); for (let y = h - 20; y > 70; y -= 4) { const x = w / 2 + 26 * Math.sin((h - y) / 34); y === h - 20 ? g.moveTo(x, y) : g.lineTo(x, y); } };
  g.strokeStyle = INK; g.lineWidth = 34; path(); g.stroke();
  const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#ffb23a'); gr.addColorStop(1, '#e8382a'); g.strokeStyle = gr; g.lineWidth = 20; path(); g.stroke();
  const tx = w / 2 + 26 * Math.sin((h - 70) / 34); g.fillStyle = '#e8382a'; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(tx - 40, 84); g.lineTo(tx, 18); g.lineTo(tx + 40, 84); g.closePath(); g.fill(); g.stroke();
});
const manualTex = () => card('hmanual', 420, 560, (g, w, h) => {
  g.fillStyle = '#4f5d32'; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 18); g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#3c4726'; g.fillRect(10, 10, 46, h - 20);
  g.fillStyle = '#f2d36b'; const cx = w / 2 + 18, cy = 170, R = 62; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#f4ead6'; fit(g, 'ARMY', w - 120, 96); g.fillText('ARMY', cx, 320); fit(g, 'MANUAL', w - 110, 78); g.fillText('MANUAL', cx, 420);
});
const flagTex = () => card('hflag', 400, 260, (g, w, h) => {
  g.fillStyle = '#5b6b3a'; g.fillRect(6, 6, w - 12, h - 12); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#f2d36b'; const cx = w / 2, cy = h / 2, R = 70; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; i ? g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
});
const thermoTex = () => card('hthermo', 200, 640, (g, w, h) => {
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  const x = w / 2; g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 24, 60, 48, h - 200, 24); g.fill(); g.lineWidth = 10; g.stroke();
  g.fillStyle = '#2f7fc8'; g.beginPath(); g.arc(x, h - 110, 52, 0, 7); g.fill(); g.lineWidth = 10; g.stroke(); g.fillRect(x - 12, h - 250, 24, 150);
  g.strokeStyle = INK; g.lineWidth = 6; for (let y = 90; y < h - 160; y += 50) { g.beginPath(); g.moveTo(x + 30, y); g.lineTo(x + 58, y); g.stroke(); }
});
const clipTex = () => card('hclip', 220, 280, (g, w, h) => {
  g.fillStyle = '#9a6a3a'; g.beginPath(); g.roundRect(8, 16, w - 16, h - 24, 14); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#fbf6ea'; g.fillRect(28, 44, w - 56, h - 80); g.strokeStyle = '#7d6e66'; g.lineWidth = 6; for (let y = 76; y < h - 50; y += 30) { g.beginPath(); g.moveTo(44, y); g.lineTo(w - 44, y); g.stroke(); }
  g.fillStyle = '#8b97a0'; g.fillRect(w / 2 - 40, 6, 80, 30); g.lineWidth = 7; g.strokeStyle = INK; g.strokeRect(w / 2 - 40, 6, 80, 30);
});

// ---------------- SNOWY PARK (static) ----------------
export const SnowSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(8, -10, 0); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lookToon({map: snowTex()})); gr.rotation.x = -Math.PI / 2; gr.position.x = 8; gr.receiveShadow = true; out.push(gr);
  const b = new Build();
  const CONE = new THREE.ConeGeometry(1, 1, 9), CYL = new THREE.CylinderGeometry(1, 1, 1, 14), SPH = new THREE.SphereGeometry(1, 16, 12), BOX = new THREE.BoxGeometry(1, 1, 1);
  const lane = (x: number, z: number) => z > 4.6 && z < 10 && x > -8.5 && x < 22.5;
  // pines: trunk + 3 stacked cones + snow caps
  for (let i = 0; i < 90; i++) {
    const x = -14 + hash(i * 2.3) * 44, z = -6 + hash(i * 4.1) * 12 - (hash(i + 5) > 0.7 ? 8 : 0); if (lane(x, z)) continue;
    const s = 0.7 + hash(i * 1.7) * 1.1;
    b.add('col', CYL, '#6b4a2e', [x, 0.25 * s, z], [0.08 * s, 0.5 * s, 0.08 * s]);
    for (let k = 0; k < 3; k++) { const y = (0.55 + k * 0.48) * s, r = (0.7 - k * 0.18) * s;
      b.add('col', CONE, k % 2 ? '#2f6b4a' : '#2a5f43', [x, y + 0.3 * s, z], [r, 0.75 * s, r]);
      b.add('col', CONE, '#f4f8fc', [x, y + 0.5 * s, z], [r * 0.55, 0.32 * s, r * 0.55]); }
  }
  // snowmen, benches, lamp posts, a low fence along the back of the path
  for (const [x, z] of [[2.4, 5.2], [-8.2, 5.4], [15.0, 5.1], [23.2, 5.4]] as [number, number][]) {
    b.add('col', SPH, '#f6f9fc', [x, 0.32, z], [0.34, 0.32, 0.34]); b.add('col', SPH, '#f6f9fc', [x, 0.78, z], [0.24, 0.23, 0.24]); b.add('col', SPH, '#f6f9fc', [x, 1.12, z], [0.16, 0.16, 0.16]);
    b.add('col', CONE, '#e8742a', [x, 1.12, z + 0.2], [0.03, 0.14, 0.03], [Math.PI / 2, 0, 0]);
    b.add('col', CYL, '#26222c', [x, 1.32, z], [0.12, 0.12, 0.12]); b.add('col', CYL, '#26222c', [x, 1.26, z], [0.18, 0.02, 0.18]);
    b.box('col', '#d0322a', [x, 0.98, z + 0.05], [0.34, 0.06, 0.3]);
  }
  for (const x of [-4.0, 6.0, 16.6]) { b.box('col', '#7a5234', [x, 0.42, 4.6], [1.3, 0.06, 0.4]); b.box('col', '#7a5234', [x, 0.72, 4.42], [1.3, 0.3, 0.05]); b.box('col', '#3e3a44', [x - 0.55, 0.21, 4.6], [0.06, 0.42, 0.35]); b.box('col', '#3e3a44', [x + 0.55, 0.21, 4.6], [0.06, 0.42, 0.35]); b.box('col', '#f4f8fc', [x, 0.47, 4.6], [1.25, 0.04, 0.36]); }
  for (const x of [-9.5, -3.0, 3.6, 9.4, 14.0, 18.0, 24.0]) { b.add('col', CYL, '#2e3440', [x, 1.1, 4.3], [0.04, 2.2, 0.04]); b.box('col', '#2e3440', [x, 2.24, 4.3], [0.22, 0.12, 0.22]); b.box('col', '#f4ead0', [x, 2.12, 4.3], [0.16, 0.12, 0.16]); }
  for (let x = -12; x < 28; x += 0.6) b.box('col', '#7a5234', [x, 0.28, 3.9], [0.06, 0.56, 0.06]);
  b.box('col', '#7a5234', [8, 0.45, 3.9], [40, 0.05, 0.04]); b.box('col', '#7a5234', [8, 0.2, 3.9], [40, 0.05, 0.04]);
  // flagpole (army spot) + far white hills
  b.add('col', CYL, '#8b97a0', [FLAG[0], 1.2, FLAG[2]], [0.035, 2.4, 0.035]); b.add('col', SPH, '#d8b040', [FLAG[0], 2.43, FLAG[2]], [0.06, 0.06, 0.06]);
  for (let i = 0; i < 14; i++) { const x = -60 + i * 10 + hash(i) * 6, z = -55 - hash(i + 3) * 30, s = 10 + hash(i + 6) * 12; b.add('far', SPH, hash(i + 2) > 0.5 ? '#dfe8f2' : '#d2deeb', [x, -s * 0.55, z], [s * 1.6, s, s]); }
  b.box('col', '#3e464d', [THERMO[0], 0.55, THERMO[2] - 0.02], [0.05, 1.1, 0.05]);
  void BOX;
  const meshes = b.meshes({col: lookToon({vertexColors: true}), far: lookToon({vertexColors: true})});
  out.push(...meshes);
  const fl = new THREE.Mesh(PLANE, lookToon({map: flagTex(), side: THREE.DoubleSide})); fl.position.set(FLAG[0] + 0.42, 2.1, FLAG[2]); fl.scale.set(0.8, 0.52, 1); out.push(fl);
  const th = new THREE.Mesh(PLANE, lookToon({map: thermoTex(), transparent: true, alphaTest: 0.05})); th.position.set(THERMO[0], 1.25, THERMO[2] + 0.02); th.scale.set(0.2, 0.64, 1); out.push(th);
  return out;
}} />;

// ---------------- story props ----------------
export type Emit = [number, number, number, number, number?];   // x, y, z, strength 0..1, size
export type HeatFx = {t: number; focus: V3; heat?: Emit[];
  hatOn?: number; mostHeat?: number; manual?: number; stamp45?: number; arctic?: number; clip?: number; headOnly?: number;
  badTest?: number; ten?: number; bare?: number; noPants?: number; colder?: number; noHatOk?: number; shiverFx?: number};

export const HeatFX: React.FC<{fx: HeatFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [], F = fx.focus;
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const stamp = (key: string, k: number | undefined, P: V3, text: string, w: number) => { if (!k) return;
    const s = k > 0 ? 1 + 0.9 * Math.pow(1 - cl(k), 2) : Math.pow(-k, 1.4), r = -0.12 + 0.3 * Math.pow(1 - cl(Math.abs(k)), 2); if (s < 0.03) return;
    els.push(<mesh key={key} geometry={PLANE} material={tm(stampTex(key, text), 'mst:' + key)} position={[P[0], P[1] + 0.01 * Math.sin(t * 3), P[2]]} rotation={[0, 0, r]} scale={[w * s, w * 0.342 * s, 1]} />); };
  const RED = '#d0202a', GRN = '#1f8a4a', CREAM = '#f3e9d2', YEL = '#ffe8a8';
  // ---- falling snow around the focus (always moving) ----
  for (let i = 0; i < 70; i++) { const u = (t * (0.18 + 0.1 * hash(i)) + hash(i + 5)) % 1, x = F[0] - 3 + hash(i + 2) * 6 + 0.12 * Math.sin(t * 1.4 + i), y = 3.2 - u * 3.3, z = F[2] - 1.5 + hash(i + 8) * 3.2;
    const r = 0.012 + 0.012 * hash(i + 9); els.push(<mesh key={'sn' + i} geometry={SPH} material={cm('#ffffff')} position={[x, y, z]} scale={[r, r, r]} />); }
  // ---- heat escaping: wavy arrows rising from every emitter ----
  (fx.heat ?? []).forEach(([x, y, z, k, sz = 1], j) => { if (k <= 0.01) return;
    for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3 + hash(j) * 0.3) % 1, q = Math.sin(Math.PI * ph) * cl(k * 1.5);
      if (q < 0.04) continue; const s = 0.16 * sz * (0.6 + 0.4 * k);
      els.push(<mesh key={'ht' + j + '_' + i} geometry={PLANE} material={tm(heatTex(), 'hheat', true)} position={[x + (i - 1) * 0.09 * sz + 0.02 * Math.sin(t * 5 + i), y + 0.05 + ph * 0.32 * sz, z + 0.06 + 0.01 * i]} rotation={[0, 0, 0.12 * Math.sin(t * 3 + i + j)]} scale={[s * q, 2 * s * q, 1]} />); } });
  tag('haton', fx.hatOn, [MOM[0] - 0.05, 1.7, MOM[2] + 0.14], [['HAT ON!', '#ffffff', 180]], RED, 0.56, 0.2, -0.04);
  tag('most', fx.mostHeat, [KID[0] + 0.42, 1.28, KID[2] + 0.16], [['MOST HEAT?', INK, 170]], YEL, 0.64, 0.2, 0.04);
  // ---- army manual + 45% stamp ----
  if (fx.manual) { const k = fx.manual, s = k > 0 ? pop(k) : Math.pow(-k, 1.4), dy = (1 - sm(Math.abs(k))) * 0.5; if (s > 0.03)
    els.push(<mesh key="man" geometry={PLANE} material={tm(manualTex(), 'hmanual')} position={[SGT[0] + 0.55, 1.35 + dy + 0.015 * Math.sin(t * 2.6), SGT[2] + 0.15]} rotation={[0, 0, 0.06 + 0.04 * Math.sin(t * 2)]} scale={[0.42 * s, 0.56 * s, 1]} />); }
  stamp('s45', fx.stamp45, [SGT[0] + 0.62, 1.62, SGT[2] + 0.2], '45%', 0.62);
  // ---- the cold test ----
  tag('arctic', fx.arctic, [SUBJ[0] - 0.15, 1.92, SUBJ[2] + 0.14], [['ARCTIC SUIT', '#ffffff', 170]], '#2f6f9a', 0.78, 0.21, -0.03);
  if (fx.clip) els.push(<mesh key="clip" geometry={PLANE} material={tm(clipTex(), 'hclip')} position={[RES[0] + 0.2, 0.62 + 0.01 * Math.sin(t * 4), RES[2] + 0.1]} rotation={[0, 0, -0.2 + 0.05 * Math.sin(t * 3)]} scale={[0.17, 0.22, 1]} />);
  tag('honly', fx.headOnly, [SUBJ[0] + 0.52, 1.15, SUBJ[2] + 0.18], [['HEAD ONLY', '#ffffff', 170]], RED, 0.48, 0.16, 0.05);
  stamp('bad', fx.badTest, [SUBJ[0] + 0.1, 1.78, SUBJ[2] + 0.22], 'BAD TEST', 0.78);
  // ---- reality ----
  tag('ten', fx.ten, [GUY[0] + 0.42, 1.5, GUY[2] + 0.16], [['ABOUT 10%', INK, 170]], YEL, 0.62, 0.2, 0.04);
  tag('bare', fx.bare, [GUY[0] - 0.05, 1.75, GUY[2] + 0.18], [['ANY BARE SKIN', '#ffffff', 160]], GRN, 0.82, 0.21, -0.03);
  tag('nop', fx.noPants, [PANTS[0] - 0.05, 1.65, PANTS[2] + 0.16], [['NO PANTS?', '#ffffff', 175]], RED, 0.6, 0.2, -0.04);
  tag('colder', fx.colder, [PANTS[0] - 0.1, 1.68, PANTS[2] + 0.18], [['WAY COLDER', '#ffffff', 170]], RED, 0.98, 0.29, 0.04);
  tag('nohat', fx.noHatOk, [GUY[0] + 0.02, 1.98, GUY[2] + 0.2], [['NO HAT: OK', '#ffffff', 170]], GRN, 0.9, 0.27, -0.04);
  void CREAM; void fm; void puffTex;
  return <>{els}</>;
};
