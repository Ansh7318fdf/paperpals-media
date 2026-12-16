// SOLIDS for the checkers - "If Earth stopped spinning" (downtown kit) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {spinSolids} from './spin_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...spinSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
const WHY = 'intentional cartoon physics: the Earth stops and everyone on the street is flung off their feet and flies east (the story beat on "flying")';
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [...['fly0', 'fly0~'].flatMap((key) => ['FLOOR', 'POP'].map((kind) => ({key, kind, why: WHY}))), {key: 'fly', kind: 'LOGIC', why: WHY}];
