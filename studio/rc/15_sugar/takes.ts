// CAMERA - "Sugar rush": sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); board beats
// are close shots of the SUGAR TEST board (top = drink cup, bottom = HYPER meter / 23 studies). Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, MOM, KID, DOC} from './sugar_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  cup: box(300, 280, 0.42, 0.25),
  cup2: box(300, 285, 0.38, 0.23),
  low: box(300, 630, 0.42, 0.25),
  low2: box(300, 630, 0.38, 0.23),
  rushup: [[(MOM[0] + KID[0]) / 2 + 0.05, 1.95, (MOM[2] + KID[2]) / 2 + 0.15], [0.42, 0.14, 0.05]],
  momup: [[MOM[0], 1.7, MOM[2] + 0.14], [0.45, 0.14, 0.05]],
  toldup: [[(DOC[0] + MOM[0]) / 2, 1.7, DOC[2] + 0.16], [0.5, 0.14, 0.05]],
  thought: [[MOM[0] - 0.02, 1.96, MOM[2] + 0.12], [0.33, 0.22, 0.05]],
  kidup: [[KID[0] + 0.1, 1.52, KID[2] + 0.14], [0.33, 0.18, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: the boy bounces off the walls, candies orbit, zaps; the mom frets; SUGAR RUSH?; push in', keys: [
    K(R.hook, ['kid', 'woman', 'prop:rushup'], 'MS', 12, 5, 33, {push: 1.1})]},
  {name: 'test', why: 'cut to the board: the drink drops in, TESTED!; push in from the left', keys: [
    K(R.test, 'prop:cup', 'MCU', -8, 3, 38, {push: 1.06})]},
  {name: 'drink', why: 'the NO SUGAR label slaps on, SUGAR-FREE: dolly in on the cup', keys: [
    K(R.drink, 'prop:cup', 'MCU', 6, 3, 38, {push: 1.02}),
    K(t('drink', 'sugar-free') - 0.15, 'prop:cup2', 'MCU', 2, 3, 37, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'told', why: 'back on the sidewalk: the scientist walks in and tells the mom FULL OF SUGAR!; she jolts; arc', keys: [
    K(R.told, ['woman', 'kid', 'prop:toldup'], 'MS', -14, 5, 38, {push: 1.03}),
    K(t('told', 'full') - 0.15, ['magee', 'woman', 'prop:toldup'], 'MS', -4, 5, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'rated', why: 'the board, lower half: the HYPER meter slides in, the needle swings to HYPER, MORE HYPER; pull-push on the swing', keys: [
    K(R.rated, 'prop:low', 'MCU', 10, 3, 39, {push: 1.02}),
    K(t('rated', 'more') - 0.15, 'prop:low2', 'MCU', 4, 3, 36, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'watched', why: 'the mom leans over the boy and wags her finger: WATCHED CLOSER, CRITICIZED; push in from the right', keys: [
    K(R.watched, ['woman', 'kid', 'prop:momup'], 'MS', 16, 4, 38, {push: 1.08})]},
  {name: 'zero', why: 'whip to the cup: the fake SUGAR! label rips off, 0 g, ZERO SUGAR; push in', keys: [
    K(R.zero, 'prop:cup', 'MCU', -6, 3, 38, {push: 1.07})]},
  {name: 'review', why: 'the board, lower half: 23 studies drop in one by one, 23 STUDIES, NO CHANGE; slow pan then dolly', keys: [
    K(R.review, 'prop:low', 'MCU', -12, 3, 40, {push: 1.02}),
    K(t('review', 'change') - 0.2, 'prop:low2', 'MCU', 0, 3, 37, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'end', why: 'pull back to the two of them: the boy is calm, the sugar high floats in a cloud over the mom; IN THEIR HEADS', keys: [
    K(R.end, ['woman', 'kid'], 'MS', -6, 5, 33, {push: 1.04}),
    K(t('end', 'mostly') - 0.2, ['woman', 'kid', 'prop:thought', 'prop:kidup'], 'MS', 8, 6, 33, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
];
export const KICKS: Kick[] = [{t: t('told', 'full') - 2 / 30, a: 0.3, z: 0.012}, {t: t('rated', 'hyper') - 2 / 30, a: 0.25, z: 0.01}, {t: t('zero', 'zero') + 1 / 30, a: 0.3, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
