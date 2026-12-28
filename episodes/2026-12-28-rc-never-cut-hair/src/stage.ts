// STAGE - "What if you never cut your hair?": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) wonders; his friend (youngwoman) explains on the HAIR board:
// a woman in side view with a foot ruler and a floor stripe, her hair lock grows (time-lapse), stops at about 3 feet; a zoom
// bubble shows one hair growing, stopping, resting, falling out and a new one starting; the record hair runs off the board and
// along the sidewalk (over 5.6 m).
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {HrFx} from './hair';
import {HERO, FRIEND, bw, ROOT, HL_3FT} from './hair_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {hr: HrFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** a card that pops in at a and pops OUT at b (negative values = leaving; hair.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const easeIn = (x: number) => x * x * x;
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
/** the record length on the board's scale: 5.627 m on a 1.65 m figure that is 670 px tall */
const HL_REC = Math.round(5.627 / 1.65 * 670);
/** hair length (px from the root), one continuous curve for the whole video */
export function hairLen(f: number): number {
  if (f < S('floor')) return lerp(150, 300, sm(k01(f, 2, S('floor') - 2)));
  if (f < S('grow')) return lerp(300, 322, k01(f, S('floor'), S('grow')));
  if (f < S('years')) return lerp(322, 344, k01(f, S('grow'), S('years')));
  if (f < S('cycle')) return lerp(344, 360, k01(f, S('years'), S('cycle')));
  if (f < S('max')) return 360;
  if (f < S('record')) return lerp(360, HL_3FT, easeOut(k01(f, S('max') + 4, w('max', 'out') + 2)));
  if (f < S('china')) return lerp(HL_3FT, HL_3FT + 18, k01(f, S('record') + 8, S('china')));
  if (f < S('length')) { const u = k01(f, S('china') + 2, S('length')); return lerp(HL_3FT + 18, 1450, easeIn(u) * 0.75 + 0.25 * u); }
  return lerp(1450, HL_REC, easeOut(k01(f, S('length'), S('length') + 26)));
}

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, cars driving past */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = 3.2 + f * 0.014;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#8a3b2e'});
}

