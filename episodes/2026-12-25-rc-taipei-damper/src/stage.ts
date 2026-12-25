// STAGE - "The giant steel ball inside Taipei 101": who / what is where per frame (frame f = voice time f / 30).
// hook: the plaza, tourists look up at the tower, an x-ray window pops open near the top and shows a swinging ball: GIANT BALL?.
// save: the deck, the gold ball hangs, visitors gasp: SAVES IT. city: the plaza, 508 METERS, then a typhoon rolls in (grey sky,
// rain, palms bend): TYPHOONS. ball: the deck, the engineer, the ball drops in on its cables: 660 TONNES. swing: the tower top
// with the x-ray window, wind pushes the tower one way, the ball swings the other: WIND / BALL arrows. less: the deck, the sway
// gauge eases down: 40% LESS. record: the deck in the storm, the ball swings along the floor ruler, visitors recoil: 1 METER!,
// RECORD. end: the deck, visitors at the rail: WOULD YOU?
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {phoneNode, clipNode, type TaipeiFx} from './taipei';
import {TOWER, XRAY_Y, TOUR1, TOUR2, KID, GRAN, CX, BALL_C, ENG, VIS1, VIS2, VKID, VGRAN} from './taipei_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {px: TaipeiFx};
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

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, extra: string[] = [];
  const fx: Fx = {px: {t}}; const e = fx.px;
  const sway = (s: number) => 0.015 * Math.sin(t * 1.8 + s);
  const TOP: V3 = [TOWER[0], XRAY_Y, TOWER[2]];
  const BALL: V3 = BALL_C;
  /** two passers-by on the plaza (never frozen) */
  const strollers = (fast = 0) => {
    P.push({who: 'shopper', p: [-10 + 20 * ((t * (0.04 + fast) + 0.2) % 1), 0, -5.6], act: 'walk', expr: fast ? 'worried' : 'happy', view: 'side', dir: 1, pace: 0.7 + fast * 6, seed: 7.1, bg: true});
    P.push({who: 'shopper2', p: [10 - 20 * ((t * (0.036 + fast) + 0.55) % 1), 0, -7.0], act: 'walk', expr: 'neutral', view: 'side', dir: -1, pace: 0.65 + fast * 6, seed: 8.3, bg: true});
  };
  /** deck visitors: kid + gran + a couple; L = poses per person */
  const visitors = (L: [number, any, any][][], gz: V3 | 'cam' = BALL, jolt = 0) => {
    const who: [any, V3, number][] = [['kid', VKID, 4.1], ['grandma', VGRAN, 5.3], ['youngman', VIS1, 2.2], ['youngwoman', VIS2, 3.4]];
    who.forEach(([wh, p, sd], i) => { if (!L[i] || !L[i].length) return;
      P.push({who: wh, p: [p[0] + sway(i) + jolt * (i % 2 ? 0.12 : 0.18), 0.05 * hop(f, L[i][L[i].length - 1][0], 9), p[2] + jolt * 0.1], ...seq(f, L[i]), seed: sd, gaze: gz,
        ...(wh === 'youngwoman' ? {handR: phoneNode()} : {})});
    });
  };
  if (name === 'hook' || name === 'swing') extra.push('nofog');
  if (name === 'hook' || name === 'city') {
    const hook = name === 'hook';
    e.sway = 0.004 * Math.sin(t * 1.4);
    if (hook) {
      e.xray = on(f, w('hook', 'giant') - 3, 8); e.xa = 0.35 * Math.sin(t * 2.6);
      e.giant = on(f, w('hook', 'ball') - 3, 7);
      P.push({who: 'kid', p: [KID[0] + 0.03 * Math.sin(t * 5), 0.06 * hop(f, w('hook', 'ball') - 3, 9), KID[2]], ...seq(f, [[-20, 'lookSide', 'surprised'], [w('hook', 'giant') - 3, 'point', 'shock'], [w('hook', 'inside') - 2, 'cheer', 'grin']]),
        seed: 4.1, pointUp: true, gaze: TOP});
      P.push({who: 'grandma', p: [GRAN[0] + sway(2) - 0.08 * sm(k01(f, w('hook', 'ball') - 4, w('hook', 'ball') + 4)), 0, GRAN[2]], ...seq(f, [[-20, 'think', 'happy'], [w('hook', 'steel') - 3, 'cross', 'surprised'], [w('hook', 'hanging') - 2, 'shrug', 'shock']]), seed: 5.3, gaze: TOP});
      P.push({who: 'youngwoman', p: [TOUR1[0] + sway(1), 0, TOUR1[2]], ...seq(f, [[-20, 'present', 'happy'], [w('hook', 'ball') - 3, 'point', 'shock']]), seed: 3.4, gaze: TOP, handR: phoneNode()});
      strollers();
    } else {
      const st = sm(k01(f, w('city', 'typhoon') - 6, w('city', 'country') + 6));
      e.storm = 0.85 * st; e.rainCity = st; e.sway = 0.004 * Math.sin(t * 1.4) + 0.012 * st * Math.sin(t * 3.1);
      e.m508 = io(f, w('city', '508') - 3, 7, w('city', 'typhoon') - 5); e.typh = on(f, w('city', 'typhoon') - 3, 7);
      const blown = 0.25 * st;
      P.push({who: 'youngman', p: [TOUR1[0] - 0.6 + blown, 0.04 * hop(f, w('city', '508') - 3, 9), TOUR1[2]], ...seq(f, [[-20, 'present', 'happy'], [w('city', '508') - 3, 'point', 'grin'], [w('city', 'typhoon') - 2, 'shiver', 'shock']]), seed: 2.2, pointUp: true, gaze: [TOWER[0], 14, TOWER[2]]});
      P.push({who: 'youngwoman', p: [TOUR2[0] - 0.6 + blown * 1.2, 0, TOUR2[2]], ...seq(f, [[-20, 'lookSide', 'happy'], [w('city', 'tall') - 3, 'cheer', 'grin'], [w('city', 'typhoon') - 1, 'ouch', 'worried']]), seed: 3.4, gaze: [TOWER[0], 14, TOWER[2]], handR: phoneNode()});
      P.push({who: 'kid', p: [KID[0] + 0.4 + blown * 0.8, 0.05 * hop(f, w('city', 'typhoon') - 2, 9), KID[2]], ...seq(f, [[-20, 'point', 'happy'], [w('city', 'typhoon') - 2, 'shiver', 'worried']]), seed: 4.1, pointUp: true, gaze: [TOWER[0], 12, TOWER[2]]});
      strollers();
    }
  } else if (name === 'swing') {
    // the tower top: wind pushes the tower to +x, the ball (x-ray) swings to -x and soaks it up (the sway dies down)
    const g = k01(f, w('swing', 'wind') - 3, S('less')), decay = 1 - 0.55 * sm(k01(f, w('swing', 'soaks') - 3, S('less')));
    const ph = t * 4.2;
    e.sway = 0.03 * sm(k01(f, w('swing', 'wind') - 3, w('swing', 'pushes') + 3)) * (0.75 + 0.25 * Math.sin(ph)) * decay;
    e.xray = 1; e.xa = -0.55 * sm(k01(f, w('swing', 'ball') - 4, w('swing', 'swings') + 2)) * (0.7 + 0.3 * Math.sin(ph)) * (0.6 + 0.4 * decay) + 0.08 * Math.sin(t * 2.6) * (1 - g);
    e.storm = 0.35; e.rainCity = 0.6;
    e.wind = on(f, w('swing', 'wind') - 3, 7); e.windc = e.wind;
    e.back = on(f, w('swing', 'swings') - 3, 7); e.ballc = e.back;
  } else {
    // ---- the deck ----
    if (name === 'save') {
      e.ba = 0.06 * Math.sin(t * 1.9); e.drop = 1;
      e.saves = on(f, w('save', 'save') - 3, 7);
      visitors([[[-20, 'point', 'surprised'], [w('save', 'save') - 3, 'cheer', 'grin']], [[-20, 'think', 'surprised'], [w('save', 'building') - 3, 'proud', 'happy']],
        [[-20, 'lookSide', 'shock'], [w('save', 'there') - 3, 'point', 'grin']], [[-20, 'present', 'happy'], [w('save', 'save') - 2, 'cheer', 'grin']]]);
    } else if (name === 'ball') {
      e.ba = 0.04 * Math.sin(t * 2.2) * k01(f, w('ball', 'hung') + 6, w('ball', 'ball') + 6); e.drop = k01(f, w('ball', 'hung') - 4, w('ball', 'hung') + 14);
      e.tonnes = on(f, w('ball', '660-tonne') - 3, 7);
      P.push({who: 'goldman', p: [ENG[0] + sway(3), 0.05 * hop(f, w('ball', '660-tonne') - 3, 9), ENG[2]], ...seq(f, [[-20, 'talk', 'happy'], [w('ball', 'engineers') - 3, 'present', 'proud'], [w('ball', 'hung') - 2, 'point', 'grin'], [w('ball', '660-tonne') - 3, 'flex', 'proud'], [w('ball', 'cables') - 3, 'point', 'happy']]),
        seed: 3.1, gaze: f < w('ball', 'hung') - 2 ? 'cam' : [BALL[0], BALL[1], BALL[2]], handL: clipNode()});
      visitors([[[-20, 'lookSide', 'happy'], [w('ball', 'hung') + 4, 'shrug', 'shock'], [w('ball', 'cables') - 2, 'cheer', 'grin']], [],
        [[-20, 'think', 'neutral'], [w('ball', 'hung') + 6, 'point', 'surprised'], [w('ball', '660-tonne') + 2, 'cross', 'shock']], []]);
    } else if (name === 'less') {
      e.ba = 0.05 * Math.sin(t * 2.0); e.drop = 1;
      e.gk = on(f, S('less') - 2, 8); e.gauge = 1 - 0.4 * sm(k01(f, w('less', 'sway') - 3, w('less', 'percent') + 4));
      e.less = on(f, w('less', '40') - 3, 7);
      P.push({who: 'goldman', p: [ENG[0] + 0.3 + sway(3), 0.05 * hop(f, w('less', '40') - 3, 9), ENG[2]], ...seq(f, [[-20, 'present', 'happy'], [w('less', 'sway') - 3, 'point', 'smirk'], [w('less', '40') - 3, 'proud', 'proud']]),
        seed: 3.1, gaze: f < w('less', '40') - 3 ? [CX - 5, 2.2, 0.6] : 'cam', handL: clipNode()});
      visitors([[[-20, 'lookSide', 'happy'], [w('less', 'percent') - 3, 'cheer', 'grin']], [[-20, 'think', 'neutral'], [w('less', '40') - 3, 'wave', 'happy']], [], []], [CX - 5, 2.2, 0.6]);
    } else if (name === 'record') {
      // the storm outside, the ball swings side to side along the ruler (cartoon amplitude)
      const big = sm(k01(f, w('record', 'swung') - 6, w('record', 'swung') + 6));
      e.ba = (0.05 + 0.13 * big) * Math.sin(t * 2.3 + 0.4); e.drop = 1; e.rainDeck = 1; e.storm = 0.8;
      e.ruler = on(f, w('record', 'typhoon') - 3, 7);
      e.meter = on(f, w('record', 'meter') - 3, 7); e.record = on(f, w('record', 'full') - 4, 7);
      const jolt = big * 0.5 * (1 + Math.sin(t * 2.3 + 0.4));
      visitors([[[-20, 'lookSide', 'surprised'], [w('record', 'swung') - 2, 'shiver', 'shock'], [w('record', 'meter') - 2, 'point', 'shock']],
        [[-20, 'think', 'worried'], [w('record', 'swung') - 1, 'ouch', 'shock']],
        [[-20, 'point', 'surprised'], [w('record', 'swung') - 2, 'cross', 'shock'], [w('record', 'meter') - 3, 'cheer', 'grin']],
        [[-20, 'present', 'worried'], [w('record', 'typhoon') - 2, 'shrug', 'shock']]], BALL, jolt * 0.6);
    } else {   // end
      e.ba = 0.07 * Math.sin(t * 2.0); e.drop = 1; e.rainDeck = 0.5; e.storm = 0.4;
      e.would = on(f, w('end', 'would') + 4, 7);
      visitors([[[-20, 'cheer', 'grin'], [w('end', 'watch') - 2, 'point', 'happy']], [[-20, 'wave', 'happy'], [w('end', 'deck') - 3, 'shrug', 'smirk']],
        [[-20, 'point', 'grin'], [w('end', 'watch') - 3, 'present', 'happy']], [[-20, 'lookSide', 'happy'], [w('end', 'would') - 1, 'wave', 'grin']]], 'cam');
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
