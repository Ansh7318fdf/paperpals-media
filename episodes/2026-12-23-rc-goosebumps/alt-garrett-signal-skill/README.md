# Goosebumps, remade with the garrett-signal-short skill (not posted)
Same voice (Kokoro am_michael), facts and beats as rc-012 v2, built in that skill's three.js r128 1923-street kit:
flat painted characters (hero in a boater and coat, a lecturer in a cloche hat), one low sun, depth-of-field, snow and breath puffs.
- `src/shot_goose.js` = the kit's SHOT section for this video (merge with the skill's `tools/merge.py` into `kit/kit_base_v6.html`).
  The easel diagram (skin, hairs, muscles, nerve pulses, stem cells, sprouts, mouse) and the street cat are canvas textures redrawn every frame.
- Rendered with the skill's `tools/render_frames.js` (two workers, 689 frames, ~12 min in the sandbox).
- Captions: the skill's `make_captions.py`, patched (`make_captions_split.py`) to split a line that is too wide instead of shrinking it.
- Audio: voice + SFX at 30 % + the v2 scored music bed (FluidR3), ducked 15 dB under the voice; mastered to -14 LUFS. final_check PASS.
