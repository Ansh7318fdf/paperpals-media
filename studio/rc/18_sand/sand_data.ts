// "How did Egyptians move giant statues? Wet sand." - pure data. Three spots along x: the tomb wall (painting), the desert haul, the lab.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
/** tomb wall: the painting hangs on a sandstone cliff face (front face z = WALL_Z) */
export const WALL_Z = 5.6;
export const PAINT: V3 = [-8.0, 1.5, WALL_Z + 0.03];
export const PAINT_W = 2.7, PAINT_H = 1.66;
export const EXPLORER: V3 = [-6.35, 0, 6.55];
export const EXPERT: V3 = [-9.7, 0, 6.55];
/** desert haul: sled centre starts at X0 on z = SLED_Z; it travels toward -x; two rope rows of haulers in front of it */
export const X0 = 9.0;
export const SLED_Z = 6.2;
export const ROW_Z: [number, number] = [6.62, 5.82];
export const SLED_TOP = 0.3;
/** lab */
export const TABLE: V3 = [30.0, 0, 6.0];
export const SCI: V3 = [29.0, 0, 6.65];
export const METER: V3 = [31.05, 0, 6.2];
export const LAB_WALL_Z = 4.4;
export function sandSolids(): Box[] {
  return [
    [TABLE[0] - 0.8, TABLE[0] + 0.8, 0, 0.78, TABLE[2] - 0.4, TABLE[2] + 0.4, 'lab table'],
    [METER[0] - 0.06, METER[0] + 0.06, 0, 1.0, METER[2] - 0.06, METER[2] + 0.06, 'meter stand'],
  ];
}
