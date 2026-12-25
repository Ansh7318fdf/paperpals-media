// "The giant steel ball inside Taipei 101" - pure data. Two spots along x: the CITY plaza (the tower, cartoon scale, with an
// x-ray window near the top that shows the ball) and the DECK (the observation floor around the real ball, windows behind).
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
/** city: tower base centre; total height to the spire tip */
export const TOWER: V3 = [0, 0, -16];
export const TOWER_H = 31;
/** x-ray window on the tower face (centre height) */
export const XRAY_Y = 23.9;
/** plaza people */
export const TOUR1: V3 = [1.5, 0, 2.4];
export const TOUR2: V3 = [4.4, 0, 3.2];
export const KID: V3 = [-0.6, 0, 2.9];
export const GRAN: V3 = [-1.7, 0, 2.3];
/** deck */
export const CX = 44;
export const BALL_R = 1.55;
export const PIVOT: V3 = [CX, 9.2, -3.0];   // the cables hang from here
export const CABLE_L = 5.9;                 // pivot -> ball centre
export const BALL_C: V3 = [CX, PIVOT[1] - CABLE_L, PIVOT[2]];
export const WALL_Z = -7.2;
export const RAIL_Z = 0.4;
export const ENG: V3 = [CX - 3.1, 0, 1.4];
export const VIS1: V3 = [CX + 1.9, 0, 1.6];
export const VIS2: V3 = [CX + 3.3, 0, 2.2];
export const VKID: V3 = [CX - 0.4, 0, 1.9];
export const VGRAN: V3 = [CX - 1.5, 0, 2.3];
export function taipeiSolids(): Box[] {
  return [
    [CX - 2.6, CX + 2.6, 0, 0.5, PIVOT[2] - 2.6, PIVOT[2] + 2.6, 'damper base ring'],
  ];
}
