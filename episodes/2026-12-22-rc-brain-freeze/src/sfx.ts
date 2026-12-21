// SOUND EFFECTS - "Brain freeze": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'freeze', -2), 'impact', 'brain freeze hits: hand to forehead, pain burst'),
  cue(w('hook', 'Brain', 4), 'paper', 'BRAIN FREEZE? card'),
  cue(w('mouth', 'already', -3), 'pop', 'arrow to her mouth'),
  cut('cold', 'cut to the lab board'),
  cue(w('cold', 'roof', -3), 'chime_down', 'roof of the mouth turns icy, ROOF OF MOUTH'),
  cue(w('squeeze', 'squeeze', -3), 'click', 'SQUEEZE: the vessel narrows'),
  cue(w('rush', 'rushes', -4), 'stamp', 'BLOOD RUSH!'),
  cue(w('nerve', 'rush', -3), 'pop_soft', 'pain burst on the forehead'),
  cut('blame', 'cut to the hero'),
  cue(w('blame', 'forehead', -3), 'buzz_wrong', 'FOREHEAD?!'),
  cue(w('fix', 'The', -2), 'ding', 'THE FIX'),
  cut('tongue', 'cut to the board'),
  cue(w('tongue', 'tongue', -3), 'chime_up', 'TONGUE UP: the tongue presses the roof'),
  cue(w('end', 'fades', -3), 'pop', 'PAIN FADES'),
];
