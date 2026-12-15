// STAGE - "Raw or boiled egg": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location (the kitchen): the hero behind the island, two eggs on the island top. Egg spin angles are integrated from
// angular-speed schedules so every spin is continuous frame to frame (no pops).
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {EggFx} from './egg';
import {KID, FACE, EGG_A, EGG_B, EGG_R} from './egg_data';
export {TOTAL, shotAt};
export type Fx = {egg: EggFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);

// ---- spin schedules (rad/s at frame f) ----
const SPIN = () => w('spin', 'Spin');
const TAP_A = () => w('tap', 'tap') + 2, TAP_B = () => w('tap', 'stop') + 1, LET = () => w('tap', 'let');
const AGAIN = () => w('again', 'starts');
const FAST = () => w('twist', 'spin'), STAND = () => w('stand', 'stands') - 3;
function omegaA(f: number) {
  if (f < SPIN()) return 0;
  if (f < TAP_A()) return 10 * sm(k01(f, SPIN(), SPIN() + 8));
  if (f < FAST()) return 0;
  return 24 * sm(k01(f, FAST(), FAST() + 10));
}
function omegaB(f: number) {
  if (f < SPIN()) return 0;
  if (f < TAP_B()) return 10 * sm(k01(f, SPIN(), SPIN() + 8));
  if (f < AGAIN()) return 0;
  const up = 6 * sm(k01(f, AGAIN(), AGAIN() + 12)), dec = k01(f, w('raw', "That's"), w('twist', 'And') + 20);
  return up * (1 - 0.75 * dec);
}
/** the yolk / liquid inside B: it never stops while the shell is held */
function omegaY(f: number) {
  if (f < SPIN()) return 0;
  if (f < TAP_B()) return omegaB(f);
  return Math.max(omegaB(f) * 1.25, 7 * (1 - 0.6 * k01(f, TAP_B(), AGAIN() + 30)));
}
let CUM: {a: number[]; b: number[]; y: number[]} | null = null;
function cum() {
  if (CUM) return CUM;
  const a = [0], b = [0], y = [0];
  for (let f = 1; f <= TOTAL + 2; f++) { a.push(a[f - 1] + omegaA(f) / 30); b.push(b[f - 1] + omegaB(f) / 30); y.push(y[f - 1] + omegaY(f) / 30); }
  return (CUM = {a, b, y});
}
const EGGS_LOOK: V3 = [(EGG_A[0] + EGG_B[0]) / 2, EGG_A[1], EGG_A[2]];

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, C = cum();
  // the renderer may sample fractional frames (motion blur / smoothing): interpolate the integrated angles
  const fc = Math.max(0, Math.min(C.a.length - 1.001, f)), i0 = Math.floor(fc), u = fc - i0;
  const lerpA = (A: number[]) => A[i0] + (A[i0 + 1] - A[i0]) * u;
  const tilt = sm(k01(f, STAND(), STAND() + 22));
  const fx: Fx = {egg: {t, pa: EGG_A, pb: EGG_B, face: FACE,
    a: {ang: lerpA(C.a), tilt, lines: Math.min(1, omegaA(f) / 10), wob: tilt > 0 && tilt < 1 ? 0.6 * Math.sin(Math.PI * tilt) : 0},
    b: {ang: lerpA(C.b) + 0.6, lines: Math.min(1, omegaB(f) / 9), wob: f >= AGAIN() ? 0.9 * Math.min(1, omegaB(f) / 4) : 0.25 * Math.min(1, omegaB(f) / 10), yolk: lerpA(C.y)}}};
  const e = fx.egg;
  // ---- the hero ----
  const list: [number, any, any][] = [[0, 'present', 'happy'], [w('ask', 'Can') - 3, 'shrug', 'smug'], [w('spin', 'Spin') - 4, 'point', 'grin'],
    [w('tap', 'Then') - 2, 'idle', 'happy'], [w('still', 'This') - 2, 'point', 'neutral'], [w('again', 'starts') - 2, 'bounce', 'shock'],
    [w('why', 'Why') - 3, 'think', 'surprised'], [w('inside', 'The') - 2, 'think', 'happy'], [w('raw', "That's") - 3, 'point', 'grin'],
    [w('twist', 'And') - 2, 'present', 'smug'], [w('stand', 'stands') - 2, 'cheer', 'grin'], [w('end', 'Try') - 2, 'wink', 'wink']];
  const lookCam = name === 'hook' || name === 'ask' || name === 'why' || name === 'raw' || name === 'end';
  P.push({who: 'youngman', p: KID, ...seq(f, list), seed: 1.7, gaze: lookCam ? 'cam' : EGGS_LOOK});
  // ---- cards + props ----
  if (name === 'hook') { e.qA = k01(f, 2, 9); e.qB = k01(f, w('hook', 'boiled') - 2, w('hook', 'boiled') + 6); }
  if (name === 'ask') { e.qA = 1; e.qB = 1; e.crack = k01(f, w('ask', 'cracking'), w('ask', 'cracking') + 7); }
  if (name === 'tap') {
    // finger: down on A (tap), lift, over to B, down on B (stop), lift on "let go"
    const dA = k01(f, TAP_A() - 5, TAP_A()) * (1 - k01(f, TAP_A() + 6, TAP_A() + 10));
    const dB = k01(f, TAP_B() - 5, TAP_B()) * (1 - k01(f, LET(), LET() + 6));
    const onB = f >= TAP_A() + 10;
    const xa = EGG_A[0], xb = EGG_B[0], mv = sm(k01(f, TAP_A() + 8, TAP_B() - 5));
    e.finger = {x: onB ? xa + (xb - xa) * mv : xa, z: EGG_A[2], down: Math.max(onB ? dB : dA, f > TAP_A() + 6 && f < TAP_B() ? 0.25 : 0), y0: EGG_A[1] + EGG_R.b};
  }
  if (name === 'still') e.stopped = k01(f, w('still', 'dead') - 2, w('still', 'dead') + 6);
  if (name === 'again') e.again = k01(f, w('again', 'again') - 2, w('again', 'again') + 6);
  if (name === 'why') e.huh = k01(f, w('why', 'Why') - 1, w('why', 'Why') + 5);
  if (name === 'inside' || name === 'drag') e.b.xray = name === 'inside' ? k01(f, w('inside', 'liquid') - 2, w('inside', 'liquid') + 8) : 1;
  if (name === 'drag') e.b.swirl = k01(f, w('drag', 'drags') - 2, w('drag', 'drags') + 6);
  if (name === 'raw') { e.tagRaw = k01(f, w('raw', 'raw') - 2, w('raw', 'raw') + 6); e.tagBoiled = k01(f, w('raw', 'egg') + 2, w('raw', 'egg') + 9); }
  if (name === 'stand') e.y2002 = k01(f, w('stand', 'end') - 2, w('stand', 'end') + 7);
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
