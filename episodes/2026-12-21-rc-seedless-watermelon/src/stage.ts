// STAGE - "Seedless watermelons": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) holds a seedless slice; his friend (youngwoman) explains it on
// the MELON LAB board (chromosome sets as coloured bars); the pollen beats play on the fruit stand with a bee.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {MelonFx} from './melon';
import {HERO, FRIEND, bw, MEL_SEEDY, MEL_SEEDLESS, STAND} from './melon_data';
export {TOTAL, shotAt};
export type Fx = {melon: MelonFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const CHART: V3 = bw(300, 400, 0);
const boardShot = (n: string) => n === 'two' || n === 'four' || n === 'three' || n === 'split';
const standShot = (n: string) => n === 'pollen' || n === 'neighbor';
const STANDP: V3 = [STAND[0], 0.75, STAND[2]];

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
  const fx: Fx = {melon: {t, hand: [0, 0, 0]}};
  const e = fx.melon;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion (hops, leans, steps) ----
  const list: [number, any, any][] = [[0, 'present', 'happy'], [w('hook', 'no') - 3, 'proud', 'grin'],
    [w('how', 'So') - 3, 'think', 'neutral'], [w('how', 'grow') - 3, 'shrug', 'worried'],
    [w('seeds', 'From') - 2, 'lookSide', 'shock'],
    [w('two', 'A') - 3, 'point', 'happy'], [w('four', 'Breeders') - 3, 'think', 'surprised'], [w('three', 'Cross') - 3, 'lookSide', 'happy'],
    [w('split', 'Three') - 3, 'slump', 'worried'],
    [w('shells', 'so') - 3, 'present', 'neutral'], [w('shells', 'never') - 3, 'shrug', 'smirk'], [w('shells', 'soft') - 3, 'proud', 'grin'],
    [w('pollen', 'But') - 3, 'point', 'surprised'], [w('pollen', 'planted') - 3, 'talk', 'happy'],
    [w('neighbor', 'So') - 3, 'cheer', 'grin'], [w('neighbor', 'neighbor') - 2, 'wink', 'wink']];
  const hy = 0.08 * hop(f, w('seeds', 'From') - 2, 9) + 0.07 * hop(f, w('neighbor', 'So') - 2, 10) + 0.05 * hop(f, w('hook', 'no') - 3, 8) + 0.04 * hop(f, w('shells', 'soft') - 3, 8);
  // small steps: toward the board in the explanation beats, toward the stand for the pollen beats
  const toward = sm(k01(f, w('two', 'A') - 6, w('two', 'A') + 8)) * (1 - sm(k01(f, w('shells', 'so') - 8, w('shells', 'so') + 6)));
  const toStand = sm(k01(f, w('pollen', 'But') - 8, w('pollen', 'But') + 8));
  const recoil = -0.08 * hop(f, w('seeds', 'From') - 2, 12);
  const lean = 0.05 * Math.sin(t * 2.1);
  const hp: V3 = [HERO[0] + 0.18 * toward - 0.22 * toStand + lean * 0.3 + recoil, hy, HERO[2] - 0.05 * toward + 0.1 * toStand];
  const heroGaze: V3 | 'cam' = boardShot(name) ? CHART : standShot(name) && f < w('neighbor', 'neighbor') - 4 ? STANDP : name === 'seeds' ? [FRIEND[0], 1.3, FRIEND[2]] : 'cam';
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  // the slice he holds (chest height, in front of his right side); bigger + raised for the close-up
  const close = sm(k01(f, w('shells', 'so') - 4, w('shells', 'so') + 10));
  e.hand = [hp[0] + 0.3 - 0.12 * close, 0.82 + hy + 0.12 * close, hp[2] + 0.32 + 0.1 * close];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [w('hook', 'no') - 2, 'lookSide', 'surprised'], [w('how', 'grow') - 3, 'think', 'smirk'],
    [w('seeds', 'From') - 3, 'present', 'grin'], [w('two', 'normal') - 3, 'point', 'happy'], [w('four', 'make') - 3, 'present', 'proud'],
    [w('three', 'Cross') - 3, 'point', 'grin'], [w('split', "can't") - 3, 'shrug', 'worried'], [w('shells', 'soft') - 3, 'point', 'happy'],
    [w('pollen', 'pollen') - 3, 'present', 'surprised'], [w('neighbor', 'So') - 2, 'cheer', 'happy']];
  const fy = 0.06 * hop(f, w('seeds', 'From') - 2, 9) + 0.05 * hop(f, w('three', 'three') - 2, 8) + 0.05 * hop(f, w('neighbor', 'seedy') - 2, 9);
  const fstep = sm(k01(f, w('two', 'normal') - 8, w('two', 'normal') + 6)) * (1 - sm(k01(f, w('shells', 'so') - 6, w('shells', 'so') + 8)));
  const fp: V3 = [FRIEND[0] + 0.3 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = boardShot(name) ? CHART : standShot(name) ? STANDP : name === 'seeds' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  // ---- story props ----
  const streetSlice = name === 'hook' || name === 'how' || name === 'seeds' || name === 'shells';
  if (streetSlice) { e.slice = 1; e.sliceS = 0.2 + 0.06 * close; }
  if (name === 'hook') e.noSeeds = on(f, w('hook', 'no') - 3, 7);
  if (name === 'how') e.how = on(f, w('how', 'how') - 2, 7);
  if (name === 'seeds') { e.packet = on(f, w('seeds', 'From') - 3, 8); e.packetP = [fp[0] - 0.28, 1.05 + fy, fp[2] + 0.38]; e.seedsTag = on(f, w('seeds', 'seeds') - 3, 7); }
  if (boardShot(name)) {
    e.lMel = on(f, w('two', 'normal') - 3, 10); e.two = 2 * k01(f, w('two', 'two') - 3, w('two', 'sets') + 2);
    e.twoTag = on(f, w('two', 'sets') - 2, 7) * off(f, w('four', 'Breeders') - 2);
    e.rMel = on(f, w('four', 'Breeders') - 3, 10); e.four = 4 * k01(f, w('four', 'make') - 2, w('four', 'four') + 3);
    e.fourTag = on(f, w('four', 'four') - 3, 7) * off(f, w('three', 'Cross') - 2);
    e.merge = k01(f, w('three', 'Cross') - 2, w('three', 'them') + 6); e.cross = on(f, w('three', 'Cross') - 2, 7) * off(f, w('three', 'seed'), 8);
    e.seed = on(f, w('three', 'new') - 3, 8); e.three = 3 * k01(f, w('three', 'seed') - 2, w('three', 'three') + 2);
    e.threeTag = on(f, w('three', 'three') - 3, 7) * off(f, w('split', 'sets'));
    e.split = k01(f, w('split', "can't") - 4, w('split', 'split') + 8); e.cant = on(f, w('split', "can't") - 3, 7);
  }
  if (name === 'shells') {
    e.noSeed = on(f, w('shells', 'never') - 3, 7) * off(f, w('shells', 'just') - 3);
    e.shells = k01(f, w('shells', 'just') - 2, w('shells', 'those') + 12);
    e.shellTag = on(f, w('shells', 'soft') - 3, 7);
  }
  e.stand = true;
  if (standShot(name)) {
    e.beeOn = on(f, w('pollen', 'still') - 3, 8) * off(f, w('neighbor', 'seedy') - 6, 8);
    e.bee = k01(f, w('pollen', 'pollen') - 2, w('pollen', 'planted') + 6);
    e.pollenTag = on(f, w('pollen', 'pollen') - 3, 7) * off(f, w('neighbor', 'So') - 2);
    e.normalTag = on(f, w('pollen', 'normal') - 3, 7) * off(f, w('neighbor', 'So') - 2);
    e.neighborTag = on(f, w('neighbor', 'seedy') - 3, 7);
    e.hearts = on(f, w('neighbor', 'neighbor') - 2, 8);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
void MEL_SEEDY; void MEL_SEEDLESS;
