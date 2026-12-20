// SOUND EFFECTS - "Swallowed gum": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'swallowed', -2), 'boing', 'he gulps the gum (hop)'),
  cue(w('seven', 'seven', -3), 'paper', '7 YEARS? card drops in'),
  cue(w('myth', 'Nope', -2), 'stamp', 'MYTH! slams'),
  cut('sugar', 'cut to the chart'),
  cue(w('sugar', 'breaks', -2), 'chime_up', 'sugar sparkles fly off'),
  cue(w('base', "can't", -3), 'buzz_wrong', "CAN'T DIGEST pill"),
  cue(w('corn', 'corn', -4), 'pop_soft', 'LIKE CORN tag'),
  cue(w('hours', 'forty', -3), 'tick', '40 HOURS clock pops'),
  cue(w('hours', 'comes', 4), 'pop', 'the gum pops out of the chart'),
  cue(w('hours', 'Whole', -3), 'ding', 'WHOLE! tag'),
  cut('catch', 'back to the street'),
  cue(w('catch', 'every', -3), 'slide', 'EVERY DAY? card + packs piling up'),
  cut('clump', 'cut to the chart'),
  cue(w('clump', 'blockage', -3), 'impact', 'BLOCKAGE + red ring'),
  cue(w('spit', 'spit', -2), 'swish', 'he spits the gum'),
  cue(w('spit', 'spit', 12), 'thud', 'gum lands in the bin'),
];
