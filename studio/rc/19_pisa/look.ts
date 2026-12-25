// LOOK - "Why hasn't the Leaning Tower of Pisa fallen?": a bright Tuscan day; the ending turns golden.
import type {Tod} from '../../engine/look/look';
import {SHOT_START} from './timeline';
export const TOD: [number, Tod][] = [[0, 'day'], [SHOT_START.end / 30, 'golden']];
export const INTERIOR = {shots: [] as string[], centre: [0, 0] as [number, number], pool: [0, 0, 0] as [number, number, number],
  lamp: [0, 2.3, 0] as [number, number, number], lampPt: [0, 2.25, 0] as [number, number, number], cool: [0, 2.2, 0] as [number, number, number], warm: [0, 2.7, 0] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
