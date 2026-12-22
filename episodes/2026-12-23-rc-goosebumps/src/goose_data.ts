// "Goosebumps" - pure data (no three/React): positions on the downtown sidewalk + the SKIN board geometry.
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
/** top half: a skin cross-section. Surface at SKIN_Y, three hair follicles (roots at ROOT_Y), hairs HAIR_L long */
export const SKIN_Y = 250, DERM_Y = 285, SKIN_B = 430, ROOT_Y = 385, HAIR_L = 125;
export const HAIRS = [190, 300, 410];
/** bottom half: the animal panel (cat, later a mouse) */
export const ANIMAL: [number, number] = [300, 665];
export function gooseSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
