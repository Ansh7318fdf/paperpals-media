// STAGE - "Sugar rush": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. A boy (kid) bounces off the walls, his mom (woman) frets; a scientist (magee)
// steps in to tell her the drink was full of sugar. The SUGAR TEST board: a drink cup on top (NO SUGAR label, fake SUGAR!
// label that rips off to 0 g), a HYPER meter below, later 23 studies dropping in. Last beat: the sugar high is a thought cloud
// over the mom's head while the boy stands calm.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {SgFx} from './sugar';
import {MOM, KID, DOC, bw} from './sugar_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {sg: SgFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** a card that pops in at a and pops OUT at b (negative values = leaving; sugar.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const CUP_PT: V3 = bw(300, 300, 0);
const LOW_PT: V3 = bw(300, 640, 0);
const boardShot = (n: string) => ['test', 'drink', 'rated', 'zero', 'review'].includes(n);

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, cars driving past */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = -6.5 + f * 0.014;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#8a3b2e'});
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {sg: {t, mf: [0, 0, 0], kf: [0, 0, 0], df: [0, 0, 0]}};
  const e = fx.sg;
  streetLife(f, P, K);
  const top = name === 'test' || name === 'drink' || name === 'zero', low = name === 'rated' || name === 'review';
  // ---- the kid: hyper in the hook, then a normal boy; new pose every beat ----
  const kl: [number, any, any][] = [[-12, 'bounce', 'grin'], [S('test') - 3, 'bounce', 'grin'], [S('told') - 3, 'lookSide', 'neutral'], [w('told', 'sugar') - 3, 'shrug', 'surprised'],
    [S('rated') - 3, 'idle', 'neutral'], [S('watched') - 3, 'lookSide', 'worried'], [w('watched', 'criticized') - 3, 'slump', 'sad'], [S('zero') - 3, 'shrug', 'neutral'],
    [S('review') - 3, 'idle', 'happy'], [S('end') - 3, 'shrug', 'smirk'], [w('end', 'mostly') - 3, 'proud', 'smug']];
  const ksway = 0.03 * Math.sin(t * 2.3 + 1);
  const kdx = name === 'hook' ? 0.12 * Math.sin(t * 5.2) : 0;   // zig-zags while bouncing
  const klean = sm(k01(f, w('watched', 'criticized') - 4, w('watched', 'criticized') + 6));
  const kp: V3 = [KID[0] + kdx + ksway * 0.4 + 0.08 * klean, 0.04 * hop(f, w('told', 'sugar') - 3, 9), KID[2] + 0.04 * klean];
  const kidGaze: V3 | 'cam' = top ? CUP_PT : low ? LOW_PT : name === 'watched' ? [MOM[0], 1.45, MOM[2]] : name === 'told' ? [DOC[0], 1.5, DOC[2]] : 'cam';
  P.push({who: 'kid', p: kp, ...seq(f, kl), seed: 2.3, gaze: kidGaze});
  e.kf = [kp[0], 0.78 + kp[1], kp[2]];
  // ---- the mom ----
  const ml: [number, any, any][] = [[-12, 'shrug', 'worried'], [w('hook', 'right') - 4, 'cross', 'tired'], [S('test') - 3, 'think', 'neutral'],
    [S('told') - 3, 'lookSide', 'neutral'], [w('told', 'full') - 3, 'shrug', 'shock'], [w('told', 'sugar') + 6, 'cross', 'angry'],
    [S('rated') - 3, 'cross', 'angry'], [S('watched') - 3, 'point', 'angry'], [w('watched', 'criticized') - 3, 'point', 'rage'], [S('zero') - 3, 'shrug', 'surprised'],
    [S('end') - 3, 'think', 'worried'], [w('end', 'mostly') - 3, 'shrug', 'fake']];
  const my = 0.07 * hop(f, w('told', 'full') - 3, 10);
  const lean = sm(k01(f, S('watched') - 2, S('watched') + 10)) * (1 - sm(k01(f, S('zero') - 6, S('zero') + 6)));
  const wag = name === 'watched' ? 0.03 * Math.sin(t * 9) : 0;
  const mp: V3 = [MOM[0] + 0.3 * lean + wag + 0.02 * Math.sin(t * 1.7), my, MOM[2] + 0.08 * lean];
  const momGaze: V3 | 'cam' = top ? CUP_PT : low ? LOW_PT : name === 'told' ? [DOC[0], 1.5, DOC[2]] : name === 'end' && f > w('end', 'mostly') - 3 ? 'cam' : [kp[0], 0.85, kp[2]];
  P.push({who: 'woman', p: mp, ...seq(f, ml), seed: 3.1, gaze: momGaze});
  e.mf = [mp[0], 1.12 + mp[1], mp[2]];
  // ---- the scientist: walks in for TOLD, leaves after ----
  if (name === 'told') {
    const inn = sm(k01(f, S('told') - 4, S('told') + 14)), outk = sm(k01(f, S('rated') - 14, S('rated')));
    const dp: V3 = [DOC[0] - 0.9 * (1 - inn) - 0.9 * outk, 0, DOC[2]];
    const dl: [number, any, any][] = [[-30, 'walk', 'smirk'], [S('told') + 12, 'point', 'smirk'], [w('told', 'full') - 3, 'present', 'smug'], [w('told', 'sugar') + 4, 'wink', 'wink']];
    P.push({who: 'magee', p: dp, ...seq(f, dl), seed: 4.4, gaze: [mp[0], 1.45, mp[2]]});
    e.df = [dp[0], 1.12, dp[2]];
  }
  // ---- story props ----
  if (name === 'hook') { e.zap = 1; e.candy = on(f, 1, 10); e.rushTag = on(f, w('hook', 'hyper') - 4, 7); }
  if (name === 'told') e.toldTag = on(f, w('told', 'full') - 3, 7);
  if (name === 'watched') { e.closerTag = io(f, w('watched', 'closer') - 3, 7, w('watched', 'criticized') - 5, 5); e.critTag = on(f, w('watched', 'criticized') - 2, 7); }
  if (boardShot(name)) {
    if (top) e.cup = name === 'test' ? on(f, S('test') + 1, 11) : 1;
    if (name === 'test') e.testTag = on(f, w('test', 'tested') - 3, 7);
    if (name === 'drink') { e.testTag = -off(f, w('drink', 'sugar-free') - 8, 6) || (f < w('drink', 'sugar-free') - 8 ? 1 : 0); e.noLabel = on(f, w('drink', 'sugar-free') - 3, 7); e.freeTag = on(f, w('drink', 'sugar-free') - 2, 7); }
    if (name === 'zero') {
      e.fake = 1; e.rip = k01(f, w('zero', 'zero') - 4, w('zero', 'zero') + 8);
      e.zeroStamp = on(f, w('zero', 'zero') + 1, 7); e.zeroTag = on(f, w('zero', 'zero') - 1, 7);
    }
    if (name === 'rated') {
      e.meter = on(f, S('rated') + 1, 10);
      const up = sm(k01(f, w('rated', 'more') - 4, w('rated', 'hyper') + 4)), u2 = k01(f, w('rated', 'more') - 4, w('rated', 'hyper') + 10);
      const over = 0.12 * Math.sin(Math.PI * u2) * (u2 < 1 ? 1 : 0);
      e.needle = 0.12 + 0.03 * Math.sin(t * 3) + 0.76 * up + over + (up > 0.95 ? 0.025 * Math.sin(t * 22) : 0);
      e.hyperTag = on(f, w('rated', 'more') - 2, 7);
    }
    if (name === 'review') {
      e.papers = sm(k01(f, w('review', 'review') - 2, w('review', 'studies') + 10));
      e.studiesTag = io(f, w('review', 'twenty-three') - 3, 7, w('review', 'change') - 5, 5);
      e.noChange = on(f, w('review', 'change') - 3, 7);
    }
  }
  if (name === 'end') { e.thought = k01(f, w('end', 'sugar') - 3, w('end', 'high') + 6); e.headsTag = on(f, w('end', 'mostly') - 3, 7); }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
