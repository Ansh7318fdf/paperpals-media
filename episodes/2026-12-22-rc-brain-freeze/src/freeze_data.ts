// "Brain freeze" - pure data (no three/React): positions on the downtown sidewalk + the FREEZE LAB board geometry.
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
/** board layout (canvas px): the head profile (top, facing right) and the blood vessel (bottom) */
export const HEAD = {c: [270, 215] as [number, number]};
export const PALATE: [number, number][] = [[318, 300], [345, 291], [372, 287], [399, 288], [426, 294]];
export const TONGUE: [number, number] = [372, 330];
export const FOREHEAD: [number, number] = [398, 118];
export const NERVE: [number, number][] = [[360, 287], [338, 250], [366, 214], [340, 178], [372, 146], [398, 120]];
export const VESSEL = {y: 640, x0: 70, x1: 530};
/** the ice-cream cart behind the hero (left) */
export const CART: V3 = [-1.55, 0, 6.35];
export const CART_W = 0.7, CART_D = 0.4, CART_H = 0.62;
export function freezeSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [
    [bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board'],
    [CART[0] - CART_W / 2, CART[0] + CART_W / 2, 0, CART_H + 0.1, CART[2] - CART_D / 2, CART[2] + CART_D / 2, 'cart'],
  ];
}
