// SOUND EFFECTS - "The giant steel ball inside Taipei 101": every cue starts on the frame its on-screen event appears;
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'giant', -3), 'pop', 'x-ray window opens on the tower'),
  cue(w('hook', 'ball', -3), 'boing', 'GIANT BALL? card'),
  cut('save', 'cut to the deck'),
  cue(w('save', 'save', -3), 'chime_up', 'SAVES IT card'),
  cut('city', 'cut to the plaza'),
  cue(w('city', '508', -3), 'pop', '508 METERS card'),
  cue(w('city', 'typhoon', -3), 'swish', 'TYPHOONS card, the storm rolls in'),
  cut('ball', 'cut to the deck'),
  cue(w('ball', 'hung', 10), 'thud', 'the ball lands on its cables'),
  cue(w('ball', '660-tonne', -3), 'pop', '660 TONNES card'),
  cut('swing', 'cut to the tower top'),
  cue(w('swing', 'wind', -3), 'slide', 'WIND arrow slides in'),
  cue(w('swing', 'swings', -3), 'slide', 'BALL arrow slides in'),
  cut('less', 'cut to the deck'),
  cue(w('less', '40', -3), 'ding', '40% LESS card'),
  cut('record', 'cut to the stormy deck'),
  cue(w('record', 'typhoon', -3), 'pop', 'ruler appears'),
  cue(w('record', 'meter', -3), 'impact', '1 METER! card'),
  cut('end', 'cut to the visitors'),
  cue(w('end', 'would', 4), 'boing', 'WOULD YOU? card'),
];
