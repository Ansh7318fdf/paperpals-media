// "Why onions make you cry" - pure data (no three/React): positions on the downtown sidewalk + the ONION LAB board geometry.
// Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [-0.5, 0, 7.0];
export const FRIEND: V3 = [0.62, 0, 7.15];
/** the lab board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** board layout (canvas px): the cell (top) with its two pockets; the knife test (bottom) */
export const CELL = {c: [300, 250] as [number, number], w: 460, h: 300};
export const POCKET_L: [number, number] = [195, 250];
export const POCKET_R: [number, number] = [405, 250];
export const KN_L: [number, number] = [160, 610];
export const KN_R: [number, number] = [440, 610];
/** the prep table in front of the hero (between him and the curb camera) */
export const TABLE: V3 = [-0.42, 0, 7.44];
export const TABLE_W = 0.95, TABLE_D = 0.42, TABLE_TOP = 0.55;
export const ONION: V3 = [-0.52, TABLE_TOP + 0.03 + 0.1, 7.46];
export function onionSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [
    [bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board'],
    [TABLE[0] - TABLE_W / 2, TABLE[0] + TABLE_W / 2, 0, TABLE_TOP + 0.05, TABLE[2] - TABLE_D / 2, TABLE[2] + TABLE_D / 2, 'table'],
  ];
}
