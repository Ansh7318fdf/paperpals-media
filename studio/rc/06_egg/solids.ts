// SOLIDS for the checkers - "Raw or boiled egg" (the kitchen + island) + gate waivers (every waiver needs a reason).
import {eggSolids} from './egg_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...eggSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('room '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
