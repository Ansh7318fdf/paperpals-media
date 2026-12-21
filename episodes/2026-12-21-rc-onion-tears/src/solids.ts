// SOLIDS for the checkers - "Why onions make you cry" (downtown kit + lab board, prep table) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {onionSolids} from './onion_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...onionSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['defense1', 'defense1~', 'dull0', 'fight1~', 'fix0', 'sharp1~', 'smash0'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (shock at FIGHTING BACK, the rabbit point, THE FIX?, GAS!, SHARP eureka, the final wink cheer): the feet leave the ground for 5-12 frames by design'})),
];
