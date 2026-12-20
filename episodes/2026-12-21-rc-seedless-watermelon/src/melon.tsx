// "Seedless watermelons" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the MELON LAB A-frame board, a fruit stand with two whole melons, and story props driven by stage().fx (slice, seed packet,
// chromosome-set bars, the cross, the new seed, the failed split, soft white shells, the bee carrying pollen, tags).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, L_MELON, R_MELON, SEED, STAND, STAND_TOP, MEL_SEEDY, MEL_SEEDLESS, type V3} from './melon_data';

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
const calIcon = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const x = w * 0.2, y = h * 0.2, s = h * 0.62; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.roundRect(x, y, s, s, 14); g.fill(); g.stroke(); g.fillStyle = RED; g.beginPath(); g.roundRect(x, y, s, s * 0.28, [14, 14, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = INK; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) g.fillRect(x + s * (0.16 + 0.26 * j), y + s * (0.42 + 0.18 * i), s * 0.14, s * 0.1);
};
const tickIcon = (g: CanvasRenderingContext2D, w: number, h: number) => { g.strokeStyle = '#1f9a4a'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.25, h * 0.52); g.lineTo(w * 0.45, h * 0.72); g.lineTo(w * 0.82, h * 0.28); g.stroke(); };
const crossIcon = (g: CanvasRenderingContext2D, w: number, h: number) => { g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.3, h * 0.3); g.lineTo(w * 0.75, h * 0.72); g.moveTo(w * 0.75, h * 0.3); g.lineTo(w * 0.3, h * 0.72); g.stroke(); };
const GREEN = '#2f8a3e', DKGREEN = '#1d5e2a', FLESH = '#f0475a', YEL = '#ffcc2e';
const SETCOL = ['#e94b5b', '#3b8fd9', '#f2b632', '#8a5cc9'];
/** the lab board: cream board, title, two melon slots and arrows down to the new seed */
const chartTex = () => card('chart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.setLineDash([16, 12]); g.lineWidth = 5; g.strokeStyle = '#9c8f7a';
  for (const [x] of [L_MELON, R_MELON]) { g.beginPath(); g.roundRect(x - 110, 105, 220, 270, 26); g.stroke(); }
  g.beginPath(); g.roundRect(SEED[0] - 120, 392, 240, 190, 26); g.stroke();
  g.setLineDash([]);
  g.strokeStyle = INK; g.lineWidth = 9; g.fillStyle = INK;
  for (const [x0, x1] of [[160, 250], [440, 350]]) { g.beginPath(); g.moveTo(x0, 382); g.quadraticCurveTo(x0, 425, x1, 425); g.stroke();
    const dx = Math.sign(x1 - x0); g.beginPath(); g.moveTo(x1, 425); g.lineTo(x1 - 18 * dx, 411); g.lineTo(x1 - 18 * dx, 439); g.closePath(); g.fill(); }
  // a little sprout doodle bottom-left and a watering can-free plain footer line, ink on cream
  g.lineWidth = 6; g.beginPath(); g.moveTo(120, 700); g.lineTo(w - 120, 700); g.stroke();
});
/** watermelon rind stripes (sphere u = around the long axis) */
const rindTex = () => card('rind', 512, 256, (g, w, h) => {
  g.fillStyle = '#5fb04e'; g.fillRect(0, 0, w, h); g.fillStyle = DKGREEN;
  for (let i = 0; i < 10; i++) { const x = (i + 0.5) * w / 10; g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 8) g.lineTo(x + 7 * Math.sin(y * 0.09 + i), y); for (let y = h; y >= 0; y -= 8) g.lineTo(x + 18 + 7 * Math.sin(y * 0.09 + i + 1), y); g.closePath(); g.fill(); }
});
/** slice face (CircleGeometry bottom half uses the bottom half of the canvas): rind, white band, red flesh, faint shells */
const sliceTex = (shells: boolean, seeds: boolean) => card('slice' + (+shells) + (+seeds), 512, 512, (g, w, h) => {
  const cx = w / 2, cy = h / 2, R = w / 2;
  const half = (r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx - r, cy); g.arc(cx, cy, r, Math.PI, 0, true); g.closePath(); g.fill(); };
  half(R, DKGREEN); half(R * 0.9, '#7cc46a'); half(R * 0.84, '#f4f1d8'); half(R * 0.78, FLESH);
  g.fillStyle = '#f7707e'; g.beginPath(); g.ellipse(cx - R * 0.25, cy + R * 0.22, R * 0.18, R * 0.08, 0.3, 0, 7); g.fill();
  const pts: [number, number][] = [[-0.42, 0.18], [-0.2, 0.42], [0.05, 0.25], [0.3, 0.45], [0.45, 0.15], [-0.05, 0.58], [0.2, 0.08], [-0.33, 0.06]];
  for (const [x, y] of pts) { g.save(); g.translate(cx + x * R, cy + y * R); g.rotate(Math.atan2(y, x) + Math.PI / 2);
    if (seeds) { g.fillStyle = '#1b1414'; g.beginPath(); g.ellipse(0, 0, 9, 15, 0, 0, 7); g.fill(); }
    else if (shells) { g.fillStyle = '#fbf3e6'; g.beginPath(); g.ellipse(0, 0, 7, 12, 0, 0, 7); g.fill(); }
    g.restore(); }
  g.lineWidth = 12; g.strokeStyle = INK; g.beginPath(); g.moveTo(cx - R + 6, cy); g.arc(cx, cy, R - 6, Math.PI, 0, true); g.closePath(); g.stroke();
});
const packetTex = () => card('packet', 360, 520, (g, w, h) => {
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.fillStyle = RED; g.fillRect(0, 0, w, 110);
  g.fillStyle = '#ffffff'; fit(g, 'SEEDS', w - 60, 84); g.fillText('SEEDS', w / 2, 60);
  // a little melon slice drawing
  const cx = w / 2, cy = 250, R = 120; g.fillStyle = DKGREEN; g.beginPath(); g.moveTo(cx - R, cy); g.arc(cx, cy, R, Math.PI, 0, true); g.fill();
  g.fillStyle = FLESH; g.beginPath(); g.moveTo(cx - R * 0.82, cy); g.arc(cx, cy, R * 0.82, Math.PI, 0, true); g.fill();
  g.fillStyle = INK; fit(g, 'MELON', w - 60, 66); g.fillText('MELON', w / 2, 440);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
});
const melonIcon = () => card('micon', 512, 360, (g, w, h) => {
  g.fillStyle = '#5fb04e'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 14, h / 2 - 14, 0, 0, 7); g.fill();
  g.save(); g.clip(); g.fillStyle = DKGREEN;
  for (let i = -3; i <= 3; i++) { const x = w / 2 + i * 62; g.beginPath(); g.moveTo(x - 14, 0);
    for (let y = 0; y <= h; y += 10) g.lineTo(x - 14 + 9 * Math.sin(y * 0.06 + i) + (i * 0.18) * (y - h / 2) * 0.5, y);
    for (let y = h; y >= 0; y -= 10) g.lineTo(x + 14 + 9 * Math.sin(y * 0.06 + i + 1) + (i * 0.18) * (y - h / 2) * 0.5, y); g.closePath(); g.fill(); }
  g.restore(); g.beginPath(); g.ellipse(w / 2, h / 2, w / 2 - 14, h / 2 - 14, 0, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(w * 0.33, h * 0.3, 60, 22, -0.3, 0, 7); g.fill();
});
const seedIcon = () => card('sicon', 256, 360, (g, w, h) => {
  g.fillStyle = '#4a3326'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(w / 2, 18);
  g.bezierCurveTo(w - 20, 90, w - 20, h - 40, w / 2, h - 18); g.bezierCurveTo(20, h - 40, 20, 90, w / 2, 18); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.beginPath(); g.ellipse(w * 0.4, h * 0.38, 22, 50, 0.2, 0, 7); g.fill();
});
const SLICE_BACK = (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 40, 1, false, -Math.PI / 2, Math.PI); g.rotateX(Math.PI / 2); return g; })();
const HALF = new THREE.CircleGeometry(1, 40, Math.PI, Math.PI);
const CAPS = new THREE.CapsuleGeometry(0.5, 1, 4, 12);
/** a whole watermelon (long axis = x) */
const Melon: React.FC<{p: V3; s?: number; r?: number}> = ({p, s = 1, r = 0}) => (
  <group position={p} rotation={[0, r, 0]} scale={s}>
    <mesh geometry={SPH} material={tm(rindTex(), 'rind')} rotation={[0, 0, Math.PI / 2]} scale={[0.15, 0.22, 0.15]} castShadow />
  </group>);
