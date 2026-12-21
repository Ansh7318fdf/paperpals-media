// "Why onions make you cry" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the ONION LAB A-frame board, a prep table with a cutting board, and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, CELL, POCKET_L, POCKET_R, KN_L, KN_R, TABLE, TABLE_W, TABLE_D, TABLE_TOP, ONION, type V3} from './onion_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 22, 16);
const CONE = new THREE.ConeGeometry(1, 1, 16), DISC = new THREE.CircleGeometry(1, 40), RING = new THREE.TorusGeometry(1, 0.035, 6, 48);
const WEDGE = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, -0.45); s.lineTo(1, 0.45); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.rotateX(-Math.PI / 2); g.translate(-0.5, 0, 0); g.computeVertexNormals(); return g; })();
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, transparent = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide, transparent, alphaTest: transparent ? 0.05 : 0}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const bm = (c: string) => { let m = MAT.get('b' + c); if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), fog: false}); MAT.set('b' + c, m); } return m; };
const GLOW = new Map<string, THREE.MeshBasicMaterial>();
const gm = (c: string, o: number) => { const q = Math.round(cl(o) * 10), k = c + q; let m = GLOW.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), transparent: true, opacity: q / 10, depthWrite: false, fog: false}); GLOW.set(k, m); } return m; };
/** toon colour that fades toward grey (quantised): the cake losing its sweetness */
const fadeM = (c: string, k: number) => { const q = Math.round(cl(k) * 8), key = 'f' + c + q; let m = MAT.get(key); if (!m) { const col = new THREE.Color(c).lerp(new THREE.Color('#b9b3ad'), q / 8 * 0.8); m = lookToon({color: '#' + col.getHexString()}); MAT.set(key, m); } return m; };

// ---------------- merged vertex-colour builder ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  addM(k: string, geo: THREE.BufferGeometry, col: string, m: THREE.Matrix4) {
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(m); const n = c.attributes.position.count, Ar = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) Ar.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(Ar, 3));
    if (c.attributes.uv1) c.deleteAttribute('uv1');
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


const CREAM = '#f3e9d2', RED = '#d0202a';
const plaque = (key: string, lines: [string, string, number][], bg = CREAM, W = 768, H = 300, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => card('pl:' + key, W, H, (g, w, h) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18, h - 18, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  const left = icon ? h * 0.9 : 0; if (icon) { g.save(); icon(g, h * 0.95, h); g.restore(); }
  const n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, w - 90 - left, size); g.fillText(t, (w + left) / 2, h * (i + 0.5) / n + 6); });
});

