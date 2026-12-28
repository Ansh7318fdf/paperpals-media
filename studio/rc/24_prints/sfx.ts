// SOUND EFFECTS - "Why do we have fingerprints?": every cue starts on the frame its on-screen event appears (stage.ts + scene
// cuts); whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const S = (name: string) => SHOT_START[name] / 30;
const cut = (name: string, why: string) => cue(S(name) - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(2 / 30, 'swish', 'the magnifier glides in'),
  cue(w('hook', 'grip', -3), 'pop_soft', 'FOR GRIP? card'),
  cue(w('hook', 'grip', 9), 'stamp', 'red X slams on the card'),
  cut('tested', 'cut to the two of them'),
  cue(w('tested', 'tested', -3), 'pop', 'TESTED IT!'),
  cut('lab', 'cut to the lab rig'),
  cue(w('lab', 'slid', -2), 'slide', 'the plastic starts sliding'),
  cue(w('lab', 'measured', -4), 'tick', 'the grip meter pops up'),
  cue(S('less') + 1 / 30, 'pop', 'the zoom bubble pops in'),
  cue(w('less', 'less', -3), 'click', 'LESS CONTACT'),
  cue(w('less', 'weaker', -4), 'chime_down', 'needle drops, WEAKER GRIP'),
  cut('why', 'cut to the two of them'),
  cue(w('why', 'why', -3), 'boing', 'SO WHY? (he shrugs)'),
  cut('fake', 'cut to the fake finger rig'),
  cue(w('fake', 'fake', -3), 'thud', 'the fake fingertip drops in'),
  cue(w('buzz', 'much', -3), 'riser', 'the wave swells, MUCH STRONGER'),
  cut('feel', 'pull back'),
  cue(w('feel', 'feel', -3), 'ding', 'FEEL TEXTURE'),
  cut('twist', 'cut to the two of them'),
  cue(w('twist', 'twist', -3), 'pop', 'THE TWIST?'),
  cut('koala', 'cut to the board'),
  cue(w('koala', 'almost', -4), 'impact', '= and ALMOST IDENTICAL'),
];
