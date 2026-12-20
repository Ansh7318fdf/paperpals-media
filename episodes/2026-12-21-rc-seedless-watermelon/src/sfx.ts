// SOUND EFFECTS - "Seedless watermelons": every cue starts on the frame its on-screen event appears (stage.ts + scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0, n = 1) => fr(T(shot, word, n)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'no', -3), 'stamp', 'NO SEEDS card slams'),
  cue(w('seeds', 'From', -3), 'swish', 'seed packet whips up'),
  cut('two', 'cut to the lab board'),
  cue(w('two', 'sets', -2), 'pop', '2 SETS'),
  cue(w('four', 'Breeders', -3), 'slide', 'bred melon slides in'),
  cue(w('four', 'four', -3), 'pop', '4 SETS'),
  cue(w('three', 'Cross', -2), 'boing', 'the melons cross, X spins'),
  cue(w('three', 'three', -3), 'chime_up', '3 SETS on the new seed'),
  cue(w('split', "can't", -3), 'buzz_wrong', "CAN'T SPLIT"),
  cut('shells', 'back to the street'),
  cue(w('shells', 'soft', -3), 'paper', 'SOFT SHELLS card'),
  cut('pollen', 'cut to the fruit stand'),
  cue(w('pollen', 'pollen', -3), 'chime_up', 'POLLEN + the bee takes off'),
  cue(w('pollen', 'normal', -3), 'pop_soft', 'NORMAL tag'),
  cue(w('neighbor', 'seedy', -3), 'ding', 'SEEDY NEIGHBOR'),
];
