// STAGE - "What if everyone on Earth jumped at once?": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {SpaceFx, RoomFx, StreetFx} from './jump';
import {CROWD, JUMP_H, NEIGHBOUR} from './jump_data';
export {TOTAL, shotAt};
export type Fx = {street: StreetFx; space: SpaceFx; room: RoomFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'street', air: 'street', orbit: 'space', close: 'space', heavy: 'space', atom: 'space', land: 'street', cancel: 'space', notice: 'space', neighbors: 'room'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
export const LAUNCH = () => w('hook', 'jumped');
export const DROP = () => w('land', 'land') - 4;   // the drop starts 4 frames before "land"; feet touch at DROP + 9

/** jump height: launch on "jumped" (ease-out rise, 10 frames), cartoon hang with a gentle bob, drop on "land" (9 frames, ease-in) */
function jumpY(f: number, i: number) {
  const L = LAUNCH(), D = DROP();
  if (f < L) return 0;
  const up = 1 - Math.pow(1 - k01(f, L, L + 10), 2), bob = (g: number) => 0.07 * Math.sin((g - L) * 0.16 + i * 1.7) * k01(g, L + 10, L + 18);
  if (f < D) return JUMP_H * up + bob(f);
  const d = k01(f, D, D + 9);
  return (JUMP_H + bob(D)) * (1 - d * d);
}

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], things: Things = {}, t = f / 30, sc = sceneOf(f), extra: string[] = [], name = shotAt(f).name;
  const fx: Fx = {street: {}, space: {spin: t * 0.22}, room: {}};
  switch (sc) {
    case 'street': {
      const L = LAUNCH(), T0 = DROP() + 9;
      CROWD.forEach((c, i) => {
        const hero = i === 0;
        const list: Act = [[0, 'bounce', 'happy'], [L - 2, 'cheer', 'happy'], [w('air', 'once') - 2 + (i % 4), 'cheer', i % 3 ? 'happy' : 'surprised'], [T0 - 1, 'idle', 'surprised'],
          [T0 + 8 + (i % 5), i % 2 ? 'shrug' : 'proud', i % 2 ? 'happy' : 'proud']];
        P.push({who: c.who as any, p: [c.p[0], jumpY(f, i), c.p[2]], ...seq(f, list), seed: 3 + i * 1.7, gaze: hero && f < L ? 'cam' : undefined});
      });
      fx.street.banner = ease(k01(f, w('air', 'billion') - 2, w('air', 'billion') + 10));
      fx.street.dust = k01(f, T0, T0 + 24); fx.street.dustAt = CROWD.slice(0, 14).map((c) => c.p);
      break;
    }
    case 'space': {
      const s = fx.space;
      s.wobble = k01(f, w('orbit', 'knock') - 1, w('orbit', 'knock') + 4) * (1 - k01(f, w('close', 'Not') - 2, w('close', 'Not') + 2));
      s.nope = name === 'close' ? k01(f, w('close', 'Not'), w('close', 'Not') + 7) : 0;
      s.seesaw = k01(f, w('heavy', 'Earth'), w('heavy', 'Earth') + 9);
      s.tons = k01(f, w('heavy', 'ten'), w('heavy', 'ten') + 8);
      s.atom = k01(f, w('atom', 'It') + 2, w('atom', 'It') + 11);
      s.atomCard = k01(f, w('atom', 'less'), w('atom', 'less') + 8);
      const frozen = w('cancel', 'Plus') / 30 * 0.22;
      if (name === 'cancel') {
        s.spin = frozen;   // the spin stops while the jumpers stand on it
        s.ring = k01(f, w('cancel', 'spread'), w('cancel', 'spread') + 9);
        s.arrows = k01(f, w('cancel', 'pushes'), w('cancel', 'cancel') + 4);
        s.zero = k01(f, w('cancel', 'cancel'), w('cancel', 'cancel') + 8);
      }
      if (name === 'notice') { s.ring = 1; s.spin = frozen; s.sleep = k01(f, w('notice', 'planet'), w('notice', 'planet') + 8); s.zf = Math.max(0, f - w('notice', 'planet')) / 30; }
      break;
    }
    case 'room': {
      const a = w('neighbors', 'But'), up = w('neighbors', 'neighbors') - 3;
      P.push({who: 'grandma', p: NEIGHBOUR, sit: true, ...seq(f, [[a, 'idle', 'surprised'], [w('neighbors', 'downstairs') - 3, 'shrug', 'angry'], [up, 'point', 'angry']]),
        pointUp: f >= up, gaze: f < up ? [NEIGHBOUR[0], 3.2, NEIGHBOUR[2] + 0.3] : 'cam', sweat: true});
      const r = fx.room;
      r.swing = 1 - 0.5 * k01(f, a, a + 60); r.crack = k01(f, a + 1, a + 7); r.flakes = k01(f, a + 2, a + 50); r.tilt = ease(k01(f, a, a + 4));
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: K, meters: [], things, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
