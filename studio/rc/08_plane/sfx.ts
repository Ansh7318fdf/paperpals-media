// SOUND EFFECTS - "Why airplane food tastes bland": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'bland', -2), 'stamp', 'BLAND stamp slams on the tray'),
  cue(w('chef', "chef's", -3), 'ding', 'NOT THE CHEF\'S FAULT plaque pops'),
  cut('air', 'swing to the window'),
  cue(w('air', 'dry', -2), 'pop', 'SUPER DRY tag pops'),
  cue(w('air', 'thin', -2), 'pop_soft', 'THIN AIR tag pops'),
  cue(w('nose', 'dries', -1), 'swish', 'dusty puffs + DRY NOSE'),
  cue(w('salt', 'salty', -2), 'pop', 'SALT meter appears'),
  cue(w('salt', 'weaker', -6), 'chime_down', 'SALT meter drops 30 %'),
  cue(w('sweet', 'fades', -2), 'chime_down', 'SWEET meter fades, cake goes grey'),
  cut('roar', 'cut to the window with the engine'),
  cue(w('roar', 'roar'), 'impact', 'everyone jolts, 85 dB badge'),
  cue(w('noise', 'dulls', -2), 'chime_down', 'SWEET meter drops'),
  cue(w('umami', 'boosts', -2), 'chime_up', 'UMAMI meter shoots up'),
  cut('tomato', 'cut to the tray'),
  cue(w('tomato', 'tomato', -2), 'pop', 'tomato juice + beer pop onto the tray'),
  cue(w('tomato', 'beer', -2), 'ding', '"=" sign between the glasses'),
  cue(w('end', 'try', -2), 'pop_soft', 'TRY ONE! + wink'),
];
