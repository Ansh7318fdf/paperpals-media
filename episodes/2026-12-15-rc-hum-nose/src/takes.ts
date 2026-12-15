// CAMERA - "Hum with your nose pinched": the room shots look at the hero from the front (az ~0, camera +z); the board shots face the
// board square-on and travel across the cut-away on the word (voice box -> nose -> sinuses).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {BOARD, FACE, A, bp} from './hum_data';
/** take starts on the exact frame the staging switches scene (SHOT_START), so camera and stage cut together */
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const {c, w: bw, h: bh} = BOARD;
export const PROPS: Props = {
  board: [[c[0], c[1], c[2]], [bw / 2 + 0.05, bh / 2 + 0.05, 0.05]],
  headTop: [bp(640, 470), [0.42, 0.42, 0.05]],
  airway: [bp(660, 760), [0.42, 0.5, 0.05]],
  nose: [bp(A.nostril[0] - 40, A.nostril[1] - 40), [0.36, 0.36, 0.05]],
  facePlus: [[FACE[0] - 0.3, FACE[1] + 0.02, FACE[2]], [0.68, 0.4, 0.1]],
  heart: [[FACE[0], FACE[1] + 0.25, FACE[2]], [0.45, 0.5, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS on the hero talking to us; on "pinch" he pinches his nose and we push in to MCU; on "can\'t" the notes fizzle, a red ? pops', keys: [
    K(R.hook, 'youngman', 'MS', 6, 6, 40, {push: 1.05}),
    K(t('hook', 'pinch') - 0.05, 'youngman', 'MCU', 2, 4, 38, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('cant', 'right') - 0.1, 'prop:heart', 'MCU', 0, 3, 38, {move: 'pullpush', lead: 0.1, dur: 0.4, push: 1.03})]},
  {name: 'why', why: 'cut: the HOW YOU HUM board square-on; push to the mouth on "closed"', keys: [
    K(R.why, 'prop:board', 'FS', 0, 2, 40, {push: 1.04}),
    K(t('why', 'mouth') - 0.15, 'prop:airway', 'MS', 0, 1, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'path', why: 'air dots rise from the voice box; travel up with them to the nose; ONLY ONE WAY OUT', keys: [
    K(R.path, 'prop:airway', 'MS', 0, 1, 38, {push: 1.02}),
    K(t('path', 'only') - 0.2, 'prop:headTop', 'MS', 0, 1, 38, {move: 'dolly', lead: 0.25, dur: 0.9, push: 1.03})]},
  {name: 'pinch', why: 'the big peg clamps the nose; the dots jam and turn red; TRAPPED!', keys: [
    K(R.pinch, 'prop:nose', 'MCU', 0, 1, 38, {push: 1.05}),
    K(t('pinch', 'trapped') - 0.1, 'prop:headTop', 'MS', 0, 1, 40, {move: 'pullpush', lead: 0.15, dur: 0.5, push: 1.03})]},
  {name: 'none', why: 'cut back to the hero, nose pinched, sweating; NO AIRFLOW / NO VIBRATION / NO HUM tick in beside him', keys: [
    K(R.none, 'prop:facePlus', 'MCU', -4, 3, 40, {push: 1.05})]},
  {name: 'weird', why: 'he lets go, eureka; push in on his face', keys: [
    K(R.weird, 'youngman', 'MS', 4, 5, 40, {push: 1.03}),
    K(t('weird', 'weird') - 0.1, 'youngman', 'MCU', 2, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.5, push: 1.05})]},
  {name: 'study', why: 'cut to the board: NO molecules pour out of the nose; 15x MORE NITRIC OXIDE; drift up to the sinuses', keys: [
    K(R.study, 'prop:headTop', 'MS', 0, 1, 40, {push: 1.04}),
    K(t('study', 'fifteen') - 0.1, 'prop:board', 'FS', 0, 1, 40, {move: 'pullpush', lead: 0.15, dur: 0.5, push: 1.02}),
    K(t('sinus', 'helps') - 0.15, 'prop:headTop', 'MS', 0, 1, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.04})]},
  {name: 'end', why: 'back to the hero humming happily, notes from his nose, a heart pops on "loves"', keys: [
    K(R.end, 'youngman', 'MS', -4, 5, 40, {push: 1.04}),
    K(t('end', 'loves') - 0.1, 'prop:heart', 'MCU', 0, 3, 38, {move: 'dolly', lead: 0.15, dur: 0.5, push: 1.03})]},
];
export const KICKS: Kick[] = [{t: t('pinch', 'Pinch') + 9 / 30, a: 0.4, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
