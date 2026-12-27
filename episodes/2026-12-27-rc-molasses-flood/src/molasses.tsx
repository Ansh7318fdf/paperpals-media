// "The Great Molasses Flood" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the harbour lot with the molasses TANK at the west end of the street, the Harvard LAB (2016), and the story props
// driven by stage().fx: tank paint + leaks, the burst (shell plates fold out, rivets fly, jets), the WAVE (extruded crest with a
// curl lip, froth, riding debris, splashes, speed lines), the low flood (thick in the cold, thin in summer), snow, the street
// thermometer, the lab model, cards.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {TANK, TANK_R, TANK_H, Z0, Z1, LAB, BENCH, BENCH_W, BENCH_D, BENCH_H, LADDER, THERMO, type V3} from './molasses_data';

// ---- cast: dock worker (man), painter (rancher in overalls), Harvard scientists in white-ish lab coats (woman, goldman)
LOOKS.rancher = {...LOOKS.rancher, hat: 'cap', hatCol: '#4a4a58', outfit: 'overalls', main: '#e9dcc0', second: '#6a8aa8', accent: '#c8432a'} as any;
LOOKS.woman = {...LOOKS.woman, hat: undefined, outfit: 'suit', main: '#e6e9ec', second: '#3f6a8a', accent: '#2f6f73', pants: '#3d4a66', glasses: true} as any;
LOOKS.goldman = {...LOOKS.goldman, hat: undefined, apron: false, outfit: 'suit', main: '#e6e9ec', second: '#8a3a3a', accent: '#8a3a3a', pants: '#3d4a66', glasses: true} as any;

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const FZ0 = 8.4, FZ1 = 18.0;   // the road between the curbs
const MOL = '#3a1e0e', MOL2 = '#5a3218', MOL3 = '#24120a';
const PLANE = new THREE.PlaneGeometry(1, 1), BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 16, 12), CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const CONE3 = new THREE.ConeGeometry(1, 1, 3), DISC = new THREE.CircleGeometry(1, 40);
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
/** molasses browns bypass the look's value floor (it lifts every dark brown to rust orange): raw toon colour */
const RAW = new Set<string>([MOL, MOL2, MOL3]);
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { if (RAW.has(c)) { const t = lookToon({}); t.color = new THREE.Color(c); m = t; } else m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const cmD = (c: string) => { let m = MAT.get('d' + c); if (!m) { m = lookToon({color: c, side: THREE.DoubleSide}); MAT.set('d' + c, m); } return m; };
/** flat transparent (no ink, no light): snow flakes, storm dome, glass */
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
/** tank shell: riveted steel plates; base colour grey (before 1918) or brown (painted) */
const tankTex = (brown: boolean) => { const t = card(brown ? 'ttankB' : 'ttankG', 512, 256, (g, w, h) => {
  g.fillStyle = brown ? '#4a382c' : '#8f979c'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 6; r++) { const y = r * h / 6; g.fillStyle = brown ? '#5a3a24' : '#767e84'; g.fillRect(0, y, w, 4);
    for (let x = 6; x < w; x += 16) { g.fillStyle = brown ? '#2e221a' : '#5f666c'; g.beginPath(); g.arc(x, y + 9, 2.6, 0, 7); g.fill(); } }
  for (let c = 0; c < 8; c++) { g.fillStyle = brown ? '#3a2c22' : '#767e84'; g.fillRect(c * w / 8 + ((c % 2) * 20), 0, 3, h); }
}); t.wrapS = THREE.RepeatWrapping; t.repeat.set(3, 1); return t; };
const boardTex = () => card('tboard', 900, 560, (g, w, h) => {
  // lab chalkboard: a temperature axis and a viscosity curve (cold -> thick), a snowflake and a sun, no words
  g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a44'; g.lineWidth = 30; g.strokeRect(0, 0, w, h);
  g.strokeStyle = '#e8e4d4'; g.lineWidth = 8; g.beginPath(); g.moveTo(140, 90); g.lineTo(140, 470); g.lineTo(800, 470); g.stroke();
  g.strokeStyle = '#f2c23a'; g.lineWidth = 12; g.beginPath(); g.moveTo(170, 110); g.bezierCurveTo(300, 380, 450, 430, 780, 445); g.stroke();
  const flake = (x: number, y: number) => { g.strokeStyle = '#9fd0ee'; g.lineWidth = 7; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; g.beginPath(); g.moveTo(x - 34 * Math.cos(a), y - 34 * Math.sin(a)); g.lineTo(x + 34 * Math.cos(a), y + 34 * Math.sin(a)); g.stroke(); } };
  flake(200, 520); g.fillStyle = '#f2a23a'; g.beginPath(); g.arc(760, 520, 26, 0, 7); g.fill();
});
const snowTex = () => { const t = card('tsnow', 256, 256, (g, w, h) => {
  g.fillStyle = '#dfe6ec'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? '#cfd8e0' : '#e8edf1'; g.beginPath(); g.ellipse(hash(i) * w, hash(i + 9) * h, 8 + hash(i + 3) * 18, 4 + hash(i + 5) * 6, 0, 0, 7); g.fill(); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 3); return t; };

// ---------------- static: harbour lot (around the tank), the LAB ----------------
const LAB_H = 9;
export const MolassesSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const b = new Build();
  b.box('c', '#a59a88', [-76, 0.01, 13], [68, 0.02, 60]);                                  // packed-earth harbour lot west of the street
  b.box('c', '#5f8fa8', [-116, 0.012, 13], [16, 0.02, 90]);                                // harbour water far west
  for (const z of [-6, 32]) { b.box('c', '#8a5a3a', [-66, 2.6, z], [14, 5.2, 8]); b.box('c', '#5a4a44', [-66, 5.35, z], [14.6, 0.3, 8.6]); }   // brick warehouses either side
  for (let i = 0; i < 9; i++) b.box('c', '#6a4a30', [-48 + i * 0.01, 0.6, -0.5 + i * 3.4 + 0.0], [0.18, 1.2, 0.18]);   // fence posts (north side of the lot)
  // barrels by the tank
  for (let i = 0; i < 5; i++) b.add('c', CYL, i % 2 ? '#8a5a34' : '#7a4a2a', [-51.5 - (i % 3) * 0.9, 0.45, 4.2 + Math.floor(i / 3) * 0.95], [0.38, 0.9, 0.38]);
  // ---- the LAB ----
  const {x0, x1, h} = LAB, cx = (x0 + x1) / 2;
  b.box('c', '#9aa6a2', [cx, 0.015, 4], [x1 - x0 + 2, 0.03, 10]);                          // floor
  b.box('c', '#e2d8c0', [cx, LAB_H / 2, -0.15], [x1 - x0 + 8, LAB_H, 0.3]); b.box('c', '#b9ae96', [cx, 0.3, 0.02], [x1 - x0 + 8, 0.6, 0.06]);                            // back wall
  for (const s of [-1, 1]) b.box('c', '#d6ccb4', [cx + s * ((x1 - x0) / 2 + 4), LAB_H / 2, 3.5], [0.3, LAB_H, 7.4]); void h;   // side walls
  b.box('c', '#8a6a4a', [BENCH[0], BENCH_H - 0.05, BENCH[2]], [BENCH_W, 0.1, BENCH_D]);   // bench top
  b.box('c', '#6a7a86', [BENCH[0], (BENCH_H - 0.1) / 2, BENCH[2]], [BENCH_W - 0.2, BENCH_H - 0.1, BENCH_D - 0.15]);   // bench cabinet
  b.box('c', '#7a6048', [cx + 3.6, 2.6, 0.18], [2.6, 0.08, 0.36]);                         // shelf
  for (let i = 0; i < 5; i++) b.add('c', CYL, ['#5aa0d8', '#e8b434', '#7ab87a', '#d0607a', '#5aa0d8'][i], [cx + 2.6 + i * 0.48, 2.82, 0.2], [0.09, 0.36, 0.09]);   // flasks
  out.push(...b.meshes({c: lookToon({vertexColors: true})}));
  const bd = new THREE.Mesh(PLANE, lookToon({map: boardTex()})); bd.position.set(cx - 1.6, 2.4, 0.02); bd.scale.set(3.4, 2.1, 1); out.push(bd);
  return out;
}} />;

