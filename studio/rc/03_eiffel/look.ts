// LOOK - "Eiffel": a bright Paris day on the street; the Hotel de Crillon suite is a practical-lit interior (chandelier + window).
import type {Tod} from '../../engine/look/look';
import {TABLE, WINDOW_X} from './paris_data';
export const TOD: [number, Tod][] = [[0, 'day']];
const [tx, , tz] = TABLE;
export const INTERIOR = {shots: ['dealers', 'scrap', 'tons', 'poisson', 'sus', 'genius', 'yousee', 'paid'], centre: [tx + 1.2, tz + 1] as [number, number], pool: [tx + 1.5, 0, tz + 0.9] as [number, number, number],
  lamp: [tx + 1.0, 3.6, tz + 3.4] as [number, number, number], lampPt: [tx, 3.0, tz + 0.4] as [number, number, number], cool: [WINDOW_X, 2.3, 1.0] as [number, number, number], warm: [tx, 2.9, tz + 1.4] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
