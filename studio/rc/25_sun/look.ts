// LOOK - "Sun": a bright day on the downtown street that turns into a blue-black night when the Sun vanishes (no interior).
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
import {shotAt} from '../../engine/core/clock';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
const BLACK_SKY = 10.80, BLACK = 11.44;   // "sky" .. "black" (voice seconds, timeline.ts)
const sm = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
/** night mood 0..1: day until the sky goes black, then night; the board close-ups after it stay half-lit so the cards read */
export const MOOD = (f: number) => {
  if (f < SHOT_START.black) return 0;
  const k = 0.88 * sm((f / 30 - BLACK_SKY + 0.07) / (BLACK - BLACK_SKY + 0.27));
  const n = shotAt(f).name;
  return n === 'bounce' || n === 'cold' ? 0.3 : k;
};
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
