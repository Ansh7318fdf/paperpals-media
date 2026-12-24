// "How did Egyptians move giant statues? Wet sand." set pieces in the kit's language (flat toon solids, painted canvas cards;
// the ink pass outlines everything): a DESERT (warm sky dome, sand ground with ripples, dunes, far pyramids, palms), a sandstone
// TOMB CLIFF with the wall painting (statue on a sled, haulers, a man pouring water), a small physics LAB (table, sand tray, a
// mini sled, a big pull-force dial) and every story prop driven by stage().fx (statue + sled, ropes, sand pile, wet sand, jar +
// water, cards).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {LOOKS} from '../../engine/chars/charparts';
import {X0, PAINT, PAINT_W, PAINT_H, WALL_Z, EXPLORER, EXPERT, SLED_Z, ROW_Z, SLED_TOP, TABLE, SCI, METER, LAB_WALL_Z, type V3} from './sand_data';

// ---- cast: ancient Egyptian haulers (linen tunics, bare heads), the pourer, an explorer (khaki), an old Egyptologist, a physicist
const EGY = (main: string, skin: string, extra: object = {}) => ({outfit: 'kurta', main, second: main, accent: '#c8902a', pants: '#efe6d0', jacket: undefined, hat: undefined, mustache: false, glasses: false, skin, hair: '#1a120e', hairStyle: 'slick', shoe: '#7a4a2a', ...extra});
for (const [k, m, s] of [['gramin1', '#f1e8d2', '#9a6440'], ['gramin2', '#ece2c8', '#a86e46'], ['gramin3', '#f4ecd8', '#8e5a38'], ['gramin4', '#efe4cc', '#b07a50'],
  ['gramin5', '#f2e9d4', '#9c6844'], ['gramin6', '#ebe0c6', '#a2704a'], ['lalbihari', '#f4ebd6', '#94603e'], ['babu', '#eee4cc', '#aa744c']] as [string, string, string][])
  (LOOKS as any)[k] = {...(LOOKS as any)[k], ...EGY(m, s, k === 'gramin3' || k === 'gramin5' ? {scale: 1, hairStyle: 'part'} : {})};
LOOKS.chacha = {...LOOKS.chacha, ...EGY('#f6efdc', '#8a5634', {accent: '#2f6f9a', wide: 1.1})} as any;
LOOKS.goldman = {...LOOKS.goldman, hat: undefined, apron: false, outfit: 'vest', main: '#b89a64', second: '#efe4c8', accent: '#7a3b22', pants: '#6b5a3e', glasses: false};
LOOKS.magee = {...LOOKS.magee, hat: undefined, outfit: 'suit', main: '#6b5440', second: '#f4ead6', accent: '#2f6f73', pants: '#4a3a2c'};
LOOKS.youngwoman = {...LOOKS.youngwoman, outfit: 'dress', main: '#ece9e1', second: '#cfd9e6', accent: '#2f6f9a', dots: undefined, glasses: true} as any;

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const PLANE = new THREE.PlaneGeometry(1, 1), BOX = new THREE.BoxGeometry(1, 1, 1), SPH = new THREE.SphereGeometry(1, 20, 14), CYL = new THREE.CylinderGeometry(1, 1, 1, 18);
const DISC = new THREE.CircleGeometry(1, 40);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { x = cl(x); return x * x * (3 - 2 * x); };
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.lineCap = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, transparent = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide, transparent, alphaTest: transparent ? 0.05 : 0}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
/** flat transparent (no ink, no light): wet sand patch, water */
const fm = (c: string, o: number) => { const q = Math.round(cl(o) * 20), k = 'f' + c + q; let m = MAT.get(k);
  if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), transparent: true, opacity: q / 20, depthWrite: false, fog: false, side: THREE.DoubleSide}); MAT.set(k, m); } return m; };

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
const Prims: React.FC<{make: () => THREE.Object3D[]}> = ({make}) => { const out = useMemo(make, []); return <group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>; };
const plaque = (key: string, lines: [string, string, number][], bg: string, W = 768, H = 300) => card('pl:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.3, 24); g.fill();
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90, size); g.fillText(t, cw / 2, ch * (i + 0.5) / n + 6); });
});

