// "Seedless watermelons" - pure data (no three/React): positions on the downtown sidewalk + the MELON LAB board geometry.
// Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [-0.5, 0, 7.0];
export const FRIEND: V3 = [0.62, 0, 7.15];
export const FACE_Y = 1.0;            // hero's mouth height (as in the gum video, same character)
/** the lab board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** board layout (canvas px): left = normal melon (2 sets), right = bred melon (4 sets), bottom centre = the new seed (3 sets) */
export const L_MELON: [number, number] = [160, 200];
export const R_MELON: [number, number] = [440, 200];
export const SEED: [number, number] = [300, 445];
/** fruit stand (crate) with the two whole melons for the pollen / neighbour beats */
export const STAND: V3 = [-1.45, 0, 7.55];
export const STAND_TOP = 0.55;
export const MEL_SEEDY: V3 = [STAND[0] - 0.2, STAND_TOP + 0.16, STAND[2]];
export const MEL_SEEDLESS: V3 = [STAND[0] + 0.2, STAND_TOP + 0.16, STAND[2]];
export function melonSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [
    [bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board'],
    [STAND[0] - 0.4, STAND[0] + 0.4, 0, STAND_TOP + 0.32, STAND[2] - 0.22, STAND[2] + 0.22, 'stand'],
  ];
}
