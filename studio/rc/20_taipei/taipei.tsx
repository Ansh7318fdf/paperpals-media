// "The giant steel ball inside Taipei 101" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass
// outlines everything): the CITY plaza (paving, palms, low city blocks, green hills, the stacked-segment tower with an x-ray
// window near the top) and the DECK (observation floor, big windows with the city below, the gold damper ball on cables with
// hydraulic pistons). Story props driven by stage().fx: tower sway, x-ray ball swing, storm (grey sky, rain, bending palms),
// ball drop + swing, gauge, ruler, wind / ball arrows, cards.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {TOWER, XRAY_Y, CX, BALL_R, PIVOT, CABLE_L, WALL_Z, RAIL_Z, type V3} from './taipei_data';

// ---- cast: tourists in light clothes, an engineer (yellow hard cap + clipboard), deck visitors
LOOKS.youngman = {...LOOKS.youngman, hat: undefined, outfit: 'vest', main: '#2f7fc8', second: '#f4ead6', accent: '#f2b234', pants: '#3d4a66'} as any;
LOOKS.youngwoman = {...LOOKS.youngwoman, hat: undefined, outfit: 'dress', main: '#e2574c', second: '#f4ead6', accent: '#2f6f73', dots: undefined} as any;
LOOKS.goldman = {...LOOKS.goldman, hat: 'cap', hatCol: '#f2c230', hatBand: '#c89a10', apron: false, outfit: 'vest', main: '#2f6f9a', second: '#f4ead6', accent: '#f2c230', pants: '#3d4a66', glasses: true} as any;

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const PLANE = new THREE.PlaneGeometry(1, 1), BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 20, 14), CYL = new THREE.CylinderGeometry(1, 1, 1, 14);
const DISC = new THREE.CircleGeometry(1, 48), RING = new THREE.RingGeometry(0.9, 1, 48), CONE3 = new THREE.ConeGeometry(1, 1, 3);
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
/** flat transparent (no ink, no light): rain, storm sky, x-ray glass */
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
const skyTex = () => card('tsky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#3f86cc'); v.addColorStop(0.36, '#86bde6'); v.addColorStop(0.48, '#d6e8ef'); v.addColorStop(0.5, '#dfe6dc'); v.addColorStop(1, '#9fb4a0');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const stormTex = () => card('tstorm', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#47505e'); v.addColorStop(0.38, '#6c7684'); v.addColorStop(0.5, '#8a929a'); v.addColorStop(1, '#6a7470');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const paveTex = () => { const t = card('tpave', 512, 512, (g, w, h) => {
  g.fillStyle = '#d9d2c4'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { g.fillStyle = ((x + y) / 64) % 2 ? '#cfc7b6' : '#e2dccf'; g.fillRect(x + 2, y + 2, 60, 60); }
}); t.wrapS = t.wrapT = RepeatW; t.repeat.set(60, 60); return t; };
const RepeatW = THREE.RepeatWrapping;
const glassTex = () => { const t = card('tglass', 256, 256, (g, w, h) => {
  // tower facade: green-blue glass with window rows and a light vertical mullion every 1/8
  g.fillStyle = '#3e8c86'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) { g.fillStyle = '#2f726e'; g.fillRect(0, y + 22, w, 10); g.fillStyle = 'rgba(200,240,235,0.18)'; g.fillRect(0, y + 2, w, 6); }
  g.fillStyle = 'rgba(220,245,240,0.35)'; for (let x = 0; x < w; x += 32) g.fillRect(x, 0, 3, h);
}); t.wrapS = t.wrapT = RepeatW; t.repeat.set(4, 2); return t; };
const blockTex = (key: string, base: string, win: string) => { const t = card(key, 256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  g.fillStyle = win; for (let y = 12; y < h; y += 36) for (let x = 14; x < w; x += 40) g.fillRect(x, y, 22, 20);
}); t.wrapS = t.wrapT = RepeatW; t.repeat.set(2, 3); return t; };
const viewTex = () => card('tview', 1600, 640, (g, w, h) => {
  // the view out of the deck windows: sky, green hills, a tiny city far below
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, '#5d9bd6'); v.addColorStop(0.55, '#bcdcec'); v.addColorStop(1, '#d9e6e2'); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7fa889'; g.beginPath(); g.moveTo(0, h * 0.62); for (let x = 0; x <= w; x += 40) g.lineTo(x, h * (0.55 + 0.07 * Math.sin(x / 180) + 0.04 * Math.sin(x / 61))); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  for (let i = 0; i < 170; i++) { const x = hash(i) * w, bw = 10 + hash(i + 1) * 22, bh = 14 + hash(i + 2) * 50, y = h * 0.8 + hash(i + 3) * h * 0.2;
    g.fillStyle = ['#c9c4bb', '#a9b3bb', '#d8cdb8', '#9aa8a8'][i % 4]; g.fillRect(x, y - bh, bw, bh); }
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.moveTo(w * 0.08, 0); g.lineTo(w * 0.2, 0); g.lineTo(w * 0.05, h); g.lineTo(0, h); g.fill();
});
const ballTex = () => { const t = card('tball', 64, 512, (g, w, h) => {
  // 41 stacked steel plates, gold paint
  for (let i = 0; i < 41; i++) { const y = i * h / 41; g.fillStyle = i % 2 ? '#e8b434' : '#f0c24a'; g.fillRect(0, y, w, h / 41 + 1); g.fillStyle = 'rgba(120,80,10,0.45)'; g.fillRect(0, y, w, 2); }
}); return t; };
const rulerTex = () => card('truler', 1024, 64, (g, w, h) => {
  for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#241726' : '#ffcf3a'; g.fillRect(i * w / 20, 0, w / 20 + 1, h); }
});

