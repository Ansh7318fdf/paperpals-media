// "Swallowed gum" - pure data (no three/React): positions on the downtown sidewalk + the BODY CHART board geometry and the
// gum's path through it (canvas pixels 600x800 -> world). Imported by set, stage, takes AND solids.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
export const HERO: V3 = [-0.5, 0, 7.0];
export const FRIEND: V3 = [0.62, 0, 7.15];
export const FACE_Y = 1.0;            // hero's mouth height (checked on a still)
/** the body chart: an A-frame board standing on the sidewalk, facing the street (+z) */
export const BOARD = {c: [2.0, 6.55] as [number, number], w: 1.35, h: 1.8, y0: 0.42};
export const BCX = 600, BCY = 800;
/** canvas px -> world point on the board face (z slightly in front) */
export const bw = (px: number, py: number, dz = 0.03): V3 => [BOARD.c[0] + (px / BCX - 0.5) * BOARD.w, BOARD.y0 + BOARD.h * (1 - py / BCY), BOARD.c[1] + 0.04 + dz];
/** the gum's path on the chart (canvas px): mouth > food pipe > stomach > gut (serpentine) > out the bottom */
export const MOUTH: [number, number] = [300, 168];
export const STOMACH: [number, number] = [352, 372];
export const GUT: [number, number][] = [[300, 448], [205, 470], [395, 505], [205, 545], [395, 585], [205, 625], [395, 662], [300, 700], [300, 772]];
export const PATH_IN: [number, number][] = [MOUTH, [300, 300], [330, 345], STOMACH];
/** point at fraction u (0..1) along a polyline */
export function along(pts: [number, number][], u: number): [number, number] {
  const L: number[] = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = Math.min(1, Math.max(0, u)) * L[L.length - 1]; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
  const k = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * k, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k];
}
/** street props */
export const CRATE: V3 = [-1.35, 0, 7.6];
export const BIN: V3 = [-1.6, 0, 6.6];
export function gumSolids(): Box[] {
  const [bx, bz] = BOARD.c;
  return [
    [bx - BOARD.w / 2, bx + BOARD.w / 2, 0, BOARD.y0 + BOARD.h, bz - 0.25, bz + 0.06, 'board'],
    [CRATE[0] - 0.25, CRATE[0] + 0.25, 0, 0.5, CRATE[2] - 0.2, CRATE[2] + 0.2, 'crate'],
    [BIN[0] - 0.2, BIN[0] + 0.2, 0, 0.75, BIN[2] - 0.2, BIN[2] + 0.2, 'bin'],
  ];
}