const NAVY = '#1f3f7a', GRN = '#1f8a4a', BLUE = '#1f5fa8', SKIN = '#c98a3e', SKIN2 = '#a86a2a', ONW = '#f4ecd6';
const ENZ = '#3b8fd9', SUL = '#f2b632', GAS = '#a9d86e', TEAR = '#5fb8ff';
/** the lab board face: cream board, ink border, a footer line */
const chartTex = () => card('ochart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 6; g.beginPath(); g.moveTo(90, 440); g.lineTo(w - 90, 440); g.stroke();
});
/** the onion cell: a big rounded box with a dashed wall (drawn on its own card so it can pop in and crack) */
const cellTex = (cracked: boolean) => card('cell' + (+cracked), 920, 600, (g, w, h) => {
  g.fillStyle = '#fbf4e2'; g.strokeStyle = '#8a5a2a'; g.lineWidth = 22;
  g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 70); g.fill(); g.stroke();
  if (cracked) { g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(w * 0.5, 14); g.lineTo(w * 0.45, h * 0.22); g.lineTo(w * 0.55, h * 0.36); g.lineTo(w * 0.47, h * 0.5);
    g.moveTo(w * 0.5, h - 14); g.lineTo(w * 0.56, h * 0.8); g.lineTo(w * 0.46, h * 0.66); g.stroke(); }
});
/** a pocket (vacuole) outline */
const pocketTex = (col: string) => card('pk' + col, 400, 400, (g, w, h) => {
  g.fillStyle = col + '33'; g.strokeStyle = col; g.lineWidth = 20; g.setLineDash([34, 18]);
  g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 16, 0, 7); g.fill(); g.stroke();
});
/** onion skin: golden brown with darker vertical veins (sphere u = around) */
const skinTex = () => card('oskin', 512, 256, (g, w, h) => {
  g.fillStyle = SKIN; g.fillRect(0, 0, w, h); g.strokeStyle = SKIN2; g.lineWidth = 6;
  for (let i = 0; i < 14; i++) { const x = (i + 0.5) * w / 14; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 10 * Math.sin(i), h / 2, x, h); g.stroke(); }
  g.fillStyle = 'rgba(255,240,200,0.35)'; g.fillRect(0, h * 0.25, w, h * 0.12);
});
/** the onion's angry face (transparent card in front of the bulb) */
const faceTex = (k: number) => card('oface' + k, 400, 300, (g, w, h) => {
  g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 22;
  g.beginPath(); g.moveTo(w * 0.18, h * 0.22 - k * 10); g.lineTo(w * 0.43, h * 0.36); g.moveTo(w * 0.82, h * 0.22 - k * 10); g.lineTo(w * 0.57, h * 0.36); g.stroke();
  for (const x of [0.33, 0.67]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(w * x, h * 0.52, 38, 44, 0, 0, 7); g.fill(); g.lineWidth = 10; g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(w * x + (x < 0.5 ? 8 : -8), h * 0.55, 18, 0, 7); g.fill(); }
  g.lineWidth = 16; g.beginPath(); g.moveTo(w * 0.36, h * 0.86); g.quadraticCurveTo(w * 0.5, h * 0.72, w * 0.64, h * 0.86); g.stroke();
});
/** knife icons for the board test */
const knifeTex = (sharp: boolean) => card('kn' + (+sharp), 512, 160, (g, w, h) => {
  g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#5a3a22'; g.beginPath(); g.roundRect(w * 0.66, h * 0.32, w * 0.3, h * 0.36, 18); g.fill(); g.stroke();
  g.fillStyle = sharp ? '#dfe6ee' : '#9a948c'; g.beginPath(); g.moveTo(w * 0.66, h * 0.25); g.lineTo(w * 0.06, h * 0.25);
  if (sharp) g.lineTo(w * 0.2, h * 0.78); else { for (let i = 0; i <= 8; i++) g.lineTo(w * (0.1 + i * 0.07), h * (i % 2 ? 0.7 : 0.82)); }
  g.lineTo(w * 0.66, h * 0.78); g.closePath(); g.fill(); g.stroke();
  if (sharp) { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.25, h * 0.68); g.lineTo(w * 0.6, h * 0.68); g.stroke(); }
  else { g.fillStyle = '#8a5a3a'; for (const [x, y] of [[0.25, 0.45], [0.42, 0.55], [0.55, 0.4]]) { g.beginPath(); g.arc(w * x, h * y, 10, 0, 7); g.fill(); } }
});
/** half-onion icon (cut face, rings) */
const halfTex = () => card('ohalf', 400, 240, (g, w, h) => {
  const cx = w / 2, cy = h - 20, R = w / 2 - 20;
  for (let i = 0; i < 5; i++) { const r = R * (1 - i * 0.18); g.fillStyle = i % 2 ? '#f7f0dc' : '#ece0bf'; g.beginPath(); g.moveTo(cx - r, cy); g.arc(cx, cy, r, Math.PI, 0); g.closePath(); g.fill(); }
  g.strokeStyle = '#c9b27a'; g.lineWidth = 6; for (let i = 1; i < 5; i++) { const r = R * (1 - i * 0.18); g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(cx - R, cy); g.arc(cx, cy, R, Math.PI, 0); g.closePath(); g.stroke();
});
const lockTex = () => card('lock', 200, 240, (g, w, h) => {
  g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.26, Math.PI, 0); g.stroke();
  g.fillStyle = '#f2b632'; g.lineWidth = 12; g.beginPath(); g.roundRect(w * 0.14, h * 0.42, w * 0.72, h * 0.5, 18); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(w / 2, h * 0.64, 14, 0, 7); g.fill(); g.fillRect(w / 2 - 6, h * 0.64, 12, 30);
});

