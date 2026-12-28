// CAMERA - "What if you never cut your hair?": board beats are close shots of the HAIR board (figure + ruler + floor + zoom bubble);
// sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); the last beat is a wide shot of the record hair
// running along the sidewalk. Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND, BOARD} from './hair_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  upper: box(330, 300, 0.56, 0.5),
  floor: box(340, 650, 0.44, 0.28),
  tip: box(320, 400, 0.52, 0.36),
  bubble: box(420, 560, 0.42, 0.4),
  bub2: box(462, 540, 0.34, 0.4),
  full: box(300, 440, 0.6, 0.78),
  upper2: box(320, 330, 0.6, 0.55),
  low: [[BOARD.c[0] + 0.1, 0.75, BOARD.c[1] + 0.1], [0.75, 0.75, 0.25]],
  ribbon: [[BOARD.c[0] + 0.7, 0.6, BOARD.c[1] + 0.25], [1.3, 0.65, 0.3]],
  midup: [[(HERO[0] + FRIEND[0]) / 2 + 0.1, 1.78, (HERO[2] + FRIEND[2]) / 2 + 0.12], [0.42, 0.14, 0.05]],
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'the board: her hair grows in time-lapse, NEVER CUT?; push in', keys: [
    K(R.hook, 'prop:upper', 'MCU', 8, 3, 38, {push: 1.08})]},
  {name: 'floor', why: 'tilt down to the floor stripe: the red arrow bounces, THE FLOOR?; dolly from the left', keys: [
    K(R.floor, 'prop:floor', 'MCU', -10, 9, 40, {push: 1.05})]},
  {name: 'nope', why: 'cut to the two of them: she crosses her arms and shrugs, NOPE!; slow push from the right', keys: [
    K(R.nope, ['youngman', 'youngwoman'], 'MS', 12, 5, 34, {push: 1.08})]},
  {name: 'grow', why: 'the ruler and the hair tip creeping down, 1 CM A MONTH; push in', keys: [
    K(R.grow, 'prop:tip', 'MCU', -6, 3, 38, {push: 1.08})]},
  {name: 'years', why: 'the zoom bubble pops in: one hair grows out of the skin, A FEW YEARS; arc', keys: [
    K(R.years, 'prop:bubble', 'MCU', 9, 3, 40, {push: 1.02}),
    K(t('years', 'few') - 0.2, 'prop:bubble', 'MCU', 2, 3, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'cycle', why: 'close on the bubble: STOPS (greys), RESTS (Zz), FALLS OUT (slides out), NEW ONE!; dolly in on FALLS OUT', keys: [
    K(R.cycle, 'prop:bub2', 'MCU', -4, 3, 38, {push: 1.02}),
    K(t('cycle', 'falls') - 0.15, 'prop:bub2', 'MCU', -9, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.8, push: 1.06})]},
  {name: 'max', why: 'pull back to the whole figure: the hair stops at the red 3 FT mark, ABOUT 3 FEET', keys: [
    K(R.max, 'prop:full', 'MCU', 5, 4, 40, {push: 0.97})]},
  {name: 'some', why: 'cutaway: he jumps back, MUCH LONGER; fast push-in with a kick on the jump', keys: [
    K(R.some, ['youngman', 'prop:heroup'], 'MCU', 16, 5, 36, {push: 1.12})]},
  {name: 'record', why: 'the board again: THE RECORD drops in; quick push from the left', keys: [
    K(R.record, 'prop:upper2', 'MCU', -12, 4, 38, {push: 1.07})]},
  {name: 'china', why: 'the hair grows fast past the floor and off the board, 31 YEARS; tilt down to the bottom of the board', keys: [
    K(R.china, 'prop:full', 'MCU', 8, 4, 40, {push: 1.0}),
    K(t('china', '31') - 0.2, 'prop:low', 'MS', 14, 8, 40, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.03})]},
  {name: 'length', why: 'wide: the record hair runs along the sidewalk, 5.6 METERS!; crane up and arc', keys: [
    K(R.length, 'prop:ribbon', 'MS', 52, 12, 40, {push: 1.03}),
    K(t('length', 'half') - 0.2, 'prop:ribbon', 'MS', 40, 15, 40, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
];
export const KICKS: Kick[] = [{t: R.some + 1 / 30, a: 0.35, z: 0.015}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
