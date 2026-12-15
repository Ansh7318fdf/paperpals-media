// LOOK - "Hum with your nose pinched": a cosy practical-lit living room (hanging lamp + window), the whole video is inside.
import type {Tod} from '../../engine/look/look';
import {LAMP} from './hum_data';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['hook', 'cant', 'why', 'path', 'pinch', 'none', 'weird', 'study', 'sinus', 'end'], centre: [103.2, 3.4] as [number, number], pool: [103.2, 0, 3.4] as [number, number, number],
  lamp: [LAMP[0] + 0.4, 2.6, LAMP[2] + 1.0] as [number, number, number], lampPt: [LAMP[0], 2.0, LAMP[2]] as [number, number, number], cool: [101.9, 1.8, 0.6] as [number, number, number], warm: [103.4, 2.3, 4.2] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
