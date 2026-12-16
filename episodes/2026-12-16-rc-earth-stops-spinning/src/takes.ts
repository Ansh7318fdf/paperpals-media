// CAMERA - "If Earth stopped spinning": one continuous take per location / idea; inside a take the camera travels on the word.
// Street shots look from the near sidewalk (az 110-130); space shots face the Earth (az ~0).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {EARTH, EARTH_R, SUN, POLE} from './spin_data';
/** take starts on the exact frame the staging switches scene (SHOT_START), so camera and stage cut together */
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
export const PROPS: Props = {
  crowdFront: [[1.6, 1.2, 10.8], [3.6, 1.3, 1.6]],
  banner: [[-6.5, 6.4, 13.2], [0.1, 1.1, 3.6]],
  earth: [EARTH, EARTH_R],
  earthCard: [[EARTH[0], EARTH[1] + 0.9, EARTH[2] + 0.6], [EARTH_R + 0.6, EARTH_R + 1.6, 0.6]],
  stream: [[EARTH[0] + 1.0, EARTH[1], EARTH[2] + 0.6], [EARTH_R + 0.8, EARTH_R, 1.0]],
  sun: [SUN, 3.2],
  pole: [[POLE[0], POLE[1] + 0.9, POLE[2]], [1.7, 1.5, 0.8]],
  poleCard: [[POLE[0], POLE[1] + 1.2, POLE[2] + 0.2], [1.9, 1.9, 0.8]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'space: the Earth spinning fast; it halts dead on "stopped" (jolt) and the STOP! stamp slams on; slow push in', keys: [
    K(R.hook, 'prop:earth', 'WS', 14, 5, 42, {push: 1.04}),
    K(t('hook', 'stopped') - 0.05, 'prop:earth', 'MS', 6, 3, 40, {move: 'dolly', lead: 0.1, dur: 0.5, push: 1.05})]},
  {name: 'fly', why: 'cut to the street: the crowd standing; on "flying" everyone is flung off their feet and flies east out of frame', keys: [
    K(R.fly, 'prop:crowdFront', 'FS', 116, 3, 42, {push: 1.04})]},
  {name: 'speed', why: 'cut to space: the Earth spinning; the equator band lights up, the 1,600+ KM/H card, a tiny person rides along the equator', keys: [
    K(R.speed, 'prop:earth', 'MS', -6, 4, 40, {push: 1.04}),
    K(t('speed', 'over') - 0.1, 'prop:earthCard', 'FS', 0, 3, 42, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'keep', why: 'same Earth, it stops dead; on "keep" the rider flies off east; pull back as air, oceans and rocks stream off the equator', keys: [
    K(R.keep, 'prop:earth', 'MS', 4, 3, 40, {push: 1.03}),
    K(t('keep', 'keep') - 0.1, 'prop:stream', 'MS', 6, 3, 42, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.02})]},
  {name: 'pole', why: 'crane up over the Earth to the North Pole: a tiny person just turns in place; ALMOST 0 KM/H card', keys: [
    K(R.pole, 'prop:pole', 'MS', 0, 30, 40, {push: 1.05}),
    K(t('pole', 'barely') - 0.1, 'prop:poleCard', 'MS', 0, 26, 42, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'strange', why: 'cut back to the street: everyone standing normally; the YOU\'RE SPINNING RIGHT NOW banner drops; the kid looks around, then shrugs at us', keys: [
    K(R.strange, 'kid', 'MS', 128, 10, 38, {push: 1.05}),
    K(t('strange', 'spinning') - 0.1, ['kid', 'prop:banner'], 'FS', 117, 4, 44, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.03}),
    K(t('strange', 'feel') - 0.1, 'kid', 'MS', 126, 6, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.05})]},
  {name: 'feel', why: 'cut to space: the spinning Earth with people all around it; SAME SPEED = YOU FEEL NOTHING; the calm sleepy face', keys: [
    K(R.feel, 'prop:earthCard', 'FS', 0, 3, 42, {push: 1.04})]},
];
export const KICKS: Kick[] = [{t: T('hook', 'stopped') + 1 / 30, a: 0.6, z: 0.012}, {t: R.keep + 0.03, a: 0.45, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
