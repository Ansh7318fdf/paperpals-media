// "What if you never cut your hair?" - pure data (no three/React): positions on the downtown sidewalk + the HAIR board geometry.
// Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [-0.5, 0, 7.0];
export const FRIEND: V3 = [0.62, 0, 7.15];
/** the board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** px -> world length */
export const PXW = BOARD.w / BCX;
/** the figure (a woman in side view, facing right): hair root at the back of her head; 1 foot = PX_FT px on the board */
export const ROOT: [number, number] = [196, 104];
export const HAIR_W = 62;
export const PX_FT = 124;
export const FLOOR_Y = 748;
/** the hair lock can hang down to the bottom edge of the board; past that it runs down to the ground and along the sidewalk */
export const HL_BOARD = 788 - ROOT[1];
export const RULER_X = 92;
/** the zoom bubble (one hair and its root under the skin) */
export const BUB: [number, number] = [462, 596];
export const BUB_R = 122;
/** hair lengths (px) */
export const HL_3FT = 3 * PX_FT;
export function hairSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
