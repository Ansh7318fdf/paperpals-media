// STAGE - "What if the Sun vanished?": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location: the 1930s downtown sidewalk. The hero (youngman) wonders; his friend (youngwoman) explains on the SPACE board
// (SPACE: the Sun poofs out; LIGHT: the last light travels to Earth, 8:20; ORBIT: Earth keeps circling an empty spot;
// MOON: sunlight bounces off the Moon; COLD: thermometer, days, freezer). The street beats look east down the street, where
// the Sun still shines... until it poofs out and the sky goes black; then the Moon goes dark too.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {SuFx, Panel} from './sun';
import {HERO, FRIEND, bw, SKY_SUN, SKY_MOON} from './sun_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {su: SuFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
/** a card that pops in at a and pops OUT at b (negative values = leaving; sun.tsx animates the exit) */
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };

/** background life: passers-by on the far sidewalk, one on the near sidewalk behind the action, cars parked / driving */
function streetLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = 3.2 + f * 0.014;
  P.push({who: 'shopper', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true});
  P.push({who: 'goldman', p: [b, 0, 20.4], act: 'walk', bg: true});
  P.push({who: 'grandma', p: [c, 0, 5.0], act: 'walk', pace: 0.8, bg: true});
  K.push({p: [9.0, 0, 16.95], ry: 0, col: '#2f4f6a'}, {p: [-4.5, 0, 16.95], ry: 0, col: '#8a3b2e'});
}