// ---------------- the tower: trunk, 8 flared segments, crown, spire ----------------
function towerMeshes(): THREE.Object3D[] {
  const out: THREE.Object3D[] = []; const gm = lookToon({map: glassTex()});
  const frus = (y0: number, h: number, hwB: number, hwT: number, mat: THREE.Material) => {
    const g = new THREE.CylinderGeometry(hwT * Math.SQRT2, hwB * Math.SQRT2, h, 4, 1); g.rotateY(Math.PI / 4);
    const m = new THREE.Mesh(g, mat); m.position.y = y0 + h / 2; m.castShadow = true; m.receiveShadow = true; out.push(m); };
  frus(0, 6, 2.7, 2.2, gm);
  for (let k = 0; k < 8; k++) frus(6 + k * 2.4, 2.4, 1.85, 2.35, gm);
  frus(25.2, 1.8, 1.45, 1.0, gm);
  const b = new Build();
  for (let k = 0; k <= 8; k++) b.box('c', '#2a5a58', [0, 6 + k * 2.4, 0], [k ? 4.75 : 4.5, 0.14, k ? 4.75 : 4.5]);     // dark bands between segments
  b.box('c', '#2a5a58', [0, 27.05, 0], [2.1, 0.12, 2.1]);
  b.add('c', CYL, '#cfd6da', [0, 29.1, 0], [0.22, 4.1, 0.22]);                                                      // spire
  b.add('c', CYL, '#9aa6ad', [0, 27.4, 0], [0.55, 0.6, 0.55]);
  // the big gold "coin" ornaments on the trunk front, the podium in front
  for (const dx of [-1.1, 1.1]) { b.add('c', CYL, '#e8b434', [dx, 4.6, 2.5], [0.62, 0.12, 0.62], [Math.PI / 2, 0, 0]); b.add('c', CYL, '#3e8c86', [dx, 4.6, 2.57], [0.22, 0.04, 0.22], [Math.PI / 2, 0, 0]); }
  b.box('c', '#c9c2b2', [0, 1.4, 4.6], [10, 2.8, 4]);
  b.box('c', '#5a8fa8', [0, 1.3, 6.62], [8.4, 1.5, 0.06]);
  out.push(...b.meshes({c: lookToon({vertexColors: true})}));
  return out;
}

