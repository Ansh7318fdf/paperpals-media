// "Hum with your nose pinched" set pieces in the kit's language (flat toon solids with vertex colours, painted canvas cards; the ink
// pass outlines everything): the living ROOM, the science BOARD on an easel (side cut-away of a head: nose, sinuses, closed mouth,
// throat, voice box) with its animated overlays (air dots, voice-box buzz, sound notes, the big clothes-peg pinch, NO molecules,
// sinus glow, stamps and cards), and the props around the kid (notes from his nose, NO AIRFLOW / NO VIBRATION / NO HUM list, heart).
// Every story prop is driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {drawWallpaper, drawWood} from '../../engine/look/draw';
import {ROOM, LAMP, BOARD, A, AIR_PATH, AIR_NOSE_I, bp, PXM, type V3} from './hum_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), SPH = new THREE.SphereGeometry(1, 20, 14);
const CONE = new THREE.ConeGeometry(1, 1, 12), DISC = new THREE.CircleGeometry(1, 40);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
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
/** see-through glow (opacity quantised so materials are reused) */
const GLOW = new Map<string, THREE.MeshBasicMaterial>();
const gm = (c: string, o: number) => { const q = Math.round(cl(o) * 10), k = c + q; let m = GLOW.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), transparent: true, opacity: q / 10, depthWrite: false, fog: false}); GLOW.set(k, m); } return m; };

// ---------------- merged vertex-colour builder ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  addM(k: string, geo: THREE.BufferGeometry, col: string, m: THREE.Matrix4) {
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(m); const n = c.attributes.position.count, Ar = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) Ar.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(Ar, 3));
    if (c.attributes.uv1) c.deleteAttribute('uv1');
    (this.B[k] ??= []).push(c);
  }
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0]) { _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s)); this.addM(k, geo, col, _m); }
  box(k: string, col: string, p: V3, s: V3, r?: V3) { this.add(k, BOX, col, p, s, r); }
  meshes(mats: Record<string, THREE.Material>, shadow = true) {
    return Object.entries(this.B).map(([k, list]) => { const m = new THREE.Mesh(mergeGeometries(list)!, mats[k]); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m; });
  }
}

