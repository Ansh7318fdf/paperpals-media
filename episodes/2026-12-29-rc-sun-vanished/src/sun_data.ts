// "What if the Sun vanished?" - pure data (no three/React): positions on the downtown sidewalk, the SPACE board geometry and
// the sky props (the Sun and the Moon far down the street, seen by the low street shots looking east). Imported by set, stage,
// takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [0.0, 0, 6.45];
export const FRIEND: V3 = [0.3, 0, 7.6];
/** the board: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** px -> world length */
export const PXW = BOARD.w / BCX;
/** SPACE panel (hook): the Sun and a small Earth */
export const SUN_P: [number, number] = [230, 330];
export const SUN_R = 130;
export const EARTH_P: [number, number] = [470, 560];
export const EARTH_R = 52;
/** LIGHT panel: the empty spot at the top, Earth at the bottom, the last light travels down */
export const L_SUN: [number, number] = [300, 190];
export const L_EARTH: [number, number] = [300, 650];
/** ORBIT panel: a dashed orbit round an empty spot */
export const ORB_C: [number, number] = [300, 430];
export const ORB_R = 205;
/** MOON panel: the Sun lights the Moon, the light bounces down to Earth */
export const M_SUN: [number, number] = [140, 240];
export const M_MOON: [number, number] = [450, 330];
export const M_EARTH: [number, number] = [230, 640];
/** COLD panel: a big thermometer + a day counter + a freezer */
export const TH_X = 200, TH_TOP = 190, TH_BOT = 610;
export const DAY_P: [number, number] = [430, 300];
export const FRZ_P: [number, number] = [430, 560];
/** the sky props: far east down the street (the street shots look east, az -100) */
export const SKY_SUN: V3 = [150, 50, 30];
export const SKY_MOON: V3 = [150, 52, 22];
export function boardSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [[bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board']];
}
