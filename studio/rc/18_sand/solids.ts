// SOLIDS for the checkers - "How did Egyptians move giant statues? Wet sand." (lab table, meter stand) + gate waivers.
import {sandSolids} from './sand_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...sandSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...['pour0', 'pour1', 'pour1~', 'wet0', 'wet1', 'wet1~', 'end0', 'end1', 'end1~'].map((key) => ({key, kind: 'FLOOR', why: 'the pourer (chacha) stands ON the sled deck (0.30 m), pouring water in front of the runners, as in the tomb painting'})),
  ...['half1~', 'ritual1~'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops on story beats (the Egyptologist shrugs, the physicist cheers); feet leave the ground by design'})),
];
