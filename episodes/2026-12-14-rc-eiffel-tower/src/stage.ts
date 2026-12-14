// STAGE - "The man who sold the Eiffel Tower" (Paris 1925): who / what is where per frame. Identity timeline: frame f = voice time f / 30.
// Scenes are grouped by LOCATION (a scene spans several beats) so poses cross-fade inside one continuous camera take.
import {TOTAL, shotAt, T, type V3} from '../../engine/core/clock';
import {autoGaze, pathAt, type Key} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import type {ParisFx} from './paris';
import {TOWER, CAFE_TABLE, HOTEL_DOOR, HOOK_SPOT, DEALER_X, DEALER_Z, LUSTIG_TALK, EASEL, SIDE_TABLE, PRIVATE_L, PRIVATE_P, TABLE} from './paris_data';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number; fx: ParisFx};

const F = (s: number) => Math.round(s * 30);
/** frame at which word n of `word` in beat `shot` starts */
const w = (shot: string, word: string, n = 1) => F(T(shot, word, n));
const k01 = (f: number, a: number, b: number) => Math.min(1, Math.max(0, (f - a) / Math.max(1, b - a)));
const ease = (t: number) => t * t * (3 - 2 * t);
type Act = Parameters<typeof seq>[1];

const BEAT_SCENE: Record<string, string> = {hook: 'street1', paris: 'street1', letters: 'cafe', hotel: 'hotel', dealers: 'suite', scrap: 'suite', tons: 'suite', poisson: 'suite', sus: 'suite',
  genius: 'window', yousee: 'window', paid: 'window', left: 'left', police: 'police', back: 'back'};
const sceneOf = (f: number) => BEAT_SCENE[shotAt(f).name];
const TOWER_LOOK: V3 = [TOWER[0], 30, TOWER[2]];
const DEALERS = ['shopper2', 'rancher', 'man', 'magee', 'goldman', 'youngman'] as const;   // magee = André Poisson
const POISSON_I = 3;

/** background life on the street: two passers-by on the far sidewalk, one on the near sidewalk west of the action */
function streetLife(f: number, P: PersonP[]) {
  const a = 44 - ((f * 0.042) % 70), b = ((f * 0.038 + 20) % 70) - 26;
  P.push({who: 'youngwoman', p: [a, 0, 19.6], act: 'walk', bg: true});
  P.push({who: 'shopper', p: [b, 0, 20.6], act: 'walk', bg: true});
}
const parked = (K: CarP[]) => K.push({p: [20.25, 0, 9.45], ry: Math.PI, col: '#2f4f6a'}, {p: [11.25, 0, 9.45], ry: Math.PI, col: '#a8443a'}, {p: [-15.75, 0, 9.45], ry: Math.PI, col: '#3f6a4a'});