// ---------------- textures ----------------
const skyTex = () => card('dsky', 16, 512, (g, w, h) => {
  const v = g.createLinearGradient(0, 0, 0, h);
  v.addColorStop(0, '#3f86c8'); v.addColorStop(0.34, '#79aedb'); v.addColorStop(0.47, '#e6d6b2'); v.addColorStop(0.5, '#f0dcb0'); v.addColorStop(1, '#e8cf9c');
  g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const sandTex = () => { const t = card('dsand', 512, 512, (g, w, h) => {
  g.fillStyle = '#e0c084'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const y = hash(i) * h, a = 6 + hash(i + 3) * 10; g.strokeStyle = hash(i + 7) > 0.5 ? 'rgba(176,128,70,0.22)' : 'rgba(255,240,205,0.35)'; g.lineWidth = 3 + hash(i + 2) * 4;
    g.beginPath(); for (let x = 0; x <= w; x += 8) { const yy = y + a * Math.sin(x / 40 + i); x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
  for (let i = 0; i < 500; i++) { g.fillStyle = hash(i + 50) > 0.5 ? 'rgba(150,104,56,0.25)' : 'rgba(255,246,220,0.5)'; g.fillRect(hash(i) * w, hash(i + 9) * h, 2, 2); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(36, 36); return t; };
const stoneTex = () => { const t = card('dstone', 256, 256, (g, w, h) => {
  g.fillStyle = '#d8b47e'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,80,40,0.4)'; g.lineWidth = 4;
  for (let r = 0; r < 4; r++) { const y = r * 64; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let c = 0; c < 3; c++) { const x = ((c + (r % 2) * 0.5) * 96) % w; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 64); g.stroke(); } }
  for (let i = 0; i < 300; i++) { g.fillStyle = hash(i) > 0.5 ? 'rgba(140,96,50,0.22)' : 'rgba(255,236,190,0.3)'; g.fillRect(hash(i + 1) * w, hash(i + 2) * h, 3, 3); }
}); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t; };
/** the tomb painting, our own flat drawing in the ancient style: a seated statue on a sled, haulers on two ropes, a man on the
 *  front of the sled pouring water, water carriers, hieroglyph columns */
const paintTex = () => card('dpaint', 1400, 860, (g, w, h) => {
  g.fillStyle = '#ead2a0'; g.fillRect(0, 0, w, h);
  const vg = g.createRadialGradient(w / 2, h / 2, 200, w / 2, h / 2, 820); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(110,70,30,0.35)'); g.fillStyle = vg; g.fillRect(0, 0, w, h);
  const band = (y: number) => { ['#2f6f9a', '#e8d6a8', '#b8322a', '#e8d6a8', '#2f8a6a'].forEach((c, i) => { g.fillStyle = c; g.fillRect(0, y + i * 9, w, 9); }); };
  band(14); band(h - 59);
  g.lineCap = 'round'; g.lineJoin = 'round'; const O = '#3a2414';
  // hieroglyph columns (simple invented signs)
  for (let c = 0; c < 9; c++) { const x = 90 + c * 52; g.strokeStyle = O; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 24, 80); g.lineTo(x - 24, 250); g.stroke();
    for (let r = 0; r < 4; r++) { const y = 100 + r * 40, k = Math.floor(hash(c * 7 + r) * 4); g.fillStyle = k === 0 ? '#2f6f9a' : k === 1 ? '#b8322a' : O; g.strokeStyle = O; g.lineWidth = 4;
      if (k === 0) { g.beginPath(); g.ellipse(x, y, 13, 8, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
      else if (k === 1) { g.beginPath(); g.moveTo(x - 12, y + 10); g.quadraticCurveTo(x, y - 18, x + 12, y + 10); g.stroke(); }
      else if (k === 2) { g.fillRect(x - 14, y - 3, 28, 6); }
      else { g.beginPath(); g.moveTo(x - 10, y + 12); g.lineTo(x, y - 12); g.lineTo(x + 10, y + 12); g.stroke(); } } }
  const GY = 700;   // ground line
  g.strokeStyle = O; g.lineWidth = 6; g.beginPath(); g.moveTo(40, GY + 8); g.lineTo(w - 40, GY + 8); g.stroke();
  // the sled + seated statue (profile, facing left)
  g.fillStyle = '#9a6a3a'; g.beginPath(); g.moveTo(760, GY - 18); g.lineTo(1270, GY - 18); g.lineTo(1270, GY + 2); g.lineTo(770, GY + 2); g.quadraticCurveTo(735, GY - 2, 742, GY - 30); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
  const S = '#d9b06a'; g.fillStyle = S;
  const poly = (pts: number[][]) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke(); };
  poly([[820, GY - 18], [1220, GY - 18], [1220, GY - 120], [820, GY - 120]]);                 // base
  poly([[1120, GY - 120], [1200, GY - 120], [1200, GY - 420], [1120, GY - 420]]);              // throne back
  poly([[900, GY - 120], [950, GY - 120], [950, GY - 260], [900, GY - 260]]);                  // shin
  poly([[900, GY - 300], [1130, GY - 300], [1130, GY - 250], [900, GY - 250]]);                // thigh
  poly([[1030, GY - 300], [1125, GY - 300], [1110, GY - 530], [1040, GY - 530]]);              // torso
  poly([[1040, GY - 470], [960, GY - 330], [990, GY - 315], [1070, GY - 440]]);               // arm on knee
  g.fillStyle = '#2f6f9a'; poly([[1040, GY - 540], [1120, GY - 540], [1135, GY - 600], [1105, GY - 650], [1050, GY - 650], [1020, GY - 600]]);   // headdress
  g.fillStyle = S; poly([[1035, GY - 600], [1080, GY - 600], [1080, GY - 545], [1045, GY - 545]]); // face
  g.fillStyle = O; g.beginPath(); g.arc(1050, GY - 585, 4, 0, 7); g.fill();
  // the man on the front of the sled, pouring water from a jar
  const man = (x: number, y: number, lean: number, armUp: boolean, kilt = '#f8f2e2') => {
    g.save(); g.translate(x, y); g.rotate(lean); g.fillStyle = '#a0522d'; g.strokeStyle = O; g.lineWidth = 5;
    g.beginPath(); g.moveTo(-6, -70); g.lineTo(-14, 0); g.moveTo(6, -70); g.lineTo(18, 0); g.lineWidth = 9; g.strokeStyle = '#a0522d'; g.stroke(); g.lineWidth = 5; g.strokeStyle = O;
    g.beginPath(); g.ellipse(0, -110, 15, 34, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = kilt; g.beginPath(); g.moveTo(-17, -86); g.lineTo(19, -86); g.lineTo(24, -52); g.lineTo(-20, -52); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#1a120e'; g.beginPath(); g.arc(0, -158, 17, 0, 7); g.fill(); g.fillStyle = '#a0522d'; g.beginPath(); g.arc(-6, -154, 13, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#a0522d'; g.lineWidth = 9; g.beginPath(); g.moveTo(-4, -128); g.lineTo(armUp ? -40 : -30, armUp ? -150 : -100); g.stroke(); g.restore(); };
  man(770, GY - 30, 0, true);
  g.fillStyle = '#8a5a34'; g.strokeStyle = O; g.lineWidth = 5; g.beginPath(); g.ellipse(722, GY - 190, 22, 16, -0.9, 0, 7); g.fill(); g.stroke();   // jar
  g.strokeStyle = '#2f7fc8'; g.lineWidth = 12; g.beginPath(); g.moveTo(706, GY - 178); g.quadraticCurveTo(684, GY - 120, 690, GY - 20); g.stroke();
  g.fillStyle = 'rgba(47,127,200,0.55)'; g.beginPath(); g.ellipse(680, GY + 2, 60, 12, 0, 0, 7); g.fill();
  // two ropes and the haulers leaning forward to the left
  g.strokeStyle = '#6b4a2a'; g.lineWidth = 7; g.beginPath(); g.moveTo(745, GY - 28); g.lineTo(60, GY - 120); g.stroke(); g.beginPath(); g.moveTo(745, GY - 28); g.lineTo(60, GY - 80); g.stroke();
  for (let i = 0; i < 7; i++) man(660 - i * 88, GY, -0.32, false, i % 2 ? '#f8f2e2' : '#efe2c2');
  // water carriers walking behind
  for (let i = 0; i < 2; i++) { man(1260 + i * 70, GY - 340 + i * 10, 0, true); g.fillStyle = '#8a5a34'; g.strokeStyle = O; g.lineWidth = 5; g.beginPath(); g.ellipse(1222 + i * 70, GY - 498 + i * 10, 18, 14, 0, 0, 7); g.fill(); g.stroke(); }
  g.strokeStyle = 'rgba(90,60,30,0.25)'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const x = hash(i) * w, y = hash(i + 4) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + hash(i + 8) * 40, y + 6); g.stroke(); }
});
const chalkTex = () => card('dchalk', 900, 520, (g, w, h) => {
  g.fillStyle = '#5a3a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f4a3e'; g.fillRect(24, 24, w - 48, h - 48);
  g.strokeStyle = '#e8eee6'; g.fillStyle = '#e8eee6'; g.lineWidth = 6; g.lineCap = 'round';
  g.strokeRect(120, 300, 200, 70); g.beginPath(); g.moveTo(120, 335); g.lineTo(40, 335); g.stroke(); g.beginPath(); g.moveTo(70, 320); g.lineTo(40, 335); g.lineTo(70, 350); g.stroke();
  g.beginPath(); for (let x = 340; x < 860; x += 10) g.lineTo(x, 380 - 120 * Math.exp(-Math.pow((x - 600) / 90, 2))); g.stroke();
  g.beginPath(); g.moveTo(340, 400); g.lineTo(860, 400); g.moveTo(340, 400); g.lineTo(340, 180); g.stroke();
  g.font = `900 64px ${FONT}`; g.textAlign = 'left'; g.fillText('F = ?', 120, 140); g.font = `900 40px ${FONT}`; g.fillText('% water', 640, 450);
});
const dialTex = () => card('ddial', 600, 600, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 40;
  g.fillStyle = '#3d4a66'; g.beginPath(); g.arc(cx, h / 2, 290, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke();
  g.fillStyle = '#f3e9d2'; g.beginPath(); g.arc(cx, h / 2, 250, 0, 7); g.fill(); g.lineWidth = 10; g.stroke();
  // scale: 0 at left (-200 deg) to 100 at right (+20 deg), red zone high, green half
  const A = (v: number) => Math.PI * (1.1 + 0.8 * v / 100);
  g.lineWidth = 34; g.strokeStyle = '#2f9a5a'; g.beginPath(); g.arc(cx, cy, 190, A(35), A(62)); g.stroke();
  g.strokeStyle = '#d0202a'; g.beginPath(); g.arc(cx, cy, 190, A(82), A(100)); g.stroke();
  g.strokeStyle = INK; g.lineWidth = 8; for (let v = 0; v <= 100; v += 10) { const a = A(v), r0 = v % 50 ? 205 : 170; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * 228, cy + Math.sin(a) * 228); g.stroke(); }
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; fit(g, 'PULL FORCE', 360, 64); g.fillText('PULL FORCE', cx, cy + 105);
});
const jarMat = () => cm('#8a5a34');

// ---------------- DESERT + TOMB CLIFF + LAB (static) ----------------
export const SandSet: React.FC = () => <Prims make={() => {
  const out: THREE.Object3D[] = [];
  const sky = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 16), new THREE.MeshBasicMaterial({map: skyTex(), side: THREE.BackSide, fog: false, depthWrite: false}));
  sky.position.set(10, -10, 0); out.push(sky);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(320, 320), lookToon({map: sandTex()})); gr.rotation.x = -Math.PI / 2; gr.position.x = 10; gr.receiveShadow = true; out.push(gr);
  const b = new Build();
  const CONE4 = new THREE.ConeGeometry(1, 1, 4), CYL8 = new THREE.CylinderGeometry(1, 1, 1, 8), SPH12 = new THREE.SphereGeometry(1, 16, 10);
  // far pyramids (two-tone faces come from the toon light) + dunes
  for (const [x, z, s] of [[2, -48, 26], [26, -60, 34], [-22, -70, 22], [44, -52, 18]] as [number, number, number][]) b.add('far', CONE4, '#dcb878', [x, s * 0.5, z], [s * 0.78, s, s * 0.78], [0, Math.PI / 4, 0]);
  for (let i = 0; i < 18; i++) { const x = -40 + i * 7 + hash(i) * 5, z = -18 - hash(i + 3) * 22, s = 4 + hash(i + 6) * 7; b.add('far', SPH12, hash(i + 2) > 0.5 ? '#e4c68c' : '#d8b67a', [x, -s * 0.72, z], [s * 2.2, s, s * 1.2]); }
  // palms + rocks along the back (kept out of the work lanes)
  const lane = (x: number, z: number) => z > 3.6 && z < 10;
  for (let i = 0; i < 26; i++) { const x = -16 + hash(i * 3.1) * 56, z = -2 - hash(i * 5.3) * 10; if (lane(x, z) || (x > 25 && x < 36)) continue;
    const s = 0.8 + hash(i * 1.9) * 0.7;
    for (let k = 0; k < 6; k++) b.add('col', CYL8, k % 2 ? '#8a6238' : '#7a5430', [x + k * 0.04 * s, (0.25 + k * 0.5) * s, z], [0.11 * s, 0.5 * s, 0.11 * s], [0, 0, -0.05]);
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; b.box('col', k % 2 ? '#3f8a4a' : '#2f7a42', [x + 0.24 * s + Math.cos(a) * 0.55 * s, 3.05 * s - 0.15 * s, z + Math.sin(a) * 0.55 * s], [1.2 * s, 0.05 * s, 0.32 * s], [0, -a, -0.35]); } }
  for (let i = 0; i < 0; i++) { const x = -14 + hash(i * 7.7) * 50, z = 1.8 + hash(i * 2.2) * 1.6; if (x > 25 && x < 36) continue; const s = 0.15 + hash(i) * 0.3; b.add('col', SPH12, '#b98d55', [x, s * 0.4, z], [s * 1.4, s, s]); }
  // tomb cliff: stacked sandstone blocks with a dark doorway
  b.box('stone', '#f2e6d0', [-8.0, 2.1, WALL_Z - 0.6], [9.0, 4.2, 1.2]);
  b.box('stone', '#e6d6b8', [-8.0, 4.45, WALL_Z - 0.75], [9.6, 0.5, 1.6]);
  b.box('col', '#3a2a1c', [-11.3, 1.15, WALL_Z + 0.005], [1.1, 2.3, 0.02]);
  b.box('col', '#b88a50', [-11.3, 2.42, WALL_Z + 0.06], [1.5, 0.24, 0.12]);
  for (const x of [-10.35, -5.65]) b.box('col', '#c9a774', [x, 1.5, WALL_Z + 0.08], [0.3, 3.0, 0.16]);
  b.box('col', '#7a5430', [PAINT[0], PAINT[1], WALL_Z + 0.012], [PAINT_W + 0.16, PAINT_H + 0.16, 0.02]);
  // lab room (x 26..34): floor, back wall, side walls, chalkboard, table with a sand tray, meter stand
  b.box('col', '#a98a64', [30, 0.01, 6.4], [8.4, 0.02, 4.8]);
  b.box('col', '#9fb7b0', [30, 1.9, LAB_WALL_Z], [8.4, 3.8, 0.12]);
  b.box('col', '#8eaaa3', [25.85, 1.9, 6.4], [0.12, 3.8, 4.8]); b.box('col', '#8eaaa3', [34.15, 1.9, 6.4], [0.12, 3.8, 4.8]);
  b.box('col', '#6b8a84', [30, 0.08, LAB_WALL_Z + 0.08], [8.4, 0.16, 0.04]);
  b.box('col', '#7a5234', [TABLE[0], 0.76, TABLE[2]], [1.6, 0.05, 0.8]);
  for (const [dx, dz] of [[-0.72, -0.33], [0.72, -0.33], [-0.72, 0.33], [0.72, 0.33]]) b.box('col', '#5a3a22', [TABLE[0] + dx, 0.37, TABLE[2] + dz], [0.06, 0.74, 0.06]);
  b.box('col', '#3d4a66', [TABLE[0] - 0.1, 0.81, TABLE[2]], [1.1, 0.05, 0.5]);
  b.box('col', '#e0c084', [TABLE[0] - 0.1, 0.84, TABLE[2]], [1.0, 0.02, 0.42]);
  b.add('col', CYL, '#3e3a44', [METER[0], 0.5, METER[2]], [0.04, 1.0, 0.04]); b.box('col', '#3e3a44', [METER[0], 0.02, METER[2]], [0.4, 0.04, 0.4]);
  b.box('col', '#c8c0b0', [27.2, 1.25, LAB_WALL_Z + 0.08], [0.7, 0.9, 0.04]);
  const meshes = b.meshes({col: lookToon({vertexColors: true}), far: lookToon({vertexColors: true}), stone: lookToon({map: stoneTex(), vertexColors: true})});
  out.push(...meshes);
  const pa = new THREE.Mesh(PLANE, lookToon({map: paintTex(), side: THREE.DoubleSide})); pa.position.set(...PAINT); pa.scale.set(PAINT_W, PAINT_H, 1); out.push(pa);
  const ch = new THREE.Mesh(PLANE, lookToon({map: chalkTex()})); ch.position.set(30.6, 1.9, LAB_WALL_Z + 0.07); ch.scale.set(2.0, 1.16, 1); out.push(ch);
  return out;
}} />;

