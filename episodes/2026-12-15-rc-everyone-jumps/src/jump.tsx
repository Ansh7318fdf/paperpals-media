// "Everybody jumps" set pieces in the kit's language (flat toon solids with vertex colours, painted canvas cards, the ink pass
// outlines everything): the SPACE set (star dome, Earth with a sleepy face, Sun + orbit, seesaw, atom, the ring of jumpers with
// their push arrows), the downstairs ROOM, and the street props (8 BILLION banner, landing dust). Story props are driven by stage().fx.
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {lookColor, lookToon} from '../../engine/look/look';
import {drawWallpaper, drawWood} from '../../engine/look/draw';
import {EARTH, EARTH_R, SUN, SEESAW, ATOM, DOME_R, ROOM, LAMP, type V3} from './jump_data';

const INK = '#241726', FONT = '"Archivo Black", Impact, sans-serif';
const BOX = new THREE.BoxGeometry(1, 1, 1), PLANE = new THREE.PlaneGeometry(1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 16), SPH = new THREE.SphereGeometry(1, 20, 14);
const CONE = new THREE.ConeGeometry(1, 1, 12);
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pop = (t: number) => { t = cl(t); return t < 1 ? 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2) : 1; };
const CARDS = new Map<string, THREE.CanvasTexture>();
function card(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  let t = CARDS.get(key); if (t) return t;
  const c = cv(w, h), g = c.getContext('2d')!; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; draw(g, w, h); t = tex(c); CARDS.set(key, t); return t;
}
const fit = (g: CanvasRenderingContext2D, t: string, maxW: number, size: number) => { let s = size; g.font = `900 ${s}px ${FONT}`; while (g.measureText(t).width > maxW && s > 8) { s -= 2; g.font = `900 ${s}px ${FONT}`; } return s; };
const MAT = new Map<string, THREE.Material>();
const tm = (t: THREE.Texture, key: string, transparent = false) => { let m = MAT.get(key); if (!m) { m = lookToon({map: t, side: THREE.DoubleSide, transparent, alphaTest: transparent ? 0.05 : 0}); MAT.set(key, m); } return m; };
const cm = (c: string) => { let m = MAT.get('c' + c); if (!m) { m = lookToon({color: c}); MAT.set('c' + c, m); } return m; };
const bm = (c: string) => { let m = MAT.get('b' + c); if (!m) { m = new THREE.MeshBasicMaterial({color: lookColor(c), fog: false}); MAT.set('b' + c, m); } return m; };

// ---------------- merged vertex-colour builder ----------------
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color(), _up = new THREE.Vector3(0, 1, 0);
class Build {
  B: Record<string, THREE.BufferGeometry[]> = {};
  addM(k: string, geo: THREE.BufferGeometry, col: string, m: THREE.Matrix4) {
    const c = (geo.index ? geo.toNonIndexed() : geo.clone()); c.applyMatrix4(m); const n = c.attributes.position.count, A = new Float32Array(n * 3); _c.copy(lookColor(col));
    for (let i = 0; i < n; i++) A.set([_c.r, _c.g, _c.b], i * 3); c.setAttribute('color', new THREE.BufferAttribute(A, 3));
    if (c.attributes.uv1) c.deleteAttribute('uv1');
    (this.B[k] ??= []).push(c);
  }
  add(k: string, geo: THREE.BufferGeometry, col: string, p: V3, s: V3, r: V3 = [0, 0, 0]) { _m.compose(new THREE.Vector3(...p), _q.setFromEuler(_e.set(...r)), new THREE.Vector3(...s)); this.addM(k, geo, col, _m); }
  box(k: string, col: string, p: V3, s: V3, r?: V3) { this.add(k, BOX, col, p, s, r); }
  beam(k: string, col: string, a: THREE.Vector3, b: THREE.Vector3, t: number) {
    const d = b.clone().sub(a), L = d.length(); if (L < 1e-5) return;
    _m.compose(a.clone().lerp(b, 0.5), _q.setFromUnitVectors(_up, d.normalize()), new THREE.Vector3(t, L, t)); this.addM(k, CYL, col, _m);
  }
  meshes(mats: Record<string, THREE.Material>, shadow = true) {
    return Object.entries(this.B).map(([k, list]) => { const m = new THREE.Mesh(mergeGeometries(list)!, mats[k]); m.castShadow = shadow; m.receiveShadow = true; m.frustumCulled = false; return m; });
  }
}

