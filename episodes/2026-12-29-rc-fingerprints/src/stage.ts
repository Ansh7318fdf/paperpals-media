// STAGE - "Why do we have fingerprints?": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) wonders; his friend (youngwoman) explains on the PRINT board:
// TIP (a big fingertip, FOR GRIP? gets a red X), LAB (smooth plastic slides along a finger, the grip meter; a zoom bubble shows
// only the ridge tips touching, the needle drops), FAKE (a rubber fingertip slides over bumps, the vibration screen swells),
// KOALA (your print next to a koala's; the koala peeks over the top).
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {PrFx, Panel} from './prints';
import {HERO, FRIEND, bw} from './prints_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {pr: PrFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** a card that pops in at a and pops OUT at b (negative values = leaving; prints.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, cars driving past */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = 3.2 + f * 0.014;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#8a3b2e'});
}

const BOARD_SHOTS = ['hook', 'lab', 'less', 'fake', 'buzz', 'feel', 'koala'];
const PANEL: Record<string, Panel> = {hook: 'tip', tested: 'tip', lab: 'lab', less: 'lab', why: 'lab', fake: 'fake', buzz: 'fake', feel: 'fake', twist: 'fake', koala: 'koala'};
const LOOK_PT: V3 = bw(300, 420, 0);

/** grip meter needle (0 = low, 1 = high): rises when they measure, drops on "weaker" */
function needle(f: number) {
  const m = w('lab', 'measured'), wk = w('less', 'weaker');
  const up = 0.72 * sm(k01(f, m, m + 14)) + 0.05 * Math.sin(f * 0.5) * k01(f, m, m + 6);
  return lerp(up, 0.14, sm(k01(f, wk - 4, wk + 10))) + (f > wk + 10 ? 0.025 * Math.sin(f * 0.7) : 0);
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {pr: {t, face: [0, 0, 0], ff: [0, 0, 0], panel: PANEL[name] ?? 'tip'}};
  const e = fx.pr;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'think', 'neutral'], [w('hook', 'grip') - 4, 'lookSide', 'surprised'], [S('tested') - 3, 'eureka', 'surprised'],
    [S('lab') - 3, 'think', 'neutral'], [w('lab', 'slid') - 3, 'lookSide', 'happy'], [S('less') - 3, 'think', 'neutral'], [w('less', 'weaker') - 3, 'lookSide', 'worried'],
    [S('why') - 3, 'shrug', 'surprised'], [S('fake') - 3, 'think', 'happy'], [S('buzz') - 3, 'lookSide', 'surprised'], [S('feel') - 3, 'think', 'happy'],
    [S('twist') - 3, 'lookSide', 'neutral'], [S('koala') - 3, 'eureka', 'shock']];
  const hy = 0.1 * hop(f, S('tested') - 2, 11) + 0.06 * hop(f, S('why') - 2, 9) + 0.12 * hop(f, w('koala', 'almost') - 3, 11);
  const sway = 0.04 * Math.sin(t * 2.1);
  const lean = sm(k01(f, S('why') - 4, S('why') + 6)) * (1 - sm(k01(f, S('fake') - 6, S('fake') + 4)));
  const recoil = sm(k01(f, S('tested') - 2, S('tested') + 5)) * (1 - sm(k01(f, S('tested') + 18, S('tested') + 30)));
  const hp: V3 = [HERO[0] + sway * 0.3 + 0.07 * lean - 0.06 * recoil, hy, HERO[2] + 0.05 * lean - 0.1 * recoil];
  const heroGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? LOOK_PT : name === 'why' ? 'cam' : [FRIEND[0], 1.45, FRIEND[2]];
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'present', 'smirk'], [w('hook', 'grip') - 3, 'cross', 'smirk'], [S('tested') - 3, 'point', 'grin'],
    [S('lab') - 3, 'present', 'happy'], [w('lab', 'measured') - 3, 'point', 'neutral'], [S('less') - 3, 'present', 'smirk'], [w('less', 'weaker') - 3, 'point', 'grin'],
    [S('why') - 3, 'cross', 'happy'], [S('fake') - 3, 'point', 'happy'], [S('buzz') - 3, 'present', 'grin'], [S('feel') - 3, 'point', 'happy'],
    [S('twist') - 3, 'eureka', 'surprised'], [S('koala') - 3, 'present', 'grin'], [w('koala', 'almost') - 3, 'cheer', 'grin']];
  const fy = 0.07 * hop(f, S('twist') - 3, 10) + 0.05 * hop(f, S('tested') - 1, 8) + 0.06 * hop(f, w('koala', 'almost') - 1, 10);
  const fstep = sm(k01(f, S('lab') - 8, S('lab') + 6)) * (1 - sm(k01(f, S('why') - 6, S('why') + 6))) + sm(k01(f, S('fake') - 6, S('fake') + 6)) * (1 - sm(k01(f, S('twist') - 6, S('twist') + 6)));
  const fp: V3 = [FRIEND[0] + 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.06 * fstep];
  const friendGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? LOOK_PT : name === 'twist' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- tags next to the people ----
  if (name === 'tested') e.testTag = on(f, w('tested', 'tested') - 3, 7);
  if (name === 'why') e.whyTag = on(f, w('why', 'why') - 3, 7);
  if (name === 'twist') e.twistTag = on(f, w('twist', 'twist') - 3, 7);
  // ---- TIP ----
  if (name === 'hook') {
    e.mag = on(f, 2, 10);
    e.gripTag = on(f, w('hook', 'grip') - 3, 7);
    e.xs = on(f, w('hook', 'grip') + 9, 7);
  }
  // ---- LAB ----
  if (name === 'lab' || name === 'less' || name === 'why') {
    const sl = w('lab', 'slid') - 2, ramp = k01(f, sl, sl + 10);
    e.strip = f < sl ? 0 : -70 * Math.sin((f - sl) / 30 * Math.PI * 1.15) * sm(ramp) * (name === 'why' ? 0.5 : 1);
    e.meter = on(f, w('lab', 'measured') - 4, 9);
    e.needle = needle(f);
  }
  if (name === 'lab') e.yearTag = on(f, w('lab', 'In') + 2, 7);
  if (name === 'less') {
    e.bub = on(f, S('less') + 1, 9);
    e.dots = sm(k01(f, w('less', 'touched') - 2, w('less', 'plastic') + 4));
    e.lessTag = io(f, w('less', 'less') - 3, 7, w('less', 'weaker') - 6, 5);
    e.weakTag = on(f, w('less', 'weaker') - 3, 7);
  }
  // ---- FAKE ----
  if (name === 'fake' || name === 'buzz' || name === 'feel' || name === 'twist') {
    const fa = w('fake', 'fake') - 3;
    e.fake = name === 'fake' ? on(f, fa, 10) : 1;
    const bz = S('buzz'), slide = sm(k01(f, bz - 2, bz + 12));
    e.fakeX = 300 + (name === 'fake' ? 8 * Math.sin(t * 3) : 110 * Math.sin((f - bz) / 30 * Math.PI * 1.25) * slide);
    if (name !== 'fake') {
      e.wave = k01(f, bz, bz + 14);
      e.amp = name === 'buzz' ? sm(k01(f, w('buzz', 'much') - 8, w('buzz', 'much') + 6)) : 1;
    }
  }
  if (name === 'fake') e.fakeTag = on(f, w('fake', 'fingertip') - 3, 7);
  if (name === 'buzz') e.strongTag = on(f, w('buzz', 'much') - 3, 7);
  if (name === 'feel') e.feelTag = on(f, w('feel', 'feel') - 3, 7);
  // ---- KOALA ----
  if (name === 'koala') {
    e.koala = k01(f, S('koala') + 2, S('koala') + 16);
    e.eq = on(f, w('koala', 'almost') - 4, 9);
    e.sameTag = on(f, w('koala', 'almost') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
