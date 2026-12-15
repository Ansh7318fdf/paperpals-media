// LOOK - "Raw or boiled egg": a bright practical-lit kitchen (hanging lamp over the island + window), the whole video is inside.
import type {Tod} from '../../engine/look/look';
import {LAMP} from './egg_data';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['hook', 'ask', 'spin', 'tap', 'still', 'again', 'why', 'inside', 'drag', 'raw', 'twist', 'stand', 'end'], centre: [102.5, 2.8] as [number, number], pool: [102.5, 0, 2.7] as [number, number, number],
  lamp: [LAMP[0] + 0.3, 2.6, LAMP[2] + 0.5] as [number, number, number], lampPt: [LAMP[0], 2.05, LAMP[2]] as [number, number, number], cool: [102.2, 1.8, 0.6] as [number, number, number], warm: [103.0, 2.4, 5.8] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
