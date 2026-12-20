// SOLIDS for the checkers - "Swallowed gum" (downtown kit + chart board, crate, bin) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {gumSolids} from './gum_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...gumSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car'));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  ...['hook0', 'myth0', 'hours1~', 'clump0', 'spit0'].map((key) => ({key, kind: 'FLOOR', why: 'intentional eased hops (gulp, MYTH, WHOLE!, BLOCKAGE shock, cheer): the feet leave the ground for 8-10 frames by design'})),
];
