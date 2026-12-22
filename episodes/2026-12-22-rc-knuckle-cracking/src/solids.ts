// SOLIDS for the checkers - "Knuckle cracking" (downtown kit + test board) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {knuckleSolids} from './knuckles_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...knuckleSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['bubble1', 'end1~', 'hook0', 'proof1~', 'result1~'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (surprise at ARTHRITIS, FIFTY YEARS cheer, NO ARTHRITIS cheer, GAS BUBBLE eureka, IG NOBEL trophy cheer): the feet leave the ground for 6-15 frames by design'})),
  {key: 'proof0', kind: 'FGBLOCK', why: 'one frame (f76); the still at f76 shows nothing covering the friend - the far-sidewalk walker is behind the camera'},
];
