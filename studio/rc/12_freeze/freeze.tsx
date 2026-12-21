// "Brain freeze" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines everything):
// the FREEZE LAB A-frame board (head profile + blood vessel), an ice-cream cart, and story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, HEAD, PALATE, TONGUE, FOREHEAD, NERVE, VESSEL, CART, CART_W, CART_D, CART_H, type V3} from './freeze_data';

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


const NAVY = '#1f3f7a', GRN = '#1f8a4a', BLUE = '#1f5fa8', ICE = '#5fb8ff', PINK = '#d9606e', WARM = '#ff9a3c', BLOOD = '#c8202c', NERV = '#f2b632';
const SCOOP = '#f4a7c0', SCOOP2 = '#fff1d6', WAFFLE = '#d9a35a';
/** the lab board face: cream board, ink border, a divider line between the head and the vessel */
const chartTex = () => card('fchart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  g.lineWidth = 6; g.beginPath(); g.moveTo(90, 470); g.lineTo(w - 90, 470); g.stroke();
});
/** head profile (facing right) with the open mouth cavity; drawn in board px around HEAD.c on a 520x440 card */
const HW = 520, HH = 440, HX0 = HEAD.c[0] - 260 + 40, HY0 = HEAD.c[1] - 200;   // card origin in board px
const headTex = () => card('fhead', HW * 2, HH * 2, (g) => {
  g.scale(2, 2); const X = (px: number) => px - HX0, Y = (py: number) => py - HY0;
  g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = '#f6d7b8';
  g.beginPath(); g.moveTo(X(150), Y(380)); g.bezierCurveTo(X(60), Y(300), X(80), Y(90), X(230), Y(50)); g.bezierCurveTo(X(330), Y(25), X(410), Y(60), X(425), Y(120));
  g.lineTo(X(432), Y(185)); g.lineTo(X(470), Y(232)); g.lineTo(X(436), Y(250)); g.lineTo(X(440), Y(282));
  g.lineTo(X(452), Y(312)); g.lineTo(X(440), Y(345)); g.bezierCurveTo(X(430), Y(375), X(380), Y(380), X(330), Y(372)); g.lineTo(X(300), Y(410)); g.lineTo(X(170), Y(410)); g.closePath(); g.fill(); g.stroke();
  // mouth cavity (side cut)
  g.fillStyle = '#7a2430'; g.beginPath(); g.moveTo(X(310), Y(300)); g.bezierCurveTo(X(340), Y(282), X(410), Y(280), X(452), Y(312)); g.bezierCurveTo(X(420), Y(345), X(340), Y(350), X(310), Y(330)); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke();
  // brain (soft pink) + eye + ear
  g.fillStyle = '#f3b9c4'; g.beginPath(); g.ellipse(X(255), Y(140), 120, 78, -0.1, 0, 7); g.fill(); g.lineWidth = 7; g.stroke();
  g.strokeStyle = '#d98a9a'; g.lineWidth = 6; for (const [a, b, c2, d] of [[190, 120, 240, 150], [250, 100, 300, 140], [210, 170, 280, 180]]) { g.beginPath(); g.moveTo(X(a), Y(b)); g.quadraticCurveTo(X((a + c2) / 2), Y(b - 30), X(c2), Y(d)); g.stroke(); }
  g.strokeStyle = INK; g.fillStyle = INK; g.beginPath(); g.arc(X(395), Y(190), 11, 0, 7); g.fill();
  g.fillStyle = '#eec3a0'; g.lineWidth = 8; g.beginPath(); g.ellipse(X(190), Y(255), 26, 36, 0, 0, 7); g.fill(); g.stroke();
});
/** red jagged pain burst */
const burstTex = () => card('fburst', 300, 300, (g, w, h) => {
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath();
  for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2, r = (i % 2 ? 0.26 : 0.46) * w; const x = w / 2 + r * Math.cos(a), y = h / 2 + r * Math.sin(a); i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffe8a8'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.12, 0, 7); g.fill();
});
/** a snowflake / ice crystal */
const flakeTex = () => card('fflake', 200, 200, (g, w, h) => {
  g.strokeStyle = INK; g.lineWidth = 26; g.translate(w / 2, h / 2);
  for (let k = 0; k < 2; k++) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); g.beginPath(); g.moveTo(-70, 0); g.lineTo(70, 0); g.moveTo(40, 0); g.lineTo(58, -18); g.moveTo(40, 0); g.lineTo(58, 18); g.moveTo(-40, 0); g.lineTo(-58, -18); g.moveTo(-40, 0); g.lineTo(-58, 18); g.stroke(); g.restore(); }
    g.strokeStyle = '#bfe6ff'; g.lineWidth = 12; }
});
/** an arrow (pointing right) */
const arrowTex = () => card('farrow', 300, 160, (g, w, h) => {
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(14, h * 0.32); g.lineTo(w * 0.6, h * 0.32); g.lineTo(w * 0.6, 12); g.lineTo(w - 12, h / 2); g.lineTo(w * 0.6, h - 12); g.lineTo(w * 0.6, h * 0.68); g.lineTo(14, h * 0.68); g.closePath(); g.fill(); g.stroke();
});
/** a quantised toon colour between three stops: pink (normal) -> icy blue (chill) -> warm orange (warm) */
const palM = (chill: number, warm: number) => { const a = Math.round(cl(chill) * 6), b = Math.round(cl(warm) * 6), key = 'pal' + a + '_' + b; let m = MAT.get(key);
  if (!m) { const c = new THREE.Color(PINK).lerp(new THREE.Color(ICE), a / 6).lerp(new THREE.Color(WARM), b / 6); m = lookToon({color: '#' + c.getHexString()}); MAT.set(key, m); } return m; };

