// "Why do we have fingerprints?" - pure data (no three/React): positions on the downtown sidewalk + the PRINT board geometry.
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
/** TIP panel: a big fingertip (front view) with a whorl */
export const WHORL: [number, number] = [300, 380];
/** LAB panel: a finger in side view resting on a plastic strip; a grip meter below; the zoom bubble top right */
export const PAD_Y = 470;          // bottom of the finger pad = top of the plastic strip
export const STRIP_H = 30;
export const METER: [number, number] = [300, 715];
export const METER_R = 118;
export const BUB: [number, number] = [440, 205];
export const BUB_R = 128;
/** FAKE panel: a vibration screen at the top, the rubber fingertip sliding over a bumpy surface */
export const SCREEN = {c: [300, 205] as [number, number], w: 470, h: 230};
export const SURF_Y = 585;         // top of the bumpy surface
/** KOALA panel: two prints side by side (YOU / KOALA); the koala peeks over the top edge */
export const PRINT_L: [number, number] = [165, 365];
export const PRINT_R: [number, number] = [435, 365];
export function boardSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
