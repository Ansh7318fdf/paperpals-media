// "Everybody jumps" - pure data (no three/React): the downtown kit as an ordinary 1930s American street (the grocery gap is filled),
// the crowd in the road, the SPACE set (far east of town, closed by its own star dome) and the downstairs ROOM interior.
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
export const JUMP_H = 1.15;   // hang height of the cartoon jump (m)

// ---- SPACE (x 200, lifted 60 m so the town ground is far below the star dome): the Earth, the Sun, the seesaw and the atom, inside a star dome (r 70) ----
export const EARTH: V3 = [200, 63, 0];
export const EARTH_R = 2.4;
export const SUN: V3 = [186, 63, -14];
export const SEESAW: V3 = [212, 62.2, 0];   // pivot
export const ATOM: V3 = [222, 62.4, 0];
export const DOME_R = 70;

// ---- the downstairs ROOM (x 100..106, back wall z = 0, open to +z, ceiling 2.9 m) ----
export const ROOM = {x0: 100, x1: 106, z1: 7, h: 2.9};
export const NEIGHBOUR: V3 = [103.0, 0, 2.6];
export const LAMP: V3 = [103.0, 2.9, 2.9];

export function jumpSolids(): Box[] {
  const {x0, x1, h, z1} = ROOM;
  return [
    [x0 - 0.3, x1 + 0.3, 0, h, -0.4, 0, 'room back wall'], [x0 - 0.3, x0, 0, h, 0, z1, 'room west wall'], [x1, x1 + 0.3, 0, h, 0, z1, 'room east wall'],
  ];
}
