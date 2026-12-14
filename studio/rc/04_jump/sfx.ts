// SOUND EFFECTS - "Everybody jumps": every cue starts on the frame its on-screen event appears (from stage.ts and the scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0) => fr(T(shot, word)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'jumped'), 'boing', 'the whole crowd leaves the ground at once'),
  cut('air', 'cut to the low wide street shot'),
  cue(w('air', 'billion', -2), 'slide', 'the 8 BILLION banner drops in'),
  cut('orbit', 'cut to space'),
  cue(w('close', 'Not'), 'stamp', 'NOPE stamp slams on'),
  cut('heavy', 'cut to the seesaw'),
  cue(w('heavy', 'Earth', 6), 'thud', 'the Earth end of the seesaw slams down'),
  cue(w('heavy', 'ten'), 'pop', 'the 10 TRILLION card pops up'),
  cut('atom', 'cut to the atom'),
  cue(w('atom', 'less'), 'pop', 'the LESS THAN THIS card pops up'),
  cut('land', 'cut back to the street'),
  cue(w('land', 'land', 5), 'impact', 'everyone lands at once (kick + dust)'),
  cut('cancel', 'cut back to space'),
  cue(w('cancel', 'spread'), 'pop_soft', 'tiny jumpers pop up all around the Earth'),
  cue(w('cancel', 'cancel'), 'pop', 'TOTAL PUSH = ZERO card pops up'),
  cut('neighbors', 'cut to the room downstairs'),
  cue(SHOT_START.neighbors / 30 + 1 / 30, 'thud', 'BANG: the ceiling shakes, the lamp swings, the picture tilts'),
];
