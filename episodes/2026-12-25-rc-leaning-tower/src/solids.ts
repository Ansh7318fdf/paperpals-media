// SOLIDS for the checkers - "Why hasn't the Leaning Tower of Pisa fallen?" (soil exhibit) + gate waivers.
import {pisaSolids} from './pisa_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...pisaSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
const HOPS = ['hook0', 'hook1', 'hook1~', 'why0', 'why1', 'why1~', 'soil0', 'soil1', 'soil1~', 'shut0', 'shut1', 'shut1~', 'fix0', 'fix1', 'fix1~',
  'twist0', 'twist1', 'twist1~', 'rock0', 'rock1', 'rock1~', 'end0', 'end1', 'end1~'];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...HOPS.map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops on story beats (cheers, recoils, the kid jumping); feet leave the ground by design'})),
];