/** a slice standing up, flat face toward +z, arc down */
const SHELL_PTS: [number, number][] = [[-0.42, -0.18], [-0.2, -0.42], [0.05, -0.25], [0.3, -0.45], [0.45, -0.15], [-0.05, -0.58], [0.2, -0.08], [-0.33, -0.06]];
const Slice: React.FC<{p: V3; s: number; ry?: number; rz?: number; shells?: boolean; seeds?: boolean; pop3?: number}> = ({p, s, ry = 0, rz = 0, shells = true, seeds = false, pop3 = 0}) => (
  <group position={p} rotation={[0, ry, rz]} scale={s}>
    <mesh geometry={SLICE_BACK} material={cm(DKGREEN)} position={[0, 0, -0.06]} scale={[1, 1, 0.12]} />
    <mesh geometry={HALF} material={tm(sliceTex(shells, seeds), 'sl' + (+shells) + (+seeds))} position={[0, 0, 0.002]} />
    {pop3 > 0 && SHELL_PTS.map(([x, y], i) => { const q = pop(cl(pop3 * 3 - i * 0.25)); return q > 0 ? <mesh key={i} geometry={SPH} material={cm('#fbf3e6')} position={[x, y, 0.02]} rotation={[0, 0, Math.atan2(y, x) + Math.PI / 2]} scale={[0.05 * q, 0.085 * q, 0.03]} /> : null; })}
  </group>);
