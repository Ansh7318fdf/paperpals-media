// CAMERA - "The Great Molasses Flood": az 0 = camera on +z, az 90 = camera on +x looking west down the street (toward the tank).
// Every shot moves, neighbours differ (push / arc / dolly / pullpush, alternating sides). Kick on the burst only.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {TANK, TANK_R, TANK_H, BENCH, THERMO, STUCK} from './molasses_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const HALF = (o: Record<string, [[number, number, number], [number, number, number]]>): Props => Object.fromEntries(Object.entries(o).map(([k, [c, d]]) => [k, [c, [d[0] / 2, d[1] / 2, d[2] / 2]]])) as Props;
export const PROPS: Props = HALF({
  tank: [[TANK[0] + TANK_R + 0.4, TANK_H / 2 + 1, TANK[2]], [0.4, TANK_H + 2, 2 * TANK_R]],
  tankface: [[TANK[0] + TANK_R, 5, TANK[2]], [1, 9, 7]],
  bostonc: [[-45.6, 3.5, 12.9], [0.2, 0.95, 3.4]],
  deadlyc: [[-6.5, 7.6, 12.6], [0.2, 1.25, 4.8]],
  wavehook: [[-24, 5, 13], [6, 9, 14]],
  waveA: [[-14, 5, 12.6], [4, 8, 6]],
  waveB: [[-1.5, 5, 12.6], [5, 8, 6]],
  feetc: [[-7.5, 9.6, 12.6], [0.3, 1.2, 4.6]],
  mphc: [[2.5, 6.8, 12.8], [0.3, 1.15, 3.4]],
  leakc: [[-49.2, 6.4, 11.8], [0.3, 1.0, 3.6]],
  paintcc: [[-49.2, 6.4, 14.4], [0.3, 1.0, 3.8]],
  coldcc: [[0.9, 2.95, 10.6], [2.1, 0.58, 0.1]],
  bench: [[BENCH[0], 1.0, BENCH[2]], [3.0, 2.0, 1]],
  tray: [[BENCH[0] - 0.2, 1.1, BENCH[2]], [2.2, 0.4, 0.6]],
  killerc: [[99.9, 2.35, 1.7], [2.6, 0.72, 0.1]],
  thermo: [[THERMO[0], 2.6, THERMO[2]], [1, 4.2, 0.4]],
  gluec: [[2.4, 3.1, 12.9], [2.8, 0.75, 0.3]],
  summerc: [[3.0, 3.2, 12.4], [3.0, 0.8, 0.1]],
  stuck: [[STUCK[0], 0.8, STUCK[2]], [2.5, 1.6, 1.5]],
});
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'low FS from +x down the street: three people, the brown wave towers behind them; pull-push as they recoil: DEADLY SYRUP', keys: [
    K(R.hook, ['youngman', 'youngwoman', 'kid'], 'FS', 78, -2, 50, {push: 1.06}),
    K(t('hook', 'killed') - 0.25, ['youngman', 'youngwoman', 'kid', 'prop:deadlyc'], 'FS', 74, 3, 50, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'burst', why: 'WS down the street at the tank, the dock worker and cop in front; arc in as it shakes and bursts: BOSTON 1919', keys: [
    K(R.burst, ['man', 'cop', 'prop:bostonc'], 'FS', 104, -6, 50, {push: 1.1}),
    K(t('burst', 'burst') - 0.3, ['prop:tank'], 'FS', 82, 4, 46, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'wave', why: 'FS 3/4 from the east sidewalk: people run, the wave chases them; dolly with them: 25 FEET TALL, 35 MPH', keys: [
    K(R.wave, ['youngman', 'grandma', 'shopper2', 'prop:feetc'], 'FS', 112, 14, 54, {push: 1.03}),
    K(t('wave', '35') - 0.3, ['youngman', 'shopper2', 'grandma', 'prop:mphc'], 'FS', 98, 6, 54, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'leak', why: 'FS at the grey tank: the painter on the ladder paints over the leaks, a kid points; crane up on JUST PAINT IT', keys: [
    K(R.leak, ['rancher', 'kid', 'prop:leakc'], 'FS', 100, 6, 46, {push: 1.05}),
    K(t('leak', 'painted') - 0.25, ['rancher', 'grandma', 'prop:paintcc'], 'FS', 78, 10, 46, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'study', why: 'FS front: two scientists at the bench with the model tray; dolly in on HIDDEN KILLER?', keys: [
    K(R.study, ['woman', 'goldman', 'prop:bench'], 'FS', -8, 6, 46, {push: 1.05}),
    K(t('study', 'found') - 0.2, ['goldman', 'prop:tray', 'prop:killerc'], 'FS', 6, 8, 46, {move: 'dolly', lead: 0.15, dur: 0.7, push: 1.04})]},
  {name: 'cold', why: 'FS: snowy street, the thermometer drops, the man is stuck, the cop pulls; pull-push on THICK AS GLUE', keys: [
    K(R.cold, ['man', 'cop', 'prop:coldcc'], 'FS', -16, 5, 58, {push: 1.05}),
    K(t('cold', 'thick') - 0.25, ['man', 'cop', 'prop:gluec'], 'FS', -8, 7, 50, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'summer', why: 'FS: sunny street, thin syrup, the man steps out; arc + push on ALMOST NO ONE', keys: [
    K(R.summer, ['man', 'cop', 'prop:summerc'], 'FS', 10, 4, 46, {push: 1.07})]},
];
export const KICKS: Kick[] = [{t: t('burst', 'burst') + 0.05, a: 0.5, z: 0.04}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
