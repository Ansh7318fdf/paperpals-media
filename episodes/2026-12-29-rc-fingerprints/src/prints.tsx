// "Why do we have fingerprints?" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the PRINT board on the sidewalk with four panels (TIP: a big fingertip with a whorl; LAB: a finger in side view on a
// sliding plastic strip + a grip meter + a zoom bubble of the ridges; FAKE: a rubber fingertip sliding over a bumpy surface + a
// vibration screen; KOALA: your print next to a koala's, the koala peeks over the top edge) and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, WHORL, PAD_Y, STRIP_H, METER, METER_R, BUB, BUB_R, SCREEN, SURF_Y, PRINT_L, PRINT_R, type V3} from './prints_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), SPH = new THREE.SphereGeometry(1, 22, 16);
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

const CREAM = '#f3e9d2', RED = '#d0202a', GRN = '#1f8a4a', BLUE = '#1f5fa8', YEL = '#ffe8a8', ORANGE = '#c2410c', PURPLE = '#5b3a8c';
const SKIN = '#f2c7a5', SKIN_D = '#c98a6c', RIDGE = '#b06f55', PLASTIC = '#bfe3ee', RUBBER = '#d79a86', METAL = '#8d99a6', KOALA = '#8e9399';
const plaque = (key: string, lines: [string, string, number][], bg = CREAM, W = 768, H = 300) => card('pl2:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();   // hard sticker shadow
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();   // soft top sheen
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90, size); g.fillText(t, cw / 2, ch * (i + 0.5) / n + 6); });
});

/** a fingerprint: a whorl core + loops opening downward, drawn as thick ridge lines */
function drawPrint(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, lw: number, col: string, tilt = 0, seed = 0) {
  g.save(); g.translate(cx, cy); g.rotate(tilt); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  const n = 9;
  for (let i = 1; i <= n; i++) {
    const k = i / n, a = rx * k, b = ry * k, gap = i <= 4 ? 0.55 + 0.25 * Math.sin(i * 1.7 + seed) : 1.3 - 0.05 * i, a0 = Math.PI * 0.5 + gap / 2 + 0.3 * Math.sin(i * 2.3 + seed);
    g.beginPath(); g.ellipse(0, i <= 4 ? 0 : -b * 0.06, a, b, 0, a0, a0 + Math.PI * 2 - gap); g.stroke();
  }
  // the lower ridges run across (under the loops)
  for (let i = 0; i < 3; i++) { const y = ry * (0.82 + i * 0.13); g.beginPath(); g.moveTo(-rx * (0.95 - i * 0.12), y - 14); g.quadraticCurveTo(0, y + 16 + i * 4, rx * (0.95 - i * 0.12), y - 14); g.stroke(); }
  g.restore();
}
const board = (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = CREAM; g.fillRect(0, 0, w, h); };
const border = (g: CanvasRenderingContext2D, w: number, h: number) => { g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14); };

