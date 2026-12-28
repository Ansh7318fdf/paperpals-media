// "What if you never cut your hair?" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the HAIR board (a woman in side view with a foot ruler and a floor stripe, her hair lock grows; a zoom bubble with one
// hair and its root under the skin) and story props driven by stage().fx. Past the bottom of the board the hair runs down to the ground
// and along the sidewalk (the record: over five and a half metres).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, ROOT, HAIR_W, PX_FT, FLOOR_Y, HL_BOARD, RULER_X, BUB, BUB_R, type V3} from './hair_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), SPH = new THREE.SphereGeometry(1, 22, 16), DISC = new THREE.CircleGeometry(1, 48);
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
/** toon colour that fades toward grey (quantised): a hair that stopped growing */
const fadeM = (c: string, k: number) => { const q = Math.round(cl(k) * 6), key = 'f' + c + q; let m = MAT.get(key); if (!m) { const col = new THREE.Color(c).lerp(new THREE.Color('#a9a19a'), q / 6 * 0.85); m = lookToon({color: '#' + col.getHexString()}); MAT.set(key, m); } return m; };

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

const CREAM = '#f3e9d2', RED = '#d0202a', GRN = '#1f8a4a', BLUE = '#1f5fa8', YEL = '#ffe8a8', ORANGE = '#c2410c';
const HAIR = '#3a2417', HAIR_D = '#22140c', HAIR_L = '#5c3b26', SKIN = '#f2c7a5', DRESS = '#2f8f8a', DRESS_D = '#226d69';
const plaque = (key: string, lines: [string, string, number][], bg = CREAM, W = 768, H = 300) => card('pl2:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();   // hard sticker shadow
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();   // soft top sheen
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90, size); g.fillText(t, cw / 2, ch * (i + 0.5) / n + 6); });
});

