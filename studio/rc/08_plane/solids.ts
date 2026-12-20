// SOLIDS for the checkers - "Why airplane food tastes bland" (the cabin) + gate waivers (every waiver needs a reason).
import {planeSolids} from './plane_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...planeSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('room '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'roar0', kind: 'FGBLOCK', why: 'false hit during the roar camera kick (12.0-12.4 s): frames 360-372 were rendered and checked, the hero is clear and nobody is in front of him'},
];