// ---------------- textures ----------------
const starTex = () => card('stars', 2048, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b0f2e'); gr.addColorStop(0.5, '#1b1f52'); gr.addColorStop(1, '#0b0f2e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.25 + r() * 0.5), rad = 140 + r() * 220, n = g.createRadialGradient(x, y, 0, x, y, rad);   // soft nebula puffs
    n.addColorStop(0, ['rgba(120,90,200,.28)', 'rgba(60,120,200,.25)', 'rgba(200,90,160,.2)'][i % 3]); n.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = n; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 1400; i++) { const x = r() * w, y = r() * h, b = r(); g.fillStyle = `rgba(255,${235 + b * 20},${200 + b * 55},${0.35 + b * 0.65})`; const z = b > 0.93 ? 3.2 : b > 0.7 ? 2 : 1.2; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; for (let i = 0; i < 30; i++) { const x = r() * w, y = r() * h; g.fillRect(x - 6, y - 0.8, 12, 1.6); g.fillRect(x - 0.8, y - 6, 1.6, 12); }   // twinkles
});
/** a simple cartoon Earth: ocean, chunky continents with darker coasts, ice caps (equirect, u = longitude) */
const earthTex = () => card('earth', 1024, 512, (g, w, h) => {
  g.fillStyle = '#2f7fd0'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3d8fe0'; for (let y = 40; y < h; y += 46) g.fillRect(0, y, w, 6);   // light ocean bands
  const blob = (pts: [number, number][], col: string) => { g.fillStyle = col; g.strokeStyle = '#2a6a3a'; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => { const X = x * w, Y = y * h; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); g.stroke(); };
  const G = '#5fb85a', T = '#d8b46a';
  blob([[0.08, 0.22], [0.2, 0.16], [0.3, 0.22], [0.27, 0.36], [0.22, 0.42], [0.2, 0.5], [0.16, 0.44], [0.1, 0.38], [0.06, 0.3]], G);   // N America
  blob([[0.2, 0.52], [0.27, 0.55], [0.3, 0.64], [0.26, 0.8], [0.22, 0.84], [0.21, 0.7], [0.19, 0.6]], G);                           // S America
  blob([[0.46, 0.2], [0.56, 0.16], [0.7, 0.18], [0.84, 0.22], [0.86, 0.32], [0.76, 0.4], [0.68, 0.44], [0.6, 0.38], [0.5, 0.36], [0.45, 0.3]], G);   // Eurasia
  blob([[0.47, 0.4], [0.56, 0.4], [0.6, 0.5], [0.57, 0.66], [0.52, 0.72], [0.5, 0.6], [0.45, 0.5]], T);                              // Africa
  blob([[0.78, 0.62], [0.87, 0.6], [0.9, 0.7], [0.84, 0.74], [0.77, 0.7]], T);                                                          // Australia
  blob([[0.34, 0.1], [0.4, 0.08], [0.42, 0.16], [0.36, 0.18]], '#eef4f8');                                                              // Greenland
  g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, 26); g.fillRect(0, h - 34, w, 34);   // ice caps
  g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, s] of [[0.15, 0.3, 1], [0.62, 0.27, 1.2], [0.35, 0.58, 0.9], [0.9, 0.45, 1], [0.52, 0.8, 0.8]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x * w + k * 22 * s, y * h - Math.sin(k / 3 * Math.PI) * 9 * s, 26 * s, 12 * s, 0, 0, 7); g.fill(); }
});
const plaque = (key: string, lines: [string, string, number][], bg = '#fff6df', W = 768, H = 384) => card('pl:' + key, W, H, (g, w, h) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineWidth = 14; g.strokeStyle = INK; g.strokeRect(7, 7, w - 14, h - 14);
  const n = lines.length; lines.forEach(([t, col, size], i) => { g.fillStyle = col; fit(g, t, w - 70, size); g.fillText(t, w / 2, h * (i + 0.5) / n + 4); });
});
const stampTex = (t: string) => card('stamp:' + t, 640, 300, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#d0202a'; g.fillStyle = '#d0202a'; g.lineWidth = 22; const r = 30;
  g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, r); g.stroke(); fit(g, t, w - 110, 190); g.fillText(t, w / 2, h / 2 + 8);
});
const faceTex = () => card('face', 512, 384, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 22;
  for (const x of [150, 362]) { g.beginPath(); g.arc(x, 130, 62, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }   // closed eyes
  g.fillStyle = 'rgba(255,120,140,.55)'; for (const x of [96, 416]) { g.beginPath(); g.ellipse(x, 236, 50, 30, 0, 0, 7); g.fill(); }   // blush
  g.beginPath(); g.arc(256, 230, 66, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();   // little smile
});
const zTex = () => card('zzz', 256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 16; fit(g, 'Z', 220, 220); g.strokeText('Z', w / 2, h / 2 + 10); g.fillText('Z', w / 2, h / 2 + 10); });
const crackTex = () => card('crack', 512, 512, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.strokeStyle = '#3a2e2a'; g.lineCap = 'round'; g.lineJoin = 'round';
  const br = (x: number, y: number, a: number, L: number, lw: number, d: number) => { if (d > 4 || L < 14) return; const x2 = x + Math.cos(a) * L, y2 = y + Math.sin(a) * L; g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    br(x2, y2, a + 0.5, L * 0.7, lw * 0.7, d + 1); br(x2, y2, a - 0.6, L * 0.62, lw * 0.7, d + 1); };
  for (let i = 0; i < 6; i++) br(w / 2, h / 2, i * Math.PI / 3 + 0.3, 70, 12, 0);
});
const bannerTex = () => card('banner8b', 1024, 300, (g, w, h) => {
  g.fillStyle = '#f6e7b4'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0392b'; g.fillRect(0, 0, w, 34); g.fillRect(0, h - 34, w, 34);
  g.lineWidth = 12; g.strokeStyle = INK; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#1f3b8a'; fit(g, '8,000,000,000 JUMPERS', w - 90, 120); g.fillText('8,000,000,000 JUMPERS', w / 2, h / 2 + 6);
});

