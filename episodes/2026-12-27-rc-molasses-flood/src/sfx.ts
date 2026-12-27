// SOUND EFFECTS - "The Great Molasses Flood": every cue starts on the frame its on-screen event appears;
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'syrup', -3), 'boing', 'DEADLY SYRUP card'),
  cut('burst', 'cut to the tank'),
  cue(w('burst', 'Boston', -3), 'pop', 'BOSTON 1919 card'),
  cue(w('burst', 'burst', -2), 'impact', 'the tank bursts, plates fold out'),
  cut('wave', 'cut to the wave'),
  cue(w('wave', 'taller', -3), 'pop', '25 FEET TALL card'),
  cue(w('wave', '35', -3), 'swish', '35 MPH card + speed lines'),
  cut('leak', 'cut to the leaking tank'),
  cue(w('leak', 'leaked', -3), 'pop_soft', 'LEAKY TANK card'),
  cue(w('leak', 'painted', -3), 'stamp', 'JUST PAINT IT card'),
  cut('study', 'cut to the lab'),
  cue(w('study', '2016', -3), 'pop', 'HARVARD 2016 card'),
  cue(w('study', 'hidden', -3), 'ding', 'HIDDEN KILLER? card'),
  cut('cold', 'cut to the snowy street'),
  cue(w('cold', 'winter', -3), 'chime_down', 'WINTER COLD card, thermometer drops'),
  cue(w('cold', 'thick', -3), 'thud', 'THICK AS GLUE card'),
  cut('summer', 'cut to the summer street'),
  cue(w('summer', 'almost', -3), 'chime_up', 'ALMOST NO ONE card'),
];
