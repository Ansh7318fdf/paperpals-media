// "Why hasn't the Leaning Tower of Pisa fallen?" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink
// pass outlines everything): the PIAZZA (lawn, white paths, the leaning tower, a cathedral, cypresses, the city wall), the CUTAWAY
// exhibit (a model tower on a slice of soil with a blueprint wall) and every story prop driven by stage().fx (tower lean / sway,
// storeys growing, barriers, drill pipes + soil crumbs + cavity, quake rings + dust, soil shake, cards).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {TOWER, SITE_S, TOWER_H, TOWER_R, CX, SOIL_TOP, SOIL_W, SOIL_D, SOIL_Z, MODEL_S, BOARD_Z, FENCE_Z, type V3} from './pisa_data';

// ---- cast: tourists in summer clothes, an engineer with a yellow cap (hard hat), a scientist, a medieval builder
LOOKS.youngman = {...LOOKS.youngman, hat: undefined, outfit: 'vest', main: '#2f7fc8', second: '#f4ead6', accent: '#f2b234', pants: '#3d4a66'} as any;
LOOKS.youngwoman = {...LOOKS.youngwoman, hat: undefined, outfit: 'dress', main: '#e8a33a', second: '#f4ead6', accent: '#2f6f73', dots: undefined} as any;
LOOKS.goldman = {...LOOKS.goldman, hat: 'cap', hatCol: '#f2c230', hatBand: '#c89a10', apron: false, outfit: 'vest', main: '#e8742a', second: '#f4ead6', accent: '#3d4a66', pants: '#3d4a66', glasses: true} as any;
LOOKS.magee = {...LOOKS.magee, hat: undefined, outfit: 'dress', main: '#ece9e1', second: '#cfd9e6', accent: '#2f6f9a', pants: '#4a3a2c'} as any;
LOOKS.man = {...LOOKS.man, hat: 'cap', hatCol: '#8a5a34', outfit: 'overalls', main: '#c9a774', second: '#7a5234', accent: '#3a2620', mustache: true} as any;

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const PLANE = new THREE.PlaneGeometry(1, 1), BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 20, 14), CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const DISC = new THREE.CircleGeometry(1, 40), RING = new THREE.RingGeometry(0.86, 1, 48);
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
/** flat transparent (no ink, no light): cavity, quake rings, dust */
const fm = (c: string, o: number) => { const q = Math.round(cl(o) * 20), k = 'f' + c + q; let m = MAT.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), transparent: true, opacity: q / 20, depthWrite: false, fog: false, side: THREE.DoubleSide}); MAT.set(k, m); } return m; };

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
const plaque = (key: string, lines: [string, string, number][], bg: string, W = 768, H = 300) => card('pl:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90, size); g.fillText(t, cw / 2, ch * (i + 0.5) / n + 6); });
});

