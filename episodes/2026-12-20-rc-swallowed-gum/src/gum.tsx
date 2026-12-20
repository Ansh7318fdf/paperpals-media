// "Swallowed gum" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the BODY CHART A-frame board on the sidewalk (torso, food pipe, stomach, gut), a crate and a trash bin, and the story props
// driven by stage().fx: chewing bubble + gulp, 7 YEARS? card, MYTH! pill, the gum ball travelling through the chart, sugar
// sparkles, GUM BASE / CAN'T DIGEST, corn kernel, 40 HOURS clock, WHOLE!, gum packs piling up, BLOCKAGE, the spit into the bin.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, MOUTH, STOMACH, GUT, CRATE, BIN, type V3} from './gum_data';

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
/** the body chart: cream board, torso silhouette, food pipe, stomach, serpentine gut */
const chartTex = () => card('chart', BCX * 2, BCY * 2, (g, W, H) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h);
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  // torso: head, neck, shoulders, body
  g.fillStyle = '#f2c79c'; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.arc(300, 118, 70, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(262, 180); g.lineTo(262, 222); g.bezierCurveTo(150, 232, 96, 262, 92, 330); g.lineTo(108, 790); g.lineTo(492, 790); g.lineTo(508, 330);
  g.bezierCurveTo(504, 262, 450, 232, 338, 222); g.lineTo(338, 180); g.closePath(); g.fill(); g.stroke();
  // face: dots + small smile
  g.fillStyle = INK; g.beginPath(); g.arc(276, 108, 7, 0, 7); g.arc(324, 108, 7, 0, 7); g.fill();
  g.lineWidth = 6; g.beginPath(); g.arc(300, 140, 22, 0.2, Math.PI - 0.2); g.stroke();
  // food pipe
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(300, 165); g.lineTo(300, 300); g.lineTo(330, 345); g.stroke();
  g.strokeStyle = '#e9849a'; g.lineWidth = 18; g.stroke();
  // gut (drawn before the stomach so the stomach sits on top)
  const gut = [[300, 430], ...GUT];
  g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 52; g.beginPath(); gut.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  g.strokeStyle = '#f0a07a'; g.lineWidth = 36; g.stroke();
  g.strokeStyle = '#f7c2a4'; g.lineWidth = 10; g.stroke();
  // stomach: a pink bean
  g.fillStyle = '#e9708c'; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(318, 330); g.bezierCurveTo(430, 300, 452, 400, 405, 432); g.bezierCurveTo(360, 462, 300, 450, 292, 425); g.bezierCurveTo(330, 420, 360, 395, 318, 330); g.fill(); g.stroke();
  g.fillStyle = '#f39ab0'; g.beginPath(); g.ellipse(390, 360, 22, 12, -0.6, 0, 7); g.fill();
  // labels (ink on cream, big)
  g.fillStyle = INK; g.font = `900 36px ${FONT}`; g.fillText('STOMACH', 470, 300);
  g.font = `900 40px ${FONT}`; g.fillText('GUT', 520, 560);
});

// ---------------- the static set: chart board, crate, bin ----------------
export const GumSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    // A-frame legs + back board
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    // crate (wooden, slats)
    const [cx, , cz] = CRATE;
    b.box('col', '#b98a4e', [cx, 0.25, cz], [0.5, 0.5, 0.4]);
    for (const y of [0.1, 0.25, 0.4]) b.box('col', '#a0733c', [cx, y, cz + 0.205], [0.5, 0.07, 0.01]);
    // trash bin (green metal can + lid)
    const [ix, , iz] = BIN; const CY = new THREE.CylinderGeometry(1, 0.86, 1, 18);
    b.add('col', CY, '#3f6e4a', [ix, 0.34, iz], [0.2, 0.68, 0.2]);
    for (const y of [0.18, 0.45]) b.add('col', CYL, '#2f5638', [ix, y, iz], [0.205, 0.03, 0.205]);
    b.add('col', CYL, '#2a3a2e', [ix, 0.685, iz], [0.17, 0.02, 0.17]);    // open top (dark inside)
    b.add('col', CYL, '#4f8a5c', [ix, 0.69, iz], [0.215, 0.015, 0.215].map((v, i) => i === 1 ? v : v) as V3);
    const meshes: THREE.Object3D[] = b.meshes({col: lookToon({vertexColors: true})});
    const face = new THREE.Mesh(PLANE, lookToon({map: chartTex()})); face.position.set(bx, y0 + h / 2, bz + 0.03); face.scale.set(w, h, 1); meshes.push(face);
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>);
};

// ---------------- story props ----------------
export type GumFx = {t: number; face: V3;
  bubble?: number; mythP?: V3; gulp?: number; cal?: number; myth?: number;
  ball?: [number, number] | null; ballSq?: number; sugar?: number; sugarTag?: number; base?: number; cant?: number;
  corn?: [number, number] | null; cornTag?: number; clock?: number; clockSpin?: number; out?: V3 | null; whole?: number;
  packs?: number; everyday?: number; clumps?: [number, number][]; blob?: number; block?: number;
  spit?: number; spitTag?: number};

