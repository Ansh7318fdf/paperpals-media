// SOUND EFFECTS - "How cats purr": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const S = (name: string) => SHOT_START[name] / 30;
const cut = (name: string, why: string) => cue(S(name) - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'purr', -3), 'pop_soft', 'PURR? card'),
  cut('decades', 'cut to the two of them'),
  cue(w('decades', 'explain', -3), 'buzz_wrong', 'NO ANSWER'),
  cut('buzz', 'cut to the cat'),
  cue(w('buzz', '25', -3), 'tick', '25 A SECOND'),
  cut('low', 'cut to the hero jumping'),
  cue(S('low'), 'boing', 'he jumps back, SO LOW!'),
  cut('old', 'cut to the voice box'),
  cue(w('old', 'brain', -4), 'pop', 'the brain pops in'),
  cue(w('old', 'twitches'), 'click', 'spark twitches the folds'),
  cue(w('lab', '2023', -3), 'paper', '2023 TEST'),
  cue(w('lab', 'warm', -2), 'whoosh_soft', 'warm air rises'),
  cue(S('nobrain') + 4 / 30, 'stamp', 'red X, NO BRAIN'),
  cue(w('nobrain', 'purred', -2), 'chime_up', 'IT PURRED!'),
  cue(w('pads', 'soft', -4), 'pop', 'soft pads pop in'),
  cut('twist', 'cut to the two of them'),
  cut('hurt', 'cut to the hurt cat'),
  cue(w('hurt', 'when', -3), 'pop_soft', 'STRESSED'),
  cue(w('hurt', 'hurt', -2), 'thud', 'OR HURT'),
];
