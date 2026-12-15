// "Raw or boiled egg" - pure data (no three/React): the KITCHEN (x 100..106, back wall z = 0, open to +z, ceiling 2.9 m),
// the hero behind a kitchen ISLAND, and the two eggs lying on the island top. Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

export const ROOM = {x0: 100, x1: 106, z1: 7, h: 2.9};
export const KID: V3 = [102.5, 0, 2.45];
/** the hero's face centre (head centre of a scale-1 character ~1.09 m) */
export const FACE: V3 = [102.5, 1.09, 2.62];
export const LAMP: V3 = [102.5, 2.9, 2.3];
/** the island: centre x/z, half sizes, top height */
export const ISLAND = {c: [102.5, 3.15] as [number, number], hw: 0.9, hd: 0.3, top: 0.62};
/** egg radii: long axis (x when lying) and short axes */
export const EGG_R = {a: 0.1, b: 0.073};
/** egg A = the BOILED one (left), egg B = the RAW one (right); resting centres on the island top */
export const EGG_A: V3 = [102.2, ISLAND.top + EGG_R.b, 3.22];
export const EGG_B: V3 = [102.8, ISLAND.top + EGG_R.b, 3.22];

export function eggSolids(): Box[] {
  const {x0, x1, h, z1} = ROOM, {c, hw, hd, top} = ISLAND;
  return [
    [x0 - 0.3, x1 + 0.3, 0, h, -0.4, 0, 'room back wall'], [x0 - 0.3, x0, 0, h, 0, z1, 'room west wall'], [x1, x1 + 0.3, 0, h, 0, z1, 'room east wall'],
    [x0, x1, 0, 0.92, 0, 0.62, 'room back counter'],
    [c[0] - hw, c[0] + hw, 0, top, c[1] - hd, c[1] + hd, 'kitchen island'],
  ];
}
