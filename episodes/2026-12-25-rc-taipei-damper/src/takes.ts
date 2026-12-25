// CAMERA - "The giant steel ball inside Taipei 101": from the front (az 0 = camera on +z). Every shot moves, neighbours differ
// (push / arc / crane up / dolly / pullpush, alternating sides). No kicks (nothing crashes).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {TOWER, XRAY_Y, CX, BALL_C, PIVOT} from './taipei_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const HALF = (o: Record<string, [[number, number, number], [number, number, number]]>): Props => Object.fromEntries(Object.entries(o).map(([k, [c, d]]) => [k, [c, [d[0] / 2, d[1] / 2, d[2] / 2]]])) as Props;
/** full sizes here (HALF converts to the half-extents the camera wants) */
export const PROPS: Props = HALF({
  towerTop: [[TOWER[0], XRAY_Y - 0.8, TOWER[2] + 3], [7.5, 10, 2]],
  towerUp: [[TOWER[0], XRAY_Y - 2, TOWER[2]], [6, 12, 6]],
  xray: [[TOWER[0], XRAY_Y, TOWER[2] + 2.6], [4, 4, 0.5]],
  giantc: [[TOWER[0], XRAY_Y - 3.9, TOWER[2] + 4.5], [6.6, 1.75, 0.1]],
  swingAll: [[TOWER[0], XRAY_Y, TOWER[2] + 4], [12, 9.5, 2]],
  ball: [[BALL_C[0], BALL_C[1], BALL_C[2]], [3.4, 3.4, 3.4]],
  damper: [[CX, (PIVOT[1] + 0.2) / 2 + 0.5, PIVOT[2]], [6, PIVOT[1] - 0.6, 5]],
  deckcard: [[CX + 3.3, 6.8, -1.2], [3.2, 0.95, 0.1]],
  gauge: [[CX - 5.0, 1.9, 0.6], [1.2, 3.8, 0.6]],
  lessc: [[CX - 2.7, 4.6, 0.6], [2.6, 0.75, 0.1]],
  ruler: [[CX, 0.3, PIVOT[2] + 3.0], [4.4, 0.6, 0.4]],
  recordc: [[CX - 1.6, 7.5, -1.2], [2.6, 0.8, 0.1]],
  meterc: [[CX + 1.7, 6.4, -1.0], [2.6, 0.8, 0.1]],
  wouldc: [[CX + 0.1, 6.9, -0.6], [3.4, 0.95, 0.1]],
  plazac: [[1.0, 3.5, 0.6], [3.6, 0.95, 0.1]],
});
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'FS low: kid, gran and a tourist look up at the tower; crane up to the top as the x-ray window shows the ball: GIANT BALL?', keys: [
    K(R.hook, ['kid', 'grandma', 'youngwoman'], 'FS', 10, -4, 50, {push: 1.06}),
    K(t('hook', 'giant') - 0.25, ['prop:towerTop', 'prop:giantc'], 'FS', 4, 4, 40, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'save', why: 'FS: the deck, the gold ball hangs over the visitors; arc left on SAVES IT', keys: [
    K(R.save, ['prop:damper', 'kid', 'youngman'], 'FS', 14, 3, 46, {push: 1.04}),
    K(t('save', 'save') - 0.2, ['prop:ball', 'prop:deckcard', 'kid'], 'FS', 4, 4, 46, {move: 'arc', lead: 0.15, dur: 0.7, push: 1.04})]},
  {name: 'city', why: 'FS: tourists on the plaza, 508 METERS; the typhoon rolls in, pull back as the palms bend: TYPHOONS', keys: [
    K(R.city, ['youngman', 'youngwoman', 'kid', 'prop:plazac'], 'FS', -12, -3, 50, {push: 1.05}),
    K(t('city', 'typhoon') - 0.25, ['youngman', 'youngwoman', 'kid', 'prop:plazac'], 'FS', -2, 7, 50, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'ball', why: 'FS: the engineer by the damper; the ball drops in on its cables, dolly in on 660 TONNES', keys: [
    K(R.ball, ['goldman', 'prop:damper'], 'FS', -14, 4, 46, {push: 1.05}),
    K(t('ball', '660-tonne') - 0.25, ['goldman', 'prop:ball', 'prop:deckcard'], 'FS', -4, 4, 46, {move: 'dolly', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'swing', why: 'WS: the tower top with the x-ray window; WIND arrow pushes, BALL arrow swings back; arc right', keys: [
    K(R.swing, ['prop:swingAll'], 'FS', -8, 3, 42, {push: 1.05}),
    K(t('swing', 'swings') - 0.25, ['prop:swingAll'], 'FS', 6, 2, 42, {move: 'arc', lead: 0.2, dur: 1.0, push: 1.04})]},
  {name: 'less', why: 'FS: the engineer with the sway gauge, the bar eases down; push in on 40% LESS', keys: [
    K(R.less, ['goldman', 'prop:gauge', 'prop:ball'], 'FS', 12, 4, 46, {push: 1.05}),
    K(t('less', '40') - 0.25, ['goldman', 'prop:gauge', 'prop:lessc'], 'FS', 4, 4, 46, {move: 'dolly', lead: 0.15, dur: 0.6, push: 1.05})]},
  {name: 'record', why: 'FS: storm outside, the ball swings along the floor ruler, visitors recoil; pull-push on 1 METER!', keys: [
    K(R.record, ['kid', 'grandma', 'youngman', 'prop:ball'], 'FS', -10, 5, 46, {push: 1.04}),
    K(t('record', 'swung') - 0.25, ['prop:ball', 'prop:recordc', 'prop:meterc'], 'FS', 2, 6, 46, {move: 'pullpush', lead: 0.2, dur: 0.8, push: 1.04})]},
  {name: 'end', why: 'FS: visitors at the rail wave at us, the ball behind them; arc + push on WOULD YOU?', keys: [
    K(R.end, ['kid', 'grandma', 'youngman', 'youngwoman', 'prop:wouldc'], 'FS', 10, 3, 46, {push: 1.07})]},
];
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
