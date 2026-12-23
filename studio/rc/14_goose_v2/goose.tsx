// "Goosebumps" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the SKIN board (a skin cross-section with three hairs, an animal panel) and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, SKIN_Y, DERM_Y, SKIN_B, ROOT_Y, HAIR_L, HAIRS, ANIMAL, type V3} from './goose_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 22, 16);
const CONE = new THREE.ConeGeometry(1, 1, 16), DISC = new THREE.CircleGeometry(1, 40), RING = new THREE.TorusGeometry(1, 0.035, 6, 48), RING2 = new THREE.TorusGeometry(1, 0.1, 6, 48);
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
const plaque = (key: string, lines: [string, string, number][], bg = CREAM, W = 768, H = 300, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => card('pl2:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();   // hard sticker shadow
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();   // soft top sheen
  const left = icon ? h * 0.9 : 0; if (icon) { g.save(); icon(g, h * 0.95, h); g.restore(); }
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90 - left, size); g.fillText(t, (cw + left) / 2, ch * (i + 0.5) / n + 6); });
});



const GRN = '#1f8a4a', BLUE = '#1f5fa8', YEL = '#ffe8a8', EPI = '#e39a80', DERM = '#f4c7ab', FOL = '#c47e66', HAIRC = '#3a2a22', MUS = '#c93a33', NERVE = '#f0bf2a', STEM = '#2fa860';
/** the board face: cream board, ink border, a divider line between the skin panel and the animal panel */
const chartTex = () => card('gchart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 6; g.beginPath(); g.moveTo(70, 478); g.lineTo(w - 70, 478); g.stroke();
});
/** a side-view orange tabby cat; puffed = arched back, spiky fur, bushy tail up, hissing */
const catTex = (puffed: boolean) => card(puffed ? 'gcatP' : 'gcat', 960, 640, (g) => {
  g.scale(2, 2); const OR = '#e8954a', ST = '#b8642a';
  g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = OR;
  const by = puffed ? 158 : 188, rx = puffed ? 138 : 128, ry = puffed ? 82 : 62;
  // tail
  g.lineWidth = puffed ? 40 : 22; g.strokeStyle = INK; g.beginPath();
  if (puffed) { g.moveTo(110, by); g.quadraticCurveTo(70, 90, 92, 28); } else { g.moveTo(110, by + 10); g.quadraticCurveTo(40, 230, 60, 150); }
  g.stroke(); g.lineWidth = puffed ? 28 : 12; g.strokeStyle = OR; g.stroke();
  // legs
  g.lineWidth = 8; g.strokeStyle = INK;
  for (const lx of [150, 190, 280, 318]) { g.beginPath(); g.roundRect(lx - 14, by + 10, 28, 292 - by - 10, 10); g.fill(); g.stroke(); }
  // body (spiky when puffed)
  g.beginPath();
  const N = puffed ? 44 : 60;
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = puffed && Math.sin(a) < 0.35 ? (i % 2 ? 0.9 : 1.08) : 1;
    const x = 230 + rx * r * Math.cos(a), y = by + ry * r * Math.sin(a) * (puffed && Math.sin(a) < 0 ? 1.15 : 1); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
  // stripes
  g.strokeStyle = ST; g.lineWidth = 9;
  for (const sx of [190, 230, 270]) { g.beginPath(); g.moveTo(sx, by - ry * 0.9); g.lineTo(sx + 8, by - ry * 0.35); g.stroke(); }
  // head
  const hx = 368, hy = puffed ? 150 : 140;
  g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = OR;
  for (const [ex, flat] of [[-28, puffed], [26, puffed]] as [number, boolean][]) { g.beginPath();
    if (flat) { g.moveTo(hx + ex - 22, hy - 30); g.lineTo(hx + ex + (ex < 0 ? -40 : 44), hy - 52); g.lineTo(hx + ex + 18, hy - 44); }
    else { g.moveTo(hx + ex - 22, hy - 34); g.lineTo(hx + ex, hy - 88); g.lineTo(hx + ex + 22, hy - 34); }
    g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(hx, hy, 56, 0, 7); g.fill(); g.stroke();
  // face
  g.fillStyle = INK;
  if (puffed) {
    for (const ex of [-20, 20]) { g.beginPath(); g.fillStyle = '#fff6c8'; g.arc(hx + ex, hy - 10, 13, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.ellipse(hx + ex, hy - 10, 4, 10, 0, 0, 7); g.fill(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 34, hy - 30); g.lineTo(hx - 8, hy - 22); g.moveTo(hx + 34, hy - 30); g.lineTo(hx + 8, hy - 22); g.stroke();
    g.fillStyle = '#7a1e24'; g.beginPath(); g.ellipse(hx + 4, hy + 24, 22, 16, 0, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
    g.fillStyle = '#ffffff'; for (const fx of [-8, 14]) { g.beginPath(); g.moveTo(hx + fx - 5, hy + 10); g.lineTo(hx + fx + 5, hy + 10); g.lineTo(hx + fx, hy + 24); g.closePath(); g.fill(); }
  } else {
    for (const ex of [-20, 20]) { g.beginPath(); g.arc(hx + ex, hy - 8, 6, 0, 7); g.fill(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 10, hy + 18); g.quadraticCurveTo(hx, hy + 26, hx, hy + 16); g.quadraticCurveTo(hx, hy + 26, hx + 10, hy + 18); g.stroke();
  }
  g.fillStyle = '#e4728a'; g.beginPath(); g.moveTo(hx - 7, hy + 6); g.lineTo(hx + 7, hy + 6); g.lineTo(hx, hy + 14); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; for (const s of [-1, 1]) for (const dy of [0, 10]) { g.beginPath(); g.moveTo(hx + s * 18, hy + 12 + dy * 0.5); g.lineTo(hx + s * 62, hy + 4 + dy); g.stroke(); }
});
/** a side-view grey lab mouse */
const mouseTex = () => card('gmouse', 720, 440, (g) => {
  g.scale(2, 2); g.lineWidth = 7; g.strokeStyle = INK;
  g.lineWidth = 7; g.beginPath(); g.moveTo(70, 160); g.quadraticCurveTo(10, 120, 40, 60); g.stroke(); g.strokeStyle = '#e8a0aa'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#a3a9b2';
  g.beginPath(); g.ellipse(170, 150, 105, 58, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(240, 110); g.quadraticCurveTo(330, 120, 338, 158); g.quadraticCurveTo(300, 186, 240, 186); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8a0aa'; g.beginPath(); g.arc(250, 92, 30, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(290, 140, 7, 0, 7); g.fill();
  g.fillStyle = '#e4728a'; g.beginPath(); g.arc(338, 158, 8, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; for (const dy of [-6, 6]) { g.beginPath(); g.moveTo(330, 160); g.lineTo(356, 160 + dy * 2); g.stroke(); }
  g.fillStyle = '#a3a9b2'; g.lineWidth = 6; for (const lx of [120, 220]) { g.beginPath(); g.roundRect(lx - 12, 192, 24, 22, 8); g.fill(); g.stroke(); }
});

// ---------------- the static set: the board ----------------
export const GooseSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    const meshes: THREE.Object3D[] = b.meshes({col: lookToon({vertexColors: true})});
    const face = new THREE.Mesh(PLANE, lookToon({map: chartTex()})); face.position.set(bx, y0 + h / 2, bz + 0.03); face.scale.set(w, h, 1); meshes.push(face);
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>);
};

// ---------------- story props ----------------
export type GsFx = {t: number; face: V3; ff: V3; snow?: number;
  gooseTag?: number; shiverSkin?: number; furTag?: number; barelyTag?: number; uselessTag?: number;
  skin?: number; muscle?: number; contract?: number; hairUp?: number; muscleTag?: number; coldTag?: number; scaredTag?: number; upTag?: number;
  cat?: number; catOut?: number; puff?: number; warm?: number; warmTag?: number; biggerTag?: number;
  mouse?: number; harvardTag?: number; miceTag?: number; nerve?: number; nerveTag?: number; stem?: number; stemTag?: number; sprout?: number; newTag?: number};

/** a flat bar on the board between two canvas points (px), width in px */
const seg = (key: string, a: [number, number], b: [number, number], wpx: number, mat: THREE.Material, dz: number) => {
  const A = bw(a[0], a[1], dz), B = bw(b[0], b[1], dz), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return <mesh key={key} geometry={BOX} material={mat} position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]]} rotation={[0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]} scale={[L, wpx * PXW, 0.006]} />;
};
const NERVE_PTS: [number, number][] = [[70, 415], [140, 404], [210, 414], [262, 402], [300, 388]];

export const GooseFX: React.FC<{fx: GsFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) {   // entering: drop in, overshoot, swing and settle
      s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k)) ;
    } else {       // leaving (k = -remaining): a quick swell, then shrink and flick away
      const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m);
      if (s < 0.03) return;
    }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  // ---- snow on the sidewalk (cold!) ----
  if ((fx.snow ?? 0) > 0) for (let i = 0; i < 34; i++) {
    const r1 = Math.sin(i * 12.9898) * 43758.5453, r2 = Math.sin(i * 78.233) * 12543.31, u1 = r1 - Math.floor(r1), u2 = r2 - Math.floor(r2);
    const y = 2.6 - ((t * (0.35 + 0.25 * u2) + u1 * 2.6) % 2.6), x = -1.7 + 3.6 * u1 + 0.08 * Math.sin(t * 1.3 + i), z = 6.3 + 2.0 * u2;
    els.push(<mesh key={'sn' + i} geometry={SPH} material={cm('#cfe6f7')} position={[x, y, z]} scale={0.016 * (0.7 + 0.6 * u2) * cl(fx.snow!)} />);
  }
  tag('goose', fx.gooseTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.1], [['GOOSEBUMPS', INK, 170]], CREAM, 0.68, 0.2, -0.04);
  tag('scaredH', fx.scaredTag, [F[0] + 0.12, F[1] + 0.52, F[2] + 0.12], [['SCARED?', '#ffffff', 190]], RED, 0.6, 0.2, 0.06);
  tag('fur', fx.furTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.12], [['NO FUR!', '#ffffff', 190]], RED, 0.5, 0.2, 0.05);
  tag('barely', fx.barelyTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.1], [['BARELY HELPS', INK, 160]], CREAM, 0.72, 0.2, -0.04);
  tag('useless', fx.uselessTag, [(F[0] + fx.ff[0]) / 2 + 0.1, 1.8, (F[2] + fx.ff[2]) / 2 + 0.14], [['NOT USELESS!', '#ffffff', 160]], RED, 1.0, 0.28, 0.04);
  // ---- the skin cross-section ----
  if ((fx.skin ?? 0) > 0) {
    const k = pop(fx.skin!), dy = (1 - cl(fx.skin! * 1.4)) * 60, up = fx.hairUp ?? 0, mk = fx.muscle ?? 0, ct = fx.contract ?? 0;
    const band = (key: string, y1: number, y2: number, col: string, dz: number) => { const a = bw(300, y1 + dy, dz), b = bw(300, y2 + dy, dz);
      els.push(<mesh key={key} geometry={BOX} material={cm(col)} position={[a[0], (a[1] + b[1]) / 2, a[2]]} scale={[480 * PXW * k, Math.abs(a[1] - b[1]) * k, 0.006]} />); };
    band('derm', DERM_Y, SKIN_B, DERM, 0.004); band('epi', SKIN_Y, DERM_Y, EPI, 0.006);
    HAIRS.forEach((x, i) => {
      const lag = cl(up * 1.25 - i * 0.12), u = lag < 1 ? 1 + 1.6 * Math.pow(lag - 1, 3) + 0.6 * Math.pow(lag - 1, 2) : 1;   // overshoot
      const ang = 1.15 - 1.1 * cl(u, 0, 1.15) + 0.03 * Math.sin(t * 3 + i) + 0.05 * (fx.shiverSkin ?? 0) * Math.sin(t * 40 + i * 2);
      const sy = SKIN_Y + dy, ry = ROOT_Y + dy, bump = 5 + 22 * cl(lag);
      // the bump rising on the surface
      const bp = bw(x, sy, 0.008); els.push(<mesh key={'bump' + i} geometry={SPH} material={cm(EPI)} position={bp} scale={[40 * PXW * k, bump * PXW * k, 0.004]} />);
      if (lag > 0.35 && lag < 1) { const u2 = (lag - 0.35) / 0.65, rs = (20 + 60 * u2) * PXW, rw = 1 - u2;
        els.push(<mesh key={'bring' + i} geometry={RING2} material={cm(HAIRC)} position={bw(x, sy - 8, 0.02)} scale={[rs, rs * 0.55, rs * 0.2 * rw + 0.0005]} />); }
      // follicle + root bulb
      els.push(seg('fol' + i, [x, ry], [x, sy], 18 * k, cm(FOL), 0.009));
      els.push(<mesh key={'bulb' + i} geometry={SPH} material={cm(FOL)} position={bw(x, ry, 0.01)} scale={[16 * PXW * k, 16 * PXW * k, 0.004]} />);
      // the hair shaft from the surface
      const L = HAIR_L * k, tip: [number, number] = [x + Math.sin(ang) * L, sy - bump * 0.6 - Math.cos(ang) * L];
      els.push(seg('hair' + i, [x, sy - bump * 0.6], tip, 8, cm(HAIRC), 0.012));
      els.push(seg('hroot' + i, [x, ry], [x, sy - bump * 0.6], 7, cm(HAIRC), 0.011));
      // the tiny muscle: follicle -> upper skin, shorter and thicker when it contracts
      if (mk > 0) { const q = pop(mk), A: [number, number] = [x + 7, ry - 22], B: [number, number] = [x + 62, DERM_Y + 14 + dy], c2 = ct * (0.9 + 0.1 * Math.sin(t * 20));
        const Bc: [number, number] = [A[0] + (B[0] - A[0]) * (1 - 0.22 * c2) * q, A[1] + (B[1] - A[1]) * (1 - 0.22 * c2) * q];
        els.push(seg('mus' + i, A, Bc, (11 + 9 * c2) * q, cm(MUS), 0.013)); }
    });
    // the nerve: a yellow line that grows along the skin to the middle follicle (+ a branch to its muscle)
    if ((fx.nerve ?? 0) > 0) { const n = fx.nerve! * (NERVE_PTS.length - 1);
      for (let j = 0; j < NERVE_PTS.length - 1; j++) { const p = cl(n - j); if (p <= 0) break; const a = NERVE_PTS[j], b = NERVE_PTS[j + 1];
        els.push(seg('nv' + j, [a[0], a[1] + dy], [a[0] + (b[0] - a[0]) * p, a[1] + dy + (b[1] - a[1]) * p], 9, cm(NERVE), 0.014)); }
      const br = cl(n - (NERVE_PTS.length - 2)); if (br > 0) els.push(seg('nvb', [262, 402 + dy], [262 + (307 - 262) * br, 402 + dy + (363 - 402) * br], 7, cm(NERVE), 0.014)); }
    if ((fx.nerve ?? 0) > 0.25) { const L: number[] = [0]; for (let j = 1; j < NERVE_PTS.length; j++) L.push(L[j - 1] + Math.hypot(NERVE_PTS[j][0] - NERVE_PTS[j - 1][0], NERVE_PTS[j][1] - NERVE_PTS[j - 1][1]));
      const tot = L[L.length - 1], reach = tot * fx.nerve!;
      for (let q = 0; q < 3; q++) { const d = ((t * 1.7 + q / 3) % 1) * tot; if (d > reach) continue; let j = 1; while (j < L.length - 1 && L[j] < d) j++;
        const a = NERVE_PTS[j - 1], b = NERVE_PTS[j], u = (d - L[j - 1]) / (L[j] - L[j - 1]);
        els.push(<mesh key={'np' + q} geometry={SPH} material={cm('#fff3b0')} position={bw(a[0] + (b[0] - a[0]) * u, a[1] + dy + (b[1] - a[1]) * u, 0.02)} scale={[10 * PXW, 10 * PXW, 0.004]} />); } }
    // stem cells at the middle root, pulsing awake
    if ((fx.stem ?? 0) > 0) [[282, 372], [318, 372], [300, 402]].forEach(([sx, sy2], j) => { const q = pop(fx.stem!) * (1 + 0.18 * Math.sin(t * 9 + j * 2));
      els.push(<mesh key={'stem' + j} geometry={SPH} material={cm(STEM)} position={bw(sx, sy2 + dy, 0.016)} scale={[11 * PXW * q, 11 * PXW * q, 0.004]} />); });
    if ((fx.stem ?? 0) > 0) for (let q = 0; q < 2; q++) { const u = (t * 1.4 + q * 0.5) % 1, rs = (18 + 46 * u) * PXW * cl(fx.stem! * 2);
      els.push(<mesh key={'sring' + q} geometry={RING2} material={cm(STEM)} position={bw(300, 385 + dy, 0.018)} scale={[rs, rs, 0.004 * (1 - u) + 0.0004]} />); }
    // new hairs sprouting between the old ones
    if ((fx.sprout ?? 0) > 0) [245, 355, 140, 460].forEach((sx, j) => { const L = 95 * pop(cl(fx.sprout! * 1.35 - j * 0.12)) * (j > 1 ? 0.8 : 1); if (L <= 2) return;
      els.push(seg('spr' + j, [sx, SKIN_Y + dy], [sx + 6 * Math.sin(t * 3 + j), SKIN_Y + dy - L], 8, cm(HAIRC), 0.012)); });
  }
  tag('muscle', fx.muscleTag, bw(300, 58, 0.05), [['TINY MUSCLE', INK, 170]], YEL, 0.92, 0.21, -0.02, 0.015);
  tag('cold', fx.coldTag, bw(300, 66, 0.05), [['COLD', '#ffffff', 190]], BLUE, 0.56, 0.21, -0.04);
  tag('up', fx.upTag, bw(300, 58, 0.05), [['HAIR UP!', INK, 190]], YEL, 0.76, 0.21, 0.03);
  tag('nerveT', fx.nerveTag, bw(300, 58, 0.05), [['NERVE', INK, 190]], YEL, 0.59, 0.21, -0.03);
  tag('newT', fx.newTag, bw(300, 58, 0.06), [['NEW HAIR!', '#ffffff', 180]], GRN, 0.78, 0.21, 0.03);
  tag('stemT', fx.stemTag, bw(300, 58, 0.05), [['STEM CELLS', '#ffffff', 170]], GRN, 0.87, 0.21, 0.02, 0.015);
  // ---- the animal panel ----
  if ((fx.cat ?? 0) > 0) { const k = cl(fx.cat!), out = sm(fx.catOut ?? 0), pf = fx.puff ?? 0, puffed = pf > 0;
    const q = puffed ? pop(pf) * (1 + 0.025 * Math.sin(t * 30) * cl(pf)) : 1, dx = (1 - sm(k)) * 300 - out * 120, hop = puffed ? 12 * Math.sin(Math.PI * cl(pf * 1.4)) : 4 * Math.sin(t * 4);
    const br = 1 + 0.025 * Math.sin(t * (puffed ? 9 : 3.4)); const W = 360 * PXW * q * Math.max(0.001, 1 - out) / Math.sqrt(br), H = 240 * PXW * q * Math.max(0.001, 1 - out) * br;
    if (out < 0.98) els.push(<mesh key="cat" geometry={PLANE} material={tm(catTex(puffed), puffed ? 'gcatP' : 'gcat', true)} position={bw(ANIMAL[0] + dx, ANIMAL[1] - hop, 0.02)} rotation={[0, 0, 0.03 * Math.sin(t * 2.2)]} scale={[W, H, 1]} />);
    // warm air trapped in the fur: little orange puffs circling over the body
    if ((fx.warm ?? 0) > 0 && out < 0.5) for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * 1.05, wq = pop(cl(fx.warm! * 1.3 - i * 0.08));
      if (wq <= 0) continue; const px = ANIMAL[0] + dx - 50 + 110 * Math.cos(a) * 0.9, py = ANIMAL[1] - 20 + 40 * Math.sin(a * 1.3);
      els.push(<mesh key={'warm' + i} geometry={SPH} material={cm('#ffe066')} position={bw(px, py, 0.05)} scale={[13 * PXW * wq, 13 * PXW * wq, 0.004]} />); }
  }
  if ((fx.mouse ?? 0) > 0) { const k = fx.mouse!, dx = (1 - sm(cl(k))) * 320, bob = 5 * Math.abs(Math.sin(t * 5));
    els.push(<mesh key="mouse" geometry={PLANE} material={tm(mouseTex(), 'gmouse', true)} position={bw(ANIMAL[0] + dx, ANIMAL[1] - 22 - bob, 0.02)} rotation={[0, 0, 0.04 * Math.sin(t * 3)]} scale={[270 * PXW, 165 * PXW, 1]} />); }
  tag('warmT', fx.warmTag, bw(300, 503, 0.06), [['WARM AIR', INK, 190]], YEL, 0.73, 0.21, -0.03);
  tag('bigger', fx.biggerTag, bw(300, 503, 0.06), [['LOOK BIGGER', '#ffffff', 170]], RED, 0.90, 0.21, 0.03);
  tag('harvard', fx.harvardTag, bw(300, 503, 0.06), [['HARVARD 2020', INK, 170]], CREAM, 0.92, 0.21, -0.02);
  tag('mice', fx.miceTag, bw(300, 752, 0.06), [['IN MICE', INK, 190]], YEL, 0.59, 0.18, 0.03);
  return <>{els}</>;
};
void DISC; void WEDGE; void bm; void gm; void fadeM; void CYL; void CONE; void RING; void BCY;
