// PARIS 1925 set pieces for "The man who sold the Eiffel Tower", in the kit's language (flat toon solids with vertex colours,
// painted canvas cards, the ink pass outlines everything): the Eiffel Tower (procedural lattice), the Champ-de-Mars ground
// that closes the street vista, the Hotel de Crillon suite, and the story props driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {drawWallpaper, drawWood} from '../../engine/look/draw';
import {TOWER, TOWER_H, SUITE, TABLE, TABLE_W, TABLE_D, TABLE_H, DEALER_X, DEALER_Z, EASEL, WINDOW_X, SIDE_TABLE, CAFE_TABLE, type V3} from './paris_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), SPH = new THREE.SphereGeometry(1, 14, 10);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement, rep = false) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };

// ---------------- merged vertex-colour builder ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _up = new THREE.Vector3(0, 1, 0);
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  addM(k: string, geo: THREE.BufferGeometry, col: string, m: THREE.Matrix4, uvs?: [number, number]) {
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(m); const n = c.attributes.position.count, A = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (uvs) { const P = c.attributes.position, N = c.attributes.normal, uv = c.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < n; i++) { const nx = Math.abs(N.getX(i)), ny = Math.abs(N.getY(i)), x = P.getX(i), y = P.getY(i), z = P.getZ(i);
        if (ny > 0.7) uv.setXY(i, x / uvs[0], z / uvs[1]); else if (nx > 0.7) uv.setXY(i, z / uvs[0], y / uvs[1]); else uv.setXY(i, x / uvs[0], y / uvs[1]); } }
    if (c.attributes.uv1) c.deleteAttribute('uv1');
    (this.B[k] ??= []).push(c);
  }
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0], uvs?: [number, number]) {
    _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s)); this.addM(k, geo, col, _m, uvs);
  }
  box(k: string, col: string, p: V3, s: V3, r?: V3, uvs?: [number, number]) { this.add(k, BOX, col, p, s, r, uvs); }
  /** a square beam from a to b */
  beam(k: string, col: string, a: THREE.Vector3, b: THREE.Vector3, t: number) {
    const d = b.clone().sub(a), L = d.length(); if (L < 1e-5) return;
    _m.compose(a.clone().lerp(b, 0.5), _q.setFromUnitVectors(_up, d.normalize()), new THREE.Vector3(t, L, t)); this.addM(k, BOX, col, _m);
  }
  meshes(mats: Record<string, THREE.Material>, shadow = true) {
    return Object.entries(this.B).map(([k, list]) => { const m = new THREE.Mesh(mergeGeometries(list)!, mats[k]); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m; });
  }
}

