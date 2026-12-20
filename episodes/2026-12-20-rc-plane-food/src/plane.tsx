// "Why airplane food tastes bland" set pieces in the kit's language (flat toon solids with vertex colours, painted canvas cards;
// the ink pass outlines everything): the AIRLINER CABIN (rows of navy seats facing the camera, oval windows with sky + wing,
// overhead bins, ceiling light strip, carpet) and the story props driven by stage().fx: the meal tray (plate, roll, salt shaker,
// cake slice), BLAND stamp, chef plaque, DRY / THIN AIR tags, dry-nose puffs, SALT / SWEET / UMAMI meters, engine sound rings,
// 85 dB badge, the tomato juice and beer glasses with "=", and TRY ONE!.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {ROOM, COLS, ROWS, TRAY, WIN, LAMP, type V3} from './plane_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 20), SPH = new THREE.SphereGeometry(1, 22, 16);
const CONE = new THREE.ConeGeometry(1, 1, 16), DISC = new THREE.CircleGeometry(1, 40), RING = new THREE.TorusGeometry(1, 0.035, 6, 48);
const WEDGE = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, -0.45); s.lineTo(1, 0.45); s.lineTo(0, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: 1, bevelEnabled: false}); g.rotateX(-Math.PI / 2); g.translate(-0.5, 0, 0); g.computeVertexNormals(); return g; })();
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

