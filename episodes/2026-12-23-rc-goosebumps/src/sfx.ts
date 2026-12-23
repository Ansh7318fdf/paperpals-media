// SOUND EFFECTS - "Goosebumps": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(2 / 30, 'pop_soft', 'GOOSEBUMPS card'),
  cue(w('hook', 'fur', -3), 'stamp', 'NO FUR!'),
  cut('muscle', 'cut to the board'),
  cue(w('muscle', 'tiny', -3), 'pop', 'tiny muscles + TINY MUSCLE'),
  cut('scared', 'cut to the hero jumping'),
  cue(SHOT_START.scared / 30, 'boing', 'he jumps back, SCARED?'),
  cut('pull', 'cut back to the board'),
  cue(w('pull', 'straight', -3), 'ding', 'HAIR UP!'),
  cue(SHOT_START.fur / 30 + 1 / 30, 'slide', 'the cat slides in'),
  cue(w('cat', 'bigger', -4), 'boing', 'the cat puffs up'),
  cut('you', 'cut to the hero'),
  cue(w('you', 'barely', -3), 'chime_down', 'BARELY HELPS'),
  cue(w('twist', 'not', -3), 'stamp', 'NOT USELESS!'),
  cut('hair', 'cut to the board'),
  cue(w('hair', 'Harvard', -3), 'paper', 'HARVARD 2020'),
  cue(SHOT_START.nerve / 30 - WHOOSH_LEAD, 'whoosh_soft', 'swipe up to the skin'),
  cue(w('nerve', 'wakes', -3), 'pop', 'stem cells pop awake'),
  cue(w('nerve', 'grow', -3), 'chime_up', 'new hair sprouts, NEW HAIR!'),
];
