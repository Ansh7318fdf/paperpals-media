// "Raw or boiled egg" set pieces in the kit's language (flat toon solids with vertex colours, painted canvas cards; the ink pass
// outlines everything): the KITCHEN (tiled back wall, counter + cupboards, fridge, window, island) and the story props driven by
// stage().fx: the two eggs (spin, wobble, stand up on the end), speed arcs, the big tapping finger, the raw egg's x-ray (swirling
// yolk + swirl arrows) and the cards (?, NO CRACKING!, STOPPED, SPINNING AGAIN!, RAW / BOILED, 2002, ? over the hero).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {drawWood} from '../../engine/look/draw';
import {ROOM, LAMP, ISLAND, EGG_R, type V3} from './egg_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 18), SPH = new THREE.SphereGeometry(1, 22, 16);
const CONE = new THREE.ConeGeometry(1, 1, 14), DISC = new THREE.CircleGeometry(1, 40);
/** egg shell: a lathe around +Y, blunt end down, pointed end up (unit long radius 1, short radius b/a) */
const EGG_GEO = (() => {
  // a sphere squashed into an egg (blunt end down): each vertex's radius shrinks toward the top
  const k = EGG_R.b / EGG_R.a, g = new THREE.SphereGeometry(1, 32, 24), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const y = P.getY(i), s = k * (1 - 0.13 * y); P.setXYZ(i, P.getX(i) * s, y, P.getZ(i) * s); }
  g.computeVertexNormals(); g.computeBoundingSphere(); return g;
})();
const ARC = new THREE.TorusGeometry(1, 0.06, 6, 24, 1.5);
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
const GLOW = new Map<string, THREE.MeshBasicMaterial>();
const gm = (c: string, o: number) => { const q = Math.round(cl(o) * 10), k = c + q; let m = GLOW.get(k); if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), transparent: true, opacity: q / 10, depthWrite: false, fog: false}); GLOW.set(k, m); } return m; };
/** see-through toon shell (opacity quantised) */
const SHELL = new Map<number, THREE.Material>();
const shellM = (o: number) => { const q = Math.round(cl(o) * 10); let m = SHELL.get(q); if (!m) { m = q >= 10 ? lookToon({color: '#efe2cc'}) : lookToon({color: '#efe2cc', transparent: true, opacity: q / 10, depthWrite: false, side: THREE.DoubleSide}); SHELL.set(q, m); } return m; };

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
/** back wall: white subway tiles up to 1.55 m, warm mint paint above; 6 m x 2.9 m at 128 px / m */
const wallTex = () => card('kwall', 768, 372, (g, w, h) => {
  const ppm = w / 6, tileTop = h - 1.55 * ppm;
  g.fillStyle = '#bfe0cf'; g.fillRect(0, 0, w, tileTop);
  g.fillStyle = '#f4f1ea'; g.fillRect(0, tileTop, w, h - tileTop);
  g.strokeStyle = 'rgba(120,130,140,.45)'; g.lineWidth = 1.5;
  const th = 0.075 * ppm, tw = 0.15 * ppm;
  for (let r = 0, y = tileTop; y < h; r++, y += th) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (r % 2) * tw / 2; x < w; x += tw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + th); g.stroke(); } }
  g.fillStyle = '#e6a64a'; g.fillRect(0, tileTop - 4, w, 6);   // trim strip
});
const qTex = (col: string) => card('q' + col, 256, 320, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; fit(g, '?', 230, 280); g.strokeText('?', w / 2, h / 2 + 10); g.fillText('?', w / 2, h / 2 + 10); });
const plaque = (key: string, lines: [string, string, number][], bg = '#fff6df', W = 768, H = 300) => card('pl:' + key, W, H, (g, w, h) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(7, 7, w - 14, h - 14, 34); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  const n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, w - 80, size); g.fillText(t, w / 2, h * (i + 0.5) / n + 4); });
});
const stampTex = (t: string, col = '#d0202a') => card('stamp:' + t, 800, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 22;
  g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 30); g.stroke(); fit(g, t, w - 110, 160); g.fillText(t, w / 2, h / 2 + 8);
});

