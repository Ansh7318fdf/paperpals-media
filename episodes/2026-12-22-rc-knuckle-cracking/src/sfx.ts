// SOUND EFFECTS - "Knuckle cracking": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(4 / 30, 'click', 'first knuckle crack: POP!'),
  cue(w('hook', 'arthritis', -3), 'stamp', 'MYTH!'),
  cue(w('proof', 'fifty', -3), 'paper', '50 YEARS card'),
  cut('left', 'cut to the board'),
  cue(w('left', 'cracked', -2), 'pop', 'POP! on the left knuckles'),
  cue(w('left', 'twice', -3), 'pop_soft', '2x A DAY'),
  cue(w('right', 'not', -2), 'buzz_wrong', 'red NO sign drops on the right hand'),
  cue(w('result', 'No', -3), 'ding', 'green check, left hand'),
  cue(w('result', 'arthritis', -3), 'chime_up', 'NO ARTHRITIS'),
  cut('pop', 'cut to the hero'),
  cue(w('pop', 'bones', -9), 'swish', 'in-shot whip to the joint'),
  cue(w('pop', 'grinding', -1), 'stamp', 'red X + NOT BONES'),
  cue(w('bubble', 'bubble', -3), 'pop', 'the gas bubble swells'),
  cue(w('bubble', 'fluid', -3), 'pop_soft', 'FLUID label'),
  cut('end', 'cut to the hero'),
  cue(w('end', 'Ig', -4), 'chime_up', 'trophy appears, IG NOBEL PRIZE'),
];
