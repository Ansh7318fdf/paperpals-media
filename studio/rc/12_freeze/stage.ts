// STAGE - "Brain freeze": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk by an ice-cream cart. The hero (youngman) licks a cone and gets a brain freeze;
// his friend (youngwoman) explains it on the FREEZE LAB board (head profile: palate, nerve, tongue; blood vessel below).
import React from 'react';
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {Cone, type FreezeFx} from './freeze';
import {HERO, FRIEND, bw} from './freeze_data';
export {TOTAL, shotAt};
export type Fx = {freeze: FreezeFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const CHART: V3 = bw(300, 330, 0);
const boardShot = (n: string) => n === 'cold' || n === 'squeeze' || n === 'rush' || n === 'nerve' || n === 'tongue';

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
  const fx: Fx = {freeze: {t, face: [0, 0, 0], ff: [0, 0, 0]}};
  const e = fx.freeze;
  streetLife(f, P, K);
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'think', 'happy'], [w('hook', 'freeze') - 2, 'ouch', 'shock'],
    [w('hook', 'fix') - 3, 'lookSide', 'surprised'],
    [w('mouth', 'already') - 3, 'shrug', 'worried'],
    [w('cold', 'Ice') - 3, 'think', 'neutral'], [w('cold', 'roof') - 3, 'lookSide', 'surprised'],
    [w('squeeze', 'so') - 3, 'slump', 'worried'], [w('squeeze', 'squeeze') - 3, 'ouch', 'tired'],
    [w('rush', 'then') - 3, 'shrug', 'surprised'], [w('rush', 'rushes') - 3, 'ouch', 'shock'],
    [w('nerve', 'A') - 3, 'think', 'worried'], [w('nerve', 'feels') - 3, 'lookSide', 'surprised'],
    [w('blame', 'but') - 3, 'ouch', 'rage'], [w('blame', 'forehead') - 3, 'shrug', 'angry'],
    [w('fix', 'The') - 3, 'lookSide', 'surprised'],
    [w('tongue', 'press') - 3, 'think', 'neutral'], [w('tongue', 'roof') - 3, 'eureka', 'happy'],
    [w('end', 'It') - 3, 'proud', 'proud'], [w('end', 'pain') - 3, 'think', 'happy'], [w('end', 'fast') - 3, 'wink', 'wink']];
  const hy = 0.08 * hop(f, w('hook', 'freeze') - 2, 10) + 0.06 * hop(f, w('rush', 'rushes') - 3, 9) + 0.06 * hop(f, w('blame', 'but') - 3, 9)
    + 0.05 * hop(f, w('tongue', 'roof') - 3, 9) + 0.05 * hop(f, w('end', 'fast') - 3, 9);
  const sway = 0.04 * Math.sin(t * 2.1);
  const step = sm(k01(f, w('blame', 'but') - 6, w('blame', 'but') + 6)) * (1 - sm(k01(f, w('fix', 'The') - 4, w('fix', 'The') + 8)));
  const hp: V3 = [HERO[0] + sway * 0.3 - 0.12 * step, hy, HERO[2] + 0.06 * step];
  const heroGaze: V3 | 'cam' = boardShot(name) ? CHART : name === 'mouth' || name === 'fix' ? [FRIEND[0], 1.3, FRIEND[2]] : 'cam';
  const bite = sm(k01(f, 4, 26)) * 0.5 + 0.5 * sm(k01(f, w('end', 'pain') - 3, w('end', 'pain') + 14));
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze, handR: React.createElement(Cone, {bite})});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'idle', 'neutral'], [w('hook', "There's") - 3, 'eureka', 'grin'],
    [w('mouth', 'and') - 3, 'think', 'smirk'], [w('mouth', 'mouth') - 3, 'point', 'happy'],
    [w('cold', 'Ice') - 3, 'point', 'happy'], [w('cold', 'roof') - 3, 'present', 'proud'],
    [w('squeeze', 'blood') - 3, 'point', 'surprised'], [w('rush', 'then') - 3, 'present', 'surprised'], [w('rush', 'blood') - 3, 'eureka', 'grin'],
    [w('nerve', 'A') - 3, 'point', 'happy'], [w('blame', 'but') - 3, 'shrug', 'smirk'],
    [w('fix', 'The') - 3, 'eureka', 'grin'], [w('tongue', 'press') - 3, 'think', 'happy'], [w('tongue', 'tongue') - 3, 'point', 'proud'],
    [w('end', 'It') - 3, 'present', 'happy'], [w('end', 'fast') - 3, 'cheer', 'happy']];
  const fy = 0.06 * hop(f, w('fix', 'The') - 3, 9) + 0.05 * hop(f, w('hook', "There's") - 3, 8) + 0.05 * hop(f, w('rush', 'blood') - 3, 8) + 0.05 * hop(f, w('end', 'fast') - 3, 9);
  const fstep = sm(k01(f, w('cold', 'Ice') - 8, w('cold', 'Ice') + 6)) * (1 - sm(k01(f, w('blame', 'but') - 6, w('blame', 'but') + 8)))
    + sm(k01(f, w('tongue', 'press') - 8, w('tongue', 'press') + 6)) * (1 - sm(k01(f, w('end', 'It') - 6, w('end', 'It') + 8)));
  const fp: V3 = [FRIEND[0] + (name === 'end' ? 0.1 : 0) - 0.12 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.1 * fstep];
  const friendGaze: V3 | 'cam' = boardShot(name) ? CHART : name === 'fix' || name === 'mouth' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- story props ----
  if (name === 'hook') {
    e.frost = on(f, w('hook', 'freeze') - 3, 8);
    e.pain = on(f, w('hook', 'freeze') - 2, 6);
    e.whyTag = on(f, w('hook', 'Brain') + 4, 7);
  }
  if (name === 'mouth') { e.arrow = on(f, w('mouth', 'already') - 3, 8); e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2]; }
  if (boardShot(name)) {
    e.head = name === 'cold' ? on(f, w('cold', 'Ice') - 4, 10) : 1;
    e.vessel = name === 'squeeze' || name === 'rush' ? on(f, w('squeeze', 'so') - 4, 10) : name === 'nerve' || name === 'tongue' ? 1 : 0;
    e.chill = name === 'cold' ? k01(f, w('cold', 'chills') - 2, w('cold', 'roof') + 4) : name === 'tongue' ? 1 : 1;
    e.flakes = name === 'cold' ? on(f, w('cold', 'roof') - 3, 8) : 1;
    e.scoop = name === 'cold' ? k01(f, w('cold', 'Ice') - 2, w('cold', 'mouth') + 6) * 1.25 : 0;
    e.roofTag = name === 'cold' ? on(f, w('cold', 'roof') - 3, 7) : 0;
    // vessel: normal (140) -> squeezed (40) -> wide open (180); blood slows in the squeeze, then rushes
    const sq = sm(k01(f, w('squeeze', 'squeeze') - 6, w('squeeze', 'tight') + 4)), op = sm(k01(f, w('rush', 'open') - 4, w('rush', 'wide') + 6));
    e.gap = 140 - 100 * sq * (1 - op) + 40 * op - (1 - sq) * 0;
    e.flow = t * (0.35 - 0.25 * sq * (1 - op)) + (op > 0 ? 1.6 * sm(k01(f, w('rush', 'open') - 4, w('rush', 'in') + 10)) + Math.max(0, t - T('rush', 'open')) * 0.6 : 0);
    if (name === 'squeeze') e.squeezeTag = on(f, w('squeeze', 'squeeze') - 3, 7);
    if (name === 'rush') e.rushTag = on(f, w('rush', 'rushes') - 4, 7);
    if (name === 'nerve' || name === 'tongue') {
      e.gap = 180; e.flow = 0.6 + t * 0.9;
      e.nerve = name === 'nerve' ? k01(f, w('nerve', 'nerve') - 3, w('nerve', 'rush') + 2) : 1;
      e.nerveTag = name === 'nerve' ? on(f, w('nerve', 'nerve') - 3, 7) : 0;
      e.bPain = name === 'nerve' ? on(f, w('nerve', 'rush') - 3, 7) * 1 : 1 - k01(f, w('tongue', 'roof') - 2, w('tongue', 'mouth') + 10);
    }
    if (name === 'tongue') {
      e.tongue = k01(f, w('tongue', 'press') - 2, w('tongue', 'tongue') + 4);
      e.warm = k01(f, w('tongue', 'warm') - 2, w('tongue', 'mouth') + 6);
      e.chill = 1 - 0.0 * e.warm;
      e.tongueTag = on(f, w('tongue', 'tongue') - 3, 7);
    }
  }
  if (name === 'blame') {
    e.pain = on(f, w('blame', 'but') - 3, 6);
    e.blameTag = on(f, w('blame', 'forehead') - 3, 7);
  }
  if (name === 'fix') e.fixTag = on(f, w('fix', 'The') - 2, 7);
  if (name === 'end') {
    e.pain = off(f, w('end', 'pain') - 3, 14) * on(f, w('end', 'It') - 4, 1);
    e.fadeTag = on(f, w('end', 'fades') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
