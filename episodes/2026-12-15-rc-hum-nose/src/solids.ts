// SOLIDS for the checkers - "Hum with your nose pinched" (the living room + easel board) + gate waivers (every waiver needs a reason).
import {humSolids} from './hum_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...humSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('room '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