// ---------------- the statue on its sled (moves as one group) ----------------
const StatueSled: React.FC<{x: number; jig: number}> = ({x, jig}) => {
  const meshes = useMemo(() => {
    const b = new Build(), S = '#d9b06a', D = '#c49a58', W = '#8a5a32';
    // sled: two runners curled up at the front (-x), cross beams
    for (const dz of [-0.32, 0.32]) { b.box('col', W, [0, 0.07, dz], [2.3, 0.12, 0.12]); b.box('col', W, [-1.2, 0.16, dz], [0.24, 0.12, 0.12], [0, 0, 0.6]); }
    for (let i = 0; i < 6; i++) b.box('col', '#9a6a3a', [-0.95 + i * 0.38, 0.19, 0], [0.12, 0.1, 0.84]);
    b.box('col', '#a87444', [0.05, 0.27, 0], [2.0, 0.06, 0.8]);
    // seated statue facing -x (base, throne, legs, torso, arms, head with a striped headdress)
    b.box('col', D, [0.1, 0.5, 0], [1.7, 0.4, 0.7]);
    b.box('col', S, [0.62, 1.35, 0], [0.32, 1.3, 0.66]);
    b.box('col', S, [-0.05, 0.96, 0], [0.95, 0.24, 0.5]);
    b.box('col', S, [-0.48, 0.73, 0], [0.22, 0.5, 0.42]);
    b.box('col', S, [0.25, 1.5, 0], [0.42, 0.9, 0.52]);
    for (const dz of [-0.3, 0.3]) { b.box('col', D, [0.12, 1.42, dz], [0.14, 0.62, 0.12], [0, 0, 0.5]); b.box('col', D, [-0.18, 1.12, dz], [0.4, 0.12, 0.12]); }
    b.box('col', S, [0.22, 2.12, 0], [0.34, 0.38, 0.34]);
    b.box('col', '#2f6f9a', [0.3, 2.2, 0], [0.34, 0.5, 0.48]);
    for (const dz of [-0.2, 0.2]) b.box('col', '#2f6f9a', [0.14, 1.92, dz], [0.12, 0.42, 0.1]);
    for (let i = 0; i < 4; i++) b.box('col', '#f2d36b', [0.3, 2.02 + i * 0.1, 0], [0.36, 0.03, 0.5]);
    b.box('col', S, [0.06, 2.12, 0], [0.04, 0.12, 0.08]);
    b.box('col', '#2a1a10', [0.06, 2.18, -0.09], [0.02, 0.03, 0.06]); b.box('col', '#2a1a10', [0.06, 2.18, 0.09], [0.02, 0.03, 0.06]);
    b.box('col', '#3a2a1c', [0.08, 1.92, 0], [0.06, 0.16, 0.06]);
    return b.meshes({col: lookToon({vertexColors: true})});
  }, []);
  return <group position={[x, 0.004 + 0.004 * Math.max(0, jig), SLED_Z]} rotation={[0, 0, 0.004 * jig]}>{meshes.map((m, i) => <primitive key={i} object={m} />)}</group>;
};