// ---------------- SPACE ----------------
/** one tiny cartoon jumper (body capsule + white ball head), unit = 1 m tall, feet at the origin, standing along +y */
function tinyPerson(b: Build, m: THREE.Matrix4, col: string) {
  const at = (p: V3, s: V3) => { const mm = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion(), new THREE.Vector3(...s)); return m.clone().multiply(mm); };
  b.addM('tiny', CYL, col, at([0, 0.36, 0], [0.16, 0.42, 0.16])); b.addM('tiny', SPH, col, at([0, 0.57, 0], [0.16, 0.06, 0.16]));
  b.addM('tiny', CYL, '#3a3550', at([-0.07, 0.08, 0], [0.05, 0.18, 0.05])); b.addM('tiny', CYL, '#3a3550', at([0.07, 0.08, 0], [0.05, 0.18, 0.05]));
  b.addM('tinyH', SPH, '#fbf6ee', at([0, 0.8, 0], [0.17, 0.17, 0.17]));
  b.addM('tiny', CYL, col, at([-0.2, 0.62, 0], [0.04, 0.3, 0.04])); b.addM('tiny', CYL, col, at([0.2, 0.62, 0], [0.04, 0.3, 0.04]));   // arms up (cheer)
}
const TINY_COLS = ['#c0392b', '#2f6fb0', '#e0a030', '#3f8a4a', '#8a4fb0', '#d0603a'];
export const RING_N = 14;

export type SpaceFx = {spin?: number; wobble?: number; nope?: number; seesaw?: number; tons?: number; atom?: number; atomCard?: number; ring?: number; arrows?: number; zero?: number; sleep?: number; zf?: number};