// ---------------- the KITCHEN ----------------
export const Kitchen: React.FC<{f: number}> = ({f}) => {
  const out = useMemo(() => {
    const b = new Build(), {x0, x1, z1, h} = ROOM, cx = (x0 + x1) / 2;
    b.box('floor', '#c9b089', [cx, -0.02, z1 / 2], [x1 - x0, 0.04, z1]);
    b.box('col', '#e9dcc2', [x0 - 0.15, h / 2, z1 / 2], [0.3, h, z1]); b.box('col', '#e9dcc2', [x1 + 0.15, h / 2, z1 / 2], [0.3, h, z1]);
    b.box('col', '#f6f0e4', [cx, h + 0.06, z1 / 2], [x1 - x0 + 0.6, 0.12, z1]);
    // back counter with cupboard doors + worktop, from x 100 to 104.6 (the fridge stands at the right)
    b.box('col', '#2f6f8a', [102.3, 0.43, 0.3], [4.6, 0.86, 0.6]);
    b.box('col', '#ede6d8', [102.3, 0.89, 0.31], [4.66, 0.06, 0.64]);
    for (let i = 0; i < 7; i++) { const x = 100.33 + i * 0.66;
      b.box('col', '#3a82a0', [x, 0.42, 0.605], [0.6, 0.72, 0.012]); b.box('col', '#d9b45a', [x + 0.2, 0.62, 0.62], [0.04, 0.12, 0.02]); }
    // upper cupboards
    for (let i = 0; i < 6; i++) { const x = 100.45 + i * 0.7; if (i === 2 || i === 3) continue;
      b.box('col', '#2f6f8a', [x, 2.12, 0.18], [0.66, 0.7, 0.36]); b.box('col', '#3a82a0', [x, 2.12, 0.365], [0.58, 0.62, 0.012]); b.box('col', '#d9b45a', [x + 0.2, 1.9, 0.38], [0.04, 0.1, 0.02]); }
    // window between the upper cupboards
    b.box('col', '#f4ead6', [102.2, 1.85, 0.03], [1.2, 1.0, 0.06]); b.box('sky', '#9cc8f0', [102.2, 1.85, 0.065], [1.04, 0.84, 0.01]);
    b.box('col', '#f4ead6', [102.2, 1.85, 0.075], [0.05, 0.84, 0.012]);
    // stuff on the worktop: kettle, jar, a bowl of eggs, a pan on the hob
    b.add('col', CYL, '#d0402a', [100.7, 1.04, 0.3], [0.11, 0.24, 0.11]); b.add('col', SPH, '#d0402a', [100.7, 1.17, 0.3], [0.05, 0.04, 0.05]);
    b.add('col', CYL, '#e0a030', [101.2, 1.0, 0.25], [0.07, 0.16, 0.07]);
    b.add('col', CYL, '#f2e3c0', [103.3, 0.97, 0.3], [0.17, 0.1, 0.17]);
    for (let i = 0; i < 4; i++) b.add('col', SPH, '#f6ead6', [103.22 + (i % 2) * 0.13, 1.04 + (i > 1 ? 0.05 : 0), 0.26 + (i % 3) * 0.05], [0.055, 0.042, 0.042]);
    b.add('col', CYL, '#3a3550', [104.0, 0.95, 0.3], [0.17, 0.05, 0.17]); b.box('col', '#3a3550', [104.27, 0.95, 0.3], [0.22, 0.03, 0.04]);
    // fridge at the right
    b.box('col', '#eef2f4', [105.35, 1.0, 0.36], [0.9, 2.0, 0.72]); b.box('col', '#c9d2d8', [105.35, 1.35, 0.725], [0.84, 0.012, 0.012]);
    b.box('col', '#8a96a0', [105.0, 1.65, 0.74], [0.04, 0.4, 0.04]); b.box('col', '#8a96a0', [105.0, 0.95, 0.74], [0.04, 0.4, 0.04]);
    b.box('col', '#e0a030', [105.55, 1.62, 0.727], [0.12, 0.12, 0.006]); b.box('col', '#2f9a5a', [105.62, 1.45, 0.727], [0.1, 0.14, 0.006]);
    // plant on the left floor
    b.add('col', CYL, '#b8643a', [100.45, 0.2, 1.4], [0.18, 0.4, 0.18]); b.add('col', SPH, '#3f8a4a', [100.45, 0.62, 1.4], [0.3, 0.34, 0.3]);
    // the island: wood front panels + a pale stone top with an overhang
    const {c, hw, hd, top} = ISLAND;
    b.box('isl', '#b0743e', [c[0], (top - 0.04) / 2, c[1]], [hw * 2, top - 0.04, hd * 2]);
    for (let i = 0; i < 3; i++) b.box('col', '#c58550', [c[0] - hw + (i + 0.5) * hw * 2 / 3, (top - 0.04) / 2, c[1] + hd + 0.006], [hw * 2 / 3 - 0.08, top - 0.16, 0.012]);
    b.box('top', '#7a5a44', [c[0], top - 0.02, c[1]], [hw * 2 + 0.1, 0.04, hd * 2 + 0.1]);
    const mats: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), sky: new THREE.MeshBasicMaterial({vertexColors: true}),
      floor: lookToon({map: drawWood('#c9b089', {planks: 8, seed: 5}), vertexColors: true}), isl: lookToon({map: drawWood('#b0743e', {planks: 5, vertical: true, seed: 9}), vertexColors: true}), top: lookToon({map: drawWood('#7a5a44', {planks: 7, seed: 13}), vertexColors: true})};
    const meshes: THREE.Object3D[] = b.meshes(mats);
    { const m = new THREE.Mesh(PLANE, lookToon({map: wallTex()})); m.position.set(cx, h / 2, 0.0); m.scale.set(x1 - x0, h, 1); m.receiveShadow = true; meshes.push(m); }
    return meshes;
  }, []);
  const t = f / 30, sw = 0.03 * Math.sin(t * 1.1);
  return (<group>
    {out.map((o, i) => <primitive key={i} object={o} />)}
    <group position={LAMP} rotation={[0, 0, sw]}>
      <mesh geometry={CYL} material={cm('#3a3550')} position={[0, -0.3, 0]} scale={[0.012, 0.6, 0.012]} />
      <mesh geometry={CONE} material={cm('#2f9a8a')} position={[0, -0.7, 0]} scale={[0.3, 0.24, 0.3]} />
      <mesh geometry={SPH} material={bm('#fff2c8')} position={[0, -0.81, 0]} scale={0.08} />
    </group>
  </group>);
};

