// STAGE - "The Great Molasses Flood": who / what is where per frame (frame f = voice time f / 30).
// hook: in the road, three people see a brown wave rushing down the street at them and recoil: DEADLY SYRUP.
// burst: the giant tank at the end of the street, a dock worker and a cop watch; it shakes and bursts (plates fold out, rivets fly): BOSTON 1919.
// wave: the wave races down the street, three people run ahead of it: 25 FEET TALL, 35 MPH (speed lines).
// leak: years before, the grey tank leaks brown streaks; a painter on a ladder paints over them brown, a kid points: LEAKY TANK, JUST PAINT IT.
// study: the Harvard lab, two scientists with a model street tray: HARVARD 2016, HIDDEN KILLER?
// cold: the street in winter (grey sky, snow), the thermometer drops, the molasses turns thick and a man is stuck, a cop pulls: WINTER COLD, THICK AS GLUE.
// summer: same street, warm: the flood is thin, the man steps out: ALMOST NO ONE.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {brushNode, beakerNode, type MolFx} from './molasses';
import {TANK, TANK_R, TANK_H, LADDER, STUCK, BENCH} from './molasses_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {mx: MolFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const S = (shot: string) => SHOT_START[shot];
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
const on = (f: number, a: number, d = 7) => k01(f, a, a + d);
const off = (f: number, a: number, d = 6) => 1 - k01(f, a, a + d);
const io = (f: number, a: number, d: number, b: number, d2 = 6) => f < b ? on(f, a, d) : -off(f, b, d2);
const hop = (f: number, a: number, d = 10) => { const u = k01(f, a, a + d); return u > 0 && u < 1 ? Math.sin(Math.PI * u) : 0; };