// ---------------- textures ----------------
/** a cabin window: rounded frame, sky with clouds; `wing` adds the wing + engine seen from a seat over the wing */
const winTex = (wing: boolean, seed: number) => card('win' + (wing ? 'W' : '') + seed, 256, 336, (g, w, h) => {
  g.fillStyle = '#e8e3d8'; g.fillRect(0, 0, w, h);
  const r = 70, x = 34, y = 34, ww = w - 68, hh = h - 68;
  g.save(); g.beginPath(); g.roundRect(x, y, ww, hh, r); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, '#5aa8ec'); gr.addColorStop(0.7, '#a9d6f7'); gr.addColorStop(1, '#e6f4ff'); g.fillStyle = gr; g.fillRect(x, y, ww, hh);
  g.fillStyle = '#ffffff'; let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 6; i++) { const cx = x + rnd() * ww, cy = y + hh * (0.55 + rnd() * 0.4), R = 18 + rnd() * 22; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + (k - 1.5) * R * 0.8, cy - (k % 2) * R * 0.4, R, 0, 7); g.fill(); } }
  if (wing) {
    // wing coming in from the lower left, engine hanging under it
    g.fillStyle = '#d9dee6'; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.moveTo(x - 10, y + hh * 0.62); g.lineTo(x + ww + 10, y + hh * 0.5); g.lineTo(x + ww + 10, y + hh * 0.6); g.lineTo(x - 10, y + hh * 0.8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#9aa6b4'; g.beginPath(); g.moveTo(x - 10, y + hh * 0.75); g.lineTo(x + ww + 10, y + hh * 0.585); g.lineTo(x + ww + 10, y + hh * 0.6); g.lineTo(x - 10, y + hh * 0.8); g.fill();
    g.fillStyle = '#eef1f5'; g.beginPath(); g.roundRect(x + ww * 0.28, y + hh * 0.72, ww * 0.5, hh * 0.17, 30); g.fill(); g.stroke();
    g.fillStyle = '#3a4250'; g.beginPath(); g.ellipse(x + ww * 0.3, y + hh * 0.805, 12, 26, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#c0392b'; g.fillRect(x + ww * 0.45, y + hh * 0.76, ww * 0.22, 6);
  }
  g.restore();
  g.strokeStyle = '#b9b2a4'; g.lineWidth = 16; g.beginPath(); g.roundRect(x, y, ww, hh, r); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(x - 8, y - 8, ww + 16, hh + 16, r + 8); g.stroke();
  g.fillStyle = '#d8d1c3'; g.beginPath(); g.roundRect(x, y, ww, 26, [r, r, 0, 0]); g.fill();   // the shade, pulled up
});
const plaque = (key: string, lines: [string, string, number][], bg = '#fff6df', W = 768, H = 300, icon?: (g: CanvasRenderingContext2D, w: number, h: number) => void) => card('pl:' + key, W, H, (g, w, h) => {
  g.fillStyle = bg; g.beginPath(); g.roundRect(7, 7, w - 14, h - 14, 34); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  const left = icon ? h * 0.9 : 0; if (icon) { g.save(); icon(g, h * 0.95, h); g.restore(); }
  const n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, w - 80 - left, size); g.fillText(t, (w + left) / 2, h * (i + 0.5) / n + 4); });
});
const stampTex = (t: string, col = '#d0202a') => card('stamp:' + t, 800, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 22;
  g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 30); g.stroke(); fit(g, t, w - 110, 170); g.fillText(t, w / 2, h / 2 + 8);
});
const chefIcon = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10;
  const cx = w * 0.55, cy = h * 0.42;
  g.beginPath(); g.arc(cx - 48, cy, 40, 0, 7); g.arc(cx, cy - 26, 48, 0, 7); g.arc(cx + 48, cy, 40, 0, 7); g.fill();
  g.beginPath(); g.arc(cx - 48, cy, 40, Math.PI * 0.6, Math.PI * 1.7); g.stroke(); g.beginPath(); g.arc(cx, cy - 26, 48, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); g.beginPath(); g.arc(cx + 48, cy, 40, Math.PI * 1.3, Math.PI * 0.4); g.stroke();
  g.beginPath(); g.rect(cx - 55, cy + 14, 110, 70); g.fill(); g.stroke();
  // green tick: not guilty
  g.strokeStyle = '#1f9a4a'; g.lineWidth = 22; g.beginPath(); g.moveTo(cx - 40, cy + 50); g.lineTo(cx - 8, cy + 80); g.lineTo(cx + 55, cy + 4); g.stroke();
};
const dropIcon = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const cx = w * 0.55, cy = h * 0.55; g.fillStyle = '#4aa3e8'; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.moveTo(cx, cy - 95); g.bezierCurveTo(cx + 70, cy - 10, cx + 60, cy + 70, cx, cy + 70); g.bezierCurveTo(cx - 60, cy + 70, cx - 70, cy - 10, cx, cy - 95); g.fill(); g.stroke();
  g.strokeStyle = '#d0202a'; g.lineWidth = 20; g.beginPath(); g.moveTo(cx - 75, cy - 75); g.lineTo(cx + 75, cy + 75); g.stroke();
};
const labelTex = (t: string, col: string) => card('lab:' + t + col, 512, 160, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; fit(g, t, w - 40, 120); g.strokeText(t, w / 2, h / 2 + 6); g.fillText(t, w / 2, h / 2 + 6);
});

const eqTex = () => card('eqsign', 256, 200, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffd43a'; g.strokeStyle = INK; g.lineWidth = 12;
  for (const y of [h * 0.3, h * 0.62]) { g.beginPath(); g.roundRect(28, y - 22, w - 56, 44, 14); g.fill(); g.stroke(); } });