/** the board face: cream board, ink border, foot ruler, the woman in side view (her hair lock is a separate, growing mesh), the floor */
const chartTex = () => card('hchart', BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY;
  g.fillStyle = CREAM; g.fillRect(0, 0, w, h);
  // the floor stripe (wood planks)
  g.fillStyle = '#b07a48'; g.fillRect(0, FLOOR_Y, w, h - FLOOR_Y); g.strokeStyle = '#8a5a32'; g.lineWidth = 3;
  for (let x = 40; x < w; x += 90) { g.beginPath(); g.moveTo(x, FLOOR_Y + 4); g.lineTo(x - 10, h); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(0, FLOOR_Y); g.lineTo(w, FLOOR_Y); g.stroke();
  // foot ruler (left)
  g.fillStyle = '#e9c77d'; g.fillRect(RULER_X - 14, ROOT[1] - 6, 28, FLOOR_Y - ROOT[1] + 6); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(RULER_X - 14, ROOT[1] - 6, 28, FLOOR_Y - ROOT[1] + 6);
  for (let i = 0; i * PX_FT / 4 <= FLOOR_Y - ROOT[1]; i++) { const y = ROOT[1] + i * PX_FT / 4, big = i % 4 === 0; g.lineWidth = big ? 5 : 3; g.beginPath(); g.moveTo(RULER_X + 14, y); g.lineTo(RULER_X + 14 - (big ? 22 : 11), y); g.stroke(); }
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `900 25px ${FONT}`;
  for (let ft = 1; ft <= 5; ft++) { const y = ROOT[1] + ft * PX_FT; if (y > FLOOR_Y - 10) break; g.fillText(`${ft} FT`, RULER_X + 22, y); }
  g.textAlign = 'center';
  // the woman (side view, facing right)
  const hx = 254, hy = 132;
  g.lineWidth = 7; g.strokeStyle = INK;
  g.fillStyle = 'rgba(36,23,38,0.18)'; g.beginPath(); g.ellipse(275, FLOOR_Y - 2, 70, 9, 0, 0, 7); g.fill();
  // legs + shoes
  g.fillStyle = SKIN; for (const lx of [242, 274]) { g.beginPath(); g.roundRect(lx - 11, 548, 22, FLOOR_Y - 560, 8); g.fill(); g.stroke(); }
  g.fillStyle = '#7a2e3a'; for (const lx of [242, 274]) { g.beginPath(); g.ellipse(lx + 9, FLOOR_Y - 10, 22, 10, 0, 0, 7); g.fill(); g.stroke(); }
  // back arm (behind the dress)
  g.fillStyle = SKIN; g.beginPath(); g.roundRect(224, 212, 22, 190, 10); g.fill(); g.stroke();
  // dress
  g.fillStyle = DRESS; g.beginPath(); g.moveTo(222, 196); g.lineTo(292, 196); g.quadraticCurveTo(300, 300, 288, 380); g.lineTo(326, 570); g.lineTo(198, 570); g.lineTo(226, 380); g.quadraticCurveTo(214, 300, 222, 196); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = DRESS_D; g.lineWidth = 5; g.beginPath(); g.moveTo(228, 382); g.lineTo(288, 382); g.stroke();
  for (const x of [238, 262, 286]) { g.beginPath(); g.moveTo(x, 400); g.lineTo(x + (x - 262) * 0.4, 556); g.stroke(); }
  g.strokeStyle = INK; g.lineWidth = 7;
  // front arm
  g.fillStyle = SKIN; g.save(); g.translate(286, 214); g.rotate(-0.16); g.beginPath(); g.roundRect(-11, 0, 22, 196, 10); g.fill(); g.stroke(); g.restore();
  g.beginPath(); g.arc(318, 404, 15, 0, 7); g.fill(); g.stroke();
  // neck + head
  g.beginPath(); g.roundRect(244, 168, 24, 34, 6); g.fill(); g.stroke();
  g.beginPath(); g.arc(hx, hy, 50, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(hx + 46, hy - 4); g.quadraticCurveTo(hx + 62, hy + 6, hx + 47, hy + 14); g.fill(); g.stroke();   // nose
  // hair cap (top and back of the head) - the hanging lock is drawn as a mesh from ROOT
  g.fillStyle = HAIR; g.beginPath(); g.arc(hx, hy, 58, Math.PI * 0.86, Math.PI * 1.86); g.quadraticCurveTo(hx + 20, hy - 30, hx - 20, hy - 14); g.quadraticCurveTo(hx - 34, hy + 10, hx - 50, hy + 28); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = HAIR_L; g.lineWidth = 4; for (const a of [1.1, 1.3, 1.5]) { g.beginPath(); g.arc(hx, hy, 46, Math.PI * a, Math.PI * (a + 0.14)); g.stroke(); }
  // face
  g.fillStyle = INK; g.beginPath(); g.arc(hx + 26, hy - 6, 6, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(hx + 18, hy + 22); g.quadraticCurveTo(hx + 30, hy + 30, hx + 38, hy + 20); g.stroke();
  g.fillStyle = '#ef9a8c'; g.beginPath(); g.arc(hx + 14, hy + 10, 9, 0, 7); g.fill();
  // border last
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
});
/** the hanging lock body: vertical strands (stretches with the length) */
const lockTex = () => card('hlock', 128, 512, (g, w, h) => {
  g.fillStyle = HAIR; g.fillRect(0, 0, w, h);
  g.strokeStyle = HAIR_L; g.lineWidth = 5; for (const x of [22, 50, 80, 104]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 2, h); g.stroke(); }
  g.strokeStyle = HAIR_D; g.lineWidth = 4; for (const x of [36, 66, 92]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x - 2, h); g.stroke(); }
  g.fillStyle = INK; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h);
});
/** the rounded, tapered tip of the lock */
const tipTex = () => card('htip', 128, 96, (g, w) => {
  g.fillStyle = HAIR; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(4, 0); g.lineTo(4, 22); g.quadraticCurveTo(10, 70, w / 2, 90); g.quadraticCurveTo(w - 10, 70, w - 4, 22); g.lineTo(w - 4, 0); g.fill(); g.stroke();
  g.fillStyle = HAIR; g.fillRect(9, 0, w - 18, 10);
  g.strokeStyle = HAIR_L; g.lineWidth = 5; for (const x of [40, 74]) { g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 2, 40, w / 2, 78); g.stroke(); }
});
/** the zoom bubble background: cream circle, skin layers in the lower part, the follicle pocket */
const bubTex = () => card('hbub', 512, 512, (g, w) => {
  const c = w / 2, r = w / 2 - 14;
  g.save(); g.beginPath(); g.arc(c, c, r, 0, 7); g.clip();
  g.fillStyle = '#eaf3f6'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#f2b9a0'; g.fillRect(0, c + 40, w, w);
  g.fillStyle = '#e59a86'; g.fillRect(0, c + 40, w, 18);
  g.fillStyle = '#f6cdb8'; g.fillRect(0, c + 120, w, w);
  g.fillStyle = '#c86a6a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(c - 26, c + 40); g.lineTo(c - 30, c + 160); g.quadraticCurveTo(c, c + 200, c + 30, c + 160); g.lineTo(c + 26, c + 40); g.closePath(); g.fill(); g.stroke();
  g.restore();
  g.lineWidth = 22; g.strokeStyle = INK; g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke();
});
const zzTex = () => card('hzz', 256, 160, (g) => {
  g.font = `900 120px ${FONT}`; g.lineWidth = 16; g.strokeStyle = INK; g.fillStyle = '#ffffff'; g.strokeText('Zz', 128, 84); g.fillText('Zz', 128, 84);
});
/** a thick red arrow pointing down */
const arrowTex = () => card('harrow', 200, 300, (g) => {
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.moveTo(70, 14); g.lineTo(130, 14); g.lineTo(130, 170); g.lineTo(180, 170); g.lineTo(100, 284); g.lineTo(20, 170); g.lineTo(70, 170); g.closePath(); g.fill(); g.stroke();
});

