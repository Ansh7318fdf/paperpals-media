// CAMERA - "How cats purr": sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); board beats
// are close shots of the PURR board (top = voice-box cross-section, bottom = cat panel). Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './purr_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  diag: box(285, 285, 0.48, 0.32),
  diagB: box(300, 285, 0.44, 0.3),
  diag2: box(350, 280, 0.36, 0.3),
  animal: box(312, 650, 0.5, 0.27),
  lower: box(320, 640, 0.56, 0.3),
  midup: [[(HERO[0] + FRIEND[0]) / 2 + 0.1, 1.78, (HERO[2] + FRIEND[2]) / 2 + 0.12], [0.42, 0.14, 0.05]],
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'the cat panel: a happy cat purring (blue rings), PURR?; push in', keys: [
    K(R.hook, 'prop:animal', 'MCU', 8, 3, 38, {push: 1.08})]},
  {name: 'decades', why: 'cut to the two of them: she shrugs, NO ANSWER; slow push from the left', keys: [
    K(R.decades, ['youngman', 'youngwoman'], 'MS', 12, 5, 38, {push: 1.06})]},
  {name: 'buzz', why: 'back to the cat: the rings keep pulsing, 25 A SECOND; dolly across', keys: [
    K(R.buzz, 'prop:lower', 'MCU', -8, 3, 40, {push: 1.02}),
    K(t('buzz', '25') - 0.2, 'prop:animal', 'MCU', -2, 3, 38, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'low', why: 'cutaway: he jumps back, SO LOW!; fast push-in with a kick on the jump', keys: [
    K(R.low, ['youngman', 'prop:heroup'], 'MCU', 16, 5, 36, {push: 1.12})]},
  {name: 'old', why: 'the board, top: the voice box drops in, the brain and its nerve, sparks twitch the folds; dolly in', keys: [
    K(R.old, 'prop:diag', 'MCU', -6, 3, 38, {push: 1.02}),
    K(t('old', 'twitches') - 0.15, 'prop:diagB', 'MCU', -2, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'lab', why: 'the brain shrinks away, 2023 TEST, warm air rises through the windpipe; arc on WARM AIR', keys: [
    K(R.lab, 'prop:diag', 'MCU', 9, 3, 40, {push: 1.03}),
    K(t('lab', 'warm') - 0.15, 'prop:diag', 'MCU', 2, 3, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'nobrain', why: 'NO BRAIN (red X), then the folds flutter and ring: IT PURRED!; quick dolly in', keys: [
    K(R.nobrain, 'prop:diag', 'MCU', -4, 3, 38, {push: 1.02}),
    K(t('nobrain', 'purred') - 0.15, 'prop:diagB', 'MCU', -9, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.05})]},
  {name: 'pads', why: 'close on the folds: soft pads pop in, the flutter slows and deepens; slow push from the right', keys: [
    K(R.pads, 'prop:diag2', 'MCU', 10, 2, 36, {push: 1.04})]},
  {name: 'twist', why: 'cut to the two of them: she hops, THE TWIST', keys: [
    K(R.twist, ['youngman', 'youngwoman', 'prop:midup'], 'MS', 6, 5, 36, {push: 1.05})]},
  {name: 'hurt', why: 'the cat panel: the cat has a bandaged paw, still purring, STRESSED, OR HURT; arc', keys: [
    K(R.hurt, 'prop:animal', 'MCU', -10, 3, 38, {push: 1.02}),
    K(t('hurt', 'stressed') - 0.2, 'prop:animal', 'MCU', 2, 3, 37, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04})]},
];
export const KICKS: Kick[] = [{t: R.low + 1 / 30, a: 0.35, z: 0.015}, {t: t('nobrain', 'purred') - 3 / 30, a: 0.25, z: 0.01}, {t: R.twist + 1 / 30, a: 0.2, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
