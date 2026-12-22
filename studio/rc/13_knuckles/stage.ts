// STAGE - "Knuckle cracking": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) cracks his knuckles; his friend (youngwoman) explains the
// 50-year one-hand test and the gas bubble on the KNUCKLE TEST board (two hands on top, a finger joint below).
// Dr. Unger (a real person) is shown only as a name card on the board, never drawn.
import React from 'react';
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {Trophy, type KnFx} from './knuckles';
import {HERO, FRIEND, bw} from './knuckles_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {kn: KnFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const HANDS_PT: V3 = bw(300, 260, 0);
const JOINT_PT: V3 = bw(300, 640, 0);
const topShot = (n: string) => n === 'left' || n === 'right' || n === 'result';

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
  const fx: Fx = {kn: {t, face: [0, 0, 0], ff: [0, 0, 0], hands: [0, 0, 0]}};
  const e = fx.kn;
  streetLife(f, P, K);
  const jointOn = f >= w('pop', 'bones') - 8;
  // ---- the hero: cracks his knuckles, new pose on every beat + body motion ----
  const crackA = -12, crackB = w('pop', 'That') - 6;
  const list: [number, any, any][] = [[crackA, 'crack', 'happy'], [w('hook', 'arthritis') - 3, 'shrug', 'surprised'],
    [w('proof', 'one') - 3, 'lookSide', 'surprised'], [w('proof', 'fifty') - 3, 'think', 'neutral'],
    [S('left') - 3, 'crack', 'happy'], [w('left', 'twice') - 3, 'lookSide', 'surprised'],
    [w('right', 'not') - 3, 'shrug', 'worried'], [w('result', 'No') - 3, 'cheer', 'happy'],
    [crackB, 'crack', 'grin'], [w('pop', 'bones') - 3, 'lookSide', 'surprised'],
    [w('bubble', 'gas') - 3, 'think', 'surprised'], [w('bubble', 'joint') - 3, 'eureka', 'happy'],
    [w('end', 'And') - 3, 'lookSide', 'surprised'], [w('end', 'Ig') - 4, 'cheer', 'proud'], [w('end', 'Prize') - 2, 'wink', 'wink']];
  const hy = 0.06 * hop(f, w('hook', 'arthritis') - 3, 9) + 0.06 * hop(f, w('result', 'No') - 3, 9) + 0.07 * hop(f, w('end', 'Ig') - 4, 10)
    + 0.05 * hop(f, w('bubble', 'joint') - 3, 9);
  const sway = 0.04 * Math.sin(t * 2.1);
  const lean = sm(k01(f, w('end', 'And') - 6, w('end', 'And') + 6));
  const hp: V3 = [HERO[0] + sway * 0.3 + 0.08 * lean, hy, HERO[2] + 0.05 * lean];
  const heroGaze: V3 | 'cam' = topShot(name) ? HANDS_PT : (name === 'bubble' || (name === 'pop' && jointOn)) ? JOINT_PT : name === 'proof' ? [FRIEND[0], 1.3, FRIEND[2]] : 'cam';
  const tro = f >= w('end', 'Ig') - 4 ? React.createElement(Trophy, {s: 0.4 + 0.6 * sm(k01(f, w('end', 'Ig') - 4, w('end', 'Ig') + 4)) + 0.12 * hop(f, w('end', 'Ig') + 2, 8)}) : undefined;
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze, handR: tro});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  e.hands = [hp[0], 0.86 + hp[1], hp[2] + 0.2];
  // POP! on every crack while he is in the crack pose (hook + the start of 'pop')
  if (name === 'hook' && f < w('hook', 'arthritis') - 3) e.pop = ((f - crackA) % 15) / 15;
  if (name === 'pop' && f >= crackB + 4 && f < w('pop', 'bones') - 3) e.pop = ((f - crackB) % 15) / 15;
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [w('hook', "won't") - 3, 'point', 'smirk'], [w('hook', 'arthritis') - 3, 'eureka', 'grin'],
    [w('proof', 'one') - 3, 'present', 'happy'], [w('proof', 'fifty') - 3, 'eureka', 'grin'],
    [S('left') - 3, 'point', 'happy'], [w('left', 'twice') - 3, 'present', 'proud'],
    [w('right', 'not') - 3, 'shrug', 'smirk'], [S('result') - 3, 'point', 'surprised'], [w('result', 'No') - 3, 'cheer', 'happy'],
    [w('pop', 'That') - 3, 'point', 'smirk'], [w('pop', 'bones') - 3, 'shrug', 'smirk'],
    [w('bubble', 'gas') - 3, 'point', 'happy'], [w('bubble', 'joint') - 3, 'present', 'proud'],
    [w('end', 'And') - 3, 'think', 'smirk'], [w('end', 'Ig') - 3, 'cheer', 'happy']];
  const fy = 0.05 * hop(f, w('hook', 'arthritis') - 3, 8) + 0.06 * hop(f, w('proof', 'fifty') - 3, 9) + 0.05 * hop(f, w('result', 'No') - 3, 8) + 0.05 * hop(f, w('end', 'Ig') - 3, 9);
  const fstep = sm(k01(f, S('left') - 8, S('left') + 6)) * (1 - sm(k01(f, w('end', 'And') - 6, w('end', 'And') + 8)));
  const fp: V3 = [FRIEND[0] + (name === 'end' ? 0.08 : 0) - 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = topShot(name) ? HANDS_PT : (name === 'bubble' || (name === 'pop' && jointOn)) ? JOINT_PT : name === 'proof' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- story props ----
  if (name === 'hook') {
    e.arthTag = on(f, w('hook', 'knuckles') - 2, 7) * off(f, w('hook', 'arthritis') - 4, 4);
    e.mythTag = on(f, w('hook', 'arthritis') - 3, 7);
  }
  if (name === 'proof') e.yearsTag = on(f, w('proof', 'fifty') - 3, 7);
  const after = name === 'pop' || name === 'bubble';
  if (topShot(name) || after) {
    e.lHand = name === 'left' ? on(f, S('left') + 1, 10) : 1;
    e.ungerTag = name === 'left' ? on(f, w('left', 'Unger') - 4, 7) : name === 'right' || after ? 1 : 0;
    e.lLab = name === 'left' ? on(f, w('left', 'left') - 3, 7) : name === 'result' ? off(f, w('result', 'arthritis') - 5, 5) : name === 'right' ? 1 : 0;
    e.lPops = after ? 0 : name === 'result' ? off(f, w('result', 'No') - 4, 6) : on(f, w('left', 'cracked') - 2, 6);
    if (name === 'left') e.twiceTag = on(f, w('left', 'twice') - 3, 7);
    e.rHand = name === 'left' ? 0 : name === 'right' ? on(f, S('right') - 1, 8) : 1;
    e.rLab = name === 'right' ? on(f, w('right', 'right') - 3, 6) : name === 'result' ? off(f, w('result', 'arthritis') - 5, 5) : 0;
    e.no = name === 'left' ? 0 : name === 'right' ? on(f, w('right', 'not') - 2, 7) : 1;
    if (after) { e.checkL = 1; e.checkR = 1; }
    if (name === 'result') {
      e.yearTag = on(f, S('result') - 1, 4); e.year = 1 + 49 * sm(k01(f, S('result') + 2, w('result', 'later') + 6));
      e.checkL = on(f, w('result', 'No') - 3, 7); e.checkR = on(f, w('result', 'either') - 3, 7);
      e.fineTag = on(f, w('result', 'arthritis') - 3, 7);
    }
  }
  if (jointOn && (name === 'pop' || name === 'bubble')) {
    e.joint = name === 'pop' ? on(f, w('pop', 'bones') - 8, 8) : 1;
    if (name === 'pop') {
      e.grind = on(f, w('pop', 'bones') - 2, 4) * off(f, w('pop', 'grinding') - 1, 6);
      e.xMark = on(f, w('pop', 'grinding') - 1, 6);
      e.bonesTag = on(f, w('pop', 'grinding') - 3, 7);
    } else {
      e.gap = 26 * sm(k01(f, w('bubble', 'gas') - 6, w('bubble', 'bubble') + 2));
      e.bubble = on(f, w('bubble', 'bubble') - 3, 8);
      e.gasTag = on(f, w('bubble', 'gas') - 3, 7);
      e.fluidTag = on(f, w('bubble', 'fluid') - 3, 7);
    }
  }
  if (name === 'end') {
    e.rewardTag = on(f, w('end', 'reward') - 3, 7) * off(f, w('end', 'Ig') - 5, 4);
    e.igTag = on(f, w('end', 'Ig') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
