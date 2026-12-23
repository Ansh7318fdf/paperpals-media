// SOLIDS for the checkers - "Goosebumps" (downtown kit + skin board) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {gooseSolids} from './goose_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...gooseSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['hook0', 'nerve1~', 'pull1~', 'twist1~', 'scared0'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (surprised hop at FUR, startled jump at SCARED, cheer at NEW HAIR, eureka at HAIR UP, eureka hop at NOT USELESS): the feet leave the ground for 5-9 frames by design'})),
];
