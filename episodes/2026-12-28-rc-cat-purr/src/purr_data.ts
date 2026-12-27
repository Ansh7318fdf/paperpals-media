// "How cats purr" - pure data (no three/React): positions on the downtown sidewalk + the PURR board geometry.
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
/** top half: a voice-box cross-section: windpipe walls at WALL_L / WALL_R from PIPE_T down to PIPE_B, two vocal folds at FOLD_Y */
export const WALL_L = 262, WALL_R = 440, PIPE_T = 150, PIPE_B = 462, FOLD_Y = 300, MIDX = 351;
/** the brain icon (old idea), left of the windpipe */
export const BRAIN: [number, number] = [180, 238];
/** bottom half: the animal panel (the cat) */
export const ANIMAL: [number, number] = [300, 665];
export function purrSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