export const Space: React.FC<{fx: SpaceFx; f: number}> = ({fx, f}) => {
  const out = useMemo(() => {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(DOME_R, 48, 24), new THREE.MeshBasicMaterial({map: starTex(), side: THREE.BackSide, fog: false}));
    dome.position.set(EARTH[0] + 12, EARTH[1], EARTH[2]); dome.frustumCulled = false;
    const earthMat = lookToon({map: earthTex()});
    // orbit dashes around the Sun through the Earth (y = Earth's y)
    const ob = new Build(), R = Math.hypot(EARTH[0] - SUN[0], EARTH[2] - SUN[2]);
    for (let i = 0; i < 120; i += 2) { const a0 = i / 120 * Math.PI * 2, a1 = (i + 1) / 120 * Math.PI * 2;
      ob.beam('dash', '#9fb6ff', new THREE.Vector3(SUN[0] + Math.cos(a0) * R, EARTH[1], SUN[2] + Math.sin(a0) * R), new THREE.Vector3(SUN[0] + Math.cos(a1) * R, EARTH[1], SUN[2] + Math.sin(a1) * R), 0.07); }
    const orbit = ob.meshes({dash: new THREE.MeshBasicMaterial({vertexColors: true, fog: false})}, false);
    // the seesaw: fulcrum + plank (built level; the group tilts it), mini Earth on the left end, a pinch of tiny people on the right end
    const sb = new Build();
    sb.add('col', CONE, '#c9a24a', [0, -0.75, 0], [0.7, 1.5, 0.7]); sb.box('col', '#8a5a3a', [0, 0.02, 0], [6.2, 0.16, 0.9]);
    for (const x of [-3.0, 3.0]) sb.box('col', '#6a4028', [x, 0.12, 0], [0.12, 0.1, 0.9]);
    for (let i = 0; i < 5; i++) tinyPerson(sb, new THREE.Matrix4().compose(new THREE.Vector3(2.4 + (i % 3) * 0.16, 0.1, (i - 2) * 0.17), new THREE.Quaternion(), new THREE.Vector3(0.28, 0.28, 0.28)), TINY_COLS[i]);
    const seesaw = sb.meshes({col: lookToon({vertexColors: true}), tiny: lookToon({vertexColors: true}), tinyH: lookToon({vertexColors: true})});
    // the ring of jumpers standing all around the Earth (in the plane facing the camera)
    const rb = new Build();
    for (let i = 0; i < RING_N; i++) { const a = i / RING_N * Math.PI * 2 + 0.11, u = new THREE.Vector3(Math.cos(a), Math.sin(a), 0);
      tinyPerson(rb, new THREE.Matrix4().compose(u.clone().multiplyScalar(EARTH_R - 0.03), new THREE.Quaternion().setFromUnitVectors(_up, u), new THREE.Vector3(0.62, 0.62, 0.62)), TINY_COLS[i % TINY_COLS.length]); }
    const ring = rb.meshes({tiny: lookToon({vertexColors: true}), tinyH: lookToon({vertexColors: true})});
    return {dome, earthMat, orbit, seesaw, ring};
  }, []);
  const t = f / 30, wob = (fx.wobble ?? 0) * 0.06 * Math.sin(t * 38);
  const sleep = fx.sleep ?? 0, ss = fx.seesaw ?? 0;
  return (<group>
    <primitive object={out.dome} />
    {out.orbit.map((o, i) => <primitive key={'o' + i} object={o} />)}
    {/* the Sun */}
    <mesh geometry={SPH} material={bm('#ffd54a')} position={SUN} scale={3.2} />
    <mesh geometry={SPH} material={bm('#fff3b0')} position={SUN} scale={2.6} />
    {/* the Earth (spins; frozen for the ring of jumpers) */}
    <group position={[EARTH[0] + wob, EARTH[1], EARTH[2]]}>
      <mesh geometry={SPH} material={out.earthMat} scale={EARTH_R} rotation={[0.25, (fx.spin ?? 0), 0]} castShadow receiveShadow />
      {(fx.ring ?? 0) > 0 && <group scale={pop(fx.ring!)}>{out.ring.map((o, i) => <primitive key={'r' + i} object={o} />)}</group>}
      {Array.from({length: RING_N}, (_, i) => { const k = cl((fx.arrows ?? 0) * RING_N * 1.15 - i * 1.15); if (k <= 0) return null;
        const a = i / RING_N * Math.PI * 2 + 0.11 + Math.PI / RING_N, r0 = EARTH_R + 1.05, pr = EARTH_R + 0.35 + 0.12 * Math.sin(t * 9 + i);
        return <group key={'a' + i} rotation={[0, 0, a - Math.PI / 2]} scale={pop(k)}>
          <mesh geometry={CYL} material={cm('#e0302a')} position={[0, (r0 + pr) / 2 + 0.12, 0.2]} scale={[0.07, r0 - pr, 0.07]} />
          <mesh geometry={CONE} material={cm('#e0302a')} position={[0, pr, 0.2]} rotation={[Math.PI, 0, 0]} scale={[0.2, 0.34, 0.2]} />
        </group>; })}
      {sleep > 0 && <mesh geometry={PLANE} material={tm(faceTex(), 'face', true)} position={[0, -0.05, EARTH_R + 0.06]} scale={[1.9 * pop(sleep), 1.42 * pop(sleep), 1]} />}
      {sleep > 0 && [0, 1, 2].map((i) => { const ph = ((fx.zf ?? 0) * 0.6 + i / 3) % 1;
        return <mesh key={'z' + i} geometry={PLANE} material={tm(zTex(), 'z', true)} position={[1.3 + ph * 1.4, 1.6 + ph * 1.7, EARTH_R * 0.6]} rotation={[0, 0, 0.25]} scale={(0.35 + ph * 0.45) * pop(sleep * 2)} />; })}
    </group>
    {(fx.nope ?? 0) > 0 && <mesh geometry={PLANE} material={tm(stampTex('NOPE'), 'nope', true)} position={[EARTH[0] + 0.1, EARTH[1] + 0.2, EARTH[2] + EARTH_R + 1.2]} rotation={[0, 0, -0.18]} scale={[3.4 * (2.2 - 1.2 * pop(fx.nope!)), 1.6 * (2.2 - 1.2 * pop(fx.nope!)), 1]} />}
    {(fx.zero ?? 0) > 0 && <mesh geometry={PLANE} material={tm(plaque('zero', [['TOTAL PUSH', INK, 70], ['= ZERO', '#c0392b', 130]], '#fff6df', 768, 384), 'zero')} position={[EARTH[0], EARTH[1] + EARTH_R + 1.95, EARTH[2] + 1.0]} scale={[2.6 * pop(fx.zero!), 1.3 * pop(fx.zero!), 1]} />}
    {/* the seesaw: the Earth's end slams down */}
    {ss > 0 && <group position={SEESAW} scale={pop(ss)} rotation={[0, 0, 0.36 * Math.min(1, ss * 1.4)]}>
      {out.seesaw.map((o, i) => <primitive key={'s' + i} object={o} />)}
      <mesh geometry={SPH} material={out.earthMat} position={[-2.25, 0.95, 0]} scale={0.85} rotation={[0.25, (fx.spin ?? 0), 0]} castShadow />
    </group>}
    {(fx.tons ?? 0) > 0 && <mesh geometry={PLANE} material={tm(plaque('tons', [['EARTH IS', INK, 76], ['10,000,000,000,000 x', '#c0392b', 96], ['HEAVIER THAN ALL OF US', INK, 64]], '#fff6df', 1024, 512), 'tons')}
      position={[SEESAW[0], SEESAW[1] + 2.5, SEESAW[2] + 0.4]} scale={[4.0 * pop(fx.tons!), 2.0 * pop(fx.tons!), 1]} />}
    {/* the atom */}
    {(fx.atom ?? 0) > 0 && <group position={ATOM} scale={pop(fx.atom!)}>
      {[[0, 0, 0], [0.22, 0.1, 0.05], [-0.18, 0.14, -0.06], [0.05, -0.2, 0.1], [-0.1, -0.08, 0.2], [0.12, 0.2, -0.16]].map((p, i) =>
        <mesh key={'n' + i} geometry={SPH} material={cm(i % 2 ? '#2f6fb0' : '#d0303a')} position={p as V3} scale={0.2} />)}
      {[0, 1, 2].map((i) => <group key={'e' + i} rotation={[0, 0, i * Math.PI / 3]}>
        <mesh material={cm('#9fb6ff')} scale={[1, 0.38, 1]}><torusGeometry args={[1.3, 0.035, 8, 64]} /></mesh>
        <mesh geometry={SPH} material={cm('#ffd54a')} position={[1.3 * Math.cos(t * 4 + i * 2.1), 0.38 * 1.3 * Math.sin(t * 4 + i * 2.1), 0]} scale={0.12} />
      </group>)}
    </group>}
    {(fx.atomCard ?? 0) > 0 && <mesh geometry={PLANE} material={tm(plaque('atomc', [['EARTH MOVES', INK, 84], ['LESS THAN THIS', '#c0392b', 96]], '#fff6df', 768, 384), 'atomc')}
      position={[ATOM[0], ATOM[1] + 2.05, ATOM[2] + 0.3]} scale={[2.6 * pop(fx.atomCard!), 1.3 * pop(fx.atomCard!), 1]} />}
  </group>);
};