// ---------------- the static set: lab board + prep table ----------------
export const OnionSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    // prep table: wooden top on four legs, a teal cloth skirt on the front, a cutting board
    const [tx, , tz] = TABLE;
    b.box('col', '#b98a4e', [tx, TABLE_TOP - 0.025, tz], [TABLE_W, 0.05, TABLE_D]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box('col', '#8a6236', [tx + sx * (TABLE_W / 2 - 0.05), (TABLE_TOP - 0.05) / 2, tz + sz * (TABLE_D / 2 - 0.05)], [0.05, TABLE_TOP - 0.05, 0.05]);
    b.box('col', '#2f7f86', [tx, TABLE_TOP - 0.16, tz + TABLE_D / 2 + 0.012], [TABLE_W + 0.02, 0.2, 0.012]);
    for (let i = 0; i < 5; i++) b.box('col', '#f3e9d2', [tx - TABLE_W / 2 + 0.1 + i * 0.19, TABLE_TOP - 0.16, tz + TABLE_D / 2 + 0.02], [0.05, 0.2, 0.004]);
    b.box('col', '#d9a868', [ONION[0] + 0.04, TABLE_TOP + 0.015, ONION[2]], [0.52, 0.03, 0.3]);
    // a bowl of chopped onion on the right end
    b.add('col', CYL, '#3b6fb0', [tx + 0.33, TABLE_TOP + 0.04, tz - 0.02], [0.1, 0.08, 0.1]);
    const meshes: THREE.Object3D[] = b.meshes({col: lookToon({vertexColors: true})});
    const face = new THREE.Mesh(PLANE, lookToon({map: chartTex()})); face.position.set(bx, y0 + h / 2, bz + 0.03); face.scale.set(w, h, 1); meshes.push(face);
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={SPH} material={cm(ONW)} position={[TABLE[0] + 0.31 + 0.03 * Math.cos(i * 2.4), TABLE_TOP + 0.09, TABLE[2] - 0.02 + 0.03 * Math.sin(i * 2.4)]} scale={[0.03, 0.012, 0.02]} />)}
  </group>);
};

// ---------------- story props ----------------
export type OnionFx = {t: number; hand: V3; face: V3;
  knife?: number; lift?: number; held?: number; onionHop?: number; angry?: number; whyTag?: number; fightTag?: number;
  cell?: number; lock?: number; enzTag?: number; sulTag?: number; slash?: number; mix?: number; gasB?: number; gasTag?: number;
  wisp?: number; tears?: number; nervesTag?: number; tearsTag?: number;
  rabbit?: number; rabbitX?: number; recoil?: number; defTag?: number; fixTag?: number; fixP?: V3;
  test?: number; testT?: number; dullTag?: number; sharpTag?: number; fewTag?: number; dullKnifeTag?: number};

const Knife: React.FC<{p: V3; r: V3; s?: number; dull?: boolean}> = ({p, r, s = 1, dull = false}) => (
  <group position={p} rotation={r} scale={s}>
    <mesh geometry={BOX} material={cm('#5a3a22')} position={[0.07, 0, 0]} scale={[0.12, 0.032, 0.03]} castShadow />
    <mesh geometry={BOX} material={cm(dull ? '#8f8a82' : '#cfd6de')} position={[-0.09, -0.008, 0]} scale={[0.2, 0.05, 0.006]} castShadow />
    {dull && [0, 1, 2].map((i) => <mesh key={i} geometry={BOX} material={cm('#6e5038')} position={[-0.15 + i * 0.05, -0.03, 0.004]} rotation={[0, 0, 0.785]} scale={[0.012, 0.012, 0.004]} />)}
  </group>);

