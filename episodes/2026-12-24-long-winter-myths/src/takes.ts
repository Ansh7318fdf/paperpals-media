// CAMERA - "Winter body myths" (16:9): one take per shot from shots.ts; long shots get a second key with a travelling move.
// Every shot moves (push), neighbours alternate sides (az sign) and moves (arc / dolly / pullpush).
import {K, type Take, type Kick, type Whip, type Flash, type Props, type Move} from '../../engine/camera/takes_api';
import {SHOT_START} from './timeline';
import {SHOTS} from './shots';
import {PORT, CH, GAUGE, HOLE, STREAM, FIRE, TENT, WILD} from './winter_data';
const R = Object.fromEntries(Object.entries(SHOT_START).map(([k, v]) => [k, v / 30])) as Record<string, number>;
const ORDER = Object.entries(SHOT_START).sort((a, b) => a[1] - b[1]).map((e) => e[0]);
const END = (n: string) => { const i = ORDER.indexOf(n); return i + 1 < ORDER.length ? R[ORDER[i + 1]] : R[n] + 3; };
export const PROPS: Props = {
  port: [[PORT.c[0], PORT.c[1], CH.z1], [0.62, 0.62, 0.1]],
  portface: [[PORT.c[0], 1.15, CH.z1], [0.45, 0.42, 0.1]],
  gauge: [[GAUGE[0], GAUGE[1], GAUGE[2]], [0.3, 0.3, 0.05]],
  hole: [[HOLE[0], 0.2, HOLE[2]], [0.7, 0.25, 0.5]],
  stream: [[WILD.x + 0.5, 0.6, STREAM.z + 1.0], [3.2, 0.9, 1.0]],
  fire: [[FIRE[0], 0.3, FIRE[2]], [0.4, 0.3, 0.4]],
  tent: [[TENT[0], 0.6, TENT[2]], [0.8, 0.6, 0.6]],
};
const MOVES: Move[] = ['arc', 'dolly', 'pullpush'];
export const TAKES: Take[] = SHOTS.map((s, i) => {
  const c = s.cam, el = c.el ?? 4, fov = c.size === 'WS' ? 40 : 36;
  const keys = [K(R[s.name], c.sub, c.size, c.az, el, fov, {push: c.push ?? 1.05})];
  if (c.two) { const a = R[s.name], b = END(s.name), at = a + (b - a) * 0.52;
    keys.push(K(at, c.sub2 ?? c.sub, c.size2 ?? c.size, Math.round(-c.az * 0.45 + (c.az > 0 ? -4 : 4)), el + 1, fov - 1, {move: MOVES[i % 3], lead: 0.3, dur: Math.min(2.4, (b - a) * 0.35), push: 1.04})); }
  return {name: s.name, why: `${s.loc}: ${c.size} on ${c.sub.join(', ')}`, keys};
});
export const KICKS: Kick[] = [];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [];