// ---------------- the Eiffel Tower (unit height 1; base half-width 0.19, legs merge at the 2nd floor) ----------------
const hw = (y: number) => 0.19 * Math.exp(-2.9 * y) + 0.004;
function towerGeo(b: Build, k: string, col: string, lat: string, H: number, o: V3) {
  const P = (sx: number, sz: number, y: number, inset = 0) => new THREE.Vector3(o[0] + sx * (hw(y) - inset) * H, o[1] + y * H, o[2] + sz * (hw(y) - inset) * H);
  const C: [number, number][] = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const N = 26, ys = Array.from({length: N + 1}, (_, i) => Math.pow(i / N, 1.15) * 0.955);
  for (const [sx, sz] of C) for (let i = 0; i < N; i++) {   // the four corner legs (thick, slimming as they rise)
    const y0 = ys[i], y1 = ys[i + 1], th = (y0 < 0.35 ? 0.034 - 0.05 * y0 : 0.012 - 0.008 * y0) * H;
    b.beam(k, col, P(sx, sz, y0, y0 < 0.35 ? 0.03 * (1 - y0 / 0.35) : 0), P(sx, sz, y1, y1 < 0.35 ? 0.03 * (1 - y1 / 0.35) : 0), Math.max(0.002 * H, th));
    if (y0 < 0.33) b.beam(k, col, P(sx, sz, y0, 0.045 * (1 - y0 / 0.35)), P(sx, sz, y1, 0.045 * (1 - y1 / 0.35)), Math.max(0.0016 * H, th * 0.7));   // inner chord of the leg
  }
  for (let f = 0; f < 4; f++) {   // lattice X-braces on all four faces
    const [ax, az] = C[f], [bx, bz] = C[(f + 1) % 4];
    for (let i = 2; i < N; i++) { const y0 = ys[i], y1 = ys[i + 1], t = Math.max(0.001 * H, 0.0035 * H * (1 - y0));
      b.beam(k, lat, P(ax, az, y0), P(bx, bz, y1), t); b.beam(k, lat, P(bx, bz, y0), P(ax, az, y1), t);
      if (i % 2 === 0) b.beam(k, lat, P(ax, az, y0), P(bx, bz, y0), t * 1.2); }
    // the big base arch between two legs
    const A = 14; for (let j = 0; j < A; j++) { const u0 = j / A, u1 = (j + 1) / A, yA = (u: number) => 0.012 + 0.075 * Math.sin(Math.PI * u);
      const pa = P(ax, az, yA(u0)).lerp(P(bx, bz, yA(u0)), u0), pb = P(ax, az, yA(u1)).lerp(P(bx, bz, yA(u1)), u1);
      pa.y = o[1] + yA(u0) * H; pb.y = o[1] + yA(u1) * H; b.beam(k, col, pa, pb, 0.012 * H); }
  }
  for (const [y, t] of [[0.175, 0.028], [0.355, 0.018], [0.93, 0.008]] as [number, number][]) {   // platforms + their galleries
    const w = hw(y) * 2 * H + 0.04 * H * (y < 0.5 ? 1 : 0.3);
    b.box(k, col, [o[0], o[1] + y * H, o[2]], [w, t * H, w]); b.box(k, lat, [o[0], o[1] + (y + t * 0.9) * H, o[2]], [w * 0.98, t * 0.6 * H, w * 0.98]);
  }
  b.add(k, CYL, col, [o[0], o[1] + 0.965 * H, o[2]], [0.016 * H, 0.03 * H, 0.016 * H]);   // lantern + antenna
  b.add(k, SPH, col, [o[0], o[1] + 0.985 * H, o[2]], [0.012 * H, 0.012 * H, 0.012 * H]);
  b.beam(k, col, new THREE.Vector3(o[0], o[1] + 0.99 * H, o[2]), new THREE.Vector3(o[0], o[1] + 1.04 * H, o[2]), 0.004 * H);
}

const towerMats = () => ({tower: lookToon({vertexColors: true}), towerL: lookToon({vertexColors: true})});

/** the real tower at the end of the street vista + the park and boulevard that lead to it (no fog: it must read through the haze) */
export const EiffelVista: React.FC<{rust?: number}> = ({rust = 0}) => {
  const out = useMemo(() => {
    const b = new Build(), m = towerMats();
    towerGeo(b, 'tower', '#8a6a52', '#9a7a60', TOWER_H, TOWER);
    const g = new Build();
    g.box('grass', '#86b86a', [-125, -0.06, 13], [130, 0.1, 160]);                       // Champ de Mars lawns
    g.box('road', '#9c9488', [-115, -0.04, 13], [80, 0.1, 9.8]);                          // gravel avenue on the street axis
    for (let x = -78; x > -146; x -= 7) for (const z of [6.4, 19.6]) { g.add('road', CYL, '#6a4a32', [x, 1.2, z], [0.2, 2.4, 0.2]);   // rows of clipped trees
      g.add('tree', SPH, ['#4f8a3e', '#5f9a44'][Math.abs(x) % 2], [x, 3.4, z], [1.8, 1.6, 1.8]); }
    const mats = {...m, grass: lookToon({vertexColors: true}), road: lookToon({vertexColors: true}), tree: lookToon({vertexColors: true})};
    const tm = b.meshes(mats, false); tm.forEach((x) => { (x.material as THREE.Material).fog = false; });
    return {tower: tm, ground: g.meshes(mats, false), mat: mats.tower};
  }, []);
  out.mat.color.copy(new THREE.Color('#ffffff').lerp(new THREE.Color('#d0773a'), 0.7 * rust));
  return <group>{out.tower.map((o, i) => <primitive key={'t' + i} object={o} />)}{out.ground.map((o, i) => <primitive key={'g' + i} object={o} />)}</group>;
};