/** wave front x in the WAVE shot (also used by takes.ts for the runners) */
export const waveFront = (f: number) => -20 + 26 * k01(f, SHOT_START.wave, SHOT_START.leak);
export const hookFront = (f: number) => -40 + 24 * sm(k01(f, 0, SHOT_START.burst)) ;

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, extra: string[] = [];
  const fx: Fx = {mx: {t}}; const e = fx.mx;
  const sway = (s: number) => 0.015 * Math.sin(t * 1.8 + s);
  const TANKC: V3 = [TANK[0], TANK_H * 0.6, TANK[2]];
  /** passers-by on the far sidewalk (never frozen) */
  const strollers = (fast = 0) => {
    P.push({who: 'shopper', p: [-12 + 24 * ((t * (0.035 + fast) + 0.2) % 1), 0, 19.8], act: 'walk', expr: 'neutral', view: 'side', dir: 1, pace: 0.7, seed: 7.1, bg: true});
    P.push({who: 'magee', p: [12 - 24 * ((t * 0.03 + 0.55) % 1), 0, 20.4], act: 'walk', expr: 'neutral', view: 'side', dir: -1, pace: 0.65, seed: 8.3, bg: true});
  };
  if (name === 'hook' || name === 'burst' || name === 'leak' || name === 'wave') extra.push('nofog');
  if (name !== 'study') e.tank = 1;

  if (name === 'hook') {
    // the wave rushes down the street at three people in the road
    const X = hookFront(f); e.waveX = X; e.waveH = 8.6; e.waveL = 15;
    e.deadly = on(f, w('hook', 'syrup') - 3, 8);
    const back = sm(k01(f, w('hook', 'killed') - 4, w('hook', 'people') + 6));
    P.push({who: 'youngman', p: [-3.6 + 1.2 * back, 0.06 * hop(f, w('hook', 'once') - 3, 9), 11.0], ...seq(f, [[-20, 'lookSide', 'surprised'], [w('hook', 'wave') - 2, 'point', 'shock'], [w('hook', 'killed') - 3, 'ouch', 'shock']]), seed: 2.2, gaze: [X, 4, 13]});
    P.push({who: 'youngwoman', p: [-2.4 + 1.5 * back, 0, 14.6], ...seq(f, [[-20, 'idle', 'surprised'], [w('hook', 'syrup') - 3, 'shrug', 'shock'], [w('hook', 'people') - 3, 'ouch', 'worried']]), seed: 3.4, gaze: [X, 4, 13]});
    P.push({who: 'kid', p: [-0.8 + 1.8 * back, 0.07 * hop(f, w('hook', 'killed') - 3, 9), 13.0], ...seq(f, [[-20, 'point', 'surprised'], [w('hook', 'once') - 2, 'shiver', 'shock']]), seed: 4.1, pointUp: true, gaze: [X, 4, 13]});
    strollers(0);
  } else if (name === 'burst') {
    const shake = sm(k01(f, w('burst', 'Boston'), w('burst', 'burst')));
    e.shake = 0.15 + shake * 0.75 + (f > w('burst', 'burst') - 2 ? 0.6 : 0);
    {
      P.push({who: 'youngman', p: [-49 + 3.5 * ((t * 0.12) % 1), 0, 8.4], act: 'walk', expr: 'happy', view: 'side', dir: 1, pace: 0.8, seed: 9.2, bg: true});
      P.push({who: 'shopper2', p: [-44 - 3 * ((t * 0.1 + 0.4) % 1), 0, 18.2], act: 'walk', expr: 'neutral', view: 'side', dir: -1, pace: 0.75, seed: 9.9, bg: true}); }
    e.burst = sm(k01(f, w('burst', 'burst') - 2, w('burst', 'burst') + 16));
    e.boston = io(f, w('burst', 'Boston') - 3, 7, w('burst', 'tank') - 4);
    const jump = hop(f, w('burst', 'burst') - 1, 9);
    P.push({who: 'man', p: [-45.5 + 0.6 * sm(k01(f, w('burst', 'burst'), w('burst', 'burst') + 8)), 0.07 * jump, 11.2], ...seq(f, [[-20, 'talk', 'happy'], [w('burst', 'giant') - 3, 'point', 'surprised'], [w('burst', 'burst') - 2, 'ouch', 'shock']]),
      seed: 2.6, gaze: f < w('burst', 'in', 2) ? 'cam' : TANKC});
    P.push({who: 'cop', p: [-44.6 + 0.8 * sm(k01(f, w('burst', 'burst'), w('burst', 'burst') + 8)), 0.06 * jump, 14.6], ...seq(f, [[-20, 'cross', 'neutral'], [w('burst', 'molasses') - 3, 'lookSide', 'surprised'], [w('burst', 'burst') - 1, 'shrug', 'shock']]),
      seed: 5.2, gaze: TANKC});
  } else if (name === 'wave') {
    const X = waveFront(f); e.waveX = X; e.waveH = 8.6; e.waveL = 15;
    e.feet = io(f, w('wave', 'taller') - 3, 7, w('wave', 'at') - 4);
    e.mph = on(f, w('wave', '35') - 3, 7); e.speed = on(f, w('wave', 'raced') - 3, 8);
    const run = (who: any, lead: number, z: number, sd: number, ex: any) => P.push({who, p: [X + lead, 0.05 * Math.abs(Math.sin(t * 9 + sd)), z], act: 'walk', expr: ex, view: 'side', dir: 1, pace: 3.2, seed: sd});
    run('youngman', 4.2, 10.6, 2.2, 'shock'); run('shopper2', 6.4, 12.6, 6.1, 'worried'); run('grandma', 5.0, 14.6, 5.3, 'shock');
  } else if (name === 'leak') {
    // years earlier: the grey tank leaks; the painter paints the east face brown, top-down
    e.paint = 0.02 + 0.7 * sm(k01(f, w('leak', 'and') - 4, S('study') - 4)); e.leak = sm(k01(f, S('leak') - 6, w('leak', 'years') + 4));
    e.leaked = io(f, w('leak', 'leaked') - 3, 7, w('leak', 'and') - 3); e.paintc = on(f, w('leak', 'painted') - 3, 7);
    const brushY = TANK_H * (1 - (e.paint ?? 0)) - 0.4;
    const py = Math.min(3.0, Math.max(1.2, brushY - 1.9));
    const lx = LADDER[0] + 0.35 + (TANK[0] + TANK_R + 0.15 - LADDER[0] - 0.35) * (py / 4.6) + 0.45;
    P.push({who: 'rancher', p: [lx, py, LADDER[2]], ...seq(f, [[-20, 'lookSide', 'neutral'], [w('leak', 'owners') - 3, 'wave', 'smug'], [w('leak', 'brown') - 3, 'wave', 'smirk']]), seed: 6.4, gaze: [TANK[0] + TANK_R, brushY, LADDER[2]], handR: brushNode(), view: 'back'});
    P.push({who: 'kid', p: [-48.6, 0.06 * hop(f, w('leak', 'leaked') - 3, 9), 11.0], ...seq(f, [[-20, 'point', 'surprised'], [w('leak', 'leaked') - 3, 'point', 'worried'], [w('leak', 'painted') - 2, 'shrug', 'angry']]), seed: 4.1, pointUp: true,
      gaze: [TANK[0] + TANK_R, 4.5, TANK[2] - 0.5]});
    P.push({who: 'grandma', p: [-48.0 + sway(2), 0, 15.4], ...seq(f, [[-20, 'think', 'worried'], [w('leak', 'years') - 3, 'cross', 'angry'], [w('leak', 'just') - 3, 'point', 'angry']]), seed: 5.3, gaze: [TANK[0] + TANK_R, 4, TANK[2]]});
  } else if (name === 'study') {
    e.lab = 1; e.fill = 0.15 + 0.8 * sm(k01(f, S('study') + 6, S('cold'))); e.visc = 1;
    e.harvard = io(f, w('study', '2016') - 3, 7, w('study', 'found') - 3); e.killer = on(f, w('study', 'hidden') - 3, 7);
    const [bx, , bz] = BENCH;
    P.push({who: 'woman', p: [bx - 0.85 + sway(1), 0, bz - 0.8], ...seq(f, [[-20, 'present', 'happy'], [w('study', 'Harvard') - 3, 'talk', 'proud'], [w('study', 'found') - 3, 'point', 'surprised']]), seed: 3.3,
      gaze: f < w('study', 'scientists') ? 'cam' : [bx - 0.2, 1.0, bz], handR: beakerNode()});
    P.push({who: 'goldman', p: [bx + 0.95 + sway(3), 0.06 * hop(f, w('study', 'found') - 3, 9), bz - 0.8], ...seq(f, [[-20, 'think', 'neutral'], [w('study', 'scientists') - 3, 'lookSide', 'surprised'], [w('study', 'found') - 3, 'eureka', 'grin'], [w('study', 'killer') - 2, 'point', 'shock']]),
      seed: 3.1, gaze: f < w('study', 'killer') - 2 ? [bx - 0.2, 1.0, bz] : 'cam'});
  } else if (name === 'cold' || name === 'summer') {
    const cold = name === 'cold';
    e.thermo = cold ? on(f, S('cold') - 2, 8) : 1;
    if (cold) {
      e.snow = 1; e.grey = 0.75;
      e.temp = 0.62 - 0.5 * sm(k01(f, w('cold', 'winter') - 2, w('cold', 'cold') + 8));
      e.visc = sm(k01(f, w('cold', 'thick') - 8, w('cold', 'glue') + 4)); e.flood = 0.22 + 0.06 * (e.visc ?? 0); e.floodX0 = -40; e.floodX1 = 40;
      e.coldc = io(f, w('cold', 'winter') - 3, 7, w('cold', 'made') - 4); e.glue = on(f, w('cold', 'thick') - 3, 7);
      const sink = 0.12 * sm(k01(f, w('cold', 'thick') - 6, w('cold', 'trapping') + 6));
      P.push({who: 'man', p: [STUCK[0] + 0.05 * Math.sin(t * 7) * (e.visc ?? 0), -sink, STUCK[2]], ...seq(f, [[-20, 'shiver', 'worried'], [w('cold', 'molasses') - 3, 'pull', 'worried'], [w('cold', 'trapping') - 3, 'ouch', 'shock']]), seed: 2.6, gaze: 'cam'});
      P.push({who: 'cop', p: [STUCK[0] + 1.25, -sink * 0.5, STUCK[2] - 0.5], ...seq(f, [[-20, 'shiver', 'neutral'], [w('cold', 'made') - 3, 'pull', 'worried'], [w('cold', 'glue') - 3, 'pull', 'shock']]), seed: 5.2,
        gaze: [STUCK[0], 1.0, STUCK[2]]});
      P.push({who: 'kid', p: [-1.6 + sway(4), 0, 6.6], ...seq(f, [[-20, 'shiver', 'worried'], [w('cold', 'trapping') - 3, 'point', 'shock']]), seed: 4.1, gaze: [STUCK[0], 1, STUCK[2]]});
    } else {
      e.temp = 0.92; e.visc = 0; e.flood = 0.2 - 0.1 * sm(k01(f, S('summer'), S('summer') + 60)); e.floodX0 = -40; e.floodX1 = 40;
      e.summer = on(f, w('summer', 'almost') - 3, 7);
      const free = sm(k01(f, w('summer', 'summer') - 2, w('summer', 'might') + 4));
      P.push({who: 'man', p: [STUCK[0] + 0.9 * free, 0.09 * hop(f, w('summer', 'summer') - 2, 10), STUCK[2] - 0.6 * free], ...seq(f, [[-20, 'pull', 'surprised'], [w('summer', 'summer') - 2, 'shrug', 'happy'], [w('summer', 'killed') - 3, 'wave', 'happy']]), seed: 2.6, gaze: 'cam'});
      P.push({who: 'cop', p: [STUCK[0] + 1.6, 0, STUCK[2] - 0.6], ...seq(f, [[-20, 'lookSide', 'surprised'], [w('summer', 'might') - 3, 'proud', 'happy']]), seed: 5.2, gaze: [STUCK[0], 1, STUCK[2]]});
      P.push({who: 'kid', p: [-1.6 + sway(4), 0.06 * hop(f, w('summer', 'almost') - 3, 9), 6.6], ...seq(f, [[-20, 'point', 'happy'], [w('summer', 'almost') - 3, 'cheer', 'grin']]), seed: 4.1, gaze: 'cam'});
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 12.6 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
