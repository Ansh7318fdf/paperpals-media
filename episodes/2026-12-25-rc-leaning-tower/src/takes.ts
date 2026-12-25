// CAMERA - "Why hasn't the Leaning Tower of Pisa fallen?": from the front (az 0 = camera on +z), the tower / exhibit wall behind.
// Every shot moves, neighbours differ (push / arc / pan up / pullpush / dolly, alternating sides). Kicks only on the 4 quakes.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {TOWER, CX, SOIL_TOP, SOIL_Z, SOIL_D, SOIL_W} from './pisa_data';
import {QUAKE_T} from './stage';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const HALF = (o: Record<string, [[number, number, number], [number, number, number]]>): Props => Object.fromEntries(Object.entries(o).map(([k, [c, d]]) => [k, [c, [d[0] / 2, d[1] / 2, d[2] / 2]]])) as Props;
const FR = SOIL_Z + SOIL_D / 2;
/** full sizes here (HALF converts to the half-extents the camera wants) */
export const PROPS: Props = HALF({
  towerAll: [[TOWER[0] + 0.6, 6.5, TOWER[2]], [2, 2, 2]],
  towerTop: [[TOWER[0] + 1.2, 14, TOWER[2]], [5, 8, 5]],
  towerFoot: [[TOWER[0] + 0.3, 2.5, TOWER[2] + 3], [8, 5, 5]],
  c800: [[2.3, 3.3, 0.6], [3.6, 1.0, 0.1]],
  still: [[-1.2, 5.0, -4], [4.2, 1.0, 0.1]],
  closed: [[0.4, 3.4, -1.5], [3.0, 1.0, 0.1]],
  barriers: [[0, 1.0, TOWER[2] + 7.2], [15, 2, 0.6]],
  twistc: [[0.2, 4.2, -1], [3.8, 1.0, 0.1]],
  endc: [[0.35, 3.55, 0.8], [4.0, 1.0, 0.1]],
  exhibit: [[CX, 1.7, SOIL_Z], [SOIL_W + 0.4, 3.4, SOIL_D]],
  model: [[CX + 0.25, SOIL_TOP + 1.85, SOIL_Z], [1.9, 3.8, 1.2]],
  soilface: [[CX, 0.6, FR], [SOIL_W, 1.2, 0.2]],
  dig: [[CX - 1.8, 1.0, FR], [1.8, 2.0, 0.4]],
  cards: [[CX + 1.15, 2.7, SOIL_Z + 0.65], [2.0, 0.6, 0.1]],
});
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'WS low: the tourist "holds up" the leaning tower, his friend films; push in, arc on 800+ YEARS', keys: [
    K(R.hook, ['youngman', 'youngwoman'], 'FS', 16, 1, 50, {push: 1.08}),
    K(t('hook', '800') - 0.2, ['youngman', 'youngwoman', 'prop:c800'], 'FS', 4, 2, 50, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'why', why: 'FS: kid + gran at the tower foot look up; pan up the tower on "fallen", STILL STANDING?', keys: [
    K(R.why, ['kid', 'grandma', 'prop:towerFoot'], 'FS', -12, 4, 44, {push: 1.04}),
    K(t('why', 'fallen') - 0.25, ['kid', 'grandma', 'prop:towerFoot', 'prop:still'], 'FS', -2, 7, 44, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'soil', why: 'FS: the cutaway exhibit, the builder, the model grows storey by storey; dolly in as it tips into the mud', keys: [
    K(R.soil, ['man', 'prop:model'], 'FS', 14, 6, 40, {push: 1.05}),
    K(t('soil', 'tipping') - 0.25, ['prop:model', 'prop:soilface'], 'MS', 5, 5, 40, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'shut', why: 'WS: the engineer in front of the tower, barriers drop in; pull-push to CLOSED!', keys: [
    K(R.shut, ['goldman', 'youngman'], 'FS', -14, 4, 50, {push: 1.05}),
    K(t('shut', 'shut') - 0.2, ['goldman', 'prop:closed'], 'FS', -4, 5, 50, {move: 'arc', lead: 0.15, dur: 0.8, push: 1.04})]},
  {name: 'fix', why: 'FS: the engineer points at the high side, pipes slide in, soil crumbs out; arc right as the model straightens, 40 CM BACK', keys: [
    K(R.fix, ['goldman', 'prop:dig', 'prop:model'], 'FS', -14, 6, 40, {push: 1.05}),
    K(t('fix', 'straightened') - 0.3, ['prop:model', 'prop:cards', 'magee'], 'FS', 8, 5, 40, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.03})]},
  {name: 'twist', why: 'WS: the crowd on the piazza, THE TWIST; 4 quakes shake the lawn, the tower barely sways; pull-push on 4 BIG QUAKES', keys: [
    K(R.twist, ['youngman', 'kid', 'prop:twistc'], 'FS', 12, 4, 50, {push: 1.05}),
    K(t('twist', 'earthquakes') - 0.2, ['grandma', 'kid', 'prop:twistc'], 'FS', 2, 6, 50, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'rock', why: 'FS: the soil slice shakes, the model top stays steady; dolly in, SOFT SOIL, STAYS STEADY', keys: [
    K(R.rock, ['prop:model', 'prop:soilface', 'magee'], 'FS', 16, 6, 40, {push: 1.05}),
    K(t('rock', 'rocking') - 0.25, ['prop:model', 'prop:soilface'], 'MS', 6, 5, 40, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'end', why: 'WS golden: tourists do the pose; arc as TILTED IT turns into SAVED IT', keys: [
    K(R.end, ['youngman', 'kid', 'grandma'], 'FS', -10, 4, 50, {push: 1.04}),
    K(t('end', 'keeps') - 0.3, ['youngman', 'grandma', 'prop:endc'], 'FS', 3, 6, 50, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.03})]},
];
export const KICKS: Kick[] = QUAKE_T().map((q) => ({t: q, a: 0.2, z: 0.01}));
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
