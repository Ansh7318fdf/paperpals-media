// "Winter body myths" (long-form 16:9) - pure data. Three places: TOWN (the 1930s downtown kit, snowed in; action on the near
// sidewalk at x ~ 12), WILD (x ~ -300: snowy plain, pines, tent, campfire, a frozen stream with a hole), LAB (x ~ 200: the steel
// test chamber with a porthole + console; used for the cold-room study, the 1950s army test (sepia) and the hospital).
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HEAD_Y = 1.09;
// ---------------- TOWN ----------------
export const TOWN = {x: 6.8, z: 7.0};
// ---------------- WILD ----------------
export const WILD = {x: -300, z: 6.5};
export const STREAM = {z: 3.4, w: 1.6};            // frozen stream running along x, centre z, width
export const HOLE: V3 = [WILD.x + 1.4, 0, STREAM.z];
export const TENT: V3 = [WILD.x - 2.3, 0, 4.9];
export const FIRE: V3 = [WILD.x + 0.9, 0, 7.1];
// ---------------- LAB ----------------
export const LAB = {x0: 196.2, x1: 203.6, z0: -1.0, z1: 16, h: 3.3};
export const CH = {x0: 198.55, x1: 200.75, z0: -0.2, z1: 1.75, h: 2.15};
export const PORT = {c: [199.65, 0.98] as [number, number], r: 0.5};
export const SUBJ: V3 = [199.65, 0, 1.12];
export const CONS = {x0: 201.55, x1: 202.45, z0: 2.05, z1: 2.65, top: 0.95};
export const TECH: V3 = [201.05, 0, 2.85];
export const GAUGE: V3 = [202.0, 1.42, 2.36];
export const LEVER: V3 = [201.5, 0.95, 2.45];
export function winterSolids(): Box[] {
  const {x0, x1, z0, z1, h} = CH;
  return [
    [LAB.x0, LAB.x1, 0, LAB.h, LAB.z0 - 0.3, LAB.z0, 'room back wall'],
    [x0, x1, 0, h, z0, z0 + 0.08, 'room chamber back'], [x0, x0 + 0.08, 0, h, z0, z1, 'room chamber left'], [x1 - 0.08, x1, 0, h, z0, z1, 'room chamber right'],
    [x0, x1, 0, h, z1 - 0.05, z1 + 0.05, 'room chamber front'],
    [CONS.x0, CONS.x1, 0, CONS.top, CONS.z0, CONS.z1, 'console'],
    [TENT[0] - 0.8, TENT[0] + 0.8, 0, 1.2, TENT[2] - 0.7, TENT[2] + 0.7, 'tent'],
  ];
}
