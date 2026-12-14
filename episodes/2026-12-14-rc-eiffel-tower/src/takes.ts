// CAMERA - "Eiffel": one continuous take per location; inside a take the camera travels subject to subject on the word
// (push-in default, pull-back as reveal, arcs between people). Cuts only on location / time changes.
// Street shots look WEST down the street (az ~ 80-90: camera on the +x side) so the Eiffel Tower closes the vista behind the subject.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
/** take starts on the exact frame the staging switches scene (SHOT_START), so camera and stage cut together */
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
import {CAFE_TABLE, HOTEL_DOOR, HOOK_SPOT, TABLE, TABLE_H, EASEL, SIDE_TABLE} from './paris_data';
const [cx, , cz] = CAFE_TABLE, [tx, , tz] = TABLE, [sx, , sz] = SIDE_TABLE;
export const PROPS: Props = {
  letters: [[cx - 0.02, 0.8, cz + 0.02], [0.36, 0.05, 0.22]],
  hotelSign: [[HOTEL_DOOR[0], 4.3, 4.4], [2.6, 0.7, 0.2]],
  model: [[tx - 1.75, TABLE_H + 0.5, tz + 0.1], [0.24, 0.55, 0.24]],
  board: [[EASEL[0], 1.32, EASEL[2] + 0.12], [0.42, 0.52, 0.05]],
  sideTable: [[sx, 0.82, sz], [0.36, 0.12, 0.3]],
  sale: [[HOOK_SPOT[0] + 0.15, 2.0, HOOK_SPOT[2] - 0.4], [0.38, 0.22, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'low MS on Lustig with the Eiffel Tower closing the street behind him; push in on "own it"; arc onto the two angry Parisians', keys: [
    K(R.hook, 'preacher', 'MS', 93, -3, 40, {push: 1.06}),
    K(t('hook', 'didn\'t'), 'preacher', 'MCU', 91, -4, 36, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.04}),
    K(t('paris', 'Paris') - 0.25, ['grandma', 'goldman'], 'MS', 84, -3, 40, {move: 'arc', lead: 0.25, dur: 0.9, push: 1.04}),
    K(t('paris', 'expensive') - 0.1, ['goldman', 'grandma'], 'FS', 86, -4, 42, {move: 'pullpush', lead: 0.15, dur: 0.8, push: 1.03})]},
  {name: 'letters', why: 'cut: the cafe table; MS on him, then down onto the forged ministry letters as they pile up', keys: [
    K(R.letters, 'preacher', 'MS', 30, 8, 38, {push: 1.06}),
    K(t('letters', 'printed') - 0.1, 'prop:letters', 'CU', 4, 38, 34, {move: 'dolly', lead: 0.2, dur: 0.75, push: 1.04})]},
  {name: 'hotel', why: 'he strolls to the Hotel de Crillon; pull back and tilt up to the sign on "fanciest hotel"', keys: [
    K(R.hotel, 'preacher', 'FS', 18, 3, 42, {push: 1.03, track: 2}),
    K(t('hotel', 'fanciest') - 0.2, ['preacher', 'prop:hotelSign'], 'FS', 16, -10, 44, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'suite', why: 'cut inside: the whole table, then the tower model, the 7,300 tons board, Lustig, then a long push onto Poisson', keys: [
    K(R.dealers, ['rancher', 'goldman'], 'FS', 6, 8, 44, {push: 1.04}),
    K(t('scrap', 'tower') - 0.1, ['prop:model', 'preacher'], 'MS', 22, 6, 38, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
    K(t('tons', 'Seven') - 0.1, 'prop:board', 'MCU', 14, 2, 36, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.05}),
    K(t('tons', 'keep') - 0.1, 'preacher', 'MCU', 24, 3, 36, {move: 'arc', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('poisson', 'One') - 0.1, ['magee', 'man', 'goldman'], 'MS', 2, 6, 40, {move: 'pullpush', lead: 0.2, dur: 0.9, push: 1.03}),
    K(t('poisson', 'wanted') - 0.1, 'magee', 'MCU', 0, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.05}),
    K(t('sus', 'suspicious') - 0.15, 'magee', 'CU', -6, 2, 34, {move: 'dolly', lead: 0.1, dur: 0.5, push: 1.06})]},
  {name: 'window', why: 'cut: a private word by the window (the tower outside); the bribe envelope; his realisation; the cash piles up; the wink', keys: [
    K(R.genius, ['preacher', 'magee'], 'MS', 2, 5, 40, {push: 1.05}),
    K(t('genius', 'genius') - 0.1, 'preacher', 'MCU', -14, 3, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04}),
    K(t('genius', 'bribe') - 0.15, 'prop:sideTable', 'CU', 6, 34, 34, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.04}),
    K(t('yousee', 'Poisson') - 0.1, 'magee', 'MCU', -16, 3, 36, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.04}),
    K(t('yousee', 'greedy') - 0.1, ['preacher', 'magee'], 'MS', 0, 5, 40, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04}),
    K(t('paid', 'paid') - 0.1, 'prop:sideTable', 'MCU', 8, 30, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05}),
    K(t('paid', 'bribe') - 0.15, 'preacher', 'MCU', -12, 2, 36, {move: 'arc', lead: 0.15, dur: 0.6, push: 1.04})]},
  {name: 'left', why: 'cut (days later): out of the hotel with the suitcase, the camera walks with him, push in on the wave', keys: [
    K(R.left, 'preacher', 'FS', 30, 5, 40, {push: 1.03}),
    K(t('left', 'suitcase') - 0.1, 'preacher', 'MS', 24, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.05})]},
  {name: 'police', why: 'cut: Poisson alone outside the cafe; arc to include the passing gendarme; push in on his fake smile', keys: [
    K(R.police, 'magee', 'MS', 12, 4, 38, {push: 1.05}),
    K(t('police', 'embarrassed') - 0.1, ['magee', 'cop'], 'MS', 30, 4, 40, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03}),
    K(t('police', 'police') - 0.1, 'magee', 'MCU', 18, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05})]},
  {name: 'back', why: 'cut (months later): the same spot as the hook, a new buyer, FOR SALE pops up, push in on the wink', keys: [
    K(R.back, ['preacher', 'rancher'], 'FS', 92, -5, 42, {push: 1.04}),
    K(t('back', 'sold') - 0.1, ['preacher', 'prop:sale'], 'MS', 92, -6, 40, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.03}),
    K(t('back', 'again') - 0.2, 'preacher', 'MCU', 90, -4, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
