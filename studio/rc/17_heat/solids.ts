// SOLIDS for the checkers - "Do you lose most of your heat through your head?" (flagpole, thermometer post) + gate waivers.
import {heatSolids} from './heat_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...heatSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'caps', kind: 'CAPWORDS', why: 'caption-free render (timeline.ts CAPS=[]): post/post.py burns the word-pop captions from timeline_with_caps.ts after the render'},
  ...['army1~', 'hook1', 'ofc0', 'pants0', 'real0'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops on story beats (the mom stamps her point, the sergeant at 45%, the researcher\'s eureka, the hatless guy\'s shrug, the cold hop of the no-pants guy); feet leave the ground by design'})),
];
