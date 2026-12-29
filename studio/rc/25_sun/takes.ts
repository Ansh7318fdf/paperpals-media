// CAMERA - "What if the Sun vanished?": board beats are close shots of the SPACE board; street beats are low shots from the
// west end of the sidewalk looking east down the street (az -100), so the Sun / the Moon hang in the sky over the street.
// Every shot moves, neighbours differ.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {bw, HERO, FRIEND} from './sun_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const box = (px: number, py: number, hw: number, hh: number): [[number, number, number], [number, number, number]] => { const c = bw(px, py, 0); return [[c[0], c[1], c[2]], [hw, hh, 0.05]]; };
export const PROPS: Props = {
  space: box(320, 360, 0.6, 0.62),
  light: box(330, 420, 0.62, 0.7),
  orbit: box(300, 430, 0.62, 0.66),
  moonall: box(300, 420, 0.62, 0.72),
  cold: box(300, 420, 0.62, 0.72),
  frz: box(380, 470, 0.5, 0.5),
  midup: [[(HERO[0] + FRIEND[0]) / 2 + 0.15, 2.0, (HERO[2] + FRIEND[2]) / 2 + 0.05], [0.42, 0.3, 0.05]],
};
const t = T;
const PAIR = ['youngman', 'youngwoman', 'prop:midup'];
export const TAKES: Take[] = [
  {name: 'hook', why: 'the Sun on the board poofs out, HOW LONG?; push in', keys: [
    K(R.hook, 'prop:space', 'MCU', 8, 3, 38, {push: 1.08})]},
  {name: 'eight', why: 'cut to the street, low, looking east: the Sun still shines over the street, 8 MINUTES; slow push', keys: [
    K(R.eight, PAIR, 'MS', -100, -4, 40, {push: 1.07})]},
  {name: 'light', why: 'the last light travels down to Earth, the clock counts to 8:20; slow pull back', keys: [
    K(R.light, 'prop:light', 'MCU', -8, 3, 38, {push: 0.96})]},
  {name: 'gravity', why: 'Earth keeps circling the empty spot, GRAVITY TOO, EMPTY SPOT + ?; push in from the right, arc on "empty"', keys: [
    K(R.gravity, 'prop:orbit', 'MCU', 10, 4, 38, {push: 1.03}),
    K(t('gravity', 'empty') - 0.2, 'prop:orbit', 'MCU', -6, 3, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.06})]},
  {name: 'black', why: 'the street, wider and lower: the Sun poofs out, the sky goes black, LIGHTS OUT!; crane up and push', keys: [
    K(R.black, PAIR, 'FS', -96, -5, 42, {push: 1.1, crane: 4})]},
  {name: 'twist', why: 'in the dark: she throws her arms up, THE TWIST?; push from the other side', keys: [
    K(R.twist, PAIR, 'MS', -112, -3, 38, {push: 1.1})]},
  {name: 'moon', why: 'low angle up at them with the Moon over the street; the Moon goes dark, MOON TOO; pull back', keys: [
    K(R.moon, PAIR, 'MS', -98, -6, 42, {push: 0.96})]},
  {name: 'bounce', why: 'the board: sunlight hits the Moon, bounces down to Earth, BOUNCED LIGHT; push in, arc on "bouncing"', keys: [
    K(R.bounce, 'prop:moonall', 'MCU', -10, 3, 38, {push: 1.02}),
    K(t('bounce', 'bouncing') - 0.2, 'prop:moonall', 'MCU', 6, 4, 38, {move: 'arc', lead: 0.2, dur: 0.9, push: 1.05})]},
  {name: 'cold', why: 'the thermometer drops, DAY 1-7, frost, IN A WEEK; pull back, then dolly to the freezer on "freezer"', keys: [
    K(R.cold, 'prop:cold', 'MCU', 9, 3, 38, {push: 0.97}),
    K(t('cold', 'freezer') - 0.25, 'prop:cold', 'MCU', -4, 5, 37, {move: 'dolly', lead: 0.25, dur: 0.8, push: 1.04})]},
  {name: 'last', why: 'the two of them shivering in the dark, she asks you, LAST 8 MINUTES?; push in', keys: [
    K(R.last, PAIR, 'MS', -104, 2, 38, {push: 1.12})]},
];
export const KICKS: Kick[] = [{t: T('hook', 'vanished') + 0.1, a: 0.3, z: 0.012}, {t: T('black', 'black') + 0.05, a: 0.3, z: 0.012}];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