// ---------------- textures ----------------
/** the board: a cream science poster with a side cut-away of a head (facing right) */
const boardTex = () => card('board', BOARD.px, BOARD.py, (g, w, h) => {
  g.fillStyle = '#fbf3df'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(90,120,160,.13)'; g.lineWidth = 2; for (let x = 32; x < w; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 32; y < h; y += 48) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // title strip
  g.fillStyle = '#1f3b8a'; g.fillRect(0, 0, w, 92); g.fillStyle = '#f6e7b4'; fit(g, 'HOW YOU HUM', w - 120, 64); g.fillText('HOW YOU HUM', w / 2, 50);
  const poly = (pts: number[][], fill: string, stroke = INK, lw = 10) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); if (lw) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const smooth = (pts: number[][], fill: string, lw = 12) => {   // closed smooth outline through the points (quadratic mid-point spline)
    g.beginPath(); const n = pts.length; const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let m0 = mid(pts[n - 1], pts[0]); g.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], m = mid(p, pts[(i + 1) % n]); g.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.stroke();
  };
  // head + neck silhouette (skin)
  smooth([[380, 1152], [384, 1040], [372, 930], [250, 820], [190, 660], [176, 470], [222, 300], [330, 178], [486, 128], [640, 150], [752, 236], [806, 352], [812, 420], [796, 462], [832, 520],
    [884, 586], [852, 618], [806, 628], [812, 664], [796, 688], [812, 712], [790, 760], [782, 820], [730, 852], [652, 862], [648, 1040], [652, 1152]], '#f6d9be', 14);
  g.fillStyle = '#f6d9be'; g.fillRect(372, 1100, 290, 52);   // the neck runs off the bottom edge
  // ear
  smooth([[430, 470], [470, 430], [500, 470], [492, 560], [452, 588], [422, 548]], '#efc8a8', 9);
  // eye (closed, calm) + brow
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(716, 410, 30, 0.1 * Math.PI, 0.9 * Math.PI); g.stroke();
  g.lineWidth = 12; g.beginPath(); g.moveTo(676, 360); g.quadraticCurveTo(716, 344, 760, 362); g.stroke();
  // throat (airway) from the voice box up to the back of the nose
  poly([[548, 1010], [546, 700], [552, 600], [580, 548], [610, 556], [598, 610], [600, 700], [598, 1010]], '#e9a0a6', INK, 9);
  // nasal cavity (the air's way out)
  smooth([[566, 548], [600, 512], [690, 498], [770, 512], [828, 560], [862, 606], [840, 622], [780, 590], [700, 572], [620, 574]], '#f2b0b6', 9);
  // sinuses (air pockets)
  smooth([[668, 312], [712, 296], [758, 316], [748, 350], [700, 356], [668, 340]], '#f7d6a0', 8);
  smooth([[620, 446], [672, 424], [722, 440], [714, 478], [664, 488], [622, 474]], '#f7d6a0', 8);
  // mouth: closed lips + tongue resting inside
  smooth([[610, 668], [700, 650], [778, 668], [790, 698], [700, 716], [610, 708]], '#b0404a', 9);
  smooth([[620, 680], [700, 668], [770, 684], [772, 700], [700, 708], [622, 702]], '#e0707a', 6);
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(780, 698); g.lineTo(812, 698); g.stroke();   // closed lip line
  // voice box
  g.fillStyle = '#e0a030'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(522, 920, 102, 78, 18); g.fill(); g.stroke();
  g.strokeStyle = '#8a5a1a'; g.lineWidth = 6; for (const dx of [-14, 14]) { g.beginPath(); g.moveTo(573 + dx, 934); g.lineTo(573 + dx * 0.4, 986); g.stroke(); }   // vocal folds
  // labels with leader lines
  const label = (t: string, x: number, y: number, tx: number, ty: number, col = INK) => {
    g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.moveTo(tx, ty); g.lineTo(x, y); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(tx, ty, 9, 0, 7); g.fill();
    fit(g, t, 300, 46); const tw = g.measureText(t).width; g.fillStyle = '#fff6df'; g.strokeStyle = col; g.lineWidth = 6;
    g.beginPath(); g.roundRect(x - tw / 2 - 18, y - 34, tw + 36, 66, 14); g.fill(); g.stroke(); g.fillStyle = col; g.fillText(t, x, y + 2);
  };
  label('NOSE', 880, 470, 860, 590, '#c0392b');
  label('SINUSES', 330, 230, 668, 452, '#9a6a10');
  g.strokeStyle = '#9a6a10'; g.lineWidth = 6; g.beginPath(); g.moveTo(420, 236); g.lineTo(700, 330); g.stroke();   // second leader to the frontal sinus
  label('MOUTH', 880, 800, 806, 700, '#7a2f1c');
  label('VOICE BOX', 800, 1010, 626, 958, '#8a5a1a');
});
const noteTex = (col: string) => card('note' + col, 256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.ellipse(86, 186, 48, 36, -0.35, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(130, 176); g.lineTo(130, 40); g.quadraticCurveTo(186, 70, 204, 120); g.quadraticCurveTo(178, 96, 138, 92); g.stroke();
  g.fillStyle = col; g.fillRect(118, 52, 18, 126); g.strokeRect(118, 44, 18, 134);
});
const plaque = (key: string, lines: [string, string, number][], bg = '#fff6df', W = 768, H = 384) => card('pl:' + key, W, H, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  const n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, w - 70, size); g.fillText(t, w / 2, h * (i + 0.5) / n + 4); });
});
const stampTex = (t: string, col = '#d0202a') => card('stamp:' + t, 640, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 22;
  g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 30); g.stroke(); fit(g, t, w - 110, 170); g.fillText(t, w / 2, h / 2 + 8);
});
/** a ✗ list row: red cross in a box + a word */
const noTex = (t: string) => card('no:' + t, 900, 220, (g, w, h) => {
  g.fillStyle = '#fff6df'; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12);
  g.strokeStyle = '#d0202a'; g.lineWidth = 26; g.beginPath(); g.moveTo(60, 50); g.lineTo(170, 170); g.moveTo(170, 50); g.lineTo(60, 170); g.stroke();
  g.fillStyle = INK; g.textAlign = 'left'; fit(g, t, w - 260, 110); g.fillText(t, 220, h / 2 + 6);
});
const heartTex = () => card('heart', 256, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#e8435a'; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.moveTo(128, 214); g.bezierCurveTo(30, 150, 20, 70, 76, 52); g.bezierCurveTo(108, 42, 124, 64, 128, 84); g.bezierCurveTo(132, 64, 148, 42, 180, 52); g.bezierCurveTo(236, 70, 226, 150, 128, 214); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(84, 90, 16, 24, -0.6, 0, 7); g.fill();
});
const arrowTex = () => card('arrowOut', 640, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#2f9a5a'; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.moveTo(30, 120); g.lineTo(420, 120); g.lineTo(420, 50); g.lineTo(610, 150); g.lineTo(420, 250); g.lineTo(420, 180); g.lineTo(30, 180); g.closePath(); g.fill(); g.stroke();
});

