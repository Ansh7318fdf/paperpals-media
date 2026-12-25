// SOUND EFFECTS - "Why hasn't the Leaning Tower of Pisa fallen?": every cue starts on the frame its on-screen event appears;
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
import {QUAKE_T} from './stage';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
const Q = QUAKE_T().map(fr);
export const SFX: Sfx[] = [
  cue(w('hook', '800', -3), 'pop', '800+ YEARS card'),
  cut('why', 'cut to the tower foot'),
  cue(w('why', 'why', -3), 'boing', 'STILL STANDING? card'),
  cut('soil', 'cut to the exhibit'),
  cue(w('soil', 'tipping', -3), 'buzz_wrong', 'the model tips into the mud'),
  cut('shut', 'cut to the piazza'),
  cue(w('shut', 'shut', -3), 'buzz_wrong', 'CLOSED! barriers land'),
  cut('fix', 'cut to the exhibit'),
  cue(w('fix', 'high', -3), 'pop', 'DIG HERE + arrow'),
  cue(w('fix', '40', -3), 'chime_up', '40 CM BACK, the model straightens'),
  cut('twist', 'cut to the piazza'),
  cue(w('twist', 'twist', -3), 'ding', 'THE TWIST card'),
  cue(Q[0], 'thud', 'quake 1 (the lawn rings + camera kick)'),
  cue(w('twist', 'earthquakes', -3), 'pop', '4 BIG QUAKES card'),
  cut('rock', 'cut to the exhibit'),
  cue(w('rock', 'rocking', -3), 'ding', 'STAYS STEADY card'),
  cut('end', 'cut to the golden piazza'),
  cue(w('end', 'keeps', -3), 'chime_up', 'SAVED IT card'),
];
