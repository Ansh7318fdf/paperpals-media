// STAGE - "Why onions make you cry": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) chops an onion at a prep table and cries; his friend
// (youngwoman) explains it on the ONION LAB board (the cell, the gas, the knife test). A hungry rabbit tries the onion.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {OnionFx} from './onion';
import {HERO, FRIEND, bw, ONION} from './onion_data';
export {TOTAL, shotAt};
export type Fx = {onion: OnionFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const CHART: V3 = bw(300, 330, 0);
const boardShot = (n: string) => n === 'cell' || n === 'smash' || n === 'sharp';
const ONP: V3 = [ONION[0], ONION[1], ONION[2]];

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
  const fx: Fx = {onion: {t, hand: [0, 0, 0], face: [0, 0, 0]}};
  const e = fx.onion;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[0, 'push', 'sad'], [w('hook', 'cry') - 3, 'slump', 'sad'],
    [w('fight', 'because') - 3, 'think', 'surprised'], [w('fight', 'fighting') - 3, 'shrug', 'worried'],
    [w('cell', 'Each') - 3, 'think', 'neutral'], [w('cell', 'locked') - 3, 'point', 'surprised'],
    [w('smash', 'Your') - 3, 'push', 'angry'], [w('smash', 'mix') - 3, 'lookSide', 'worried'],
    [w('eyes', 'It') - 3, 'tired', 'worried'], [w('eyes', 'nerves') - 3, 'slump', 'sad'], [w('eyes', 'flood') - 3, 'shrug', 'closed'],
    [w('defense', 'Scientists') - 3, 'lookSide', 'surprised'], [w('defense', 'hungry') - 3, 'point', 'happy'],
    [w('fix', 'The') - 3, 'think', 'neutral'],
    [w('sharp', 'Cornell') - 3, 'lookSide', 'surprised'], [w('sharp', 'sharp') - 3, 'eureka', 'happy'],
    [w('dull', 'So') - 3, 'present', 'worried'], [w('dull', 'real') - 3, 'shrug', 'smirk'], [w('dull', 'crying') - 2, 'wink', 'wink']];
  const chopping = name === 'hook' || name === 'smash';
  const chopRate = name === 'smash' ? 3.2 : 2.2;
  const bobChop = chopping ? 0.02 * Math.abs(Math.sin(Math.PI * t * chopRate)) : 0;
  const hy = 0.07 * hop(f, w('fight', 'fighting') - 3, 10) + 0.05 * hop(f, w('sharp', 'sharp') - 3, 9) + 0.05 * hop(f, w('dull', 'crying') - 2, 9) + 0.04 * hop(f, w('defense', 'hungry') - 3, 8);
  const recoil = -0.1 * sm(k01(f, w('fight', 'fighting') - 3, w('fight', 'fighting') + 6)) * (1 - sm(k01(f, w('cell', 'Each') - 4, w('cell', 'Each') + 8)));
  const sway = 0.04 * Math.sin(t * 2.1);
  const hp: V3 = [HERO[0] + sway * 0.3, hy - bobChop, HERO[2]]; void recoil;
  const heroGaze: V3 | 'cam' = boardShot(name) ? CHART : (name === 'hook' || name === 'defense') ? ONP : name === 'fight' ? [HERO[0] + 0.3, 1.15, HERO[2] + 3] : name === 'fix' ? [FRIEND[0], 1.3, FRIEND[2]] : 'cam';
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  e.hand = [hp[0] + 0.3, 0.95 + hy, hp[2] + 0.3];
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [w('fight', 'fighting') - 3, 'lookSide', 'smirk'],
    [w('cell', 'Each') - 3, 'point', 'happy'], [w('cell', 'sulfur') - 3, 'present', 'proud'],
    [w('smash', 'mix') - 3, 'eureka', 'surprised'], [w('eyes', 'It') - 3, 'think', 'worried'], [w('eyes', 'tears') - 3, 'shrug', 'sad'],
    [w('defense', 'defense') - 3, 'present', 'grin'], [w('fix', 'The') - 3, 'eureka', 'grin'],
    [w('sharp', 'Cornell') - 3, 'point', 'happy'], [w('sharp', 'fewer') - 3, 'proud', 'proud'],
    [w('dull', 'So') - 3, 'point', 'smirk'], [w('dull', 'crying') - 2, 'cheer', 'happy']];
  const fy = 0.06 * hop(f, w('fix', 'The') - 3, 9) + 0.05 * hop(f, w('smash', 'mix') - 3, 8) + 0.05 * hop(f, w('dull', 'crying') - 2, 9);
  const fstep = sm(k01(f, w('cell', 'Each') - 8, w('cell', 'Each') + 6)) * (1 - sm(k01(f, w('eyes', 'It') - 6, w('eyes', 'It') + 8)))
    + sm(k01(f, w('sharp', 'A') - 8, w('sharp', 'A') + 6)) * (1 - sm(k01(f, w('dull', 'So') - 6, w('dull', 'So') + 8)));
  const fp: V3 = [FRIEND[0] + (name === 'dull' ? 0.55 : 0) - 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = boardShot(name) ? CHART : name === 'fix' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.fixP = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- story props ----
  e.knife = 1;
  e.lift = chopping ? Math.abs(Math.sin(Math.PI * t * chopRate)) : name === 'fight' ? 0.9 : 0;
  if (name === 'hook') e.whyTag = on(f, w('hook', 'cry') - 3, 7);
  if (name === 'fight') {
    e.angry = on(f, w('fight', 'onion') - 3, 8); e.onionHop = 0.05 * Math.abs(Math.sin(t * 8)) * e.angry;
    e.fightTag = on(f, w('fight', 'fighting') - 3, 7);
  }
  if (name === 'defense') e.angry = 0.6 * on(f, w('defense', 'hungry') + 2, 8);
  if (boardShot(name) && name !== 'sharp') {
    e.cell = on(f, w('cell', 'Each') - 2, 10);
    e.lock = on(f, w('cell', 'locked') - 3, 8);
    e.enzTag = on(f, w('cell', 'enzyme') - 3, 7) * off(f, w('smash', 'smashes') - 2);
    e.sulTag = on(f, w('cell', 'sulfur') - 3, 7) * off(f, w('smash', 'smashes') - 2);
    if (name === 'smash') {
      e.slash = k01(f, w('smash', 'knife') - 2, w('smash', 'cells') + 2);
      e.mix = k01(f, w('smash', 'mix') - 6, w('smash', 'mix') + 10);
      e.gasB = k01(f, w('smash', 'make') - 3, w('smash', 'gas') + 4);
      e.gasTag = on(f, w('smash', 'gas') - 3, 7);
    }
  }
  if (name === 'eyes') {
    e.wisp = k01(f, w('eyes', 'It') - 3, w('eyes', 'up') + 4);
    e.nervesTag = on(f, w('eyes', 'nerves') - 3, 7) * off(f, w('eyes', 'flood') - 2);
    e.tears = k01(f, w('eyes', 'and', 1) - 4, w('eyes', 'flood') + 6) * 1.0;
    e.tearsTag = on(f, w('eyes', 'tears') - 3, 7);
  }
  if (name === 'hook') e.tears = 0.6 * k01(f, w('hook', 'makes') - 3, w('hook', 'cry') + 4);
  if (name === 'defense') {
    e.rabbit = on(f, w('defense', 'Scientists') - 4, 8);
    e.rabbitX = k01(f, w('defense', 'Scientists'), w('defense', 'hungry') - 2);
    e.recoil = k01(f, w('defense', 'hungry') + 2, w('defense', 'animals') + 10);
    e.defTag = on(f, w('defense', 'defense') - 3, 7);
  }
  if (name === 'fix') e.fixTag = on(f, w('fix', 'The') - 2, 7);
  if (name === 'sharp') {
    e.test = on(f, w('sharp', 'A') - 2, 10); e.testT = t;
    e.dullTag = on(f, w('sharp', 'slow') - 3, 7);
    e.sharpTag = on(f, w('sharp', 'sharp') - 3, 7);
    e.fewTag = on(f, w('sharp', 'fewer') - 3, 7);
  }
  if (name === 'dull') {
    e.held = k01(f, w('dull', 'So') - 4, w('dull', 'dull') + 2);
    e.dullKnifeTag = on(f, w('dull', 'dull') - 3, 7);
    e.tears = 0.5 * on(f, w('dull', 'crying') - 3, 8);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
