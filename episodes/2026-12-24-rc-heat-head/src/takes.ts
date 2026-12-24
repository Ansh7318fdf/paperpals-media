// CAMERA - "Do you lose most of your heat through your head?": from the path side (az 0 = camera on +z), snowy pines behind.
// Every shot moves, neighbours differ (push / arc / pullpush / dolly, alternating sides).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {MOM, KID, SGT, SUBJ, RES, GUY, PANTS} from './heat_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
export const PROPS: Props = {
  haton: [[MOM[0] - 0.05, 1.7, MOM[2] + 0.14], [0.3, 0.12, 0.05]],
  most: [[KID[0] + 0.42, 1.28, KID[2] + 0.16], [0.34, 0.12, 0.05]],
  kidhead: [[KID[0], 0.95, KID[2]], [0.25, 0.3, 0.1]],
  manual: [[SGT[0] + 0.58, 1.5, SGT[2] + 0.15], [0.36, 0.38, 0.05]],
  arctic: [[SUBJ[0] - 0.15, 1.92, SUBJ[2] + 0.14], [0.42, 0.12, 0.05]],
  head: [[SUBJ[0] + 0.12, 1.28, SUBJ[2] + 0.1], [0.55, 0.42, 0.1]],
  bad: [[SUBJ[0] + 0.1, 1.78, SUBJ[2] + 0.22], [0.45, 0.15, 0.05]],
  ten: [[GUY[0] + 0.42, 1.5, GUY[2] + 0.16], [0.34, 0.12, 0.05]],
  bare: [[GUY[0] - 0.05, 1.75, GUY[2] + 0.18], [0.44, 0.12, 0.05]],
  nop: [[PANTS[0] - 0.05, 1.65, PANTS[2] + 0.16], [0.33, 0.12, 0.05]],
  colder: [[PANTS[0] - 0.1, 1.68, PANTS[2] + 0.18], [0.5, 0.15, 0.05]],
  nohat: [[GUY[0] + 0.02, 1.98, GUY[2] + 0.2], [0.46, 0.14, 0.05]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: mom wags her finger, HAT ON!; the kid shivers, heat arrows rise from his head, MOST HEAT?; push in', keys: [
    K(R.hook, ['woman', 'kid', 'prop:haton'], 'MS', 12, 6, 36, {push: 1.04}),
    K(t('hook', 'most') - 0.2, ['kid', 'prop:most', 'prop:kidhead'], 'MS', 4, 4, 36, {move: 'dolly', lead: 0.2, dur: 0.9, push: 1.04})]},
  {name: 'army', why: 'MS: the sergeant by the flagpole, the ARMY MANUAL drops in, 45% stamp; push from the left, pull-push on the stamp', keys: [
    K(R.army, ['cop', 'prop:manual'], 'MS', -14, 5, 36, {push: 1.03}),
    K(t('army', '45%') - 0.15, ['cop', 'prop:manual'], 'MS', -6, 5, 35, {move: 'pullpush', lead: 0.15, dur: 0.6, push: 1.03})]},
  {name: 'test', why: 'sepia FS: the subject in a puffy arctic suit, the researcher with a clipboard, a thermometer post; ARCTIC SUIT; arc', keys: [
    K(R.test, ['man', 'goldman', 'prop:arctic'], 'FS', 16, 6, 37, {push: 1.04}),
    K(t('test', 'suits') - 0.3, ['man', 'goldman', 'prop:arctic'], 'FS', 6, 6, 36, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.03})]},
  {name: 'only', why: 'MCU on his head: heat pours out of the only bare part, HEAD ONLY; push in', keys: [
    K(R.only, 'prop:head', 'MCU', -8, 3, 36, {push: 1.1})]},
  {name: 'ofc', why: 'MS: he shrugs, the researcher has a eureka, BAD TEST stamp; pull back from the right', keys: [
    K(R.ofc, ['man', 'goldman', 'prop:bad'], 'MS', 14, 5, 36, {push: 1.04})]},
  {name: 'real', why: 'back to today (colour): a guy with no hat, small heat arrows, then from his hands too; ABOUT 10%; push in', keys: [
    K(R.real, ['shopper2', 'prop:ten'], 'MS', -10, 5, 36, {push: 1.06})]},
  {name: 'skin', why: 'he points: heat from head and hands the same, ANY BARE SKIN; arc to the other side', keys: [
    K(R.skin, ['shopper2', 'prop:bare'], 'MS', 8, 5, 36, {push: 1.03}),
    K(t('skin', 'uncovered') - 0.2, ['shopper2', 'prop:bare'], 'MS', 0, 5, 35, {move: 'arc', lead: 0.2, dur: 0.8, push: 1.03})]},
  {name: 'pants', why: 'whip to the guy with no pants (pink boxers), shivering, legs pour heat, NO PANTS?; push in', keys: [
    K(R.pants, ['youngman', 'prop:nop'], 'MS', -12, 4, 36, {push: 1.08})]},
  {name: 'end', why: 'pull back to both: no pants = WAY COLDER, the hatless guy is fine, NO HAT: OK', keys: [
    K(R.end, ['youngman', 'shopper2', 'prop:colder', 'prop:nohat'], 'MS', 6, 5, 36, {push: 1.04})]},
];
export const KICKS: Kick[] = [{t: t('army', '45%') - 2 / 30, a: 0.3, z: 0.012}, {t: t('ofc', 'course') - 1 / 30, a: 0.3, z: 0.01}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