// ---------------- the wave profile (unit size: x 0..1 back->front, y 0..1), extruded across the street ----------------
const WAVE_GEO = (() => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[0, 0], [0, 0.16], [0.35, 0.24], [0.6, 0.42], [0.78, 0.7], [0.88, 0.92], [0.96, 1.0], [1.04, 0.96], [1.08, 0.86], [1.03, 0.8], [0.98, 0.84], [0.95, 0.66], [0.99, 0.36], [1.05, 0.12], [1.1, 0]];
  s.moveTo(...P[0]); for (const p of P.slice(1)) s.lineTo(...p); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false, curveSegments: 4}); g.computeVertexNormals(); return g;
})();

// ---------------- story props ----------------
export type MolFx = {t: number;
  tank?: number;                 // draw the tank (always 1 on the street)
  paint?: number;                // 0 = grey with leaks, 1 = painted brown (leak shot: painted height grows top-down)
  leak?: number;                 // brown streaks growing down the tank (0..1)
  shake?: number;                // tank shake amplitude
  burst?: number;                // 0..1 the burst (plates fold out, rivets fly, jets)
  waveX?: number; waveH?: number; waveL?: number; // wave front x, crest height, length
  flood?: number; floodX0?: number; floodX1?: number; visc?: number; // low flood height, extent, viscosity (0 thin .. 1 thick)
  snow?: number; grey?: number;  // snow (ground + flakes), grey winter dome
  thermo?: number; temp?: number; // thermometer pop-in, level 0 (cold) .. 1 (hot)
  speed?: number;                // speed lines in front of the wave
  lab?: number; fill?: number;   // lab model: tray fill length 0..1, its cold flag uses visc
  // cards
  deadly?: number; boston?: number; feet?: number; mph?: number; leaked?: number; paintc?: number; harvard?: number; killer?: number;
  coldc?: number; glue?: number; summer?: number};

