// SOUND EFFECTS - "How did Egyptians move giant statues? Wet sand.": every cue starts on the frame its on-screen event appears;
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(3 / 30, 'pop', '4,000 YEARS OLD card'),
  cue(w('hook', 'trick', -3), 'ding', 'SECRET TRICK?'),
  cut('pour', 'cut to the desert'),
  cue(w('pour', 'water', -3), 'pop', 'WATER! card + water stream'),
  cut('ritual', 'cut to the Egyptologist'),
  cue(w('ritual', 'ritual', -3), 'boing', 'JUST A RITUAL? + shrug'),
  cut('test', 'cut to the lab'),
  cue(w('test', '2014', -3), 'paper', '2014 TEST card'),
  cut('dry', 'cut to the haulers'),
  cue(w('dry', 'dry', -3), 'pop', 'DRY SAND'),
  cue(w('dry', 'pile', -2), 'buzz_wrong', 'STUCK! the pile of sand'),
  cut('wet', 'cut to the water'),
  cue(w('wet', 'firm', -3), 'ding', 'FIRM! the sled glides'),
  cut('half', 'cut to the dial'),
  cue(w('half', 'half', -3), 'chime_up', 'HALF THE FORCE'),
  cut('end', 'cut to the four haulers'),
  cue(w('end', 'workers', -3), 'pop', 'HALF THE CREW'),
  cue(w('end', 'Same', -3), 'chime_up', 'SAME STATUE'),
];