/** the ice-cream cone held by the hero (local to the hand, upright): waffle cone + two scoops; bite = 0..1 eaten */
export const Cone: React.FC<{bite?: number; s?: number}> = ({bite = 0, s = 1}) => (
  <group position={[0.0, 0.06, 0.03]} scale={s}>
    <mesh geometry={CONE} material={cm(WAFFLE)} position={[0, 0, 0]} rotation={[Math.PI, 0, 0]} scale={[0.045, 0.13, 0.045]} />
    <mesh geometry={SPH} material={cm(SCOOP2)} position={[0, 0.075, 0]} scale={[0.055, 0.05, 0.055]} />
    <mesh geometry={SPH} material={cm(SCOOP)} position={[0.004, 0.13 - 0.02 * bite, 0]} scale={[0.05, 0.046 * (1 - 0.35 * bite), 0.05]} />
    <mesh geometry={SPH} material={cm('#d0202a')} position={[0.006, 0.18 - 0.03 * bite, 0]} scale={0.013 * (1 - bite)} />
  </group>);

// ---------------- the static set: lab board + ice-cream cart ----------------
export const FreezeSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    // ice-cream cart: pastel body with cream stripes, a darker lid, two wheels, a push handle
    const [cx, , cz] = CART;
    b.box('col', '#8fc6e8', [cx, 0.14 + (CART_H - 0.14) / 2, cz], [CART_W, CART_H - 0.14, CART_D]);
    for (let i = 0; i < 4; i++) b.box('col', '#f3e9d2', [cx - CART_W / 2 + 0.1 + i * 0.165, 0.38, cz + CART_D / 2 + 0.006], [0.07, CART_H - 0.3, 0.008]);
    b.box('col', '#2f5f86', [cx, CART_H + 0.02, cz], [CART_W + 0.04, 0.04, CART_D + 0.04]);
    for (const sx of [-1, 1]) b.add('col', CYL, '#241726', [cx + sx * (CART_W / 2 - 0.12), 0.1, cz + CART_D / 2 + 0.015], [0.09, 0.03, 0.09], [Math.PI / 2, 0, 0]);
    b.box('col', '#6b4a2e', [cx + CART_W / 2 + 0.1, CART_H - 0.05, cz], [0.2, 0.03, 0.03], [0, 0, -0.3]);
    for (let i = 0; i < 3; i++) b.add('col', CYL, '#f3e9d2', [cx - 0.2 + i * 0.2, CART_H + 0.07, cz], [0.07, 0.06, 0.07]);
    const meshes: THREE.Object3D[] = b.meshes({col: lookToon({vertexColors: true})});
    const face = new THREE.Mesh(PLANE, lookToon({map: chartTex()})); face.position.set(bx, y0 + h / 2, bz + 0.03); face.scale.set(w, h, 1); meshes.push(face);
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}
    {[SCOOP, '#8a5a3a', '#bfe39a'].map((c, i) => <mesh key={i} geometry={SPH} material={cm(c)} position={[CART[0] - 0.2 + i * 0.2, CART_H + 0.12, CART[2]]} scale={[0.065, 0.05, 0.065]} />)}
  </group>);
};

