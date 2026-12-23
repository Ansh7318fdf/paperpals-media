// STAGE - "Mars without a spacesuit": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// MARS (hook..black): "you" (youngman, no suit) step out of the hab onto the red dust, a clapperboard + BOOM? (the movie myth)
// gets an X, an AIR panel shows Earth vs Mars, spit bubbles at the mouth, a 15 s countdown and a blackout veil.
// LAB 1966 (real..end, sepia): the test subject (man, white suit + helmet) in the vacuum chamber, the technician (goldman) at
// the console; the hose pops off, the alarm spins, the gauge drops, spit bubbles, he faints, the lever, air back in, thumbs up.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {MarsFx} from './mars';
import {DOOR, HERO, HEAD_Y, PANEL, SUBJ, TECH, GAUGE, PORT, CH} from './mars_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {mx: MarsFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** pops in at a, out at b (negative = leaving; mars.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };
const MARS = ['hook', 'myth', 'air', 'boil', 'black'];

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, mars = MARS.includes(name);
  const fx: Fx = {mx: {t, cam: [0, 1, 10], hf: [HERO[0], HEAD_Y, HERO[2]], sf: [SUBJ[0], HEAD_Y, SUBJ[2]], tf: [TECH[0], HEAD_Y, TECH[2]]}};
  const e = fx.mx;
  const extra: string[] = [];
  if (mars) {
    e.dust = 1;
    // ---- "you": walk out of the hab door to the mark, then a new pose on every beat ----
    const wk = sm(k01(f, -2, 34)), start: V3 = [DOOR[0] + 0.05, 0, DOOR[2] + 0.12];
    let p: V3 = [start[0] + (HERO[0] - start[0]) * wk, 0, start[2] + (HERO[2] - start[2]) * wk];
    const list: [number, any, any][] = [[-30, 'walk', 'happy'], [34, 'idle', 'neutral'], [w('hook', 'spacesuit') - 3, 'shrug', 'surprised'],
      [S('myth') - 2, 'think', 'neutral'], [w('myth', 'explode') - 3, 'bounce', 'shock'], [w('myth', "wouldn't") - 3, 'shrug', 'smug'],
      [S('air') - 2, 'lookSide', 'neutral'], [w('air', 'thinner') - 3, 'point', 'surprised'],
      [S('boil') - 2, 'think', 'worried'], [w('boil', 'boil') - 6, 'shiver', 'shock'], [w('boil', 'body') - 3, 'ouch', 'tired'],
      [S('black') - 2, 'tired', 'tired'], [w('black', 'seconds') - 3, 'ouch', 'tired'], [w('black', 'black') - 3, 'slump', 'tired']];
    // recoil hop at "explode", lean toward the panel, dizzy wobble in the blackout
    const rec = hop(f, w('myth', 'explode') - 3, 10), dz = name === 'black' ? sm(k01(f, S('black'), S('real'))) : 0;
    p = [p[0] - 0.05 * rec + (name === 'air' ? 0.05 * sm(k01(f, S('air'), S('air') + 12)) : 0) + 0.07 * dz * Math.sin(t * 5.5), 0.06 * rec, p[2] + 0.015 * Math.sin(t * 1.9)];
    const gz: V3 | 'cam' = name === 'air' ? [PANEL.c[0], 1.0, PANEL.c[1]] : name === 'myth' && f < w('myth', "wouldn't") - 3 ? [p[0] - 0.5, 1.5, p[2]] : 'cam';
    P.push({who: 'youngman', p, ...seq(f, list), seed: 1.7, gaze: gz, view: f < 34 ? 'front' : undefined});
    e.hf = [p[0], HEAD_Y + p[1] - 0.04 * dz, p[2]];
    // ---- props ----
    if (name === 'hook') { e.land = k01(f, w('hook', 'Mars') - 4, w('hook', 'Mars') + 14); e.noSuit = on(f, w('hook', 'without') - 2, 7); }
    if (name === 'myth') {
      e.clap = io(f, S('myth') + 1, 8, w('myth', 'explode') - 4, 6); e.clapShut = k01(f, w('myth', 'Movies') + 6, w('myth', 'Movies') + 12);
      e.boom = io(f, w('myth', 'explode') - 3, 7, S('air') - 5, 5);
      e.xk = io(f, w('myth', "wouldn't") - 2, 6, S('air') - 5, 5); e.nope = on(f, w('myth', "wouldn't"), 7);
    }
    if (name === 'air') { e.panel = on(f, S('air') + 1, 12); e.bars = k01(f, w('air', 'over') - 4, w('air', 'hundred') + 2); e.thin = k01(f, w('air', 'thinner') - 6, w('air', 'thinner') + 8); }
    if (name === 'boil') {
      e.spit = k01(f, w('boil', 'spit') - 2, w('boil', 'boil') + 4) * 0.45 + 0.55 * k01(f, w('boil', 'boil') - 4, w('boil', 'boil') + 6);
      e.boilTag = on(f, w('boil', 'boil') - 4, 7); e.temp = on(f, w('boil', 'body') - 3, 7);
    }
    if (name === 'black') {
      e.timer = io(f, S('black') + 3, 8, w('black', 'black') + 2, 6); e.count = 15 - 15 * sm(k01(f, w('black', 'about') - 2, w('black', 'black') - 2));
      e.veil = 0.94 * sm(k01(f, w('black', 'black') - 4, S('real') - 1));
      e.spit = 0.4;
    }
  } else {
    extra.push('sepia');
    e.helmet = 1;
    // ---- the test subject inside the chamber ----
    const sl: [number, any, any][] = [[-30, 'idle', 'neutral'], [S('lab') - 2, 'wave', 'happy'], [w('lab', 'suit') - 4, 'proud', 'smug'],
      [w('leak', 'leaked') - 2, 'bounce', 'shock'], [w('leak', 'vacuum') - 3, 'shrug', 'worried'],
      [S('bubble') - 2, 'tired', 'worried'], [w('bubble', 'bubbling') - 4, 'ouch', 'tired'], [w('bubble', 'fainted') - 3, 'slump', 'tired'],
      [w('end', 'woke') - 3, 'idle', 'surprised'], [w('end', 'and') - 3, 'cheer', 'grin']];
    const jolt = hop(f, w('leak', 'leaked') - 2, 10), wob = name === 'bubble' ? sm(k01(f, S('bubble'), w('bubble', 'fainted'))) : 0;
    const out = (name === 'bubble' ? sm(k01(f, w('bubble', 'fainted') - 3, w('bubble', 'fainted') + 8)) : name === 'pump' ? 1 : name === 'end' ? 1 - sm(k01(f, w('end', 'woke') - 3, w('end', 'woke') + 6)) : 0);
    const sp: V3 = [SUBJ[0] + 0.05 * wob * Math.sin(t * 6) + 0.01 * Math.sin(t * 1.3), 0.05 * jolt + 0.04 * hop(f, w('end', 'and') - 3, 10), SUBJ[2]];
    P.push({who: 'man', p: sp, ...seq(f, sl), seed: 2.6, gaze: name === 'lab' || name === 'pump' ? [TECH[0], 1.1, TECH[2]] : 'cam'});
    e.sf = [sp[0], HEAD_Y + sp[1] - 0.05 * out, sp[2]];
    // ---- the technician at the console ----
    const tl: [number, any, any][] = [[-30, 'think', 'neutral'], [S('lab') - 2, 'talk', 'smirk'], [w('lab', 'suit') - 4, 'present', 'neutral'],
      [w('leak', 'leaked') - 1, 'bounce', 'shock'], [w('leak', 'vacuum') - 3, 'point', 'shock'],
      [S('bubble') - 2, 'lookSide', 'worried'], [w('bubble', 'fainted') - 3, 'shrug', 'shock'],
      [S('pump') - 2, 'pull', 'rage'], [w('pump', 'back') - 3, 'point', 'worried'], [S('end') - 2, 'lookSide', 'worried'], [w('end', 'and') - 3, 'cheer', 'grin']];
    const tj = hop(f, w('leak', 'leaked') - 1, 9), lean = name === 'pump' ? 0.06 * sm(k01(f, S('pump'), S('pump') + 8)) : 0;
    const tp: V3 = [TECH[0] + lean + 0.015 * Math.sin(t * 1.7 + 2), 0.05 * tj + 0.04 * hop(f, w('end', 'and') - 3, 10), TECH[2]];
    const tg: V3 | 'cam' = name === 'real' || name === 'pump' ? [GAUGE[0], GAUGE[1], GAUGE[2]] : name === 'end' && f > w('end', 'and') - 3 ? 'cam' : [PORT.c[0], PORT.c[1] + 0.2, CH.z1];
    P.push({who: 'goldman', p: tp, ...seq(f, tl), seed: 4.1, gaze: tg});
    e.tf = [tp[0], HEAD_Y + tp[1], tp[2]];
    // ---- props ----
    if (name === 'real') e.trueStory = on(f, w('real', 'really') - 3, 7);
    if (name === 'lab') e.year = on(f, w('lab', '1966') - 2, 7);
    const leakAt = w('leak', 'leaked') - 1;
    e.hose = k01(f, leakAt, leakAt + 6);
    e.puff = name === 'leak' ? 1 : name === 'bubble' ? 1 - k01(f, S('bubble'), S('bubble') + 25) : 0;
    e.alarm = f >= leakAt && f < S('end') ? 1 : 0;
    e.gauge = f < leakAt ? 0.9 + 0.015 * Math.sin(t * 3) : f < S('pump') ? 0.9 - 0.87 * sm(k01(f, leakAt, leakAt + 22)) + 0.01 * Math.sin(t * 20)
      : 0.03 + 0.82 * sm(k01(f, w('pump', 'pumped') + 4, w('pump', 'in') + 4)) + 0.01 * Math.sin(t * 3);
    if (name === 'leak') e.leakTag = on(f, leakAt + 2, 7);
    if (name === 'bubble') { e.bubble = k01(f, w('bubble', 'saliva') - 3, w('bubble', 'bubbling') + 2) * (1 - k01(f, w('bubble', 'fainted'), w('bubble', 'fainted') + 8));
      e.bubTag = io(f, w('bubble', 'saliva') - 2, 7, w('bubble', 'fainted') - 5, 5); e.faintTag = on(f, w('bubble', 'fainted') - 2, 7); }
    if (name === 'pump') { e.lever = k01(f, w('pump', 'pumped') - 5, w('pump', 'pumped') + 3); e.arrows = k01(f, w('pump', 'pumped') - 2, w('pump', 'pumped') + 6); e.airTag = on(f, w('pump', 'air') - 3, 7); }
    if (name === 'end') { e.lever = 1; e.arrows = 1 - k01(f, S('end'), S('end') + 15); e.fineTag = on(f, w('end', 'was') - 4, 7); }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
