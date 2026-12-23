// STAGE - "Goosebumps": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk on a cold day (snow). The hero (youngman) shivers and gets goosebumps; his
// friend (youngwoman) explains on the SKIN board: a skin cross-section (three hairs, tiny muscles) on top, an animal panel
// below (a cat that puffs up, later a lab mouse); then the nerve, the stem cells and new hair sprouting.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {GsFx} from './goose';
import {HERO, FRIEND, bw} from './goose_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {gs: GsFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** a card that pops in at a and pops OUT at b (negative values = leaving; goose.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const SKIN_PT: V3 = bw(300, 250, 0);
const ANIMAL_PT: V3 = bw(300, 650, 0);
const boardShot = (n: string) => ['muscle', 'pull', 'fur', 'cat', 'hair', 'nerve'].includes(n);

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
  const fx: Fx = {gs: {t, face: [0, 0, 0], ff: [0, 0, 0]}};
  const e = fx.gs;
  streetLife(f, P, K);
  const top = name === 'muscle' || name === 'pull' || name === 'nerve', low = name === 'fur' || name === 'cat' || name === 'hair';
  // ---- the hero: shivers; new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'shiver', 'worried'], [w('hook', 'fur') - 4, 'lookSide', 'surprised'], [w('hook', 'anymore') - 3, 'shiver', 'worried'],
    [S('muscle') - 3, 'think', 'neutral'], [S('scared') - 2, 'shrug', 'shock'], [S('scared') + 14, 'shiver', 'worried'], [S('pull') - 3, 'think', 'neutral'], [S('fur') - 3, 'lookSide', 'happy'],
    [w('cat', 'bigger') - 3, 'flex', 'grin'], [S('you') - 3, 'lookSide', 'surprised'], [w('you', 'barely') - 3, 'shrug', 'sad'],
    [w('twist', 'not') - 3, 'think', 'surprised'], [S('hair') - 3, 'present', 'happy'], [w('nerve', 'grow') - 3, 'cheer', 'happy']];
  const hy = 0.06 * hop(f, w('hook', 'fur') - 4, 9) + 0.06 * hop(f, w('nerve', 'grow') - 3, 9) + 0.12 * hop(f, S('scared') - 1, 11);
  const jolt = sm(k01(f, S('scared') - 1, S('scared') + 4)) * (1 - sm(k01(f, S('scared') + 14, S('scared') + 26)));
  const sway = 0.04 * Math.sin(t * 2.1), lean = sm(k01(f, S('you') - 6, S('you') + 6)) * (1 - sm(k01(f, w('twist', 'not') - 6, w('twist', 'not') + 4)));
  const hp: V3 = [HERO[0] + sway * 0.3 - 0.07 * lean - 0.05 * jolt, hy, HERO[2] + 0.05 * lean - 0.1 * jolt];
  const heroGaze: V3 | 'cam' = top ? SKIN_PT : low ? ANIMAL_PT : name === 'twist' ? [FRIEND[0], 1.4, FRIEND[2]] : name === 'you' ? [hp[0] + 0.35, 0.95, hp[2] + 0.3] : 'cam';
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [w('hook', 'body') - 3, 'point', 'smirk'], [w('hook', 'fur') - 3, 'present', 'grin'],
    [S('muscle') - 3, 'point', 'happy'], [S('scared') - 2, 'shrug', 'surprised'], [w('pull', 'pulls') - 3, 'eureka', 'happy'], [S('fur') - 3, 'present', 'happy'], [w('cat', 'bigger') - 3, 'shrug', 'surprised'],
    [S('you') - 3, 'point', 'smirk'], [w('you', 'barely') - 3, 'cross', 'smirk'], [w('twist', 'not') - 3, 'eureka', 'grin'], [w('twist', 'useless') + 2, 'present', 'proud'],
    [S('hair') - 3, 'point', 'happy'], [w('nerve', 'nerve') - 3, 'present', 'happy'], [w('nerve', 'grow') - 3, 'cheer', 'happy']];
  const fy = 0.06 * hop(f, w('twist', 'not') - 3, 9) + 0.05 * hop(f, w('pull', 'pulls') - 3, 8);
  const fstep = sm(k01(f, S('muscle') - 8, S('muscle') + 6)) * (1 - sm(k01(f, S('you') - 6, S('you') + 6)));
  const fp: V3 = [FRIEND[0] - 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1) - (name === 'twist' ? 0.06 * sm(k01(f, S('twist'), S('twist') + 10)) : 0), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = top ? SKIN_PT : low ? ANIMAL_PT : name === 'twist' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- snow on the sidewalk shots ----
  if (!boardShot(name)) e.snow = 1;
  // ---- story props ----
  if (name === 'hook') {
    e.gooseTag = io(f, 2, 7, w('hook', 'fur') - 6, 5);
    e.furTag = on(f, w('hook', 'fur') - 3, 7);
  }
  if (name === 'scared') e.scaredTag = on(f, S('scared') - 1, 6);
  if (name === 'you') e.barelyTag = on(f, w('you', 'barely') - 3, 7);
  if (name === 'twist') e.uselessTag = on(f, w('twist', 'not') - 3, 7);
  if (boardShot(name)) {
    e.skin = name === 'muscle' ? on(f, S('muscle') + 1, 10) : 1;
    e.muscle = name === 'muscle' ? on(f, w('muscle', 'tiny') - 3, 8) : 1;
    if (name === 'muscle') {
      e.muscleTag = io(f, w('muscle', 'tiny') - 3, 7, w('muscle', 'Cold') - 5, 5);
      e.coldTag = on(f, w('muscle', 'Cold') - 2, 7);
      e.shiverSkin = on(f, w('muscle', 'Cold') - 2, 6);
    }
    if (name === 'pull') {
      e.contract = on(f, w('pull', 'pulls') - 3, 8);
      e.hairUp = sm(k01(f, w('pull', 'pulls') - 1, w('pull', 'straight') + 6));
      e.upTag = on(f, w('pull', 'straight') - 3, 7);
    }
    if (name === 'fur' || name === 'cat') { e.contract = 1; e.hairUp = 1; }
    if (name === 'fur' || name === 'cat' || name === 'hair') e.cat = name === 'fur' ? on(f, S('fur') + 1, 12) : 1;
    if (name === 'fur') { e.warm = on(f, w('fur', 'warm') - 4, 10); e.warmTag = on(f, w('fur', 'warm') - 3, 7); }
    if (name === 'cat') {
      e.puff = on(f, w('cat', 'bigger') - 4, 9);
      e.warm = 1 - k01(f, w('cat', 'bigger') - 4, w('cat', 'bigger') - 3);
      e.warmTag = -off(f, S('cat') + 2, 6);
      e.biggerTag = on(f, w('cat', 'look') - 2, 7);
    }
    if (name === 'hair') {
      const rel = 1 - sm(k01(f, S('hair'), S('hair') + 20)); e.hairUp = rel; e.contract = rel;
      e.puff = 1; e.catOut = k01(f, S('hair') + 1, S('hair') + 12);
      e.mouse = on(f, S('hair') + 9, 12);
      e.harvardTag = on(f, w('hair', 'Harvard') - 3, 7);
      e.miceTag = on(f, w('hair', 'mice') - 3, 7);
    }
    if (name === 'nerve') {
      e.nerve = sm(k01(f, w('nerve', 'same') - 4, w('nerve', 'also') + 2));
      e.contract = 0.35 * on(f, w('nerve', 'also'), 6);
      e.nerveTag = io(f, w('nerve', 'nerve') - 3, 7, w('nerve', 'stem') - 5, 5);
      e.stem = on(f, w('nerve', 'wakes') - 3, 8);
      e.stemTag = io(f, w('nerve', 'stem') - 3, 7, w('nerve', 'grow') - 5, 5);
      e.sprout = k01(f, w('nerve', 'grow') - 3, w('nerve', 'hair') + 6);
      e.newTag = on(f, w('nerve', 'grow') - 2, 7);
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
