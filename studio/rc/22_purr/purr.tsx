// "How cats purr" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the PURR board (a voice-box cross-section on top, the cat panel below) and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, WALL_L, WALL_R, PIPE_T, PIPE_B, FOLD_Y, MIDX, BRAIN, ANIMAL, type V3} from './purr_data';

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



const GRN = '#1f8a4a', BLUE = '#1f5fa8', YEL = '#ffe8a8', WALL = '#c47e66', PIPE = '#f8dccf', FOLD = '#d65a6e', PAD = '#ffd3df', NERVE = '#f0bf2a', AIR = '#ffa53a';
/** the board face: cream board, ink border, a divider line between the voice-box panel and the cat panel */
const chartTex = () => card('pchart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 6; g.beginPath(); g.moveTo(70, 478); g.lineTo(w - 70, 478); g.stroke();
});
type CatMode = 'calm' | 'happy' | 'hurt';
/** a side-view orange tabby cat (from the Goosebumps board): calm, happy (eyes shut, purring) or hurt (bandaged paw, worried) */
const catTex = (mode: CatMode) => card('pcat' + mode, 960, 640, (g) => {
  g.scale(2, 2); const OR = '#e8954a', ST = '#b8642a', by = 188, rx = 128, ry = 62;
  g.lineWidth = 22; g.strokeStyle = INK; g.beginPath();
  if (mode === 'hurt') { g.moveTo(110, by + 10); g.quadraticCurveTo(60, 260, 120, 280); } else { g.moveTo(110, by + 10); g.quadraticCurveTo(40, 230, 60, 150); }
  g.stroke(); g.lineWidth = 12; g.strokeStyle = OR; g.stroke();
  g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = OR;
  for (const lx of [150, 190, 280, 318]) { g.beginPath(); g.roundRect(lx - 14, by + 10, 28, 292 - by - 10, 10); g.fill(); g.stroke(); }
  if (mode === 'hurt') {   // a white bandage on the front paw
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(318 - 19, 236, 38, 34, 6); g.fill(); g.lineWidth = 5; g.stroke();
    g.lineWidth = 3; for (const yy of [247, 258]) { g.beginPath(); g.moveTo(318 - 17, yy); g.lineTo(318 + 17, yy); g.stroke(); }
    g.fillStyle = OR; g.lineWidth = 8;
  }
  g.beginPath(); g.ellipse(230, by, rx, ry, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.strokeStyle = ST; g.lineWidth = 9;
  for (const sx of [190, 230, 270]) { g.beginPath(); g.moveTo(sx, by - ry * 0.9); g.lineTo(sx + 8, by - ry * 0.35); g.stroke(); }
  const hx = 368, hy = 140;
  g.strokeStyle = INK; g.lineWidth = 8; g.fillStyle = OR;
  for (const ex of [-28, 26]) { g.beginPath();
    if (mode === 'hurt') { g.moveTo(hx + ex - 22, hy - 32); g.lineTo(hx + ex + (ex < 0 ? -26 : 30), hy - 74); g.lineTo(hx + ex + 20, hy - 40); }
    else { g.moveTo(hx + ex - 22, hy - 34); g.lineTo(hx + ex, hy - 88); g.lineTo(hx + ex + 22, hy - 34); }
    g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(hx, hy, 56, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; g.strokeStyle = INK;
  if (mode === 'happy') {   // eyes shut in bliss, small smile
    g.lineWidth = 6; for (const ex of [-20, 20]) { g.beginPath(); g.arc(hx + ex, hy - 6, 9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 12, hy + 16); g.quadraticCurveTo(hx - 6, hy + 26, hx, hy + 17); g.quadraticCurveTo(hx + 6, hy + 26, hx + 12, hy + 16); g.stroke();
  } else if (mode === 'hurt') {   // worried brows, wide sad eyes, wobbly mouth
    for (const ex of [-20, 20]) { g.beginPath(); g.fillStyle = '#ffffff'; g.arc(hx + ex, hy - 6, 11, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(hx + ex, hy - 3, 6, 0, 7); g.fill(); }
    g.lineWidth = 6; g.beginPath(); g.moveTo(hx - 32, hy - 22); g.lineTo(hx - 10, hy - 30); g.moveTo(hx + 32, hy - 22); g.lineTo(hx + 10, hy - 30); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 12, hy + 24); g.quadraticCurveTo(hx - 6, hy + 16, hx, hy + 22); g.quadraticCurveTo(hx + 6, hy + 16, hx + 12, hy + 24); g.stroke();
  } else {
    for (const ex of [-20, 20]) { g.beginPath(); g.arc(hx + ex, hy - 8, 6, 0, 7); g.fill(); }
    g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 10, hy + 18); g.quadraticCurveTo(hx, hy + 26, hx, hy + 16); g.quadraticCurveTo(hx, hy + 26, hx + 10, hy + 18); g.stroke();
  }
  g.fillStyle = '#e4728a'; g.beginPath(); g.moveTo(hx - 7, hy + 6); g.lineTo(hx + 7, hy + 6); g.lineTo(hx, hy + 14); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; for (const s of [-1, 1]) for (const dy of [0, 10]) { g.beginPath(); g.moveTo(hx + s * 18, hy + 12 + dy * 0.5); g.lineTo(hx + s * 62, hy + 4 + dy); g.stroke(); }
});
/** a pink cartoon brain (the old idea) */
const brainTex = () => card('pbrain', 600, 440, (g) => {
  g.scale(2, 2); g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#f29bb0';
  g.beginPath();
  const bumps: [number, number, number][] = [[80, 120, 52], [140, 80, 56], [205, 82, 52], [250, 128, 48], [220, 170, 50], [150, 178, 54], [90, 166, 46]];
  for (const [x, y, r] of bumps) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
  g.fill(); g.stroke(); g.fillStyle = '#f29bb0';
  g.beginPath(); g.ellipse(165, 128, 92, 62, 0, 0, 7); g.fill();
  g.lineWidth = 6; g.strokeStyle = '#a8475e';
  for (const [a, b, c, d] of [[110, 100, 150, 130], [170, 90, 160, 140], [200, 120, 230, 150], [120, 150, 170, 160], [90, 125, 115, 145]]) { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + 14, (b + d) / 2 - 12, c, d); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(165, 70); g.quadraticCurveTo(150, 128, 170, 186); g.stroke();
});

/** one comic vibration arc ')' (blue, ink outline) */
const arcTex = () => card('parc', 200, 400, (g) => {
  g.beginPath(); g.arc(-150, 200, 280, -0.62, 0.62); g.lineWidth = 46; g.strokeStyle = INK; g.stroke(); g.lineWidth = 26; g.strokeStyle = '#2f7fd8'; g.stroke();
});

// ---------------- the static set: the board ----------------
export const PurrSet: React.FC = () => {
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
export type PrFx = {t: number; face: V3; ff: V3;
  purrQ?: number; decadesTag?: number; lowTag?: number; twistTag?: number;
  diag?: number; brain?: number; nerve?: number; twitch?: number; brainX?: number; air?: number; vib?: number; pads?: number; rings?: number;
  oldTag?: number; testTag?: number; warmTag?: number; noBrainTag?: number; purrTag?: number; padsTag?: number;
  cat?: number; catOut?: number; happy?: number; hurt?: number; catRings?: number; rateTag?: number; stressTag?: number; hurtTag?: number};

/** a flat bar on the board between two canvas points (px), width in px */
const seg = (key: string, a: [number, number], b: [number, number], wpx: number, mat: THREE.Material, dz: number) => {
  const A = bw(a[0], a[1], dz), B = bw(b[0], b[1], dz), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return <mesh key={key} geometry={BOX} material={mat} position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]]} rotation={[0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]} scale={[L, wpx * PXW, 0.006]} />;
};
const NERVE_PTS: [number, number][] = [[BRAIN[0] + 40, BRAIN[1] + 30], [232, 280], [246, 294], [WALL_L + 6, FOLD_Y]];

export const PurrFX: React.FC<{fx: PrFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) {   // entering: drop in, overshoot, swing and settle
      s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else {       // leaving (k = -remaining): a quick swell, then shrink and flick away
      const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m);
      if (s < 0.03) return;
    }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  /** purr buzz: three comic ')' arcs that pulse outward from a canvas point; rot 0 = to the right, -PI/2 = upward */
  const rings = (key: string, k: number | undefined, cx: number, cy: number, r0: number, r1: number, _col: string, speed = 1.6, rot = 0, mirror = false) => {
    if (!k || k <= 0) return;
    for (const sg of mirror ? [1, -1] : [1]) for (let q = 0; q < 3; q++) { const u = (t * speed + q / 3) % 1, d = r0 + (r1 - r0) * u, fade = Math.sin(Math.PI * u), sc = (0.55 + 0.6 * u) * cl(k * 1.5) * (0.25 + 0.75 * fade);
      if (sc < 0.05) continue; const a = rot + (sg < 0 ? Math.PI : 0);
      els.push(<mesh key={key + sg + q} geometry={PLANE} material={tm(arcTex(), 'parc', true)} position={bw(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 0.03 + 0.001 * q)} rotation={[0, 0, -a]} scale={[48 * PXW * sc, 96 * PXW * sc, 1]} />); }
  };
  // ---- tags next to the people ----
  tag('purrQ', fx.purrQ, bw(300, 503, 0.06), [['PURR?', INK, 200]], YEL, 0.62, 0.25, -0.04);
  tag('decades', fx.decadesTag, [F[0] + 0.12, F[1] + 0.5, F[2] + 0.12], [['NO ANSWER', '#ffffff', 180]], RED, 1.15, 0.32, 0.05);
  tag('low', fx.lowTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.12], [['SO LOW!', '#ffffff', 190]], RED, 0.56, 0.2, -0.04);
  tag('twist', fx.twistTag, [(F[0] + fx.ff[0]) / 2 + 0.1, 1.8, (F[2] + fx.ff[2]) / 2 + 0.14], [['THE TWIST', INK, 170]], YEL, 1.15, 0.33, 0.04);
  // ---- the voice-box cross-section ----
  if ((fx.diag ?? 0) > 0) {
    const k = pop(fx.diag!), dy = (1 - cl(fx.diag! * 1.4)) * 60, pd = fx.pads ?? 0, vib = fx.vib ?? 0;
    // windpipe: light inside + two walls
    { const a = bw(MIDX, PIPE_T + dy, 0.004), b = bw(MIDX, PIPE_B + dy, 0.004);
      els.push(<mesh key="pipe" geometry={BOX} material={cm(PIPE)} position={[a[0], (a[1] + b[1]) / 2, a[2]]} scale={[(WALL_R - WALL_L) * PXW * k, Math.abs(a[1] - b[1]) * k, 0.006]} />); }
    els.push(seg('wallL', [WALL_L, PIPE_B + dy], [WALL_L, PIPE_T + dy], 18 * k, cm(WALL), 0.008));
    els.push(seg('wallR', [WALL_R, PIPE_B + dy], [WALL_R, PIPE_T + dy], 18 * k, cm(WALL), 0.008));
    // nerve pulses arriving -> twitch spikes (old idea)
    const ph = (t * 1.8) % 1, spike = (fx.twitch ?? 0) * Math.max(0, 1 - ph / 0.28);
    // vibration: fast flutter, slower and bigger once the pads are in
    const rate = 7 - 3.2 * pd, osc = Math.sin(2 * Math.PI * rate * t);
    const gap = 4 + vib * (9 + 9 * osc) * (1 + 0.5 * pd) + 16 * spike, tipDy = -vib * 9 * Math.sin(2 * Math.PI * rate * t + 0.7) * (1 + 0.4 * pd) - 10 * spike;
    const fy = FOLD_Y + dy, half = (MIDX - WALL_L) * k;
    const tipL: [number, number] = [WALL_L + half - gap / 2 - 18, fy + tipDy], tipR: [number, number] = [WALL_R - half + gap / 2 + 18, fy + tipDy];
    els.push(seg('foldL', [WALL_L + 4, fy], tipL, 38, cm(FOLD), 0.012));
    els.push(seg('foldR', [WALL_R - 4, fy], tipR, 38, cm(FOLD), 0.012));
    els.push(<mesh key="tipL" geometry={SPH} material={cm(FOLD)} position={bw(tipL[0], tipL[1], 0.012)} scale={[19 * PXW * k, 19 * PXW * k, 0.004]} />);
    els.push(<mesh key="tipR" geometry={SPH} material={cm(FOLD)} position={bw(tipR[0], tipR[1], 0.012)} scale={[19 * PXW * k, 19 * PXW * k, 0.004]} />);
    // the soft pads inside the folds
    if (pd > 0) [0, 1].forEach((j) => { const tip = j ? tipR : tipL, base = j ? WALL_R : WALL_L, q = pop(cl(pd * 1.3 - j * 0.15)) * (1 + 0.06 * Math.sin(t * 6 + j));
      const px = tip[0] + (base - tip[0]) * 0.3, py = fy + (tip[1] - fy) * 0.68;
      els.push(<mesh key={'pad' + j} geometry={SPH} material={cm(PAD)} position={bw(px, py, 0.02)} scale={[28 * PXW * q, 15 * PXW * q, 0.004]} />); });
    // warm air puffs rising through the windpipe and squeezing through the gap
    if ((fx.air ?? 0) > 0) for (let i = 0; i < 8; i++) {
      const u = (t * 0.85 + i / 8) % 1, y = PIPE_B - 14 + dy - u * (PIPE_B - PIPE_T + 10), near = Math.max(0, 1 - Math.abs(y - fy) / 70);
      const x = MIDX + (1 - near) * 48 * Math.sin(i * 2.4 + t * 1.3), q = pop(cl(fx.air! * 1.4 - i * 0.06)) * (1 - 0.45 * near) * Math.min(1, (1 - u) * 6);
      if (q <= 0.02) continue;
      els.push(<mesh key={'air' + i} geometry={SPH} material={cm(AIR)} position={bw(x, y, 0.016)} scale={[16 * PXW * q, 16 * PXW * q, 0.004]} />);
    }
    // the brain (old idea) + its nerve to the folds
    if ((fx.brain ?? 0) !== 0) { const bk = fx.brain! > 0 ? pop(fx.brain!) : Math.max(0, -fx.brain!), wob = 0.04 * Math.sin(t * 3);
      if (bk > 0.02) els.push(<mesh key="brain" geometry={PLANE} material={tm(brainTex(), 'pbrain', true)} position={bw(BRAIN[0], BRAIN[1] + dy, 0.02)} rotation={[0, 0, wob]} scale={[118 * PXW * bk, 87 * PXW * bk, 1]} />);
      const nv = (fx.nerve ?? 0) * bk;
      if (nv > 0) { const n = nv * (NERVE_PTS.length - 1);
        for (let j = 0; j < NERVE_PTS.length - 1; j++) { const p = cl(n - j); if (p <= 0) break; const a = NERVE_PTS[j], b = NERVE_PTS[j + 1];
          els.push(seg('nv' + j, [a[0], a[1] + dy], [a[0] + (b[0] - a[0]) * p, a[1] + dy + (b[1] - a[1]) * p], 9, cm(NERVE), 0.014)); }
        if ((fx.twitch ?? 0) > 0 && nv > 0.95) { const L: number[] = [0]; for (let j = 1; j < NERVE_PTS.length; j++) L.push(L[j - 1] + Math.hypot(NERVE_PTS[j][0] - NERVE_PTS[j - 1][0], NERVE_PTS[j][1] - NERVE_PTS[j - 1][1]));
          const d = ph * L[L.length - 1]; let j = 1; while (j < L.length - 1 && L[j] < d) j++;
          const a = NERVE_PTS[j - 1], b = NERVE_PTS[j], u = (d - L[j - 1]) / (L[j] - L[j - 1]);
          els.push(<mesh key="spark" geometry={SPH} material={cm('#fff3b0')} position={bw(a[0] + (b[0] - a[0]) * u, a[1] + dy + (b[1] - a[1]) * u, 0.02)} scale={[13 * PXW, 13 * PXW, 0.004]} />); }
      }
      // the red X over the brain (no brain)
      if ((fx.brainX ?? 0) > 0) { const q = pop(fx.brainX!), r = 56 * q;
        els.push(seg('x1', [BRAIN[0] - r, BRAIN[1] + dy - r * 0.75], [BRAIN[0] + r, BRAIN[1] + dy + r * 0.75], 16, cm(RED), 0.03));
        els.push(seg('x2', [BRAIN[0] - r, BRAIN[1] + dy + r * 0.75], [BRAIN[0] + r, BRAIN[1] + dy - r * 0.75], 16, cm(RED), 0.03)); }
    }
    rings('frings', fx.rings, MIDX, fy, 50, 150, BLUE, 1.5 - 0.6 * pd, -Math.PI / 2);
  }
  tag('old', fx.oldTag, bw(300, 88, 0.05), [['OLD IDEA', INK, 190]], CREAM, 0.72, 0.22, -0.03);
  tag('test', fx.testTag, bw(310, 92, 0.05), [['2023 TEST', INK, 190]], YEL, 0.74, 0.22, 0.03);
  tag('warmT', fx.warmTag, bw(310, 92, 0.06), [['WARM AIR', '#ffffff', 190]], '#c2410c', 0.72, 0.22, -0.02);
  tag('nobrain', fx.noBrainTag, bw(320, 92, 0.05), [['NO BRAIN', '#ffffff', 190]], RED, 0.7, 0.22, -0.04);
  tag('purrT', fx.purrTag, bw(330, 92, 0.06), [['IT PURRED!', '#ffffff', 180]], GRN, 0.78, 0.22, 0.03);
  tag('padsT', fx.padsTag, bw(348, 132, 0.05), [['SOFT PADS', INK, 190]], YEL, 0.72, 0.22, -0.02);
  // ---- the cat panel ----
  if ((fx.cat ?? 0) > 0) { const k = cl(fx.cat!), out = sm(fx.catOut ?? 0), mode: CatMode = (fx.hurt ?? 0) > 0 ? 'hurt' : (fx.happy ?? 0) > 0 ? 'happy' : 'calm';
    const sw = (fx.hurt ?? 0) > 0 ? pop(fx.hurt!) : 1, dx = (1 - sm(k)) * 300 - out * 120, purr = fx.catRings ?? 0;
    const br = 1 + 0.03 * Math.sin(t * 3.4) + 0.012 * purr * Math.sin(t * 17), hop = 4 * Math.sin(t * 4) + (1 - sw) * 10;
    const W = 450 * PXW * Math.max(0.001, 1 - out) * sw / Math.sqrt(br), H = 300 * PXW * Math.max(0.001, 1 - out) * sw * br;
    if (out < 0.98) els.push(<mesh key="cat" geometry={PLANE} material={tm(catTex(mode), 'pcat' + mode, true)} position={bw(ANIMAL[0] + dx, ANIMAL[1] - hop, 0.02)} rotation={[0, 0, 0.03 * Math.sin(t * 2.2)]} scale={[W, H, 1]} />);
    if (out < 0.5) rings('crings', purr, ANIMAL[0] + dx + 185, ANIMAL[1] + 30, 10, 70, BLUE, 1.7);
  }
  tag('rate', fx.rateTag, bw(300, 503, 0.06), [['25 A SECOND', INK, 180]], CREAM, 0.9, 0.21, -0.03);
  tag('stress', fx.stressTag, bw(300, 503, 0.06), [['STRESSED', '#ffffff', 190]], BLUE, 0.74, 0.21, 0.03);
  tag('hurtT', fx.hurtTag, bw(300, 503, 0.07), [['OR HURT', '#ffffff', 190]], RED, 0.68, 0.21, -0.03);
  return <>{els}</>;
};
void DISC; void WEDGE; void bm; void gm; void fadeM; void CYL; void CONE; void RING; void BCY;
