// CAMERA - "Why onions make you cry": table beats from the curb side (az 0 = camera on +z looking at the shop fronts); lab beats
// are close shots of the ONION LAB board. Every shot moves, neighbours move differently.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND, ONION, TABLE, TABLE_TOP, CELL, KN_L, KN_R} from './onion_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  board: box(300, 400, 0.72, 0.95),
  cell: box(CELL.c[0], CELL.c[1] + 10, 0.58, 0.45),
  knives: box((KN_L[0] + KN_R[0]) / 2, 600, 0.64, 0.36),
  work: [[HERO[0] + 0.05, 0.98, HERO[2] + 0.25], [0.42, 0.5, 0.25]],
  onion: [[ONION[0] + 0.05, ONION[1] + 0.14, ONION[2]], [0.3, 0.27, 0.15]],
  table: [[TABLE[0] - 0.02, TABLE_TOP + 0.3, TABLE[2]], [0.5, 0.32, 0.22]],
  fixtag: [[FRIEND[0] + 0.02, 1.85, FRIEND[2] + 0.2], [0.3, 0.12, 0.05]],
  knifeup: [[HERO[0] + 0.32, 1.35, HERO[2] + 0.35], [0.3, 0.3, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: he chops and tears up; push in; WHY TEARS? drops', keys: [
    K(R.hook, 'prop:work', 'MS', 12, 4, 38, {push: 1.1})]},
  {name: 'fight', why: 'cut close to the onion: it gets an angry face and hops; FIGHTING BACK', keys: [
    K(R.fight, 'prop:onion', 'MCU', -16, 12, 36, {push: 1.04}),
    K(t('fight', 'fighting') - 0.15, 'prop:onion', 'MCU', -6, 10, 36, {move: 'arc', lead: 0.2, dur: 0.6, push: 1.06})]},
  {name: 'cell', why: 'cut to the lab board: the cell pops in, enzyme locked away, sulfur', keys: [
    K(R.cell, 'prop:cell', 'MCU', 8, 3, 38, {push: 1.05}),
    K(t('cell', 'sulfur') - 0.15, 'prop:cell', 'MCU', -4, 3, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'smash', why: 'the knife chops through the cell, the dots mix, gas rises; pull back to the whole board', keys: [
    K(R.smash, 'prop:cell', 'MCU', -10, 2, 38, {push: 1.07, settle: [0.05, 0.3]}),
    K(t('smash', 'make') - 0.15, 'prop:board', 'FS', -4, 3, 40, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'eyes', why: 'back to him: gas floats up into his eyes, NERVES, then a dolly in for the TEARS', keys: [
    K(R.eyes, ['youngman', 'prop:work'], 'MS', -14, 5, 38, {push: 1.02}),
    K(t('eyes', 'nerves') - 0.15, ['youngman', 'prop:onion'], 'MS', -6, 4, 34, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.08})]},
  {name: 'defense', why: 'the table: a hungry rabbit hops to the onion and gets a face full of gas; DEFENSE', keys: [
    K(R.defense, 'prop:table', 'MS', 18, 10, 38, {push: 1.04}),
    K(t('defense', 'hungry') - 0.15, 'prop:table', 'MS', 6, 8, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'fix', why: 'push to her: THE FIX?', keys: [
    K(R.fix, ['youngwoman', 'prop:fixtag'], 'MS', -12, 4, 38, {push: 1.08, settle: [0.06, 0.3]})]},
  {name: 'sharp', why: 'the knife test on the board: dull + fast sprays, sharp + slow barely does', keys: [
    K(R.sharp, 'prop:knives', 'MCU', 6, 3, 38, {push: 1.03}),
    K(t('sharp', 'sharp') - 0.15, 'prop:knives', 'MCU', -6, 3, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'dull', why: 'pull out to the two of them: he holds up his DULL KNIFE, winks', keys: [
    K(R.dull, ['youngman', 'prop:knifeup'], 'MS', -20, 5, 36, {push: 1.08})]},
];
export const KICKS: Kick[] = [{t: t('fight', 'fighting') - 1 / 30, a: 0.35, z: 0.01}, {t: t('smash', 'smashes'), a: 0.35, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
