// SOLIDS for the checkers - "Everybody jumps" (downtown kit + the downstairs room) + gate waivers (every waiver needs a reason).
import {townSolids} from '../../engine/kits/downtown/townData';
import {jumpSolids} from './jump_data';
type Box = [number, number, number, number, number, number, string];
export const SOLIDS: Box[] = [...townSolids(), ...jumpSolids()];
export const LOGIC_SOLIDS: Box[] = SOLIDS.filter((b) => b[2] < 1.0 && !b[6].startsWith('far car') && !b[6].startsWith('room '));
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [
  {key: 'hook1', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'hook1~', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'air0', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'air0~', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'air1', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'air1~', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'land0', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'land0~', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'land1', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'},
  {key: 'land1~', kind: 'FLOOR', why: 'intentional cartoon jump: the story is the whole crowd in the air at once (feet leave the ground on "jumped", land on "land")'}];
