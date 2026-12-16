// "If Earth stopped spinning" - pure data (no three/React): the downtown kit as an ordinary 1930s American street (the grocery gap is filled),
// the crowd in the road and the SPACE set (far east of town, closed by its own star dome).
// Imported by set.tsx, stage.ts, takes.ts AND solids.ts so the render and the checkers see the same world.
import {UNITS, TOWERS, type Box} from '../../engine/kits/downtown/townData';
export type V3 = [number, number, number];

let done = false;
export function dress() {
  if (done) return; done = true;
  UNITS.push({x0: -4.1, x1: 4.1, side: 1, floors: 3, wall: 'brickY', trim: '#f2e3c0', sign: 'POST OFFICE', signBg: '#1f3b8a', signFg: '#f6e7b4', disp: 2, door: 0} as any);
  TOWERS.length = 0;   // no hazy skyscraper blocks behind the street
}
dress();

// ---- the crowd: a loose grid in the road (z 9.6..16.4), x -7..13; the hero (kid) at the front ----
const WHO = ['youngman', 'woman', 'goldman', 'shopper', 'rancher', 'youngwoman', 'man', 'grandma', 'shopper2', 'magee', 'cop', 'preacher'] as const;
export type CrowdP = {who: string; p: V3; ph: number};
export const HERO: V3 = [0.2, 0, 9.0];
export const CROWD: CrowdP[] = (() => {
  const out: CrowdP[] = [{who: 'kid', p: HERO, ph: 0}];
  let s = 7, n = 0;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
    const x = -6.6 + col * 2.9 + (row % 2) * 1.45 + (rnd() - 0.5) * 0.5, z = 10.4 + row * 1.75 + (rnd() - 0.5) * 0.4;
    if (Math.hypot(x - HERO[0], z - HERO[2]) < 1.3) continue;
    out.push({who: WHO[n++ % WHO.length], p: [x, 0, z], ph: rnd()});
  }
  return out;
})();

// ---- SPACE (x 300, lifted 60 m so the town ground is far below the star dome): the Earth and the Sun inside a star dome (r 70) ----
export const EARTH: V3 = [300, 63, 0];   // outside the town's painted sky cylinder (r 190), so its wall never shows
export const EARTH_R = 2.4;
export const TILT = 0.25;                     // the Earth leans toward the camera (rotation x)
export const SUN: V3 = [286, 63, -14];
export const DOME_R = 70;
/** a point at height r over the Earth's centre: equator angle a (0 = facing the camera, + = toward +x), latitude lat; world coords */
export function onEarth(a: number, lat = 0, r = EARTH_R): V3 {
  const x = r * Math.cos(lat) * Math.sin(a), y0 = r * Math.sin(lat), z0 = r * Math.cos(lat) * Math.cos(a);
  const c = Math.cos(TILT), s = Math.sin(TILT);
  return [EARTH[0] + x, EARTH[1] + y0 * c - z0 * s, EARTH[2] + y0 * s + z0 * c];
}
export const POLE: V3 = onEarth(0, Math.PI / 2);

export function spinSolids(): Box[] { return []; }