const Flower: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    {[0, 1, 2, 3, 4].map((i) => <mesh key={i} geometry={SPH} material={cm(YEL)} position={[0.035 * Math.cos(i * 1.257), 0, 0.035 * Math.sin(i * 1.257)]} scale={[0.028, 0.012, 0.028]} />)}
    <mesh geometry={SPH} material={cm('#e8892a')} scale={[0.022, 0.016, 0.022]} />
  </group>);

// ---------------- the static set: lab board + fruit stand ----------------
export const MelonSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    // fruit stand: a wooden crate table with slats and a striped awning-coloured cloth on top
    const [cx, , cz] = STAND;
    b.box('col', '#b98a4e', [cx, STAND_TOP / 2, cz], [0.8, STAND_TOP, 0.44]);
    for (const y of [0.12, 0.28, 0.44]) b.box('col', '#a0733c', [cx, y, cz + 0.225], [0.8, 0.07, 0.012]);
    b.box('col', '#e9e2cc', [cx, STAND_TOP + 0.012, cz], [0.84, 0.024, 0.48]);
    for (let i = 0; i < 4; i++) b.box('col', '#d0202a', [cx - 0.315 + i * 0.21, STAND_TOP + 0.026, cz], [0.1, 0.006, 0.48]);
    const meshes: THREE.Object3D[] = b.meshes({col: lookToon({vertexColors: true})});
    const face = new THREE.Mesh(PLANE, lookToon({map: chartTex()})); face.position.set(bx, y0 + h / 2, bz + 0.03); face.scale.set(w, h, 1); meshes.push(face);
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}
    <Melon p={[STAND[0] - 0.62, 0.15, STAND[2] + 0.12]} r={0.5} />
  </group>);
};

// ---------------- story props ----------------
export type MelonFx = {t: number; hand: V3;
  slice?: number; sliceS?: number; noSeeds?: number; how?: number; packet?: number; packetP?: V3; seedsTag?: number;
  lMel?: number; two?: number; twoTag?: number; rMel?: number; four?: number; fourTag?: number;
  merge?: number; cross?: number; seed?: number; three?: number; threeTag?: number; split?: number; cant?: number;
  stand?: boolean; shells?: number; noSeed?: number; shellTag?: number;
  bee?: number; beeOn?: number; pollenTag?: number; normalTag?: number; neighborTag?: number; hearts?: number};

