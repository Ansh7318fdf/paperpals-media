// SOLIDS for the checkers - "Eiffel" (downtown kit as Paris + the Crillon suite) + gate waivers (every waiver needs a reason the user accepted).
import {townSolids} from '../../engine/kits/downtown/townData';
import {parisSolids} from './paris_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...parisSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car') && !b[6].startsWith('suite '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
