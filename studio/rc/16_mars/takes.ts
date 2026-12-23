// CAMERA - "Mars without a spacesuit": Mars beats from the front (az 0 = camera on +z looking -z, the hab behind-left, the
// butterscotch sky behind), lab beats face the chamber's porthole with the technician at the console on the right.
// Every shot moves, neighbours differ (push / pullpush / arc / dolly, alternating sides).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {DOOR, HERO, PANEL, PORT, CH, GAUGE, LEVER, ALARM, SUBJ, TECH} from './mars_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const [hx, , hz] = HERO;
export const PROPS: Props = {
  door: [[DOOR[0], 0.8, DOOR[2]], [0.4, 0.75, 0.1]],
  nosuit: [[hx + 0.05, 1.72, hz + 0.12], [0.36, 0.13, 0.05]],
  clap: [[hx - 0.55, 1.54, hz + 0.12], [0.32, 0.24, 0.05]],
  boom: [[hx + 0.45, 1.69, hz + 0.1], [0.42, 0.34, 0.05]],
  nope: [[hx - 0.32, 1.67, hz + 0.14], [0.26, 0.11, 0.05]],
  panel: [[PANEL.c[0], PANEL.y0 + PANEL.h / 2, PANEL.c[1]], [0.45, 0.55, 0.05]],
  thin: [[PANEL.c[0], PANEL.y0 + PANEL.h + 0.12, PANEL.c[1] + 0.1], [0.48, 0.12, 0.05]],
  face: [[hx - 0.12, 1.2, hz + 0.1], [0.52, 0.44, 0.08]],
  timer: [[hx + 0.48, 1.37, hz + 0.1], [0.19, 0.21, 0.05]],
  chamber: [[(CH.x0 + CH.x1) / 2, 1.2, CH.z1], [1.15, 1.25, 0.2]],
  ts: [[CH.x1 + 0.15, CH.h + 0.5, CH.z1 + 0.6], [0.66, 0.23, 0.05]],
  port: [[PORT.c[0], PORT.c[1], CH.z1], [0.62, 0.62, 0.1]],
  year: [[SUBJ[0] + 0.62, 1.86, CH.z1 + 0.18], [0.27, 0.12, 0.05]],
  alarm: [[ALARM[0], ALARM[1], ALARM[2]], [0.15, 0.15, 0.15]],
  leak: [[SUBJ[0] - 0.05, 2.0, CH.z1 + 0.2], [0.4, 0.12, 0.05]],
  portface: [[PORT.c[0], 1.2, CH.z1], [0.42, 0.5, 0.1]],
  gauge: [[GAUGE[0], GAUGE[1], GAUGE[2]], [0.3, 0.3, 0.05]],
  lever: [[LEVER[0], LEVER[1] + 0.25, LEVER[2]], [0.12, 0.3, 0.1]],
  air: [[TECH[0] + 0.25, 1.71, TECH[2] + 0.12], [0.37, 0.11, 0.05]],
  fine: [[SUBJ[0] + 0.8, 1.85, CH.z1 + 0.4], [0.66, 0.19, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'FS: you step out of the hab onto the red dust in a T-shirt, dust puff; NO SUIT?; push in', keys: [
    K(R.hook, ['youngman', 'prop:door', 'prop:nosuit'], 'FS', 16, 6, 36, {push: 1.1})]},
  {name: 'myth', why: 'MS: a MOVIES clapperboard snaps, BOOM? starburst, you recoil; then the red X + NOPE!; pull-push on the X', keys: [
    K(R.myth, ['youngman', 'prop:clap', 'prop:boom'], 'MS', -12, 4, 36, {push: 1.04}),
    K(t('myth', "wouldn't") - 0.15, ['youngman', 'prop:boom', 'prop:nope'], 'MS', -4, 4, 35, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'air', why: 'the AIR panel slides in: EARTH tall, MARS a sliver, 100x THINNER; arc toward the panel', keys: [
    K(R.air, ['youngman', 'prop:panel'], 'MS', 14, 5, 38, {push: 1.03}),
    K(t('air', 'thinner') - 0.2, ['youngman', 'prop:panel', 'prop:thin'], 'MS', 4, 5, 37, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'boil', why: 'MCU on the face: spit bubbles at the mouth, SPIT BOILS, 37°C; push in', keys: [
    K(R.boil, 'prop:face', 'MCU', -8, 3, 36, {push: 1.1})]},
  {name: 'black', why: 'MS: 15 s countdown, he wobbles and slumps, the frame goes black; push in from the right', keys: [
    K(R.black, ['youngman', 'prop:timer'], 'MS', 12, 8, 36, {push: 1.08})]},
  {name: 'real', why: 'hard cut to the 1966 lab (sepia) WS: the chamber, the technician, TRUE STORY stamp; push in', keys: [
    K(R.real, ['prop:chamber', 'goldman', 'prop:ts'], 'FS', -10, 7, 38, {push: 1.07})]},
  {name: 'lab', why: 'MS: the subject waves through the porthole, 1966; dolly in to the porthole on "suit"', keys: [
    K(R.lab, ['prop:port', 'goldman', 'prop:year'], 'MS', 10, 4, 38, {push: 1.03}),
    K(t('lab', 'suit') - 0.25, ['prop:port'], 'MCU', 4, 3, 36, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'leak', why: 'the hose pops off, puffs, alarm spins, SUIT LEAK!; kick + push from the left', keys: [
    K(R.leak, ['prop:port', 'prop:alarm', 'prop:leak'], 'MS', -8, 5, 37, {push: 1.06})]},
  {name: 'bubble', why: 'MCU through the porthole: spit bubbles in the helmet, SPIT BUBBLED, he faints, FAINTED; slow push', keys: [
    K(R.bubble, 'prop:portface', 'MCU', 6, 2, 36, {push: 1.1})]},
  {name: 'pump', why: 'MS: the technician yanks the lever, the gauge swings back up, arrows of air flow in, AIR BACK IN; arc', keys: [
    K(R.pump, ['goldman', 'prop:gauge', 'prop:lever', 'prop:air'], 'MS', 20, 5, 37, {push: 1.03}),
    K(t('pump', 'air') - 0.2, ['goldman', 'prop:gauge', 'prop:air'], 'MS', 10, 5, 36, {move: 'arc', lead: 0.2, dur: 0.7, push: 1.03})]},
  {name: 'end', why: 'pull back: he wakes up and cheers, the technician cheers, HE WAS FINE', keys: [
    K(R.end, ['prop:port', 'prop:fine'], 'MS', -4, 4, 36, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: t('myth', 'explode') - 2 / 30, a: 0.3, z: 0.01}, {t: t('leak', 'leaked'), a: 0.35, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
