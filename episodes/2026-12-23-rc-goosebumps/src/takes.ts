// CAMERA - "Goosebumps": sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); board beats
// are close shots of the SKIN board (top = skin cross-section, bottom = animal panel). Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './goose_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  board: box(300, 400, 0.72, 0.95),
  skin: box(300, 330, 0.62, 0.3),
  skin2: box(300, 320, 0.58, 0.28),
  animal: box(300, 660, 0.62, 0.3),
  lower: box(300, 650, 0.66, 0.32),
  midup: [[(HERO[0] + FRIEND[0]) / 2 + 0.1, 1.78, (HERO[2] + FRIEND[2]) / 2 + 0.12], [0.42, 0.14, 0.05]],
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
  fftag: [[FRIEND[0] + 0.02, 1.85, FRIEND[2] + 0.2], [0.3, 0.12, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: he shivers in the snow, GOOSEBUMPS then NO FUR!; push in', keys: [
    K(R.hook, ['youngman', 'prop:heroup'], 'MS', 14, 4, 38, {push: 1.1})]},
  {name: 'muscle', why: 'cut to the board: the skin drops in, three hairs lie flat, a tiny red muscle at each; push in, then COLD and the hairs shiver', keys: [
    K(R.muscle, 'prop:skin', 'MCU', 8, 3, 38, {push: 1.06})]},
  {name: 'scared', why: 'cutaway: he jumps back, SCARED?; fast push-in from the other side with a kick on the jump', keys: [
    K(R.scared, ['youngman', 'prop:heroup'], 'MCU', -16, 5, 36, {push: 1.12})]},
  {name: 'pull', why: 'the muscles squeeze, the hairs spring upright, bumps rise: dolly in on the hairs', keys: [
    K(R.pull, 'prop:skin', 'MCU', -6, 3, 38, {push: 1.02}),
    K(t('pull', 'pulls') - 0.15, 'prop:skin2', 'MCU', -2, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'fur', why: 'tilt down to the animal panel: a calm cat slides in, warm air circles in its fur', keys: [
    K(R.fur, 'prop:animal', 'MCU', -8, 2, 38, {push: 1.05, settle: [0.05, 0.3]})]},
  {name: 'cat', why: 'the cat puffs up and hisses (LOOK BIGGER): pull-push punch on the puff', keys: [
    K(R.cat, 'prop:animal', 'MCU', 6, 3, 40, {push: 1.02}),
    K(t('cat', 'bigger') - 0.15, 'prop:animal', 'MCU', 2, 3, 36, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'you', why: 'back to him: he looks at his bare arm, BARELY HELPS; push in from the other side', keys: [
    K(R.you, ['youngman', 'prop:heroup'], 'MS', -18, 6, 38, {push: 1.06})]},
  {name: 'twist', why: 'arc to the two of them: she jumps in, NOT USELESS!', keys: [
    K(R.twist, ['youngman', 'youngwoman'], 'MS', -6, 5, 36, {push: 1.03}),
    K(t('twist', 'not') - 0.15, ['youngman', 'youngwoman', 'prop:midup'], 'MCU', 10, 5, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04})]},
  {name: 'hair', why: 'the board, lower half: the cat slides out, a lab mouse slides in, HARVARD 2020, IN MICE; slow pan', keys: [
    K(R.hair, 'prop:lower', 'MCU', 10, 3, 40, {push: 1.02}),
    K(t('hair', 'mice') - 0.2, 'prop:animal', 'MCU', 0, 3, 38, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'nerve', why: 'whip up to the skin: the nerve draws in, stem cells pulse, NEW HAIR! sprouts; arc', keys: [
    K(R.nerve, 'prop:skin', 'MCU', -10, 3, 38, {push: 1.02}),
    K(t('nerve', 'grow') - 0.2, 'prop:skin2', 'MCU', 2, 2, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.05})]},
];
export const KICKS: Kick[] = [{t: R.scared + 1 / 30, a: 0.35, z: 0.015}, {t: t('cat', 'bigger') - 3 / 30, a: 0.3, z: 0.01}, {t: t('twist', 'not') - 2 / 30, a: 0.25, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