// ---------------- the static set: the board ----------------
export const HairSet: React.FC = () => {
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
export type HrFx = {t: number; face: V3; ff: V3;
  hl?: number; grow?: number; arrow?: number; mark3?: number;
  bub?: number; strand?: number; grey?: number; fall?: number; sprout?: number; zz?: number;
  neverTag?: number; floorTag?: number; nopeTag?: number; cmTag?: number; yearsTag?: number; stopTag?: number; restTag?: number; fallTag?: number; newTag?: number;
  ftTag?: number; longerTag?: number; recordTag?: number; y31Tag?: number; metersTag?: number};

/** a flat bar on the board between two canvas points (px), width in px */
const seg = (key: string, a: [number, number], b: [number, number], wpx: number, mat: THREE.Material, dz: number) => {
  const A = bw(a[0], a[1], dz), B = bw(b[0], b[1], dz), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return <mesh key={key} geometry={BOX} material={mat} position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]]} rotation={[0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]} scale={[L, wpx * PXW, 0.006]} />;
};

export const HairFX: React.FC<{fx: HrFx}> = ({fx}) => {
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
  // ---- tags next to the people ----
  tag('nope', fx.nopeTag, [(F[0] + fx.ff[0]) / 2 + 0.05, 1.72, (F[2] + fx.ff[2]) / 2 + 0.1], [['NOPE!', '#ffffff', 200]], RED, 0.5, 0.2, 0.05);
  tag('longer', fx.longerTag, [F[0] + 0.02, F[1] - 0.33, F[2] + 0.3], [['MUCH LONGER', INK, 170]], YEL, 0.56, 0.17, -0.04);

  // ---- the growing hair lock (from the root at the back of her head) ----
  const hl = fx.hl ?? 0;
  if (hl > 0) {
    const L = Math.min(hl, HL_BOARD), a = 0.012 * Math.sin(t * 1.7) + 0.01 * (fx.grow ?? 0) * Math.sin(t * 9), R = bw(ROOT[0], ROOT[1], 0.02);
    const Lw = L * PXW, cx = R[0] + Math.sin(a) * Lw / 2, cy = R[1] - Math.cos(a) * Lw / 2;
    els.push(<mesh key="lock" geometry={PLANE} material={tm(lockTex(), 'hlock')} position={[cx, cy, R[2]]} rotation={[0, 0, a]} scale={[HAIR_W * PXW, Lw, 1]} />);
    if (hl < HL_BOARD) { const tw = HAIR_W * PXW, th = tw * 0.75, ex = R[0] + Math.sin(a) * (Lw + th / 2 - 0.004), ey = R[1] - Math.cos(a) * (Lw + th / 2 - 0.004);
      els.push(<mesh key="tip" geometry={PLANE} material={tm(tipTex(), 'htip', true)} position={[ex, ey, R[2] + 0.001]} rotation={[0, 0, a]} scale={[tw, th, 1]} />); }
    else {   // past the board: down to the ground, then along the sidewalk (+x) with a gentle wave
      const E = (hl - HL_BOARD) * PXW, bot = bw(ROOT[0], ROOT[1] + HL_BOARD, 0.02), x0 = bot[0], z0 = BOARD.c[1] + 0.11, W = HAIR_W * PXW * 1.3, RC = tm(lockTex(), 'hlock');
      const drop = Math.min(E, bot[1] - 0.012);
      // the bend over the board's bottom edge
      els.push(<mesh key="bend" geometry={BOX} material={RC} position={[x0, bot[1] - 0.005, (bot[2] + z0) / 2]} scale={[W, 0.03, z0 - bot[2] + 0.02]} />);
      els.push(<mesh key="drop" geometry={BOX} material={RC} position={[x0, bot[1] - drop / 2, z0]} scale={[W, drop, 0.03]} />);
      let g = E - drop, x = x0, z = z0; const N = 14, step = 0.24;
      for (let i = 0; i < N && g > 0.001; i++) {
        const l = Math.min(step, g), x1 = x + l, z1 = z0 + 0.06 * Math.sin((x1 - x0) * 2.6) * Math.min(1, (x1 - x0) * 2);
        els.push(<mesh key={'gr' + i} geometry={BOX} material={RC} position={[(x + x1) / 2, 0.012, (z + z1) / 2]} rotation={[0, -Math.atan2(z1 - z, l), 0]} scale={[Math.hypot(l, z1 - z) + 0.01, 0.022, W]} />);
        x = x1; z = z1; g -= l;
      }
      if (E > drop) els.push(<mesh key="gtip" geometry={SPH} material={RC} position={[x, 0.012, z]} scale={[0.09, 0.011, W / 2]} />);
    }
  }
  // the floor arrow (bounces), the 3 FT marker
  if ((fx.arrow ?? 0) > 0) { const k = pop(fx.arrow!), b = 10 * Math.abs(Math.sin(t * 6.5));
    els.push(<mesh key="arrow" geometry={PLANE} material={tm(arrowTex(), 'harrow', true)} position={bw(330, 650 + b - (1 - cl(fx.arrow! * 1.4)) * 60, 0.05)} scale={[60 * PXW * k, 90 * PXW * k, 1]} />); }
  if ((fx.mark3 ?? 0) > 0) { const k = pop(fx.mark3!), y = ROOT[1] + 3 * PX_FT, pul = 1 + 0.25 * Math.max(0, Math.sin(t * 7));
    els.push(seg('mark3', [RULER_X - 22, y], [RULER_X - 22 + (ROOT[0] + HAIR_W / 2 + 26 - RULER_X + 22) * k, y], 10 * pul, cm(RED), 0.035)); }
  // ---- the zoom bubble: one hair grows, stops, rests, falls out, and a new one starts ----
  if ((fx.bub ?? 0) !== 0) {
    const bk = fx.bub! > 0 ? pop(fx.bub!) : Math.pow(Math.max(0, -fx.bub!), 1.4), R = BUB_R * PXW * bk;
    if (bk > 0.02) {
      const C = bw(BUB[0], BUB[1], 0.04);
      els.push(<mesh key="bub" geometry={PLANE} material={tm(bubTex(), 'hbub', true)} position={C} rotation={[0, 0, 0.02 * Math.sin(t * 2)]} scale={[2 * R, 2 * R, 1]} />);
      const s = BUB_R / 256 * bk, base: [number, number] = [BUB[0], BUB[1] + 150 * s * 1.0], skin = BUB[1] + 40 * s;
      const px = (x: number, y: number, dz: number) => bw(BUB[0] + (x - BUB[0]) * 1, y, dz);
      // the old hair: grows up out of the skin, greys when it stops, then slides out and drifts away
      const st = fx.strand ?? 0, fall = fx.fall ?? 0;
      if (st > 0 && fall < 1) {
        const len = (60 + 200 * st) * s, lift = 220 * s * sm(fall), drift = 60 * s * sm(fall), rot = 0.5 * sm(fall), y0 = base[1] - lift, x0 = base[0] + drift;
        const top: [number, number] = [x0 + Math.sin(rot) * len, y0 - Math.cos(rot) * len];
        const mat = fadeM(HAIR, fx.grey ?? 0), vis = 1 - sm((fall - 0.6) / 0.4);
        if (vis > 0.05) {
          els.push(seg('strand', [x0, y0], top, 16 * s * vis, mat, 0.05));
          els.push(<mesh key="bulb" geometry={SPH} material={mat} position={px(x0, y0, 0.05)} scale={[16 * s * PXW * vis, 13 * s * PXW * vis, 0.004]} />);
        }
      }
      // the new hair sprouts from the same root
      if ((fx.sprout ?? 0) > 0) { const len = 150 * s * pop(fx.sprout!) * (1 + 0.04 * Math.sin(t * 3));
        els.push(seg('sprout', [base[0], base[1]], [base[0], base[1] - len - 10 * s], 15 * s, cm(HAIR), 0.052));
        els.push(<mesh key="sbulb" geometry={SPH} material={cm(HAIR)} position={px(base[0], base[1], 0.052)} scale={[16 * s * PXW, 13 * s * PXW, 0.004]} />); }
      // Zz while it rests
      if ((fx.zz ?? 0) > 0) for (let i = 0; i < 2; i++) { const u = (t * 0.9 + i * 0.5) % 1, q = cl(fx.zz! * 1.5) * Math.sin(Math.PI * u);
        if (q > 0.05) els.push(<mesh key={'zz' + i} geometry={PLANE} material={tm(zzTex(), 'hzz', true)} position={bw(BUB[0] + 46 + 24 * u, skin - 70 - 60 * u, 0.06 + 0.001 * i)} rotation={[0, 0, 0.15]} scale={[120 * PXW * q, 76 * PXW * q, 1]} />); }
    }
  }
  // ---- board tags (never over the face: the right half of the board) ----
  tag('never', fx.neverTag, bw(450, 255, 0.05), [['NEVER CUT?', INK, 190]], YEL, 0.64, 0.22, -0.04);
  tag('floorT', fx.floorTag, bw(415, 600, 0.05), [['THE FLOOR?', '#ffffff', 190]], RED, 0.6, 0.22, 0.03);
  tag('cm', fx.cmTag, bw(440, 300, 0.05), [['1 CM A MONTH', INK, 170]], CREAM, 0.64, 0.2, -0.03);
  tag('years', fx.yearsTag, bw(450, 436, 0.05), [['A FEW YEARS', INK, 180]], YEL, 0.6, 0.19, 0.03);
  tag('stop', fx.stopTag, bw(450, 436, 0.05), [['STOPS', '#ffffff', 200]], RED, 0.42, 0.19, -0.03);
  tag('rest', fx.restTag, bw(450, 436, 0.051), [['RESTS', '#ffffff', 200]], BLUE, 0.42, 0.19, 0.03);
  tag('fall', fx.fallTag, bw(450, 436, 0.052), [['FALLS OUT', '#ffffff', 190]], ORANGE, 0.58, 0.19, -0.03);
  tag('new', fx.newTag, bw(450, 436, 0.053), [['NEW ONE!', '#ffffff', 190]], GRN, 0.54, 0.19, 0.03);
  tag('ft', fx.ftTag, bw(430, 280, 0.05), [['ABOUT 3 FEET', INK, 170]], CREAM, 0.72, 0.23, 0.03);
  tag('record', fx.recordTag, bw(440, 250, 0.05), [['THE RECORD', INK, 180]], YEL, 0.6, 0.2, -0.03);
  tag('y31', fx.y31Tag, bw(430, 330, 0.05), [['31 YEARS', '#ffffff', 190]], RED, 0.6, 0.23, 0.03);
  { const P: V3 = [3.1, 0.95, BOARD.c[1] + 0.6]; tag('meters', fx.metersTag, P, [['5.6 METERS!', '#ffffff', 190]], RED, 1.1, 0.34, -0.03, 0.03, 0.75); }
  return <>{els}</>;
};
void DISC; void BCY;
