// STAGE - "What if Earth stopped spinning for one second?": who / what is where per frame. Identity timeline: frame f = voice time f / 30.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {SpaceFx, StreetFx} from './spin';
import {CROWD} from './spin_data';
import {SHOT_START} from './timeline';
export {TOTAL, shotAt};
export type Fx = {street: StreetFx; space: SpaceFx};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: Fx};

const F = (s: number) => Math.round(s * 30);
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'space', fly: 'street', speed: 'space', keep: 'space', pole: 'space', strange: 'street', feel: 'space'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
export const STOP = () => w('hook', 'stopped');
export const LAUNCH = () => w('fly', 'flying');
export const FLY_OFF = () => w('keep', 'keep');

/** the hook: the Earth spins fast (3 rad/s), then halts on "stopped" in 4 frames */
function hookSpin(f: number) { const s = STOP(); return f < s ? 3 * f / 30 : 3 * s / 30 + 0.12 * (1 - Math.pow(1 - k01(f, s, s + 4), 2)); }

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], things: Things = {}, t = f / 30, sc = sceneOf(f), extra: string[] = [], name = shotAt(f).name;
  const fx: Fx = {street: {}, space: {spin: t * 1.2}};
  switch (sc) {
    case 'street': {
      if (name === 'fly') {
        const L = LAUNCH();
        CROWD.forEach((c, i) => {
          const tau = Math.max(0, (f - L - (i % 3)) / 30), dx = -(14 * tau + 30 * tau * tau), dy = 1.4 * Math.min(1, tau * 2.5) + 0.25 * Math.sin(tau * 9 + i);
          const list: Act = [[0, 'idle', i % 2 ? 'happy' : 'neutral'], [L - 1, 'cheer', 'shock']];
          P.push({who: c.who as any, p: [c.p[0] + dx, tau > 0 ? dy : 0, c.p[2]], ...seq(f, list), seed: 3 + i * 1.7, gaze: i === 0 && f < L ? 'cam' : undefined});
        });
        fx.street.dust = k01(f, L, L + 24); fx.street.dustAt = CROWD.slice(0, 14).map((c) => c.p);
      } else {   // strange: everyone standing normally, the kid looks around, then shrugs at us
        const sp = w('strange', 'spinning'), fe = w('strange', 'feel');
        CROWD.forEach((c, i) => {
          const hero = i === 0;
          const list: Act = hero ? [[0, 'idle', 'neutral'], [sp - 3, 'lookSide', 'worried'], [fe - 3, 'shrug', 'happy']]
            : [[0, i % 3 ? 'idle' : 'talk', 'happy'], [sp + (i % 6), i % 2 ? 'lookSide' : 'idle', i % 3 ? 'surprised' : 'happy']];
          P.push({who: c.who as any, p: c.p, ...seq(f, list), seed: 3 + i * 1.7, gaze: hero && (f < sp - 3 || f >= fe - 3) ? 'cam' : undefined});
        });
        fx.street.banner = ease(k01(f, sp - 2, sp + 10)); fx.street.bannerText = "YOU'RE SPINNING RIGHT NOW";
      }
      break;
    }
    case 'space': {
      const s = fx.space;
      if (name === 'hook') {
        const st = STOP();
        s.spin = hookSpin(f); s.wobble = k01(f, st, st + 2) * (1 - k01(f, st + 3, st + 16)); s.stop = k01(f, st + 6, st + 13);
      } else if (name === 'speed') {
        s.equator = k01(f, w('speed', 'equator'), w('speed', 'equator') + 9);
        s.speed = k01(f, w('speed', 'over') + 8, w('speed', 'over') + 16);
        const y = w('speed', 'you'); s.rider = k01(f, y, y + 7); s.riderA = -1.3 + 1.2 * (f - y) / 30;
      } else if (name === 'keep') {
        const k0 = SHOT_START.keep, spin0 = 1.2 * k0 / 30, fk = FLY_OFF();
        s.spin = spin0 + 0.1 * (1 - Math.pow(1 - k01(f, k0, k0 + 4), 2)); s.wobble = k01(f, k0, k0 + 2) * (1 - k01(f, k0 + 3, k0 + 16));
        s.equator = 1; s.rider = 1; s.riderA = -1.15; s.riderFly = Math.min(3, Math.max(0, (f - fk) / 30) * (0.6 + Math.max(0, (f - fk) / 30)));
        const sec = (word: string) => (f - w('keep', word)) / 30;
        s.air = sec('air'); s.ocean = sec('oceans'); s.rock = sec('rocks');
      } else if (name === 'pole') {
        const p0 = SHOT_START.pole; s.spin = 1.2 * p0 / 30 + 0.6 * (f - p0) / 30;
        s.pole = k01(f, w('pole', 'North'), w('pole', 'North') + 7); s.poleCard = k01(f, w('pole', 'barely'), w('pole', 'barely') + 8);
      } else if (name === 'feel') {
        const f0 = SHOT_START.feel; s.ring = k01(f, f0 + 5, f0 + 13); s.steady = k01(f, w('feel', 'speed'), w('feel', 'speed') + 8);
        s.sleep = k01(f, w('feel', 'changes'), w('feel', 'changes') + 8); s.zf = Math.max(0, f - w('feel', 'changes')) / 30;
      }
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: K, meters: [], things, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
export type {V3};
