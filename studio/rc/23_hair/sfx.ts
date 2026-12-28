// SOUND EFFECTS - "What if you never cut your hair?": every cue starts on the frame its on-screen event appears (stage.ts + scene
// cuts); whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const S = (name: string) => SHOT_START[name] / 30;
const cut = (name: string, why: string) => cue(S(name) - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(0.07, 'swish', 'the hair starts growing (time-lapse)'),
  cue(w('hook', 'cut', -3), 'pop_soft', 'NEVER CUT? card'),
  cut('floor', 'tilt down to the floor'),
  cut('nope', 'cut to the two of them'),
  cue(w('nope', 'nope', -3), 'buzz_wrong', 'NOPE!'),
  cut('grow', 'cut to the ruler'),
  cue(w('grow', 'centimeter', -3), 'tick', '1 CM A MONTH'),
  cue(S('years') + 1 / 30, 'pop', 'the zoom bubble pops in'),
  cue(w('cycle', 'stops', -3), 'click', 'STOPS'),
  cue(w('cycle', 'new', -3), 'chime_up', 'NEW ONE!'),
  cut('max', 'pull back to the figure'),
  cue(w('max', 'three', -4), 'stamp', 'red 3 FT mark'),
  cue(S('some'), 'boing', 'he jumps back'),
  cut('record', 'back to the board'),
  cue(w('record', 'record', -3), 'ding', 'THE RECORD'),
  cue(w('china', '31', -3), 'pop', '31 YEARS'),
  cut('length', 'wide shot of the sidewalk'),
  cue(w('length', 'five', -3), 'impact', '5.6 METERS!'),
];