// ---------------- the Hotel de Crillon suite ----------------
function windowView() {   // painted view through the suite window: Paris roofs + the tower against a soft sky
  return card('window-view', 512, 768, (g, w, h) => {
    const sk = g.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#7fb2e8'); sk.addColorStop(0.7, '#d6e6f2'); sk.addColorStop(1, '#f2e6d2'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y, s] of [[120, 140, 1], [380, 90, 0.8], [300, 230, 0.6]]) for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 26 * s, y - Math.sin(k / 4 * Math.PI) * 14 * s, 34 * s, 20 * s, 0, 0, 7); g.fill(); }
    // the tower: tapered silhouette with lattice hatching
    const cx = 300, base = 600, top = 120, hwp = (y: number) => 6 + 90 * Math.pow((y - top) / (base - top), 2.2);
    g.fillStyle = '#7a5a46'; g.beginPath(); g.moveTo(cx - hwp(base), base); for (let y = base; y >= top; y -= 8) g.lineTo(cx - hwp(y), y); for (let y = top; y <= base; y += 8) g.lineTo(cx + hwp(y), y); g.closePath(); g.fill();
    g.fillStyle = '#d6e6f2'; g.beginPath(); g.ellipse(cx, base, hwp(base) * 0.62, 60, 0, Math.PI, 0); g.fill();   // the base arch
    g.strokeStyle = 'rgba(214,230,242,.55)'; g.lineWidth = 2; for (let y = top + 20; y < base - 40; y += 18) { g.beginPath(); g.moveTo(cx - hwp(y), y); g.lineTo(cx + hwp(y + 18), y + 18); g.moveTo(cx + hwp(y), y); g.lineTo(cx - hwp(y + 18), y + 18); g.stroke(); }
    g.fillStyle = '#7a5a46'; for (const y of [330, 450]) g.fillRect(cx - hwp(y) - 8, y, 2 * hwp(y) + 16, 10); g.fillRect(cx - 2, top - 40, 4, 40);
    // roofs
    for (const [y0, col] of [[560, '#8a9ab8'], [620, '#6a7a98']] as [number, string][]) { g.fillStyle = col; let x = 0; let s = 3; while (x < w) { const ww = 60 + ((s = (s * 16807) % 2147483647) % 60); const hh = 20 + (s % 50); g.fillRect(x, y0 - hh, ww, h); g.fillRect(x + 10, y0 - hh - 16, 8, 16); x += ww; } }
  });
}
const plaqueTex = (title: string, sub: string, bg = '#f4ead6', fg = '#7a1620') => card('plaque:' + title + sub, 768, 256, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 12; g.strokeStyle = '#c9a24a'; g.strokeRect(10, 10, w - 20, h - 20); g.lineWidth = 5; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = fg; fit(g, title, w - 70, 80); g.fillText(title, w / 2, sub ? 96 : h / 2 + 4); if (sub) { g.fillStyle = INK; fit(g, sub, w - 90, 52); g.fillText(sub, w / 2, 186); } });