// ---------------- story props ----------------
export type SandFx = {t: number; sledX?: number; jig?: number; ropes?: [number, number][]; pile?: number; wet?: number; wetX?: number;
  water?: number; jar?: V3; jarTilt?: number; miniX?: number; needle?: number; dust?: number;
  c4000?: number; trick?: number; waterCard?: number; ritual?: number; test2014?: number; dry?: number; stuck?: number; wetCard?: number; firm?: number;
  halfForce?: number; halfCrew?: number; same?: number};

export const SandFX: React.FC<{fx: SandFx}> = ({fx}) => {
  const t = fx.t, els: React.ReactNode[] = [];
  const tag = (key: string, k: number | undefined, P: V3, lines: [string, string, number][], bg: string, w: number, h: number, rot = 0, wob = 0.03) => {
    if (!k) return; w *= 1.3; h *= 1.3; const sgn = key.length % 2 ? 1 : -1;
    let s: number, r: number, dy: number, sx = 1;
    if (k > 0) { s = pop(k); r = rot + wob * Math.sin(t * 5.5 + key.length) * Math.min(1, k * 1.5) + sgn * 0.35 * Math.pow(1 - cl(k), 2);
      dy = 0.012 * Math.sin(t * 3.2 + key.length) + (1 - cl(k * 1.3)) * 0.25; sx = 1 + 0.12 * Math.sin(Math.PI * cl(k));
    } else { const m = -k; s = m > 0.65 ? 1 + 0.12 * (1 - m) / 0.35 : 1.12 * Math.pow(m / 0.65, 1.4); r = rot - sgn * 0.3 * (1 - m); dy = 0.08 * (1 - m); if (s < 0.03) return; }
    els.push(<mesh key={key} geometry={PLANE} material={tm(plaque(key, lines, bg, 768, Math.round(768 * h / w)), 'pl:' + key)} position={[P[0], P[1] + dy, P[2]]} rotation={[0, 0, r]} scale={[w * s * sx, h * s / Math.sqrt(sx), 1]} />);
  };
  const RED = '#d0202a', GRN = '#1f8a4a', CREAM = '#f3e9d2', YEL = '#ffe8a8', BLUE = '#1f5f9a';
  // ---- statue + sled, ropes ----
  if (fx.sledX !== undefined) {
    const X = fx.sledX;
    els.push(<StatueSled key="ss" x={X} jig={fx.jig ?? 0} />);
    (fx.ropes ?? []).forEach(([ex, ez], i) => { const a = new THREE.Vector3(X - 1.25, 0.22, SLED_Z + (ez > SLED_Z ? 0.3 : -0.3)), bq = new THREE.Vector3(ex, 0.66, ez);
      const mid = a.clone().add(bq).multiplyScalar(0.5), len = a.distanceTo(bq), dir = bq.clone().sub(a).normalize(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      els.push(<mesh key={'rope' + i} geometry={CYL} material={cm('#7a5430')} position={mid.toArray() as V3} quaternion={q} scale={[0.022, len, 0.022]} />); });
    // sand pile pushed up in front of the runners (dry) / flattening when wet
    const pk = fx.pile ?? 0; if (pk > 0.02) for (const dz of [-0.32, 0.32]) {
      els.push(<mesh key={'pile' + dz} geometry={SPH} material={cm('#d4ae70')} position={[X - 1.42 - 0.08 * pk, 0.0, SLED_Z + dz]} scale={[0.16 + 0.22 * pk, 0.05 + 0.2 * pk, 0.16 + 0.12 * pk]} />);
      for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3 + dz) % 1; if (pk > 0.3) els.push(<mesh key={'grain' + dz + i} geometry={SPH} material={cm('#c9a060')} position={[X - 1.5 - 0.2 * u, 0.06 + 0.25 * pk * Math.sin(Math.PI * u), SLED_Z + dz + 0.05 * (i - 1)]} scale={[0.025, 0.025, 0.025]} />); } }
    // dust puffs when the runners scrape on dry sand
    const dk = fx.dust ?? 0; if (dk > 0.02) for (let i = 0; i < 6; i++) { const u = (t * 0.9 + i / 6) % 1, r = (0.06 + 0.16 * u) * dk;
      els.push(<mesh key={'dust' + i} geometry={SPH} material={fm('#e8d2a4', 0.55 * (1 - u))} position={[X - 1.3 + 0.5 * hash(i) - 0.3 * u, 0.08 + 0.3 * u, SLED_Z + (i % 2 ? 0.45 : -0.45) + 0.2 * u]} scale={[r, r, r]} />); }
  }
  // wet sand: a darker patch growing in front of the sled
  const wk = fx.wet ?? 0; if (wk > 0.01) { const wx = fx.wetX ?? 0;
    els.push(<mesh key="wet" geometry={DISC} material={fm('#a07a44', 0.75)} position={[wx, 0.012, SLED_Z]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.25 + 1.6 * sm(wk), 0.25 + 0.42 * sm(wk), 1]} />);
    els.push(<mesh key="wet2" geometry={DISC} material={fm('#8a6436', 0.55)} position={[wx + 0.1, 0.014, SLED_Z]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.12 + 0.9 * sm(wk), 0.12 + 0.28 * sm(wk), 1]} />); }
  // jar + water stream (world space, from the pourer's hand)
  if (fx.jar) { const [jx, jy, jz] = fx.jar, a = fx.jarTilt ?? 0;
    els.push(<group key="jar" position={[jx, jy, jz]} rotation={[0, 0, a]}>
      <mesh geometry={SPH} material={jarMat()} scale={[0.13, 0.16, 0.13]} />
      <mesh geometry={CYL} material={jarMat()} position={[0, 0.17, 0]} scale={[0.06, 0.1, 0.06]} />
      <mesh geometry={CYL} material={cm('#6a4024')} position={[0, 0.23, 0]} scale={[0.075, 0.025, 0.075]} />
    </group>);
    const wv = fx.water ?? 0; if (wv > 0.02) { const mx = jx - Math.sin(a) * 0.25 - 0.04, my = jy + Math.cos(a) * 0.22, len = (my - 0.02) * cl(wv * 1.4);
      els.push(<mesh key="stream" geometry={CYL} material={cm('#3f8fd8')} position={[mx - 0.04, my - len / 2, jz]} rotation={[0, 0, 0.06]} scale={[0.028 + 0.006 * Math.sin(t * 30), len, 0.028]} />);
      for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1; if (u * my > len) continue; els.push(<mesh key={'drop' + i} geometry={SPH} material={cm('#6ab0ec')} position={[mx - 0.04 + 0.05 * Math.sin(i * 2.1), my - u * my, jz + 0.04 * Math.cos(i * 1.7)]} scale={[0.03, 0.045, 0.03]} />); }
      if (wv > 0.6) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1; els.push(<mesh key={'spl' + i} geometry={SPH} material={cm('#8cc4f0')} position={[mx - 0.08 + 0.25 * (hash(i) - 0.5) * u * 2, 0.03 + 0.14 * Math.sin(Math.PI * u), jz + 0.2 * (hash(i + 3) - 0.5) * u]} scale={[0.022, 0.022, 0.022]} />); } }
  }
  // lab: the mini sled on the sand tray (slides back and forth on its string), the big pull-force dial
  if (fx.miniX !== undefined) { const mx = fx.miniX;
    els.push(<group key="mini" position={[mx, 0.875, TABLE[2]]}><mesh geometry={BOX} material={cm('#9a6a3a')} scale={[0.2, 0.05, 0.13]} /><mesh geometry={BOX} material={cm('#8b97a0')} position={[0.01, 0.07, 0]} scale={[0.12, 0.09, 0.09]} /></group>);
    const a = new THREE.Vector3(mx - 0.1, 0.88, TABLE[2]), bq = new THREE.Vector3(TABLE[0] - 0.75, 0.95, TABLE[2]);
    const len = a.distanceTo(bq), mid = a.clone().add(bq).multiplyScalar(0.5), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), bq.clone().sub(a).normalize());
    els.push(<mesh key="string" geometry={CYL} material={cm('#f4ead6')} position={mid.toArray() as V3} quaternion={q} scale={[0.006, len, 0.006]} />);
    els.push(<mesh key="gauge" geometry={BOX} material={cm('#d0532f')} position={[TABLE[0] - 0.8, 0.95, TABLE[2]]} scale={[0.1, 0.05, 0.05]} />);
  }
  if (fx.needle !== undefined) { const v = fx.needle, A = -Math.PI * (1.1 + 0.8 * v / 100), D = 0.9;
    els.push(<mesh key="dial" geometry={PLANE} material={tm(dialTex(), 'ddial')} position={[METER[0], 1.4, METER[2] + 0.04]} scale={[D, D, 1]} />);
    els.push(<group key="needle" position={[METER[0], 1.4 - D * 40 / 600, METER[2] + 0.07]} rotation={[0, 0, A]}>
      <mesh geometry={BOX} material={cm('#d0202a')} position={[0.14, 0, 0]} scale={[0.3, 0.026, 0.01]} />
      <mesh geometry={SPH} material={cm(INK)} scale={[0.03, 0.03, 0.012]} /></group>);
  }
  // ---- cards ----
  tag('c4000', fx.c4000, [PAINT[0] + 0.55, 2.62, WALL_Z + 0.3], [['4,000 YEARS OLD', INK, 160]], YEL, 1.02, 0.22, -0.03);
  tag('trick', fx.trick, [EXPLORER[0] - 0.1, 1.78, EXPLORER[2] + 0.12], [['SECRET TRICK?', '#ffffff', 160]], RED, 0.78, 0.2, 0.04);
  tag('water', fx.waterCard, [(fx.sledX ?? 0) - 1.15, 2.0, SLED_Z + 0.4], [['WATER!', '#ffffff', 180]], BLUE, 0.58, 0.2, 0.04);
  tag('ritual', fx.ritual, [EXPERT[0] + 0.2, 1.8, EXPERT[2] + 0.12], [['JUST A RITUAL?', '#ffffff', 160]], RED, 0.86, 0.21, -0.03);
  tag('t2014', fx.test2014, [TABLE[0] - 0.1, 1.6, TABLE[2] + 0.3], [['2014 TEST', INK, 170]], CREAM, 0.66, 0.2, 0.03);
  const X = fx.sledX ?? 0;
  tag('dry', fx.dry, [X - 1.9, 1.75, SLED_Z + 0.75], [['DRY SAND', '#ffffff', 170]], RED, 0.66, 0.2, -0.04);
  tag('stuck', fx.stuck, [X - 1.45, 0.72, SLED_Z + 0.7], [['STUCK!', INK, 170]], YEL, 0.46, 0.17, 0.05);
  tag('wetc', fx.wetCard, [X - 1.7, 1.78, SLED_Z + 0.75], [['WET SAND', '#ffffff', 170]], BLUE, 0.66, 0.2, 0.04);
  tag('firm', fx.firm, [X - 1.5, 0.75, SLED_Z + 0.72], [['FIRM!', '#ffffff', 180]], GRN, 0.42, 0.17, -0.04);
  tag('hforce', fx.halfForce, [METER[0] - 0.15, 2.08, METER[2] + 0.2], [['HALF THE FORCE', '#ffffff', 160]], GRN, 0.92, 0.22, -0.03);
  tag('hcrew', fx.halfCrew, [X0 - 3.55, 1.85, SLED_Z + 0.8], [['HALF THE CREW', INK, 160]], YEL, 0.92, 0.22, 0.03);
  tag('same', fx.same, [X0 - 2.0, 2.68, SLED_Z + 0.5], [['SAME STATUE', '#ffffff', 170]], GRN, 0.84, 0.22, -0.03);
  void SCI; void ROW_Z; void SLED_TOP; void EXPLORER;
  return <>{els}</>;
};