// ---------------- CITY + DECK (static) ----------------
export const TaipeiSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const sky = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 16), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(20, -12, 0); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(340, 340), lookToon({map: paveTex()})); gr.rotation.x = -Math.PI / 2; gr.position.x = 20; gr.receiveShadow = true; out.push(gr);
  const b = new Build(); const CYL8 = new THREE.CylinderGeometry(1, 1, 1, 12), CONE = new THREE.ConeGeometry(1, 1, 9);
  // plaza: green planters, a path to the tower
  b.box('c', '#b9b0a0', [0, 0.008, -4], [5, 0.016, 20]);
  for (const x of [-7, 7]) for (const z of [-2, 4]) { b.box('c', '#8f8678', [x, 0.25, z], [3.2, 0.5, 1.8]); b.box('c', '#5c9a48', [x, 0.52, z], [3.0, 0.06, 1.6]); }
  // hills far behind
  for (let i = 0; i < 9; i++) { const x = -70 + i * 18 + hash(i) * 6, s = 18 + hash(i + 4) * 12; b.add('c', new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), i % 2 ? '#6f9a72' : '#7ea67c', [x, 0, -95 - hash(i + 2) * 10], [s, s * 0.55, 10]); }
  const meshes = b.meshes({c: lookToon({vertexColors: true})}); out.push(...meshes);
  // low city blocks left and right (never in front of the tower)
  const BT = [blockTex('tb1', '#d8cdb8', '#7d98a8'), blockTex('tb2', '#b9c3c8', '#5d7888'), blockTex('tb3', '#e2d6c2', '#8aa0a8')];
  for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, x = side * (12 + (i >> 1) * 5.5 + hash(i) * 2), z = -22 - hash(i + 7) * 16, h = 6 + hash(i + 3) * 9, wd = 4 + hash(i + 5) * 2.5;
    const m = new THREE.Mesh(BOX, lookToon({map: BT[i % 3]})); m.position.set(x, h / 2, z); m.scale.set(wd, h, 4.5); m.castShadow = true; m.receiveShadow = true; out.push(m);
    const r = new THREE.Mesh(BOX, cm('#8d8478')); r.position.set(x, h + 0.15, z); r.scale.set(wd + 0.3, 0.3, 4.8); out.push(r); }
  // the tower
  const tg = new THREE.Group(); tg.position.set(...TOWER); void tg;
  // ---- the DECK ----
  const d = new Build();
  d.box('c', '#9a9188', [CX, 0.015, 3.5], [32, 0.05, 28]);                                 // floor
  d.box('c', '#7d756c', [CX, 0.045, PIVOT[2]], [8, 0.012, 8]);                              // darker square under the damper
  d.box('c', '#4a5560', [CX, 0.4, WALL_Z], [32, 0.8, 0.5]);                                 // window sill
  d.box('c', '#4a5560', [CX, 9.4, WALL_Z], [32, 0.6, 0.5]);                                 // window head
  for (let i = -6; i <= 6; i++) d.box('c', '#4a5560', [CX + i * 2.6, 4.9, WALL_Z + 0.05], [0.22, 9.2, 0.36]);   // mullions
  for (const s of [-1, 1]) d.box('c', '#d9d2c4', [CX + s * 15.2, 5, -1.5], [0.6, 10, 18]);   // side walls (far out)
  // the damper base: a yellow ring platform + 8 piston anchors, the cable anchor at the top
  d.add('c', CYL8, '#e8b434', [CX, 0.25, PIVOT[2]], [2.6, 0.5, 2.6]);
  d.add('c', CYL8, '#4a4a52', [CX, 0.52, PIVOT[2]], [2.2, 0.06, 2.2]);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + Math.PI / 8; d.add('c', CYL8, '#3a3a42', [CX + Math.cos(a) * 2.1, 0.7, PIVOT[2] + Math.sin(a) * 2.1], [0.2, 0.36, 0.2]); }
  // rail in front: posts + top bar + glass panels (flat colour)
  for (let i = -7; i <= 7; i++) d.box('c', '#3e4650', [CX + i * 1.1, 0.5, RAIL_Z], [0.07, 1.0, 0.07]);
  d.box('c', '#3e4650', [CX, 1.02, RAIL_Z], [15.6, 0.08, 0.1]);
  out.push(...d.meshes({c: lookToon({vertexColors: true})}));
  const ceil = new Build(); ceil.box('c', '#5c6670', [CX, 10.1, -1.5], [32, 0.6, 18]); ceil.box('c', '#3a3f46', [CX, 9.6, PIVOT[2]], [3.2, 0.6, 3.2]);
  out.push(...ceil.meshes({c: lookToon({vertexColors: true})}, false));
  const gl = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({color: lookColor('#bfe0ea'), transparent: true, opacity: 0.22, depthWrite: false})); gl.position.set(CX, 0.5, RAIL_Z + 0.02); gl.scale.set(15.4, 0.9, 1); out.push(gl);
  const vw = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({map: viewTex(), fog: false})); vw.position.set(CX, 4.9, WALL_Z - 3.0); vw.scale.set(34, 11, 1); out.push(vw);
  return out;
}} />;
const TowerStatic: React.FC = () => <Prims make={towerMeshes} />;

