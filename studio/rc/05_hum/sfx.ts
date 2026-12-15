// SOUND EFFECTS - "Hum with your nose pinched": every cue starts on the frame its on-screen event appears (from stage.ts and the scene
// cuts); whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'hum', -2), 'pop_soft', 'humming notes start floating up from his face'),
  cue(w('cant', 'right', -1), 'buzz_wrong', 'the notes fizzle and a red ? pops over his head'),
  cut('why', 'cut to the HOW YOU HUM board'),
  cue(w('why', 'closed'), 'stamp', 'CLOSED stamp slams onto the lips'),
  cue(w('path', 'only'), 'pop', 'ONLY ONE WAY OUT card + green arrow pop on'),
  cue(w('pinch', 'Pinch', 7), 'click', 'the big peg snaps shut on the nose (camera kick)'),
  cue(w('none', 'No'), 'pop', 'NO AIRFLOW row pops in'),
  cue(w('none', 'no', 0, 3), 'pop', 'NO HUM row pops in'),
  cue(w('weird', 'weird', -2), 'ding', 'he lets go of his nose: eureka'),
  cut('study', 'cut to the board'),
  cue(w('study', 'fifteen'), 'pop', '15x MORE NITRIC OXIDE card pops up'),
  cue(w('sinus', 'helps', -2), 'chime_up', 'the sinuses light up'),
  cut('end', 'cut back to the hero'),
  cue(w('end', 'loves', -1), 'pop_soft', 'a heart pops over his nose'),
];