export const Suite: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), {x0, x1, z1, h} = SUITE, cx = (x0 + x1) / 2, [tx, , tz] = TABLE;
    const paper = drawWallpaper((x1 - x0) / 3.6 * 1.333); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(1, 1);
    // floor: oak parquet + a deep red carpet under the table
    b.box('parq', '#c99a62', [cx, -0.02, z1 / 2], [x1 - x0, 0.04, z1], undefined, [1, 1]);
    b.box('col', '#8a1f2a', [tx, 0.006, tz + 0.2], [TABLE_W + 2.0, 0.012, TABLE_D + 2.6]); b.box('col', '#c9a24a', [tx, 0.012, tz + 0.2], [TABLE_W + 1.7, 0.006, TABLE_D + 2.3]); b.box('col', '#8a1f2a', [tx, 0.016, tz + 0.2], [TABLE_W + 1.5, 0.006, TABLE_D + 2.1]);
    // walls: wallpaper over panelled wainscot (back wall uses the painted paper, side walls vertex colour)
    b.box('col', '#e8c890', [x0 - 0.15, h / 2, z1 / 2], [0.3, h, z1]); b.box('col', '#7a4a2a', [x0 + 0.01, 0.5, z1 / 2], [0.05, 1.0, z1]);
    b.box('col', '#e8c890', [x1 + 0.15, h / 2, z1 / 2], [0.3, h, z1]); b.box('col', '#7a4a2a', [x1 - 0.01, 0.5, z1 / 2], [0.05, 1.0, z1]);
    b.box('col', '#f4ead6', [cx, h - 0.12, 0.08], [x1 - x0, 0.24, 0.16]); b.box('col', '#c9a24a', [cx, h - 0.27, 0.12], [x1 - x0, 0.06, 0.08]);   // crown moulding
    b.box('col', '#f4ead6', [cx, h + 0.05, z1 / 2], [x1 - x0 + 0.6, 0.1, z1]);   // ceiling
    // tall windows with the tower view (frames stand proud of the wall: no coplanar faces)
    for (const [wx, ww] of [[WINDOW_X, 1.7], [102.3, 1.3]] as [number, number][]) {
      b.box('col', '#f4ead6', [wx, 2.15, 0.05], [ww + 0.36, 2.9, 0.1]); b.box('col', '#f4ead6', [wx, 2.15 + 1.4, 0.11], [ww + 0.36, 0.1, 0.02]); b.box('col', '#f8f2e4', [wx, 2.15, 0.13], [0.06, 2.6, 0.04]); b.box('col', '#f8f2e4', [wx, 2.6, 0.13], [ww, 0.05, 0.04]);
      for (const e of [-1, 1]) { b.box('col', '#a8202c', [wx + e * (ww / 2 + 0.3), 2.0, 0.2], [0.38, 3.3, 0.08]); b.box('col', '#c9a24a', [wx + e * (ww / 2 + 0.3), 1.35, 0.25], [0.42, 0.06, 0.06]); }
      b.box('col', '#c9a24a', [wx, 3.68, 0.22], [ww + 1.2, 0.1, 0.1]); }
    // gilt frame painting between the windows + a marble fireplace
    b.box('col', '#c9a24a', [105.4, 2.45, 0.06], [1.9, 1.25, 0.08]); b.box('col', '#3f6a6a', [105.4, 2.45, 0.11], [1.6, 0.98, 0.02]);
    b.box('col', '#f0ece4', [105.4, 0.55, 0.16], [1.6, 1.1, 0.3]); b.box('col', '#2a1d18', [105.4, 0.38, 0.3], [0.9, 0.62, 0.04]); b.box('col', '#f0ece4', [105.4, 1.14, 0.2], [1.85, 0.08, 0.4]);
    // the long meeting table + six chairs behind it
    b.box('col', '#5a3420', [tx, TABLE_H - 0.03, tz], [TABLE_W, 0.06, TABLE_D]); b.box('col', '#2f5a3a', [tx, TABLE_H + 0.004, tz], [TABLE_W - 0.25, 0.01, TABLE_D - 0.22]);
    b.box('col', '#4a2a1a', [tx, TABLE_H / 2 - 0.05, tz + TABLE_D / 2 - 0.06], [TABLE_W - 0.1, TABLE_H - 0.12, 0.05]);   // modesty panel (hides the seated legs)
    for (const e of [-1, 1]) b.box('col', '#4a2a1a', [tx + e * (TABLE_W / 2 - 0.08), TABLE_H / 2 - 0.05, tz], [0.1, TABLE_H - 0.1, TABLE_D - 0.1]);
    for (const x of DEALER_X) { b.box('col', '#8a1f2a', [x, 0.47, DEALER_Z - 0.05], [0.5, 0.07, 0.46]); b.box('col', '#5a3420', [x, 0.95, DEALER_Z - 0.3], [0.52, 0.95, 0.07]); b.box('col', '#c9a24a', [x, 1.44, DEALER_Z - 0.3], [0.56, 0.06, 0.09]); }
    for (let i = 0; i < 6; i++) b.box('col', '#f4efe2', [DEALER_X[i], TABLE_H + 0.012, tz - 0.12], [0.3, 0.01, 0.22], [0, (i % 2 - 0.5) * 0.2, 0]);   // a paper in front of each dealer
    // chandelier
    b.add('col', CYL, '#c9a24a', [tx, 3.6, tz], [0.02, 0.6, 0.02]); b.add('col', SPH, '#e9c66a', [tx, 3.25, tz], [0.3, 0.14, 0.3]);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; b.add('glow', SPH, '#fff2c8', [tx + Math.cos(a) * 0.42, 3.22, tz + Math.sin(a) * 0.42], [0.07, 0.09, 0.07]); }
    // easel for the "7,300 tons" board
    { const [ex, , ez] = EASEL; for (const e of [-1, 1]) b.box('col', '#7a4a2a', [ex + e * 0.32, 0.95, ez], [0.05, 1.9, 0.05], [0, 0, e * -0.08]); b.box('col', '#7a4a2a', [ex, 0.95, ez - 0.25], [0.05, 1.9, 0.05], [0.18, 0, 0]); b.box('col', '#7a4a2a', [ex, 0.78, ez + 0.06], [0.82, 0.05, 0.1]); }
    // small round table by the window
    { const [sx, , sz] = SIDE_TABLE; b.add('col', CYL, '#5a3420', [sx, 0.74, sz], [0.36, 0.04, 0.36]); b.add('col', CYL, '#4a2a1a', [sx, 0.37, sz], [0.04, 0.72, 0.04]); b.add('col', CYL, '#4a2a1a', [sx, 0.02, sz], [0.22, 0.04, 0.22]); }
    const mats: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), parq: lookToon({map: drawWood('#c99a62', {planks: 6, seed: 7}), vertexColors: true}),
      glow: new THREE.MeshBasicMaterial({vertexColors: true})};
    (mats.parq as THREE.MeshToonMaterial).map!.wrapS = (mats.parq as THREE.MeshToonMaterial).map!.wrapT = THREE.RepeatWrapping;
    const meshes: THREE.Object3D[] = b.meshes(mats);
    const q = (t: THREE.Texture, p: V3, s: [number, number]) => { const m = new THREE.Mesh(PLANE, lookToon({map: t})); m.position.set(...p); m.scale.set(s[0], s[1], 1); m.receiveShadow = true; meshes.push(m); };
    { const m = new THREE.Mesh(PLANE, lookToon({map: paper})); m.position.set(cx, h / 2, 0.0); m.scale.set(x1 - x0, h, 1); m.receiveShadow = true; meshes.push(m); }   // back wall paper
    q(windowView(), [WINDOW_X, 2.15, 0.105], [1.7, 2.6]); q(windowView(), [102.3, 2.15, 0.105], [1.3, 2.6]);
    q(plaqueTex('HÔTEL DE CRILLON', 'SALON 1925'), [105.4, 3.33, 0.17], [1.5, 0.5]);
    return meshes;
  }, []);
  return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

