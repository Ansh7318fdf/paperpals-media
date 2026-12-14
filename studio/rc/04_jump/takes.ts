// CAMERA - "Everybody jumps": one continuous take per location / idea; inside a take the camera travels on the word.
// Street shots look from the near sidewalk (az 140-160: camera -z, a little +x) or down the street (az ~95). Space shots face the Earth (az ~0).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {EARTH, EARTH_R, SUN, SEESAW, ATOM, LAMP, JUMP_H} from './jump_data';
/** take starts on the exact frame the staging switches scene (SHOT_START), so camera and stage cut together */
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
export const PROPS: Props = {
  crowd: [[3.2, 1.0 + JUMP_H * 0.5, 12.6], [6.5, 1.3, 3.0]],
  crowdFront: [[0.6, 1.2, 10.4], [3.2, 1.2, 1.4]],
  banner: [[-6.5, 6.4, 13.2], [0.1, 1.1, 3.6]],
  earth: [EARTH, EARTH_R],
  earthRing: [EARTH, EARTH_R + 1.1],
  sun: [SUN, 3.2],
  nope: [[EARTH[0], EARTH[1] + 0.2, EARTH[2] + EARTH_R + 1.2], [1.8, 0.9, 0.1]],
  seesaw: [[SEESAW[0], SEESAW[1] + 0.3, SEESAW[2]], [3.3, 1.6, 0.6]],
  tons: [[SEESAW[0], SEESAW[1] + 2.5, SEESAW[2] + 0.4], [2.0, 1.0, 0.1]],
  atom: [ATOM, 1.4],
  atomCard: [[ATOM[0], ATOM[1] + 2.05, ATOM[2] + 0.3], [1.3, 0.65, 0.1]],
  zero: [[EARTH[0], EARTH[1] + EARTH_R + 1.95, EARTH[2] + 1.0], [1.3, 0.65, 0.1]],
  face: [[EARTH[0], EARTH[1] + 0.3, EARTH[2] + EARTH_R], [1.6, 1.4, 0.3]],
  lamp: [[LAMP[0], LAMP[1] - 0.8, LAMP[2]], 0.4],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS on the kid at the front of the crowd, everyone bouncing; on "jumped" pull back as the whole crowd leaves the ground', keys: [
    K(R.hook, 'kid', 'MS', 128, 12, 38, {push: 1.06}),
    K(t('hook', 'jumped') - 0.05, ['kid', 'prop:crowdFront'], 'FS', 116, 1, 42, {move: 'pullpush', lead: 0.1, dur: 0.7, push: 1.03})]},
  {name: 'air', why: 'cut: low wide shot down the street, a whole street of people hanging in the air; the 8 BILLION banner drops in', keys: [
    K(R.air, 'prop:crowd', 'WS', 98, 2, 46, {push: 1.04}),
    K(t('air', 'billion') - 0.1, ['prop:banner', 'prop:crowd'], 'WS', 94, 4, 46, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'orbit', why: 'cut to space: the Earth on its orbit with the Sun behind; push in as it wobbles on "knock"; the NOPE stamp', keys: [
    K(R.orbit, ['prop:earth', 'prop:sun'], 'WS', 22, 6, 42, {push: 1.05}),
    K(t('orbit', 'knock') - 0.1, 'prop:earth', 'MS', 10, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.04}),
    K(t('close', 'Not') - 0.05, ['prop:earth', 'prop:nope'], 'MS', 2, 2, 40, {move: 'pullpush', lead: 0.1, dur: 0.5, push: 1.05})]},
  {name: 'heavy', why: 'cut: the cosmic seesaw, Earth slams its end down; pull back to the 10 TRILLION card', keys: [
    K(R.heavy, 'prop:seesaw', 'FS', 14, 5, 40, {push: 1.04}),
    K(t('heavy', 'ten') - 0.1, ['prop:seesaw', 'prop:tons'], 'FS', 6, 4, 44, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'atom', why: 'cut: a cartoon atom spinning; push in, then the LESS THAN THIS card', keys: [
    K(R.atom, 'prop:atom', 'MS', -12, 4, 38, {push: 1.08}),
    K(t('atom', 'less') - 0.1, ['prop:atom', 'prop:atomCard'], 'MS', -2, 2, 40, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.04})]},
  {name: 'land', why: 'cut back to the street: the crowd still hanging, then everyone lands at once (kick + dust); push in on the kid', keys: [
    K(R.land, 'prop:crowdFront', 'FS', 106, 8, 42, {push: 1.04}),
    K(t('land', 'moves') - 0.1, 'kid', 'MS', 128, 2, 38, {move: 'dolly', lead: 0.2, dur: 0.7, push: 1.05})]},
  {name: 'cancel', why: 'cut to space: the Earth, then tiny jumpers pop up all around it, push arrows from every side, TOTAL PUSH = ZERO; push in on the sleepy face', keys: [
    K(R.cancel, 'prop:earth', 'MS', 4, 3, 40, {push: 1.04}),
    K(t('cancel', 'spread') - 0.1, 'prop:earthRing', 'FS', 0, 2, 42, {move: 'pullpush', lead: 0.2, dur: 0.7, push: 1.02}),
    K(t('cancel', 'mostly') - 0.1, ['prop:earthRing', 'prop:zero'], 'FS', 0, 0, 44, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.02}),
    K(t('notice', 'planet') - 0.1, 'prop:face', 'MS', 0, 3, 38, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.05})]},
  {name: 'neighbors', why: 'cut downstairs: the lamp swinging, plaster falling, grandma glares up and points at the ceiling, then at us', keys: [
    K(R.neighbors, ['grandma', 'prop:lamp'], 'MS', 4, 6, 40, {push: 1.05}),
    K(t('neighbors', 'neighbors') - 0.1, 'grandma', 'MCU', 10, 3, 36, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05})]},
];
const LAND = T('land', 'land') + 5 / 30;   // feet touch DROP + 9 frames = 5 frames after "land"
export const KICKS: Kick[] = [{t: LAND, a: 0.6, z: 0.012}, {t: R.neighbors + 0.03, a: 0.45, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
