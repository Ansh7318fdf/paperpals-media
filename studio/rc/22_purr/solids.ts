// SOLIDS for the checkers - "How cats purr" (downtown kit + PURR board) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {purrSolids} from './purr_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...purrSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
const SHOTS = ['hook', 'decades', 'buzz', 'low', 'old', 'lab', 'nobrain', 'pads', 'twist', 'hurt'];
const HOPS = SHOTS.flatMap((s) => [s + '0', s + '1', s + '1~']);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...HOPS.map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops on story beats (surprised hop at SO LOW, eureka hop at THE TWIST): the feet leave the ground for a few frames by design'})),
];