// ---------------- story props (stage().fx) ----------------
export type ParisFx = {
  rust?: number;                 // the real tower turns rusty orange ("rusty, ugly")
  letters?: number;              // fake ministry letters fanned on the cafe table 0..1 (count grows)
  tons?: number;                 // the "7,300 TONS OF IRON" board pops onto the easel
  model?: number;                // a little tower model on the meeting table
  secret?: number;               // "CONFIDENTIEL" stamp on the board
  bribe?: number;                // envelope on the side table
  cash?: number; cashX?: number; // banknote stacks on the side table, sliding toward Lustig (m)
  suitcase?: {p: V3; open?: number};   // suitcase full of cash (p = its centre)
  paperSold?: number;            // final card: a second "SOLD" sign on the tower model? (unused)
};
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const letterTex = () => card('letter', 512, 660, (g, w, h) => {
  g.fillStyle = '#f6efdc'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.fillStyle = '#1f3b8a'; g.beginPath(); g.arc(w / 2, 78, 40, 0, 7); g.fill(); g.fillStyle = '#f6efdc'; fit(g, 'RF', 60, 40); g.fillText('RF', w / 2, 80);
  g.fillStyle = INK; fit(g, 'MINISTÈRE DES POSTES', w - 50, 40); g.fillText('MINISTÈRE DES POSTES', w / 2, 150); fit(g, 'ET TÉLÉGRAPHES', w - 50, 40); g.fillText('ET TÉLÉGRAPHES', w / 2, 196);
  g.fillRect(40, 226, w - 80, 5); g.fillStyle = 'rgba(36,23,38,.3)'; for (let y = 270; y < h - 120; y += 34) g.fillRect(46, y, w - 92 - (y % 3) * 40, 6);
  g.save(); g.translate(w * 0.68, h - 80); g.rotate(-0.2); g.strokeStyle = '#b2101a'; g.fillStyle = '#b2101a'; g.lineWidth = 7; g.strokeRect(-110, -34, 220, 68); fit(g, 'OFFICIEL', 190, 44); g.fillText('OFFICIEL', 0, 3); g.restore(); });