/** the four board panels */
const panelTex = (name: string) => card('panel:' + name, BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY; board(g, w, h); g.strokeStyle = INK; g.lineWidth = 7;
  if (name === 'tip') {   // a big fingertip from the front, the pad covered in a whorl
    g.fillStyle = SKIN; g.beginPath(); g.moveTo(140, h); g.lineTo(140, 290); g.arc(300, 290, 160, Math.PI, 0); g.lineTo(460, h); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(201,138,108,0.35)'; g.beginPath(); g.ellipse(300, 720, 110, 22, 0, 0, 7); g.fill();   // a knuckle crease
    g.strokeStyle = SKIN_D; g.lineWidth = 5; g.beginPath(); g.moveTo(210, 712); g.quadraticCurveTo(300, 730, 390, 712); g.stroke();
    drawPrint(g, WHORL[0], WHORL[1], 118, 168, 8, RIDGE);
  }
  if (name === 'lab') {   // a finger in side view (pad down, nail up), pointing right; the strip + meter are meshes
    g.fillStyle = SKIN; g.beginPath(); g.moveTo(14, 330); g.lineTo(350, 330); g.quadraticCurveTo(440, 330, 440, 400); g.quadraticCurveTo(440, PAD_Y, 350, PAD_Y); g.lineTo(14, PAD_Y); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f7ddd0'; g.beginPath(); g.moveTo(330, 330); g.quadraticCurveTo(405, 326, 425, 352); g.lineTo(336, 352); g.closePath(); g.fill(); g.stroke();   // nail
    g.strokeStyle = SKIN_D; g.lineWidth = 5; for (const x of [120, 132]) { g.beginPath(); g.moveTo(x, 336); g.quadraticCurveTo(x - 8, 400, x, 464); g.stroke(); }   // knuckle creases
    g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 5;   // the ridges along the pad
    for (let x = 170; x <= 400; x += 18) { g.beginPath(); g.arc(x, PAD_Y - 2, 8, 0, Math.PI); g.fill(); g.stroke(); }
    // the clamp holding the finger + the plastic's track
    g.fillStyle = METAL; g.lineWidth = 7; g.beginPath(); g.roundRect(40, 300, 60, 200, 10); g.fill(); g.stroke();
    g.fillStyle = '#6b7684'; for (const y of [322, 478]) { g.beginPath(); g.arc(70, y, 9, 0, 7); g.fill(); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(24, PAD_Y + STRIP_H + 12); g.lineTo(576, PAD_Y + STRIP_H + 12); g.stroke();
    g.fillStyle = INK; for (const x of [60, 300, 540]) { g.beginPath(); g.arc(x, PAD_Y + STRIP_H + 12, 8, 0, 7); g.fill(); }
  }
  if (name === 'fake') {   // the vibration screen + a bumpy surface; the rubber fingertip is a mesh
    const {c, w: sw, h: sh} = SCREEN;
    g.fillStyle = '#3b3f46'; g.beginPath(); g.roundRect(c[0] - sw / 2 - 16, c[1] - sh / 2 - 16, sw + 32, sh + 32, 22); g.fill(); g.stroke();
    g.fillStyle = '#16302a'; g.beginPath(); g.roundRect(c[0] - sw / 2, c[1] - sh / 2, sw, sh, 12); g.fill(); g.lineWidth = 5; g.stroke();
    g.strokeStyle = 'rgba(120,200,160,0.22)'; g.lineWidth = 2;
    for (let x = c[0] - sw / 2 + 40; x < c[0] + sw / 2; x += 40) { g.beginPath(); g.moveTo(x, c[1] - sh / 2 + 4); g.lineTo(x, c[1] + sh / 2 - 4); g.stroke(); }
    for (let y = c[1] - sh / 2 + 38; y < c[1] + sh / 2; y += 38) { g.beginPath(); g.moveTo(c[0] - sw / 2 + 4, y); g.lineTo(c[0] + sw / 2 - 4, y); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 7; g.fillStyle = '#5b6068'; g.beginPath(); g.roundRect(c[0] - 20, c[1] + sh / 2 + 16, 40, 40, 6); g.fill(); g.stroke();   // stand
    // the bumpy surface (a rough strip, bumps on top)
    g.fillStyle = '#c9a46a'; g.beginPath(); g.moveTo(26, SURF_Y + 52); g.lineTo(26, SURF_Y);
    for (let x = 26; x < 574; x += 26) g.arc(x + 13, SURF_Y, 13, Math.PI, 0);
    g.lineTo(574, SURF_Y + 52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a8834c'; for (let x = 52; x < 574; x += 52) { g.beginPath(); g.arc(x, SURF_Y + 30, 5, 0, 7); g.fill(); }
  }
  if (name === 'koala') {   // your print next to a koala's
    for (const [P, lab, seed, tilt] of [[PRINT_L, 'YOU', 0, -0.06], [PRINT_R, 'KOALA', 0.6, 0.08]] as [[number, number], string, number, number][]) {
      g.fillStyle = '#f6dccb'; g.beginPath(); g.ellipse(P[0], P[1], 108, 140, tilt, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
      g.save(); g.beginPath(); g.ellipse(P[0], P[1], 102, 134, tilt, 0, 7); g.clip(); drawPrint(g, P[0], P[1] - 10, 82, 114, 7, RIDGE, tilt, seed); g.restore();
      g.fillStyle = INK; fit(g, lab, 220, 54); g.fillText(lab, P[0], 532);
    }
  }
  border(g, w, h);
});
/** the magnifier (hook): a gold ring + handle, see-through lens */
const magTex = () => card('pmag', 300, 420, (g) => {
  g.strokeStyle = INK; g.lineWidth = 40; g.beginPath(); g.moveTo(205, 225); g.lineTo(270, 395); g.stroke();
  g.strokeStyle = '#7a4a2a'; g.lineWidth = 24; g.beginPath(); g.moveTo(205, 225); g.lineTo(270, 395); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 40; g.beginPath(); g.arc(140, 140, 112, 0, 7); g.stroke();
  g.strokeStyle = '#e3b04b'; g.lineWidth = 22; g.beginPath(); g.arc(140, 140, 112, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 10; g.beginPath(); g.arc(140, 140, 80, Math.PI * 1.1, Math.PI * 1.45); g.stroke();
});
/** a red X stamp */
const xTex = () => card('px', 256, 256, (g) => {
  for (const [col, lw] of [[INK, 64], [RED, 40]] as [string, number][]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(44, 44); g.lineTo(212, 212); g.moveTo(212, 44); g.lineTo(44, 212); g.stroke(); }
});
/** the grip meter: a half dial, red (low) to green (high), labelled GRIP */
const meterTex = () => card('pmeter', 512, 320, (g) => {
  const cx = 256, cy = 270, r = 230;
  g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, r, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
  for (const [a0, a1, col] of [[1, 1.33, RED], [1.33, 1.66, '#e9b434'], [1.66, 2, GRN]] as [number, number, string][]) {
    g.strokeStyle = col; g.lineWidth = 34; g.beginPath(); g.arc(cx, cy, r - 34, Math.PI * a0 + 0.02, Math.PI * a1 - 0.02); g.stroke();
  }
  g.fillStyle = INK; fit(g, 'GRIP', 200, 64); g.fillText('GRIP', cx, cy - 76);
  g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill();
});
/** the zoom bubble: skin with ridges above, the flat plastic below; contact dots are meshes */
const BUMPS = [-150, -90, -30, 30, 90, 150];
const bubTex = () => card('pbub', 512, 512, (g, w) => {
  const c = w / 2, r = w / 2 - 14, top = c + 20;
  g.save(); g.beginPath(); g.arc(c, c, r, 0, 7); g.clip();
  g.fillStyle = '#eef4f6'; g.fillRect(0, 0, w, w);
  g.fillStyle = SKIN; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, top - 40);
  for (let i = BUMPS.length - 1; i >= 0; i--) { const x = c + BUMPS[i]; g.lineTo(x + 30, top - 40); g.quadraticCurveTo(x + 30, top, x, top); g.quadraticCurveTo(x - 30, top, x - 30, top - 40); }
  g.lineTo(0, top - 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = PLASTIC; g.fillRect(0, top + 4, w, w); g.strokeStyle = INK; g.beginPath(); g.moveTo(0, top + 4); g.lineTo(w, top + 4); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 8; for (const x of [90, 300]) { g.beginPath(); g.moveTo(x, top + 50); g.lineTo(x + 90, top + 50); g.stroke(); }
  g.restore();
  g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke();
});
/** the rubber fake fingertip on its metal arm */
const fakeTex = () => card('pfake', 320, 220, (g) => {
  g.strokeStyle = INK; g.lineWidth = 8;
  g.fillStyle = METAL; g.beginPath(); g.roundRect(118, 6, 84, 92, 10); g.fill(); g.stroke();
  g.fillStyle = '#6b7684'; for (const y of [30, 70]) { g.beginPath(); g.arc(160, y, 9, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = RUBBER; g.beginPath(); g.moveTo(40, 96); g.lineTo(280, 96); g.quadraticCurveTo(290, 190, 250, 194); g.lineTo(70, 194); g.quadraticCurveTo(30, 190, 40, 96); g.closePath(); g.fill(); g.stroke();
  g.lineWidth = 6; for (let x = 76; x <= 246; x += 20) { g.beginPath(); g.arc(x, 194, 9, 0, Math.PI); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 8; g.beginPath(); g.moveTo(70, 120); g.lineTo(140, 120); g.stroke();
});
/** the koala's head (peeks over the board's top edge) */
const koalaTex = () => card('pkoala', 320, 280, (g) => {
  g.strokeStyle = INK; g.lineWidth = 8;
  for (const x of [66, 254]) { g.fillStyle = KOALA; g.beginPath(); g.arc(x, 86, 62, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#efe3dc'; g.beginPath(); g.arc(x, 90, 34, 0, 7); g.fill(); }
  g.fillStyle = KOALA; g.beginPath(); g.ellipse(160, 168, 112, 104, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#b8bcc1'; g.beginPath(); g.ellipse(160, 228, 62, 34, 0, 0, 7); g.fill();
  g.fillStyle = INK; for (const x of [114, 206]) { g.beginPath(); g.arc(x, 152, 11, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; for (const x of [118, 210]) { g.beginPath(); g.arc(x, 148, 4, 0, 7); g.fill(); }
  g.fillStyle = '#2b2b2b'; g.beginPath(); g.ellipse(160, 192, 30, 40, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 168); g.lineTo(150, 186); g.stroke();
});
/** the equals badge between the two prints */
const eqTex = () => card('peq', 256, 256, (g) => {
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 8; for (const y of [96, 160]) { g.beginPath(); g.roundRect(64, y - 16, 128, 32, 10); g.fill(); g.stroke(); }
});

// ---------------- the static set: the board frame (the face is a story prop, it changes panel) ----------------
export const PrintSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    return b.meshes({col: lookToon({vertexColors: true})});
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>);
};

// ---------------- story props ----------------
export type Panel = 'tip' | 'lab' | 'fake' | 'koala';
export type PrFx = {t: number; face: V3; ff: V3; panel: Panel;
  mag?: number; xs?: number; strip?: number; meter?: number; needle?: number; bub?: number; dots?: number;
  wave?: number; amp?: number; fake?: number; fakeX?: number; koala?: number; eq?: number;
  gripTag?: number; testTag?: number; yearTag?: number; lessTag?: number; weakTag?: number; whyTag?: number; fakeTag?: number;
  strongTag?: number; feelTag?: number; twistTag?: number; sameTag?: number};

/** a flat bar on the board between two canvas points (px), width in px */
const seg = (key: string, a: [number, number], b: [number, number], wpx: number, mat: THREE.Material, dz: number) => {
  const A = bw(a[0], a[1], dz), B = bw(b[0], b[1], dz), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return <mesh key={key} geometry={BOX} material={mat} position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]]} rotation={[0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]} scale={[L + wpx * PXW * 0.9, wpx * PXW, 0.006]} />;
};
/** a textured plane on the board: centre (px), size (px) */
const pl = (key: string, t: THREE.Texture, P: [number, number], wpx: number, hpx: number, dz: number, rot = 0, transparent = true) =>
  <mesh key={key} geometry={PLANE} material={tm(t, key.replace(/\d+$/, ''), transparent)} position={bw(P[0], P[1], dz)} rotation={[0, 0, rot]} scale={[wpx * PXW, hpx * PXW, 1]} />;

export const PrintFX: React.FC<{fx: PrFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03, ry = 0) => {
    if (!k) return; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) {   // entering: drop in, overshoot, swing and settle
      s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else {       // leaving (k = -remaining): a quick swell, then shrink and flick away
      const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m);
      if (s < 0.03) return;
    }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, ry, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  // ---- the board face (current panel) ----
  { const [bx, bz] = BOARD.c; els.push(<mesh key="face" geometry={PLANE} material={tm(panelTex(fx.panel), 'face:' + fx.panel)} position={[bx, BOARD.y0 + BOARD.h / 2, bz + 0.03]} scale={[BOARD.w, BOARD.h, 1]} />); }
  // ---- tags next to the people ----
  const mid: V3 = [(F[0] + fx.ff[0]) / 2 + 0.05, 1.74, (F[2] + fx.ff[2]) / 2 + 0.1];
  tag('test', fx.testTag, mid, [['TESTED IT!', INK, 190]], YEL, 0.58, 0.2, 0.04);
  tag('why', fx.whyTag, mid, [['SO WHY?', '#ffffff', 200]], BLUE, 0.48, 0.2, -0.04);
  tag('twist', fx.twistTag, mid, [['THE TWIST?', '#ffffff', 190]], PURPLE, 0.58, 0.2, 0.04);

  // ---- TIP: the magnifier glides over the whorl; FOR GRIP? gets a red X ----
  if ((fx.mag ?? 0) > 0) { const k = pop(fx.mag!), u = t * 1.5, P: [number, number] = [WHORL[0] + 46 + 60 * Math.cos(u), WHORL[1] + 70 + 50 * Math.sin(u * 1.3)];
    els.push(pl('mag', magTex(), [P[0] - 200 * (1 - cl(fx.mag! * 1.4)), P[1]], 230 * k, 322 * k, 0.06, -0.1 + 0.08 * Math.sin(u))); }
  tag('grip', fx.gripTag, bw(270, 150, 0.07), [['FOR GRIP?', INK, 200]], YEL, 0.56, 0.21, -0.04);
  if ((fx.xs ?? 0) > 0) { const k = fx.xs!, s = k < 1 ? 1.8 - 0.8 * sm(k) + 0.15 * Math.sin(Math.PI * k) : 1;
    els.push(pl('xs', xTex(), [468, 148], 118 * s, 118 * s, 0.075, 0.08 * (1 - sm(k)))); }

  // ---- LAB: the plastic strip slides under the finger; the grip meter; the ridge bubble ----
  if (fx.panel === 'lab') {
    const off = fx.strip ?? 0, y = PAD_Y + STRIP_H / 2;
    els.push(<mesh key="strip" geometry={BOX} material={cm(PLASTIC)} position={bw(300 + off, y, 0.02)} scale={[520 * PXW, STRIP_H * PXW, 0.01]} />);
    els.push(seg('shine', [130 + off, y - 6], [230 + off, y - 6], 6, cm('#ffffff'), 0.027));
    els.push(seg('shine2', [330 + off, y - 6], [380 + off, y - 6], 6, cm('#ffffff'), 0.027));
    if ((fx.meter ?? 0) > 0) {
      const k = pop(fx.meter!), R = METER_R * k, v = fx.needle ?? 0, a = Math.PI + v * Math.PI, dy = (1 - cl(fx.meter! * 1.3)) * 60;
      const C: [number, number] = [METER[0], METER[1] + dy];
      els.push(pl('meter', meterTex(), [C[0], C[1] - 110 / 230 * R], 512 / 230 * R, 320 / 230 * R, 0.02));
      const tip: [number, number] = [C[0] + Math.cos(a) * R * 0.8, C[1] + Math.sin(a) * R * 0.8];
      els.push(seg('needle', C, tip, 12 * k, cm(INK), 0.03));
    }
    if ((fx.bub ?? 0) > 0) {
      const k = pop(fx.bub!), R = BUB_R * k;
      els.push(pl('bub', bubTex(), BUB, 2 * R, 2 * R, 0.05, 0.02 * Math.sin(t * 2)));
      // contact dots: only the tip of each ridge touches the plastic (they pop in one by one)
      const d = fx.dots ?? 0;
      BUMPS.forEach((bx, i) => { const q = cl(d * BUMPS.length - i); if (q <= 0) return; const s = pop(q) * (1 + 0.15 * Math.sin(t * 8 + i));
        els.push(<mesh key={'dot' + i} geometry={SPH} material={cm(RED)} position={bw(BUB[0] + bx / 242 * R, BUB[1] + 24 / 242 * R, 0.058)} scale={[11 * PXW * s * k, 7 * PXW * s * k, 0.004]} />); });
    }
  }
  tag('year', fx.yearTag, bw(300, 150, 0.07), [['2009 TEST', INK, 200]], CREAM, 0.56, 0.21, 0.03);
  tag('less', fx.lessTag, bw(170, 120, 0.07), [['LESS CONTACT', INK, 170]], YEL, 0.56, 0.18, -0.04);
  tag('weak', fx.weakTag, bw(300, 548, 0.071), [['WEAKER GRIP', '#ffffff', 180]], RED, 0.56, 0.18, 0.04);

  // ---- FAKE: the rubber fingertip slides over the bumps; the screen shows the buzz ----
  if (fx.panel === 'fake') {
    if ((fx.fake ?? 0) > 0) { const k = pop(fx.fake!), x = fx.fakeX ?? 300, hop = 4 * Math.abs(Math.sin(t * 22)) * (fx.amp ?? 0);
      els.push(pl('fake', fakeTex(), [x, SURF_Y - 103 - hop - (1 - cl(fx.fake! * 1.3)) * 120], 300 * k, 206 * k, 0.04)); }
    if ((fx.wave ?? 0) > 0) {
      const {c, w: sw, h: sh} = SCREEN, N = 34, k = cl(fx.wave!), A = (sh / 2 - 22) * (0.12 + 0.88 * (fx.amp ?? 0)), x0 = c[0] - sw / 2 + 18, x1 = x0 + (sw - 36) * k;
      let prev: [number, number] | null = null;
      for (let i = 0; i <= N; i++) { const x = x0 + (sw - 36) * i / N; if (x > x1) break;
        const y = c[1] + A * Math.sin(i * 0.95 - t * 9) * (0.75 + 0.25 * Math.sin(i * 0.37 + t * 2)); const P: [number, number] = [x, y];
        if (prev) els.push(seg('w' + i, prev, P, 9, cm('#5cf2a2'), 0.035)); prev = P; }
    }
  }
  tag('fakeT', fx.fakeTag, bw(300, 348, 0.07), [['FAKE FINGER', INK, 190]], YEL, 0.56, 0.2, -0.03);
  tag('strong', fx.strongTag, bw(300, 348, 0.071), [['MUCH STRONGER', '#ffffff', 170]], RED, 0.6, 0.2, 0.03);
  tag('feel', fx.feelTag, bw(300, 348, 0.072), [['FEEL TEXTURE', INK, 180]], CREAM, 0.6, 0.2, -0.03);

  // ---- KOALA: the koala peeks over the top edge; the equals badge ----
  if (fx.panel === 'koala') {
    const r = sm(fx.koala ?? 0), over = (fx.koala ?? 0) < 1 ? 0.12 * Math.sin(Math.PI * cl(fx.koala ?? 0)) : 0, bob = 0.03 * Math.sin(t * 2.4);
    if (r > 0) { const cy = 165 - 300 * (r + over) + 6 * Math.sin(t * 3);
      els.push(<mesh key="koala" geometry={PLANE} material={tm(koalaTex(), 'pkoala', true)} position={bw(PRINT_R[0], cy, -0.13)} rotation={[0, 0, 0.12 * Math.sin(t * 1.6) + bob]} scale={[230 * PXW, 201 * PXW, 1]} />); }
    if ((fx.eq ?? 0) > 0) { const k = pop(fx.eq!) * (1 + 0.06 * Math.sin(t * 6)); els.push(pl('eq', eqTex(), [300, 365], 96 * k, 96 * k, 0.05)); }
  }
  tag('same', fx.sameTag, bw(300, 112, 0.07), [['ALMOST IDENTICAL', '#ffffff', 170]], RED, 0.92, 0.25, 0.03);
  return <>{els}</>;
};
void BCY; void ORANGE;
