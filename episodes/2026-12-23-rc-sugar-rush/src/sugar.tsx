// "Sugar rush" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the SUGAR TEST board (a drink cup on top, a HYPER meter / 23 studies below) and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, CUP, CUP_W, CUP_H, METER, METER_R, type V3} from './sugar_data';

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

const GRN = '#1f8a4a', YEL = '#ffe8a8', DRINK = '#e0533f', GLASS = '#d8eef2', CANDY = ['#e8446a', '#2f9ad0', '#f2b234'];
/** the board face: cream board, ink border, a divider line between the drink panel and the meter panel */
const chartTex = () => card('schart2', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  });
/** a tall glass of red fruit drink with ice and a striped straw (front view) */
const cupTex = () => card('scup', 520, 640, (g) => {
  g.scale(2, 2); const W = 260, H = 320;
  // straw
  g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = '#ffffff'; g.save(); g.translate(150, 10); g.rotate(0.22);
  g.beginPath(); g.roundRect(-9, 0, 18, 170, 5); g.fill(); g.stroke(); g.fillStyle = '#d0202a'; for (let y = 12; y < 165; y += 28) g.fillRect(-7, y, 14, 12); g.restore();
  // glass body (slightly tapered)
  const top = 60, bot = H - 14, l0 = 22, r0 = W - 22, l1 = 44, r1 = W - 44;
  g.fillStyle = GLASS; g.beginPath(); g.moveTo(l0, top); g.lineTo(r0, top); g.lineTo(r1, bot); g.lineTo(l1, bot); g.closePath(); g.fill();
  // drink
  const dt = top + 34; g.fillStyle = DRINK; g.beginPath(); g.moveTo(l0 + 3.4, dt); g.lineTo(r0 - 3.4, dt); g.lineTo(r1, bot); g.lineTo(l1, bot); g.closePath(); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.fillRect(l0 + 16, dt + 8, 14, bot - dt - 26);
  // ice cubes
  g.lineWidth = 5; g.strokeStyle = INK; g.fillStyle = '#f4fbfc';
  for (const [x, y, a] of [[90, dt - 6, 0.2], [150, dt + 2, -0.15]] as [number, number, number][]) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.roundRect(-20, -18, 40, 36, 6); g.fill(); g.stroke(); g.restore(); }
  g.lineWidth = 9; g.strokeStyle = INK; g.beginPath(); g.moveTo(l0, top); g.lineTo(l1, bot); g.lineTo(r1, bot); g.lineTo(r0, top); g.stroke();
  g.beginPath(); g.ellipse(W / 2, top, (r0 - l0) / 2, 9, 0, 0, 7); g.stroke();
});
/** a sticker for the cup: text on a coloured rounded tag */
const sticker = (key: string, text: string, bg: string, fg: string) => card('sst:' + key, 560, 220, (g, w, h) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(12, 12, w - 24, h - 24, 34); g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.fillStyle = fg; fit(g, text, w - 90, 130); g.fillText(text, w / 2, h / 2 + 6);
});
/** the HYPER meter dial: green -> yellow -> red arc, CALM / HYPER labels */
const meterTex = () => card('smeter2', 1000, 600, (g) => {
  g.scale(2, 2); const cx = 250, cy = 210, R = 190;
  g.fillStyle = CREAM; g.beginPath(); g.arc(cx, cy, R + 14, Math.PI, 0); g.closePath(); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
  const seg = [['#3fae5e', Math.PI, Math.PI * 1.36], ['#f2c230', Math.PI * 1.36, Math.PI * 1.66], ['#d8343a', Math.PI * 1.66, Math.PI * 2]] as [string, number, number][];
  for (const [c, a, b] of seg) { g.strokeStyle = c; g.lineWidth = 46; g.beginPath(); g.arc(cx, cy, R - 30, a, b); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy, R - 6, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(cx, cy, R - 54, Math.PI, 0); g.stroke();
  for (let i = 0; i <= 10; i++) { const a = Math.PI + Math.PI * i / 10; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - 54), cy + Math.sin(a) * (R - 54)); g.lineTo(cx + Math.cos(a) * (R - 72), cy + Math.sin(a) * (R - 72)); g.stroke(); }
  for (const [txt, x, bg] of [['CALM', cx - 140, '#3fae5e'], ['HYPER', cx + 140, '#d8343a']] as [string, number, string][]) {
    g.fillStyle = bg; g.beginPath(); g.roundRect(x - 78, cy + 22, 156, 56, 16); g.fill(); g.lineWidth = 7; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#ffffff'; g.font = `900 38px ${FONT}`; g.fillText(txt, x, cy + 52); }
});
/** one study: a cream paper with ink lines */
const paperTex = () => card('spaper', 140, 180, (g, w, h) => {
  g.fillStyle = '#fbf6ea'; g.fillRect(6, 6, w - 12, h - 12); g.lineWidth = 9; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  g.lineWidth = 7; g.strokeStyle = '#7d6e66'; for (let y = 40; y < h - 30; y += 26) { g.beginPath(); g.moveTo(26, y); g.lineTo(w - (y % 52 ? 26 : 50), y); g.stroke(); }
});
/** a wrapped candy */
const candyTex = (i: number) => card('scandy' + i, 240, 120, (g) => {
  g.lineWidth = 7; g.strokeStyle = INK; g.fillStyle = CANDY[i];
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(120 + s * 40, 60); g.lineTo(120 + s * 108, 22); g.lineTo(120 + s * 108, 98); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(120, 60, 52, 42, 0, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = 9; g.beginPath(); g.arc(108, 50, 22, 3.4, 4.6); g.stroke();
});
/** a yellow zap (lightning bolt) */
const zapTex = () => card('szap', 160, 240, (g) => {
  g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#ffd23a'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(96, 10); g.lineTo(30, 130); g.lineTo(78, 130); g.lineTo(52, 230); g.lineTo(134, 96); g.lineTo(86, 96); g.lineTo(118, 10); g.closePath(); g.fill(); g.stroke();
});
/** a thought cloud with a candy and a zap inside: the "sugar high" in the parent's head */
const cloudTex = () => card('scloud', 640, 440, (g) => {
  g.scale(2, 2); g.lineWidth = 8; g.strokeStyle = INK; g.fillStyle = '#fbf6ea';
  const blobs = [[160, 120, 78], [90, 130, 52], [230, 128, 56], [120, 82, 50], [205, 80, 52], [160, 160, 60]] as [number, number, number][];
  g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.stroke(); g.beginPath(); for (const [x, y, r] of blobs) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } g.fill();
});

