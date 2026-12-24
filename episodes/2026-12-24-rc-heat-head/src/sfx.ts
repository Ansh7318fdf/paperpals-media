// SOUND EFFECTS - "Do you lose most of your heat through your head?": every cue starts on the frame its on-screen event appears;
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(3 / 30, 'pop', 'HAT ON! card'),
  cue(w('hook', 'head', -3), 'ding', 'MOST HEAT? + heat arrows'),
  cut('army', 'cut to the sergeant'),
  cue(SHOT_START.army / 30 + 2 / 30, 'paper', 'the ARMY MANUAL drops in'),
  cue(w('army', '45%', -2), 'stamp', '45% stamp'),
  cut('test', 'cut to the cold test'),
  cue(w('test', 'arctic', -3), 'pop', 'ARCTIC SUIT'),
  cut('only', 'cut to his head'),
  cue(w('only', 'only', -2), 'pop', 'HEAD ONLY'),
  cut('ofc', 'cut back'),
  cue(w('ofc', 'course', -2), 'stamp', 'BAD TEST stamp'),
  cut('real', 'back to today'),
  cue(w('real', '10%', -3), 'ding', 'ABOUT 10%'),
  cue(w('skin', 'skin', -3), 'pop', 'ANY BARE SKIN'),
  cut('pants', 'whip to the no-pants guy'),
  cue(w('pants', 'pants', -3), 'boing', 'NO PANTS?'),
  cut('end', 'pull back to both'),
  cue(SHOT_START.end / 30 + 1 / 30, 'buzz_wrong', 'WAY COLDER'),
  cue(w('end', 'hat', -3), 'chime_up', 'NO HAT: OK'),
];