const boardTex = (secret: boolean) => card('board' + (secret ? 's' : ''), 640, 800, (g, w, h) => {
  g.fillStyle = '#f4ead6'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = INK; g.strokeRect(5, 5, w - 10, h - 10);
  g.strokeStyle = '#2a5f9a'; g.lineWidth = 6; const cx = w / 2, base = 470, top = 90, hwp = (y: number) => 5 + 110 * Math.pow((y - top) / (base - top), 2.2);   // blueprint sketch of the tower
  g.beginPath(); g.moveTo(cx - hwp(base), base); for (let y = base; y >= top; y -= 10) g.lineTo(cx - hwp(y), y); for (let y = top; y <= base; y += 10) g.lineTo(cx + hwp(y), y); g.stroke();
  for (let y = top + 30; y < base; y += 30) { g.beginPath(); g.moveTo(cx - hwp(y), y); g.lineTo(cx + hwp(y + 30), y + 30); g.moveTo(cx + hwp(y), y); g.lineTo(cx - hwp(y + 30), y + 30); g.stroke(); }
  g.fillStyle = '#b2391f'; fit(g, '7,300 TONS', w - 60, 110); g.fillText('7,300 TONS', w / 2, 580); g.fillStyle = INK; fit(g, 'OF IRON', w - 60, 70); g.fillText('OF IRON', w / 2, 680);
  if (secret) { g.save(); g.translate(w / 2, 300); g.rotate(-0.25); g.strokeStyle = '#b2101a'; g.fillStyle = '#b2101a'; g.lineWidth = 12; g.globalAlpha = 0.92; g.strokeRect(-250, -55, 500, 110); fit(g, 'CONFIDENTIEL', 460, 76); g.fillText('CONFIDENTIEL', 0, 6); g.restore(); }
});
const noteTex = () => card('franc-note', 256, 128, (g, w, h) => { g.fillStyle = '#c9d8b0'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = '#3f6a4a'; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = '#3f6a4a'; g.beginPath(); g.ellipse(w / 2, h / 2, 34, 40, 0, 0, 7); g.fill(); g.fillStyle = '#2a4a32'; fit(g, '1000', 70, 34); g.fillText('1000', 50, 34); g.fillText('1000', w - 50, h - 30); fit(g, 'F', 30, 40); g.fillStyle = '#c9d8b0'; g.fillText('F', w / 2, h / 2 + 2); });
const envTex = () => card('envelope', 384, 256, (g, w, h) => { g.fillStyle = '#e8d8b0'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = INK; g.strokeRect(3, 3, w - 6, h - 6);
  g.beginPath(); g.moveTo(4, 4); g.lineTo(w / 2, h * 0.55); g.lineTo(w - 4, 4); g.stroke(); g.fillStyle = '#b2101a'; g.beginPath(); g.arc(w / 2, h * 0.55, 22, 0, 7); g.fill(); });