// ---------------- the CABIN ----------------
export const Cabin: React.FC<{f: number}> = () => {
  const out = useMemo(() => {
    const b = new Build(), {x0, x1, z0, z1, h} = ROOM, cx = (x0 + x1) / 2, zc = (z0 + z1) / 2, L = z1 - z0;
    b.box('col', '#34446f', [cx, -0.02, zc], [x1 - x0, 0.04, L]);                    // carpet
    b.box('col', '#56679c', [201.94, 0.002, zc], [0.5, 0.004, L]);                    // aisle runner
    b.box('col', '#e2ddd2', [cx, h + 0.05, zc], [x1 - x0, 0.1, L]);                   // ceiling
    b.box('lite', '#fff7de', [201.94, h - 0.005, zc], [0.18, 0.01, L]);               // light strip
    // side walls: lower wall + window band (the window planes sit just inside) + bins
    for (const [x, s] of [[x0, 1], [x1, -1]] as [number, number][]) {
      b.box('col', '#d8d1c4', [x - 0.06 * s, h / 2, zc], [0.12, h, L]);
      b.box('col', '#cfc8ba', [x + 0.04 * s, 0.12, zc], [0.08, 0.24, L]);            // floor trim / air vent strip
      // overhead bins: box with a lighter door + a handle per row
      b.box('col', '#ddd7cb', [x + 0.25 * s, 1.73, zc], [0.5, 0.46, L]);
      b.box('col', '#e6e1d6', [x + 0.505 * s, 1.73, zc], [0.012, 0.4, L]);
      for (let z = z0 + 0.4; z < z1; z += 0.8) b.box('col', '#9aa3ae', [x + 0.515 * s, 1.58, z], [0.012, 0.04, 0.22]);
      b.box('col', '#6f7a88', [x + 0.49 * s, 1.5, zc], [0.03, 0.03, L]);              // bin lip
      // passenger service units: reading lights + seatbelt sign under the bins
      for (const z of ROWS) { b.add('lite', CYL, '#fff2c4', [x + 0.3 * s, 1.495, z + 0.1], [0.025, 0.01, 0.025]); b.add('col', CYL, '#8a94a2', [x + 0.38 * s, 1.495, z + 0.1], [0.03, 0.012, 0.03]); }
    }
    // seats: navy cushions + backs + white headrest covers, armrests, rows facing +z
    for (const z of ROWS) for (const [i, xc] of COLS.entries()) {
      b.box('col', '#2c3f7c', [xc, 0.36, z - 0.12], [0.44, 0.11, 0.34]);              // cushion (mostly behind the sitter)
      b.box('col', '#33478a', [xc, 0.74, z - 0.31], [0.44, 0.78, 0.12], [0.08, 0, 0]); // back, a little reclined
      b.box('col', '#eef2f6', [xc, 1.08, z - 0.25], [0.36, 0.13, 0.015], [0.08, 0, 0]); // headrest cover
      b.box('col', '#5c6470', [xc, 0.15, z - 0.12], [0.05, 0.3, 0.05]);              // leg
      const blockEnd = i === 2 || i === 4, blockStart = i === 0 || i === 3;
      if (!blockStart) b.box('col', '#26366c', [xc - 0.24, 0.55, z - 0.1], [0.05, 0.05, 0.36]);
      if (blockEnd) b.box('col', '#26366c', [xc + 0.24, 0.55, z - 0.1], [0.05, 0.05, 0.36]);
      if (blockStart) b.box('col', '#26366c', [xc - 0.24, 0.55, z - 0.1], [0.05, 0.05, 0.36]);
    }
    // the hero's tray table: arm from the armrest + table top
    const {c, hw, hd, top} = TRAY;
    b.box('col', '#cfd3d9', [c[0], top - 0.0125, c[1]], [hw * 2, 0.025, hd * 2]);
    b.box('col', '#9aa1aa', [c[0] - hw - 0.01, top - 0.06, c[1] - 0.12], [0.03, 0.03, 0.38]);
    b.box('col', '#9aa1aa', [c[0] + hw + 0.01, top - 0.06, c[1] - 0.12], [0.03, 0.03, 0.38]);
    // the meal tray: tray, plate, chicken, peas, roll, cup (salt + cake are story props)
    b.box('col', '#c9c0ae', [c[0], top + 0.008, c[1]], [0.44, 0.016, 0.24]);
    b.add('col', CYL, '#ffffff', [c[0] - 0.04, top + 0.022, c[1] + 0.01], [0.1, 0.012, 0.1]);
    b.add('col', SPH, '#b88a58', [c[0] - 0.06, top + 0.045, c[1] + 0.0], [0.055, 0.025, 0.04]);
    for (let i = 0; i < 6; i++) b.add('col', SPH, '#6c9a3a', [c[0] + 0.0 + (i % 3) * 0.018, top + 0.035, c[1] + 0.03 + Math.floor(i / 3) * 0.018], [0.01, 0.01, 0.01]);
    b.add('col', SPH, '#d8a25a', [c[0] + 0.14, top + 0.04, c[1] - 0.06], [0.04, 0.03, 0.035]);
    b.add('col', CYL, '#f4f4f4', [c[0] + 0.15, top + 0.045, c[1] + 0.06], [0.03, 0.06, 0.03]);
    const mats: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), lite: new THREE.MeshBasicMaterial({vertexColors: true})};
    const meshes: THREE.Object3D[] = b.meshes(mats);
    // windows on both walls, one per row (the hero's window shows the wing + engine)
    [...ROWS, ROWS[0] - 0.4].forEach((z, i) => {
      const L1 = new THREE.Mesh(PLANE, lookToon({map: winTex(i === 0, i + 1)})); L1.position.set(x0 + 0.002, WIN[1], i === 0 ? WIN[2] : z - 0.05); L1.rotation.y = Math.PI / 2; L1.scale.set(0.3, 0.4, 1); meshes.push(L1);
      const R1 = new THREE.Mesh(PLANE, lookToon({map: winTex(false, i + 7)})); R1.position.set(x1 - 0.002, WIN[1], i === 5 ? ROWS[0] + 0.42 : z - 0.05); R1.rotation.y = -Math.PI / 2; R1.scale.set(0.3, 0.4, 1); meshes.push(R1);
    });
    return meshes;
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>);
};

