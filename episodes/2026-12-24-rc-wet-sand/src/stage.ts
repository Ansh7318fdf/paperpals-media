// STAGE - "How did Egyptians move giant statues? Wet sand.": who / what is where per frame (frame f = voice time f / 30).
// hook: an explorer (goldman, khaki) at the tomb wall points at the painting: 4,000 YEARS OLD, SECRET TRICK?. pour: the desert, a
// statue on a sled, 8 haulers on two ropes, a man (chacha) on the sled front pours water from a jar: WATER!. ritual: an old
// Egyptologist (magee) at the painting shrugs: JUST A RITUAL?. test: the lab, a physicist (youngwoman) with a sand tray, a mini
// sled and a pull-force dial: 2014 TEST. dry: the haulers strain, the runners push up a pile of sand, dust: DRY SAND, STUCK!.
// wet: water poured, the sand darkens, the pile flattens, the sled glides: WET SAND, FIRM!. half: the dial drops to half:
// HALF THE FORCE. end: only 4 haulers pull the same statue easily: HALF THE CREW, SAME STATUE.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {jarNode, type SandFx} from './sand';
import {PAINT, EXPLORER, EXPERT, X0, SLED_Z, ROW_Z, SLED_TOP, TABLE, SCI, METER} from './sand_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {sx: SandFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const ROW0 = ['gramin1', 'gramin3', 'gramin5', 'lalbihari'] as const, ROW1 = ['gramin2', 'gramin4', 'gramin6', 'babu'] as const;

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, extra: string[] = [];
  const fx: Fx = {sx: {t}}; const e = fx.sx;
  const sway = (s: number) => 0.015 * Math.sin(t * 1.8 + s);
  /** haulers: n per rope row, walking (pace) toward -x in side view; strain = lean + jitter */
  const haul = (X: number, n: number, pace: number, expr: any, strain: number, act: any = 'pull') => {
    const ropes: [number, number][] = [];
    for (let r = 0; r < 2; r++) { const names = r ? ROW1 : ROW0;
      for (let i = 0; i < n; i++) { const x = X - 2.3 - i * 0.72 - r * 0.32 + 0.012 * strain * Math.sin(t * 9 + i * 1.7 + r);
        P.push({who: names[i] as any, p: [x, 0, ROW_Z[r]], act, expr, view: 'side', dir: -1, pace: pace * (0.92 + 0.12 * ((i + r) % 3) / 2), seed: 1.3 + i * 0.9 + r * 0.4, gaze: [x - 3, 1.0, ROW_Z[r]]});
        if (i === n - 1) ropes.push([x + 0.18, ROW_Z[r]]); } }
    e.ropes = ropes;
  };
  /** the pourer stands on the sled front, jar in hand */
  const pourer = (X: number, tilt: number, water: number, expr: any, act: any = 'point') => {
    P.push({who: 'chacha', p: [X - 0.82, SLED_TOP, SLED_Z], act, expr, view: 'side', dir: -1, seed: 4.4, gaze: [X - 2.5, 0.1, SLED_Z], handR: jarNode(tilt, water, t, 1.12)});
  };
  if (name === 'hook') {
    const el: [number, any, any][] = [[-20, 'present', 'surprised'], [w('hook', 'painting') - 3, 'point', 'grin'], [w('hook', 'trick') - 4, 'think', 'smirk'], [w('hook', 'statues') - 3, 'point', 'surprised']];
    const lean = 0.05 * sm(k01(f, 6, 18)) - 0.04 * sm(k01(f, w('hook', 'trick') - 4, w('hook', 'trick') + 4));
    P.push({who: 'goldman', p: [EXPLORER[0] - lean + sway(1), 0, EXPLORER[2]], ...seq(f, el), dir: -1, seed: 3.1, gaze: f < w('hook', 'trick') - 4 ? [PAINT[0], PAINT[1], PAINT[2]] : 'cam'});
    e.c4000 = on(f, 3, 8); e.trick = on(f, w('hook', 'trick') - 3, 7);
  } else if (name === 'pour') {
    const X = X0 + 0.25 - 0.25 * sm(k01(f, S('pour'), S('ritual')));
    e.sledX = X; e.jig = 0.5 * Math.sin(t * 13);
    haul(X, 4, 0.55, 'tired', 0.6);
    const tilt = 1.15 * sm(k01(f, w('pour', 'pours') - 8, w('pour', 'pours') + 4)), water = k01(f, w('pour', 'pours') - 2, w('pour', 'water'));
    const pl: [number, any, any][] = [[-20, 'point', 'neutral'], [w('pour', 'pours') - 8, 'point', 'happy']];
    pourer(X, tilt, water, seq(f, pl).expr);
    e.wet = k01(f, w('pour', 'pours') + 2, w('pour', 'sled') + 4); e.wetX = X - 1.65;
    e.waterCard = on(f, w('pour', 'water') - 3, 7);
  } else if (name === 'ritual') {
    const ml: [number, any, any][] = [[-20, 'talk', 'smug'], [w('ritual', 'experts') - 3, 'present', 'proud'], [w('ritual', 'ritual') - 4, 'shrug', 'smirk']];
    P.push({who: 'magee', p: [EXPERT[0] + sway(2) + 0.04 * sm(k01(f, S('ritual'), S('ritual') + 20)), 0.04 * hop(f, w('ritual', 'ritual') - 4, 9), EXPERT[2]], ...seq(f, ml), seed: 5.2,
      gaze: f < w('ritual', 'experts') - 3 ? [PAINT[0], PAINT[1], PAINT[2]] : 'cam'});
    e.ritual = on(f, w('ritual', 'ritual') - 3, 6);
  } else if (name === 'test' || name === 'half') {
    const test = name === 'test';
    const sl: [number, any, any][] = test
      ? [[-20, 'present', 'happy'], [w('test', 'physicists') - 3, 'point', 'grin'], [w('test', 'tested') - 3, 'think', 'smirk']]
      : [[-20, 'point', 'neutral'], [w('half', 'water') - 3, 'lookSide', 'surprised'], [w('half', 'half') - 3, 'cheer', 'grin']];
    P.push({who: 'youngwoman', p: [SCI[0] + sway(3), test ? 0 : 0.05 * hop(f, w('half', 'half') - 3, 9), SCI[2]], ...seq(f, sl), seed: 2.6,
      gaze: test ? (f < w('test', 'physicists') - 3 ? [TABLE[0], 0.9, TABLE[2]] : 'cam') : (f < w('half', 'half') - 3 ? [METER[0], 1.35, METER[2]] : 'cam')});
    const amp = test ? 0.16 : 0.26, sp = test ? 2.2 : 3.4;
    e.miniX = TABLE[0] - 0.05 + amp * Math.sin(t * sp);
    if (test) { e.test2014 = on(f, w('test', '2014') - 3, 7); e.needle = 4 + 88 * sm(k01(f, w('test', 'tested') - 8, w('test', 'tested') + 8)) + 3 * Math.sin(t * 9) * k01(f, w('test', 'tested'), w('test', 'tested') + 6); }
    else { const d = sm(k01(f, w('half', 'water') - 2, w('half', 'half'))); e.needle = 92 - 42 * d + 2.5 * Math.sin(t * 8) * (1 - d) + (d >= 1 ? 1.2 * Math.sin(t * 5) : 0);
      e.halfForce = on(f, w('half', 'half') - 3, 7); }
  } else if (name === 'dry') {
    const k = k01(f, S('dry'), S('wet')), X = X0 - 0.12 * sm(k);
    e.sledX = X; e.jig = Math.sin(t * 17) * 0.9;
    const ex = f < w('dry', 'pushes') - 3 ? 'tired' : 'rage';
    haul(X, 4, 0.42, ex, 1.0);
    e.pile = sm(k01(f, w('dry', 'sled') - 4, w('dry', 'pile') + 8)); e.dust = 1;
    e.dry = on(f, w('dry', 'dry') - 3, 7); e.stuck = on(f, w('dry', 'pile') - 2, 6);
  } else if (name === 'wet') {
    const g = sm(k01(f, w('wet', 'firm') - 6, S('half') + 10)), X = X0 - 0.12 - 0.85 * g;
    e.sledX = X; e.jig = 0.15 * Math.sin(t * 9);
    haul(X, 4, 0.45 + 0.55 * g, f < w('wet', 'firm') - 4 ? 'worried' : 'happy', 0.3 * (1 - g));
    pourer(X, 1.15, 1, 'happy');
    e.wet = 1; e.wetX = X - 1.65;
    e.pile = 1 - sm(k01(f, S('wet') + 4, w('wet', 'firm') + 2)); e.dust = 0.4 * (1 - g);
    e.wetCard = on(f, S('wet') + 2, 7); e.firm = on(f, w('wet', 'firm') - 3, 6);
  } else {
    const g = k01(f, S('end') - 6, S('end') + 90), X = X0 - 1.2 - 0.7 * g;
    e.sledX = X; e.jig = 0.1 * Math.sin(t * 8);
    haul(X, 2, 1.0, f < w('end', 'Same') - 3 ? 'happy' : 'grin', 0);
    pourer(X, 1.15, 1, 'happy');
    e.wet = 1; e.wetX = X - 1.65;
    e.halfCrew = on(f, w('end', 'workers') - 3, 7); e.same = on(f, w('end', 'Same') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
