// STAGE - "Hum with your nose pinched": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// One location (the living room): the hero beside the easel; the board shots push in on the cut-away of a head.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {BoardFx, KidFx} from './hum';
import {KID, FACE, BOARD} from './hum_data';
export {TOTAL, shotAt};
export type Fx = {board: BoardFx; kid: KidFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const BOARD_LOOK: V3 = [BOARD.c[0], BOARD.c[1] + 0.2, BOARD.c[2]];

export function stage(f: number): Stage {
  const P: PersonP[] = [], t = f / 30, name = shotAt(f).name;
  const fx: Fx = {board: {t}, kid: {t, face: FACE}};
  const b = fx.board, k = fx.kid;
  // ---- the hero (always in the room; the board shots frame the board, he stands off to the left) ----
  const pinchOn = w('hook', 'pinch'), release = w('weird', 'But') + 2;
  const list: [number, any, any][] = [[0, 'idle', 'happy'], [pinchOn - 3, 'pinch', 'happy'], [w('cant', 'You') - 2, 'pinch', 'surprised'], [w('cant', 'right') - 2, 'pinch', 'worried'],
    [w('why', "Here's") - 4, 'present', 'smug'], [w('none', 'No') - 6, 'pinch', 'worried'], [w('none', 'no', 2) - 2, 'pinch', 'tired'],
    [release, 'think', 'surprised'], [w('weird', 'weird') - 2, 'eureka', 'grin'], [w('study', 'Scientists') - 4, 'present', 'happy'],
    [w('end', 'So') - 3, 'cheer', 'happy'], [w('end', 'Your') - 3, 'proud', 'closed']];
  const inRoomShot = name === 'hook' || name === 'cant' || name === 'none' || name === 'weird' || name === 'end';
  P.push({who: 'youngman', p: KID, ...seq(f, list), seed: 2.3, sweat: name === 'none',
    gaze: inRoomShot ? 'cam' : BOARD_LOOK});
  // ---- props around the hero ----
  if (f >= pinchOn - 3 && f < release && inRoomShot) k.peg = k01(f, pinchOn - 3, pinchOn + 3);
  if (name === 'hook') k.notes = k01(f, w('hook', 'hum') - 2, w('hook', 'hum') + 6) * 0.9;
  if (name === 'cant') { k.fizz = k01(f, w('cant', 'You'), w('cant', 'right') + 6); k.huh = k01(f, w('cant', 'right') - 1, w('cant', 'right') + 6); }
  if (name === 'none') k.nos = [k01(f, w('none', 'No'), w('none', 'No') + 7), k01(f, w('none', 'no', 2), w('none', 'no', 2) + 7), k01(f, w('none', 'no', 3), w('none', 'no', 3) + 7)];
  if (name === 'end') { k.notes = k01(f, w('end', 'hum') - 2, w('end', 'hum') + 8); k.heart = k01(f, w('end', 'loves') - 1, w('end', 'loves') + 7); }
  // ---- the board ----
  switch (name) {
    case 'why': b.vib = k01(f, w('why', 'hum') - 2, w('why', 'hum') + 6); b.closed = k01(f, w('why', 'closed'), w('why', 'closed') + 7); break;
    case 'path': b.vib = 1; b.dots = k01(f, w('path', 'air') - 3, w('path', 'air') + 8); b.closed = 1;
      b.way = k01(f, w('path', 'only'), w('path', 'only') + 8); b.notes = k01(f, w('path', 'nose') - 2, w('path', 'nose') + 8); break;
    case 'pinch': b.vib = 1 - 0.7 * k01(f, w('pinch', 'trapped'), w('pinch', 'trapped') + 10); b.dots = 1; b.notes = 1; b.closed = 1;
      b.clip = k01(f, w('pinch', 'Pinch') - 2, w('pinch', 'Pinch') + 9); b.jam = k01(f, w('pinch', 'Pinch') + 6, w('pinch', 'air') + 4); b.closed = 0; b.trapped = k01(f, w('pinch', 'trapped'), w('pinch', 'trapped') + 7); break;
    case 'study': b.vib = 1; b.dots = 1; b.notes = 0.6;
      b.mol = k01(f, w('study', 'humming') - 2, w('study', 'humming') + 10); b.x15 = k01(f, w('study', 'fifteen'), w('study', 'fifteen') + 8); break;
    case 'sinus': b.vib = 1; b.dots = 1; b.mol = 1; b.sinus = k01(f, w('sinus', 'helps') - 2, w('sinus', 'helps') + 8); break;
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra: [], cars: [], meters: [], things: {}, clock: 10 + t / 120, nStoryCars: 0, fx};
}
export type {V3};