const Rod: React.FC<{a: V3; b: V3; r: number; col: string}> = ({a, b, r, col}) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return <mesh geometry={CYL} material={cm(col)} position={A.clone().add(B).multiplyScalar(0.5)} quaternion={q} scale={[r, L, r]} />;
};

export const MolassesFX: React.FC<{fx: MolFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03, ry = 0) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = h * (0.05 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 1.1); sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = h * 0.4 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, ry, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const RED = '#c8202a', CREAM = '#f3e9d2', YEL = '#ffe8a8', DARK = '#2e3a4a', BLUE = '#2f5f9a';

  // ---- winter: grey dome + snow ground + flakes ----
  const grey = fx.grey ?? 0, snow = fx.snow ?? 0;
  if (grey > 0.01) els.push(<mesh key="gdome" position={[0, -12, 13]} renderOrder={-1}><sphereGeometry args={[160, 32, 16]} />
    <meshBasicMaterial color={lookColor('#8f9aa6')} side={THREE.BackSide} transparent opacity={Math.round(cl(grey) * 20) / 20} depthWrite={false} fog={false} /></mesh>);
  if (snow > 0.01) {
    els.push(<mesh key="snowg" geometry={PLANE} material={tm(snowTex(), 'tsnow')} position={[0, 0.035, 13]} rotation={[-Math.PI / 2, 0, 0]} scale={[90, Z1 - Z0 + 0.6, 1]} />);
    for (let i = 0; i < 140; i++) { const u = (t * 0.22 + hash(i * 3 + 1)) % 1, y = 8 * (1 - u), x = -8 + 18 * hash(i * 7 + 2) + 0.6 * Math.sin(t * 1.3 + i), z = 4.6 + 6.5 * hash(i * 11 + 5);
      els.push(<mesh key={'fl' + i} geometry={SPH} material={fm('#f2f5f8', 0.85 * snow)} position={[x, y, z]} scale={[0.04, 0.04, 0.04]} />); }
  }

  // ---- the tank ----
  if (fx.tank) {
    const [tx, , tz] = TANK, R = TANK_R, H = TANK_H, sh = fx.shake ?? 0, bu = fx.burst ?? 0;
    const jx = sh * 0.12 * Math.sin(t * 47), jz = sh * 0.1 * Math.sin(t * 39 + 1);
    const paint = fx.paint ?? 1, fold = sm(cl((bu - 0.25) / 0.6));
    const brownM = tm(tankTex(true), 'ttankB'), greyM = tm(tankTex(false), 'ttankG');
    // 4 shell plates (quarter arcs) that fold outward about their base when the tank bursts
    for (let i = 0; i < 4; i++) {
      const th0 = i * Math.PI / 2 + Math.PI / 4, mid = th0 + Math.PI / 4, ang = fold * (0.55 + 0.25 * hash(i + 2));
      const geo = new THREE.CylinderGeometry(R, R, H, 14, 1, true, th0, Math.PI / 2); geo.translate(0, H / 2, 0);
      // fold about the base edge: rotate around the horizontal axis tangent to the arc at its middle
      const ax = new THREE.Vector3(Math.cos(mid), 0, -Math.sin(mid)), cx = Math.sin(mid) * R, cz = Math.cos(mid) * R;
      const q = new THREE.Quaternion().setFromAxisAngle(ax, ang);
      const p = new THREE.Vector3(-cx, 0, -cz).applyQuaternion(q).add(new THREE.Vector3(cx, 0, cz));
      els.push(<mesh key={'plate' + i} geometry={geo} material={paint >= 0.999 ? brownM : greyM} position={[tx + p.x + jx, p.y, tz + p.z + jz]} quaternion={q} castShadow />);
    }
    // painted part (leak shot): a slightly larger arc on the east face, growing top-down
    if (paint > 0.001 && paint < 0.999) { const ph = H * paint;
      const geo = new THREE.CylinderGeometry(R + 0.03, R + 0.03, 1, 14, 1, true, Math.PI / 2 - 0.62, 1.24);
      els.push(<mesh key="paint" geometry={geo} material={brownM} position={[tx, H - ph / 2, tz]} scale={[1, ph, 1]} />); }
    // roof cone (lifts and tumbles on the burst)
    const lift = bu * 6 + bu * bu * 4;
    els.push(<mesh key="roof" position={[tx + jx - bu * 7, H + 0.9 + lift * 0.7, tz + jz + bu * 2]} rotation={[bu * 0.6, 0, -bu * 0.9]} scale={[R + 0.3, 1.8, R + 0.3]} castShadow>
      <coneGeometry args={[1, 1, 18]} /><primitive object={paint >= 0.999 ? cm('#3a2c22') : cm('#767e84')} attach="material" /></mesh>);
    // molasses inside (visible once the plates open), dropping as it pours out
    if (bu > 0.2) els.push(<mesh key="inmol" geometry={CYL} material={cm(MOL)} position={[tx, (H - 1) * (1 - sm(cl((bu - 0.3) / 0.7))) * 0.5 + 0.3, tz]} scale={[R * 0.97, Math.max(0.6, (H - 1) * (1 - sm(cl((bu - 0.3) / 0.7)))), R * 0.97]} />);
    // rivets flying out on the burst
    if (bu > 0.05 && bu < 1) for (let i = 0; i < 26; i++) { const a = hash(i) * Math.PI * 2, u = cl((bu - 0.05) / 0.6), sp = 6 + hash(i + 4) * 8, y0 = 1 + hash(i + 7) * (H - 2);
      els.push(<mesh key={'rv' + i} geometry={SPH} material={cm('#3a3a42')} position={[tx + Math.cos(a) * (R + sp * u), y0 + 5 * u - 9 * u * u, tz + Math.sin(a) * (R + sp * u)]} scale={[0.16, 0.16, 0.16]} />); }
    // brown jets from the cracks on the east face (start of the burst)
    if (bu > 0.02) for (let i = 0; i < 3; i++) { const u = sm(cl(bu / 0.35)), a = (i - 1) * 0.5, y = 2.5 + i * 2.6, L = 1.5 + 6 * u, dx = Math.cos(a), dz = Math.sin(a);
      const A: V3 = [tx + dx * R, y, tz + dz * R], B: V3 = [tx + dx * (R + L), y - L * 0.45, tz + dz * (R + L)];
      els.push(<Rod key={'jet' + i} a={A} b={B} r={0.35 + 0.3 * u} col={MOL2} />); }
    // leaks: dark streaks running down the east face + drops + a puddle at the foot
    const lk = fx.leak ?? 0; if (lk > 0.01) for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.17, y0 = 3 + hash(i + 1) * 6, L = Math.min(y0, (1.5 + hash(i + 3) * 4) * sm(cl(lk * 1.4 - i * 0.07)));
      const x = tx + Math.cos(a) * (R + 0.06), z = tz + Math.sin(a) * (R + 0.06);
      if (L > 0.05) els.push(<mesh key={'lk' + i} geometry={BOX} material={cm(MOL3)} position={[x, y0 - L / 2, z]} rotation={[0, -a, 0]} scale={[0.05, L, 0.22]} />);
      const u = (t * 0.9 + hash(i + 5)) % 1; els.push(<mesh key={'dr' + i} geometry={SPH} material={cm(MOL)} position={[x + 0.12, (y0 - L) * (1 - u * u), z]} scale={[0.1, 0.14, 0.1]} />);
    }
    if (lk > 0.01) els.push(<mesh key="puddle" geometry={DISC} material={cm(MOL3)} position={[tx + R + 0.6, 0.05, tz]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.4 * sm(lk), 3.2 * sm(lk), 1]} />);
    // the painter's ladder + bucket (leak shot only)
    if (paint > 0.001 && paint < 0.999) { const [lx, , lz] = LADDER;
      for (const dz of [-0.28, 0.28]) els.push(<Rod key={'lad' + dz} a={[lx + 0.35, 0, lz + dz]} b={[tx + R + 0.15, 4.6, lz + dz]} r={0.05} col="#8a6a44" />);
      for (let k = 1; k < 8; k++) { const u = k / 8; els.push(<mesh key={'rung' + k} geometry={BOX} material={cm('#8a6a44')} position={[lx + 0.35 + (tx + R + 0.15 - lx - 0.35) * u, 4.6 * u, lz]} scale={[0.06, 0.06, 0.56]} />); }
      els.push(<mesh key="bucket" geometry={CYL} material={cm('#7a7a82')} position={[lx + 0.9, 0.22, lz - 0.8]} scale={[0.22, 0.44, 0.22]} />,
        <mesh key="bucketp" geometry={DISC} material={cm('#3a2c22')} position={[lx + 0.9, 0.45, lz - 0.8]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.2, 0.2, 1]} />);
    }
  }

  // ---- the WAVE ----
  if (fx.waveX !== undefined) {
    const X = fx.waveX, Hc = fx.waveH ?? 8, L = fx.waveL ?? 14, D = Z1 - Z0;
    els.push(<mesh key="wave" geometry={WAVE_GEO} material={cm(MOL)} position={[X - L * 1.1, 0, Z0]} scale={[L, Hc * (1 + 0.03 * Math.sin(t * 6)), D]} castShadow />);
    // the flood behind the wave (back to the tank)
    const bx0 = TANK[0] + TANK_R, bx1 = X - L * 1.1 + 0.2; if (bx1 > bx0) els.push(<mesh key="behind" geometry={BOX} material={cm(MOL)} position={[(bx0 + bx1) / 2, Hc * 0.08, (Z0 + Z1) / 2]} scale={[bx1 - bx0, Hc * 0.16, D]} />);
    // froth along the crest + lighter streaks on the face
    for (let i = 0; i < 14; i++) { const z = Z0 + 0.6 + (D - 1.2) * i / 13, bob = 0.25 * Math.sin(t * 7 + i * 1.7);
      els.push(<mesh key={'fr' + i} geometry={SPH} material={cm(i % 2 ? MOL2 : MOL)} position={[X - L * 0.02 + 0.3 * Math.sin(t * 5 + i), Hc * 0.97 + bob, z]} scale={[0.9, 0.55 + 0.15 * Math.sin(t * 9 + i), 0.9]} />); }
    for (let i = 0; i < 5; i++) { const z = Z0 + 1.5 + i * (D - 3) / 4;
      els.push(<mesh key={'st' + i} geometry={BOX} material={cm(MOL2)} position={[X - L * 0.08, Hc * (0.45 + 0.08 * Math.sin(t * 4 + i)), z]} rotation={[0, 0, 0.5]} scale={[0.2, Hc * 0.42, 0.5]} />); }
    // splashes ahead of the front
    for (let i = 0; i < 18; i++) { const u = (t * 1.4 + hash(i)) % 1, z = Z0 + 0.5 + (D - 1) * hash(i + 11), sx = 1 + hash(i + 3) * 3;
      els.push(<mesh key={'sp' + i} geometry={SPH} material={cm(i % 3 ? MOL : MOL2)} position={[X + 0.5 + sx * u, Hc * 0.8 * (1 - u) * (0.4 + hash(i + 2)) + 4 * u * (1 - u), z]} scale={[0.32, 0.32, 0.32]} />); }
    // debris riding the crest: a barrel, a crate, a wagon wheel
    const ride = (k: number, dz: number) => [X - L * (0.12 + 0.05 * k), Hc * (0.9 + 0.05 * Math.sin(t * 3 + k)), Z0 + dz] as V3;
    els.push(<mesh key="barrel" geometry={CYL} material={cm('#8a5a34')} position={ride(0, 4.5)} rotation={[Math.PI / 2, 0, t * 4]} scale={[0.5, 1.1, 0.5]} />);
    els.push(<mesh key="crate" geometry={BOX} material={cm('#b08a54')} position={ride(1, 11)} rotation={[t * 2.2, 0.5, t * 3]} scale={[1.0, 1.0, 1.0]} />);
    els.push(<group key="wheel" position={ride(2, 15.5)} rotation={[0, 0, -t * 5]}><mesh geometry={CYL} material={cm('#6a4a2a')} rotation={[Math.PI / 2, 0, 0]} scale={[0.85, 0.1, 0.85]} />
      {[0, 1, 2, 3].map((k) => <mesh key={k} geometry={BOX} material={cm('#c8a26a')} rotation={[0, 0, k * Math.PI / 4]} position={[0, 0, 0.07]} scale={[1.5, 0.08, 0.05]} />)}</group>);
    // speed lines
    const sp = fx.speed ?? 0; if (sp > 0.01) for (let i = 0; i < 9; i++) { const u = (t * 2.5 + hash(i + 20)) % 1;
      els.push(<mesh key={'sl' + i} geometry={BOX} material={fm(CREAM, 0.75 * sp)} position={[X + 2 + 5 * u, 1.2 + hash(i + 30) * Hc * 0.8, Z0 + 2 + hash(i + 40) * (D - 4)]} scale={[2.2 * (1 - u * 0.5), 0.09, 0.09]} />); }
  }

  // ---- the low flood (cold: thick, dark, slow ripples; summer: thin, lighter, spreading) ----
  if (fx.flood !== undefined && fx.flood > 0.005) {
    const h = fx.flood, x0 = fx.floodX0 ?? -40, x1 = fx.floodX1 ?? 40, v = fx.visc ?? 0;
    const col = v > 0.5 ? MOL3 : MOL;
    els.push(<mesh key="flood" geometry={BOX} material={cm(col)} position={[(x0 + x1) / 2, 0.04 + h / 2, (FZ0 + FZ1) / 2]} scale={[x1 - x0, h, FZ1 - FZ0]} />);
    const spd = 3.2 - 2.6 * v, amp = (0.1 + 0.12 * (1 - v)) ;
    for (let i = 0; i < 30; i++) { const x = -8 + 22 * hash(i + 3), z = FZ0 + 0.6 + (FZ1 - FZ0 - 1.2) * hash(i + 17);
      if (x < x0 || x > x1) continue;
      els.push(<mesh key={'rp' + i} geometry={SPH} material={cm(v > 0.5 ? MOL : MOL2)} position={[x + (1 - v) * 0.6 * Math.sin(t * spd + i), 0.04 + h + amp * (0.3 + 0.7 * Math.abs(Math.sin(t * spd * 0.7 + i * 2.1))) - 0.05, z]} scale={[0.4 + 0.2 * hash(i), 0.1, 0.32]} />); }
  }

  // ---- the street thermometer ----
  const th = fx.thermo ?? 0; if (th > 0.01) { const s = pop(th), lv = fx.temp ?? 0.5, Ht = 2.6, col = lv < 0.4 ? '#3f7fc8' : lv < 0.65 ? '#e8962a' : '#d0202a';
    els.push(<group key="thermo" position={[THERMO[0], 0, THERMO[2]]} scale={[s, s, s]} rotation={[0, 0, 0.04 * Math.sin(t * 2.4)]}>
      <mesh geometry={BOX} material={cm('#5a4a3a')} position={[0, 0.6, -0.05]} scale={[0.14, 1.2, 0.14]} />
      <mesh geometry={BOX} material={cm(CREAM)} position={[0, 1.2 + Ht / 2, 0]} scale={[0.95, Ht + 0.6, 0.12]} />
      <mesh geometry={BOX} material={cm('#c9c2b2')} position={[0, 1.45 + Ht / 2, 0.07]} scale={[0.26, Ht, 0.03]} />
      <mesh geometry={BOX} material={cm(col)} position={[0, 1.45 + Ht * lv / 2, 0.09]} scale={[0.18, Math.max(0.05, Ht * lv), 0.03]} />
      <mesh geometry={SPH} material={cm(col)} position={[0, 1.35, 0.1]} scale={[0.26, 0.26, 0.08]} />
      {[0.2, 0.4, 0.6, 0.8].map((u) => <mesh key={u} geometry={BOX} material={cm(INK)} position={[0.25, 1.45 + Ht * u, 0.08]} scale={[0.14, 0.04, 0.02]} />)}
    </group>); }

  // ---- lab model: a glass tray "street" on the bench; brown fill flows along it ----
  if (fx.lab) { const [bx, , bz] = BENCH, y = BENCH_H + 0.01, Lt = 1.9, fl = cl(fx.fill ?? 0), v = fx.visc ?? 0;
    els.push(<mesh key="tray" geometry={BOX} material={fm('#bfe0ea', 0.35)} position={[bx - 0.2, y + 0.12, bz]} scale={[Lt, 0.24, 0.5]} />);
    els.push(<mesh key="trayb" geometry={BOX} material={cm('#8aa4ae')} position={[bx - 0.2, y + 0.01, bz]} scale={[Lt + 0.04, 0.02, 0.54]} />);
    if (fl > 0.01) els.push(<mesh key="tfill" geometry={BOX} material={cm(v > 0.5 ? MOL3 : MOL)} position={[bx - 0.2 - Lt / 2 + Lt * fl / 2, y + 0.06 + 0.03 * Math.sin(t * 4), bz]} scale={[Lt * fl, 0.1, 0.46]} />);
    els.push(<mesh key="tank_model" geometry={CYL} material={cm('#6e4a30')} position={[bx - 0.2 - Lt / 2 - 0.25, y + 0.25, bz]} scale={[0.22, 0.5, 0.22]} />);
    // a little ice pack + thermometer next to the tray
    els.push(<mesh key="ice" geometry={BOX} material={cm('#9fd0ee')} position={[bx + 1.2, y + 0.07, bz - 0.15]} rotation={[0, 0.3, 0]} scale={[0.32, 0.14, 0.22]} />);
  }

  // ---- cards ----
  tag('deadly', fx.deadly, [-6.5, 7.6, 12.6], [['DEADLY SYRUP', '#ffffff', 160]], RED, 4.8, 1.25, -0.04, 0.03, Math.PI / 2);
  tag('boston', fx.boston, [-45.6, 3.5, 12.9], [['BOSTON 1919', INK, 160]], YEL, 3.4, 0.95, 0.03, 0.03, Math.PI / 2);
  tag('feet', fx.feet, [-7.5, 9.6, 12.6], [['25 FEET TALL', INK, 160]], YEL, 4.6, 1.2, -0.04, 0.03, 1.8);
  tag('mph', fx.mph, [2.5, 6.8, 12.8], [['35 MPH', '#ffffff', 190]], RED, 3.4, 1.15, 0.05, 0.03, 1.75);
  tag('leaked', fx.leaked, [-49.2, 6.4, 11.8], [['LEAKY TANK', '#ffffff', 170]], DARK, 3.6, 1.0, -0.04, 0.03, Math.PI / 2);
  tag('paintc', fx.paintc, [-49.2, 6.4, 14.4], [['JUST PAINT IT', INK, 160]], YEL, 3.8, 1.0, 0.04, 0.03, Math.PI / 2);
  tag('harvard', fx.harvard, [100.3, 2.35, 1.6], [['HARVARD 2016', '#ffffff', 160]], '#8a1c2a', 2.6, 0.72, -0.03);
  tag('killer', fx.killer, [99.9, 2.35, 1.7], [['HIDDEN KILLER?', '#ffffff', 150]], DARK, 2.6, 0.72, 0.04);
  tag('coldc', fx.coldc, [0.9, 2.95, 10.6], [['WINTER COLD', '#ffffff', 170]], BLUE, 2.1, 0.58, -0.04);
  tag('glue', fx.glue, [2.4, 3.1, 12.9], [['THICK AS GLUE', INK, 160]], YEL, 2.8, 0.75, 0.04, 0.03, -0.15);
  tag('summer', fx.summer, [3.0, 3.2, 12.4], [['ALMOST NO ONE', INK, 160]], YEL, 3.0, 0.8, -0.03);
  void CONE3;
  return <>{els}</>;
};

/** the painter's brush (in hand) */
export function brushNode(): React.ReactNode {
  return <group position={[0.02, 0.06, 0]}><mesh geometry={BOX} material={cm('#c8a26a')} scale={[0.04, 0.26, 0.04]} /><mesh geometry={BOX} material={cm('#6e4a30')} position={[0, 0.17, 0]} scale={[0.12, 0.1, 0.05]} /></group>;
}
/** a lab beaker of molasses */
export function beakerNode(): React.ReactNode {
  return <group position={[0.02, 0.07, 0]}><mesh geometry={CYL} material={fm('#bfe0ea', 0.5)} scale={[0.06, 0.16, 0.06]} /><mesh geometry={CYL} material={cm(MOL)} position={[0, -0.03, 0]} scale={[0.055, 0.09, 0.055]} /></group>;
}
