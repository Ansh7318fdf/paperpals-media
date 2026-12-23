// LOOK - "Mars without a spacesuit": a warm dusty Mars afternoon (golden: peach haze, butterscotch sky dome) for the Mars beats,
// then the 1966 NASA lab interior (sepia flashback via the stage extra 'sepia').
import type {Tod} from '../../engine/look/look';
import {SHOT_REAL} from './timeline';
export const TOD: [number, Tod][] = [[0, 'golden'], [SHOT_REAL.real, 'day']];
export const INTERIOR = {shots: ['real', 'lab', 'leak', 'bubble', 'pump', 'end'], centre: [200.3, 2.4] as [number, number], pool: [200.2, 0, 2.2] as [number, number, number],
  lamp: [200.1, 3.2, 3.6] as [number, number, number], lampPt: [201.4, 3.0, 4.2] as [number, number, number], cool: [202.6, 2.4, 6.0] as [number, number, number], warm: [201.5, 2.6, 4.5] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