// ---------------- the EGGS + story props ----------------
export type EggState = {ang: number; tilt?: number; wob?: number; lines?: number; xray?: number; yolk?: number; swirl?: number};
export type EggFx = {t: number; a: EggState; b: EggState; pa: V3; pb: V3; qA?: number; qB?: number; crack?: number; finger?: {x: number; z: number; down: number; y0: number};
  stopped?: number; again?: number; tagRaw?: number; tagBoiled?: number; y2002?: number; face?: V3; huh?: number};

const Egg: React.FC<{p: V3; s: EggState; t: number; id: string}> = ({p, s, t, id}) => {
  const tilt = s.tilt ?? 0, lift = (EGG_R.a - EGG_R.b) * Math.sin(tilt * Math.PI / 2), wob = s.wob ?? 0, xr = s.xray ?? 0;
  const els: React.ReactNode[] = [];
  // contact shadow on the island top
  els.push(<mesh key="sh" geometry={DISC} material={gm('#3a2a20', 0.35)} position={[p[0], ISLAND.top + 0.004, p[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[EGG_R.a * (1 - 0.55 * tilt) * 1.05, EGG_R.b * 1.1, 1]} />);
  const wx = wob * 0.12 * Math.sin(t * 9.0), wz = wob * 0.1 * Math.cos(t * 7.3);
  els.push(<group key="egg" position={[p[0], p[1] + lift, p[2]]} rotation={[wx, s.ang, wz]}>
    <group rotation={[0, 0, (1 - tilt) * Math.PI / 2]}>
      <mesh geometry={EGG_GEO} material={shellM(1 - 0.55 * xr)} scale={EGG_R.a} castShadow={xr < 0.1} frustumCulled={false} />
      {xr > 0.02 && <mesh geometry={EGG_GEO} material={gm('#e8f6ff', 0.45 * xr)} scale={EGG_R.a * 0.9} frustumCulled={false} />}
    </group>
    {/* the yolk + liquid swirl orbit on their own around the vertical (the liquid keeps moving while the shell is stopped) */}
    {xr > 0.02 && <group rotation={[0, (s.yolk ?? 0) - s.ang, 0]}>
      <mesh geometry={SPH} material={cm('#f0a020')} position={[0.028, -0.005, 0]} scale={0.044 * pop(xr)} />
      {[0, 1].map((i) => <mesh key={i} geometry={ARC} material={gm('#2f8fe0', 0.9 * xr)} position={[0, -0.015 + i * 0.03, 0]} rotation={[Math.PI / 2, 0, i * 3.1]} scale={0.05 - i * 0.008} />)}
    </group>}
  </group>);
  // speed arcs circling the spinning egg (flat on the island, a little above it)
  const L = s.lines ?? 0;
  if (L > 0.03) for (let i = 0; i < 3; i++) els.push(<mesh key={'sl' + i} geometry={ARC} material={gm('#ffffff', 0.85 * L)} position={[p[0], p[1] + lift - 0.02 + i * 0.03, p[2]]} rotation={[Math.PI / 2, 0, -s.ang * 0.5 + i * 2.1]} scale={(EGG_R.a + 0.04 + i * 0.012) * (1 - 0.4 * tilt)} />);
  // swirl arrows (orange) around the raw egg: the liquid drags the shell
  const sw = s.swirl ?? 0;
  if (sw > 0.03) for (let i = 0; i < 2; i++) { const a0 = t * 4 + i * Math.PI, r = EGG_R.a + 0.07;
    els.push(<group key={'sw' + i} position={[p[0], p[1] + 0.02, p[2]]} rotation={[0, -a0, 0]}>
      <mesh geometry={ARC} material={cm('#ff5a00')} rotation={[Math.PI / 2, 0, 0]} scale={[r * pop(sw), r * pop(sw), r * 1.4]} />
      <mesh geometry={CONE} material={cm('#ff5a00')} position={[r * Math.cos(1.5) * pop(sw), 0, r * Math.sin(1.5) * pop(sw)]} rotation={[0, -1.5, -Math.PI / 2]} scale={[0.022 * sw, 0.05 * sw, 0.022 * sw]} />
    </group>); }
  return <group key={id}>{els}</group>;
};

export const EggFX: React.FC<{fx: EggFx}> = ({fx}) => {
  const t = fx.t, A = fx.pa, B = fx.pb, els: React.ReactNode[] = [];
  els.push(<Egg key="A" id="A" p={A} s={fx.a} t={t} />, <Egg key="B" id="B" p={B} s={fx.b} t={t + 1.7} />);
  const over = (P: V3, dy: number): V3 => [P[0], P[1] + dy, P[2] + 0.02];
  // question marks over both eggs
  ([[fx.qA, A, '#d0202a'], [fx.qB, B, '#2f6fb0']] as [number | undefined, V3, string][]).forEach(([k, P, col], i) => { if (!k || k <= 0) return;
    els.push(<mesh key={'q' + i} geometry={PLANE} material={tm(qTex(col), 'q' + col, true)} position={over(P, 0.2 + 0.015 * Math.sin(t * 5 + i))} rotation={[0, 0, 0.1 * Math.sin(t * 4 + i * 2)]} scale={[0.15 * pop(k), 0.19 * pop(k), 1]} />); });
  // NO CRACKING! stamp across the front of the island
  if ((fx.crack ?? 0) > 0) { const k = fx.crack!, s = 2.2 - 1.2 * pop(k);
    els.push(<mesh key="crk" geometry={PLANE} material={tm(stampTex('NO CRACKING!'), 'crack', true)} position={[(A[0] + B[0]) / 2, A[1] + 0.2, A[2] + 0.12]} rotation={[0, 0, -0.08]} scale={[0.62 * s, 0.232 * s, 1]} />); }
  // the big finger tapping down from above
  if (fx.finger && fx.finger.down > 0.001) { const F = fx.finger, y = F.y0 + 0.012 + (1 - F.down) * 0.42;
    els.push(<group key="fing" position={[F.x, y, F.z]} rotation={[0.18, 0, 0.06]}>
      <mesh geometry={SPH} material={cm('#e2a97f')} position={[0, 0.03, 0]} scale={[0.04, 0.045, 0.04]} />
      <mesh geometry={CYL} material={cm('#e2a97f')} position={[0, 0.3, 0]} scale={[0.04, 0.54, 0.04]} />
      <mesh geometry={BOX} material={cm('#f7e0e4')} position={[0, 0.07, 0.034]} rotation={[-0.15, 0, 0]} scale={[0.05, 0.06, 0.012]} />
      <mesh geometry={BOX} material={cm('#c98d64')} position={[0, 0.22, 0.038]} scale={[0.05, 0.008, 0.006]} />
      <mesh geometry={BOX} material={cm('#e2a97f')} position={[0.05, 0.62, -0.02]} scale={[0.22, 0.2, 0.09]} />
      <mesh geometry={BOX} material={cm('#2f6fb0')} position={[0.05, 0.8, -0.02]} scale={[0.25, 0.18, 0.12]} />
    </group>); }
  // tags
  const tag = (key: string, k: number | undefined, P: V3, dy: number, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0) => {
    if (!k || k <= 0) return; const s = pop(k);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), key)} position={over(P, dy)} rotation={[0, 0, rot]} scale={[w * s, h * s, 1]} />);
  };
  tag('stopped', fx.stopped, A, 0.21, [['STOPPED', '#1f3b8a', 150]], '#fff6df', 0.34, 0.12, 0.05);
  tag('again', fx.again, B, 0.24, [['SPINNING', '#c0392b', 120], ['AGAIN!', '#c0392b', 140]], '#fff6df', 0.36, 0.2, -0.06);
  tag('boiled', fx.tagBoiled, A, 0.2, [['BOILED', '#ffffff', 150]], '#2f6fb0', 0.32, 0.11, -0.04);
  tag('raw', fx.tagRaw, B, 0.2, [['RAW', '#ffffff', 170]], '#d0402a', 0.24, 0.11, 0.05);
  tag('y2002', fx.y2002, [A[0] - 0.02, A[1], A[2]], 0.3, [['PHYSICISTS', INK, 100], ['EXPLAINED IT', INK, 100], ['IN 2002', '#c0392b', 130]], '#fff6df', 0.34, 0.24, 0.04);
  // a red ? over the hero (Why?)
  if ((fx.huh ?? 0) > 0 && fx.face) { const F = fx.face;
    els.push(<mesh key="huh" geometry={PLANE} material={tm(qTex('#d0202a'), 'q#d0202a', true)} position={[F[0] + 0.22, F[1] + 0.32, F[2] + 0.1]} rotation={[0, 0, 0.12 * Math.sin(t * 5)]} scale={[0.26 * pop(fx.huh!), 0.33 * pop(fx.huh!), 1]} />); }
  return <>{els}</>;
};
