// SOLIDS for the checkers - "Mars without a spacesuit" (hab + panel on Mars, chamber + console in the lab) + gate waivers.
import {marsSolids, labSolids} from './mars_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...marsSolids(), ...labSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('room '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...['myth0', 'leak0', 'end0'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops: you recoil at BOOM?, the subject jolts when the hose pops, both men hop when he wakes up; feet leave the ground by design'})),
];
