// SOLIDS for the checkers - "The Great Molasses Flood" (downtown kit as Boston + tank + lab) + gate waivers.
import {townSolids} from '../../engine/kits/downtown/townData';
import {molassesSolids} from './molasses_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...molassesSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0);
const SHOTS = ['hook', 'burst', 'wave', 'leak', 'study', 'cold', 'summer'];
const HOPS = SHOTS.flatMap((s) => [s + '0', s + '1', s + '1~']);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...HOPS.map((key) => ({key, kind: 'FLOOR', why: 'intentional: eased hops on story beats, the painter stands on his ladder, people sink into the molasses'})),
];
