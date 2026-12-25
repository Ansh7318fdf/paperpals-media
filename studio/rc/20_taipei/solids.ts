// SOLIDS for the checkers - "The giant steel ball inside Taipei 101" (damper base, deck rail) + gate waivers.
import {taipeiSolids} from './taipei_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...taipeiSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
const SHOTS = ['hook', 'save', 'city', 'ball', 'swing', 'less', 'record', 'end'];
const HOPS = SHOTS.flatMap((s) => [s + '0', s + '1', s + '1~']);
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...HOPS.map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops on story beats (cheers, recoils); feet leave the ground by design'})),
];