const BOARD_SHOTS = ['hook', 'floor', 'grow', 'years', 'cycle', 'max', 'record', 'china'];
const HAIR_PT: V3 = bw(ROOT[0] + 120, 420, 0);
const RIB_PT: V3 = [3.2, 0.05, 6.75];

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {hr: {t, face: [0, 0, 0], ff: [0, 0, 0]}};
  const e = fx.hr;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'think', 'happy'], [S('floor') - 4, 'lookSide', 'surprised'], [S('nope') - 3, 'shrug', 'surprised'], [w('nope', 'nope') - 3, 'slump', 'worried'],
    [S('grow') - 3, 'think', 'neutral'], [S('cycle') - 3, 'lookSide', 'happy'], [S('max') - 3, 'think', 'neutral'], [S('some') - 3, 'eureka', 'shock'], [w('some', 'growing') - 3, 'lookSide', 'surprised'],
    [S('record') - 3, 'think', 'happy'], [S('length') - 3, 'eureka', 'shock']];
  const hy = 0.12 * hop(f, S('some') - 2, 11) + 0.1 * hop(f, S('length') - 2, 11) + 0.04 * hop(f, S('nope') - 3, 8);
  const sway = 0.04 * Math.sin(t * 2.1), lean = sm(k01(f, S('nope') - 4, S('nope') + 8)) * (1 - sm(k01(f, w('nope', 'nope') - 4, w('nope', 'nope') + 6)));
  const recoil = sm(k01(f, S('some') - 2, S('some') + 5)) * (1 - sm(k01(f, S('some') + 18, S('some') + 32)));
  const hp: V3 = [HERO[0] + sway * 0.3 + 0.07 * lean - 0.06 * recoil, hy, HERO[2] + 0.05 * lean - 0.1 * recoil];
  const heroGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? HAIR_PT : name === 'length' ? RIB_PT : name === 'some' ? 'cam' : [FRIEND[0], 1.45, FRIEND[2]];
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'present', 'happy'], [S('floor') - 3, 'point', 'smirk'], [S('nope') - 3, 'cross', 'smirk'], [w('nope', 'nope') - 4, 'shrug', 'grin'],
    [S('grow') - 3, 'point', 'happy'], [S('years') - 3, 'present', 'neutral'], [S('cycle') - 3, 'point', 'happy'], [S('max') - 3, 'present', 'smirk'],
    [S('some') - 3, 'point', 'grin'], [S('record') - 3, 'eureka', 'surprised'], [S('china') - 3, 'present', 'happy'], [S('length') - 3, 'cheer', 'grin']];
  const fy = 0.07 * hop(f, S('record') - 3, 10) + 0.05 * hop(f, w('nope', 'nope') - 4, 8) + 0.06 * hop(f, S('length') - 1, 10);
  const fstep = sm(k01(f, S('grow') - 8, S('grow') + 6)) * (1 - sm(k01(f, S('some') - 6, S('some') + 6)));
  const fp: V3 = [FRIEND[0] + 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.06 * fstep];
  const friendGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? HAIR_PT : name === 'length' ? RIB_PT : name === 'nope' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- tags next to the people ----
  if (name === 'nope') e.nopeTag = on(f, w('nope', 'nope') - 3, 7);
  if (name === 'some') e.longerTag = on(f, w('some', 'much') - 3, 7);
  // ---- the hair ----
  e.hl = hairLen(f);
  e.grow = name === 'grow' || name === 'china' ? 1 : 0;
  if (name === 'hook') e.neverTag = on(f, w('hook', 'cut') - 3, 7);
  if (name === 'floor') { e.arrow = on(f, S('floor') + 2, 8); e.floorTag = on(f, w('floor', 'floor') - 3, 7); }
  if (name === 'grow') e.cmTag = on(f, w('grow', 'centimeter') - 3, 7);
  // ---- the zoom bubble ----
  if (name === 'years') {
    e.bub = on(f, S('years') + 1, 9);
    e.strand = sm(k01(f, w('years', 'grows') - 4, S('cycle')));
    e.yearsTag = on(f, w('years', 'few') - 3, 7);
  }
  if (name === 'cycle') {
    e.bub = 1; e.strand = 1;
    e.grey = sm(k01(f, w('cycle', 'stops') - 2, w('cycle', 'stops') + 8));
    e.zz = f >= w('cycle', 'rests') - 2 && f < w('cycle', 'falls') ? on(f, w('cycle', 'rests') - 2, 6) : 0;
    e.fall = sm(k01(f, w('cycle', 'falls') - 2, w('cycle', 'out') + 10));
    e.sprout = on(f, w('cycle', 'new') - 3, 10);
    e.stopTag = io(f, w('cycle', 'stops') - 3, 6, w('cycle', 'rests') - 4, 4);
    e.restTag = io(f, w('cycle', 'rests') - 3, 6, w('cycle', 'falls') - 4, 4);
    e.fallTag = io(f, w('cycle', 'falls') - 3, 6, w('cycle', 'new') - 4, 4);
    e.newTag = on(f, w('cycle', 'new') - 3, 7);
  }
  if (name === 'max') {
    e.bub = -off(f, S('max'), 8); e.strand = 0; e.sprout = 1;
    e.mark3 = on(f, w('max', 'three') - 4, 9);
    e.ftTag = on(f, w('max', 'around') - 3, 7);
  }
  if (name === 'record') e.recordTag = on(f, w('record', 'record') - 3, 7);
  if (name === 'china') e.y31Tag = on(f, w('china', '31') - 3, 7);
  if (name === 'length') e.metersTag = on(f, w('length', 'five') - 3, 8);
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
