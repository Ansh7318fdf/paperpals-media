// LOOK - "Winter body myths": bright winter day in town and in the wild; the lab is an interior (lamp pool); 1950s beats are sepia.
import type {Tod} from '../../engine/look/look';
import {SHOTS} from './shots';
export const TOD: [number, Tod][] = [[0, 'day']];
export const INTERIOR = {shots: SHOTS.filter((s) => s.loc === 'lab').map((s) => s.name), centre: [200.3, 2.4] as [number, number], pool: [200.2, 0, 2.2] as [number, number, number],
  lamp: [200.1, 3.2, 3.6] as [number, number, number], lampPt: [201.4, 3.0, 4.2] as [number, number, number], cool: [202.6, 2.4, 6.0] as [number, number, number], warm: [201.5, 2.6, 4.5] as [number, number, number]};
export const MOOD = (_f: number) => 0;
export const STORE_FX = false;