/** a pile of banknote bricks (a stack = a box with the note printed on top) */
const Stack: React.FC<{p: V3; n: number; s?: number}> = ({p, n, s = 1}) => <group position={p} scale={s}>{Array.from({length: n}, (_, i) => <group key={i} position={[((i % 3) - 1) * 0.17, Math.floor(i / 3) * 0.055 + 0.028, ((i * 7) % 3 - 1) * 0.02]} rotation={[0, (i % 4 - 1.5) * 0.12, 0]}>
  <mesh geometry={BOX} material={cm('#b8c8a0')} scale={[0.16, 0.05, 0.08]} castShadow /><mesh geometry={PLANE} material={tm(noteTex(), 'note')} position={[0, 0.026, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.155, 0.075, 1]} />
  <mesh geometry={BOX} material={cm('#e8d8b0')} position={[0, 0, 0]} scale={[0.03, 0.052, 0.082]} /></group>)}</group>;

export const TowerModel: React.FC<{p: V3; s: number}> = ({p, s}) => {
  const out = useMemo(() => { const b = new Build(); towerGeo(b, 'tower', '#8a6a52', '#a8866a', 1, [0, 0, 0]); return b.meshes({tower: lookToon({vertexColors: true})}); }, []);
  return s <= 0.001 ? null : <group position={p} scale={s}>{out.map((o, i) => <primitive key={i} object={o} />)}</group>;
};

export const ParisProps: React.FC<{fx: ParisFx; f: number}> = ({fx}) => {
  const [cx, , cz] = CAFE_TABLE, [tx, , tz] = TABLE, [sx, , sz] = SIDE_TABLE;
  const nl = fx.letters ? Math.max(1, Math.round(6 * fx.letters)) : 0;
  return (<>
    {/* fake ministry letters fanned on the cafe table */}
    {Array.from({length: nl}, (_, i) => <mesh key={'l' + i} geometry={PLANE} material={tm(letterTex(), 'letter')} position={[cx - 0.2 + i * 0.08, 0.766 + i * 0.002, cz + 0.05 - i * 0.015]} rotation={[-Math.PI / 2, 0, 0.5 - i * 0.2]} scale={[0.21 * pop(fx.letters! * 6 - i), 0.27 * pop(fx.letters! * 6 - i), 1]} />)}
    {/* the easel board */}
    {(fx.tons ?? 0) > 0 && <mesh geometry={PLANE} material={tm(boardTex((fx.secret ?? 0) > 0.5), 'board' + ((fx.secret ?? 0) > 0.5))} position={[EASEL[0], 1.32, EASEL[2] + 0.12]} rotation={[-0.12, 0, 0]} scale={[0.8 * pop(fx.tons!), 1.0 * pop(fx.tons!), 1]} />}
    {/* the little tower model on the meeting table */}
    <TowerModel p={[tx - 1.75, TABLE_H, tz + 0.1]} s={1.05 * pop(fx.model ?? 0)} />
    {/* the bribe envelope + the payment on the side table */}
    {(fx.bribe ?? 0) > 0 && <mesh geometry={PLANE} material={tm(envTex(), 'env')} position={[sx - 0.08, 0.77, sz + 0.06]} rotation={[-Math.PI / 2, 0, 0.3]} scale={[0.26 * pop(fx.bribe!), 0.17 * pop(fx.bribe!), 1]} />}
    {(fx.cash ?? 0) > 0 && <Stack p={[sx + 0.1 - (fx.cashX ?? 0), 0.76, sz - 0.02]} n={Math.max(1, Math.round(9 * cl(fx.cash!)))} s={pop(fx.cash! * 1.5)} />}
    {/* the suitcase full of cash */}
    {fx.suitcase && <group position={fx.suitcase.p}>
      <mesh geometry={BOX} material={cm('#7a3b22')} scale={[0.5, 0.34, 0.16]} castShadow /><mesh geometry={BOX} material={cm('#c9a24a')} position={[0, 0.19, 0]} scale={[0.16, 0.04, 0.04]} />
      {[-0.17, 0.17].map((x) => <mesh key={x} geometry={BOX} material={cm('#4a2414')} position={[x, 0, 0]} scale={[0.04, 0.35, 0.165]} />)}
      {(fx.suitcase.open ?? 0) > 0 && <Stack p={[0, 0.17, 0]} n={6} s={0.9} />}
    </group>}
  </>);
};
