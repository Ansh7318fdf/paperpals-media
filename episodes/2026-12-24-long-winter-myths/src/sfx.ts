// SOUND EFFECTS - "Winter body myths": the 3D track only carries soft whooshes on chapter cuts; every overlay event (cards, stamps,
// numbers, icons) gets its sound from the post step (post/overlays.py writes its own cue list), mixed at 30 % of the voice.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {SHOT_START} from './timeline';
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cut('h01', 'chapter: myth 1'), cut('k01', 'chapter: myth 2'), cut('a01', 'chapter: myth 3'), cut('f01', 'chapter: myth 4'),
  cut('s01', 'chapter: myth 5'), cut('b01', 'chapter: the true one'), cut('n01', 'chapter: the true story'), cut('e01', 'recap'),
];
