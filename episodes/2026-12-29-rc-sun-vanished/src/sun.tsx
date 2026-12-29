// "What if the Sun vanished?" set pieces in the kit's language (flat toon solids, painted canvas cards; the ink pass outlines
// everything): the SPACE board on the sidewalk with five panels (SPACE: the Sun and a small Earth, the Sun poofs out; LIGHT: the
// last light travels down to Earth while a clock counts to 8:20; ORBIT: Earth keeps circling an empty spot, gravity ripples;
// MOON: sunlight hits the Moon and bounces down to Earth; COLD: a thermometer drops, days count up, frost creeps in), plus the
// sky props seen from the street (the Sun far down the street, a night dome with stars, the Moon that goes dark).
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {BOARD, BCX, BCY, bw, PXW, SUN_P, SUN_R, EARTH_P, EARTH_R, L_SUN, L_EARTH, ORB_C, ORB_R, M_SUN, M_MOON, M_EARTH,
  TH_X, TH_TOP, TH_BOT, DAY_P, FRZ_P, SKY_SUN, SKY_MOON, type V3} from './sun_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CIRC = new THREE.CircleGeometry(1, 28);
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

const CREAM = '#f3e9d2', RED = '#d0202a', BLUE = '#1f5fa8', YEL = '#ffe8a8', PURPLE = '#5b3a8c', NAVY = '#1c2548', ICE = '#bfe3f2';
const SUNY = '#ffc53a', SUNO = '#f08a24', SEA = '#2f78c8', LAND = '#3fa35a', MOONC = '#efe6c8';
const plaque = (key: string, lines: [string, string, number][], bg = CREAM, W = 768, H = 300) => card('pl2:' + key, W, H, (g, w, h) => {
  const sh = Math.round(h * 0.09);
  g.fillStyle = 'rgba(36,23,38,0.92)'; g.beginPath(); g.roundRect(9 + sh * 0.6, 9 + sh, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill();   // hard sticker shadow
  g.fillStyle = bg; g.beginPath(); g.roundRect(9, 9, w - 18 - sh * 0.6, h - 18 - sh, 40); g.fill(); g.lineWidth = 18; g.strokeStyle = INK; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.roundRect(26, 22, w - 52 - sh * 0.6, (h - 18 - sh) * 0.32, 24); g.fill();   // soft top sheen
  const cw = w - sh * 0.6, ch = h - sh, n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, cw - 90, size); g.fillText(t, cw / 2, ch * (i + 0.5) / n + 6); });
});