// ---------------- the ROOM ----------------
export const Room: React.FC<{f: number}> = ({f}) => {
  const out = useMemo(() => {
    const b = new Build(), {x0, x1, z1, h} = ROOM, cx = (x0 + x1) / 2;
    const paper = drawWallpaper((x1 - x0) / 3.6 * 1.333); paper.wrapS = THREE.RepeatWrapping;
    b.box('floor', '#b98a58', [cx, -0.02, z1 / 2], [x1 - x0, 0.04, z1]);
    b.box('col', '#2f6f73', [102.6, 0.006, 3.4], [3.0, 0.012, 2.0]); b.box('col', '#f2e3c0', [102.6, 0.013, 3.4], [2.7, 0.004, 1.7]); b.box('col', '#2f6f73', [102.6, 0.016, 3.4], [2.5, 0.004, 1.5]);   // rug
    b.box('col', '#e6d6b8', [x0 - 0.15, h / 2, z1 / 2], [0.3, h, z1]); b.box('col', '#e6d6b8', [x1 + 0.15, h / 2, z1 / 2], [0.3, h, z1]);
    b.box('col', '#f6f0e4', [cx, h + 0.06, z1 / 2], [x1 - x0 + 0.6, 0.12, z1]);   // ceiling
    b.box('col', '#f4ead6', [cx, h - 0.08, 0.07], [x1 - x0, 0.16, 0.14]);          // crown moulding
    b.box('col', '#8a5a3a', [cx, 0.07, 0.03], [x1 - x0, 0.14, 0.06]);               // skirting board
    // sofa against the back wall
    b.box('col', '#c06a3a', [101.9, 0.28, 0.75], [2.0, 0.34, 0.8]); b.box('col', '#c06a3a', [101.9, 0.75, 0.32], [2.0, 0.7, 0.2]);
    for (const e of [-1, 1]) b.box('col', '#a85a30', [101.9 + e * 1.05, 0.48, 0.72], [0.18, 0.46, 0.84]);
    b.box('col', '#f2e3c0', [101.5, 0.55, 0.62], [0.42, 0.32, 0.12], [0.2, 0, 0.15]); b.box('col', '#2f6fb0', [102.35, 0.55, 0.62], [0.42, 0.32, 0.12], [0.2, 0, -0.12]);   // cushions
    // window over the sofa, bookshelf in the corner, a plant
    b.box('col', '#f4ead6', [101.9, 1.8, 0.05], [1.3, 1.1, 0.1]); b.box('sky', '#9cc8f0', [101.9, 1.8, 0.11], [1.1, 0.9, 0.02]);
    b.box('col', '#f4ead6', [101.9, 1.8, 0.13], [0.06, 0.9, 0.03]); b.box('col', '#f4ead6', [101.9, 1.8, 0.13], [1.1, 0.06, 0.03]);
    b.box('col', '#6a4028', [105.4, 1.0, 0.25], [0.9, 2.0, 0.4]);
    for (let s = 0; s < 4; s++) for (let k = 0; k < 6; k++) b.box('col', ['#c0392b', '#2f6fb0', '#e0a030', '#3f8a4a', '#8a4fb0', '#d0603a'][(s + k) % 6], [105.08 + k * 0.12, 0.3 + s * 0.48, 0.42], [0.09, 0.34, 0.25]);
    b.add('col', CYL, '#b8643a', [100.5, 0.2, 1.2], [0.2, 0.4, 0.2]); b.add('col', SPH, '#3f8a4a', [100.5, 0.62, 1.2], [0.32, 0.36, 0.32]); b.add('col', SPH, '#4f9a5a', [100.62, 0.85, 1.12], [0.2, 0.24, 0.2]);
    // the easel (two legs + a back leg + the ledge); the board itself is a separate textured plane
    const {c, w: bw, h: bh} = BOARD;
    for (const e of [-1, 1]) b.box('col', '#8a5a3a', [c[0] + e * (bw / 2 - 0.12), (c[1] + bh / 2 + 0.12) / 2, c[2] - 0.07], [0.07, c[1] + bh / 2 + 0.12, 0.07], [0.06, 0, -e * 0.03]);
    b.box('col', '#7a4a2a', [c[0], 0.9, c[2] - 0.5], [0.07, 1.8, 0.07], [-0.3, 0, 0]);
    b.box('col', '#8a5a3a', [c[0], c[1] - bh / 2 - 0.05, c[2] + 0.02], [bw + 0.2, 0.08, 0.16]);
    b.box('col', '#3a3550', [c[0], c[1], c[2] - 0.045], [bw + 0.08, bh + 0.08, 0.05]);   // board backing (frame)
    const mats: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), sky: new THREE.MeshBasicMaterial({vertexColors: true}), floor: lookToon({map: drawWood('#b98a58', {planks: 6, seed: 3}), vertexColors: true})};
    const meshes: THREE.Object3D[] = b.meshes(mats);
    { const m = new THREE.Mesh(PLANE, lookToon({map: paper})); m.position.set(cx, h / 2, 0.0); m.scale.set(x1 - x0, h, 1); m.receiveShadow = true; meshes.push(m); }
    { const m = new THREE.Mesh(PLANE, new THREE.MeshBasicMaterial({map: boardTex(), color: lookColor('#e4e0da')})); m.position.set(c[0], c[1], c[2]); m.scale.set(bw, bh, 1); m.receiveShadow = true; meshes.push(m); }
    return meshes;
  }, []);
  const t = f / 30, sw = 0.04 * Math.sin(t * 1.3);
  return (<group>
    {out.map((o, i) => <primitive key={i} object={o} />)}
    <group position={LAMP} rotation={[0, 0, sw]}>
      <mesh geometry={CYL} material={cm('#3a3550')} position={[0, -0.3, 0]} scale={[0.012, 0.6, 0.012]} />
      <mesh geometry={CONE} material={cm('#e0a030')} position={[0, -0.7, 0]} scale={[0.32, 0.26, 0.32]} />
      <mesh geometry={SPH} material={bm('#fff2c8')} position={[0, -0.82, 0]} scale={0.09} />
    </group>
  </group>);
};

