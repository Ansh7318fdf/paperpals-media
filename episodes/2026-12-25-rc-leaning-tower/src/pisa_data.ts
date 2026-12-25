// "Why hasn't the Leaning Tower of Pisa fallen?" - pure data. Two spots along x: the PIAZZA (the real tower, cartoon scale) and
// the CUTAWAY exhibit (a model tower on a slice of soil, with a blueprint wall behind).
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
/** piazza: tower base centre, height, radius; it leans toward +x */
export const TOWER: V3 = [0, 0, -12];
export const SITE_S = 0.75;          // the piazza tower is drawn at 3/4 of the model units (18 m tall)
export const TOWER_H = 24, TOWER_R = 3.2;
export const LEAN = 0.085;            // ~4.9 deg (before the fix: up to ~0.098)
/** tourists in front */
export const PUSHER: V3 = [3.2, 0, 2.2];
export const FRIEND: V3 = [5.6, 0, 3.4];
export const KID: V3 = [-1.6, 0, 2.6];
export const GRAN: V3 = [-2.7, 0, 2.1];
export const ENG_SITE: V3 = [-1.4, 0, 3.0];
export const FENCE_Z = 0.4;
/** cutaway exhibit */
export const CX = 40;                 // centre x of the soil block
export const SOIL_TOP = 1.1, SOIL_W = 3.6, SOIL_D = 1.6, SOIL_Z = 0;
export const MODEL_S = 0.15;          // model tower = TOWER_H * MODEL_S tall
export const ENG: V3 = [CX - 2.5, 0, 1.25];
export const SCI: V3 = [CX + 2.5, 0, 1.25];
export const BOARD_Z = -2.2;
export function pisaSolids(): Box[] {
  return [
    [CX - SOIL_W / 2, CX + SOIL_W / 2, 0, SOIL_TOP, SOIL_Z - SOIL_D / 2, SOIL_Z + SOIL_D / 2, 'soil exhibit'],
  ];
}
