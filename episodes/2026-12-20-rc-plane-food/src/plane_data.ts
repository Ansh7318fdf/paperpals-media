// "Why airplane food tastes bland" - pure data (no three/React): the AIRPLANE CABIN (x 200..203.4, floor y 0, ceiling 2.0,
// rows face +z toward the camera; the nose of the plane is +z). Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

export const ROOM = {x0: 200, x1: 203.4, z0: -1.2, z1: 6, h: 2.0};
/** seat columns (left block of 3 by the left windows, aisle, right block of 2) and row z (seat cushion centre) */
export const COLS = [200.42, 200.9, 201.38, 202.5, 202.98];
export const ROWS = [3.0, 2.2, 1.4, 0.6, -0.2];
export const HERO: V3 = [COLS[0], 0, ROWS[0]];
/** the hero's face centre (seated) */
export const FACE: V3 = [COLS[0], 0.98, ROWS[0] + 0.05];
/** the tray table in front of the hero: centre x/z, half sizes, top height */
export const TRAY = {c: [COLS[0] + 0.04, ROWS[0] + 0.36] as [number, number], hw: 0.27, hd: 0.15, top: 0.6};
/** the hero's window (left wall, beside his head) */
export const WIN: V3 = [ROOM.x0 + 0.02, 1.02, ROWS[0] + 0.42];
export const LAMP: V3 = [201.7, 2.0, 2.8];

export function planeSolids(): Box[] {
  const {x0, x1, h, z0, z1} = ROOM;
  const B: Box[] = [
    [x0 - 0.3, x0, 0, h, z0, z1, 'room left wall'], [x1, x1 + 0.3, 0, h, z0, z1, 'room right wall'],
    [x0 - 0.3, x1 + 0.3, 0, h, z0 - 0.3, z0, 'room back wall'],
    [x0, x1, h, h + 0.12, z0, z1, 'room ceiling'], [x0, x0 + 0.5, 1.5, h, z0, z1, 'room left bins'], [x1 - 0.5, x1, 1.5, h, z0, z1, 'room right bins'],
  ];
  // seat backs (behind each seated row) - not logic solids (people sit in front of them)
  for (const z of ROWS) {
    B.push([COLS[0] - 0.24, COLS[2] + 0.24, 0, 1.18, z - 0.36, z - 0.2, 'room seats L ' + z]);
    B.push([COLS[3] - 0.24, COLS[4] + 0.24, 0, 1.18, z - 0.36, z - 0.2, 'room seats R ' + z]);
  }
  return B;
}