// ---------------- drawings ----------------
const stars = (g: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, r = 3) => {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, q = rnd(); g.fillStyle = q > 0.8 ? '#ffe9a8' : '#ffffff'; g.beginPath(); g.arc(x, y, r * (0.5 + q), 0, 7); g.fill(); }
};
/** the Sun: a yellow disc with chunky orange rays + two dot eyes */
const sunTex = () => card('psun', 512, 512, (g) => {
  const c = 256; g.strokeStyle = INK; g.lineWidth = 14;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = SUNO; g.beginPath();
    g.moveTo(c + Math.cos(a - 0.16) * 170, c + Math.sin(a - 0.16) * 170); g.lineTo(c + Math.cos(a) * 244, c + Math.sin(a) * 244); g.lineTo(c + Math.cos(a + 0.16) * 170, c + Math.sin(a + 0.16) * 170); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = SUNY; g.beginPath(); g.arc(c, c, 178, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.arc(c - 50, c - 60, 70, 0, 7); g.fill();
  g.fillStyle = INK; for (const x of [-52, 52]) { g.beginPath(); g.ellipse(c + x, c - 10, 16, 24, 0, 0, 7); g.fill(); }
  g.lineWidth = 12; g.beginPath(); g.arc(c, c + 30, 46, 0.25 * Math.PI, 0.75 * Math.PI); g.stroke();
});
/** Earth: blue disc, green blobs */
const earthTex = () => card('pearth', 256, 256, (g) => {
  const c = 128; g.save(); g.beginPath(); g.arc(c, c, 116, 0, 7); g.clip(); g.fillStyle = SEA; g.fillRect(0, 0, 256, 256);
  g.fillStyle = LAND; for (const [x, y, rx, ry, r] of [[90, 90, 46, 30, 0.4], [170, 150, 40, 56, -0.3], [70, 180, 30, 20, 0.2]]) { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.arc(c - 30, c - 34, 40, 0, 7); g.fill(); g.restore();
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 116, 0, 7); g.stroke();
});
/** the Moon: a pale disc with craters (the material colour darkens it) */
const moonTex = () => card('pmoon', 256, 256, (g) => {
  const c = 128; g.fillStyle = MOONC; g.beginPath(); g.arc(c, c, 116, 0, 7); g.fill();
  g.fillStyle = 'rgba(150,140,120,0.45)'; for (const [x, y, r] of [[90, 96, 24], [160, 150, 30], [150, 76, 14], [86, 170, 16]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(c, c, 116, 0, 7); g.stroke();
});
/** a dashed "the Sun was here" ring */
const ghostTex = () => card('pghost', 512, 512, (g) => {
  g.strokeStyle = '#ffe8a8'; g.lineWidth = 16; g.setLineDash([46, 34]); g.beginPath(); g.arc(256, 256, 200, 0, 7); g.stroke();
});
const qTex = () => card('pq', 256, 256, (g) => {
  g.fillStyle = RED; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(128, 128, 110, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.lineWidth = 10; g.font = `900 160px ${FONT}`; g.strokeText('?', 128, 140); g.fillText('?', 128, 140);
});
/** the freezer: a pale blue box with a door line + a snowflake */
const frzTex = () => card('pfrz', 256, 320, (g) => {
  g.fillStyle = ICE; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 14, 216, 292, 22); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(20, 110); g.lineTo(236, 110); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.roundRect(196, 50, 16, 40, 6); g.fill(); g.beginPath(); g.roundRect(196, 140, 16, 60, 6); g.fill();
  g.strokeStyle = BLUE; g.lineWidth = 10; const c: [number, number] = [118, 210];
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; g.beginPath(); g.moveTo(c[0] - Math.cos(a) * 56, c[1] - Math.sin(a) * 56); g.lineTo(c[0] + Math.cos(a) * 56, c[1] + Math.sin(a) * 56); g.stroke(); }
});
const dayTex = (d: number) => card('pday' + d, 256, 256, (g) => {
  g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(16, 30, 224, 210, 20); g.fill(); g.stroke();
  g.fillStyle = RED; g.beginPath(); g.roundRect(16, 30, 224, 64, [20, 20, 0, 0]); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; fit(g, 'DAY', 180, 48); g.fillText('DAY', 128, 64);
  g.fillStyle = INK; fit(g, String(d), 180, 130); g.fillText(String(d), 128, 172);
  g.fillStyle = INK; for (const x of [70, 186]) { g.beginPath(); g.roundRect(x - 8, 14, 16, 40, 6); g.fill(); }
});
/** the stopwatch counter (LIGHT panel) */
const clockTex = (s: string) => card('pclk' + s, 384, 192, (g, w, h) => {
  g.fillStyle = CREAM; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 34); g.fill(); g.stroke();
  g.fillStyle = INK; fit(g, s, w - 70, 118); g.fillText(s, w / 2, h / 2 + 6);
});

/** the five board panels (static parts) */
const panelTex = (name: string) => card('panel:' + name, BCX * 2, BCY * 2, (g) => {
  g.scale(2, 2); const w = BCX, h = BCY; g.strokeStyle = INK; g.lineWidth = 7;
  if (name === 'cold') { g.fillStyle = '#dcebf3'; g.fillRect(0, 0, w, h); }
  else { g.fillStyle = NAVY; g.fillRect(0, 0, w, h); stars(g, w, h, 70, name.length * 17 + 3); }
  if (name === 'orbit') { g.strokeStyle = '#8fb2ff'; g.lineWidth = 6; g.setLineDash([22, 18]); g.beginPath(); g.arc(ORB_C[0], ORB_C[1], ORB_R, 0, 7); g.stroke(); g.setLineDash([]); }
  if (name === 'cold') {   // the thermometer (tube + bulb + scale); the liquid is a mesh
    g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.roundRect(TH_X - 34, TH_TOP - 30, 68, TH_BOT - TH_TOP + 40, 34); g.fill(); g.stroke();
    g.beginPath(); g.arc(TH_X, TH_BOT + 40, 62, 0, 7); g.fill(); g.stroke();
    g.lineWidth = 6; for (let i = 0; i <= 8; i++) { const y = TH_TOP + (TH_BOT - TH_TOP - 20) * i / 8; g.beginPath(); g.moveTo(TH_X + 40, y); g.lineTo(TH_X + (i % 2 ? 62 : 78), y); g.stroke(); }
    g.fillStyle = INK; g.font = `900 34px ${FONT}`; g.textAlign = 'left'; g.fillText('20°', TH_X + 86, TH_TOP + 8); g.fillText('0°', TH_X + 86, TH_TOP + (TH_BOT - TH_TOP - 20) * 0.5 + 10);
    g.textAlign = 'center';
  }
  g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
});

// ---------------- the static set: the board frame + the night dome ----------------
export const SunSet: React.FC = () => {
  const out = useMemo(() => {
    const b = new Build(), [bx, bz] = BOARD.c, {w, h, y0} = BOARD;
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.06], [0.06, y0 + h, 0.06], [0.12, 0, 0]);
    b.box('col', '#6b4a2e', [bx - w / 2 + 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#6b4a2e', [bx + w / 2 - 0.06, (y0 + h) / 2, bz - 0.4], [0.05, y0 + h, 0.05], [-0.2, 0, 0]);
    b.box('col', '#7d5836', [bx, y0 + h / 2, bz + 0.0], [w + 0.08, h + 0.08, 0.05]);
    return b.meshes({col: lookToon({vertexColors: true})});
  }, []);
  return (<group>{out.map((o, i) => <primitive key={i} object={o} />)}</group>);
};

/** the night sky: a dark dome with stars inside the painted day sky; opacity = how dark */
const NIGHT = (() => {
  if (typeof document === 'undefined') return null as any;
  const c = cv(2048, 512), g = c.getContext('2d')!; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#070a1c'); gr.addColorStop(0.7, '#10173a'); gr.addColorStop(1, '#1c2550');
  g.fillStyle = gr; g.fillRect(0, 0, 2048, 512); stars(g, 2048, 380, 260, 11, 2.2); const t = tex(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(2, 1);
  const dome = new THREE.MeshBasicMaterial({map: t, side: THREE.BackSide, transparent: true, opacity: 0, depthWrite: false, fog: false});
  const cap = new THREE.MeshBasicMaterial({color: '#070a1c', side: THREE.DoubleSide, transparent: true, opacity: 0, depthWrite: false, fog: false});
  return {dome, cap, domeG: new THREE.CylinderGeometry(182, 182, 150, 48, 1, true), capG: new THREE.CircleGeometry(182, 32)};
})();
const SKYM = (() => {
  if (typeof document === 'undefined') return null as any;
  return {sun: new THREE.MeshBasicMaterial({map: sunTex(), transparent: true, alphaTest: 0.05, fog: false, depthWrite: false}),
    moon: new THREE.MeshBasicMaterial({map: moonTex(), transparent: true, alphaTest: 0.05, fog: false, depthWrite: false}),
    ghost: new THREE.MeshBasicMaterial({map: ghostTex(), transparent: true, alphaTest: 0.05, fog: false, depthWrite: false})};
})();
const _dark = new THREE.Color('#3c4466'), _white = new THREE.Color('#ffffff');

// ---------------- story props ----------------
export type Panel = 'space' | 'light' | 'orbit' | 'moon' | 'cold';
export type SuFx = {t: number; face: V3; ff: V3; panel: Panel; board?: boolean;
  night?: number; skySun?: number; skyPoof?: number; skyMoon?: number; skyMoonDark?: number;
  sun?: number; poof?: number; ghost?: number; earth?: number;
  pulse?: number; clock?: number; orbA?: number; ripple?: number; q?: number;
  ray1?: number; ray2?: number; moonDark?: number; mSun?: number;
  temp?: number; day?: number; frost?: number; frz?: number; cal?: number;
  howTag?: number; eightTag?: number; lightTag?: number; gravTag?: number; emptyTag?: number; outTag?: number; twistTag?: number;
  moonTag?: number; bounceTag?: number; weekTag?: number; frzTag?: number; lastTag?: number};

/** a flat bar on the board between two canvas points (px), width in px */
const seg = (key: string, a: [number, number], b: [number, number], wpx: number, mat: THREE.Material, dz: number) => {
  const A = bw(a[0], a[1], dz), B = bw(b[0], b[1], dz), L = Math.hypot(B[0] - A[0], B[1] - A[1]);
  return <mesh key={key} geometry={BOX} material={mat} position={[(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, A[2]]} rotation={[0, 0, Math.atan2(B[1] - A[1], B[0] - A[0])]} scale={[L + wpx * PXW * 0.9, wpx * PXW, 0.006]} />;
};
/** a textured plane on the board: centre (px), size (px) */
const pl = (key: string, t: THREE.Texture, P: [number, number], wpx: number, hpx: number, dz: number, rot = 0, transparent = true, mkey?: string) =>
  <mesh key={key} geometry={PLANE} material={tm(t, mkey ?? key.replace(/\d+$/, ''), transparent)} position={bw(P[0], P[1], dz)} rotation={[0, 0, rot]} scale={[wpx * PXW, hpx * PXW, 1]} />;
/** a ray with an arrow head drawn from a to a+(b-a)*k */
const ray = (key: string, a: [number, number], b: [number, number], k: number, col: string, dz: number, els: React.ReactNode[]) => {
  if (k <= 0) return; const e: [number, number] = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  els.push(seg(key + 'o', a, e, 30, cm(INK), dz)); els.push(seg(key, a, e, 18, cm(col), dz + 0.003));
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  for (const s of [1, -1]) { const h: [number, number] = [e[0] - Math.cos(ang + s * 0.55) * 42, e[1] - Math.sin(ang + s * 0.55) * 42];
    els.push(seg(key + 'h' + s + 'o', e, h, 30, cm(INK), dz + 0.001)); els.push(seg(key + 'h' + s, e, h, 18, cm(col), dz + 0.004)); }
};
/** poof: 8 short dashes flying out of a centre (px) */
const poof = (key: string, C: [number, number], R: number, k: number, els: React.ReactNode[], dz: number) => {
  if (k <= 0 || k >= 1) return; const r0 = R * (0.55 + 0.9 * sm(k)), r1 = r0 + R * 0.35 * (1 - k);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; els.push(seg(key + i, [C[0] + Math.cos(a) * r0, C[1] + Math.sin(a) * r0], [C[0] + Math.cos(a) * r1, C[1] + Math.sin(a) * r1], 16, cm(i % 2 ? SUNY : SUNO), dz)); }
};

export const SunFX: React.FC<{fx: SuFx}> = ({fx}) => {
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
  // ---- the sky: night dome + the Sun / the Moon far down the street ----
  const nk = fx.night ?? 0;
  if (NIGHT) { NIGHT.dome.opacity = nk; NIGHT.cap.opacity = nk;
    if (nk > 0.001) { els.push(<mesh key="dome" geometry={NIGHT.domeG} material={NIGHT.dome} position={[0, 55, 10]} renderOrder={-5} />);
      els.push(<mesh key="dcap" geometry={NIGHT.capG} material={NIGHT.cap} position={[0, 129, 10]} rotation={[Math.PI / 2, 0, 0]} renderOrder={-5} />); } }
  if (SKYM && (fx.skySun ?? 0) > 0.001) { const s = 22 * fx.skySun!; els.push(<mesh key="ssun" geometry={PLANE} material={SKYM.sun} position={SKY_SUN} rotation={[0, -Math.PI / 2, 0.15 * Math.sin(t * 0.8)]} scale={[s, s, 1]} renderOrder={-4} />); }
  if (SKYM && (fx.skyPoof ?? 0) > 0 && fx.skyPoof! < 1) { const k = fx.skyPoof!, s = 22 * (1 + 0.5 * sm(k));
    SKYM.ghost.opacity = 1 - k; SKYM.ghost.transparent = true;
    els.push(<mesh key="sghost" geometry={PLANE} material={SKYM.ghost} position={SKY_SUN} rotation={[0, -Math.PI / 2, k]} scale={[s, s, 1]} renderOrder={-4} />); }
  if (SKYM && (fx.skyMoon ?? 0) > 0.001) { const s = 13 * pop(fx.skyMoon!); SKYM.moon.color.copy(_white).lerp(_dark, fx.skyMoonDark ?? 0);
    els.push(<mesh key="smoon" geometry={PLANE} material={SKYM.moon} position={SKY_MOON} rotation={[0, -Math.PI / 2, 0.05 * Math.sin(t)]} scale={[s, s, 1]} renderOrder={-4} />); }

  // ---- the board face (current panel) ----
  if (fx.board) { const [bx, bz] = BOARD.c; els.push(<mesh key="face" geometry={PLANE} material={tm(panelTex(fx.panel), 'face:' + fx.panel)} position={[bx, BOARD.y0 + BOARD.h / 2, bz + 0.03]} scale={[BOARD.w, BOARD.h, 1]} />); }
  // ---- tags next to the people ----
  const mid: V3 = [(F[0] + fx.ff[0]) / 2 + 0.15, 2.12, (F[2] + fx.ff[2]) / 2 + 0.05];
  const RY = -1.85;   // the street shots look east: turn the people tags toward that camera
  tag('eight', fx.eightTag, mid, [['8 MINUTES', INK, 200]], YEL, 0.95, 0.34, 0.04, 0.03, RY);
  tag('out', fx.outTag, mid, [['LIGHTS OUT!', '#ffffff', 190]], RED, 0.99, 0.34, -0.04, 0.03, RY);
  tag('twist', fx.twistTag, mid, [['THE TWIST?', '#ffffff', 190]], PURPLE, 0.99, 0.34, 0.04, 0.03, RY);
  tag('moonT', fx.moonTag, mid, [['MOON TOO', INK, 200]], YEL, 0.88, 0.34, -0.03, 0.03, RY);
  tag('last', fx.lastTag, mid, [['LAST 8 MINUTES?', '#ffffff', 170]], BLUE, 1.19, 0.36, 0.03, 0.03, RY);

  // ---- SPACE: the Sun poofs out, Earth floats ----
  if (fx.board && fx.panel === 'space') {
    const k = fx.sun ?? 0, er = EARTH_R * 2 * (1 + 0.03 * Math.sin(t * 2.2));
    if (k > 0.01) els.push(pl('bsun', sunTex(), [SUN_P[0], SUN_P[1] + 6 * Math.sin(t * 1.7)], 2 * SUN_R * k, 2 * SUN_R * k, 0.04, 0.12 * Math.sin(t * 1.1) + (1 - k) * 2.5));
    if ((fx.ghost ?? 0) > 0) els.push(pl('bghost', ghostTex(), SUN_P, 2 * SUN_R * 1.05, 2 * SUN_R * 1.05, 0.035, t * 0.3));
    poof('bpoof', SUN_P, SUN_R, fx.poof ?? 0, els, 0.045);
    els.push(pl('bearth', earthTex(), [EARTH_P[0] + 8 * Math.sin(t * 1.3), EARTH_P[1] + 10 * Math.sin(t * 1.9)], er, er, 0.04, t * 0.4));
  }
  tag('how', fx.howTag, bw(300, 120, 0.07), [['HOW LONG?', INK, 200]], YEL, 0.73, 0.27, -0.04);

  // ---- LIGHT: the last light travels from the empty spot down to Earth; the clock counts to 8:20 ----
  if (fx.board && fx.panel === 'light') {
    els.push(pl('lghost', ghostTex(), L_SUN, 230, 230, 0.035, t * 0.3));
    const er = 150 * (1 + 0.03 * Math.sin(t * 2.2)); els.push(pl('learth', earthTex(), [L_EARTH[0], L_EARTH[1] + 6 * Math.sin(t * 1.9)], er, er, 0.04, t * 0.4));
    const p = fx.pulse ?? 0;
    if (p > 0 && p < 1) { const y = L_SUN[1] + 90 + (L_EARTH[1] - 80 - L_SUN[1] - 90) * p;
      els.push(seg('ptail', [300, Math.max(L_SUN[1] + 90, y - 150)], [300, y], 22, cm('#ffd866'), 0.04));
      els.push(pl('ppulse', sunTex(), [300, y], 92 * (1 + 0.1 * Math.sin(t * 14)), 92 * (1 + 0.1 * Math.sin(t * 14)), 0.045, t * 3)); }
    if ((fx.clock ?? -1) >= 0) { const s = Math.round(fx.clock!), lab = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, k = pop(cl((fx.clock! + 30) / 60));
      els.push(pl('clk', clockTex(lab), [450, 420], 230 * k, 115 * k, 0.05, 0.03 * Math.sin(t * 3), false, 'clk' + lab)); }
  }
  tag('lightT', fx.lightTag, bw(300, 330, 0.07), [['8 MIN 20 SEC', '#ffffff', 180]], RED, 0.6, 0.2, 0.03);

  // ---- ORBIT: Earth keeps circling the empty spot; gravity ripples spread out ----
  if (fx.board && fx.panel === 'orbit') {
    els.push(pl('oghost', ghostTex(), ORB_C, 170, 170, 0.035, t * 0.3));
    const a = fx.orbA ?? 0, er = 110 * (1 + 0.03 * Math.sin(t * 2.2));
    els.push(pl('oearth', earthTex(), [ORB_C[0] + Math.cos(a) * ORB_R, ORB_C[1] + Math.sin(a) * ORB_R], er, er, 0.045, t * 0.5));
    // a little trail behind Earth
    for (let i = 1; i <= 4; i++) { const b = a - i * 0.12; els.push(pl('otr' + i, earthTex(), [ORB_C[0] + Math.cos(b) * ORB_R, ORB_C[1] + Math.sin(b) * ORB_R], 30 - 5 * i, 30 - 5 * i, 0.04, 0, true, 'otr')); }
    const rp = fx.ripple ?? -1;
    if (rp >= 0) for (let i = 0; i < 3; i++) { const u = ((rp + i / 3) % 1), R = 60 + 240 * u, n = 28;
      if (u < 0.04) continue;
      for (let j = 0; j < n; j += 2) { const a0 = j / n * Math.PI * 2, a1 = (j + 1) / n * Math.PI * 2;
        els.push(seg(`rp${i}_${j}`, [ORB_C[0] + Math.cos(a0) * R, ORB_C[1] + Math.sin(a0) * R], [ORB_C[0] + Math.cos(a1) * R, ORB_C[1] + Math.sin(a1) * R], 7 * (1 - u) + 2, cm('#8fb2ff'), 0.038)); } }
    if ((fx.q ?? 0) > 0) { const k = pop(fx.q!) * (1 + 0.06 * Math.sin(t * 6)); els.push(pl('oq', qTex(), ORB_C, 110 * k, 110 * k, 0.05, 0.1 * Math.sin(t * 3))); }
  }
  tag('grav', fx.gravTag, bw(300, 110, 0.07), [['GRAVITY TOO', INK, 190]], YEL, 0.75, 0.26, -0.03);
  tag('empty', fx.emptyTag, bw(300, 110, 0.071), [['EMPTY SPOT', '#ffffff', 190]], RED, 0.73, 0.26, 0.03);

  // ---- MOON: sunlight hits the Moon and bounces down to Earth ----
  if (fx.board && fx.panel === 'moon') {
    const ks = pop(fx.mSun ?? 1);
    els.push(pl('msun', sunTex(), [M_SUN[0], M_SUN[1] + 5 * Math.sin(t * 1.7)], 190 * ks, 190 * ks, 0.04, 0.1 * Math.sin(t * 1.1)));
    els.push(pl('mmoon', moonTex(), [M_MOON[0], M_MOON[1] + 6 * Math.sin(t * 1.4)], 130, 130, 0.042, 0.05 * Math.sin(t)));
    const er = 150 * (1 + 0.03 * Math.sin(t * 2.2)); els.push(pl('mearth', earthTex(), M_EARTH, er, er, 0.04, t * 0.4));
    ray('r1', [M_SUN[0] + 100, M_SUN[1] + 26], [M_MOON[0] - 70, M_MOON[1] - 8], sm(fx.ray1 ?? 0), '#ffd866', 0.05, els);
    ray('r2', [M_MOON[0] - 30, M_MOON[1] + 66], [M_EARTH[0] + 50, M_EARTH[1] - 90], sm(fx.ray2 ?? 0), '#fff3c4', 0.05, els);
  }
  tag('bounce', fx.bounceTag, bw(390, 120, 0.07), [['BOUNCED LIGHT', INK, 180]], YEL, 0.73, 0.26, 0.03);

  // ---- COLD: the thermometer drops, the days count up, frost creeps in ----
  if (fx.board && fx.panel === 'cold') {
    const v = fx.temp ?? 1, top = TH_TOP + (TH_BOT - TH_TOP) * (1 - 0.92 * v), col = v > 0.5 ? RED : v > 0.25 ? PURPLE : BLUE;
    els.push(<mesh key="liq" geometry={BOX} material={cm(col)} position={bw(TH_X, (top + TH_BOT + 40) / 2, 0.02)} scale={[34 * PXW, (TH_BOT + 40 - top) * PXW, 0.008]} />);
    els.push(<mesh key="bulb" geometry={CIRC} material={cm(col)} position={bw(TH_X, TH_BOT + 40, 0.021)} scale={[46 * PXW, 46 * PXW, 1]} />);
    if ((fx.cal ?? 0) > 0) { const k = pop(fx.cal!), d = Math.max(1, Math.min(7, Math.round(fx.day ?? 1)));
      els.push(pl('day', dayTex(d), [DAY_P[0], DAY_P[1] + 4 * Math.sin(t * 2)], 190 * k, 190 * k, 0.05, 0.05 * Math.sin(t * 2.4), true, 'day' + d)); }
    if ((fx.frz ?? 0) > 0) { const k = pop(fx.frz!) * (1 + 0.04 * Math.sin(t * 5)); els.push(pl('frz', frzTex(), FRZ_P, 170 * k, 212 * k, 0.05, 0.04 * Math.sin(t * 3.1))); }
    const fr = sm(fx.frost ?? 0);   // frost: icy triangles grow in from the corners
    if (fr > 0) for (const [cx, cy, sx, sy] of [[14, 14, 1, 1], [586, 14, -1, 1], [14, 786, 1, -1], [586, 786, -1, -1]] as [number, number, number, number][])
      for (let i = 0; i < 3; i++) { const L = (60 + 50 * i) * fr; els.push(seg(`fr${cx}${cy}${i}`, [cx, cy + sy * L * (1 - i * 0.25)], [cx + sx * L * (1 - i * 0.25), cy], 14, cm('#ffffff'), 0.03 + i * 0.001)); }
  }
  tag('week', fx.weekTag, bw(300, 110, 0.07), [['IN A WEEK', INK, 200]], YEL, 0.68, 0.26, -0.03);
  tag('frzT', fx.frzTag, bw(300, 110, 0.072), [['-18 °C', '#ffffff', 210]], BLUE, 0.57, 0.26, 0.03);
  return <>{els}</>;
};
void BCY;
