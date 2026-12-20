// SOLIDS for the checkers - "Seedless watermelons" (downtown kit + lab board, fruit stand) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {melonSolids} from './melon_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...melonSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['hook0', 'how1', 'seeds0', 'neighbor0', 'pollen1', 'shells1', 'shells1~', 'three1'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (NO SEEDS pride, shock at SEEDS, 3 SETS, SOFT SHELLS, the neighbour cheer): the feet leave the ground for 8-10 frames by design'})),
];
