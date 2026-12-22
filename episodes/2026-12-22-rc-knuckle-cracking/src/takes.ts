// CAMERA - "Knuckle cracking": sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); board
// beats are close shots of the KNUCKLE TEST board. Every shot moves, neighbours move differently.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './knuckles_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  board: box(300, 400, 0.72, 0.95),
  hands: box(300, 375, 0.62, 0.75),
  lhand: box(250, 370, 0.52, 0.7),
  rhand: box(360, 370, 0.56, 0.72),
  joint: box(300, 715, 0.5, 0.5),
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
  fftag: [[FRIEND[0] + 0.02, 1.85, FRIEND[2] + 0.2], [0.3, 0.12, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: he cracks his knuckles (POP!), ARTHRITIS? then MYTH!; push in', keys: [
    K(R.hook, ['youngman', 'prop:heroup'], 'MS', 14, 4, 38, {push: 1.1})]},
  {name: 'proof', why: 'arc to the two of them: she presents, 50 YEARS', keys: [
    K(R.proof, ['youngwoman', 'youngman'], 'MS', -16, 6, 36, {push: 1.04}),
    K(t('proof', 'fifty') - 0.15, ['youngwoman', 'prop:fftag'], 'MS', -6, 5, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.06})]},
  {name: 'left', why: 'cut to the board: DR. UNGER, the left hand drops in, POP! hops along the knuckles, 2x A DAY', keys: [
    K(R.left, 'prop:hands', 'MCU', 8, 3, 38, {push: 1.04}),
    K(t('left', 'left') - 0.15, 'prop:lhand', 'MCU', -4, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'right', why: 'pan across to the right hand: the red NO sign drops on it', keys: [
    K(R.right, 'prop:rhand', 'MCU', -8, 2, 38, {push: 1.05, settle: [0.05, 0.3]})]},
  {name: 'result', why: 'pull back to both hands: the years count up to 50, green checks pop on both, NO ARTHRITIS', keys: [
    K(R.result, 'prop:hands', 'MCU', 4, 3, 40, {push: 1.02}),
    K(t('result', 'No') - 0.15, 'prop:board', 'FS', -6, 3, 40, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'pop', why: 'cut to him cracking again (POP!), then whip to the joint: the bones grind, red X, NOT BONES', keys: [
    K(R.pop, ['youngman', 'prop:heroup'], 'MS', -18, 6, 38, {push: 1.06}),
    K(t('pop', 'bones') - 0.25, 'prop:joint', 'MCU', -8, 3, 38, {move: 'whip', lead: 0.1, dur: 0.35})]},
  {name: 'bubble', why: 'the joint: the bones part, a gas bubble swells in the fluid; slow dolly in', keys: [
    K(R.bubble, 'prop:joint', 'MCU', 10, 3, 38, {push: 1.02}),
    K(t('bubble', 'bubble') - 0.15, 'prop:joint', 'MCU', 2, 2, 34, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.06})]},
  {name: 'end', why: 'back to him: REWARD?, the trophy appears in his raised hand, IG NOBEL PRIZE, wink', keys: [
    K(R.end, ['youngman', 'prop:heroup'], 'MS', 18, 5, 36, {push: 1.06}),
    K(t('end', 'Ig') - 0.15, ['youngman', 'prop:heroup'], 'MS', 6, 4, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
];
export const KICKS: Kick[] = [{t: t('hook', 'Cracking') + 4 / 30, a: 0.3, z: 0.01}, {t: t('result', 'No') - 2 / 30, a: 0.25, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
