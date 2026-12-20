// CAMERA - "Seedless watermelons": street beats from the curb side (az 0 = camera on +z looking at the shop fronts); lab beats
// are close shots of the MELON LAB board; pollen beats on the fruit stand. Every shot moves, neighbours move differently.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND, STAND, MEL_SEEDY, MEL_SEEDLESS, L_MELON, R_MELON, SEED} from './melon_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
const mid = (MEL_SEEDY[0] + MEL_SEEDLESS[0]) / 2;
export const PROPS: Props = {
  board: box(300, 380, 0.72, 0.95),
  left: box(L_MELON[0], 230, 0.36, 0.42),
  top: box(300, 230, 0.62, 0.45),
  seed: box(SEED[0], SEED[1] + 40, 0.42, 0.34),
  slice: [[HERO[0] + 0.25, 0.98, HERO[2] + 0.42], [0.3, 0.25, 0.1]],
  nscard: [[HERO[0] + 0.25, 1.94, HERO[2] + 0.27], [0.38, 0.13, 0.05]],
  rside: [[HERO[0] + 0.62, 1.3, HERO[2] + 0.45], [0.36, 0.15, 0.05]],
  packet: [[FRIEND[0] - 0.28, 1.25, FRIEND[2] + 0.38], [0.2, 0.3, 0.1]],
  stand: [[mid, 0.95, STAND[2] + 0.05], [0.45, 0.42, 0.25]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MCU: he shows the seedless slice; push in; NO SEEDS card drops', keys: [
    K(R.hook, ['youngman', 'prop:slice', 'prop:nscard'], 'MCU', 14, 2, 38, {push: 1.06})]},
  {name: 'how', why: 'arc out to the two of them; HOW? pops over him', keys: [
    K(R.how, ['youngman', 'youngwoman'], 'MS', -18, 4, 40, {push: 1.03}),
    K(t('how', 'farmers') - 0.15, ['youngman', 'youngwoman'], 'MS', -6, 6, 42, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'seeds', why: 'push to her: she whips out a seed packet, SEEDS!', keys: [
    K(R.seeds, ['youngwoman', 'prop:packet'], 'MS', 22, 2, 38, {push: 1.07, settle: [0.06, 0.3]})]},
  {name: 'two', why: 'cut to the lab board: the normal melon slides in, two bars drop', keys: [
    K(R.two, 'prop:left', 'MS', 8, 3, 38, {push: 1.05})]},
  {name: 'four', why: 'arc wider to the top of the board: the bred melon slides in, four bars drop', keys: [
    K(R.four, 'prop:top', 'MS', -12, 3, 38, {push: 1.02}),
    K(t('four', 'four') - 0.2, 'prop:top', 'MS', -4, 3, 38, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.02})]},
  {name: 'three', why: 'pull back to the whole board: melons cross, the new seed gets three bars', keys: [
    K(R.three, 'prop:board', 'FS', 4, 2, 40, {push: 1.0}),
    K(t('three', 'seed') - 0.15, 'prop:board', 'FS', -2, 2, 40, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.04})]},
  {name: 'split', why: 'push in on the seed: the three bars fail to split evenly', keys: [
    K(R.split, 'prop:seed', 'MS', 10, 2, 36, {push: 1.08})]},
  {name: 'shells', why: 'back on the street: close on his slice, the soft white shells pop', keys: [
    K(R.shells, ['youngman', 'prop:slice', 'prop:rside'], 'MS', -14, 3, 38, {push: 1.03}),
    K(t('shells', 'just') - 0.15, ['prop:slice', 'prop:rside'], 'MS', -6, 2, 36, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'pollen', why: 'the fruit stand: a bee carries pollen from the normal melon to the seedless one', keys: [
    K(R.pollen, ['youngman', 'prop:stand'], 'MS', 16, 4, 38, {push: 1.04}),
    K(t('pollen', 'normal') - 0.15, ['youngman', 'prop:stand'], 'MS', 4, 4, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'neighbor', why: 'pull out to him at the stand: SEEDY NEIGHBOR, he winks', keys: [
    K(R.neighbor, ['youngman', 'prop:stand'], 'MS', -10, 5, 40, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: t('seeds', 'From') - 1 / 30, a: 0.35, z: 0.01}, {t: t('split', "can't"), a: 0.35, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