// ---------------- story props ----------------
export type TaipeiFx = {t: number;
  sway?: number; xray?: number; xa?: number;           // city tower sway (rad), x-ray window (0..1), x-ray ball angle
  storm?: number; rainCity?: number; rainDeck?: number; // storm darkness, rain
  ba?: number; drop?: number;                          // deck ball swing angle, drop-in (0 = up out of frame, 1 = hanging)
  gauge?: number; gk?: number; ruler?: number; marker?: number; wind?: number; back?: number;
  giant?: number; saves?: number; m508?: number; typh?: number; tonnes?: number; windc?: number; ballc?: number; less?: number;
  meter?: number; record?: number; would?: number};

/** cylinder between two points */
const Rod: React.FC<{a: V3; b: V3; r: number; col: string}> = ({a, b, r, col}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={CYL} material={cm(col)} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} scale={[r, L, r]} />;
};

export const TaipeiFX: React.FC<{fx: TaipeiFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = h * (0.05 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 1.1); sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = h * 0.4 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const RED = '#d0202a', GRN = '#1f8a4a', CREAM = '#f3e9d2', YEL = '#ffe8a8', DARK = '#2e3a4a';
  const storm = fx.storm ?? 0;
  // ---- storm sky (a second dome fading in) ----
  if (storm > 0.01) els.push(<mesh key="stsky" position={[20, -12, 0]} renderOrder={-1}><sphereGeometry args={[165, 32, 16]} />
    <meshBasicMaterial map={stormTex()} side={THREE.BackSide} transparent opacity={Math.round(cl(storm) * 20) / 20} depthWrite={false} fog={false} /></mesh>);
  // ---- the city tower (sways as one piece about its base; the x-ray window rides on it) ----
  if (fx.sway !== undefined) {
    const xk = fx.xray ?? 0, xa = fx.xa ?? 0, FZ = 2.55;
    els.push(<group key="tower" position={TOWER} rotation={[0, 0, -fx.sway]}>
      <TowerStatic />
      {xk > 0.01 && <group position={[0, XRAY_Y, FZ]} scale={[pop(xk), pop(xk), 1]}>
        <mesh geometry={DISC} material={cm('#1d2a3a')} scale={[1.55, 1.55, 1]} />
        <mesh geometry={RING} material={cm('#ffcf3a')} position={[0, 0, 0.03]} scale={[1.75, 1.75, 1]} />
        <mesh geometry={BOX} material={cm('#8a96a0')} position={[0, 1.08, 0.05]} scale={[0.9, 0.12, 0.05]} />
        <group position={[0, 1.02, 0.08]} rotation={[0, 0, xa]}>
          {[-0.12, 0.12].map((dx) => <mesh key={dx} geometry={BOX} material={cm('#c9d2d8')} position={[dx, -0.6, 0]} scale={[0.04, 1.2, 0.02]} />)}
          <mesh geometry={SPH} material={cm('#f0c24a')} position={[0, -1.3, 0.1]} scale={[0.5, 0.5, 0.2]} />
        </group>
      </group>}
    </group>);
    // palms on the plaza (bend in the storm, sway a little always)
    const palms: V3[] = [[-6.4, 0, -0.6], [6.6, 0, -0.4], [-9.5, 0, 5.2], [9.8, 0, 6.0], [-5.2, 0, -9], [5.6, 0, -8.6]];
    palms.forEach((p, i) => {
      const bend = 0.04 * Math.sin(t * 1.3 + i) + storm * (0.32 + 0.08 * Math.sin(t * 4.2 + i * 1.7));
      const segs: React.ReactNode[] = []; let x = 0, y = 0, a = 0;
      for (let k = 0; k < 4; k++) { a += bend / 4 * (k + 1) * 0.6; const L = 1.35, nx = x + Math.sin(a) * L, ny = y + Math.cos(a) * L;
        segs.push(<Rod key={k} a={[x, y, 0]} b={[nx, ny, 0]} r={0.16 - k * 0.02} col="#8a6a44" />); x = nx; y = ny; }
      for (let j = 0; j < 7; j++) { const ang = j / 7 * Math.PI * 2, droop = 0.55 + storm * 0.25;
        segs.push(<mesh key={'f' + j} geometry={SPH} material={cm(j % 2 ? '#3f8a3c' : '#4f9a46')} position={[x + Math.cos(ang) * 0.9 + storm * 0.7, y - 0.25 - droop * 0.2, Math.sin(ang) * 0.9]}
          rotation={[Math.sin(ang) * droop, 0, -Math.cos(ang) * droop - bend * 1.2]} scale={[1.1, 0.12, 0.34]} />); }
      els.push(<group key={'palm' + i} position={p}>{segs}</group>);
    });
  }
  // ---- rain ----
  const rain = (key: string, k: number | undefined, x0: number, x1: number, y1: number, z0: number, z1: number, n: number) => {
    if (!k || k < 0.01) return;
    for (let i = 0; i < n; i++) { const u = (t * 1.6 + hash(i * 3 + 1)) % 1, y = y1 * (1 - u), x = x0 + (x1 - x0) * hash(i * 7 + 2) + 2.2 * u, z = z0 + (z1 - z0) * hash(i * 11 + 5);
      els.push(<mesh key={key + i} geometry={BOX} material={fm('#e4eef6', 0.6 * k)} position={[x, y, z]} rotation={[0, 0, 0.3]} scale={[0.035, 0.9, 0.035]} />); }
  };
  rain('rc', fx.rainCity, -12, 12, 14, -10, 5, 90);
  if ((fx.rainDeck ?? 0) > 0.01) els.push(<mesh key="wgrey" geometry={PLANE} position={[CX, 4.9, WALL_Z - 2.9]} scale={[34, 11, 1]}><meshBasicMaterial map={viewTex()} color={storm > 0.6 ? '#6f7884' : '#9aa3ad'} fog={false} /></mesh>);
  rain('rd', fx.rainDeck, CX - 16, CX + 14, 9.6, WALL_Z - 2.6, WALL_Z - 0.6, 110);
  // ---- the deck ball: pendulum about PIVOT, drops in on its cables ----
  if (fx.ba !== undefined) {
    const a = fx.ba, dk = fx.drop ?? 1, lift = 6.5 * (1 - sm(dk)) - (dk < 1 ? 0 : 0) + (dk > 0.6 && dk < 1 ? -0.18 * Math.sin(Math.PI * (dk - 0.6) / 0.4) : 0);
    const L = CABLE_L, bx = PIVOT[0] + Math.sin(a) * L, by = PIVOT[1] - Math.cos(a) * L + lift, bz = PIVOT[2];
    // cables (a bundle of 4) from the anchor to the top of the ball
    for (const [dx, dz] of [[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]] as [number, number][]) {
      const top: V3 = [PIVOT[0] + dx, PIVOT[1] + 0.2, PIVOT[2] + dz], bot: V3 = [bx + dx * 0.6 + Math.sin(a) * -BALL_R * 0.9 * 0, by + BALL_R * 0.92, bz + dz * 0.6];
      els.push(<Rod key={'cab' + dx + dz} a={top} b={bot} r={0.06} col="#aeb8be" />); }
    els.push(<mesh key="ball" geometry={SPH} material={tm(ballTex(), 'tball')} position={[bx, by, bz]} rotation={[0, 0, a]} scale={[BALL_R, BALL_R, BALL_R]} castShadow />);
    els.push(<mesh key="ballcap" geometry={CYL} material={cm('#6a6a72')} position={[bx - Math.sin(a) * (BALL_R + 0.05), by + Math.cos(a) * (BALL_R + 0.05) * 0.98, bz]} rotation={[0, 0, a]} scale={[0.6, 0.18, 0.6]} />);
    // hydraulic pistons from the base anchors to the lower half of the ball (only once it hangs)
    if (dk > 0.98) for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + Math.PI / 8;
      const A: V3 = [CX + Math.cos(an) * 2.1, 0.85, PIVOT[2] + Math.sin(an) * 2.1];
      const B: V3 = [bx + Math.cos(an) * BALL_R * 0.62, by - BALL_R * 0.72, bz + Math.sin(an) * BALL_R * 0.62];
      const M: V3 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
      els.push(<Rod key={'ps' + i} a={A} b={M} r={0.11} col="#3a3a42" />, <Rod key={'pr' + i} a={M} b={B} r={0.05} col="#c9d2d8" />); }
    // floor ruler + a marker that follows the ball (record)
    const rk = fx.ruler ?? 0; if (rk > 0.01) { const z = PIVOT[2] + 3.0, s = pop(rk);
      els.push(<mesh key="ruler" geometry={PLANE} material={tm(rulerTex(), 'truler')} position={[CX, 0.06, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[4.2 * s, 0.34, 1]} />);
      els.push(<group key="marker" position={[bx, 0.45 + 0.08 * Math.abs(Math.sin(t * 6)), z]} scale={[s, s, s]}>
        <mesh geometry={CONE3} material={cm(RED)} rotation={[0, 0, Math.PI]} scale={[0.22, 0.4, 0.22]} /></group>); }
    // sway gauge next to the engineer (less): a tall frame, the red bar eases down to 60 %, turns green
    const gk = fx.gk ?? 0; if (gk > 0.01) { const s = pop(gk), lv = fx.gauge ?? 1, gx = CX - 5.0, gz = 0.6, H = 3.0;
      const col = lv > 0.8 ? '#d0202a' : lv > 0.68 ? '#e8962a' : '#1f8a4a';
      els.push(<group key="gauge" position={[gx, 0, gz]} scale={[s, s, s]}>
        <mesh geometry={BOX} material={cm('#3e4650')} position={[0, 0.25, 0]} scale={[1.0, 0.5, 0.6]} />
        <mesh geometry={BOX} material={cm(CREAM)} position={[0, 0.5 + H / 2, 0]} scale={[0.8, H + 0.12, 0.12]} />
        <mesh geometry={BOX} material={cm(col)} position={[0, 0.56 + H * lv / 2, 0.08]} scale={[0.56, H * lv, 0.06]} />
        <mesh geometry={BOX} material={cm(INK)} position={[0, 0.56 + H * 0.6, 0.12]} scale={[0.78, 0.05, 0.02]} />
      </group>); }
  }
  // ---- arrows: wind (pushes the tower) and ball (swings back), near the x-ray window ----
  const arrow = (key: string, k: number | undefined, P: V3, dir: number, col: string, len: number) => {
    if (!k || k < 0.01) return; const s = pop(k), b = 0.25 * Math.sin(t * 7);
    els.push(<group key={key} position={[P[0] + dir * b, P[1], P[2]]} scale={[s * dir, s, s]}>
      <mesh geometry={BOX} material={cm(col)} position={[len / 2 - 0.4, 0, 0]} scale={[len, 0.42, 0.1]} />
      <mesh geometry={CONE3} material={cm(col)} position={[len + 0.1, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={[0.6, 1.0, 0.1]} />
    </group>);
  };
  arrow('windA', fx.wind, [TOWER[0] - 7.4, XRAY_Y + 1.6, TOWER[2] + 4], 1, '#5aa0d8', 3.2);
  arrow('backA', fx.back, [TOWER[0] + 7.4, XRAY_Y + 1.0, TOWER[2] + 4], -1, '#f0b030', 3.2);
  // ---- cards ----
  tag('giant', fx.giant, [TOWER[0], XRAY_Y - 3.9, TOWER[2] + 4.5], [['GIANT BALL?', '#ffffff', 160]], RED, 6.6, 1.75, -0.04);
  tag('saves', fx.saves, [CX + 3.3, 6.9, -1.2], [['SAVES IT', '#ffffff', 170]], GRN, 3.0, 0.85, 0.04);
  tag('m508', fx.m508, [1.0, 3.5, 0.6], [['508 METERS', INK, 160]], YEL, 3.6, 0.95, -0.03);
  tag('typh', fx.typh, [1.0, 3.6, 0.6], [['TYPHOONS', '#ffffff', 170]], DARK, 3.4, 0.95, 0.04);
  tag('tonnes', fx.tonnes, [CX + 3.4, 6.7, -1.2], [['660 TONNES', INK, 160]], YEL, 3.4, 0.95, -0.04);
  tag('windc', fx.windc, [TOWER[0] - 4.4, XRAY_Y + 3.7, TOWER[2] + 4.5], [['WIND', '#ffffff', 190]], '#2f6f9a', 3.6, 1.3, -0.05);
  tag('ballc', fx.ballc, [TOWER[0] + 4.4, XRAY_Y + 3.7, TOWER[2] + 4.5], [['BALL', INK, 190]], YEL, 3.6, 1.3, 0.05);
  tag('less', fx.less, [CX - 2.7, 4.6, 0.6], [['40% LESS', '#ffffff', 170]], GRN, 2.6, 0.75, 0.04);
  tag('meter', fx.meter, [CX + 1.7, 6.4, -1.0], [['1 METER!', '#ffffff', 170]], RED, 2.6, 0.8, -0.04);
  tag('record', fx.record, [CX - 1.6, 7.5, -1.2], [['RECORD', INK, 170]], YEL, 2.6, 0.8, 0.04);
  tag('would', fx.would, [CX + 0.1, 6.9, -0.6], [['WOULD YOU?', '#ffffff', 170]], RED, 3.4, 0.95, -0.04);
  void DISC; void sm;
  return <>{els}</>;
};

/** the engineer's clipboard */
export function clipNode(): React.ReactNode {
  return <group position={[0.03, 0.04, 0]}><mesh geometry={BOX} material={cm('#8a5a34')} scale={[0.2, 0.26, 0.015]} /><mesh geometry={BOX} material={cm('#f4ead6')} position={[0, -0.01, 0.009]} scale={[0.17, 0.2, 0.003]} /></group>;
}
/** a tourist's phone */
export function phoneNode(): React.ReactNode {
  return <group position={[0.02, 0.06, 0]}><mesh geometry={BOX} material={cm('#2a2a33')} scale={[0.05, 0.13, 0.012]} /><mesh geometry={BOX} material={cm('#5aa0d8')} position={[0, 0, 0.007]} scale={[0.04, 0.11, 0.002]} /></group>;
}
