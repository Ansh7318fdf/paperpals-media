// STAGE - "How cats purr": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) wonders how cats purr; his friend (youngwoman) explains on the
// PURR board: a voice-box cross-section on top (windpipe, two vocal folds, the old brain-and-nerve idea, the 2023 warm-air test,
// the soft pads) and the cat panel below (a happy purring cat, later the same cat stressed with a bandaged paw).
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {PrFx} from './purr';
import {HERO, FRIEND, bw, FOLD_Y, MIDX} from './purr_data';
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
/** a card that pops in at a and pops OUT at b (negative values = leaving; purr.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const DIAG_PT: V3 = bw(MIDX, FOLD_Y, 0);
const ANIMAL_PT: V3 = bw(300, 665, 0);
const top = (n: string) => ['old', 'lab', 'nobrain', 'pads'].includes(n);
const low = (n: string) => ['hook', 'buzz', 'hurt'].includes(n);

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, cars driving past */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = 3.2 + f * 0.014;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#8a3b2e'});
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {pr: {t, face: [0, 0, 0], ff: [0, 0, 0]}};
  const e = fx.pr;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'idle', 'happy'], [S('decades') - 4, 'think', 'worried'], [w('decades', 'explain') - 3, 'shrug', 'surprised'], [w('decades', 'decades') - 3, 'think', 'neutral'],
    [S('buzz') - 3, 'lookSide', 'happy'], [S('low') - 3, 'eureka', 'shock'], [w('low', 'small') - 3, 'lookSide', 'surprised'], [S('old') - 3, 'think', 'neutral'],
    [S('nobrain') - 3, 'shrug', 'shock'], [S('pads') - 3, 'think', 'happy'], [S('twist') - 3, 'shrug', 'surprised'], [S('hurt') - 2, 'lookSide', 'worried']];
  const hy = 0.12 * hop(f, S('low') - 2, 11) + 0.05 * hop(f, w('decades', 'explain') - 3, 9);
  const sway = 0.04 * Math.sin(t * 2.1), lean = sm(k01(f, S('decades') - 4, S('decades') + 8)) * (1 - sm(k01(f, w('decades', 'decades') - 6, w('decades', 'decades') + 4)));
  const recoil = sm(k01(f, S('low') - 2, S('low') + 5)) * (1 - sm(k01(f, S('low') + 16, S('low') + 30)));
  const hp: V3 = [HERO[0] + sway * 0.3 + 0.07 * lean - 0.06 * recoil, hy, HERO[2] + 0.05 * lean - 0.1 * recoil];
  const heroGaze: V3 | 'cam' = top(name) ? DIAG_PT : low(name) ? ANIMAL_PT : name === 'twist' ? [FRIEND[0], 1.4, FRIEND[2]] : name === 'low' ? 'cam' : [FRIEND[0], 1.45, FRIEND[2]];
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'present', 'happy'], [S('decades') - 3, 'shrug', 'worried'], [w('decades', 'decades') - 3, 'cross', 'smirk'],
    [S('buzz') - 3, 'point', 'happy'], [S('low') - 3, 'present', 'grin'], [w('low', 'small') - 3, 'point', 'smirk'], [S('old') - 3, 'point', 'neutral'],
    [S('lab') - 3, 'present', 'happy'], [S('nobrain') - 3, 'eureka', 'surprised'], [S('pads') - 3, 'point', 'happy'], [S('twist') - 3, 'eureka', 'grin'], [S('hurt') - 2, 'present', 'worried']];
  const fy = 0.07 * hop(f, S('twist') - 3, 10) + 0.04 * hop(f, S('nobrain') - 3, 8);
  const fstep = sm(k01(f, S('low') - 8, S('low') + 6)) * (1 - sm(k01(f, S('old') - 6, S('old') + 6)));
  const fp: V3 = [FRIEND[0] - 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1) - (name === 'twist' ? 0.07 * sm(k01(f, S('twist'), S('twist') + 10)) : 0), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = top(name) ? DIAG_PT : low(name) ? ANIMAL_PT : name === 'twist' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- tags next to the people ----
  if (name === 'decades') e.decadesTag = on(f, w('decades', 'explain') - 3, 7);
  if (name === 'low') e.lowTag = on(f, w('low', 'low') - 3, 7);
  if (name === 'twist') e.twistTag = on(f, S('twist') + 1, 6);
  // ---- the cat panel ----
  if (name === 'hook') {
    e.cat = on(f, -1, 1); e.happy = 1;
    e.catRings = on(f, 6, 8);
    e.purrQ = on(f, w('hook', 'purr') - 3, 7);
  }
  if (name === 'buzz') {
    e.cat = 1; e.happy = 1;
    e.catRings = 1;
    e.rateTag = on(f, w('buzz', '25') - 3, 7);
  }
  if (name === 'hurt') {
    e.cat = 1; e.hurt = on(f, S('hurt'), 8);
    e.catRings = on(f, w('hurt', 'purr') - 3, 8);
    e.stressTag = io(f, w('hurt', 'when') - 3, 7, w('hurt', 'hurt') - 4, 4);
    e.hurtTag = on(f, w('hurt', 'hurt') - 2, 7);
  }
  // ---- the voice-box cross-section ----
  if (top(name)) {
    e.diag = name === 'old' ? on(f, S('old') + 1, 10) : 1;
    if (name === 'old') {
      e.oldTag = on(f, w('old', 'old') - 3, 7);
      e.brain = on(f, w('old', 'brain') - 4, 8);
      e.nerve = sm(k01(f, w('old', 'brain') + 2, w('old', 'twitches') + 4));
      e.twitch = on(f, w('old', 'twitches'), 4);
    }
    if (name === 'lab') {
      e.brain = -off(f, S('lab') + 1, 10); e.nerve = 1;
      e.testTag = io(f, w('lab', '2023') - 3, 7, w('lab', 'warm') - 5, 5);
      e.air = sm(k01(f, w('lab', 'blew') - 3, w('lab', 'air') + 4));
      e.warmTag = on(f, w('lab', 'warm') - 2, 7);
      e.vib = 0.25 * on(f, w('lab', 'air'), 10);
    }
    if (name === 'nobrain') {
      e.air = 1;
      e.brain = on(f, S('nobrain'), 7); e.brainX = on(f, S('nobrain') + 4, 6);
      e.noBrainTag = io(f, S('nobrain'), 6, w('nobrain', 'purred') - 4, 4);
      e.vib = 0.25 + 0.75 * on(f, w('nobrain', 'purred') - 3, 6);
      e.rings = on(f, w('nobrain', 'purred') - 3, 6);
      e.purrTag = on(f, w('nobrain', 'purred') - 2, 7);
    }
    // the cat sits in the panel below the voice box: calm while the scientists test, purring once the folds purr
    e.cat = name === 'old' ? on(f, S('old') + 4, 12) : name === 'pads' ? 0 : 1;
    if (name === 'nobrain') { e.happy = f >= w('nobrain', 'purred') - 3 ? 1 : 0; e.catRings = on(f, w('nobrain', 'purred') - 3, 6); }
    if (name === 'pads') {
      e.air = 1; e.vib = 1; e.rings = 1;
      e.pads = on(f, w('pads', 'soft') - 4, 10);
      e.padsTag = on(f, w('pads', 'soft') - 3, 7);
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
