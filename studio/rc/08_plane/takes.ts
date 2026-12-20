// CAMERA - "Why airplane food tastes bland": from the aisle in front of the hero's row (az > 0 = camera toward the aisle side),
// tray shots look down so the meal reads; window shots swing toward the left wall.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {FACE, TRAY, WIN} from './plane_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const {c, top} = TRAY;
export const PROPS: Props = {
  scene: [[FACE[0] + 0.03, 0.84, FACE[2] + 0.18], [0.34, 0.34, 0.25]],
  tray: [[c[0], top + 0.12, c[1]], [0.34, 0.16, 0.16]],
  traywide: [[c[0], top + 0.14, c[1]], [0.46, 0.2, 0.16]],
  window: [[WIN[0] + 0.2, WIN[1] - 0.02, WIN[2] - 0.15], [0.36, 0.32, 0.22]],
  face: [[FACE[0] + 0.08, FACE[1] + 0.04, FACE[2]], [0.3, 0.3, 0.1]],
  meters: [[FACE[0] + 0.28, FACE[1] - 0.1, FACE[2] + 0.25], [0.44, 0.34, 0.2]],
};
const t = T;
export const TAKES: Take[] = [
  {name: 'hook', why: 'MS: the hero in his window seat, sad over his meal tray; BLAND stamp on "bland"', keys: [
    K(R.hook, 'prop:scene', 'MS', 4, 10, 40, {push: 1.06})]},
  {name: 'chef', why: 'cut down to the tray; NOT THE CHEF\'S FAULT plaque with a chef hat', keys: [
    K(R.chef, 'prop:scene', 'MS', 24, 16, 38, {push: 1.05})]},
  {name: 'air', why: 'swing to the window: sky, wing; SUPER DRY + THIN AIR tags', keys: [
    K(R.air, 'prop:window', 'MS', 42, 6, 40, {push: 1.06})]},
  {name: 'nose', why: 'MCU: his nose dries out, dusty puffs, DRY NOSE', keys: [
    K(R.nose, 'prop:face', 'MCU', 12, 4, 38, {push: 1.06})]},
  {name: 'salt', why: 'tray close: SALT meter drops 30 %', keys: [
    K(R.salt, 'prop:traywide', 'FS', 28, 20, 38, {push: 1.05})]},
  {name: 'sweet', why: 'tray from the other side: SWEET meter fades, the cake goes grey', keys: [
    K(R.sweet, 'prop:traywide', 'FS', 24, 18, 38, {push: 1.06})]},
  {name: 'roar', why: 'back to the window with the engine: orange sound rings, 85 dB, everyone jolts', keys: [
    K(R.roar, 'prop:window', 'MS', 36, 2, 40, {push: 1.04})]},
  {name: 'noise', why: 'MS hero thinking, SWEET meter beside him drops', keys: [
    K(R.noise, 'prop:meters', 'MS', 10, 6, 40, {push: 1.05})]},
  {name: 'umami', why: 'push on the meters: UMAMI shoots up', keys: [
    K(R.umami, 'prop:meters', 'MS', -6, 8, 38, {push: 1.08})]},
  {name: 'tomato', why: 'tray close: tomato juice and beer appear, "=" between them', keys: [
    K(R.tomato, 'prop:traywide', 'FS', 22, 16, 36, {push: 1.06})]},
  {name: 'end', why: 'MS: the hero points at the juice and winks; TRY ONE!', keys: [
    K(R.end, 'prop:scene', 'MS', 10, 8, 40, {push: 1.05})]},
];
export const KICKS: Kick[] = [{t: t('roar', 'roar'), a: 0.4, z: 0.01}, {t: t('hook', 'bland') + 2 / 30, a: 0.3, z: 0.008}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