// ---------------- textures ----------------
const skyTex = () => card('psky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#3a7cc4'); v.addColorStop(0.36, '#7fb4e0'); v.addColorStop(0.48, '#d8e6ee'); v.addColorStop(0.5, '#e6ecdc'); v.addColorStop(1, '#b8c890');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const lawnTex = () => { const t = card('plawn', 512, 512, (g, w, h) => {
  g.fillStyle = '#6fae4a'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(30,70,20,0.06)'; g.fillRect(0, i * 32, w, 32); }
  for (let i = 0; i < 900; i++) { g.fillStyle = hash(i + 50) > 0.5 ? 'rgba(40,90,30,0.35)' : 'rgba(190,230,140,0.35)'; g.fillRect(hash(i) * w, hash(i + 9) * h, 2, 5); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); return t; };
const soilTex = () => card('psoil', 1024, 300, (g, w, h) => {
  // layered cross-section: soft mud on top, a silty band, clay below (all darker toward the bottom)
  const bands: [number, string][] = [[0, '#8a6038'], [0.42, '#7a5432'], [0.62, '#a07a4c'], [0.74, '#6a4a2e'], [1, '#5a3e26']];
  for (let i = 0; i < bands.length - 1; i++) { g.fillStyle = bands[i][1]; g.fillRect(0, bands[i][0] * h, w, (bands[i + 1][0] - bands[i][0]) * h + 1); }
  for (let i = 0; i < 260; i++) { const y = hash(i + 3) * h; g.fillStyle = hash(i + 7) > 0.5 ? 'rgba(40,24,12,0.35)' : 'rgba(220,180,120,0.3)';
    g.beginPath(); g.ellipse(hash(i) * w, y, 4 + hash(i + 1) * 10, 2 + hash(i + 2) * 4, 0, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(40,24,12,0.45)'; g.lineWidth = 4;
  for (const y of [0.42, 0.62, 0.74]) { g.beginPath(); for (let x = 0; x <= w; x += 16) { const yy = y * h + 5 * Math.sin(x / 70 + y * 9); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
});
const boardTex = () => card('pboard', 1200, 600, (g, w, h) => {
  g.fillStyle = '#cfdfe8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(47,95,140,0.25)'; g.lineWidth = 2; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = 'rgba(31,70,110,0.6)'; g.lineWidth = 5;
  // a sketch of the tower and a lean angle, plus a seismograph squiggle
  g.save(); g.translate(240, 540); g.rotate(0.09); g.strokeRect(-55, -420, 110, 420); for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(-55, -i * 52); g.lineTo(55, -i * 52); g.stroke(); } g.restore();
  g.setLineDash([14, 10]); g.beginPath(); g.moveTo(240, 540); g.lineTo(240, 100); g.stroke(); g.setLineDash([]);
  g.beginPath(); g.arc(240, 540, 160, -Math.PI / 2, -Math.PI / 2 + 0.09); g.stroke();
  g.beginPath(); for (let x = 520; x < 1140; x += 6) g.lineTo(x, 300 + 70 * Math.sin(x / 14) * Math.exp(-Math.pow((x - 760) / 110, 2))); g.stroke();
  g.beginPath(); g.moveTo(520, 420); g.lineTo(1140, 420); g.stroke();
});
const facadeTex = () => { const t = card('pfacade', 512, 256, (g, w, h) => {
  g.fillStyle = '#efe5cf'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(120,130,140,0.35)'; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 6);           // grey marble stripes
  g.fillStyle = '#c9b895'; for (let r = 0; r < 3; r++) for (let x = 12; x < w; x += 40) { g.beginPath(); g.roundRect(x, 30 + r * 75, 22, 46, [11, 11, 0, 0]); g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

// ---------------- the tower (levels so the model can grow storey by storey) ----------------
/** returns one merged mesh per level (0 = base storey, 1..6 = galleries, 7 = belfry), origin at the base centre, scale s */
function towerLevels(s: number): THREE.Mesh[] {
  const R = TOWER_R, LIT = '#f4ead4', CORE = '#c4b291', COL = '#fbf3e2', CORN = '#fff6e4';
  const CYL10 = new THREE.CylinderGeometry(1, 1, 1, 10), CYL24 = new THREE.CylinderGeometry(1, 1, 1, 32);
  const lv: THREE.Mesh[] = [], mat = lookToon({vertexColors: true});
  const mk = (fill: (b: Build) => void) => { const b = new Build(); fill(b); const m = b.meshes({col: mat})[0]; m.scale.setScalar(s); lv.push(m); };
  mk((b) => {   // base storey: solid wall with a blind arcade of half columns + door
    b.add('col', CYL24, LIT, [0, 0.0, 0], [R + 0.5, 0.5, R + 0.5]);
    b.add('col', CYL24, LIT, [0, 2.2, 0], [R, 4.2, R]);
    for (let i = 0; i < 15; i++) { const a = i / 15 * Math.PI * 2; b.add('col', CYL10, COL, [Math.sin(a) * (R + 0.08), 2.1, Math.cos(a) * (R + 0.08)], [0.17, 3.9, 0.17]); }
    b.box('col', '#5a4630', [0, 1.2, R + 0.02], [1.1, 2.2, 0.2]);
    b.add('col', CYL24, CORN, [0, 4.45, 0], [R + 0.32, 0.4, R + 0.32]);
  });
  for (let k = 0; k < 6; k++) mk((b) => {   // galleries: shadowed core, ring of columns, cornice
    const y0 = 4.65 + k * 2.85;
    b.add('col', CYL24, CORE, [0, y0 + 1.35, 0], [R - 0.6, 2.7, R - 0.6]);
    b.add('col', CYL24, '#e6d9bd', [0, y0 + 0.12, 0], [R + 0.12, 0.24, R + 0.12]);
    for (let i = 0; i < 18; i++) { const a = (i + 0.5 * (k % 2)) / 18 * Math.PI * 2; b.add('col', CYL10, COL, [Math.sin(a) * (R - 0.08), y0 + 1.35, Math.cos(a) * (R - 0.08)], [0.12, 2.5, 0.12]); }
    b.add('col', CYL24, CORN, [0, y0 + 2.7, 0], [R + 0.22, 0.3, R + 0.22]);
  });
  mk((b) => {   // belfry
    const y0 = 4.65 + 6 * 2.85, r = R * 0.64;
    b.add('col', CYL24, CORE, [0, y0 + 1.2, 0], [r - 0.35, 2.4, r - 0.35]);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; b.add('col', CYL10, COL, [Math.sin(a) * r, y0 + 1.2, Math.cos(a) * r], [0.11, 2.2, 0.11]); }
    b.add('col', CYL24, CORN, [0, y0 + 2.45, 0], [r + 0.2, 0.3, r + 0.2]);
    b.add('col', CYL24, '#d9c9a6', [0, y0 + 2.75, 0], [r - 0.2, 0.3, r - 0.2]);
    b.box('col', '#7a6a50', [0, y0 + 1.3, 0], [0.5, 0.6, 0.5]);   // the bell
  });
  return lv;
}
const LEVEL_TOP = (k: number) => (k <= 0 ? 4.65 : k <= 6 ? 4.65 + k * 2.85 : TOWER_H);
/** a tower at base position p, leaning by `lean` rad toward +x (pivot at the base), first `levels` storeys shown (0..8) */
const Tower: React.FC<{p: V3; s: number; lean: number; levels?: number; grow?: number}> = ({p, s, lean, levels = 8, grow = 1}) => {
  const lv = useMemo(() => towerLevels(s), [s]);
  return <group position={p} rotation={[0, 0, -lean]}>{lv.map((m, i) => {
    if (i >= levels) return null;
    const last = i === levels - 1, g = last ? pop(grow) : 1;   // the newest storey pops in
    const y0 = (i === 0 ? 0 : LEVEL_TOP(i)) * s;
    return <group key={i} position={[0, y0, 0]} scale={[1, Math.max(0.02, g), 1]}><primitive object={m} position={[0, -y0, 0]} /></group>;
  })}</group>;
};

// ---------------- PIAZZA + CUTAWAY (static) ----------------
export const PisaSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 16), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(15, -12, 0); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), lookToon({map: lawnTex()})); gr.rotation.x = -Math.PI / 2; gr.position.x = 15; gr.receiveShadow = true; out.push(gr);
  const b = new Build();
  const CYL8 = new THREE.CylinderGeometry(1, 1, 1, 12), CONE = new THREE.ConeGeometry(1, 1, 10), SPH12 = new THREE.SphereGeometry(1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), PRISM = new THREE.CylinderGeometry(1, 1, 1, 3);
  // white marble paths: one to the tower, one across
  b.box('col', '#ece6d8', [1.5, 0.008, -2], [4.2, 0.016, 22]);
  b.box('col', '#e4ddcc', [0, 0.006, 3.0], [60, 0.012, 3.4]);
  b.add('col', CYL8, '#ece6d8', [TOWER[0], 0.01, TOWER[2]], [TOWER_R * SITE_S + 2.6, 0.02, TOWER_R * SITE_S + 2.6]);
  // the cathedral (left, far): striped nave, gable roof, dome; the baptistery (right, far)
  const DX = -30, DZ = -44;
  b.box('fac', '#efe5cf', [DX, 6, DZ], [30, 12, 12]);
  b.add('col', PRISM, '#b8755a', [DX, 13.2, DZ], [7.2, 30, 7.2], [0, 0, Math.PI / 2]);
  b.box('fac', '#efe5cf', [DX + 9, 7.5, DZ], [8, 15, 28]);
  b.add('col', CYL8, '#efe5cf', [DX + 9, 16.5, DZ], [4, 3, 4]);
  b.add('col', SPH12, '#c98a62', [DX + 9, 18, DZ], [4.2, 4.6, 4.2]);
  b.add('col', CYL8, '#efe5cf', [34, 6, -50], [8, 12, 8]); b.add('col', SPH12, '#c98a62', [34, 12, -50], [8.2, 6, 8.2]); b.add('col', CONE, '#efe5cf', [34, 19, -50], [1.6, 3, 1.6]);
  // city wall + cypresses + a few round trees
  b.box('col', '#c9a876', [10, 3.2, -66], [140, 6.4, 2]);
  for (let i = 0; i < 36; i++) b.box('col', '#c09e6c', [-58 + i * 4, 6.9, -66], [1.6, 1.0, 2]);
  for (let i = 0; i < 22; i++) { const x = -40 + i * 4.6 + hash(i) * 2, z = -56 - hash(i + 3) * 6; if (Math.abs(x - 34) < 9) continue; const s = 0.8 + hash(i + 6) * 0.5;
    b.add('col', CONE, hash(i + 2) > 0.5 ? '#2f6a3a' : '#3a7a44', [x, 4.2 * s, z], [1.1 * s, 8.4 * s, 1.1 * s]); }
  for (let i = 0; i < 10; i++) { const x = -26 + i * 7 + hash(i * 3) * 3, z = -26 - hash(i * 5) * 6; if (Math.abs(x) < 8) continue;
    b.add('col', CYL8, '#6b4a2a', [x, 0.9, z], [0.18, 1.8, 0.18]); b.add('col', new THREE.SphereGeometry(1, 14, 10), '#4a8a3e', [x, 2.6, z], [1.5, 1.3, 1.5]); }
  // cutaway exhibit: wooden floor, blueprint wall, side pillars, a little plaque stand
  b.box('col', '#a98a64', [CX, 0.012, 9.5], [34, 0.024, 23.6]);
  b.box('col', '#7d9aaa', [CX, 9, BOARD_Z - 0.1], [34, 18, 0.16]);
  b.box('col', '#5f7a8a', [CX, 0.2, BOARD_Z + 0.04], [34, 0.4, 0.1]);
  for (const dx of [-6.6, 6.6]) b.box('col', '#5f7a8a', [CX + dx, 9, BOARD_Z + 0.05], [0.5, 18, 0.3]);
  b.box('col', '#6a5040', [CX, 0.08, SOIL_Z], [SOIL_W + 0.3, 0.16, SOIL_D + 0.3]);
  const meshes = b.meshes({col: lookToon({vertexColors: true}), fac: lookToon({map: facadeTex(), vertexColors: true})});
  out.push(...meshes);
  const bd = new THREE.Mesh(PLANE, lookToon({map: boardTex()})); bd.position.set(CX, 2.9, BOARD_Z + 0.02); bd.scale.set(7, 3.5, 1); out.push(bd);
  return out;
}} />;

// ---------------- story props ----------------
export type PisaFx = {t: number;
  lean?: number; sway?: number;                       // piazza tower
  mLean?: number; mLevels?: number; mGrow?: number; shake?: number; mSink?: number;   // model tower + soil shake
  pipes?: number; dig?: number; cavity?: number;     // the fix
  quake?: number; dust?: number; barriers?: number; camera?: number;
  c800?: number; still?: number; mud?: number; five?: number; closed?: number; dighere?: number; back40?: number;
  twist?: number; q?: number; qk?: number; quakes?: number; softsoil?: number; norock?: number; tilted?: number; saved?: number};

export const PisaFX: React.FC<{fx: PisaFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = h * (0.05 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 1.1); sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = h * 0.4 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const RED = '#d0202a', GRN = '#1f8a4a', CREAM = '#f3e9d2', YEL = '#ffe8a8', DARK = '#3a2a22';
  // ---- the real tower on the piazza ----
  if (fx.lean !== undefined) els.push(<Tower key="tower" p={TOWER} s={SITE_S} lean={fx.lean + (fx.sway ?? 0)} />);
  // barriers sliding in (shut): red/white striped boards on posts in front of the tower
  const bk = fx.barriers ?? 0; if (bk > 0.01) for (let i = 0; i < 5; i++) { const x = -6 + i * 3, d = sm(cl(bk * 1.6 - i * 0.15)); if (d <= 0) continue;
    const y = 0.75 + 3.0 * (1 - d) + (d >= 1 ? 0 : 0.12 * Math.sin(Math.PI * d)), z = TOWER[2] + 7.2;
    for (let j = 0; j < 4; j++) els.push(<mesh key={'bar' + i + j} geometry={BOX} material={cm(j % 2 ? '#f4ead6' : '#d0202a')} position={[x - 1.05 + j * 0.7, y, z]} scale={[0.7, 0.32, 0.08]} />);
    for (const dx of [-1.3, 1.3]) els.push(<mesh key={'post' + i + dx} geometry={BOX} material={cm('#3e3a44')} position={[x + dx, y * 0.5 + 0.2, z - 0.06]} scale={[0.1, y + 0.4, 0.1]} />); }
  // quake: expanding rings on the lawn + dust at the tower foot
  const qk = fx.quake ?? 0; if (qk > 0.01) for (let i = 0; i < 4; i++) { const u = (t * 1.3 + i / 4) % 1, r = 3 + 13 * u;
    els.push(<mesh key={'qr' + i} geometry={RING} material={fm('#7a5432', 0.45 * (1 - u) * qk)} position={[TOWER[0], 0.03 + i * 0.002, TOWER[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} />); }
  const dk = fx.dust ?? 0; if (dk > 0.01) for (let i = 0; i < 10; i++) { const u = (t * 0.8 + i / 10) % 1, a = i / 10 * Math.PI * 2, r = (0.4 + 1.4 * u) * dk;
    els.push(<mesh key={'du' + i} geometry={SPH} material={fm('#e2d2b0', 0.5 * (1 - u))} position={[TOWER[0] + Math.cos(a) * (TOWER_R * SITE_S + 0.6 + 1.5 * u), 0.3 + 1.2 * u, TOWER[2] + Math.sin(a) * (TOWER_R * SITE_S + 0.6 + 1.5 * u)]} scale={[r, r, r]} />); }
  // ---- the cutaway exhibit: soil slice (shakes in 'rock'), model tower ----
  if (fx.mLean !== undefined) {
    const sx = fx.shake ?? 0, GY = SOIL_TOP + 0.06, front = SOIL_Z + SOIL_D / 2;
    els.push(<group key="soil" position={[CX + sx, 0, 0]}>
      <mesh geometry={BOX} material={tm(soilTex(), 'psoil')} position={[0, 0.16 + (SOIL_TOP - 0.16) / 2, SOIL_Z]} scale={[SOIL_W, SOIL_TOP - 0.16, SOIL_D]} />
      <mesh geometry={BOX} material={cm('#6fae4a')} position={[0, SOIL_TOP + 0.03, SOIL_Z]} scale={[SOIL_W + 0.04, 0.06, SOIL_D + 0.04]} />
    </group>);
    // the model: base follows the soil; in 'rock' its lean counter-rotates so the top stays steady
    const ms = MODEL_S, rockComp = sx / (TOWER_H * ms * 0.7);
    els.push(<Tower key="model" p={[CX + sx, GY - (fx.mSink ?? 0), SOIL_Z]} s={ms} lean={fx.mLean - rockComp} levels={fx.mLevels ?? 8} grow={fx.mGrow ?? 1} />);
    // wave lines on the soil face while it shakes
    if (Math.abs(sx) > 0.005 || (fx.softsoil ?? 0) > 0) for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1;
      els.push(<mesh key={'wv' + i} geometry={BOX} material={fm('#f3e9d2', 0.55 * (1 - u))} position={[CX + sx - SOIL_W / 2 + 0.3 + u * (SOIL_W - 0.6), 0.62, front + 0.03]} scale={[0.06, 0.7 * (1 - 0.5 * u), 0.01]} />); }
    // the fix: drill pipes slide in under the HIGH side (-x), soil crumbs ride out along them, a dark cavity grows
    const pk = fx.pipes ?? 0; if (pk > 0.01) for (let i = 0; i < 2; i++) {
      const L = 1.25 * sm(pk), a = 0.42 - i * 0.16, x0 = CX - SOIL_W / 2 - 0.25, y0 = 0.95 - i * 0.28;
      const ex = x0 + Math.cos(a) * L, ey = y0 - Math.sin(a) * L;
      els.push(<mesh key={'pipe' + i} geometry={CYL} material={cm('#8b97a0')} position={[(x0 + ex) / 2, (y0 + ey) / 2, front + 0.05]} rotation={[0, 0, Math.PI / 2 + a]} scale={[0.05, L, 0.05]} />);
      const dg = fx.dig ?? 0; if (dg > 0.01) for (let j = 0; j < 5; j++) { const u = (t * 0.9 + j / 5 + i * 0.1) % 1;
        els.push(<mesh key={'cr' + i + j} geometry={SPH} material={cm('#6a4a2e')} position={[ex - Math.cos(a) * (L + 0.5) * u, ey + Math.sin(a) * (L + 0.5) * u + 0.06, front + 0.1]} scale={[0.05, 0.05, 0.05]} />); }
    }
    const ck = fx.cavity ?? 0; if (ck > 0.01) els.push(<mesh key="cav" geometry={DISC} material={fm('#2a1a10', 0.7)} position={[CX - 0.6, 0.82, front + 0.012]} scale={[0.15 + 0.5 * sm(ck), 0.06 + 0.16 * sm(ck), 1]} />);
    // pile of removed soil on the floor
    const dg = fx.dig ?? 0; if (dg > 0.01) els.push(<mesh key="pile" geometry={SPH} material={cm('#6a4a2e')} position={[CX - SOIL_W / 2 - 0.45, 0.02, front + 0.35]} scale={[0.12 + 0.3 * dg, 0.06 + 0.2 * dg, 0.12 + 0.22 * dg]} />);
  }
  // ---- cards (piazza cards sit closer to the camera so they read big) ----
  tag('c800', fx.c800, [2.3, 3.3, 0.6], [['800+ YEARS', INK, 170]], YEL, 3.6, 1.0, -0.04);
  tag('still', fx.still, [-1.2, 5.0, -4], [['STILL STANDING?', '#ffffff', 150]], RED, 4.2, 1.0, 0.03);
  tag('mud', fx.mud, [CX - 0.95, 1.75, SOIL_Z + SOIL_D / 2 + 0.1], [['SOFT MUD', '#ffffff', 170]], DARK, 1.7, 0.48, -0.03);
  tag('five', fx.five, [CX + 1.15, 2.6, SOIL_Z + 0.6], [['5 YEARS IN', INK, 170]], CREAM, 1.7, 0.48, 0.04);
  tag('closed', fx.closed, [0.4, 3.4, -1.5], [['CLOSED!', '#ffffff', 190]], RED, 3.0, 1.0, -0.05);
  tag('dighere', fx.dighere, [CX - 1.2, 2.15, SOIL_Z + 0.7], [['DIG HERE', INK, 170]], YEL, 1.5, 0.44, 0.04);
  if (fx.dighere && fx.dighere > 0) { const b = 0.08 * Math.abs(Math.sin(t * 7));   // bouncing arrow down to the high side
    els.push(<group key="arrow" position={[CX - 1.2, 1.62 + b, SOIL_Z + 0.7]} scale={[pop(fx.dighere), pop(fx.dighere), 1]}>
      <mesh geometry={BOX} material={cm('#ffcf3a')} position={[0, 0.12, 0]} scale={[0.1, 0.24, 0.02]} />
      <mesh geometry={new THREE.ConeGeometry(0.14, 0.2, 3)} material={cm('#ffcf3a')} position={[0, -0.06, 0]} rotation={[0, 0, Math.PI]} /></group>); }
  tag('back40', fx.back40, [CX + 1.15, 2.7, SOIL_Z + 0.7], [['40 CM BACK', '#ffffff', 170]], GRN, 1.8, 0.5, -0.04);
  tag('twist', fx.twist, [0.2, 4.2, -1], [['THE TWIST', INK, 170]], YEL, 3.4, 0.95, 0.04);
  if (fx.q) { const n = Math.max(1, Math.min(4, Math.round(fx.q))); tag('quake' + n, fx.qk, [0.2, 4.2, -1], [[`QUAKE #${n}`, '#ffffff', 170]], RED, 3.4, 0.95, -0.03, 0.06); }
  tag('quakes', fx.quakes, [0.2, 4.2, -1], [['4 BIG QUAKES', '#ffffff', 160]], RED, 3.8, 0.95, -0.03, 0.06);
  tag('softsoil', fx.softsoil, [CX - 0.55, 1.75, SOIL_Z + SOIL_D / 2 + 0.1], [['SOFT SOIL', '#ffffff', 170]], DARK, 1.7, 0.48, 0.03);
  tag('norock', fx.norock, [CX + 1.1, 2.8, SOIL_Z + 0.6], [['STAYS STEADY', '#ffffff', 160]], GRN, 2.0, 0.5, -0.04);
  tag('tilted', fx.tilted, [0.1, 3.6, 0.8], [['TILTED IT', '#ffffff', 170]], RED, 3.2, 0.95, -0.05);
  tag('saved', fx.saved, [0.6, 3.5, 0.8], [['SAVED IT', '#ffffff', 170]], GRN, 3.2, 0.95, 0.05);
  void FENCE_Z; void hash;
  return <>{els}</>;
};

/** the friend's phone (hand prop frame: upright, origin at the wrist) */
export function phoneNode(): React.ReactNode {
  return <group position={[0.02, 0.06, 0]}><mesh geometry={BOX} material={cm('#2a2a33')} scale={[0.05, 0.13, 0.012]} /><mesh geometry={BOX} material={cm('#5aa0d8')} position={[0, 0, 0.007]} scale={[0.04, 0.11, 0.002]} /></group>;
}
/** the engineer's clipboard */
export function clipNode(): React.ReactNode {
  return <group position={[0.03, 0.04, 0]}><mesh geometry={BOX} material={cm('#8a5a34')} scale={[0.2, 0.26, 0.015]} /><mesh geometry={BOX} material={cm('#f4ead6')} position={[0, -0.01, 0.009]} scale={[0.17, 0.2, 0.003]} /></group>;
}
/** the builder's hammer */
export function hammerNode(): React.ReactNode {
  return <group position={[0, 0.05, 0]}><mesh geometry={BOX} material={cm('#8a5a34')} position={[0, 0.1, 0]} scale={[0.03, 0.3, 0.03]} /><mesh geometry={BOX} material={cm('#5a5866')} position={[0, 0.25, 0]} scale={[0.14, 0.06, 0.06]} /></group>;
}