// ---------------- story props ----------------
export type FreezeFx = {t: number; face: V3; ff: V3;
  whyTag?: number; frost?: number; pain?: number; arrow?: number;
  head?: number; scoop?: number; chill?: number; flakes?: number; roofTag?: number;
  vessel?: number; gap?: number; flow?: number; squeezeTag?: number; rushTag?: number;
  nerve?: number; nerveTag?: number; bPain?: number; blameTag?: number; fixTag?: number;
  tongue?: number; warm?: number; tongueTag?: number; fadeTag?: number};

export const FreezeFX: React.FC<{fx: FreezeFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k || k <= 0) return; const s = pop(k), r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5), dy = 0.012 * Math.sin(t * 3.2 + key.length);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={[P[0], P[1] + dy + (1 - cl(k * 1.3)) * 0.25, P[2]]} rotation={[0, 0, r]} scale={[w * s, h * s, 1]} />);
  };
  // ---- the hero: frost crystals swirling round his head, a pain burst on his forehead ----
  if ((fx.frost ?? 0) > 0) for (let i = 0; i < 6; i++) { const k = pop(fx.frost!), a = i / 6 * Math.PI * 2 + t * 1.6, r = 0.3 + 0.03 * Math.sin(t * 3 + i);
    els.push(<mesh key={'fr' + i} geometry={PLANE} material={tm(flakeTex(), 'fflake', true)} position={[F[0] + r * Math.cos(a), F[1] + 0.05 + 0.16 * Math.sin(a), F[2] + 0.12 + 0.05 * Math.sin(a)]} rotation={[0, 0, t * 2 + i]} scale={0.08 * k} />); }
  if ((fx.pain ?? 0) > 0) { const k = pop(fx.pain!), pu = 1 + 0.12 * Math.sin(t * 14);
    els.push(<mesh key="pain" geometry={PLANE} material={tm(burstTex(), 'fburst', true)} position={[F[0] - 0.2, F[1] + 0.1, F[2] + 0.25]} rotation={[0, 0, t * 1.5]} scale={0.15 * k * pu} />); }
  tag('why', fx.whyTag, [F[0] + 0.12, F[1] + 0.52, F[2] + 0.1], [['BRAIN FREEZE?', INK, 170]], CREAM, 0.7, 0.22, -0.04);
  tag('blame', fx.blameTag, [F[0] + 0.1, F[1] + 0.5, F[2] + 0.1], [['FOREHEAD?!', '#ffffff', 170]], RED, 0.62, 0.22, 0.04);
  tag('fade', fx.fadeTag, [F[0] + 0.1, F[1] + 0.52, F[2] + 0.1], [['PAIN FADES', '#ffffff', 170]], GRN, 0.66, 0.22, -0.04);
  tag('fix', fx.fixTag, fx.ff, [['THE FIX', INK, 180]], '#ffe8a8', 0.5, 0.19, 0.05);
  // an arrow bouncing toward the friend's mouth
  if ((fx.arrow ?? 0) > 0) { const k = pop(fx.arrow!), b = 0.03 * Math.sin(t * 9);
    els.push(<mesh key="arrow" geometry={PLANE} material={tm(arrowTex(), 'farrow', true)} position={[fx.ff[0] - 0.3 + b, fx.ff[1] - 0.84, fx.ff[2] + 0.1]} scale={[0.2 * k, 0.11 * k, 1]} />); }
  // ---- the lab board: the head ----
  if ((fx.head ?? 0) > 0) {
    const k = pop(fx.head!), C = bw(HX0 + HW / 2, HY0 + HH / 2, 0.002);
    els.push(<mesh key="head" geometry={PLANE} material={tm(headTex(), 'fhead', true)} position={C} rotation={[0, 0, 0.015 * Math.sin(t * 1.4)]} scale={[HW / BCX * BOARD.w * k, HH / BCY * BOARD.h * k, 1]} />);
    // palate (roof of the mouth): a thick strip of segments that turns icy / warm
    const pm = palM(fx.chill ?? 0, fx.warm ?? 0);
    for (let i = 0; i < PALATE.length - 1; i++) { const a = bw(...PALATE[i], 0.008), b2 = bw(...PALATE[i + 1], 0.008), L = Math.hypot(b2[0] - a[0], b2[1] - a[1]) + 0.012, ang = Math.atan2(b2[1] - a[1], b2[0] - a[0]);
      els.push(<mesh key={'pal' + i} geometry={BOX} material={pm} position={[(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, a[2]]} rotation={[0, 0, ang]} scale={[L * k, 0.03 * k, 0.012]} />); }
    // tongue: rises to press the roof of the mouth
    const up = sm(fx.tongue ?? 0), TP = bw(TONGUE[0], TONGUE[1] - 26 * up + 2 * Math.sin(t * 3), 0.006);
    els.push(<mesh key="tongue" geometry={SPH} material={cm('#e57a8a')} position={TP} scale={[0.1 * k, (0.026 + 0.008 * up) * k, 0.01]} />);
    // warmth rising from the tongue
    if ((fx.warm ?? 0) > 0) for (let i = 0; i < 5; i++) { const u = (t * 0.9 + i / 5) % 1, x = PALATE[1][0] + i * 18 + 6 * Math.sin(t * 4 + i);
      els.push(<mesh key={'wm' + i} geometry={SPH} material={cm(WARM)} position={bw(x, PALATE[2][1] - 6 - 50 * u, 0.02)} scale={0.014 * sm(fx.warm!) * (1 - u)} />); }
    // ice crystals by the cold palate
    if ((fx.flakes ?? 0) > 0) for (let i = 0; i < 4; i++) { const q = pop(fx.flakes!) * (1 - sm(fx.warm ?? 0)); if (q < 0.02) break;
      els.push(<mesh key={'pf' + i} geometry={PLANE} material={tm(flakeTex(), 'fflake', true)} position={bw(330 + i * 30, 262 - 12 * Math.sin(t * 2.5 + i * 1.7), 0.02)} rotation={[0, 0, t * 1.5 + i]} scale={0.055 * q} />); }
    // the scoop slides into the mouth and melts
    if ((fx.scoop ?? 0) > 0 && (fx.scoop ?? 0) < 1.3) { const u = sm(cl(fx.scoop!)), x = 570 - 165 * u, y = 300 + 8 * u, s2 = 1 - 0.7 * sm(cl((fx.scoop! - 0.8) * 2));
      els.push(<mesh key="bscoop" geometry={SPH} material={cm(SCOOP)} position={bw(x, y, 0.03)} scale={[0.06 * s2, 0.05 * s2, 0.02]} />);
      els.push(<mesh key="bcone" geometry={CONE} material={cm(WAFFLE)} position={bw(x + 45 * s2, y + 4, 0.025)} rotation={[0, 0, Math.PI / 2]} scale={[0.04 * s2, 0.11 * s2, 0.01]} />); }
    // the nerve: a zigzag that grows from the palate up to the forehead, with a pulse travelling along it
    const nv = fx.nerve ?? 0;
    if (nv > 0) { const n = NERVE.length - 1, reach = nv * n;
      for (let i = 0; i < n; i++) { const g = cl(reach - i); if (g <= 0) break; const a = bw(...NERVE[i], 0.012), b0 = bw(...NERVE[i + 1], 0.012), b2: V3 = [a[0] + (b0[0] - a[0]) * g, a[1] + (b0[1] - a[1]) * g, a[2]];
        const L = Math.hypot(b2[0] - a[0], b2[1] - a[1]), ang = Math.atan2(b2[1] - a[1], b2[0] - a[0]);
        els.push(<mesh key={'nv' + i} geometry={BOX} material={cm(NERV)} position={[(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, a[2]]} rotation={[0, 0, ang]} scale={[L + 0.01, 0.018, 0.01]} />); }
      const pu = (t * 1.2) % 1 * Math.min(reach, n), j = Math.min(n - 1, Math.floor(pu)), fr = pu - j, A = bw(...NERVE[j], 0.02), B = bw(...NERVE[j + 1], 0.02);
      els.push(<mesh key="npulse" geometry={SPH} material={cm('#ffffff')} position={[A[0] + (B[0] - A[0]) * fr, A[1] + (B[1] - A[1]) * fr, A[2]]} scale={[0.022, 0.022, 0.01]} />); }
    if ((fx.bPain ?? 0) > 0) { const q = pop(fx.bPain!), pu = 1 + 0.12 * Math.sin(t * 14);
      els.push(<mesh key="bpain" geometry={PLANE} material={tm(burstTex(), 'fburst', true)} position={bw(FOREHEAD[0] + 10, FOREHEAD[1] - 8, 0.03)} rotation={[0, 0, t * 1.5]} scale={0.2 * q * pu} />); }
  }
  tag('roof', fx.roofTag, bw(300, 430, 0.03), [['ROOF OF MOUTH', INK, 160]], '#ffe8a8', 0.74, 0.2, -0.03);
  tag('nerveT', fx.nerveTag, bw(165, 430, 0.03), [['NERVE', INK, 180]], '#ffe8a8', 0.4, 0.18, 0.05);
  tag('tongueT', fx.tongueTag, bw(300, 430, 0.03), [['TONGUE UP', '#ffffff', 170]], GRN, 0.62, 0.2, 0.04);
  // ---- the lab board: the blood vessel (two walls that squeeze shut, then open wide; blood dots flowing through) ----
  if ((fx.vessel ?? 0) > 0) {
    const k = pop(fx.vessel!), gap = fx.gap ?? 90, flow = fx.flow ?? 0, N = 9, {x0, x1, y} = VESSEL;
    const wallPt = (side: number, u: number) => { const prof = Math.sin(Math.PI * (0.1 + 0.8 * u)), half = 70 + (gap / 2 - 70) * prof; return bw(x0 + (x1 - x0) * u, y + side * (half + 12), 0.01); };
    for (const side of [-1, 1]) for (let i = 0; i < N + 4; i++) {
      const a = wallPt(side, i / (N + 4)), b2 = wallPt(side, (i + 1) / (N + 4)), L = Math.hypot(b2[0] - a[0], b2[1] - a[1]), ang = Math.atan2(b2[1] - a[1], b2[0] - a[0]);
      els.push(<mesh key={'vw' + side + i} geometry={BOX} material={cm('#b3364a')} position={[(a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2, a[2]]} rotation={[0, 0, ang]} scale={[(L + 0.012) * k, 0.04 * k, 0.02]} />);
    }
    for (let i = 0; i < 12; i++) { const u = (flow + i / 12) % 1, x = x0 + 10 + (x1 - x0 - 20) * u, prof = Math.sin(Math.PI * (0.1 + 0.8 * u)), half = 70 + (gap / 2 - 70) * prof;
      const yy = y + (half - 14) * Math.sin(i * 2.3) * 0.7;
      els.push(<mesh key={'bd' + i} geometry={SPH} material={cm(BLOOD)} position={bw(x, yy, 0.02)} scale={[0.028 * k, 0.022 * k, 0.012]} />); }
  }
  tag('squeeze', fx.squeezeTag, bw(300, 545, 0.04), [['SQUEEZE', '#ffffff', 180]], NAVY, 0.52, 0.19, -0.04);
  tag('rush', fx.rushTag, bw(300, 740, 0.06), [['BLOOD RUSH!', '#ffffff', 170]], RED, 0.98, 0.3, 0.04);
  return <>{els}</>;
};
void DISC; void WEDGE; void lookColor; void bm; void gm; void fadeM; void RING; void BLUE; void CART_D;
