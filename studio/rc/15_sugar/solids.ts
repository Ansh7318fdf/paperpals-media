// SOLIDS for the checkers - "Sugar rush" (downtown kit + test board) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {sugarSolids} from './sugar_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...sugarSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['hook0', 'end0', 'told0', 'told1', 'told1~', 'end1~', 'hook1~'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops: the sugar-rush kid bounces on the spot (bounce act) and the mom startles at FULL OF SUGAR; feet leave the ground by design'})),
];
