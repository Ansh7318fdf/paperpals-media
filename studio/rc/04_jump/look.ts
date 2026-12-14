// LOOK - "Everybody jumps": a bright day on the street; the downstairs room is a practical-lit interior (hanging lamp + window).
import type {Tod} from '../../engine/look/look';
import {ROOM, LAMP} from './jump_data';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['neighbors'], centre: [103, 2.6] as [number, number], pool: [103, 0, 2.7] as [number, number, number],
  lamp: [LAMP[0], 2.6, LAMP[2] + 0.4] as [number, number, number], lampPt: [LAMP[0], 2.0, LAMP[2]] as [number, number, number], cool: [101.2, 1.7, 0.6] as [number, number, number], warm: [103, 2.2, 3.2] as [number, number, number]};
void ROOM;
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
