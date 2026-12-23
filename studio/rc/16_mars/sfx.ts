// SOUND EFFECTS - "Mars without a spacesuit": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'Mars', -4), 'thud', 'his foot lands in the red dust, puff'),
  cut('myth', 'cut to the clapperboard'),
  cue(w('myth', 'Movies', 6), 'stamp', 'the clapperboard snaps shut'),
  cue(w('myth', 'explode', -3), 'boing', 'BOOM? starburst + he recoils'),
  cue(w('myth', "wouldn't", -2), 'stamp', 'red X slams over BOOM?'),
  cut('air', 'cut to the air panel'),
  cue(w('air', 'over', -4), 'slide', 'the bars rise'),
  cue(w('air', 'thinner', -1), 'pop', '100x THINNER'),
  cut('boil', 'cut to the face'),
  cue(w('boil', 'boil', -4), 'pop', 'SPIT BOILS + bubbles'),
  cue(w('boil', 'body', -3), 'ding', '37°C card'),
  cut('black', 'cut to the countdown'),
  cue(w('black', 'about', -2), 'tick', 'countdown starts'),
  cue(w('black', 'black', -4), 'chime_down', 'he slumps, the frame goes black'),
  cut('real', 'cut to the 1966 lab'),
  cue(w('real', 'really', -3), 'stamp', 'TRUE STORY stamp'),
  cue(w('leak', 'leaked', -1), 'boing', 'the hose pops off his suit'),
  cut('bubble', 'cut to the porthole'),
  cue(w('bubble', 'saliva', -2), 'pop', 'SPIT BUBBLED'),
  cue(w('bubble', 'fainted', -3), 'thud', 'he slumps'),
  cut('pump', 'cut to the console'),
  cue(w('pump', 'pumped', -5), 'slide', 'the lever is yanked down'),
  cue(w('pump', 'air', -3), 'ding', 'AIR BACK IN'),
  cut('end', 'cut back to the porthole'),
  cue(w('end', 'was', -4), 'ding', 'HE WAS FINE'),
];
