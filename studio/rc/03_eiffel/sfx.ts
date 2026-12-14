// SOUND EFFECTS - "Eiffel": every cue starts on the frame its on-screen event appears (taken from stage.ts and the scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;   // a word's frame (stage.ts uses frame-rounded word starts)
const w = (shot: string, word: string, df = 0) => fr(T(shot, word)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'Tower', -2), 'pop_soft', 'Lustig snaps into his proud pose in front of the tower'),
  cue(w('paris', 'ugly', -1), 'pop_soft', '"SO UGLY!" placard pops up'),
  cue(w('paris', 'expensive', -1), 'pop', '"TOO EXPENSIVE!" placard pops up'),
  cut('letters', 'cut to the cafe table'),
  cue(w('letters', 'printed'), 'paper', 'the forged ministry letters start piling up on the table'),
  cut('hotel', 'cut to the sidewalk'),
  cue(w('hotel', 'fanciest', -6), 'swish', 'he throws his arms open at the Hotel de Crillon'),
  cut('dealers', 'cut into the suite'),
  cue(w('scrap', 'tower'), 'pop', 'the tower model pops onto the table'),
  cue(w('tons', 'Seven'), 'pop', 'the 7,300 TONS board pops onto the easel'),
  cue(w('tons', 'quiet'), 'stamp', 'CONFIDENTIEL stamp hits the board'),
  cue(w('poisson', 'wanted', -3), 'boing', 'Poisson bounces in his seat, grinning'),
  cut('genius', 'cut to the window corner'),
  cue(w('genius', 'genius', -3), 'pop', 'Lustig\'s eureka pose'),
  cue(w('genius', 'bribe', -2), 'slide', 'the bribe envelope appears on the little table'),
  cue(w('yousee', 'official', -3), 'ding', 'Poisson\'s realisation (eureka pose)', 0.2),
  cue(w('paid', 'paid'), 'cash', 'the first stack of banknotes lands'),
  cue(w('paid', 'full'), 'coins', 'more stacks: the full price'),
  cue(w('paid', 'plus'), 'cash', 'the last stacks: plus the bribe'),
  cut('left', 'cut to the hotel door, days later'),
  cue(w('left', 'cash', -4), 'pop_soft', 'he stops and waves with the suitcase'),
  cut('police', 'cut to Poisson outside the cafe'),
  cue(w('police', 'police', -3), 'boing', 'Poisson\'s guilty shrug at the gendarme'),
  cut('back', 'cut back to the street with the tower'),
  cue(w('back', 'sold'), 'pop', 'the FOR SALE sign pops up'),
  cue(w('back', 'again', -3), 'ding', 'Lustig winks at us', 0.2),
];
