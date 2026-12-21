// SOUND EFFECTS - "Why onions make you cry": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(0.3, 'thud', 'knife chops on the board'),
  cue(w('hook', 'cry', -3), 'paper', 'WHY TEARS? card'),
  cue(w('fight', 'onion', -3), 'boing', 'the onion gets an angry face and hops'),
  cue(w('fight', 'fighting', -3), 'stamp', 'FIGHTING BACK'),
  cut('cell', 'cut to the lab board'),
  cue(w('cell', 'locked', -3), 'click', 'padlock on the enzyme pocket'),
  cue(w('cell', 'sulfur', -3), 'pop', 'SULFUR tag'),
  cue(w('smash', 'knife', -2), 'impact', 'the knife chops through the cell'),
  cue(w('smash', 'gas', -3), 'pop_soft', 'GAS!'),
  cut('eyes', 'back to the table'),
  cue(w('eyes', 'nerves', -3), 'tick', 'NERVES tag'),
  cue(w('eyes', 'tears', -3), 'chime_down', 'TEARS!'),
  cue(w('defense', 'hungry', 2), 'boing', 'the rabbit jumps back from the gas'),
  cue(w('defense', 'defense', -3), 'pop', 'DEFENSE'),
  cue(w('fix', 'The', -2), 'ding', 'THE FIX?'),
  cut('sharp', 'cut to the knife test'),
  cue(w('sharp', 'sharp', -3), 'chime_up', 'SHARP + SLOW'),
  cue(w('sharp', 'fewer', -3), 'pop_soft', 'FEWER DROPS'),
  cue(w('dull', 'dull', -3), 'buzz_wrong', 'DULL KNIFE'),
];
