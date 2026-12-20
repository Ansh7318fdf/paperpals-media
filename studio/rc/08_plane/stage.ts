// STAGE - "Why airplane food tastes bland": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location (the airliner cabin): the hero in the left window seat with his meal tray, passengers around him.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {PlaneFx} from './plane';
import {HERO, FACE, COLS, ROWS, TRAY, WIN} from './plane_data';
export {TOTAL, shotAt};
export type Fx = {plane: PlaneFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const TRAYP: V3 = [TRAY.c[0], TRAY.top + 0.05, TRAY.c[1]];
const WINP: V3 = [WIN[0], WIN[1], WIN[2]];

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {plane: {t, face: FACE}};
  const e = fx.plane;
  // ---- the hero ----
  const list: [number, any, any][] = [[0, 'slump', 'tired'], [w('chef', 'and') - 3, 'shrug', 'smirk'], [w('air', 'Up') - 3, 'point', 'surprised'],
    [w('nose', 'Your') - 3, 'think', 'worried'], [w('salt', 'salty') - 3, 'idle', 'sad'], [w('sweet', 'Sweet') - 3, 'slump', 'sad'],
    [w('roar', 'engine') - 3, 'bounce', 'shock'], [w('noise', 'Scientists') - 3, 'think', 'neutral'], [w('umami', 'boosts') - 3, 'eureka', 'grin'],
    [w('tomato', "That's") - 3, 'present', 'happy'], [w('end', 'Next') - 3, 'point', 'grin'], [w('end', 'try') - 3, 'wink', 'wink']];
  const gz: V3 | 'cam' = name === 'air' || name === 'roar' ? WINP : name === 'salt' || name === 'sweet' || name === 'tomato' || name === 'chef' ? TRAYP : 'cam';
  P.push({who: 'youngman', p: HERO, sit: true, ...seq(f, list), seed: 1.7, gaze: gz});
  // ---- passengers ----
  const nb = name === 'roar' ? {act: 'bounce' as const, expr: 'shock' as const} : {act: 'idle' as const, expr: 'neutral' as const};
  P.push({who: 'youngwoman', p: [COLS[1], 0, ROWS[0]], sit: true, ...nb, seed: 3.1, gaze: name === 'roar' ? WINP : [COLS[1], 0.6, ROWS[0] + 0.4]});
  P.push({who: 'goldman', p: [COLS[2], 0, ROWS[0]], sit: true, act: 'idle', expr: name === 'roar' ? 'surprised' : 'closed', seed: 5.3});
  P.push({who: 'woman', p: [COLS[3], 0, ROWS[0]], sit: true, act: 'idle', expr: 'happy', seed: 2.2, gaze: [COLS[4], 1, ROWS[0]]});
  P.push({who: 'man', p: [COLS[4], 0, ROWS[0]], sit: true, act: 'talk', expr: 'happy', seed: 4.4, gaze: [COLS[3], 1, ROWS[0]]});
  P.push({who: 'grandma', p: [COLS[0], 0, ROWS[1]], sit: true, act: 'idle', expr: 'tired', seed: 6.1, bg: true});
  P.push({who: 'shopper', p: [COLS[1], 0, ROWS[1]], sit: true, act: 'idle', expr: 'neutral', seed: 7.7, bg: true});
  P.push({who: 'kid', p: [COLS[4], 0, ROWS[1]], sit: true, act: 'bounce', expr: 'happy', seed: 8.2, bg: true});
  P.push({who: 'shopper2', p: [COLS[2], 0, ROWS[2]], sit: true, act: 'idle', expr: 'neutral', seed: 9.4, bg: true});
  P.push({who: 'rancher', p: [COLS[3], 0, ROWS[2]], sit: true, act: 'idle', expr: 'closed', seed: 1.1, bg: true});
  // ---- props ----
  if (name === 'hook') e.bland = on(f, w('hook', 'bland') - 2);
  if (name === 'chef') e.chef = on(f, w('chef', "chef's") - 3);
  if (name === 'air') { e.dry = on(f, w('air', 'dry') - 2); e.thin = on(f, w('air', 'thin') - 2); }
  if (name === 'nose') { e.puff = on(f, w('nose', 'dries') - 2, 6); e.dryNose = on(f, w('nose', 'dries') - 1); }
  if (name === 'salt') {
    const k = on(f, w('salt', 'salty') - 2), drop = sm(k01(f, w('salt', 'weaker') - 6, w('salt', 'weaker') + 8));
    e.mSalt = {k, level: 1 - 0.3 * drop, label: 'SALT', col: '#3a8fe0', badge: drop > 0.6 ? '-30%' : undefined, arrow: drop > 0.3 ? -1 : undefined};
  }
  if (name === 'sweet') {
    const k = on(f, w('sweet', 'Sweet') - 2), drop = sm(k01(f, w('sweet', 'fades') - 2, w('sweet', 'too') + 6));
    e.mSweet = {k, level: 1 - 0.2 * drop, label: 'SWEET', col: '#f06aa0', arrow: drop > 0.3 ? -1 : undefined}; e.cakeGrey = drop;
  }
  if (name === 'roar') { e.waves = on(f, w('roar', 'engine') - 1, 5); e.db = on(f, w('roar', 'roar') - 2); }
  if (name === 'noise' || name === 'umami') {
    const k = name === 'noise' ? on(f, w('noise', 'loud') - 2) : 1, d = name === 'noise' ? sm(k01(f, w('noise', 'dulls') - 2, w('noise', 'sweet') + 6)) : 1;
    e.mSweet2 = {k, level: 0.8 - 0.35 * d, label: 'SWEET', col: '#f06aa0', arrow: d > 0.3 ? -1 : undefined};
    if (name === 'umami') { const u = sm(k01(f, w('umami', 'boosts') - 2, w('umami', 'umami') + 4));
      e.mUmami = {k: on(f, w('umami', 'boosts') - 3), level: 0.45 + 0.5 * u, label: 'UMAMI', col: '#2fb24a', arrow: u > 0.3 ? 1 : undefined}; }
  }
  if (name === 'tomato') { e.glasses = on(f, w('tomato', 'tomato') - 2); e.eq = on(f, w('tomato', 'beer') - 2); }
  if (name === 'end') { e.glasses = 1; e.tryOne = on(f, w('end', 'try') - 2); }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
