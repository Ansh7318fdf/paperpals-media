// SOUND EFFECTS - "What if the Sun vanished?": every cue starts on the frame its on-screen event appears (stage.ts + scene
// cuts); whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const S = (name: string) => SHOT_START[name] / 30;
const cut = (name: string, why: string) => cue(S(name) - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'vanished', -1), 'pop', 'the Sun poofs out'),
  cue(w('hook', 'how', -3), 'pop_soft', 'HOW LONG? card'),
  cut('eight', 'cut to the street'),
  cue(w('eight', 'eight', -3), 'ding', '8 MINUTES'),
  cut('light', 'cut to the board'),
  cue(S('light') + 6 / 30, 'riser', 'the last light starts travelling, the clock runs'),
  cue(w('light', 'us', 2), 'tick', 'the clock stops at 8:20'),
  cut('gravity', 'cut to the orbit'),
  cue(w('gravity', 'gravity', -3), 'pop_soft', 'GRAVITY TOO'),
  cue(w('gravity', 'empty', -3), 'boing', 'EMPTY SPOT + ?'),
  cut('black', 'cut to the street'),
  cue(S('black') + 3 / 30, 'pop', 'the Sun in the sky poofs out'),
  cue(w('black', 'black', -3), 'impact', 'the sky goes black, LIGHTS OUT!'),
  cut('twist', 'cut to the two of them'),
  cue(w('twist', 'twist', -3), 'pop', 'THE TWIST?'),
  cut('moon', 'cut to the low angle'),
  cue(w('moon', 'dark', -3), 'chime_down', 'the Moon goes dark'),
  cut('bounce', 'cut to the board'),
  cue(S('bounce') + 4 / 30, 'swish', 'the light ray shoots to the Moon'),
  cue(w('bounce', 'bouncing', -3), 'click', 'BOUNCED LIGHT'),
  cut('cold', 'cut to the thermometer'),
  cue(w('cold', 'week', -3), 'pop_soft', 'IN A WEEK'),
  cue(w('cold', 'freezer', -4), 'thud', 'the freezer drops in, -18 °C'),
  cut('last', 'cut to the two of them'),
  cue(w('last', 'last', -4), 'pop', 'LAST 8 MINUTES?'),
];