// ---------------- the downstairs ROOM ----------------
export type RoomFx = {swing?: number; crack?: number; flakes?: number; tilt?: number};
export const Room: React.FC<{fx: RoomFx; f: number}> = ({fx, f}) => {
  const out = useMemo(() => {
    const b = new Build(), {x0, x1, z1, h} = ROOM, cx = (x0 + x1) / 2;
    const paper = drawWallpaper((x1 - x0) / 3.6 * 1.333); paper.wrapS = THREE.RepeatWrapping;
    b.box('floor', '#b98a58', [cx, -0.02, z1 / 2], [x1 - x0, 0.04, z1]);
    b.box('col', '#7a3a3a', [cx, 0.006, 2.9], [3.2, 0.012, 2.2]); b.box('col', '#d8b46a', [cx, 0.013, 2.9], [2.9, 0.004, 1.9]); b.box('col', '#7a3a3a', [cx, 0.016, 2.9], [2.7, 0.004, 1.7]);   // rug
    b.box('col', '#e6d6b8', [x0 - 0.15, h / 2, z1 / 2], [0.3, h, z1]); b.box('col', '#e6d6b8', [x1 + 0.15, h / 2, z1 / 2], [0.3, h, z1]);
    b.box('col', '#f6f0e4', [cx, h + 0.06, z1 / 2], [x1 - x0 + 0.6, 0.12, z1]);   // ceiling
    b.box('col', '#f4ead6', [cx, h - 0.08, 0.07], [x1 - x0, 0.16, 0.14]);          // crown moulding
    // armchair
    const [nx, , nz] = [103.0, 0, 2.6];
    b.box('col', '#3f6a8a', [nx, 0.3, nz - 0.02], [0.95, 0.36, 0.78]); b.box('col', '#3f6a8a', [nx, 0.82, nz - 0.4], [0.95, 0.9, 0.2]);
    for (const e of [-1, 1]) b.box('col', '#36607e', [nx + e * 0.52, 0.55, nz - 0.05], [0.16, 0.5, 0.8]);
    // side table + radio, a window with a city view, a bookshelf
    b.box('col', '#6a4028', [104.6, 0.55, 2.2], [0.5, 0.06, 0.45]); b.box('col', '#5a3420', [104.6, 0.27, 2.2], [0.06, 0.5, 0.06]);
    b.box('col', '#8a5a3a', [104.6, 0.75, 2.15], [0.36, 0.34, 0.2]); b.box('col', '#e6c88a', [104.6, 0.76, 2.26], [0.24, 0.18, 0.01]);
    b.box('col', '#f4ead6', [101.2, 1.65, 0.05], [1.3, 1.5, 0.1]); b.box('sky', '#9cc8f0', [101.2, 1.65, 0.11], [1.1, 1.3, 0.02]);
    b.box('col', '#f4ead6', [101.2, 1.65, 0.13], [0.06, 1.3, 0.03]); b.box('col', '#f4ead6', [101.2, 1.65, 0.13], [1.1, 0.06, 0.03]);
    b.box('col', '#6a4028', [105.3, 1.0, 0.25], [0.9, 2.0, 0.4]);
    for (let s = 0; s < 4; s++) for (let k = 0; k < 6; k++) b.box('col', ['#c0392b', '#2f6fb0', '#e0a030', '#3f8a4a', '#8a4fb0', '#d0603a'][(s + k) % 6], [104.98 + k * 0.12, 0.3 + s * 0.48, 0.42], [0.09, 0.34, 0.25]);
    const mats: Record<string, THREE.Material> = {col: lookToon({vertexColors: true}), sky: new THREE.MeshBasicMaterial({vertexColors: true}), floor: lookToon({map: drawWood('#b98a58', {planks: 6, seed: 3}), vertexColors: true})};
    const meshes: THREE.Object3D[] = b.meshes(mats);
    { const m = new THREE.Mesh(PLANE, lookToon({map: paper})); m.position.set(cx, h / 2, 0.0); m.scale.set(x1 - x0, h, 1); m.receiveShadow = true; meshes.push(m); }
    return meshes;
  }, []);
  const t = f / 30, sw = (fx.swing ?? 0) * 0.45 * Math.sin(t * 7.5), cr = fx.crack ?? 0, fl = fx.flakes ?? 0;
  return (<group>
    {out.map((o, i) => <primitive key={i} object={o} />)}
    {/* the hanging lamp swings */}
    <group position={LAMP} rotation={[sw * 0.4, 0, sw]}>
      <mesh geometry={CYL} material={cm('#3a3550')} position={[0, -0.35, 0]} scale={[0.012, 0.7, 0.012]} />
      <mesh geometry={CONE} material={cm('#e0a030')} position={[0, -0.8, 0]} scale={[0.32, 0.26, 0.32]} />
      <mesh geometry={SPH} material={bm('#fff2c8')} position={[0, -0.92, 0]} scale={0.09} />
    </group>
    {/* a framed picture knocked crooked */}
    <group position={[102.4, 1.85, 0.05]} rotation={[0, 0, (fx.tilt ?? 0) * 0.28]}>
      <mesh geometry={BOX} material={cm('#c9a24a')} scale={[0.7, 0.55, 0.04]} /><mesh geometry={BOX} material={cm('#5f9a6a')} position={[0, 0, 0.022]} scale={[0.58, 0.43, 0.01]} />
    </group>
    {/* the ceiling crack spreading over the chair */}
    {cr > 0 && <mesh geometry={PLANE} material={tm(crackTex(), 'crack', true)} position={[103.0, ROOM.h - 0.005, 2.7]} rotation={[Math.PI / 2, 0, 0]} scale={1.6 * pop(cr)} />}
    {/* plaster flakes */}
    {fl > 0 && Array.from({length: 14}, (_, i) => { const y = ROOM.h - 0.05 - (fl * 2.6 + (i % 5) * 0.11) * (0.7 + (i % 3) * 0.25); if (y < 0.05) return null;
      return <mesh key={'f' + i} geometry={BOX} material={cm('#e8e0d0')} position={[(i % 2 ? 102.15 : 103.55) + (i * 0.37) % 0.4, y, 1.9 + (i * 0.53) % 0.5]} rotation={[i, t * 3 + i, i * 2]} scale={0.025 + (i % 3) * 0.01} />; })}
  </group>);
};

