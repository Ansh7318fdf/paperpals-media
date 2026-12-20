// STAGE - "Swallowed gum": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) swallows his gum; his friend (youngwoman) explains it on a
// BODY CHART board; chart beats are close shots of the board with the gum ball travelling through it.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {GumFx} from './gum';
import {HERO, FRIEND, FACE_Y, BOARD, bw, along, STOMACH, GUT, PATH_IN, CRATE, BIN} from './gum_data';
export {TOTAL, shotAt};
export type Fx = {gum: GumFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const CHART: V3 = bw(300, 420, 0);
const SHOTS = ['hook', 'seven', 'myth', 'sugar', 'base', 'corn', 'hours', 'catch', 'clump', 'spit'];
const chartShot = (n: string) => n === 'sugar' || n === 'base' || n === 'corn' || n === 'hours' || n === 'clump';
const GUT_ALL: [number, number][] = [STOMACH, ...GUT];

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, a car driving past */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = 2.6 + f * 0.016;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#3f6a4a'});
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const face: V3 = [HERO[0], FACE_Y, HERO[2] + 0.05];
  const fx: Fx = {gum: {t, face}};
  const e = fx.gum;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion (hops, leans, steps) ----
  const list: [number, any, any][] = [[0, 'talk', 'happy'], [w('hook', 'swallowed') - 2, 'bounce', 'shock'],
    [w('seven', 'Now') - 3, 'think', 'worried'], [w('seven', 'seven') - 3, 'slump', 'worried'], [w('seven', 'right') - 3, 'shrug', 'worried'],
    [w('myth', 'Nope') - 2, 'lookSide', 'surprised'], [w('myth', 'myth') - 3, 'proud', 'happy'],
    [w('sugar', 'Your') - 3, 'point', 'happy'], [w('base', 'but') - 3, 'think', 'neutral'], [w('corn', 'So') - 3, 'lookSide', 'surprised'],
    [w('hours', 'About') - 3, 'idle', 'worried'], [w('hours', 'Whole') - 3, 'cheer', 'grin'],
    [w('catch', 'catch') - 3, 'talk', 'happy'], [w('catch', 'every') - 3, 'shrug', 'smirk'],
    [w('clump', 'clump') - 3, 'bounce', 'shock'],
    [w('spit', 'So') - 3, 'present', 'grin'], [w('spit', 'spit') - 4, 'lookSide', 'smirk'], [w('spit', 'out') - 1, 'wink', 'wink']];
  const gulpF = w('hook', 'swallowed') - 2;
  const hy = 0.09 * hop(f, gulpF, 10) + 0.07 * hop(f, w('hours', 'Whole') - 2, 10) + 0.08 * hop(f, w('clump', 'clump') - 2, 9) + 0.05 * hop(f, w('myth', 'myth') - 2, 8);
  // small steps: toward the chart in the explanation beats, back for the street beats
  const toward = sm(k01(f, w('sugar', 'Your') - 6, w('sugar', 'Your') + 8)) * (1 - sm(k01(f, w('catch', 'catch') - 8, w('catch', 'catch') + 6)));
  const lean = 0.05 * Math.sin(t * 2.1);
  const hp: V3 = [HERO[0] + 0.18 * toward + lean * 0.3, hy, HERO[2] - 0.05 * toward];
  const heroGaze: V3 | 'cam' = chartShot(name) ? CHART : name === 'myth' ? [FRIEND[0], 1.5, FRIEND[2]] : name === 'catch' ? [CRATE[0], 0.8, CRATE[2]] : name === 'spit' && t > F(19.9) / 30 ? [BIN[0], 0.6, BIN[2]] : 'cam';
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze});
  face[0] = hp[0]; face[1] = FACE_Y + hy;
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [gulpF + 2, 'lookSide', 'surprised'], [w('seven', 'stomach') - 3, 'think', 'smirk'],
    [w('myth', 'Nope') - 3, 'cross', 'smug'], [w('myth', 'myth') - 2, 'point', 'grin'],
    [w('sugar', 'breaks') - 3, 'present', 'happy'], [w('base', 'rubbery') - 3, 'point', 'neutral'], [w('corn', 'squeezes') - 3, 'talk', 'happy'],
    [w('hours', 'forty') - 3, 'present', 'proud'], [w('hours', 'Whole') - 2, 'cheer', 'grin'],
    [w('catch', 'catch') - 3, 'cross', 'worried'], [w('clump', 'and') - 2, 'point', 'worried'], [w('spit', 'So') - 2, 'cheer', 'happy']];
  const fy = 0.06 * hop(f, w('hours', 'Whole') - 1, 9) + 0.05 * hop(f, w('myth', 'Nope') - 2, 8) + 0.05 * hop(f, w('spit', 'So'), 9);
  const fstep = sm(k01(f, w('sugar', 'breaks') - 8, w('sugar', 'breaks') + 6)) * (1 - sm(k01(f, w('catch', 'catch') - 6, w('catch', 'catch') + 8)));
  const fp: V3 = [FRIEND[0] + 0.3 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = chartShot(name) ? (name === 'hours' || name === 'corn' ? CHART : [HERO[0], 1.5, HERO[2]]) : name === 'spit' ? 'cam' : [hp[0], 1.5, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  // ---- story props ----
  if (name === 'hook') {
    e.bubble = 1 - k01(f, gulpF - 3, gulpF + 1);
    e.gulp = k01(f, gulpF, gulpF + 16);
  }
  if (name === 'seven') e.cal = on(f, w('seven', 'seven') - 3, 8);
  if (name === 'myth') { e.myth = on(f, w('myth', 'Nope') - 2, 6); e.mythP = [fp[0] - 0.42, 0.8, fp[2] + 0.3]; }
  const jig = (a: number) => [STOMACH[0] + 6 * Math.sin(t * 7 + a), STOMACH[1] + 4 * Math.cos(t * 9 + a)] as [number, number];
  if (name === 'sugar') {
    // the ball drops down the food pipe into the stomach, then sugar sparkles fly off it
    const u = sm(k01(f, F(5.2), F(5.2) + 12));
    e.ball = u < 1 ? along(PATH_IN, 0.55 + 0.45 * u) : jig(0);
    e.sugar = on(f, w('sugar', 'breaks') - 2, 6);
    e.sugarTag = on(f, w('sugar', 'sugar') - 3, 7);
  }
  if (name === 'base') {
    { const b = Math.abs(Math.sin(t * 6.5)); e.ball = [STOMACH[0] + 8 * Math.sin(t * 3), STOMACH[1] + 22 - 48 * b]; e.ballSq = Math.max(0, 1 - b * 4) * 0.9; }
    e.base = on(f, w('base', 'gum') - 2, 7);
    e.cant = on(f, w('base', "can't") - 3, 7);
  }
  if (name === 'corn') {
    const a = F(9.44), u = sm(k01(f, a + 4, F(12.48) - 2));
    e.ball = along(GUT_ALL, 0.82 * u); e.ballSq = 0.5 + 0.5 * Math.sin(t * 14);
    const uc = sm(k01(f, w('corn', 'kernel') - 6, F(12.48) + 10));
    e.corn = uc > 0 ? along(GUT_ALL, Math.max(0, 0.82 * u - 0.16) * uc + 0.0) : null;
    e.cornTag = on(f, w('corn', 'corn') - 4, 7);
  }
  if (name === 'hours') {
    const a = F(12.48);
    e.clock = on(f, w('hours', 'forty') - 3, 8); e.clockSpin = 3 * sm(k01(f, w('hours', 'forty'), w('hours', 'out') + 4));
    const u = sm(k01(f, w('hours', 'out') - 8, w('hours', 'comes') + 4));
    const v = k01(f, w('hours', 'comes') + 4, w('hours', 'comes') + 22);
    if (v <= 0) { e.ball = along(GUT_ALL, 0.82 + 0.18 * u); e.ballSq = 0.4 + 0.4 * Math.sin(t * 14); }
    else {   // pops out of the bottom of the chart, falls to the sidewalk and bounces
      const B = bw(300, 790, 0.12), yb = Math.abs(Math.cos(v * Math.PI * 1.6)) * (1 - v) * (B[1] - 0.05) + 0.05;
      e.out = [B[0] - 0.1 * v, yb, B[2] + 0.35 * sm(v)];
    }
    e.whole = on(f, w('hours', 'Whole') - 3, 7);
    if (f < a) e.ball = jig(0);
  }
  if (name === 'catch') {
    e.packs = 6 * k01(f, w('catch', 'Swallow') - 3, w('catch', 'day') + 2);
    e.everyday = on(f, w('catch', 'every') - 3, 7);
  }
  if (name === 'clump') {
    e.packs = 6;
    const tgt = (i: number): [number, number] => [300 + 34 * Math.cos(i * 2.1), 545 + 22 * Math.sin(i * 2.1)];
    e.clumps = [];
    for (let i = 0; i < 7; i++) {   // seven gum balls rush down and pile up in the gut
      const u = sm(k01(f, F(17.92) + i * 3, F(17.92) + i * 3 + 12));
      if (u <= 0) continue;
      const path: [number, number][] = [...PATH_IN, [300, 448], [205, 470], [300, 520], tgt(i)];
      e.clumps.push(along(path, 0.4 + 0.6 * u));
    }
    e.blob = sm(k01(f, w('clump', 'clump') + 6, w('clump', 'blockage')));
    e.block = on(f, w('clump', 'blockage') - 3, 7);
  }
  if (name === 'spit') {
    e.spit = k01(f, w('spit', 'spit') - 2, w('spit', 'spit') + 14);
    e.spitTag = on(f, w('spit', 'spit') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
void SHOTS; void BOARD;