// ---------------- story props ----------------
export type Meter = {k: number; level: number; label: string; col: string; badge?: string; arrow?: 1 | -1};
export type PlaneFx = {t: number; face: V3; salt?: number; cake?: number; cakeGrey?: number;
  bland?: number; chef?: number; dry?: number; thin?: number; puff?: number; dryNose?: number;
  mSalt?: Meter; mSweet?: Meter; mSweet2?: Meter; mUmami?: Meter; waves?: number; db?: number; shake?: number;
  glasses?: number; eq?: number; tryOne?: number};

const MeterView: React.FC<{p: V3; m: Meter; ry?: number}> = ({p, m, ry = 0}) => {
  const s = pop(m.k), H = 0.36, W = 0.09, lv = cl(m.level);
  return (<group position={p} rotation={[0, ry, 0]} scale={s}>
    <mesh geometry={BOX} material={cm('#fff6df')} position={[0, H / 2, -0.012]} scale={[W + 0.03, H + 0.03, 0.02]} />
    <mesh geometry={BOX} material={cm('#3a3550')} position={[0, H / 2, 0]} scale={[W, H, 0.012]} />
    <mesh geometry={BOX} material={cm(m.col)} position={[0, H * lv / 2, 0.008]} scale={[W - 0.016, Math.max(0.002, H * lv - 0.012), 0.012]} />
    <mesh geometry={PLANE} material={tm(labelTex(m.label, '#ffd43a'), 'lab' + m.label, true)} position={[0, -0.05, 0.03]} scale={[0.22, 0.07, 1]} />
    {m.badge && <mesh geometry={PLANE} material={tm(plaque('b' + m.badge, [[m.badge, '#ffffff', 170]], '#d0202a', 512, 260), 'bd' + m.badge)} position={[0.1, H + 0.04, 0.03]} rotation={[0, 0, -0.12]} scale={[0.15, 0.076, 1]} />}
    {m.arrow && <group position={[0.1, H * 0.55, 0.02]} rotation={[0, 0, m.arrow > 0 ? 0 : Math.PI]}>
      <mesh geometry={CONE} material={cm(m.arrow > 0 ? '#22a04a' : '#d0202a')} position={[0, 0.06, 0]} scale={[0.04, 0.06, 0.02]} />
      <mesh geometry={BOX} material={cm(m.arrow > 0 ? '#22a04a' : '#d0202a')} position={[0, 0.0, 0]} scale={[0.026, 0.07, 0.02]} />
    </group>}
  </group>);
};