export const BOARD_SHOTS = ['hook', 'light', 'gravity', 'bounce', 'cold'];
const PANEL: Record<string, Panel> = {hook: 'space', eight: 'space', light: 'light', gravity: 'orbit', black: 'orbit', twist: 'orbit', moon: 'moon', bounce: 'moon', cold: 'cold', last: 'cold'};
const LOOK_PT: V3 = bw(300, 420, 0);
/** how dark the sky is (0 = day, 1 = black night) */
export function nightAt(f: number) { return f < S('black') ? 0 : sm(k01(f, w('black', 'sky') - 2, w('black', 'black') + 6)); }

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {su: {t, face: [0, 0, 0], ff: [0, 0, 0], panel: PANEL[name] ?? 'space'}};
  const e = fx.su, night = nightAt(f), street = !BOARD_SHOTS.includes(name);
  e.board = !street;   // the board only exists for its close-ups (seen side-on it cluttered the street shots)
  streetLife(f, P, K);
  // ---- the sky (street shots) ----
  if (street) {
    e.night = night;
    const pf = S('black') + 3;
    e.skySun = f < pf ? 1 + 0.03 * Math.sin(t * 3) : Math.max(0, 1 - sm(k01(f, pf, pf + 8))) * (1 + 0.25 * Math.sin(Math.PI * k01(f, pf, pf + 8)));
    if (f >= pf) e.skyPoof = k01(f, pf, pf + 16);
    if (f >= w('black', 'black')) { e.skyMoon = name === 'black' ? on(f, w('black', 'black') + 4, 10) : 1; e.skyMoonDark = name === 'last' ? 1 : name === 'moon' ? sm(k01(f, w('moon', 'dark') - 3, w('moon', 'dark') + 10)) : 0; }
  }
  // ---- the hero: new pose on every beat + body motion ----
  const list: [number, any, any][] = [[-12, 'think', 'neutral'], [S('eight') - 3, 'eureka', 'surprised'], [w('eight', 'minutes') + 2, 'lookSide', 'happy'],
    [S('light') - 3, 'think', 'neutral'], [S('gravity') - 3, 'lookSide', 'surprised'], [w('gravity', 'empty') - 3, 'think', 'worried'],
    [S('black') - 2, 'lookSide', 'happy'], [w('black', 'sky') - 3, 'eureka', 'shock'], [S('twist') - 3, 'lookSide', 'surprised'],
    [S('moon') - 3, 'lookSide', 'worried'], [w('moon', 'dark') - 3, 'shrug', 'shock'], [S('bounce') - 3, 'think', 'neutral'],
    [S('cold') - 3, 'shiver', 'worried'], [w('last', 'last') - 4, 'shrug', 'surprised']];
  const hy = 0.1 * hop(f, S('eight') - 2, 11) + 0.12 * hop(f, w('black', 'sky') - 3, 11) + 0.06 * hop(f, w('moon', 'dark') - 2, 9) + 0.05 * hop(f, w('last', 'last') - 3, 9);
  const sway = 0.04 * Math.sin(t * 2.1);
  const recoil = sm(k01(f, w('black', 'sky') - 3, w('black', 'sky') + 4)) * (1 - sm(k01(f, S('twist') + 2, S('twist') + 16)));
  const lean = sm(k01(f, S('last') - 4, S('last') + 8));
  const hp: V3 = [HERO[0] + sway * 0.3 - 0.12 * recoil + 0.06 * lean, hy, HERO[2] - 0.06 * recoil + 0.05 * lean];
  const heroGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? LOOK_PT : name === 'eight' || (name === 'black' && f < w('black', 'black')) ? SKY_SUN
    : name === 'moon' ? SKY_MOON : street ? 'cam' : [FRIEND[0], 1.45, FRIEND[2]];
  P.push({who: 'youngman', p: hp, ...seq(f, list), seed: 1.7, gaze: heroGaze, view: 'front'});
  e.face = [hp[0], 1.08 + hp[1], hp[2]];
  // ---- the friend (the explainer) ----
  const fl: [number, any, any][] = [[0, 'present', 'smirk'], [S('eight') - 3, 'point', 'grin'], [w('eight', 'minutes'), 'present', 'happy'],
    [S('light') - 3, 'present', 'happy'], [S('gravity') - 3, 'point', 'neutral'], [w('gravity', 'empty') - 3, 'present', 'smirk'],
    [S('black') - 3, 'cross', 'happy'], [w('black', 'sky') - 2, 'eureka', 'shock'], [S('twist') - 3, 'eureka', 'surprised'], [w('twist', 'twist') + 3, 'present', 'grin'],
    [S('moon') - 3, 'point', 'neutral'], [S('bounce') - 3, 'present', 'happy'], [S('cold') - 3, 'shiver', 'worried'], [S('last') - 3, 'present', 'smirk'], [w('last', 'eight') - 3, 'cheer', 'grin']];
  const fy = 0.07 * hop(f, S('twist') - 3, 10) + 0.06 * hop(f, w('black', 'sky') - 1, 10) + 0.05 * hop(f, S('eight') - 1, 8);
  const fstep = sm(k01(f, S('moon') - 8, S('moon') + 6)) * (1 - sm(k01(f, S('last') - 6, S('last') + 6)));
  const fp: V3 = [FRIEND[0] + 0.1 * fstep + 0.03 * Math.sin(t * 1.7 + 1), fy, FRIEND[2] + 0.05 * fstep];
  // (looking east down the street turns a face away from the camera, so on the street she looks at him or at you)
  const friendGaze: V3 | 'cam' = BOARD_SHOTS.includes(name) ? LOOK_PT : name === 'twist' || name === 'last' || name === 'moon' || name === 'eight' ? 'cam' : [hp[0], 1.4, hp[2]];
  P.push({who: 'youngwoman', p: fp, ...seq(f, fl), seed: 3.1, gaze: friendGaze, view: 'front'});
  e.ff = [fp[0] + 0.02, 1.85 + fy, fp[2] + 0.2];
  // ---- tags next to the people ----
  if (name === 'eight') e.eightTag = on(f, w('eight', 'eight') - 3, 7);
  if (name === 'black') e.outTag = on(f, w('black', 'black') - 3, 7);
  if (name === 'twist') e.twistTag = on(f, w('twist', 'twist') - 3, 7);
  if (name === 'moon') e.moonTag = on(f, w('moon', 'dark') - 2, 7);
  if (name === 'last') e.lastTag = on(f, w('last', 'last') - 4, 7);
  // ---- SPACE: the Sun poofs out ----
  if (name === 'hook') {
    const v = w('hook', 'vanished') - 1;
    e.sun = f < v ? Math.min(1, 0.6 + 0.4 * sm(k01(f, -4, 6))) : 1 - sm(k01(f, v, v + 8));
    e.poof = f >= v ? k01(f, v, v + 15) : 0;
    e.ghost = on(f, v + 5, 8);
    e.howTag = on(f, w('hook', 'how') - 3, 7);
  }
  // ---- LIGHT: the last light travels down; the clock counts to 8:20 ----
  if (name === 'light') {
    const a = S('light') + 6, b = w('light', 'us') + 2;
    e.pulse = sm(k01(f, a, b));
    e.clock = f < a - 8 ? -1 : 500 * k01(f, a, b);
  }
  // ---- ORBIT: Earth keeps circling the empty spot ----
  if (name === 'gravity') {
    e.orbA = -Math.PI * 0.75 + (f - S('gravity')) / 30 * 1.0;
    e.ripple = f < w('gravity', 'gravity') - 2 ? -1 : ((f - w('gravity', 'gravity') + 2) / 30 * 0.55) % 1;
    e.gravTag = io(f, w('gravity', 'gravity') - 3, 7, w('gravity', 'empty') - 8, 5);
    e.emptyTag = on(f, w('gravity', 'empty') - 3, 7);
    e.q = on(f, w('gravity', 'empty') - 1, 9);
  }
  // ---- MOON: sunlight bounces off the Moon ----
  if (name === 'bounce') {
    e.mSun = on(f, S('bounce'), 8);
    e.ray1 = k01(f, S('bounce') + 4, w('bounce', 'sunlight') + 2);
    e.ray2 = k01(f, w('bounce', 'bouncing') - 4, w('bounce', 'bouncing') + 12);
    e.bounceTag = on(f, w('bounce', 'bouncing') - 3, 7);
  }
  // ---- COLD: thermometer, days, freezer ----
  if (name === 'cold') {
    e.cal = on(f, S('cold') + 1, 8);
    e.day = 1 + 6 * k01(f, S('cold') + 4, w('cold', 'cold'));
    e.temp = 1 - 0.95 * sm(k01(f, w('cold', 'week'), w('cold', 'freezer') + 8));
    e.frost = k01(f, w('cold', 'Earth'), w('cold', 'freezer') + 14);
    e.frz = on(f, w('cold', 'freezer') - 4, 9);
    e.weekTag = io(f, w('cold', 'week') - 3, 7, w('cold', 'cold') - 4, 5);
    e.frzTag = on(f, w('cold', 'freezer') - 3, 7);
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: K, meters: [], things: {}, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
