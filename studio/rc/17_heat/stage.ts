// STAGE - "Do you lose most of your heat through your head?": who / what is where per frame (frame f = voice time f / 30).
// A snowy park. hook: a mom (woman) tells her shivering kid HAT ON!, heat arrows rise from his head (the claim). army: a sergeant
// (cop in olive) with an ARMY MANUAL, 45% stamp. test/only/ofc (sepia): a subject in a puffy arctic suit, only his head out, heat
// pours from the head, a researcher (goldman) with a clipboard, BAD TEST. real/skin: a hatless guy (shopper2), heat from head AND
// hands the same, ABOUT 10%, ANY BARE SKIN. pants/end: a guy with no pants (youngman, pink boxers) shivers, legs pour heat: WAY COLDER.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {HeatFx, Emit} from './heat';
import {MOM, KID, SGT, SUBJ, RES, GUY, PANTS, KID_HEAD} from './heat_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {hx: HeatFx};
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
const TOP = 1.33;   // adult head top

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name, extra: string[] = [];
  const fx: Fx = {hx: {t, focus: KID}}; const e = fx.hx, H: Emit[] = []; e.heat = H;
  const sway = (s: number) => 0.015 * Math.sin(t * 1.8 + s);
  if (name === 'hook') {
    e.focus = [(MOM[0] + KID[0]) / 2, 0, KID[2]];
    const ml: [number, any, any][] = [[-20, 'point', 'angry'], [w('hook', 'heat') - 3, 'cross', 'tired'], [w('hook', 'head') - 3, 'point', 'angry']];
    const lean = 0.06 * sm(k01(f, 4, 14)) * (1 - 0.5 * sm(k01(f, w('hook', 'heat') - 3, w('hook', 'heat') + 5)));
    P.push({who: 'woman', p: [MOM[0] + lean + sway(1), 0.04 * hop(f, w('hook', 'head') - 3, 9), MOM[2]], ...seq(f, ml), seed: 3.1, gaze: [KID[0], 0.7, KID[2]]});
    const kl: [number, any, any][] = [[-20, 'shiver', 'worried'], [w('hook', 'most') - 3, 'lookSide', 'surprised'], [w('hook', 'head') - 4, 'shiver', 'tired']];
    P.push({who: 'kid', p: [KID[0] + 0.012 * Math.sin(t * 17), 0, KID[2]], ...seq(f, kl), seed: 2.3, gaze: f < w('hook', 'most') - 3 ? [MOM[0], 1.2, MOM[2]] : 'cam'});
    e.hatOn = on(f, 3, 7); e.mostHeat = on(f, w('hook', 'head') - 3, 7);
    H.push([KID[0], KID_HEAD + 0.19, KID[2], k01(f, w('hook', 'most') - 6, w('hook', 'head')), 1.1]);
  } else if (name === 'army') {
    e.focus = SGT;
    const sl: [number, any, any][] = [[-20, 'talk', 'angry'], [w('army', 'Army') - 3, 'present', 'proud'], [w('army', '45%') - 4, 'point', 'rage']];
    P.push({who: 'cop', p: [SGT[0] + sway(2), 0.05 * hop(f, w('army', '45%') - 4, 9), SGT[2]], ...seq(f, sl), seed: 5.2, gaze: 'cam'});
    e.manual = on(f, S('army') + 2, 9); e.stamp45 = on(f, w('army', '45%') - 2, 6);
  } else if (name === 'test' || name === 'only' || name === 'ofc') {
    extra.push('sepia'); e.focus = SUBJ;
    const sl: [number, any, any][] = [[-20, 'idle', 'neutral'], [w('test', 'arctic') - 3, 'proud', 'smug'], [S('only') - 2, 'shiver', 'tired'], [S('ofc') - 2, 'shrug', 'surprised'], [w('ofc', 'escaped') - 3, 'shiver', 'worried']];
    P.push({who: 'man', p: [SUBJ[0] + sway(3) + (name === 'only' ? 0.01 * Math.sin(t * 15) : 0), 0, SUBJ[2]], ...seq(f, sl), seed: 2.6, gaze: name === 'test' ? [RES[0], 1.1, RES[2]] : 'cam'});
    const rl: [number, any, any][] = [[-20, 'think', 'neutral'], [w('test', 'people') - 3, 'present', 'smirk'], [S('only') - 2, 'point', 'neutral'], [S('ofc') - 2, 'eureka', 'surprised'], [w('ofc', 'heat') - 3, 'shrug', 'fake']];
    P.push({who: 'goldman', p: [RES[0] + sway(4), 0.04 * hop(f, S('ofc'), 9), RES[2]], ...seq(f, rl), seed: 4.1, gaze: [SUBJ[0], 1.2, SUBJ[2]]});
    e.clip = 1; if (name === 'test') e.arctic = io(f, w('test', 'arctic') - 3, 7, S('only') - 4, 4);
    if (name === 'only') e.headOnly = on(f, w('only', 'only') - 2, 7);
    if (name === 'ofc') e.badTest = on(f, w('ofc', 'course') - 2, 6);
    const hk = name === 'test' ? k01(f, w('test', 'suits') - 4, w('test', 'suits') + 10) * 0.6 : 1;
    H.push([SUBJ[0], TOP, SUBJ[2], hk, name === 'only' ? 1.5 : 1.25]);
  } else {
    e.focus = [(GUY[0] + PANTS[0]) / 2, 0, GUY[2]];
    const gl: [number, any, any][] = [[-20, 'shrug', 'neutral'], [w('real', 'loses') - 3, 'present', 'happy'], [S('skin') - 2, 'point', 'neutral'], [w('skin', 'uncovered') - 3, 'shrug', 'smirk'],
      [S('pants') - 2, 'lookSide', 'smirk'], [S('end') - 2, 'cross', 'smug'], [w('end', 'hat') - 3, 'proud', 'smug']];
    const gp: V3 = [GUY[0] + sway(5), 0.03 * hop(f, w('real', 'loses') - 3, 9), GUY[2]];
    const withPants = name === 'pants' || name === 'end';
    P.push({who: 'shopper2', p: gp, ...seq(f, gl), seed: 6.3, gaze: withPants ? [PANTS[0], 1.1, PANTS[2]] : 'cam'});
    const small = name === 'real' ? 0.35 + 0.15 * k01(f, w('real', '10%') - 4, w('real', '10%') + 6) : 0.5;
    H.push([gp[0], TOP, gp[2], small, 0.75]);
    if (name !== 'real' || f > w('real', '10%')) { const hk = name === 'real' ? k01(f, w('real', '10%'), w('real', '10%') + 8) * 0.5 : 0.5;
      H.push([gp[0] - 0.22, 0.5, gp[2], hk, 0.75], [gp[0] + 0.22, 0.5, gp[2], hk, 0.75]); }
    if (name === 'real') e.ten = on(f, w('real', '10%') - 3, 7);
    if (name === 'skin') e.bare = on(f, w('skin', 'skin') - 3, 7);
    if (withPants) {
      const pl: [number, any, any][] = [[-20, 'shiver', 'shock'], [w('pants', 'pants') - 3, 'shiver', 'worried'], [S('end') - 2, 'shiver', 'tired']];
      const pp: V3 = [PANTS[0] + 0.015 * Math.sin(t * 19), 0.03 * hop(f, S('pants'), 8), PANTS[2]];
      P.push({who: 'youngman', p: pp, ...seq(f, pl), seed: 1.7, gaze: name === 'end' ? 'cam' : [GUY[0], 1.1, GUY[2]]});
      const lk = name === 'pants' ? k01(f, w('pants', 'no') - 4, w('pants', 'pants') + 4) : 1;
      H.push([pp[0] - 0.08, 0.2, pp[2], lk, 1.2], [pp[0] + 0.08, 0.2, pp[2], lk, 1.2]);
      if (name === 'pants') e.noPants = on(f, w('pants', 'pants') - 3, 7);
      if (name === 'end') { e.colder = on(f, S('end') + 1, 7); e.noHatOk = on(f, w('end', 'hat') - 3, 7); }
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
