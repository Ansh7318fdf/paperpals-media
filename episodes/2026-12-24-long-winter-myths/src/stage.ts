// STAGE - "Winter body myths" (16:9 long-form): who / what is where per frame, driven by shots.ts. Identity timeline (f = voice time * 30).
import {TOTAL, shotAt, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {WFx} from './winter';
import {SHOTS, type Shot} from './shots';
import {HEAD_Y, PORT, CH, GAUGE, HOLE, TOWN} from './winter_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {wx: WFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};
const BY: Record<string, Shot> = Object.fromEntries(SHOTS.map((s) => [s.name, s]));
const ORDER = Object.entries(SHOT_START).sort((a, b) => a[1] - b[1]).map((e) => e[0]);
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const sm = (x: number) => x * x * (3 - 2 * x);
export const locAt = (f: number) => BY[shotAt(f).name]?.loc ?? 'town';
const POINTS: Record<string, V3> = {port: [PORT.c[0], PORT.c[1] + 0.1, CH.z1], gauge: GAUGE, hole: [HOLE[0], 0.1, HOLE[2]]};

/** background life in town: passers-by on the far sidewalk and behind the action, slow cars */
function townLife(f: number, P: PersonP[], K: CarP[]) {
  const a = 30 - ((f * 0.045) % 60), b = ((f * 0.04 + 12) % 60) - 30, c = TOWN.x - 7 + ((f * 0.012) % 14);
  P.push({who: 'grandma', p: [a, 0, 19.6], act: 'walk', dir: -1, bg: true} as PersonP);
  P.push({who: 'preacher', p: [b, 0, 20.4], act: 'walk', bg: true} as PersonP);
  P.push({who: 'cop', p: [c, 0, 4.9], act: 'walk', pace: 0.8, bg: true} as PersonP);
  K.push({p: [TOWN.x + 9 - ((f * 0.05) % 30), 0, 14.4], ry: Math.PI, col: '#2f4f6a'}, {p: [TOWN.x - 6, 0, 9.45], ry: 0, col: '#8a3b2e'});
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], t = f / 30, name = shotAt(f).name, sh = BY[name], s0 = SHOT_START[name];
  const i0 = ORDER.indexOf(name), s1 = i0 + 1 < ORDER.length ? SHOT_START[ORDER[i0 + 1]] : TOTAL, u = k01(f, s0, s1);
  const extra: string[] = sh?.sepia ? ['sepia'] : [];
  const heads: V3[] = [];
  const pos: Record<string, V3> = {};
  (sh?.cast ?? []).forEach((c, j) => {
    let p: V3 = c.p;
    if (c.walk) { const k = sm(k01(f, s0, s1 - 6)); p = [c.p[0] + (c.walk[0] - c.p[0]) * k, 0, c.p[2] + (c.walk[2] - c.p[2]) * k]; }
    const walking = !!c.walk && f < s1 - 6;
    const sway = walking ? 0 : 0.018 * Math.sin(t * 1.6 + j * 1.9);
    p = [p[0] + sway, 0, p[2] + 0.01 * Math.sin(t * 1.2 + j)];
    pos[c.who] = p;
  });
  (sh?.cast ?? []).forEach((c, j) => {
    const p = pos[c.who], off = (j * 17) % 40;
    const list: [number, any, any][] = [];
    const n = Math.max(1, Math.ceil((s1 - s0) / 48) + 1);
    for (let k = 0; k < n; k++) { const a = c.acts[k % c.acts.length]; list.push([s0 - 12 + (k === 0 ? 0 : k * 48 + off - 24), a[0], a[1]]); }
    let gaze: V3 | 'cam' | undefined;
    if (c.gaze === 'cam') gaze = 'cam'; else if (c.gaze && POINTS[c.gaze]) gaze = POINTS[c.gaze]; else if (c.gaze && pos[c.gaze]) gaze = [pos[c.gaze][0], 1.1, pos[c.gaze][2]];
    const dir = c.walk ? (c.walk[0] < c.p[0] ? -1 : 1) : undefined;
    P.push({who: c.who as any, p, ...seq(f, list), seed: 1.3 + j * 1.7, gaze, dir, bg: c.bg} as PersonP);
    heads.push([p[0], HEAD_Y * (c.who === 'kid' ? 0.66 : 1), p[2]]);
  });
  if (sh?.loc === 'town') townLife(f, P, K);
  autoGaze(P, []);
  void u;
  return {people: P, carts: [], extra, cars: K, meters: [], things: {}, clock: 9.5 + t / 600, nStoryCars: K.length, fx: {wx: {t, cam: [0, 1, 10], loc: sh?.loc ?? 'town', heads, fire: sh?.fire ? 1 : 0}}};
}
export type {V3};
