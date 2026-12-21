// CAMERA - "Brain freeze": sidewalk beats from the curb side (az 0 = camera on +z looking at the shop fronts); lab beats
// are close shots of the FREEZE LAB board. Every shot moves, neighbours move differently.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './freeze_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  board: box(300, 400, 0.72, 0.95),
  head: box(300, 250, 0.56, 0.5),
  vessel: box(300, 640, 0.56, 0.36),
  heroup: [[HERO[0] + 0.05, 1.45, HERO[2] + 0.1], [0.36, 0.3, 0.1]],
  fixtag: [[FRIEND[0] + 0.02, 1.85, FRIEND[2] + 0.2], [0.3, 0.12, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: he licks his cone, then the brain freeze hits (hand to forehead, frost, pain burst); push in; BRAIN FREEZE? drops', keys: [
    K(R.hook, ['youngman', 'prop:heroup'], 'MS', 12, 4, 38, {push: 1.1})]},
  {name: 'mouth', why: 'arc to the two of them: she points at her own mouth, arrow bounces', keys: [
    K(R.mouth, ['youngwoman', 'youngman'], 'MS', -16, 6, 36, {push: 1.04}),
    K(t('mouth', 'already') - 0.15, ['youngwoman', 'prop:fixtag'], 'MS', -6, 5, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.06})]},
  {name: 'cold', why: 'cut to the lab board: the head pops in, the scoop slides into the mouth, the roof of the mouth turns icy', keys: [
    K(R.cold, 'prop:head', 'MCU', 8, 3, 38, {push: 1.05}),
    K(t('cold', 'roof') - 0.15, 'prop:head', 'MCU', -4, 3, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'squeeze', why: 'tilt down to the blood vessel: it squeezes shut', keys: [
    K(R.squeeze, 'prop:vessel', 'MCU', -10, 2, 38, {push: 1.07, settle: [0.05, 0.3]})]},
  {name: 'rush', why: 'the vessel bursts open and blood rushes; pull back to the whole board', keys: [
    K(R.rush, 'prop:vessel', 'MCU', 6, 2, 38, {push: 1.03}),
    K(t('rush', 'blood') - 0.15, 'prop:board', 'FS', -4, 3, 40, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03})]},
  {name: 'nerve', why: 'back up to the head: the nerve grows from the palate to the forehead, pain burst', keys: [
    K(R.nerve, 'prop:head', 'MCU', -12, 4, 38, {push: 1.02}),
    K(t('nerve', 'feels') - 0.15, 'prop:head', 'MCU', -2, 3, 34, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.08})]},
  {name: 'blame', why: 'cut to him: hand on forehead, raging at the wrong spot; FOREHEAD?!', keys: [
    K(R.blame, ['youngman', 'prop:heroup'], 'MS', 18, 8, 38, {push: 1.04}),
    K(t('blame', 'forehead') - 0.15, ['youngman', 'prop:heroup'], 'MS', 6, 6, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'fix', why: 'push to her: THE FIX', keys: [
    K(R.fix, ['youngwoman', 'prop:fixtag'], 'MS', -12, 4, 38, {push: 1.08, settle: [0.06, 0.3]})]},
  {name: 'tongue', why: 'the board: the tongue presses up, the roof warms, the pain burst fades', keys: [
    K(R.tongue, 'prop:head', 'MCU', 6, 3, 38, {push: 1.03}),
    K(t('tongue', 'roof') - 0.15, 'prop:head', 'MCU', -6, 3, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'end', why: 'pull out to the two of them: he takes another bite, pain fades, wink', keys: [
    K(R.end, ['youngman', 'prop:heroup'], 'MS', -18, 5, 36, {push: 1.06}),
    K(T('end', 'fades') - 0.15, ['youngman', 'prop:heroup'], 'MS', -8, 4, 36, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
];
export const KICKS: Kick[] = [{t: t('hook', 'freeze') - 2 / 30, a: 0.35, z: 0.01}, {t: t('rush', 'open'), a: 0.3, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
