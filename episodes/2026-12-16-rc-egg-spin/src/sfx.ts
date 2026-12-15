// SOUND EFFECTS - "Raw or boiled egg": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(2 / 30, 'pop_soft', 'a red ? pops over egg A'),
  cue(w('hook', 'boiled', -2), 'pop_soft', 'a blue ? pops over egg B'),
  cue(w('ask', 'cracking'), 'stamp', 'NO CRACKING! stamp slams on'),
  cut('spin', 'cut to the eggs from above as they spin up'),
  cue(w('tap', 'tap', 2), 'click', 'the finger taps egg A to a stop'),
  cue(w('tap', 'stop', 1), 'click', 'the finger stops egg B'),
  cue(w('still', 'dead', -2), 'pop', 'STOPPED tag pops over egg A'),
  cue(w('again', 'again', -2), 'ding', 'SPINNING AGAIN! card pops over egg B'),
  cue(w('why', 'Why', -1), 'buzz_wrong', 'a red ? pops over the hero'),
  cue(w('inside', 'liquid', -2), 'chime_up', 'egg B turns see-through: the swirling yolk'),
  cue(w('drag', 'drags', -2), 'pop', 'orange swirl arrows appear'),
  cut('raw', 'cut back to the hero'),
  cue(w('raw', 'raw', -2), 'pop', 'RAW tag pops'),
  cue(w('twist', 'spin'), 'whoosh', 'egg A whirls up really fast'),
  cue(w('stand', 'end', -2), 'ding', 'egg A is up on its end; the 2002 card pops'),
  cue(w('end', 'Try', -2), 'pop_soft', 'the hero winks'),
];
