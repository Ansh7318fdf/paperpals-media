// CAMERA - "Swallowed gum": street beats from the curb side (az 0 = camera on +z looking at the shop fronts); chart beats are
// close shots of the BODY CHART board. Every shot moves, neighbouring shots move differently (push / arc / pullpush / dolly / whip).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, CRATE, BIN, HERO, FRIEND, FACE_Y} from './gum_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  board: box(300, 420, 0.72, 0.95),
  stomach: box(330, 360, 0.42, 0.42),
  gut: box(300, 560, 0.5, 0.5),
  gutmid: box(300, 470, 0.45, 0.45),
  low: box(300, 640, 0.55, 0.6),
  crate: [[CRATE[0], 0.9, CRATE[2]], [0.3, 0.5, 0.2]],
  bin: [[BIN[0], 0.6, BIN[2]], [0.25, 0.4, 0.2]],
  mythc: [[FRIEND[0] - 0.42, 0.8, FRIEND[2] + 0.3], [0.34, 0.15, 0.05]],
  mouth: [[HERO[0], FACE_Y - 0.1, HERO[2]], [0.25, 0.3, 0.15]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MCU: he chews, blows a bubble and gulps it down; push in', keys: [
    K(R.hook, 'youngman', 'MCU', 12, 2, 38, {push: 1.08})]},
  {name: 'seven', why: 'arc out to the two of them; 7 YEARS? card drops beside him', keys: [
    K(R.seven, ['youngman', 'youngwoman'], 'MS', -16, 4, 40, {push: 1.03}),
    K(t('seven', 'seven') - 0.15, ['youngman', 'youngwoman'], 'MS', -4, 6, 42, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'myth', why: 'whip to her: MYTH! slams', keys: [
    K(R.myth, ['youngwoman', 'prop:mythc'], 'MS', 22, 2, 38, {push: 1.06, settle: [0.06, 0.3]})]},
  {name: 'sugar', why: 'cut to the chart: the gum drops into the stomach, sugar sparkles fly off', keys: [
    K(R.sugar, 'prop:stomach', 'MS', 6, 3, 38, {push: 1.06})]},
  {name: 'base', why: 'arc closer: the rubbery gum base bounces, CANT DIGEST', keys: [
    K(R.base, 'prop:stomach', 'MS', -14, 2, 36, {push: 1.04}),
    K(t('base', 'rubbery') - 0.1, 'prop:stomach', 'MCU', -4, 2, 34, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'corn', why: 'the camera tilts down with the ball through the gut; corn follows', keys: [
    K(R.corn, 'prop:gutmid', 'MS', 8, 4, 38, {push: 1.02}),
    K(t('corn', 'like') - 0.1, 'prop:low', 'MS', 4, 0, 38, {move: 'dolly', lead: 0.2, dur: 1.0, push: 1.02})]},
  {name: 'hours', why: 'pull back to the whole board: 40 HOURS clock spins, the gum pops out whole', keys: [
    K(R.hours, 'prop:board', 'FS', -6, 4, 40, {push: 1.04}),
    K(t('hours', 'Whole') - 0.15, 'prop:board', 'FS', 4, 2, 42, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'catch', why: 'back on the street: gum packs pile up on the crate, EVERY DAY?', keys: [
    K(R.catch, ['youngman', 'prop:crate'], 'MS', -22, 4, 40, {push: 1.05})]},
  {name: 'clump', why: 'chart close: seven balls clump into a BLOCKAGE', keys: [
    K(R.clump, 'prop:gutmid', 'MS', 14, 2, 36, {push: 1.08})]},
  {name: 'spit', why: 'street: he spits it into the bin and winks', keys: [
    K(R.spit, ['youngman', 'prop:bin'], 'MS', 18, 4, 40, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: t('hook', 'swallowed') - 1 / 30, a: 0.35, z: 0.01}, {t: t('myth', 'Nope'), a: 0.35, z: 0.01}, {t: t('clump', 'blockage'), a: 0.4, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
