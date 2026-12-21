// SOLIDS for the checkers - "Brain freeze" (downtown kit + lab board, ice-cream cart) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {freezeSolids} from './freeze_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...freezeSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['blame0', 'blame1', 'end0', 'end1', 'end1~', 'fix0', 'hook0', 'nerve1', 'rush1', 'rush1~', 'tongue1~'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (brain-freeze jolt, BLOOD RUSH jolt, FOREHEAD rage, THE FIX eureka, TONGUE UP eureka, the final wink/cheer): the feet leave the ground for 5-14 frames by design'})),
];
