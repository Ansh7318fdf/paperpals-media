// "Hum with your nose pinched" - pure data (no three/React): the living ROOM (x 100..106, back wall z = 0, open to +z, ceiling 2.9 m),
// the kid, and the science BOARD on an easel beside him. The board shows a side cut-away of a head; every overlay (air dots, notes,
// clip, molecules, glows) is placed in the board's own canvas pixels and mapped to world space with bp().
// Imported by set.tsx, stage.ts, takes.ts AND solids.ts so the render and the checkers see the same world.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

export const ROOM = {x0: 100, x1: 106, z1: 7, h: 2.9};
export const KID: V3 = [102.55, 0, 3.75];
/** the hero's face centre (head centre of a scale-1 character ~1.09 m) - props around him hang off this */
export const FACE: V3 = [102.55, 1.09, 3.95];
export const LAMP: V3 = [102.2, 2.9, 2.6];

// ---- the board: canvas 1024 x 1152 px, face (front) at +z ----
export const BOARD = {c: [104.0, 1.06, 3.3] as V3, w: 1.3, h: 1.4625, px: 1024, py: 1152};
/** board canvas pixel -> world point just in front of the board (dz = extra offset toward the camera) */
export function bp(px: number, py: number, dz = 0.02): V3 {
  const {c, w, h} = BOARD;
  return [c[0] - w / 2 + px / BOARD.px * w, c[1] + h / 2 - py / BOARD.py * h, c[2] + dz];
}
/** metres per canvas pixel */
export const PXM = BOARD.w / BOARD.px;

// anatomy anchors on the canvas (head in profile, facing right)
export const A = {
  voice: [572, 958] as [number, number],      // voice box
  mouth: [800, 698] as [number, number],      // closed lips
  nostril: [846, 616] as [number, number],    // where the air leaves the nose
  noseTip: [868, 588] as [number, number],
  sinusF: [712, 330] as [number, number],     // frontal sinus
  sinusM: [672, 452] as [number, number],     // sinus behind the cheek / eye
};
/** the air's way out: voice box -> up the throat -> back of the nose -> through the nose -> out of the nostril */
export const AIR_PATH: [number, number][] = [[572, 940], [572, 820], [574, 700], [580, 590], [610, 540], [690, 528], [770, 548], [826, 590], [850, 618], [930, 660]];
/** index where the path leaves the nostril (the pinch blocks everything past this) */
export const AIR_NOSE_I = 8;

export function humSolids(): Box[] {
  const {x0, x1, h, z1} = ROOM, {c, w} = BOARD;
  return [
    [x0 - 0.3, x1 + 0.3, 0, h, -0.4, 0, 'room back wall'], [x0 - 0.3, x0, 0, h, 0, z1, 'room west wall'], [x1, x1 + 0.3, 0, h, 0, z1, 'room east wall'],
    [c[0] - w / 2, c[0] + w / 2, 0.35, c[1] + 0.95, c[2] - 0.12, c[2], 'room easel board'],
  ];
}
