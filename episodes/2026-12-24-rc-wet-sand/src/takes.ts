// CAMERA - "How did Egyptians move giant statues? Wet sand.": from the front (az 0 = camera on +z), the tomb cliff / desert / lab behind.
// Every shot moves, neighbours differ (push / arc / pullpush / dolly, alternating sides).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {PAINT, WALL_Z, EXPLORER, EXPERT, X0, SLED_Z, TABLE, METER} from './sand_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const HALF = (o: Record<string, [[number, number, number], [number, number, number]]>): Props => Object.fromEntries(Object.entries(o).map(([k, [c, d]]) => [k, [c, [d[0] / 2, d[1] / 2, d[2] / 2]]])) as Props;
/** full sizes here (HALF converts to the half-extents the camera wants) */
export const PROPS: Props = HALF({
  painting: [[-7.55, 1.5, WALL_Z + 0.05], [1.45, 1.1, 0.05]],
  pourpaint: [[-7.95, 1.2, WALL_Z + 0.05], [0.6, 0.6, 0.05]],
  c4000: [[PAINT[0] + 0.55, 2.62, WALL_Z + 0.3], [1.02, 0.22, 0.05]],
  trick: [[EXPLORER[0] - 0.1, 1.78, EXPLORER[2] + 0.12], [0.78, 0.2, 0.05]],
  ritual: [[EXPERT[0] + 0.2, 1.8, EXPERT[2] + 0.12], [0.86, 0.21, 0.05]],
  jarzone: [[X0 - 1.15, 0.85, SLED_Z], [0.9, 1.7, 0.4]],
  watercard: [[X0 - 1.15, 2.0, SLED_Z + 0.4], [0.58, 0.2, 0.05]],
  statue: [[X0 + 0.2, 1.2, SLED_Z], [1.3, 2.4, 0.7]],
  dryzone: [[X0 - 2.5, 0.9, 6.25], [2.6, 1.8, 0.9]],
  pilezone: [[X0 - 1.6, 0.7, 6.3], [1.3, 1.4, 0.8]],
  stuck: [[X0 - 1.45, 0.72, SLED_Z + 0.7], [0.46, 0.17, 0.05]],
  wetzone: [[X0 - 1.5, 0.8, 6.3], [1.6, 1.6, 0.8]],
  wetcard: [[X0 - 1.8, 1.78, SLED_Z + 0.75], [0.66, 0.2, 0.05]],
  wetzone2: [[X0 - 2.1, 0.85, 6.3], [2.4, 1.7, 0.8]],
  tray: [[TABLE[0] - 0.1, 0.95, TABLE[2]], [1.1, 0.3, 0.5]],
  t2014: [[TABLE[0] - 0.1, 1.6, TABLE[2] + 0.3], [0.66, 0.2, 0.05]],
  dial: [[METER[0], 1.4, METER[2]], [0.92, 0.92, 0.05]],
  hforce: [[METER[0] - 0.15, 2.08, METER[2] + 0.2], [1.2, 0.29, 0.05]],
  end0: [[X0 - 3.1, 1.2, 6.2], [3.0, 2.2, 1.0]],
  end1: [[X0 - 2.9, 1.3, 6.2], [3.0, 2.6, 1.0]],
  same: [[X0 - 2.0, 2.68, SLED_Z + 0.5], [1.1, 0.29, 0.05]],
  hcrew: [[X0 - 3.55, 1.85, SLED_Z + 0.8], [1.2, 0.29, 0.05]],
});
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: the explorer at the tomb wall, the painting (statue on a sled, man pouring water), 4,000 YEARS OLD; push, arc on SECRET TRICK?', keys: [
    K(R.hook, ['goldman', 'prop:painting', 'prop:c4000'], 'MS', 12, 4, 36, {push: 1.05}),
    K(t('hook', 'trick') - 0.2, ['goldman', 'prop:trick', 'prop:painting'], 'MS', 2, 4, 36, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'pour', why: 'MS: the desert, the man on the sled front tilts the jar, water pours, WATER!; push from the left, dolly on the card', keys: [
    K(R.pour, ['chacha', 'prop:jarzone', 'prop:statue'], 'MS', -14, 6, 36, {push: 1.05}),
    K(t('pour', 'water') - 0.2, ['chacha', 'prop:jarzone', 'prop:watercard'], 'MS', -5, 5, 36, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'ritual', why: 'MS: the old Egyptologist at the painting shrugs, JUST A RITUAL?; pull-push from the left side', keys: [
    K(R.ritual, ['magee', 'prop:painting'], 'MS', -12, 4, 36, {push: 1.04}),
    K(t('ritual', 'ritual') - 0.2, ['magee', 'prop:ritual'], 'MS', -4, 4, 35, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'test', why: 'MS: the lab, the physicist with the sand tray, the mini sled slides, 2014 TEST; arc to the dial', keys: [
    K(R.test, ['youngwoman', 'prop:tray', 'prop:t2014'], 'MS', 14, 6, 36, {push: 1.05}),
    K(t('test', 'tested') - 0.3, ['youngwoman', 'prop:tray', 'prop:dial'], 'MS', 4, 6, 37, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'dry', why: 'FS: the haulers strain, the sled barely moves, DRY SAND; dolly in to the pile of sand, STUCK!', keys: [
    K(R.dry, ['prop:dryzone', 'prop:statue'], 'FS', -16, 7, 37, {push: 1.04}),
    K(t('dry', 'pile') - 0.3, ['prop:pilezone', 'prop:stuck', 'gramin1'], 'MS', -6, 8, 36, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'wet', why: 'MS: water pours, the sand darkens, the pile flattens, WET SAND; arc out as the sled glides, FIRM!', keys: [
    K(R.wet, ['chacha', 'prop:wetzone', 'prop:wetcard'], 'MS', 12, 6, 36, {push: 1.05}),
    K(t('wet', 'firm') - 0.2, ['prop:wetzone2', 'chacha'], 'MS', 3, 7, 37, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.03})]},
  {name: 'half', why: 'MS: the physicist and the pull-force dial, the needle drops to half, HALF THE FORCE; pull-push', keys: [
    K(R.half, ['youngwoman', 'prop:dial'], 'MS', -12, 4, 36, {push: 1.05}),
    K(t('half', 'half') - 0.2, ['prop:dial', 'prop:hforce'], 'MS', -4, 4, 36, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'end', why: 'FS: only 4 haulers pull the same statue easily, HALF THE CREW, SAME STATUE; tracking arc', keys: [
    K(R.end, ['prop:end0', 'prop:hcrew'], 'FS', 14, 8, 38, {push: 1.03}),
    K(t('end', 'Same') - 0.3, ['prop:end1', 'prop:same', 'prop:hcrew'], 'FS', 4, 7, 38, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.03})]},
];
export const KICKS: Kick[] = [{t: t('dry', 'pile') - 2 / 30, a: 0.25, z: 0.01}, {t: t('half', 'half') - 1 / 30, a: 0.25, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
