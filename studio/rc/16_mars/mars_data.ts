// "Mars without a spacesuit" - pure data (no three/React). Imported by set, stage, takes AND solids.
// Two locations: MARS (around the origin, red plain, a small hab with a door facing +z) and the 1966 LAB (x ~ 200: a steel
// vacuum chamber with a round porthole, a control console with a big air gauge and a lever).
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];

// ---------------- MARS ----------------
/** the hab: vertical cylinder, door facing +z */
export const HAB = {c: [-1.35, 4.9] as [number, number], r: 0.85, h: 1.75};
export const DOOR: V3 = [HAB.c[0], 0, HAB.c[1] + HAB.r + 0.02];
/** where "you" end up standing after stepping out */
export const HERO: V3 = [0.05, 0, 6.55];
/** head centre of an adult (scale 1): hipY 0.395 + neck 0.49 + head 0.205 */
export const HEAD_Y = 1.09;
/** the air-pressure panel (canvas 600x800) that slides in on a post at the hero's right */
export const PANEL = {c: [0.95, 6.45] as [number, number], w: 0.82, h: 1.0, y0: 0.62};
export const PW = 600, PH = 800;
export const pw = (px: number, py: number, dz = 0.03): V3 => [PANEL.c[0] + (px / PW - 0.5) * PANEL.w, PANEL.y0 + PANEL.h * (1 - py / PH), PANEL.c[1] + 0.03 + dz];

// ---------------- LAB (1966) ----------------
export const LAB = {x0: 196.2, x1: 203.6, z0: -1.0, z1: 16, h: 3.3};
/** the vacuum chamber: a steel box, front wall at z1 with a round porthole */
export const CH = {x0: 198.55, x1: 200.75, z0: -0.2, z1: 1.75, h: 2.15};
export const PORT = {c: [199.65, 0.98] as [number, number], r: 0.5};   // porthole centre x, y (on the front wall), radius
export const SUBJ: V3 = [199.65, 0, 1.12];
/** the control console beside the technician */
export const CONS = {x0: 201.55, x1: 202.45, z0: 2.05, z1: 2.65, top: 0.95};
export const TECH: V3 = [201.05, 0, 2.85];
export const GAUGE: V3 = [202.0, 1.42, 2.36];
export const LEVER: V3 = [201.5, 0.95, 2.45];
export const ALARM: V3 = [200.45, CH.h + 0.12, 1.55];

export function marsSolids(): Box[] {
  const [hx, hz] = HAB.c, r = HAB.r;
  return [
    [hx - r, hx + r, 0, HAB.h, hz - r, hz + r - 0.05, 'mars hab'],
    [PANEL.c[0] - PANEL.w / 2, PANEL.c[0] + PANEL.w / 2, PANEL.y0, PANEL.y0 + PANEL.h, PANEL.c[1] - 0.04, PANEL.c[1] + 0.03, 'mars panel'],
  ];
}
export function labSolids(): Box[] {
  const {x0, x1, z0, z1, h} = CH;
  return [
    [LAB.x0, LAB.x1, 0, LAB.h, LAB.z0 - 0.3, LAB.z0, 'room back wall'],
    [x0, x1, 0, h, z0, z0 + 0.08, 'room chamber back'], [x0, x0 + 0.08, 0, h, z0, z1, 'room chamber left'], [x1 - 0.08, x1, 0, h, z0, z1, 'room chamber right'],
    [x0, x1, 0, h, z1 - 0.05, z1 + 0.05, 'room chamber front'],
    [CONS.x0, CONS.x1, 0, CONS.top, CONS.z0, CONS.z1, 'console'],
  ];
}
