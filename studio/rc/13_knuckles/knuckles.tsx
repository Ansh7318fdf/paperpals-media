// "Knuckle cracking" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the KNUCKLE TEST A-frame board (two hands + a finger joint), a trophy, and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, LHAND, RHAND, HAND_W, HAND_H, KNUCK, JOINT, type V3} from './knuckles_data';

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



const GRN = '#1f8a4a', GOLD = '#e0a92a', SKIN = '#f6d7b8', BONE = '#d9bf8c', FLUID = '#6fb6e6', YEL = '#ffe8a8';
/** the test board face: cream board, ink border, a divider line between the hands and the joint */
const chartTex = () => card('kchart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 6; g.beginPath(); g.moveTo(70, 480); g.lineTo(w - 70, 480); g.stroke();
});
/** back of a left hand, fingers up (thumb on the right); knuckle creases drawn; mirror it for the right hand */
const handTex = () => card('khand', HAND_W * 2, HAND_H * 2, (g) => {
  g.scale(2, 2); g.lineWidth = 9; g.strokeStyle = INK; g.fillStyle = SKIN;
  const fing = [[-62, 20, 92], [-22, 24, 112], [18, 24, 106], [56, 20, 84]];   // x offset, width, length
  const cx = HAND_W / 2, py = 175;
  for (const [x, wd, L] of fing) { g.beginPath(); g.roundRect(cx + x - wd / 2 - 2, py - 30 - L, wd + 4, L + 50, 18); g.fill(); g.stroke(); }
  g.beginPath(); g.roundRect(cx - 88, py - 40, 176, 120, 34); g.fill(); g.stroke();
  // thumb
  g.save(); g.translate(cx + 82, py + 30); g.rotate(-0.7); g.beginPath(); g.roundRect(-18, -70, 36, 92, 18); g.fill(); g.stroke(); g.restore();
  g.fillStyle = SKIN; g.fillRect(cx - 80, py - 34, 160, 30);
  // wrist
  g.beginPath(); g.roundRect(cx - 52, py + 70, 104, 50, 10); g.fill(); g.stroke();
  g.fillStyle = SKIN; g.fillRect(cx - 44, py + 60, 88, 20);
  // knuckle creases
  g.strokeStyle = '#c89a78'; g.lineWidth = 5;
  for (const [x] of fing) { g.beginPath(); g.arc(cx + x, py - 22, 10, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
});
/** yellow starburst with POP! */
const popTex = () => card('kpop', 320, 320, (g, w, h) => {
  g.fillStyle = YEL; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath();
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = (i % 2 ? 0.3 : 0.47) * w; const x = w / 2 + r * Math.cos(a), y = h / 2 + r * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke(); g.fillStyle = INK; fit(g, 'POP!', w * 0.56, 110); g.fillText('POP!', w / 2, h / 2 + 6);
});
const checkTex = () => card('kcheck', 300, 300, (g, w, h) => {
  g.fillStyle = GRN; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h / 2, w * 0.44, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.27, h * 0.52); g.lineTo(w * 0.44, h * 0.68); g.lineTo(w * 0.74, h * 0.34); g.stroke();
});
const noTex = () => card('kno', 300, 300, (g, w, h) => {
  g.strokeStyle = INK; g.lineWidth = 58; g.beginPath(); g.arc(w / 2, h / 2, w * 0.38, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.24, h * 0.24); g.lineTo(w * 0.76, h * 0.76); g.stroke();
  g.strokeStyle = RED; g.lineWidth = 36; g.beginPath(); g.arc(w / 2, h / 2, w * 0.38, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.25, h * 0.25); g.lineTo(w * 0.75, h * 0.75); g.stroke();
});
/** orange grinding spark */
const sparkTex = () => card('kspark', 160, 160, (g, w, h) => {
  g.fillStyle = '#ff9a3c'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = (i % 2 ? 0.18 : 0.46) * w; const x = w / 2 + r * Math.cos(a), y = h / 2 + r * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
});

/** a gold trophy cup (local to the hand, upright) */
export const Trophy: React.FC<{s?: number}> = ({s = 1}) => (
  <group position={[0, 0.05, 0.04]} scale={1.45 * s}>
    <mesh geometry={BOX} material={cm('#6b4a2e')} position={[0, 0.0, 0]} scale={[0.07, 0.025, 0.05]} />
    <mesh geometry={CYL} material={cm(GOLD)} position={[0, 0.04, 0]} scale={[0.012, 0.05, 0.012]} />
    <mesh geometry={CONE} material={cm(GOLD)} position={[0, 0.11, 0]} rotation={[Math.PI, 0, 0]} scale={[0.05, 0.09, 0.05]} />
    <mesh geometry={RING} material={cm(GOLD)} position={[-0.05, 0.12, 0]} rotation={[0, 0, 0]} scale={0.022} />
    <mesh geometry={RING} material={cm(GOLD)} position={[0.05, 0.12, 0]} rotation={[0, 0, 0]} scale={0.022} />
  </group>);

// ---------------- the static set: the test board ----------------
export const KnuckleSet: React.FC = () => {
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
export type KnFx = {t: number; face: V3; ff: V3; hands: V3;
  pop?: number; arthTag?: number; mythTag?: number; yearsTag?: number;
  board?: number; ungerTag?: number; lHand?: number; rHand?: number; lLab?: number; rLab?: number; lPops?: number; twiceTag?: number;
  no?: number; year?: number; yearTag?: number; checkL?: number; checkR?: number; fineTag?: number;
  joint?: number; grind?: number; xMark?: number; bonesTag?: number; gap?: number; bubble?: number; gasTag?: number; fluidTag?: number;
  rewardTag?: number; igTag?: number};

export const KnuckleFX: React.FC<{fx: KnFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k || k <= 0) return; const s = pop(k), r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5), dy = 0.012 * Math.sin(t * 3.2 + key.length);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy + (1 - cl(k * 1.3)) * 0.25, P[2]]} rotation={[0, 0, r]} scale={[w * s, h * s, 1]} />);
  };
  const burst = (key: string, k: number, P: V3, size: number, tx = 'kpop') => { if (k <= 0) return; const q = pop(k) * (1 + 0.08 * Math.sin(t * 16));
    els.push(<mesh key={key} geometry={PLANE} material={tm(tx === 'kpop' ? popTex() : sparkTex(), tx, true)} position={P} rotation={[0, 0, 0.3 * Math.sin(t * 3 + key.length)]} scale={size * q} />); };
  // ---- the hero's knuckles: a POP! burst on each crack (pop = phase 0..1 within a 15-frame crack cycle) ----
  if ((fx.pop ?? -1) >= 0) { const u = fx.pop!, k = u < 0.5 ? sm(u / 0.18) * (1 - sm((u - 0.3) / 0.2)) : 0; burst('hpop', k, [fx.hands[0] + 0.27, fx.hands[1] - 0.06, fx.hands[2] + 0.12], 0.25); }
  tag('arth', fx.arthTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.1], [['ARTHRITIS?', INK, 170]], CREAM, 0.64, 0.22, -0.04);
  tag('myth', fx.mythTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.12], [['MYTH!', '#ffffff', 190]], RED, 0.46, 0.22, 0.05);
  tag('years', fx.yearsTag, fx.ff, [['50 YEARS', INK, 180]], YEL, 0.56, 0.2, 0.04);
  tag('reward', fx.rewardTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.1], [['REWARD?', INK, 180]], CREAM, 0.5, 0.2, -0.04);
  tag('ig', fx.igTag, [F[0] + 0.1, F[1] + 0.52, F[2] + 0.12], [['IG NOBEL PRIZE', INK, 160]], YEL, 0.78, 0.22, 0.04);
  // ---- the board: two hands ----
  const hand = (key: string, k: number | undefined, C: [number, number], mirror: boolean, dz: number) => { if (!k || k <= 0) return; const q = pop(k);
    els.push(<mesh key={key} geometry={PLANE} material={tm(handTex(), 'khand', true)} position={bw(C[0], C[1] + (1 - cl(k * 1.4)) * -60 + 3 * Math.sin(t * 2 + dz * 99), dz)} rotation={[0, 0, 0.03 * Math.sin(t * 1.7 + dz * 50)]} scale={[(mirror ? -1 : 1) * HAND_W / BCX * BOARD.w * q, HAND_H / BCY * BOARD.h * q, 1]} />); };
  hand('lh', fx.lHand, LHAND, false, 0.004); hand('rh', fx.rHand, RHAND, true, 0.005);
  // POP! bursts hopping across the left knuckles
  if ((fx.lPops ?? 0) > 0) { const cyc = t * 2.2, i = Math.floor(cyc) % 4, u = cyc % 1, k = sm(u / 0.2) * (1 - sm((u - 0.55) / 0.3)) * cl(fx.lPops!);
    burst('lpop', k, bw(LHAND[0] + KNUCK[i][0] * 0.92, LHAND[1] - 40 + KNUCK[i][1] - 30, 0.03), 0.17); }
  tag('unger', fx.ungerTag, bw(300, 62, 0.04), [['DR. UNGER', INK, 180]], YEL, 0.6, 0.17, -0.02, 0.015);
  tag('lLab', fx.lLab, bw(LHAND[0], 432, 0.04), [['LEFT', INK, 190]], CREAM, 0.36, 0.15, -0.03, 0.02);
  tag('rLab', fx.rLab, bw(RHAND[0], 432, 0.04), [['RIGHT', INK, 190]], CREAM, 0.38, 0.15, 0.03, 0.02);
  tag('twice', fx.twiceTag, bw(372, 335, 0.05), [['2x A DAY', '#ffffff', 180]], RED, 0.44, 0.15, 0.05);
  if ((fx.no ?? 0) > 0) { const q = pop(fx.no!), dy = (1 - cl(fx.no! * 1.4)) * -120;
    els.push(<mesh key="no" geometry={PLANE} material={tm(noTex(), 'kno', true)} position={bw(RHAND[0], RHAND[1] - 20 + dy, 0.03)} rotation={[0, 0, 0.06 * Math.sin(t * 4)]} scale={0.42 * q} />); }
  if ((fx.yearTag ?? 0) > 0) { const y = Math.max(1, Math.round(fx.year ?? 1));
    tag('yr' + y, fx.yearTag, bw(300, 62, 0.04), [[`${y} YEARS`, '#ffffff', 180]], '#1f3f7a', 0.6, 0.17, 0.02, 0.015); }
  for (const [key, k, C] of [['cl', fx.checkL, LHAND], ['cr', fx.checkR, RHAND]] as [string, number | undefined, [number, number]][]) if (k && k > 0) {
    const q = pop(k); els.push(<mesh key={key} geometry={PLANE} material={tm(checkTex(), 'kcheck', true)} position={bw(C[0] + 60, C[1] + 70 + 6 * Math.sin(t * 3 + C[0]), 0.035)} rotation={[0, 0, 0.08 * Math.sin(t * 2.5 + C[0])]} scale={0.3 * q} />); }
  tag('fine', fx.fineTag, bw(300, 432, 0.06), [['NO ARTHRITIS', '#ffffff', 170]], GRN, 0.8, 0.18, -0.02);
  // ---- the board: the finger joint (two bones in a capsule of fluid) ----
  if ((fx.joint ?? 0) > 0) {
    const k = pop(fx.joint!), [jx, jy] = JOINT.c, gp = fx.gap ?? 0, gr = fx.grind ?? 0, jit = gr * 7 * Math.sin(t * 38), jy2 = gr * 4 * Math.sin(t * 31 + 1);
    els.push(<mesh key="caps" geometry={SPH} material={cm(FLUID)} position={bw(jx, jy, 0.004)} scale={[0.27 * k, 0.15 * k, 0.004]} />);
    for (const sd of [-1, 1]) { const ex = jx + sd * (14 + gp / 2) + (sd < 0 ? jit : 0), ey = jy + (sd < 0 ? jy2 : 0);
      const a = bw(ex, ey, 0.01), b2 = bw(ex + sd * 220, ey, 0.01);
      els.push(<mesh key={'bone' + sd} geometry={BOX} material={cm(BONE)} position={[(a[0] + b2[0]) / 2, a[1], a[2]]} scale={[Math.abs(b2[0] - a[0]) * k, 0.1 * k, 0.03]} />);
      els.push(<mesh key={'bend' + sd} geometry={SPH} material={cm(BONE)} position={a} scale={[0.065 * k, 0.08 * k, 0.03]} />); }
    if (gr > 0) for (let i = 0; i < 3; i++) { const u = (t * 3 + i / 3) % 1; burst('sp' + i, gr * (1 - u), bw(jx + (i - 1) * 22 + 30 * u * (i - 1), jy - 30 - 60 * u, 0.05), 0.06); }
    if ((fx.xMark ?? 0) > 0) { const q = pop(fx.xMark!); for (const r of [0.75, -0.75]) els.push(<mesh key={'x' + r} geometry={BOX} material={cm(RED)} position={bw(jx, jy, 0.06)} rotation={[0, 0, r]} scale={[0.5 * q, 0.06 * q, 0.01]} />); }
    if ((fx.bubble ?? 0) > 0) { const q = pop(fx.bubble!), wob = 1 + 0.06 * Math.sin(t * 9);
      els.push(<mesh key="bub" geometry={SPH} material={cm('#eef9ff')} position={bw(jx, jy - 4, 0.04)} scale={[0.1 * q * wob, 0.1 * q / wob, 0.03]} />);
      els.push(<mesh key="bubhi" geometry={SPH} material={cm('#ffffff')} position={bw(jx - 14, jy - 22, 0.07)} scale={[0.024 * q, 0.018 * q, 0.005]} />); }
  }
  tag('bones', fx.bonesTag, bw(300, 528, 0.07), [['NOT BONES', '#ffffff', 180]], RED, 0.6, 0.17, -0.03);
  tag('gas', fx.gasTag, bw(300, 528, 0.07), [['GAS BUBBLE', INK, 180]], YEL, 0.66, 0.17, 0.03);
  tag('fluid', fx.fluidTag, bw(300, 735, 0.07), [['FLUID', INK, 190]], CREAM, 0.36, 0.14, -0.03, 0.02);
  return <>{els}</>;
};
void DISC; void WEDGE; void bm; void gm; void fadeM; void HAND_W;
