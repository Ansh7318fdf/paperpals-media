// LOOK - "Why airplane food tastes bland": a bright airliner cabin (ceiling light strip + daylight through the windows).
import type {Tod} from '../../engine/look/look';
import {LAMP} from './plane_data';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: ['hook', 'chef', 'air', 'nose', 'salt', 'sweet', 'roar', 'noise', 'umami', 'tomato', 'end'], centre: [201.2, 3.0] as [number, number], pool: [200.7, 0, 2.6] as [number, number, number],
  lamp: [200.9, 1.96, 5.2] as [number, number, number], lampPt: [201.9, 1.85, 4.2] as [number, number, number], cool: [202.9, 1.6, 0.6] as [number, number, number], warm: [202.6, 1.8, 5.2] as [number, number, number]};
/** night mood 0..1 (0 = none) */
export const MOOD = (_f: number) => 0;
/** not the grocery store: no store lamp glows / light shafts */
export const STORE_FX = false;
