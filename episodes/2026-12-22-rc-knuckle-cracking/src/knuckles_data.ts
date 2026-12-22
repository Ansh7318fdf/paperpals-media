// "Knuckle cracking" - pure data (no three/React): positions on the downtown sidewalk + the KNUCKLE TEST board geometry.
// Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [-0.5, 0, 7.0];
export const FRIEND: V3 = [0.62, 0, 7.15];
/** the test board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** board layout (canvas px): two hands on top (LEFT cracked, RIGHT never), a finger joint below */
export const LHAND: [number, number] = [165, 255], RHAND: [number, number] = [435, 255];
export const HAND_W = 230, HAND_H = 300;
/** knuckle points of a hand (relative to its centre, px) */
export const KNUCK: [number, number][] = [[-62, -20], [-22, -38], [18, -36], [56, -22]];
export const JOINT = {c: [300, 640] as [number, number]};
export function knuckleSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
