// "The Great Molasses Flood" - pure data (no three/React). The downtown kit dressed as Boston's North End, 1919: no skyscrapers,
// the street vista ends at the molasses TANK on the harbour lot west of the street. The LAB (Harvard 2016) is a small room at x 100.
// Imported by set.tsx AND solids.ts so the render and the checkers see the same world.
import {UNITS, TOWERS, FAR_CARS, type Box} from '../../engine/kits/downtown/townData';
export type V3 = [number, number, number];

const RENAME: Record<string, [string, string?]> = {
  'THE OKLAHOMA NEWS': ['NORTH END NEWS', 'NEWS'], 'RADIO SHOP': ['GROCER'], 'HOTEL KINGKADE': ['HOTEL ATLANTIC', 'HOTEL'], 'HOTEL LEE': ['HOTEL BAY', 'HOTEL'],
  'FIRST NATIONAL BANK': ['HARBOR BANK'], 'GARAGE': ['STABLES', 'STABLES'], 'RIALTO': ['THEATRE', 'THEATRE'], 'INSURANCE': ['SHIPPING CO.'],
};
let done = false;
export function bostonify() {
  if (done) return; done = true;
  for (const u of UNITS) { const t = RENAME[u.sign]; if (!t) continue; u.sign = t[0]; if (u.blade) u.blade = t[1] ?? u.blade; }
  UNITS.push({x0: -4.1, x1: 4.1, side: 1, floors: 2, wall: 'brickR', trim: '#f2e3c0', sign: 'FISH MARKET', signBg: '#2f5a7a', signFg: '#f6e7b4', disp: 2, door: 0} as any);
  FAR_CARS.length = 0;   // 1919: no parked cars
  TOWERS.length = 0;   // 1919: no skyscrapers; the vista ends at the tank
}
bostonify();

// ---- the molasses tank on the harbour lot at the west end of the street axis ----
export const TANK: V3 = [-60, 0, 13];
export const TANK_R = 6.5, TANK_H = 11;
/** street extent for the flood (between the two rows of facades) */
export const Z0 = 4.3, Z1 = 21.8;

// ---- street spots ----
export const HOOK_P: V3 = [-4, 0, 12.5];       // hook: people in the road looking west at the wave
export const LEAK_P: V3 = [-52.2, 0, 13];      // in front of the tank's east face (leak shot)
export const LADDER: V3 = [-53.35, 0, 13.6];
export const THERMO: V3 = [5.2, 0, 7.4];       // the big street thermometer (cold / summer)
export const STUCK: V3 = [2.0, 0, 12.4];       // the man stuck in the molasses

// ---- the Harvard lab (2016): back wall z = 0 (faces +z), open to +z ----
export const LAB = {x0: 94, x1: 106, h: 4.2};
export const BENCH: V3 = [100, 0, 2.0];
export const BENCH_W = 3.0, BENCH_D = 0.9, BENCH_H = 0.62;

export function molassesSolids(): Box[] {
  return [
    [TANK[0] - TANK_R, TANK[0] + TANK_R, 0, TANK_H, TANK[2] - TANK_R, TANK[2] + TANK_R, 'tank'],
    [BENCH[0] - BENCH_W / 2, BENCH[0] + BENCH_W / 2, 0, BENCH_H, BENCH[2] - BENCH_D / 2, BENCH[2] + BENCH_D / 2, 'lab bench'],
    [LAB.x0 - 0.2, LAB.x1 + 0.2, 0, LAB.h, -0.3, 0, 'lab back wall'],
  ];
}