/** the pourer's jar, held at the wrist (hand prop frame: upright, origin at the wrist): tilts forward, water falls `len` m to the sand */
export function jarNode(tilt: number, water: number, t: number, len: number): React.ReactNode {
  const els: React.ReactNode[] = [];
  els.push(<group key="j" position={[0.02, -0.02, 0]} rotation={[0, 0, -tilt]}>
    <mesh geometry={SPH} material={jarMat()} scale={[0.12, 0.15, 0.12]} />
    <mesh geometry={CYL} material={jarMat()} position={[0, 0.16, 0]} scale={[0.055, 0.09, 0.055]} />
    <mesh geometry={CYL} material={cm('#6a4024')} position={[0, 0.21, 0]} scale={[0.07, 0.025, 0.07]} />
  </group>);
  if (water > 0.02) { const mx = 0.02 + Math.sin(tilt) * 0.2, my = -0.02 + Math.cos(tilt) * 0.19, L = (len + my) * cl(water * 1.4);
    els.push(<mesh key="s" geometry={CYL} material={cm('#3f8fd8')} position={[mx, my - L / 2, 0]} scale={[0.026 + 0.006 * Math.sin(t * 30), L, 0.026]} />);
    for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1; if (u * (len + my) > L) continue; els.push(<mesh key={'d' + i} geometry={SPH} material={cm('#6ab0ec')} position={[mx + 0.05 * Math.sin(i * 2.1), my - u * (len + my), 0.04 * Math.cos(i * 1.7)]} scale={[0.028, 0.042, 0.028]} />); }
    if (water > 0.6) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i / 5) % 1; els.push(<mesh key={'p' + i} geometry={SPH} material={cm('#8cc4f0')} position={[mx + 0.25 * (hash(i) - 0.5) * u * 2, -len + 0.03 + 0.14 * Math.sin(Math.PI * u), 0.2 * (hash(i + 3) - 0.5) * u]} scale={[0.02, 0.02, 0.02]} />); }
  }
  return <group>{els}</group>;
}
