// SOLIDS for the checkers - "Winter body myths" (downtown kit + lab chamber/console + tent) + gate waivers.
import {townSolids} from '../../engine/kits/downtown/townData';
import {winterSolids} from './winter_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...winterSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('room ') && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): the post step burns captions from timeline_with_caps.ts'},
];