// ---------------- the static set: the board ----------------
export const SugarSet: React.FC = () => {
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
export type SgFx = {t: number; mf: V3; kf: V3; df: V3;
  zap?: number; candy?: number; rushTag?: number;
  cup?: number; testTag?: number; noLabel?: number; freeTag?: number; toldTag?: number;
  meter?: number; needle?: number; hyperTag?: number; closerTag?: number; critTag?: number;
  fake?: number; rip?: number; zeroStamp?: number; zeroTag?: number;
  papers?: number; studiesTag?: number; noChange?: number; thought?: number; headsTag?: number};

export const SugarFX: React.FC<{fx: SgFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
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
  const K = fx.kf, M = fx.mf;
  // ---- hyper kid: candies orbit him, zaps flick around his head ----
  if ((fx.candy ?? 0) > 0) for (let i = 0; i < 3; i++) { const q = pop(cl(fx.candy! * 1.3 - i * 0.12)); if (q <= 0) continue;
    const a = t * 3.1 + i * 2.09, x = K[0] + 0.36 * Math.cos(a), z = K[2] + 0.2 + 0.22 * Math.sin(a), y = K[1] + 0.12 + 0.1 * Math.sin(a * 2 + i);
    els.push(<mesh key={'cd' + i} geometry={PLANE} material={tm(candyTex(i), 'scandy' + i, true)} position={[x, y, z]} rotation={[0, 0, a * 0.7]} scale={[0.2 * q, 0.1 * q, 1]} />); }
  if ((fx.zap ?? 0) > 0) for (let i = 0; i < 3; i++) { const ph = ((t * 2.6 + i / 3) % 1), q = pop(cl(ph * 4)) * (1 - sm((ph - 0.6) / 0.4)) * cl(fx.zap!);
    if (q < 0.03) continue; const side = i === 0 ? -1 : 1, x = K[0] + [-0.15, 0.22, 0.1][i], y = K[1] + [0.3, 0.18, 0.36][i];
    els.push(<mesh key={'zp' + i} geometry={PLANE} material={tm(zapTex(), 'szap', true)} position={[x, y, K[2] + 0.15]} rotation={[0, 0, side * 0.35]} scale={[0.11 * q, 0.165 * q, 1]} />); }
  tag('rush', fx.rushTag, [(K[0] + M[0]) / 2 + 0.05, 1.98, (K[2] + M[2]) / 2 + 0.15], [['SUGAR RUSH?', '#ffffff', 170]], RED, 0.82, 0.22, -0.04);
  // ---- the drink cup ----
  if ((fx.cup ?? 0) > 0) {
    const k = cl(fx.cup!), q = pop(k), dy = (1 - sm(k)) * 220, sq = 1 + 0.08 * Math.sin(Math.PI * cl(k * 1.2)) * (k < 1 ? 1 : 0);
    const c = bw(CUP[0], CUP[1] - dy, 0.02);
    els.push(<mesh key="cup" geometry={PLANE} material={tm(cupTex(), 'scup', true)} position={c} rotation={[0, 0, 0.02 * Math.sin(t * 2.3)]} scale={[CUP_W * PXW * q * sq, CUP_H * PXW * q / sq, 1]} />);
    // bubbles rising in the drink
    for (let i = 0; i < 7; i++) { const u = (t * (0.45 + 0.07 * i) + i * 0.37) % 1, bx = CUP[0] - 45 + (i * 37) % 95 + 5 * Math.sin(t * 4 + i), by = CUP[1] + 100 - 150 * u;
      els.push(<mesh key={'bb' + i} geometry={SPH} material={cm('#ffd2c8')} position={bw(bx, by - dy, 0.035)} scale={[6 * PXW * q, 6 * PXW * q, 0.003]} />); }
    const lab = (key: string, k2: number | undefined, text: string, bg: string, fg: string, rip = 0) => { if (!k2) return; const s = 1 + 0.6 * Math.pow(1 - cl(k2), 2), r = 0.25 * Math.pow(1 - cl(k2), 2) - 0.06;
      const rp = sm(rip), P = bw(CUP[0] + 260 * rp, CUP[1] + 40 - dy - 230 * rp + 160 * rp * rp, 0.05 + 0.02 * rp); if (rp > 0.97) return;
      els.push(<mesh key={key} geometry={PLANE} material={tm(sticker(key, text, bg, fg), 'sst:' + key)} position={P} rotation={[0, 0, r + 1.6 * rp]} scale={[168 * PXW * s * (1 - 0.6 * rp), 66 * PXW * s * (1 - 0.6 * rp), 1]} />); };
    lab('nosug', fx.noLabel, 'NO SUGAR', GRN, '#ffffff');
    lab('fake', fx.fake, 'SUGAR!', RED, '#ffffff', fx.rip ?? 0);
    if ((fx.zeroStamp ?? 0) > 0) { const k3 = fx.zeroStamp!, s = 1 + 0.9 * Math.pow(1 - cl(k3), 2), r = -0.12 + 0.3 * Math.pow(1 - cl(k3), 2);
      els.push(<mesh key="zeroS" geometry={PLANE} material={tm(sticker('zeroS', '0 g', YEL, INK), 'sst:zeroS')} position={bw(CUP[0], CUP[1] + 40 - dy, 0.06)} rotation={[0, 0, r]} scale={[150 * PXW * s, 66 * PXW * s, 1]} />); }
  }
  tag('test', fx.testTag, bw(300, 105, 0.07), [['TESTED!', INK, 190]], YEL, 0.6, 0.2, -0.04);
  tag('free', fx.freeTag, bw(300, 105, 0.07), [['SUGAR-FREE', '#ffffff', 170]], GRN, 0.85, 0.21, 0.03);
  tag('zero', fx.zeroTag, bw(300, 105, 0.07), [['ZERO SUGAR', '#ffffff', 170]], RED, 0.85, 0.21, -0.03);
  // ---- the scientist tells the moms ----
  tag('told', fx.toldTag, [(fx.df[0] + M[0]) / 2 + 0.02, fx.df[1] + 0.52, fx.df[2] + 0.16], [['FULL OF SUGAR!', '#ffffff', 160]], RED, 1.0, 0.24, 0.04);
  // ---- the HYPER meter ----
  if ((fx.meter ?? 0) > 0) {
    const k = cl(fx.meter!), q = pop(k), dx = (1 - sm(k)) * -300, v = fx.needle ?? 0.12;
    const c = bw(METER[0] + dx, 662, 0.02);
    els.push(<mesh key="meter" geometry={PLANE} material={tm(meterTex(), 'smeter2', true)} position={c} scale={[460 * PXW * q, 276 * PXW * q, 1]} />);
    const ang = Math.PI * (1 - cl(v, -0.05, 1.05)), L = 140 * PXW * q, P2 = bw(METER[0] + dx, 662 + 60 * 0.92 * q, 0.035);
    els.push(<mesh key="needle" geometry={BOX} material={cm(INK)} position={[P2[0] + Math.cos(ang) * L / 2, P2[1] + Math.sin(ang) * L / 2, P2[2]]} rotation={[0, 0, ang]} scale={[L, 11 * PXW * q, 0.006]} />);
    els.push(<mesh key="hub" geometry={SPH} material={cm(RED)} position={P2} scale={[18 * PXW * q, 18 * PXW * q, 0.006]} />);
  }
  tag('hyper', fx.hyperTag, bw(300, 492, 0.07), [['MORE HYPER', '#ffffff', 170]], RED, 0.86, 0.21, 0.03);
  // ---- the mom watches closer, scolds ----
  tag('closer', fx.closerTag, [M[0] - 0.05, M[1] + 0.5, M[2] + 0.14], [['WATCHED CLOSER', INK, 150]], CREAM, 0.95, 0.22, -0.04);
  tag('crit', fx.critTag, [M[0] - 0.02, M[1] + 0.5, M[2] + 0.16], [['CRITICIZED', '#ffffff', 170]], RED, 0.78, 0.21, 0.04);
  // ---- 23 studies ----
  if ((fx.papers ?? 0) > 0) { const n = fx.papers! * 23;
    for (let i = 0; i < 23; i++) { const k = cl(n - i); if (k <= 0) break; const col = i % 6, row = Math.floor(i / 6), x = 105 + col * 78, y = 575 + row * 58;
      const dy = (1 - sm(k)) * -160, s = pop(k), r = (((i * 37) % 9) - 4) * 0.03 + 0.4 * Math.pow(1 - k, 2);
      const nc = (fx.noChange ?? 0) > 0 ? 0.04 * Math.sin(t * 6 + i) : 0;
      els.push(<mesh key={'pp' + i} geometry={PLANE} material={tm(paperTex(), 'spaper')} position={bw(x, y + dy, 0.02 + i * 0.0004)} rotation={[0, 0, r + nc]} scale={[58 * PXW * s, 74 * PXW * s, 1]} />); } }
  tag('studies', fx.studiesTag, bw(300, 492, 0.07), [['23 STUDIES', INK, 180]], YEL, 0.8, 0.21, -0.03);
  tag('nochg', fx.noChange, bw(300, 492, 0.09), [['NO CHANGE', '#ffffff', 180]], GRN, 0.86, 0.22, 0.03);
  // ---- the sugar high lives in the parent's head ----
  if ((fx.thought ?? 0) > 0) { const k = fx.thought!, q = pop(k), bob = 0.02 * Math.sin(t * 3), base: V3 = [M[0] - 0.02, M[1] + 0.84 + bob, M[2] + 0.12];
    [0.0, 0.35, 0.7].forEach((u, j) => { const qq = pop(cl(k * 2 - j * 0.3)); if (qq <= 0) return;
      els.push(<mesh key={'tb' + j} geometry={SPH} material={cm('#fbf6ea')} position={[M[0] + 0.12 + 0.02 * j, M[1] + 0.3 + 0.12 * j, M[2] + 0.13]} scale={[(0.025 + 0.012 * j) * qq, (0.025 + 0.012 * j) * qq, 0.004]} />); });
    if (k > 0.3) { const q2 = pop(cl((k - 0.3) / 0.7));
      els.push(<mesh key="cloud" geometry={PLANE} material={tm(cloudTex(), 'scloud', true)} position={base} scale={[0.62 * q2, 0.43 * q2, 1]} />);
      const a = t * 2.4; els.push(<mesh key="tcandy" geometry={PLANE} material={tm(candyTex(0), 'scandy0', true)} position={[base[0] - 0.08 + 0.05 * Math.cos(a), base[1] + 0.02 + 0.04 * Math.abs(Math.sin(a * 1.5)), base[2] + 0.01]} rotation={[0, 0, a]} scale={[0.2 * q2, 0.1 * q2, 1]} />);
      const zq = 0.85 + 0.15 * Math.sin(t * 9); els.push(<mesh key="tzap" geometry={PLANE} material={tm(zapTex(), 'szap', true)} position={[base[0] + 0.13, base[1] + 0.0, base[2] + 0.012]} rotation={[0, 0, 0.3]} scale={[0.09 * q2 * zq, 0.135 * q2 * zq, 1]} />); } }
  tag('heads', fx.headsTag, [K[0] + 0.1, 1.52, K[2] + 0.14], [["IN THEIR", INK, 170], ["HEADS", INK, 170]], YEL, 0.62, 0.34, 0.03);
  return <>{els}</>;
};
void DISC; void WEDGE; void bm; void gm; void fadeM; void CYL; void CONE; void RING; void RING2; void BCY; void METER_R; void mergeGeometries;