export function stage(f: number): Stage {
  const P: PersonP[] = [], K: CarP[] = [], fx: ParisFx = {}, things: Things = {}, t = f / 30, sc = sceneOf(f), extra: string[] = [];
  const L = (p: V3, list: Act, o: Partial<PersonP> = {}) => P.push({who: 'preacher', p, ...seq(f, list), ...o});   // Lustig
  const street = sc === 'street1' || sc === 'cafe' || sc === 'hotel' || sc === 'left' || sc === 'police' || sc === 'back';
  if (street) { parked(K); streetLife(f, P); things.table = {p: CAFE_TABLE, chairs: [0, 2]}; }
  switch (sc) {
    case 'street1': {   // the hook: Lustig presents the tower at the end of the street; then two Parisians complain about it
      L(HOOK_SPOT, [[0, 'present', 'smug'], [w('hook', 'Tower') - 2, 'proud', 'grin'], [w('hook', 'didn\'t') - 3, 'shrug', 'smirk'], [w('paris', 'Paris') - 4, 'idle', 'smirk'], [w('paris', 'fix') - 4, 'cross', 'smug']],
        {gaze: t < 1.0 ? TOWER_LOOK : t < 3.2 ? 'cam' : [22.4, 1.5, 7.3]});
      const g1: V3 = [22.4, 0, 7.3], g2: V3 = [21.1, 0, 7.8];
      if (f >= w('paris', 'Paris') - 18) {
        P.push({who: 'grandma', p: g1, ...seq(f, [[0, 'idle', 'neutral'], [w('paris', 'tower') - 3, 'point', 'angry'], [w('paris', 'ugly') - 2, 'shrug', 'angry'], [w('paris', 'expensive') - 3, 'slump', 'tired']]), gaze: TOWER_LOOK});
        P.push({who: 'goldman', p: g2, ...seq(f, [[0, 'idle', 'neutral'], [w('paris', 'rusty') - 3, 'cross', 'angry'], [w('paris', 'expensive') - 4, 'point', 'rage']]), gaze: TOWER_LOOK});
        const pl1 = k01(f, w('paris', 'ugly') - 1, w('paris', 'ugly') + 6), pl2 = k01(f, w('paris', 'expensive') - 1, w('paris', 'expensive') + 6);
        things.placards = [];
        if (pl1 > 0) things.placards.push({p: [g1[0] + 0.32, 1.75 + 0.35 * ease(pl1), g1[2] + 0.1], text: 'SO UGLY!'});
        if (pl2 > 0) things.placards.push({p: [g2[0] - 0.3, 1.85 + 0.35 * ease(pl2), g2[2] + 0.1], text: 'TOO EXPENSIVE!'});
      }
      fx.rust = ease(k01(f, w('paris', 'rusty') - 2, w('paris', 'rusty') + 12)) * (1 - k01(f, w('paris', 'fix') + 12, w('paris', 'fix') + 20));
      break;
    }
    case 'cafe': {   // at the cafe table he forges the ministry letters
      const [cx, , cz] = CAFE_TABLE;
      L([cx, 0, cz - 0.75], [[F(9.28), 'think', 'smirk'], [w('letters', 'Victor') - 3, 'proud', 'smug'], [w('letters', 'printed') - 3, 'talk', 'smirk'], [w('letters', 'letters') - 2, 'present', 'grin']],
        {sit: true, gaze: t > 10.3 && t < 11.3 ? 'cam' : [cx, 0.78, cz]});
      fx.letters = k01(f, w('letters', 'printed'), w('letters', 'letters') + 6);
      break;
    }
    case 'hotel': {   // he walks along the sidewalk to the Hotel de Crillon and admires it
      const [cx, , cz] = CAFE_TABLE, d0 = F(13.04), keys: Key[] = [[d0, cx + 0.95, cz - 0.55], [w('hotel', 'fanciest') - 6, HOTEL_DOOR[0] - 1.3, HOTEL_DOOR[2] + 1.0]];
      const [x, z] = pathAt(keys, f), walking = f < keys[1][0];
      fx.letters = 1;
      L([x, 0, z], [[d0, 'walk', 'happy'], [keys[1][0], 'present', 'grin']], walking ? {} : {gaze: [HOTEL_DOOR[0], 4.5, HOTEL_DOOR[2]]});
      break;
    }
    case 'suite': {   // the secret meeting: six dealers seated behind the long table, Lustig at its west end
      const sus = w('sus', 'suspicious');
      DEALERS.forEach((who, i) => {
        const pois = i === POISSON_I;
        const list: Act = pois ? [[0, 'idle', 'neutral'], [w('scrap', 'selling') - 2, 'idle', 'surprised'], [w('tons', 'tons') - 2, 'proud', 'grin'], [w('poisson', 'wanted') - 3, 'bounce', 'grin'], [sus - 6, 'think', 'worried']]
          : [[0, 'idle', 'neutral'], [w('scrap', 'selling') - 2 + i, 'idle', 'surprised'], [w('tons', 'tons') - 2 + i, 'idle', 'grin'], [w('poisson', 'One') + i, 'idle', 'smirk']];
        P.push({who: who as any, p: [DEALER_X[i], 0, DEALER_Z], sit: true, ...seq(f, list), gaze: pois && f >= sus - 6 ? [LUSTIG_TALK[0], 1.6, LUSTIG_TALK[2]] : undefined});
      });
      L(LUSTIG_TALK, [[0, 'present', 'happy'], [w('dealers', 'secret') - 3, 'lookSide', 'smirk'], [w('scrap', 'government') - 3, 'talk', 'proud'], [w('scrap', 'tower') - 3, 'point', 'grin'],
        [w('tons', 'Seven') - 3, 'present', 'proud'], [w('tons', 'keep') - 3, 'point', 'smirk'], [w('poisson', 'Poisson') - 3, 'idle', 'smug']],
        {gaze: t < w('tons', 'Seven') / 30 ? [TABLE[0], 1.2, TABLE[2] - 0.6] : t < w('tons', 'keep') / 30 ? [EASEL[0], 1.3, EASEL[2]] : [DEALER_X[POISSON_I], 1.3, DEALER_Z]});
      fx.model = k01(f, w('scrap', 'tower'), w('scrap', 'tower') + 9);
      fx.tons = k01(f, w('tons', 'Seven'), w('tons', 'Seven') + 9);
      fx.secret = f >= w('tons', 'quiet') ? 1 : 0;
      break;
    }
    case 'window': {   // the private talk by the window: the bribe, then the payment on the little round table
      const g = F(30.4);
      L(PRIVATE_L, [[g, 'idle', 'smirk'], [w('genius', 'genius') - 3, 'eureka', 'grin'], [w('genius', 'asked') - 3, 'present', 'smug'], [w('yousee', 'greedy') - 3, 'cross', 'smug'],
        [w('paid', 'paid') - 2, 'idle', 'happy'], [w('paid', 'bribe') - 3, 'wink', 'wink']],
        {gaze: f >= w('paid', 'bribe') - 3 ? 'cam' : [PRIVATE_P[0], 1.55, PRIVATE_P[2]]});
      P.push({who: 'magee', p: PRIVATE_P, ...seq(f, [[g, 'think', 'worried'], [w('genius', 'bribe') - 2, 'idle', 'surprised'], [w('yousee', 'figured') - 3, 'think', 'neutral'], [w('yousee', 'official') - 3, 'eureka', 'happy'],
        [w('paid', 'paid') - 4, 'present', 'proud'], [w('paid', 'plus') - 2, 'proud', 'happy']]), gaze: [PRIVATE_L[0], 1.55, PRIVATE_L[2]]});
      fx.model = 1; fx.tons = 1; fx.secret = 1;
      fx.bribe = k01(f, w('genius', 'bribe') - 2, w('genius', 'bribe') + 7);
      fx.cash = Math.min(1, 0.35 * k01(f, w('paid', 'paid'), w('paid', 'paid') + 6) + 0.35 * k01(f, w('paid', 'full'), w('paid', 'full') + 6) + 0.3 * k01(f, w('paid', 'plus'), w('paid', 'plus') + 6));
      fx.cashX = 0.3 * ease(k01(f, w('paid', 'bribe'), w('paid', 'bribe') + 14));
      break;
    }
    case 'left': {   // days later: out of the hotel door with a suitcase full of cash, a cheerful walk west, a wave
      const a = F(41.84), keys: Key[] = [[a, HOTEL_DOOR[0] - 0.2, HOTEL_DOOR[2] + 0.5], [w('left', 'cash') - 4, 37.2, 7.4]];
      const [x, z] = pathAt(keys, f), walking = f < keys[1][0];
      L([x, 0, z], [[a, 'walk', 'happy'], [keys[1][0], 'wave', 'grin']], walking ? {} : {gaze: 'cam'});
      fx.suitcase = {p: [x + 0.34, 0.42, z + 0.08]};
      break;
    }
    case 'police': {   // Poisson outside the cafe; a gendarme strolls past and he hides his shame
      const a = F(45.28), cp: Key[] = [[a, 27.2, 7.7], [w('police', 'embarrassed') + 6, 30.8, 7.7]], [x, z] = pathAt(cp, f);
      P.push({who: 'magee', p: [32.3, 0, 6.6], ...seq(f, [[a, 'slump', 'sad'], [w('police', 'embarrassed') - 3, 'lookSide', 'worried'], [w('police', 'police') - 3, 'shrug', 'fake']]),
        gaze: f < w('police', 'embarrassed') - 3 ? 'cam' : [x, 1.6, z], sweat: f >= w('police', 'embarrassed')});
      P.push({who: 'cop', p: [x, 0, z], ...seq(f, [[a, 'walk', 'neutral'], [cp[1][0], 'idle', 'neutral']]), gaze: f >= cp[1][0] ? [32.3, 1.6, 6.6] : undefined});
      break;
    }
    case 'back': {   // months later: the same spot, a new buyer, the same tower, a FOR SALE sign
      L(HOOK_SPOT, [[F(48.64), 'present', 'smug'], [w('back', 'came') - 3, 'proud', 'grin'], [w('back', 'sold') - 3, 'present', 'grin'], [w('back', 'again') - 3, 'wink', 'wink']],
        {gaze: f >= w('back', 'again') - 3 ? 'cam' : f >= w('back', 'sold') - 3 ? TOWER_LOOK : [26.9, 1.6, 6.6]});
      P.push({who: 'rancher', p: [26.9, 0, 6.6], ...seq(f, [[F(48.64), 'idle', 'happy'], [w('back', 'sold') - 2, 'bounce', 'grin']]), gaze: TOWER_LOOK});
      const s = k01(f, w('back', 'sold'), w('back', 'sold') + 7);
      if (s > 0) things.placards = [{p: [HOOK_SPOT[0] + 0.15, 1.6 + 0.3 * ease(s), HOOK_SPOT[2] - 0.4], text: 'FOR SALE', tilt: 0.06}];
      break;
    }
  }
  autoGaze(P, []);
  return {people: P, carts: [], extra, cars: K, meters: [], things, clock: 10 + t / 120, nStoryCars: K.length, fx};
}
