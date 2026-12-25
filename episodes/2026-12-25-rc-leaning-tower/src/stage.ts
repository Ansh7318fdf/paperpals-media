// STAGE - "Why hasn't the Leaning Tower of Pisa fallen?": who / what is where per frame (frame f = voice time f / 30).
// hook: the piazza, a tourist (youngman) does the classic "holding the tower up" pose, his friend films: 800+ YEARS.
// why: low angle at the tower foot, a kid and his gran look up, the tower creaks: STILL STANDING?. soil: the cutaway exhibit, a
// medieval builder, the model tower grows to 3 storeys and tips into the soft soil: SOFT MUD, 5 YEARS IN. shut: the piazza,
// barriers drop in, the engineer stops the tourists: CLOSED!. fix: the cutaway, drill pipes under the high side, soil crumbs out,
// the model straightens: DIG HERE, 40 CM BACK. twist: the piazza, 4 quakes shake the lawn, the tower barely sways: THE TWIST,
// QUAKE #1-4, 4 BIG QUAKES. rock: the cutaway, the soil slice shakes, the model's top stays steady: SOFT SOIL, STAYS STEADY.
// end: golden piazza, tourists doing the pose: TILTED IT, SAVED IT.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {phoneNode, clipNode, hammerNode, type PisaFx} from './pisa';
import {TOWER, LEAN, PUSHER, FRIEND, KID, GRAN, ENG_SITE, CX, SOIL_TOP, ENG, SCI} from './pisa_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {px: PisaFx};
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
export const QUAKE_T = (): number[] => { const a = T('twist', 'saved') - 0.1; return [a, a + 0.42, a + 0.84, a + 1.26]; };

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, extra: string[] = [];
  const fx: Fx = {px: {t}}; const e = fx.px;
  const sway = (s: number) => 0.015 * Math.sin(t * 1.8 + s);
  const TW: V3 = [TOWER[0] + 0.6, 9, TOWER[2]];
  /** two tourists strolling across the back path (never frozen) */
  const strollers = () => {
    P.push({who: 'shopper', p: [-9 + 18 * ((t * 0.045 + 0.2) % 1), 0, -5.2], act: 'walk', expr: 'happy', view: 'side', dir: 1, pace: 0.7, seed: 7.1, bg: true});
    P.push({who: 'shopper2', p: [9 - 18 * ((t * 0.04 + 0.55) % 1), 0, -6.4], act: 'walk', expr: 'neutral', view: 'side', dir: -1, pace: 0.65, seed: 8.3, bg: true});
  };
  if (name === 'hook' || name === 'end') {
    const hook = name === 'hook';
    e.lean = LEAN; e.sway = 0;
    const strain = 0.03 * Math.sin(t * 6.5);
    const pl: [number, any, any][] = hook
      ? [[-20, 'push', 'grin'], [w('hook', 'leaned') - 3, 'push', 'rage'], [w('hook', '800') - 3, 'wink', 'wink'], [w('hook', 'years') - 2, 'push', 'grin']]
      : [[-20, 'push', 'grin'], [w('end', 'tilted') - 3, 'push', 'rage'], [w('end', 'keeps') - 3, 'cheer', 'grin']];
    P.push({who: 'youngman', p: [(hook ? PUSHER[0] : 1.6) + strain, 0.05 * hop(f, hook ? w('hook', '800') - 3 : w('end', 'keeps') - 3, 10), PUSHER[2]], ...seq(f, pl), view: 'side', dir: -1, pace: 0, seed: 2.2,
      gaze: [TW[0], 4, TW[2]]});
    const fl: [number, any, any][] = hook
      ? [[-20, 'present', 'happy'], [w('hook', '800') - 3, 'point', 'grin'], [w('hook', 'years') - 3, 'cheer', 'grin']]
      : [[-20, 'present', 'grin'], [w('end', 'tilted') - 3, 'point', 'happy'], [w('end', 'keeps') - 3, 'cheer', 'grin']];
    P.push({who: 'youngwoman', p: [(hook ? FRIEND[0] : 3.4) + sway(1), 0, hook ? FRIEND[2] : 3.2], ...seq(f, fl), seed: 3.4, gaze: [PUSHER[0], 1.3, PUSHER[2]], handR: phoneNode()});
    if (!hook) {
      P.push({who: 'kid', p: [-0.4 + 0.03 * Math.sin(t * 5), 0.06 * hop(f, w('end', 'keeps') - 3, 9), 2.9], ...seq(f, [[-20, 'push', 'grin'], [w('end', 'keeps') - 3, 'cheer', 'grin']]), view: 'side', dir: 1, pace: 0, seed: 4.1, gaze: [TW[0], 5, TW[2]]});
      P.push({who: 'grandma', p: [-1.5 + sway(2), 0, 2.4], ...seq(f, [[-20, 'wave', 'happy'], [w('end', 'tilted') - 3, 'point', 'smirk'], [w('end', 'keeps') - 3, 'cheer', 'happy']]), seed: 5.3, gaze: 'cam'});
      e.tilted = io(f, w('end', 'tilted') - 3, 7, w('end', 'keeps') - 4); e.saved = on(f, w('end', 'keeps') - 3, 7);
    } else {
      e.c800 = on(f, w('hook', '800') - 3, 7);
    }
    strollers();
  } else if (name === 'why') {
    e.lean = LEAN; e.sway = 0.004 * Math.sin(t * 7) * k01(f, w('why', 'hasn\'t') - 2, w('why', 'fallen') + 4);
    P.push({who: 'kid', p: [KID[0] + 0.6, 0.05 * hop(f, w('why', 'fallen') - 3, 9), KID[2] - 9.6], ...seq(f, [[-20, 'lookSide', 'surprised'], [w('why', 'why') - 3, 'point', 'worried'], [w('why', 'fallen') - 3, 'shrug', 'shock']]), seed: 4.1,
      pointUp: true, gaze: [TOWER[0] + 1.2, 14, TOWER[2]]});
    P.push({who: 'grandma', p: [GRAN[0] + 0.4 + sway(2) - 0.08 * sm(k01(f, w('why', 'fallen') - 4, w('why', 'fallen') + 4)), 0, GRAN[2] - 9.9], ...seq(f, [[-20, 'think', 'worried'], [w('why', 'fallen') - 3, 'cross', 'shock']]), seed: 5.3,
      gaze: [TOWER[0] + 1.2, 14, TOWER[2]]});
    e.still = on(f, w('why', 'why') - 3, 7);
  } else if (name === 'soil' || name === 'fix' || name === 'rock') {
    if (name === 'soil') {
      const g = k01(f, S('soil') - 2, w('soil', 'ground'));
      const lv = 1 + Math.min(2, Math.floor(g * 3)); e.mLevels = lv; e.mGrow = (g * 3 - (lv - 1));
      if (g >= 1) { e.mLevels = 3; e.mGrow = 1; }
      const tip = sm(k01(f, w('soil', 'tipping') - 3, w('soil', 'five') + 6));
      e.mLean = 0.17 * tip + 0.006 * Math.sin(t * 6) * tip; e.mSink = 0.03 * tip;
      const bl: [number, any, any][] = [[-20, 'present', 'proud'], [w('soil', 'soft') - 3, 'point', 'happy'], [w('soil', 'tipping') - 3, 'shrug', 'shock'], [w('soil', 'five') - 2, 'ouch', 'worried']];
      P.push({who: 'man', p: [ENG[0] + 0.3 - 0.12 * sm(k01(f, w('soil', 'tipping') - 3, w('soil', 'tipping') + 5)), 0.05 * hop(f, w('soil', 'tipping') - 3, 9), ENG[2]], ...seq(f, bl), seed: 6.2,
        gaze: f < w('soil', 'tipping') - 3 ? 'cam' : [CX, SOIL_TOP + 1.2, 0], handR: hammerNode()});
      e.mud = on(f, w('soil', 'soft') - 3, 7); e.five = on(f, w('soil', 'five') - 3, 7);
    } else if (name === 'fix') {
      e.mLevels = 8; e.mGrow = 1;
      const st = sm(k01(f, w('fix', 'straightened') - 3, w('fix', 'centimeters') + 8));
      e.mLean = 0.17 - 0.065 * st; e.mSink = 0.03;
      e.pipes = k01(f, w('fix', 'dug') - 4, w('fix', 'soil') + 8); e.dig = k01(f, w('fix', 'soil') - 2, w('fix', 'centimeters') + 10);
      e.cavity = k01(f, w('fix', 'soil'), w('fix', 'straightened') + 6);
      const gl: [number, any, any][] = [[-20, 'talk', 'neutral'], [w('fix', 'dug') - 3, 'point', 'happy'], [w('fix', 'high') - 3, 'point', 'smirk'], [w('fix', '40') - 3, 'proud', 'proud']];
      P.push({who: 'goldman', p: [ENG[0] + sway(3), 0.04 * hop(f, w('fix', '40') - 3, 9), ENG[2]], ...seq(f, gl), seed: 3.1, gaze: f < w('fix', '40') - 3 ? [CX - 1.6, 0.7, 0.8] : 'cam', handL: clipNode()});
      const sl: [number, any, any][] = [[-20, 'think', 'worried'], [w('fix', 'straightened') - 3, 'lookSide', 'surprised'], [w('fix', '40') - 3, 'cheer', 'grin']];
      P.push({who: 'magee', p: [SCI[0] + sway(4), 0.06 * hop(f, w('fix', '40') - 3, 9), SCI[2]], ...seq(f, sl), seed: 2.6, gaze: f < w('fix', '40') - 3 ? [CX, SOIL_TOP + 1.8, 0] : 'cam'});
      e.dighere = io(f, w('fix', 'under') - 3, 7, w('fix', 'and') - 6); e.back40 = on(f, w('fix', '40') - 3, 7);
    } else {
      e.mLevels = 8; e.mGrow = 1; e.mLean = 0.105; e.mSink = 0.03;
      const env = sm(k01(f, S('rock') - 2, S('rock') + 8)) * (1 - 0.6 * sm(k01(f, w('rock', 'quake') + 4, S('end'))));
      e.shake = 0.16 * Math.sin(t * 12) * env;
      const ml: [number, any, any][] = [[-20, 'present', 'happy'], [w('rock', 'rocking') - 3, 'point', 'grin'], [w('rock', 'quake') - 2, 'proud', 'proud']];
      P.push({who: 'magee', p: [SCI[0] + sway(4), 0, SCI[2]], ...seq(f, ml), seed: 2.6, gaze: f < w('rock', 'quake') - 2 ? [CX, SOIL_TOP + 2.4, 0] : 'cam'});
      const gl: [number, any, any][] = [[-20, 'shiver', 'worried'], [w('rock', 'tower') - 3, 'think', 'surprised'], [w('rock', 'quake') - 3, 'cheer', 'grin']];
      P.push({who: 'goldman', p: [ENG[0] + 0.02 * Math.sin(t * 12) * env, 0.05 * hop(f, w('rock', 'quake') - 3, 9), ENG[2]], ...seq(f, gl), seed: 3.1, gaze: [CX, SOIL_TOP + 2.6, 0], handL: clipNode()});
      e.softsoil = on(f, w('rock', 'keeps') - 3, 7); e.norock = on(f, w('rock', 'rocking') - 3, 7);
    }
  } else if (name === 'shut') {
    e.lean = LEAN + 0.012 * sm(k01(f, S('shut'), w('shut', 'shut'))); e.sway = 0;
    e.barriers = k01(f, w('shut', 'engineers') - 4, w('shut', 'shut') + 4);
    const gl: [number, any, any][] = [[-20, 'talk', 'worried'], [w('shut', 'engineers') - 3, 'present', 'angry'], [w('shut', 'shut') - 3, 'cross', 'smug']];
    P.push({who: 'goldman', p: [ENG_SITE[0] + sway(3), 0.04 * hop(f, w('shut', 'shut') - 3, 9), ENG_SITE[2]], ...seq(f, gl), seed: 3.1, gaze: 'cam', handL: clipNode()});
    const away = sm(k01(f, w('shut', 'shut') - 2, S('fix')));
    P.push({who: 'youngman', p: [PUSHER[0] - 0.4 + 1.6 * away, 0, PUSHER[2] - 0.4], ...seq(f, [[-20, 'lookSide', 'surprised'], [w('shut', 'shut') - 2, 'slump', 'sad']]), view: away > 0.02 ? 'side' : 'auto', dir: 1, pace: away > 0.02 ? 0.6 : 0, seed: 2.2, gaze: [ENG_SITE[0], 1.5, ENG_SITE[2]]});
    P.push({who: 'youngwoman', p: [FRIEND[0] - 0.8 + 1.4 * away, 0, FRIEND[2] - 0.6], ...seq(f, [[-20, 'think', 'worried'], [w('shut', 'shut') - 2, 'shrug', 'sad']]), view: away > 0.02 ? 'side' : 'auto', dir: 1, pace: away > 0.02 ? 0.55 : 0, seed: 3.4, gaze: [ENG_SITE[0], 1.5, ENG_SITE[2]]});
    e.closed = on(f, w('shut', 'shut') - 3, 7);
  } else {   // twist
    const qs = QUAKE_T().map(F), q0 = qs[0], qEnd = S('rock');
    const qk = k01(f, q0 - 2, q0 + 4) * (1 - k01(f, qEnd - 8, qEnd));
    e.quake = qk; e.dust = qk; e.lean = LEAN; e.sway = 0.01 * Math.sin(t * 10) * qk;
    let n = 0; qs.forEach((a, i) => { if (f >= a) n = i + 1; });
    const lastQ = w('twist', 'earthquakes') - 3;
    if (n > 0 && f < lastQ) { e.q = n; e.qk = on(f, qs[n - 1], 5); }
    e.quakes = on(f, lastQ, 7);
    e.twist = n === 0 ? on(f, w('twist', 'twist') - 3, 7) : 0;
    const sh = qk > 0.05;
    const crowd: [any, V3, number][] = [['youngman', [PUSHER[0] - 1.2, 0, PUSHER[2]], 2.2], ['youngwoman', [FRIEND[0] - 1.6, 0, FRIEND[2]], 3.4], ['kid', [KID[0] + 0.4, 0, KID[2]], 4.1], ['grandma', [GRAN[0] + 0.3, 0, GRAN[2]], 5.3]];
    crowd.forEach(([who, p, sd], i) => {
      const jit = sh ? 0.03 * Math.sin(t * 17 + i * 2) * qk : 0;
      const L: [number, any, any][] = [[-20, i % 2 ? 'lookSide' : 'think', 'surprised'], [w('twist', 'same') - 3 + i, i % 2 ? 'point' : 'present', 'smirk'], [q0 - 1 + i, 'shiver', i % 2 ? 'shock' : 'worried'], [lastQ + 2 + i, i === 2 ? 'cheer' : 'proud', 'grin']];
      P.push({who, p: [p[0] + jit + sway(i), 0.03 * hop(f, lastQ + 2 + i, 9), p[2]], ...seq(f, L), seed: sd, gaze: f < q0 ? 'cam' : [TW[0], 8, TW[2]]});
    });
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
