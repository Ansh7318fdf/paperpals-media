// SOUND EFFECTS - "If Earth stopped spinning": every cue starts on the frame its on-screen event appears (from stage.ts and the scene cuts);
// whooshes start 0.12 s before a cut. Mixed at 30 % of the voice level by src/engine/tools/mix_sfx.py.
import {type Sfx, cue, WHOOSH_LEAD} from '../../engine/audio/sfx_api';
import {T} from '../../engine/core/clock';
import {SHOT_START} from './timeline';
const fr = (s: number) => Math.round(s * 30) / 30;
const w = (shot: string, word: string, df = 0) => fr(T(shot, word)) + df / 30;
const cut = (name: string, why: string) => cue(SHOT_START[name] / 30 - WHOOSH_LEAD, 'whoosh', why);
export const SFX: Sfx[] = [
  cue(w('hook', 'stopped'), 'impact', 'the spinning Earth halts dead (jolt + camera kick)'),
  cue(w('hook', 'stopped', 6), 'stamp', 'STOP! stamp slams on'),
  cut('fly', 'cut to the street'),
  cue(w('fly', 'flying'), 'swish', 'the whole crowd is flung off its feet and flies east'),
  cut('speed', 'cut to space'),
  cue(w('speed', 'equator'), 'chime_up', 'the equator band lights up'),
  cue(w('speed', 'over', 8), 'pop', 'the 1,600+ KM/H card pops up'),
  cue(SHOT_START.keep / 30, 'thud', 'the Earth stops dead (jolt)'),
  cue(w('keep', 'keep'), 'whoosh_soft', 'the rider flies off east'),
  cue(w('keep', 'air'), 'swish', 'air puffs stream off the equator'),
  cue(w('keep', 'rocks'), 'pop_soft', 'rocks tumble off the equator'),
  cue(w('pole', 'barely'), 'pop', 'ALMOST 0 KM/H card pops up'),
  cut('strange', 'cut back to the street'),
  cue(w('strange', 'spinning', -2), 'slide', 'the YOU\'RE SPINNING RIGHT NOW banner drops in'),
  cut('feel', 'cut to space'),
  cue(SHOT_START.feel / 30 + 5 / 30, 'pop_soft', 'people pop up all around the Earth'),
  cue(w('feel', 'speed'), 'pop', 'SAME SPEED card pops up'),
];