export const OnionFX: React.FC<{fx: OnionFx}> = ({fx}) => {
  const t = fx.t, H = fx.hand, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k || k <= 0) return; const s = pop(k), r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5), dy = 0.012 * Math.sin(t * 3.2 + key.length);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy + (1 - cl(k * 1.3)) * 0.25, P[2]]} rotation={[0, 0, r]} scale={[w * s, h * s, 1]} />);
  };
  // ---- the onion on the cutting board (hops, squashes when angry, angry face) ----
  const hop = fx.onionHop ?? 0, ang = fx.angry ?? 0, sq = 1 + 0.12 * Math.sin(t * 9) * ang;
  const OP: V3 = [ONION[0], ONION[1] + hop, ONION[2]];
  els.push(<group key="onion" position={OP} rotation={[0, 0, 0.12 * Math.sin(t * 7) * ang]}>
    <mesh geometry={SPH} material={tm(skinTex(), 'oskin')} scale={[0.11 / Math.sqrt(sq), 0.1 * sq, 0.11 / Math.sqrt(sq)]} castShadow />
    <mesh geometry={CONE} material={cm(SKIN2)} position={[0, 0.1 * sq + 0.02, 0]} scale={[0.03, 0.06, 0.03]} />
    {[-1, 0, 1].map((i) => <mesh key={i} geometry={BOX} material={cm('#e8dcc0')} position={[0.012 * i, -0.1 * sq - 0.008, 0]} rotation={[0, 0, 0.4 * i]} scale={[0.006, 0.025, 0.006]} />)}
    {ang > 0.05 && <mesh geometry={PLANE} material={tm(faceTex(1), 'oface1', true)} position={[0, -0.005, 0.112]} scale={[0.17 * pop(ang), 0.13 * pop(ang), 1]} />}
  </group>);
  // a few cut rings beside it
  for (let i = 0; i < 3; i++) els.push(<mesh key={'ring' + i} geometry={RING} material={cm('#efe3c3')} position={[ONION[0] + 0.16 + i * 0.035, ONION[1] - 0.08, ONION[2] + 0.06 - i * 0.02]} rotation={[Math.PI / 2 - 0.3, 0, 0]} scale={[0.05, 0.05, 2.2]} />);
  // ---- the knife: chopping over the onion, resting, or held up (dull) ----
  if ((fx.knife ?? 0) > 0) {
    const held = sm(fx.held ?? 0), lift = fx.lift ?? 0;
    const rest: V3 = [ONION[0] + 0.15, ONION[1] + 0.02 + 0.13 * lift, ONION[2] + 0.02];
    const up: V3 = [H[0] + 0.02, H[1] + 0.12, H[2] + 0.05];
    const P: V3 = [rest[0] + (up[0] - rest[0]) * held, rest[1] + (up[1] - rest[1]) * held + 0.01 * Math.sin(t * 4) * held, rest[2] + (up[2] - rest[2]) * held];
    els.push(<Knife key="knife" p={P} r={[0, 0, (-0.25 * lift) * (1 - held) + held * (0.9 + 0.08 * Math.sin(t * 3))]} s={1 + 0.5 * held} dull />);
  }
  tag('why', fx.whyTag, [F[0] + 0.05, F[1] + 0.52, F[2] + 0.1], [['WHY TEARS?', INK, 170]], CREAM, 0.66, 0.22, -0.04);
  tag('fight', fx.fightTag, [ONION[0] + 0.03, ONION[1] + 0.2, ONION[2] + 0.14], [['FIGHTING BACK', '#ffffff', 160]], RED, 0.44, 0.12, 0.04);
  // ---- the lab board: the cell ----
  if ((fx.cell ?? 0) > 0) {
    const k = pop(fx.cell!), mix = sm(fx.mix ?? 0), C = bw(CELL.c[0], CELL.c[1], 0.002), cracked = (fx.slash ?? 0) > 0.55;
    els.push(<mesh key="cell" geometry={PLANE} material={tm(cellTex(cracked), 'cell' + (+cracked), true)} position={C} rotation={[0, 0, 0.02 * Math.sin(t * 1.5)]} scale={[CELL.w / BCX * BOARD.w * k, CELL.h / BCY * BOARD.h * k, 1]} />);
    const pk = (key: string, c: [number, number], col: string) => { const s = k * (1 - mix) * (1 + 0.03 * Math.sin(t * 3 + c[0])); if (s <= 0.02) return;
      els.push(<mesh key={key} geometry={PLANE} material={tm(pocketTex(col), 'pk' + col, true)} position={bw(c[0], c[1], 0.006)} scale={[0.36 * s, 0.36 * s, 1]} />); };
    pk('pkL', POCKET_L, ENZ); pk('pkR', POCKET_R, SUL);
    // dots: enzyme (blue) in the left pocket, sulfur (yellow) in the right; on mix they swirl to the middle and turn into gas
    for (let i = 0; i < 14; i++) {
      const L = i < 7, j = i % 7, home = L ? POCKET_L : POCKET_R, a = j * 0.9 + t * (1.1 + 0.15 * j) * (L ? 1 : -1), rr = 22 + 14 * (j % 3);
      const hx = home[0] + rr * Math.cos(a), hy = home[1] + rr * Math.sin(a), ma = a * 1.7 + i, mr = 30 + 18 * (j % 3);
      const mx = CELL.c[0] + mr * Math.cos(ma), my = CELL.c[1] + mr * Math.sin(ma);
      const x = hx + (mx - hx) * mix, y = hy + (my - hy) * mix, s = k * (1 - 0.6 * sm(fx.gasB ?? 0));
      if (s <= 0.03) continue;
      els.push(<mesh key={'d' + i} geometry={SPH} material={cm(mix > 0.6 ? GAS : (L ? ENZ : SUL))} position={bw(x, y, 0.02)} scale={[0.042 * s, 0.042 * s, 0.014]} />);
    }
    if ((fx.lock ?? 0) > 0) { const q = pop(fx.lock!) * (1 - mix); if (q > 0.02) els.push(<mesh key="lock" geometry={PLANE} material={tm(lockTex(), 'lock', true)} position={bw(POCKET_L[0] + 62, POCKET_L[1] - 62, 0.012)} rotation={[0, 0, 0.12 * Math.sin(t * 4)]} scale={[0.1 * q, 0.12 * q, 1]} />); }
  }
  tag('enz', fx.enzTag, bw(POCKET_L[0], 78, 0.01), [['ENZYME', '#ffffff', 170]], NAVY, 0.58, 0.2, -0.05);
  tag('sul', fx.sulTag, bw(POCKET_R[0], 428, 0.01), [['SULFUR', INK, 170]], '#ffe8a8', 0.58, 0.2, 0.05);
  if ((fx.slash ?? 0) > 0 && (fx.slash ?? 0) < 1) { const u = sm(fx.slash!), P = bw(CELL.c[0] + 40, -40 + 420 * u, 0.03);   // a big knife chops down through the cell
    els.push(<mesh key="slash" geometry={PLANE} material={tm(knifeTex(false), 'kn0', true)} position={P} rotation={[0, 0, -0.35]} scale={[0.5, 0.16, 1]} />); }
  if ((fx.gasB ?? 0) > 0) for (let i = 0; i < 7; i++) {   // gas puffs rising out of the broken cell
    const u = (t * 0.45 + i / 7) % 1, k = sm(fx.gasB!), x = CELL.c[0] + 90 * Math.sin(i * 2.1 + t * 1.3), y = CELL.c[1] - 40 - 200 * u;
    els.push(<mesh key={'gb' + i} geometry={SPH} material={cm(GAS)} position={bw(x, y, 0.05)} scale={(0.035 + 0.04 * u) * k * (1 - 0.6 * u)} />); }
  tag('gas', fx.gasTag, bw(300, 520, 0.02), [['GAS!', '#ffffff', 190]], GRN, 0.44, 0.2, -0.05);
  // ---- gas floating from the onion up to the hero's eyes, then tears ----
  if ((fx.wisp ?? 0) > 0) for (let i = 0; i < 8; i++) {
    const k = fx.wisp!, u = ((t * 0.55 + i / 8) % 1) * cl(k * 1.4), A: V3 = [ONION[0], ONION[1] + 0.12, ONION[2]], B: V3 = [F[0] + 0.02, F[1] - 0.02, F[2] + 0.22];
    const P: V3 = [A[0] + (B[0] - A[0]) * u + 0.05 * Math.sin(u * 9 + i), A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
    els.push(<mesh key={'w' + i} geometry={SPH} material={cm(GAS)} position={P} scale={(0.016 + 0.012 * u) * Math.min(1, k * 2) * (u > 0.55 ? Math.max(0, 0.75 - u) * 5 : 1)} />); }
  if ((fx.tears ?? 0) > 0) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const k = fx.tears!, u = (t * 1.6 + i / 4 + (sx > 0 ? 0.13 : 0)) % 1, x = F[0] + sx * (0.075 + 0.05 * u), y = F[1] - 0.01 - 0.42 * u * u, z = F[2] + 0.17 + 0.05 * u;
    els.push(<mesh key={'t' + sx + i} geometry={SPH} material={cm(TEAR)} position={[x, y, z]} scale={[0.016 * k, 0.024 * k, 0.016 * k]} />); }
  tag('nerves', fx.nervesTag, [F[0] + 0.2, F[1] - 0.3, F[2] + 0.32], [['NERVES', INK, 180]], '#ffe8a8', 0.3, 0.12, 0.06);
  tag('tears', fx.tearsTag, [F[0] - 0.2, F[1] - 0.3, F[2] + 0.32], [['TEARS!', '#ffffff', 190]], BLUE, 0.3, 0.12, -0.05);
  // ---- the hungry rabbit on the table: hops toward the onion, gets a face full of gas, jumps back ----
  if ((fx.rabbit ?? 0) > 0) {
    const k = pop(fx.rabbit!), x0 = TABLE[0] + 0.4, x1 = ONION[0] + 0.24, u = sm(fx.rabbitX ?? 0), rc = fx.recoil ?? 0;
    const hopY = 0.06 * Math.abs(Math.sin(t * 7)) * (u > 0 && u < 1 ? 1 : 0.25) + 0.1 * Math.sin(Math.PI * cl(rc * 1.6));
    const x = x0 + (x1 - x0) * u + 0.2 * sm(rc), y = TABLE_TOP + hopY, z = TABLE[2] + 0.05;
    els.push(<group key="rabbit" position={[x, y, z]} scale={k * 0.9} rotation={[0, -0.5, -0.25 * sm(cl(rc * 2)) * (1 - sm(cl(rc * 2 - 1)))]}>
      <mesh geometry={SPH} material={cm('#ece7de')} position={[0, 0.07, 0]} scale={[0.08, 0.07, 0.065]} castShadow />
      <mesh geometry={SPH} material={cm('#ece7de')} position={[-0.075, 0.13, 0]} scale={[0.05, 0.048, 0.045]} />
      {[-1, 1].map((s) => <group key={s} position={[-0.07, 0.17, 0.022 * s]} rotation={[0.2 * s, 0, 0.25 + 0.15 * Math.sin(t * 6 + s) + 0.6 * sm(cl(rc * 2))]}>
        <mesh geometry={SPH} material={cm('#ece7de')} position={[0, 0.06, 0]} scale={[0.016, 0.06, 0.012]} />
        <mesh geometry={SPH} material={cm('#f2a7b5')} position={[0, 0.06, 0.006 * s]} scale={[0.008, 0.045, 0.008]} /></group>)}
      <mesh geometry={SPH} material={cm(INK)} position={[-0.105, 0.14, 0.03]} scale={0.009} />
      <mesh geometry={SPH} material={cm('#f2a7b5')} position={[-0.122, 0.125, 0.012]} scale={0.008} />
      <mesh geometry={SPH} material={cm('#ffffff')} position={[0.08, 0.08, 0]} scale={0.022} />
    </group>);
    if (rc > 0) for (let i = 0; i < 4; i++) { const v = (t * 0.9 + i / 4) % 1;   // a puff of gas in its face
      els.push(<mesh key={'rp' + i} geometry={SPH} material={cm(GAS)} position={[x1 - 0.06 + 0.05 * Math.sin(i * 2), ONION[1] + 0.1 + 0.15 * v, z + 0.02]} scale={0.03 * (1 - v) * sm(cl(rc * 2))} />); }
  }
  tag('def', fx.defTag, [ONION[0] + 0.5, ONION[1] + 0.36, ONION[2] + 0.08], [['DEFENSE', '#ffffff', 180]], GRN, 0.46, 0.17, -0.05);
  tag('fix', fx.fixTag, fx.fixP ?? F, [['THE FIX?', INK, 180]], '#ffe8a8', 0.55, 0.2, 0.05);
  // ---- the knife test on the board: dull + fast (left) sprays lots of droplets, sharp + slow (right) hardly any ----
  if ((fx.test ?? 0) > 0) {
    const k = pop(fx.test!), tt = fx.testT ?? 0;
    for (const [c, sharp] of [[KN_L, false], [KN_R, true]] as [[number, number], boolean][]) {
      const rate = sharp ? 0.9 : 3.0, ph = (tt * rate) % 1, down = ph < 0.5 ? sm(ph * 2) : 1 - sm((ph - 0.5) * 2);
      els.push(<mesh key={'half' + +sharp} geometry={PLANE} material={tm(halfTex(), 'ohalf', true)} position={bw(c[0], c[1] + 70, 0.01)} scale={[0.36 * k, 0.22 * k, 1]} />);
      els.push(<mesh key={'kt' + +sharp} geometry={PLANE} material={tm(knifeTex(sharp), 'kn' + +sharp, true)} position={bw(c[0] + 10, c[1] - 40 + 70 * down, 0.03)} rotation={[0, 0, -0.1]} scale={[0.48 * k, 0.15 * k, 1]} />);
      const n = sharp ? 2 : 12;
      for (let i = 0; i < n; i++) { const u = (tt * (sharp ? 0.6 : 1.4) + i / n) % 1, a = -Math.PI / 2 + (i / Math.max(1, n - 1) - 0.5) * 2.2, sp = sharp ? 50 : 150;
        const x = c[0] + Math.cos(a) * sp * u, y = c[1] + 60 + Math.sin(a) * sp * u * 1.3 + 160 * u * u;
        els.push(<mesh key={'dr' + +sharp + i} geometry={SPH} material={cm('#7cc6e6')} position={bw(x, y, 0.04)} scale={[0.022 * k * (1 - 0.5 * u), 0.028 * k * (1 - 0.5 * u), 0.012]} />); }
    }
  }
  tag('dullT', fx.dullTag, bw(KN_L[0] - 4, 476, 0.02), [['DULL + FAST', '#ffffff', 160]], RED, 0.6, 0.19, -0.04);
  tag('sharpT', fx.sharpTag, bw(KN_R[0] + 4, 476, 0.02), [['SHARP + SLOW', '#ffffff', 160]], GRN, 0.6, 0.19, 0.04);
  tag('few', fx.fewTag, bw(KN_R[0], 748, 0.025), [['FEWER DROPS', INK, 160]], '#ffe8a8', 0.6, 0.19, -0.03);
  tag('dullK', fx.dullKnifeTag, [H[0] + 0.0, H[1] + 0.58, H[2] + 0.08], [['DULL KNIFE', '#ffffff', 170]], RED, 0.66, 0.22, 0.05);
  return <>{els}</>;
};
void DISC; void WEDGE; void lookColor; void bm; void gm; void fadeM;
