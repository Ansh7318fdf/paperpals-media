// CAMERA - "Why do we have fingerprints?": board beats are close shots of the PRINT board (fingertip, lab rig + bubble + meter,
// fake fingertip + vibration screen, the two prints + koala); sidewalk beats from the curb side (az 0 = camera on +z looking at
// the shop fronts). Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './prints_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  tip: box(300, 330, 0.56, 0.6),
  lab: box(300, 400, 0.6, 0.52),
  labmid: box(320, 360, 0.6, 0.48),
  bubble: box(330, 300, 0.6, 0.5),
  meter: box(300, 600, 0.6, 0.5),
  fakeall: box(300, 440, 0.62, 0.72),
  wave: box(300, 380, 0.6, 0.6),
  koalaall: box(300, 250, 0.64, 1.1),
  prints: box(300, 420, 0.62, 0.78),
  midup: [[(HERO[0] + FRIEND[0]) / 2 + 0.1, 1.78, (HERO[2] + FRIEND[2]) / 2 + 0.12], [0.42, 0.14, 0.05]],
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'the big fingertip, a magnifier glides over the whorl, FOR GRIP? gets a red X; push in', keys: [
    K(R.hook, 'prop:tip', 'MCU', 8, 3, 38, {push: 1.08})]},
  {name: 'tested', why: 'cut to the two of them: he jumps, she points, TESTED IT!; slow push from the left', keys: [
    K(R.tested, ['youngman', 'youngwoman', 'prop:midup'], 'MS', -12, 5, 34, {push: 1.08})]},
  {name: 'lab', why: 'the lab rig: 2009 TEST, the plastic slides along the finger, the grip meter rises; dolly, then arc on Manchester', keys: [
    K(R.lab, 'prop:lab', 'MCU', -10, 3, 40, {push: 1.02}),
    K(t('lab', 'Manchester') - 0.2, 'prop:labmid', 'MCU', 6, 4, 38, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.05})]},
  {name: 'less', why: 'the zoom bubble: only the ridge tips touch (red dots), LESS CONTACT; tilt down to the meter as the needle drops, WEAKER GRIP', keys: [
    K(R.less, 'prop:bubble', 'MCU', 9, 3, 38, {push: 1.04}),
    K(t('less', 'grip') - 0.25, 'prop:meter', 'MCU', 4, 6, 38, {move: 'dolly', lead: 0.25, dur: 0.8, push: 1.06})]},
  {name: 'why', why: 'cutaway: he shrugs and leans in, SO WHY?; fast push-in', keys: [
    K(R.why, ['youngman', 'youngwoman', 'prop:midup'], 'MS', 16, 5, 36, {push: 1.12})]},
  {name: 'fake', why: 'the fake fingertip drops onto the bumps, FAKE FINGER; slow pull back', keys: [
    K(R.fake, 'prop:fakeall', 'MCU', -6, 3, 38, {push: 0.97})]},
  {name: 'buzz', why: 'it slides back and forth, the screen wave swells, MUCH STRONGER; push in, arc on "much"', keys: [
    K(R.buzz, 'prop:fakeall', 'MCU', 8, 3, 38, {push: 1.04}),
    K(t('buzz', 'much') - 0.2, 'prop:fakeall', 'MCU', -4, 4, 37, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.08})]},
  {name: 'feel', why: 'FEEL TEXTURE; pull back from the right', keys: [
    K(R.feel, 'prop:fakeall', 'MCU', 12, 4, 40, {push: 0.96})]},
  {name: 'twist', why: 'cutaway: she throws her arms up, THE TWIST?; push from the left', keys: [
    K(R.twist, ['youngman', 'youngwoman', 'prop:midup'], 'MS', -14, 6, 34, {push: 1.1})]},
  {name: 'koala', why: 'the koala peeks over the board, the two prints, = and ALMOST IDENTICAL; push in, arc on "almost"', keys: [
    K(R.koala, 'prop:koalaall', 'MCU', 6, 3, 40, {push: 1.02}),
    K(t('koala', 'almost') - 0.2, 'prop:koalaall', 'MCU', -6, 4, 40, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.04})]},
];
export const KICKS: Kick[] = [{t: T('hook', 'grip') + 0.34, a: 0.3, z: 0.012}, {t: R.tested + 1 / 30, a: 0.3, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