export const GumFX: React.FC<{fx: GumFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, icon?: any, wob = 0.03) => {
    if (!k || k <= 0) return; const s = pop(k), r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5), dy = 0.012 * Math.sin(t * 3.2 + key.length);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w), icon), key)} position={[P[0], P[1] + dy + (1 - cl(k * 1.3)) * 0.25, P[2]]} rotation={[0, 0, r]} scale={[w * s, h * s, 1]} />);
  };
  const GUM = '#ff6fae';
  // ---- hook: chewing bubble in front of the mouth, then the gulp (a gum ball sliding down his throat) ----
  const M: V3 = [F[0] - 0.02, F[1], F[2] + 0.36];
  if ((fx.bubble ?? 0) > 0) { const k = fx.bubble!; const r = 0.1 + 0.015 * Math.sin(t * 9);
    els.push(<mesh key="bub" geometry={SPH} material={cm(GUM)} position={[M[0], M[1] - 0.03, M[2] + 0.06]} scale={r * k} />); }
  if ((fx.gulp ?? 0) > 0 && fx.gulp! < 1) { const u = sm(fx.gulp!);
    els.push(<mesh key="gulp" geometry={SPH} material={cm(GUM)} position={[M[0], M[1] - 0.08 - 0.4 * u, M[2] - 0.12]} scale={0.04 * (1 - 0.3 * u)} />); }
  tag('cal', fx.cal, [F[0] + 0.55, F[1] + 0.85, F[2] + 0.2], [['7 YEARS?', INK, 160]], CREAM, 1.15, 0.4, 0.05, calIcon, 0.06);
  if ((fx.myth ?? 0) > 0) { const k = fx.myth!, s = 2.1 - 1.1 * pop(k);
    els.push(<mesh key="myth" geometry={PLANE} material={tm(plaque('myth', [['MYTH!', '#ffffff', 190]], RED, 768, 300, crossIcon), 'myth')} position={[fx.mythP?.[0] ?? F[0], fx.mythP?.[1] ?? F[1], fx.mythP?.[2] ?? F[2]]} rotation={[0, 0, -0.08 + 0.03 * Math.sin(t * 6)]} scale={[0.62 * s, 0.242 * s, 1]} />); }
  // ---- the chart ----
  if (fx.ball) { const [px, py] = fx.ball, q = fx.ballSq ?? 0, P = bw(px, py, 0.03);
    els.push(<mesh key="ball" geometry={SPH} material={cm(GUM)} position={P} scale={[0.05 * (1 + 0.35 * q), 0.05 * (1 - 0.3 * q), 0.04]} />); }
  if ((fx.sugar ?? 0) > 0) for (let i = 0; i < 9; i++) { const u = ((t * 0.9 + i / 9) % 1), k = fx.sugar!, a = i * 2.39;
    const P = bw(STOMACH[0] + Math.cos(a) * (20 + 120 * u), STOMACH[1] + Math.sin(a) * (16 + 95 * u) - 40 * u, 0.03);
    els.push(<mesh key={'sg' + i} geometry={BOX} material={cm(i % 2 ? '#ffd43a' : '#ffffff')} position={P} rotation={[t * 3 + i, t * 2, i]} scale={0.04 * (1 - 0.7 * u) * k} />); }
  tag('sugar', fx.sugarTag, bw(170, 250, 0.015), [['SUGAR GONE', INK, 150]], CREAM, 0.72, 0.22, -0.05, tickIcon);
  tag('base', fx.base, bw(455, 485, 0.015), [['GUM BASE', INK, 150]], '#ffe8a8', 0.6, 0.19, 0.06);
  if ((fx.base ?? 0) > 0) { const k = pop(fx.base!), b = 0.03 * Math.sin(t * 12);   // bouncing arrow from the label to the ball
    const P = bw(415 + 12 * Math.sin(t * 12), 425, 0.02);
    els.push(<group key="arw" position={P} rotation={[0, 0, 2.3]} scale={k}>
      <mesh geometry={CONE} material={cm(RED)} position={[0, 0.05 + b, 0]} scale={[0.04, 0.06, 0.02]} />
      <mesh geometry={BOX} material={cm(RED)} position={[0, -0.01 + b, 0]} scale={[0.024, 0.08, 0.02]} />
    </group>); }
  tag('cant', fx.cant, bw(300, 250, 0.015), [["CAN'T DIGEST", '#ffffff', 150]], RED, 0.86, 0.25, -0.04);
  if (fx.corn) { const P = bw(fx.corn[0], fx.corn[1], 0.03);
    els.push(<group key="corn" position={P} rotation={[0, 0, t * 2]}>
      <mesh geometry={SPH} material={cm('#ffcc2e')} scale={[0.04, 0.05, 0.03]} />
      <mesh geometry={SPH} material={cm('#fff2b0')} position={[0, -0.03, 0.01]} scale={[0.022, 0.018, 0.02]} />
    </group>); }
  tag('corn', fx.cornTag, bw(470, 640, 0.015), [['LIKE CORN', INK, 150]], '#ffe8a8', 0.62, 0.19, 0.05);
  // 40 HOURS clock (above the chart, right)
  if ((fx.clock ?? 0) > 0) { const s = pop(fx.clock!), C = bw(122, 165, 0.02), a = -(fx.clockSpin ?? 0) * Math.PI * 2;
    els.push(<group key="clk" position={[C[0], C[1] + (1 - cl(fx.clock! * 1.3)) * 0.3, C[2]]} scale={s}>
      <mesh geometry={DISC} material={cm(CREAM)} scale={0.17} />
      <mesh geometry={RING} material={cm(INK)} scale={[0.17, 0.17, 0.6]} />
      <mesh geometry={BOX} material={cm(RED)} position={[Math.sin(-a) * 0.06, Math.cos(-a) * 0.06, 0.01]} rotation={[0, 0, a]} scale={[0.018, 0.12, 0.01]} />
      <mesh geometry={BOX} material={cm(INK)} position={[Math.sin(-a / 12) * 0.04, Math.cos(-a / 12) * 0.04, 0.012]} rotation={[0, 0, a / 12]} scale={[0.022, 0.08, 0.01]} />
      <mesh geometry={PLANE} material={tm(plaque('hrs', [['40 HOURS', '#ffffff', 160]], RED, 768, 250), 'hrs')} position={[0, -0.26, 0.01]} scale={[0.5, 0.163, 1]} />
    </group>); }
  if (fx.out) els.push(<mesh key="out" geometry={SPH} material={cm(GUM)} position={fx.out} scale={[0.05, 0.05, 0.045]} />);
  tag('whole', fx.whole, bw(130, 470, 0.015), [['WHOLE!', INK, 170]], CREAM, 0.55, 0.21, -0.08);
  // ---- gum packs piling up on the crate ----
  const n = fx.packs ?? 0;
  for (let i = 0; i < 6; i++) { const k = cl(n - i); if (k <= 0) continue; const drop = (1 - sm(k)) * 0.8;
    els.push(<group key={'pk' + i} position={[CRATE[0] + (i % 2 ? 0.04 : -0.04), 0.52 + i * 0.065 + drop, CRATE[2] + 0.02]} rotation={[0, (i * 0.7) % 0.6 - 0.3, drop * 2]}>
      <mesh geometry={BOX} material={cm(i % 2 ? '#ff6fae' : '#38b6e8')} scale={[0.26, 0.055, 0.12]} />
      <mesh geometry={BOX} material={cm('#ffffff')} scale={[0.1, 0.057, 0.122]} />
    </group>); }
  tag('every', fx.everyday, [CRATE[0] + 0.1, 1.45, CRATE[2] + 0.1], [['EVERY DAY?', INK, 160]], CREAM, 0.8, 0.26, 0.05);
  // ---- blockage: gum balls clumping in the gut ----
  for (const [i, c] of (fx.clumps ?? []).entries()) els.push(<mesh key={'cl' + i} geometry={SPH} material={cm(i % 2 ? GUM : '#ff8fc0')} position={bw(c[0], c[1], 0.03 + i * 0.002)} scale={[0.045, 0.045, 0.035]} />);
  if ((fx.blob ?? 0) > 0) { const s = fx.blob!, P = bw(300, 545, 0.035);
    els.push(<mesh key="blob" geometry={SPH} material={cm(GUM)} position={P} scale={[0.13 * s * (1 + 0.04 * Math.sin(t * 9)), 0.09 * s, 0.05]} />); }
  if ((fx.block ?? 0) > 0) { const k = fx.block!, P = bw(300, 545, 0.04);
    els.push(<mesh key="bring" geometry={RING} material={cm(RED)} position={P} scale={[0.22 * (1 + 0.06 * Math.sin(t * 10)) * pop(k), 0.16 * (1 + 0.06 * Math.sin(t * 10)) * pop(k), 1]} />); }
  tag('block', fx.block, bw(300, 250, 0.015), [['BLOCKAGE', '#ffffff', 170]], RED, 0.78, 0.25, -0.05);
  // ---- the spit: gum arcs from his mouth into the bin ----
  if ((fx.spit ?? 0) > 0 && fx.spit! < 1) { const u = fx.spit!, A = M, B: V3 = [BIN[0], 0.72, BIN[2]];
    const P: V3 = [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u + 0.45 * Math.sin(Math.PI * u), A[2] + (B[2] - A[2]) * u];
    els.push(<mesh key="spit" geometry={SPH} material={cm(GUM)} position={P} scale={0.035} />); }
  tag('spitT', fx.spitTag, [BIN[0] + 0.45, 1.7, BIN[2] + 0.4], [['SPIT IT OUT', '#ffffff', 160]], '#1f8a4a', 0.85, 0.27, 0.05);
  return <>{els}</>;
};
