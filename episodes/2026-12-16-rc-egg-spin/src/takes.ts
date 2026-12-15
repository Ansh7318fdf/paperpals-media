// CAMERA - "Raw or boiled egg": front of the island (az ~0, camera +z); egg shots look down a little so the spin reads.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {FACE, EGG_A, EGG_B, ISLAND} from './egg_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const top = ISLAND.top, mx = (EGG_A[0] + EGG_B[0]) / 2, z = EGG_A[2];
export const PROPS: Props = {
  scene: [[102.5, 0.98, 2.9], [0.5, 0.4, 0.38]],
  eggs: [[mx, top + 0.1, z], [0.44, 0.14, 0.14]],
  tapzone: [[mx, top + 0.22, z], [0.46, 0.26, 0.14]],
  eggA: [[EGG_A[0], top + 0.1, z], [0.22, 0.14, 0.14]],
  eggB: [[EGG_B[0], top + 0.1, z], [0.24, 0.15, 0.14]],
  eggBclose: [[EGG_B[0], top + 0.06, z], [0.17, 0.1, 0.14]],
  eggAup: [[EGG_A[0], top + 0.2, z], [0.26, 0.24, 0.14]],
  face: [[FACE[0] + 0.08, FACE[1] + 0.08, FACE[2]], [0.34, 0.36, 0.1]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: the hero behind the island with two eggs; a ? pops over each egg on "raw" / "boiled"', keys: [
    K(R.hook, 'prop:scene', 'MS', 0, 8, 40, {push: 1.06})]},
  {name: 'ask', why: 'cut down to the two eggs; NO CRACKING! slams on', keys: [
    K(R.ask, 'prop:eggs', 'FS', 0, 40, 38, {push: 1.05})]},
  {name: 'spin', why: 'higher look down: both eggs spin up, speed arcs', keys: [
    K(R.spin, 'prop:eggs', 'FS', -6, 60, 38, {push: 1.06})]},
  {name: 'tap', why: 'room above for the big finger: taps A, then B, lifts on "let go"', keys: [
    K(R.tap, 'prop:tapzone', 'FS', 4, 30, 38, {push: 1.03})]},
  {name: 'still', why: 'push in on egg A: it stays dead still, STOPPED', keys: [
    K(R.still, 'prop:eggA', 'FS', -8, 68, 36, {push: 1.08})]},
  {name: 'again', why: 'cut to egg B: it starts turning again by itself; pull back to the shocked hero on "itself"', keys: [
    K(R.again, 'prop:eggB', 'FS', 8, 68, 36, {push: 1.04}),
    K(t('again', 'itself') - 0.15, 'prop:scene', 'MS', 4, 10, 40, {move: 'pullpush', lead: 0.15, dur: 0.45, push: 1.03})]},
  {name: 'why', why: 'snap MCU on the hero thinking, a red ?', keys: [
    K(R.why, 'prop:face', 'MCU', 0, 4, 38, {push: 1.05})]},
  {name: 'inside', why: 'close on egg B, the shell turns see-through: the yolk keeps swirling', keys: [
    K(R.inside, 'prop:eggBclose', 'FS', 0, 70, 36, {push: 1.07})]},
  {name: 'drag', why: 'orange swirl arrows drag the shell round; slow arc', keys: [
    K(R.drag, 'prop:eggB', 'FS', 10, 70, 36, {push: 1.04}),
    K(t('drag', 'shell') - 0.1, 'prop:eggB', 'FS', -10, 66, 36, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'raw', why: 'back to the hero pointing; RAW / BOILED tags pop over the eggs', keys: [
    K(R.raw, 'prop:scene', 'MS', 0, 10, 40, {push: 1.04})]},
  {name: 'twist', why: 'egg A spun really fast: whirring speed arcs', keys: [
    K(R.twist, 'prop:eggA', 'FS', 6, 66, 36, {push: 1.07})]},
  {name: 'stand', why: 'pull up as egg A rises onto its end; PHYSICISTS EXPLAINED IT IN 2002', keys: [
    K(R.stand, 'prop:eggAup', 'FS', 0, 24, 38, {push: 1.04})]},
  {name: 'end', why: 'the hero cheers and winks, the egg still spinning upright', keys: [
    K(R.end, 'prop:scene', 'MS', -4, 8, 40, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: t('ask', 'cracking') + 7 / 30, a: 0.35, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
