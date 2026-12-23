// SOUND EFFECTS - "Sugar rush": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(1 / 30, 'boing', 'the boy bounces, candies fly in'),
  cue(w('hook', 'hyper', -4), 'pop', 'SUGAR RUSH? card'),
  cut('test', 'cut to the board'),
  cue(w('test', 'tested', -3), 'ding', 'TESTED!'),
  cue(w('drink', 'sugar-free', -3), 'stamp', 'NO SUGAR label slaps on'),
  cut('told', 'cut to the sidewalk'),
  cue(w('told', 'full', -3), 'boing', 'FULL OF SUGAR! + the mom jolts'),
  cut('rated', 'cut to the meter'),
  cue(w('rated', 'more', -4), 'slide', 'the needle swings to HYPER'),
  cut('watched', 'cut to the mom and boy'),
  cue(w('watched', 'criticized', -2), 'stamp', 'CRITICIZED'),
  cut('zero', 'cut to the cup'),
  cue(w('zero', 'zero', 1), 'stamp', '0 g + ZERO SUGAR'),
  cut('review', 'cut to the studies'),
  cue(w('review', 'twenty-three', -3), 'pop', '23 STUDIES'),
  cue(w('review', 'change', -3), 'chime_down', 'NO CHANGE'),
  cut('end', 'cut to the two of them'),
  cue(w('end', 'mostly', -3), 'ding', 'IN THEIR HEADS'),
];