// ---------------- the BOARD overlays ----------------
export type BoardFx = {t?: number; dots?: number; jam?: number; vib?: number; notes?: number; closed?: number; way?: number; clip?: number; trapped?: number; mol?: number; x15?: number; sinus?: number};
/** point along the air path at u in 0..1 (canvas px) */
const SEG = (() => { const L = [0]; for (let i = 1; i < AIR_PATH.length; i++) L.push(L[i - 1] + Math.hypot(AIR_PATH[i][0] - AIR_PATH[i - 1][0], AIR_PATH[i][1] - AIR_PATH[i - 1][1])); return L; })();
const ALL = SEG[SEG.length - 1], NOSE_U = SEG[AIR_NOSE_I] / ALL;
function along(u: number): [number, number] {
  const d = cl(u) * ALL; let i = 1; while (i < SEG.length - 1 && SEG[i] < d) i++;
  const k = (d - SEG[i - 1]) / Math.max(1e-6, SEG[i] - SEG[i - 1]), a = AIR_PATH[i - 1], b = AIR_PATH[i];
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}
const N_DOTS = 16;
export const BoardFX: React.FC<{fx: BoardFx}> = ({fx}) => {
  const t = fx.t ?? 0, dots = fx.dots ?? 0, jam = fx.jam ?? 0, vib = fx.vib ?? 0;
  const els: React.ReactNode[] = [];
  // air dots: flow up and out of the nose; once pinched they pile up behind the clip, turn red and jiggle
  if (dots > 0) for (let i = 0; i < N_DOTS; i++) {
    let u = ((t * 0.42 + i / N_DOTS) % 1);
    const free = u, stuck = NOSE_U - 0.012 - (i % 8) * 0.016 + 0.004 * Math.sin(t * 14 + i * 2.3);
    u = jam > 0 ? free + (Math.min(free, stuck) - free) * jam : free;
    const [px, py] = along(u), out = cl((free - NOSE_U) / 0.12) * (1 - jam), s = (0.013 + 0.004 * (i % 3)) * pop(dots * 1.5 - (i % 4) * 0.08) * (1 - 0.6 * out);
    if (s <= 0.001) continue;
    els.push(<mesh key={'d' + i} geometry={SPH} material={cm(jam > 0.5 ? '#e0402a' : '#4fb6f0')} position={bp(px + (jam > 0.5 ? 6 * Math.sin(t * 22 + i) : 0), py, 0.04)} scale={s} />);
  }
  // the voice box buzzes while the hum is on (glow ring + vibration lines)
  if (vib > 0) {
    const [vx, vy] = A.voice, q = 0.5 + 0.5 * Math.sin(t * 40);
    els.push(<mesh key="vg" geometry={DISC} material={gm('#ffd54a', 0.45 * vib)} position={bp(vx, vy, 0.015)} scale={(0.11 + 0.02 * q) * pop(vib)} />);
    [-1, 1].forEach((e) => [0, 1].forEach((k) => els.push(<mesh key={'vl' + e + k} geometry={BOX} material={cm('#e0a030')} position={bp(vx + e * (78 + k * 26 + 6 * q), vy, 0.03)} rotation={[0, 0, e * 0.15]} scale={[0.012, (0.06 - k * 0.015) * vib, 0.01]} />)));
  }
  // sound notes floating out of the nostril (only while air can leave)
  const notes = (fx.notes ?? 0) * (1 - jam);
  if (notes > 0.02) for (let i = 0; i < 4; i++) {
    const ph = (t * 0.55 + i / 4) % 1, [nx, ny] = A.nostril;
    els.push(<mesh key={'n' + i} geometry={PLANE} material={tm(noteTex(i % 2 ? '#2f6fb0' : '#8a4fb0'), 'note' + (i % 2), true)}
      position={bp(nx + 60 + ph * 120 + 20 * Math.sin(ph * 7 + i), ny - 30 - ph * 300, 0.06)} rotation={[0, 0, 0.3 * Math.sin(ph * 6 + i)]} scale={0.16 * notes * Math.sin(Math.PI * Math.min(1, ph * 1.3))} />);
  }
  // CLOSED stamp on the lips
  if ((fx.closed ?? 0) > 0) { const k = fx.closed!, [mx, my] = A.mouth;
    els.push(<mesh key="cl" geometry={PLANE} material={tm(stampTex('CLOSED'), 'closed', true)} position={bp(mx - 150, my + 130, 0.07)} rotation={[0, 0, -0.12]} scale={[0.3 * (2.2 - 1.2 * pop(k)), 0.14 * (2.2 - 1.2 * pop(k)), 1]} />); }
  // ONLY WAY OUT: green arrow out of the nose + card
  if ((fx.way ?? 0) > 0) { const k = pop(fx.way!), [nx, ny] = A.nostril;
    els.push(<mesh key="wa" geometry={PLANE} material={tm(arrowTex(), 'arrow', true)} position={bp(nx + 70, ny + 20, 0.05)} rotation={[0, 0, -0.42]} scale={[0.36 * k, 0.17 * k, 1]} />);
    els.push(<mesh key="wc" geometry={PLANE} material={tm(plaque('way', [['ONLY', INK, 110], ['ONE WAY OUT', '#2f9a5a', 110]], '#fff6df', 768, 384), 'way')} position={bp(790, 220, 0.07)} scale={[0.5 * k, 0.25 * k, 1]} />); }
  // the clothes-peg pinch: slides in from the right and clamps the nose
  if ((fx.clip ?? 0) > 0) { const k = cl(fx.clip!), [tx, ty] = A.noseTip, slide = (1 - pop(k)) * 0.9, close = cl(k * 1.6 - 0.6);
    const p = bp(tx - 4, ty + 18, 0.09);
    els.push(<group key="clip" position={[p[0] + slide, p[1], p[2]]} rotation={[0, 0, 0.35]}>
      {[-1, 1].map((e) => <mesh key={e} geometry={BOX} material={cm('#e0a030')} position={[0.13, e * (0.035 + 0.05 * (1 - close)), 0]} rotation={[0, 0, -e * 0.12 * (1 - close)]} scale={[0.34, 0.05, 0.05]} />)}
      <mesh geometry={CYL} material={cm('#8a8fa0')} position={[0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.035, 0.07, 0.035]} />
    </group>); }
  // TRAPPED! stamp
  if ((fx.trapped ?? 0) > 0) { const k = fx.trapped!;
    els.push(<mesh key="tr" geometry={PLANE} material={tm(stampTex('TRAPPED!'), 'trapped', true)} position={bp(390, 730, 0.1)} rotation={[0, 0, 0.16]} scale={[0.5 * (2.2 - 1.2 * pop(k)), 0.234 * (2.2 - 1.2 * pop(k)), 1]} />); }
  // NO molecules streaming out of the nose (blue N + red O)
  if ((fx.mol ?? 0) > 0) for (let i = 0; i < 9; i++) {
    const ph = (t * 0.35 + i / 9) % 1, [nx, ny] = A.nostril, s = (fx.mol ?? 0) * Math.sin(Math.PI * Math.min(1, ph * 1.15));
    if (s <= 0.02) continue;
    const p = bp(nx + 30 + ph * 150 + 30 * Math.sin(i * 1.7 + ph * 5), ny - 10 - ph * 420 + 40 * Math.cos(i * 2.1), 0.08), r = t * 2 + i;
    els.push(<group key={'m' + i} position={p} rotation={[0, 0, r]} scale={s}>
      <mesh geometry={SPH} material={cm('#2f6fb0')} position={[-0.028, 0, 0]} scale={0.036} /><mesh geometry={SPH} material={cm('#d0303a')} position={[0.03, 0, 0]} scale={0.04} />
    </group>);
  }
  // 15x card
  if ((fx.x15 ?? 0) > 0) { const k = pop(fx.x15!);
    els.push(<mesh key="x15" geometry={PLANE} material={tm(plaque('x15', [['15x', '#c0392b', 210], ['MORE NITRIC OXIDE', INK, 84]], '#fff6df', 1024, 512), 'x15')} position={bp(560, 250, 0.11)} rotation={[0, 0, -0.04]} scale={[0.86 * k, 0.43 * k, 1]} />); }
  // sinus glow + breeze swirls
  if ((fx.sinus ?? 0) > 0) { const k = fx.sinus!, q = 0.5 + 0.5 * Math.sin(t * 6);
    for (const [sx, sy] of [A.sinusF, A.sinusM]) els.push(<mesh key={'sg' + sx} geometry={DISC} material={gm('#7fd6ff', (0.35 + 0.2 * q) * k)} position={bp(sx, sy, 0.03)} scale={[0.09 * pop(k), 0.06 * pop(k), 1]} />);
    for (let i = 0; i < 5; i++) { const ph = (t * 0.8 + i / 5) % 1, [sx, sy] = i % 2 ? A.sinusF : A.sinusM;
      els.push(<mesh key={'bz' + i} geometry={BOX} material={gm('#ffffff', k * Math.sin(Math.PI * ph))} position={bp(sx - 50 + ph * 110, sy - 26 + (i % 3) * 22, 0.05)} scale={[0.07, 0.009, 0.005]} />); }
  }
  return <>{els}</>;
};
void PXM;