export const MelonFX: React.FC<{fx: MelonFx}> = ({fx}) => {
  const t = fx.t, H = fx.hand, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, icon?: any, wob = 0.03) => {
    if (!k || k <= 0) return; const s = pop(k), r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5), dy = 0.012 * Math.sin(t * 3.2 + key.length);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w), icon), key)} position={[P[0], P[1] + dy + (1 - cl(k * 1.3)) * 0.25, P[2]]} rotation={[0, 0, r]} scale={[w * s, h * s, 1]} />);
  };
  // ---- the slice in the hero's hand ----
  if ((fx.slice ?? 0) > 0) { const k = pop(fx.slice!), s = (fx.sliceS ?? 0.2) * k;
    els.push(<Slice key="slice" p={[H[0], H[1] + 0.02 * Math.sin(t * 4), H[2]]} s={s} ry={0.1 * Math.sin(t * 1.6)} rz={0.06 * Math.sin(t * 2.3)} pop3={fx.shells ?? 0} />); }
  tag('noseeds', fx.noSeeds, [H[0] - 0.05, H[1] + 1.12, H[2] - 0.05], [['NO SEEDS', '#ffffff', 170]], RED, 0.72, 0.24, -0.05);
  tag('how', fx.how, [H[0] - 0.05, H[1] + 0.95, H[2] - 0.1], [['HOW?', INK, 190]], CREAM, 0.62, 0.3, 0.06);
  if ((fx.packet ?? 0) > 0 && fx.packetP) { const k = pop(fx.packet!), P = fx.packetP;
    els.push(<group key="pkt" position={[P[0], P[1] + (1 - cl(fx.packet! * 1.4)) * -0.25 + 0.02 * Math.sin(t * 5), P[2]]} rotation={[0, -0.25, 0.12 * Math.sin(t * 3.4)]} scale={k}>
      <mesh geometry={BOX} material={cm('#e9e2cc')} scale={[0.2, 0.29, 0.02]} />
      <mesh geometry={PLANE} material={tm(packetTex(), 'pkt')} position={[0, 0, 0.011]} scale={[0.2, 0.29, 1]} />
    </group>); }
  tag('seedsT', fx.seedsTag, fx.packetP ? [fx.packetP[0] + 0.05, fx.packetP[1] + 0.42, fx.packetP[2] + 0.02] : H, [['SEEDS!', '#ffffff', 190]], RED, 0.7, 0.28, 0.05);
  // ---- the lab board ----
  const bar = (key: string, px: number, py: number, col: string, k: number, rz = 0, s = 1) => { if (k <= 0) return; const P = bw(px, py + (1 - sm(k)) * -120, 0.0);
    els.push(<mesh key={key} geometry={CAPS} material={cm(col)} position={P} rotation={[0, 0, rz]} scale={[0.05 * s * pop(k), 0.075 * s * pop(k), 0.012]} />); };
  const merge = sm(fx.merge ?? 0);
  if ((fx.lMel ?? 0) > 0) { const k = fx.lMel!, x = L_MELON[0] - (1 - sm(k)) * 260 + merge * 70, P = bw(x, L_MELON[1] + merge * 30, 0.0);
    els.push(<mesh key="lmel" geometry={PLANE} material={tm(melonIcon(), 'micon', true)} position={P} rotation={[0, 0, 0.08 * Math.sin(t * 2.2)]} scale={[0.29 * pop(k), 0.2 * pop(k), 1]} />);
    const n = (fx.two ?? 0) * (1 - sm(cl(merge * 1.6))); for (let i = 0; i < 2; i++) bar('lb' + i, x - 28 + i * 56, 318, SETCOL[i], cl(n - i), 0.08 * Math.sin(t * 4 + i)); }
  tag('two', fx.twoTag, bw(160, 72, 0.006), [['2 SETS', INK, 170]], CREAM, 0.5, 0.19, -0.05);
  if ((fx.rMel ?? 0) > 0) { const k = fx.rMel!, x = R_MELON[0] + (1 - sm(k)) * 260 - merge * 70, P = bw(x, R_MELON[1] + merge * 30, 0.002);
    els.push(<mesh key="rmel" geometry={PLANE} material={tm(melonIcon(), 'micon', true)} position={P} rotation={[0, 0, -0.08 * Math.sin(t * 2.0)]} scale={[0.33 * pop(k), 0.23 * pop(k), 1]} />);
    const n = (fx.four ?? 0) * (1 - sm(cl(merge * 1.6))); for (let i = 0; i < 4; i++) bar('rb' + i, x - 66 + i * 44, 318, SETCOL[i], cl(n - i), 0.08 * Math.sin(t * 4 + i), 0.85); }
  tag('four', fx.fourTag, bw(440, 72, 0.006), [['4 SETS', INK, 170]], '#ffe8a8', 0.5, 0.19, 0.05);
  if ((fx.cross ?? 0) > 0) { const k = pop(fx.cross!), P = bw(300, 215, 0.006);
    els.push(<group key="x" position={P} rotation={[0, 0, t * 1.5]} scale={k}>
      <mesh geometry={BOX} material={cm(RED)} rotation={[0, 0, 0.785]} scale={[0.04, 0.16, 0.03]} />
      <mesh geometry={BOX} material={cm(RED)} rotation={[0, 0, -0.785]} scale={[0.04, 0.16, 0.03]} />
    </group>); }
  if ((fx.seed ?? 0) > 0) { const k = pop(fx.seed!), P = bw(SEED[0], SEED[1] + 4 * Math.sin(t * 3), 0.003);
    els.push(<mesh key="seed" geometry={PLANE} material={tm(seedIcon(), 'sicon', true)} position={P} rotation={[0, 0, 0.15 * Math.sin(t * 2.5)]} scale={[0.1 * k, 0.14 * k, 1]} />);
    const sp = sm(fx.split ?? 0), n = fx.three ?? 0, cols = [SETCOL[0], SETCOL[1], SETCOL[2]];
    for (let i = 0; i < 3; i++) {
      let x = SEED[0] - 56 + i * 56, rz = 0.08 * Math.sin(t * 4 + i), col = cols[i];
      if (sp > 0) { if (i === 0) x -= 70 * sp; if (i === 2) x += 70 * sp;
        if (i === 1) { x += 34 * Math.sin(t * 9) * sp; rz = 0.4 * Math.sin(t * 9) * sp; if (sp > 0.5) col = '#d0202a'; } }
      bar('sb' + i, x, SEED[1] + 78, col, cl(n - i), rz, 0.95);
    }
    if (sp > 0) for (const sx of [-1, 1]) { const P2 = bw(SEED[0] + sx * 165, SEED[1] + 78, 0.003);   // the two halves it tries to fill
      els.push(<mesh key={'half' + sx} geometry={RING} material={cm(INK)} position={P2} scale={[0.1 * sm(sp), 0.12 * sm(sp), 1]} />); }
  }
  tag('three', fx.threeTag, bw(475, 450, 0.006), [['3 SETS', INK, 170]], CREAM, 0.46, 0.17, 0.06);
  tag('cant', fx.cant, bw(300, 345, 0.008), [["CAN'T SPLIT", '#ffffff', 160]], RED, 0.78, 0.22, -0.05);
  // ---- the shells close-up (on the hero's slice) ----
  if ((fx.noSeed ?? 0) > 0) { const k = pop(fx.noSeed!), P: V3 = [H[0] + 0.32, H[1] + 0.34, H[2] + 0.05];   // a black seed with a red "no" ring
    els.push(<group key="noseed" position={P} scale={k} rotation={[0, 0, 0.1 * Math.sin(t * 5)]}>
      <mesh geometry={SPH} material={cm('#1b1414')} scale={[0.045, 0.07, 0.03]} />
      <mesh geometry={RING} material={cm(RED)} scale={[0.12, 0.12, 1.4]} />
      <mesh geometry={BOX} material={cm(RED)} rotation={[0, 0, 0.785]} scale={[0.02, 0.24, 0.02]} position={[0, 0, 0.02]} />
    </group>); }
  tag('shellT', fx.shellTag, [H[0] + 0.46, H[1] + 0.36, H[2] + 0.06], [['SOFT SHELLS', INK, 160]], CREAM, 0.62, 0.19, -0.05);
  // ---- the fruit stand: seedy melon (left) and seedless melon (right), flowers, the bee ----
  if (fx.stand) {
    const bob = (i: number) => 0.008 * Math.sin(t * 2.5 + i);
    els.push(<Melon key="mseedy" p={[MEL_SEEDY[0], MEL_SEEDY[1] + bob(0), MEL_SEEDY[2]]} s={0.95} r={0.25} />);
    els.push(<Melon key="mless" p={[MEL_SEEDLESS[0], MEL_SEEDLESS[1] + bob(1), MEL_SEEDLESS[2]]} s={0.95} r={-0.2} />);
    els.push(<Flower key="f1" p={[MEL_SEEDY[0], MEL_SEEDY[1] + 0.15, MEL_SEEDY[2] + 0.02]} s={1 + 0.1 * Math.sin(t * 3)} />);
    els.push(<Flower key="f2" p={[MEL_SEEDLESS[0], MEL_SEEDLESS[1] + 0.15, MEL_SEEDLESS[2] + 0.02]} s={1 + 0.1 * Math.sin(t * 3 + 1)} />);
    // a cut seedy half-slice leaning on the seedy melon (black seeds) and a seedless one on the other
    els.push(<Slice key="ss1" p={[MEL_SEEDY[0] - 0.05, MEL_SEEDY[1] - 0.02, MEL_SEEDY[2] + 0.18]} s={0.11} ry={0.2} seeds />);
    els.push(<Slice key="ss2" p={[MEL_SEEDLESS[0] + 0.05, MEL_SEEDLESS[1] - 0.02, MEL_SEEDLESS[2] + 0.18]} s={0.11} ry={-0.2} />);
  }
  if ((fx.beeOn ?? 0) > 0) { const u = sm(fx.bee ?? 0), A: V3 = [MEL_SEEDY[0], MEL_SEEDY[1] + 0.2, MEL_SEEDY[2] + 0.03], B: V3 = [MEL_SEEDLESS[0], MEL_SEEDLESS[1] + 0.2, MEL_SEEDLESS[2] + 0.03];
    const P: V3 = [A[0] + (B[0] - A[0]) * u + 0.03 * Math.sin(t * 11), A[1] + 0.32 * Math.sin(Math.PI * u) + 0.05 + 0.025 * Math.sin(t * 13), A[2] + 0.12 * Math.sin(Math.PI * u)];
    const wing = 0.6 * Math.sin(t * 60), k = pop(fx.beeOn!) * 1.9, dir = 1;
    els.push(<group key="bee" position={P} scale={k * 0.9} rotation={[0, dir * 0.3, 0.15 * Math.sin(t * 6)]}>
      <mesh geometry={SPH} material={cm(YEL)} scale={[0.05, 0.035, 0.035]} />
      {[-0.015, 0.015].map((x, i) => <mesh key={i} geometry={CYL} material={cm(INK)} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.036, 0.009, 0.036]} />)}
      <mesh geometry={SPH} material={cm(INK)} position={[0.048, 0.004, 0]} scale={[0.02, 0.02, 0.02]} />
      <mesh geometry={SPH} material={cm('#cfe6f5')} position={[-0.005, 0.035, 0.012]} rotation={[wing, 0, 0.3]} scale={[0.028, 0.006, 0.018]} />
      <mesh geometry={SPH} material={cm('#cfe6f5')} position={[-0.005, 0.035, -0.012]} rotation={[-wing, 0, 0.3]} scale={[0.028, 0.006, 0.018]} />
    </group>);
    for (let i = 0; i < 6; i++) { const v = cl(u - 0.04 * (i + 1)); if (v <= 0 || u >= 0.999) continue;   // a trail of pollen dots
      const Q: V3 = [A[0] + (B[0] - A[0]) * v, A[1] + 0.32 * Math.sin(Math.PI * v) + 0.03, A[2] + 0.12 * Math.sin(Math.PI * v)];
      els.push(<mesh key={'pd' + i} geometry={SPH} material={cm('#ffd43a')} position={Q} scale={0.012 * (1 - i * 0.12)} />); } }
  tag('pollen', fx.pollenTag, [(MEL_SEEDY[0] + MEL_SEEDLESS[0]) / 2, MEL_SEEDY[1] + 0.78, MEL_SEEDY[2] + 0.05], [['POLLEN', INK, 180]], '#ffe8a8', 0.66, 0.25, 0.05);
  tag('normal', fx.normalTag, [MEL_SEEDY[0] + 0.02, MEL_SEEDY[1] + 0.44, MEL_SEEDY[2] + 0.12], [['NORMAL', '#ffffff', 170]], '#1f8a4a', 0.62, 0.22, -0.06);
  tag('neighbor', fx.neighborTag, [(MEL_SEEDY[0] + MEL_SEEDLESS[0]) / 2, MEL_SEEDY[1] + 0.62, MEL_SEEDY[2] + 0.1], [['SEEDY NEIGHBOR', INK, 160]], CREAM, 0.95, 0.27, -0.04);
  if ((fx.hearts ?? 0) > 0) for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1), k = fx.hearts!;
    els.push(<mesh key={'ht' + i} geometry={SPH} material={cm(RED)} position={[(MEL_SEEDY[0] + MEL_SEEDLESS[0]) / 2 + 0.08 * (i - 1), MEL_SEEDY[1] + 0.18 + 0.3 * u, MEL_SEEDY[2] + 0.05]} scale={0.045 * k * (1 - u)} />); }
  return <>{els}</>;
};