export const PlaneFX: React.FC<{fx: PlaneFx}> = ({fx}) => {
  const t = fx.t, F = fx.face, els: React.ReactNode[] = [], {c, top} = TRAY;
  // salt shaker (front right of the tray) and the cake slice (left)
  els.push(<group key="salt" position={[c[0] + 0.07, top + 0.016, c[1] + 0.08]}>
    <mesh geometry={CYL} material={cm('#ffffff')} position={[0, 0.03, 0]} scale={[0.017, 0.06, 0.017]} />
    <mesh geometry={SPH} material={cm('#aab3bd')} position={[0, 0.062, 0]} scale={[0.017, 0.012, 0.017]} />
  </group>);
  const g = fx.cakeGrey ?? 0;
  els.push(<group key="cake" position={[c[0] - 0.16, top + 0.016, c[1] - 0.02]} rotation={[0, 0.9, 0]}>
    <mesh geometry={WEDGE} material={fadeM('#f3d4a0', g)} position={[0, 0.0, 0]} scale={[0.1, 0.035, 0.1]} />
    <mesh geometry={WEDGE} material={fadeM('#f08aa8', g)} position={[0, 0.035, 0]} scale={[0.1, 0.014, 0.1]} />
    <mesh geometry={SPH} material={fadeM('#d0202a', g)} position={[0.02, 0.058, 0]} scale={0.014} />
  </group>);
  const over = (P: V3, dx: number, dy: number, dz = 0.02): V3 => [P[0] + dx, P[1] + dy, P[2] + dz];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, ry = 0, icon?: any) => {
    if (!k || k <= 0) return; const s = pop(k);
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w), icon), key)} position={P} rotation={[0, ry, rot]} scale={[w * s, h * s, 1]} />);
  };
  const T0: V3 = [c[0], top, c[1]];
  // BLAND stamp across the tray
  if ((fx.bland ?? 0) > 0) { const k = fx.bland!, s = 2.0 - 1.0 * pop(k);
    els.push(<mesh key="bland" geometry={PLANE} material={tm(stampTex('BLAND'), 'bland', true)} position={over(T0, 0, 0.14, 0.12)} rotation={[0, 0, -0.1]} scale={[0.42 * s, 0.158 * s, 1]} />); }
  tag('chef', fx.chef, over(T0, 0.04, 0.2, 0.2), [["NOT THE", INK, 110], ["CHEF'S FAULT", '#0f6a2e', 110]], '#fff6df', 0.5, 0.18, 0.04, 0, chefIcon);
  // window tags (seen from the window camera: turned toward +x)
  tag('dry', fx.dry, [WIN[0] + 0.2, WIN[1] + 0.34, WIN[2] - 0.02], [['SUPER DRY', '#1f5fa8', 130]], '#fff6df', 0.4, 0.13, 0.05, 0.75, dropIcon);
  tag('thin', fx.thin, [WIN[0] + 0.24, WIN[1] + 0.2, WIN[2] + 0.04], [['THIN AIR', '#c0392b', 140]], '#fff6df', 0.32, 0.1, -0.05, 0.75);
  // dry-nose puffs
  if ((fx.puff ?? 0) > 0) for (let i = 0; i < 5; i++) { const u = ((t * 1.1 + i / 5) % 1), k = fx.puff!;
    els.push(<mesh key={'pf' + i} geometry={SPH} material={gm('#d9c39a', 0.85 * (1 - u) * k)} position={[F[0] + 0.03 + 0.12 * u * Math.cos(i * 2.4), F[1] - 0.03 + 0.1 * u, F[2] + 0.12 + 0.1 * u]} scale={0.012 + 0.025 * u} />); }
  tag('nose', fx.dryNose, over(F, 0.2, 0.17, 0.12), [['DRY NOSE', '#b5651d', 130]], '#fff6df', 0.26, 0.085, -0.06);
  // meters
  if (fx.mSalt && fx.mSalt.k > 0) els.push(<MeterView key="ms" p={[c[0] + 0.25, top + 0.06, c[1] + 0.1]} m={fx.mSalt} />);
  if (fx.mSweet && fx.mSweet.k > 0) els.push(<MeterView key="mw" p={[c[0] - 0.25, top + 0.1, c[1] + 0.12]} m={fx.mSweet} />);
  if (fx.mSweet2 && fx.mSweet2.k > 0) els.push(<MeterView key="mw2" p={[F[0] + 0.26, F[1] - 0.24, F[2] + 0.42]} m={fx.mSweet2} />);
  if (fx.mUmami && fx.mUmami.k > 0) els.push(<MeterView key="mu" p={[F[0] + 0.56, F[1] - 0.24, F[2] + 0.42]} m={fx.mUmami} />);
  // engine roar: rings spreading from the hero's window + 85 dB badge
  if ((fx.waves ?? 0) > 0) for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i / 3) % 1), k = fx.waves!;
    els.push(<mesh key={'wv' + i} geometry={RING} material={gm('#ff7a1a', 0.9 * (1 - u) * k)} position={[WIN[0] + 0.03 + 0.25 * u, WIN[1] - 0.08, WIN[2]]} rotation={[0, Math.PI / 2, 0]} scale={0.1 + 0.32 * u} />); }
  tag('db', fx.db, [WIN[0] + 0.2, WIN[1] + 0.33, WIN[2] - 0.02], [['85 dB', '#ffffff', 170]], '#d0202a', 0.26, 0.11, 0.07, 0.75);
  // tomato juice + beer on the tray, "=" between
  if ((fx.glasses ?? 0) > 0) { const s = pop(fx.glasses!);
    els.push(<group key="gl" position={[c[0] - 0.02, top + 0.016, c[1] + 0.02]} scale={s}>
      <group position={[-0.1, 0, 0]}>
        <mesh geometry={CYL} material={cm('#d23a2a')} position={[0, 0.06, 0]} scale={[0.035, 0.12, 0.035]} />
        <mesh geometry={CYL} material={gm('#e8f6ff', 0.4)} position={[0, 0.07, 0]} scale={[0.04, 0.14, 0.04]} />
        <mesh geometry={BOX} material={cm('#5fae3a')} position={[0.012, 0.15, 0]} rotation={[0, 0, -0.2]} scale={[0.012, 0.1, 0.012]} />
      </group>
      <group position={[0.1, 0, 0]}>
        <mesh geometry={CYL} material={cm('#e8a52a')} position={[0, 0.055, 0]} scale={[0.037, 0.11, 0.037]} />
        <mesh geometry={CYL} material={cm('#fffaf0')} position={[0, 0.125, 0]} scale={[0.039, 0.035, 0.039]} />
        <mesh geometry={CYL} material={gm('#e8f6ff', 0.4)} position={[0, 0.07, 0]} scale={[0.042, 0.14, 0.042]} />
      </group>
    </group>); }
  if ((fx.eq ?? 0) > 0) { const s = pop(fx.eq!);
    els.push(<mesh key="eq" geometry={PLANE} material={tm(eqTex(), 'eq', true)} position={over(T0, -0.02, 0.1, 0.1)} scale={[0.09 * s, 0.07 * s, 1]} />);
    els.push(<mesh key="lt" geometry={PLANE} material={tm(labelTex('TOMATO', '#ff5a4a'), 'lt', true)} position={over(T0, -0.15, 0.27, 0.06)} rotation={[0, 0, 0.06]} scale={[0.24 * s, 0.075 * s, 1]} />);
    els.push(<mesh key="lb" geometry={PLANE} material={tm(labelTex('BEER', '#ffc23a'), 'lb', true)} position={over(T0, 0.11, 0.27, 0.06)} rotation={[0, 0, -0.06]} scale={[0.18 * s, 0.056 * s, 1]} />); }
  tag('try', fx.tryOne, over(F, 0.3, 0.12, 0.3), [['TRY ONE!', '#d23a2a', 150]], '#fff6df', 0.3, 0.1, -0.06);
  return <>{els}</>;
};