// ---------------- street props ----------------
export type StreetFx = {banner?: number; dust?: number; dustAt?: V3[]};
export const StreetProps: React.FC<{fx: StreetFx}> = ({fx}) => {
  const d = fx.dust ?? 0;
  return (<>
    {(fx.banner ?? 0) > 0 && <group position={[-6.5, 6.4 - 1.2 * (1 - pop(fx.banner!)), 13.2]} rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={PLANE} material={tm(bannerTex(), 'banner')} scale={[7.2, 2.1, 1]} />
      {[-3.6, 3.6].map((x) => <mesh key={x} geometry={CYL} material={cm('#3a3550')} position={[x, 2.0, 0]} scale={[0.02, 4, 0.02]} />)}
    </group>}
    {d > 0 && d < 1 && fx.dustAt?.map((p, i) => <group key={'d' + i} position={p}>
      {[0, 1, 2, 3].map((k) => { const a = k * Math.PI / 2 + i, r = 0.25 + d * 0.7;
        return <mesh key={k} geometry={SPH} position={[Math.cos(a) * r, 0.1 + d * 0.15, Math.sin(a) * r]} scale={0.1 + d * 0.14}
          material={dustMat(1 - d)} />; })}
    </group>)}
  </>);
};
const DUST: THREE.MeshBasicMaterial[] = [];
const dustMat = (o: number) => { const i = Math.max(0, Math.min(9, Math.round(o * 9))); if (!DUST[i]) DUST[i] = new THREE.MeshBasicMaterial({color: lookColor('#e8dcc4'), transparent: true, opacity: i / 9 * 0.6, depthWrite: false}); return DUST[i]; };
