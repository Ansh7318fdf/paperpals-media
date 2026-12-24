// "Do you lose most of your heat through your head?" - pure data. A snowy park (day): four spots along x.
export type V3 = [number, number, number];
type Box = [number, number, number, number, number, number, string];
/** hook: the mom and her kid */
export const MOM: V3 = [-0.45, 0, 6.8];
export const KID: V3 = [0.4, 0, 7.0];
/** army: the sergeant by a flagpole */
export const SGT: V3 = [-6.0, 0, 6.8];
export const FLAG: V3 = [-6.9, 0, 6.2];
/** the 1950s-style cold test (sepia): the subject in an arctic suit, the researcher, a thermometer post */
export const SUBJ: V3 = [12.1, 0, 6.8];
export const RES: V3 = [11.25, 0, 6.95];
export const THERMO: V3 = [12.95, 0, 6.55];
/** real / skin / pants / end: a normal guy without a hat, and the guy with no pants */
export const GUY: V3 = [20.35, 0, 6.8];
export const PANTS: V3 = [19.45, 0, 6.85];
/** head centre height for scale 1 adults; the kid (scale .64, headK 1.12) */
export const HEAD_Y = 1.09;
export const KID_HEAD = 0.71;
export function heatSolids(): Box[] {
  return [[FLAG[0] - 0.05, FLAG[0] + 0.05, 0, 3, FLAG[2] - 0.05, FLAG[2] + 0.05, 'flagpole'], [THERMO[0] - 0.08, THERMO[0] + 0.08, 0, 1.5, THERMO[2] - 0.05, THERMO[2] + 0.05, 'thermometer']];
}