// ---------------- props around the kid ----------------
export type KidFx = {t?: number; face?: V3; peg?: number; notes?: number; fizz?: number; nos?: [number, number, number]; heart?: number; huh?: number};
export const KidProps: React.FC<{fx: KidFx}> = ({fx}) => {
  const t = fx.t ?? 0, F = fx.face; if (!F) return null;
  const els: React.ReactNode[] = [];
  // the clothes-peg on his nose (his own pinch): snaps on from above
  if ((fx.peg ?? 0) > 0) { const k = cl(fx.peg!), drop = (1 - pop(k)) * 0.35;
    els.push(<group key="peg" position={[F[0] - 0.02, F[1] - 0.1 + drop, F[2] + 0.13]} rotation={[0, 0, -0.3]} scale={0.56}>
      {[-1, 1].map((e) => <mesh key={e} geometry={BOX} material={bm('#d0402a')} position={[0.11, e * 0.03, 0]} scale={[0.26, 0.045, 0.05]} />)}
      <mesh geometry={CYL} material={bm('#4a5060')} position={[0.12, 0, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[0.03, 0.07, 0.03]} />
    </group>); }
  // humming notes drifting up from the face
  const n = fx.notes ?? 0;
  if (n > 0.02) for (let i = 0; i < 5; i++) {
    const ph = (t * 0.5 + i / 5) % 1;
    els.push(<mesh key={'kn' + i} geometry={PLANE} material={tm(noteTex(['#2f6fb0', '#8a4fb0', '#e0a030'][i % 3]), 'knote' + (i % 3), true)}
      position={[F[0] + 0.12 + ph * 0.35 + 0.06 * Math.sin(ph * 6 + i), F[1] + 0.05 + ph * 0.65, F[2] + 0.1]} rotation={[0, 0, 0.3 * Math.sin(ph * 5 + i)]} scale={0.17 * n * Math.sin(Math.PI * Math.min(1, ph * 1.25))} />);
  }
  // the hum fizzles: two notes droop and fall, a big red "?" pops
  const z = fx.fizz ?? 0;
  if (z > 0) {
    [0, 1].forEach((i) => els.push(<mesh key={'fz' + i} geometry={PLANE} material={tm(noteTex('#8a8fa0'), 'fznote', true)} position={[F[0] + 0.2 + i * 0.16, F[1] + 0.25 - z * z * 0.6 - i * 0.05, F[2] + 0.12]} rotation={[0, 0, 0.6 + z * 2 + i]} scale={0.14 * (1 - z * 0.4)} />));
  }
  if ((fx.huh ?? 0) > 0) els.push(<mesh key="huh" geometry={PLANE} material={tm(card('qmark', 256, 320, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#d0202a'; g.strokeStyle = INK; g.lineWidth = 16; fit(g, '?', 230, 280); g.strokeText('?', w / 2, h / 2 + 10); g.fillText('?', w / 2, h / 2 + 10); }), 'qmark', true)}
    position={[F[0] + 0.05, F[1] + 0.48, F[2] + 0.1]} rotation={[0, 0, 0.12 * Math.sin(t * 5)]} scale={[0.32 * pop(fx.huh!), 0.4 * pop(fx.huh!), 1]} />);
  // NO AIRFLOW / NO VIBRATION / NO HUM list beside the kid
  (['NO AIRFLOW', 'NO VIBRATION', 'NO HUM'] as const).forEach((s, i) => { const k = fx.nos?.[i] ?? 0; if (k <= 0) return;
    els.push(<mesh key={'no' + i} geometry={PLANE} material={tm(noTex(s), 'no' + i)} position={[F[0] - 0.66, F[1] + 0.3 - i * 0.22, F[2] + 0.05]} rotation={[0, 0, (i - 1) * 0.03]} scale={[0.74 * pop(k), 0.18 * pop(k), 1]} />); });
  // heart over the nose
  if ((fx.heart ?? 0) > 0) { const k = pop(fx.heart!), b = 1 + 0.08 * Math.sin(t * 9);
    els.push(<mesh key="ht" geometry={PLANE} material={tm(heartTex(), 'heart', true)} position={[F[0] + 0.02, F[1] + 0.52, F[2] + 0.12]} scale={0.34 * k * b} />); }
  return <>{els}</>;
};
