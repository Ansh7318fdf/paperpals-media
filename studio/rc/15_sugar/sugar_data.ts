// "Sugar rush" - pure data (no three/React): positions on the downtown sidewalk + the SUGAR TEST board geometry.
// Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
/** the mom (woman) on the left, her boy (kid) on the right, the scientist (magee) steps in on the far left in TOLD */
export const MOM: V3 = [-0.55, 0, 7.05];
export const KID: V3 = [0.3, 0, 7.25];
export const DOC: V3 = [-1.38, 0, 7.2];
/** the board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** px -> world length */
export const PXW = BOARD.w / BCX;
/** top half: the drink cup (centre, size in px) */
export const CUP: [number, number] = [300, 300];
export const CUP_W = 190, CUP_H = 250;
/** bottom half: the HYPER meter (pivot) and the 23 studies grid */
export const METER: [number, number] = [300, 720];
export const METER_R = 190;
export function sugarSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
