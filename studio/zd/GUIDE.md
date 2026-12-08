# Hidden Planet: 3D "what if" Shorts (zach-d-films style), Ansh's choice from 8 Dec 2026

Every new Hidden Planet video uses the **zach-d-films** skill: procedural 3D cartoon people and props, slow-motion
impacts, the red force ripple, quick cuts, and 1-3 word captions. The format is a "what if" question, a misconception,
a "But" twist, building examples, then a payoff.

**Voice:** the best FREE voice (Ansh chose it over paid credits): Kokoro `am_michael` at speed **1.06** (slower than the default = more
natural), then `bash studio/zd/master_voice.sh` (EQ, compression, de-ess, slight room). Never use paid voice credits.

## Setup (every run)
```bash
SKILL_DIR=<folder of the zach-d-films SKILL.md>
KIT=$HOME/.cache/zach-d-films-kit
{ [ -f "$KIT/env.sh" ] && [ -d "$KIT/models" ]; } || bash "$SKILL_DIR/setup/setup.sh" "$KIT" --voice
. "$KIT/env.sh"
P=/home/claude/zd-<slug>; cp -R "$SKILL_DIR/engine" $P && ln -s "$KIT/node_modules" $P/node_modules
cp studio/zd/overlay2/{main.js,human.js,materials.js,city.js,ocean.js} $P/src/ && cp studio/zd/overlay2/{index.html,render.mjs} $P/
# PRO ENGINE (8 Dec): 900x1600 render, cinematic grade (teal/orange, contrast, chromatic aberration, vignette), zoom-punch + white flash
# on every cut, uppercase pop-in captions with *keyword* highlights in yellow, CALLOUTS overlay (export const CALLOUTS =
# [[t0, t1, 'text' or (localT)=>'text', x%, y%, 'big|red|green|white|ghost']]; use counters for numbers), 'casual' and 'diver' outfits,
# city.js (tower, city, penny, pen, leaf, sidewalk), ocean.js (seaStage, shark, bubbles).
```
No GPU in the cloud: about 1.2 s per frame (about 20 min for a 32 s short). Check stills before rendering.

## Steps
1. **Topic:** ANY interesting science / "what if" / myth question (Ansh, 8 Dec: "we can create anything"), with a real, checked answer.
   Every video must be on a DIFFERENT subject from the previous ones (check HP_LOG.md): rotate physics, space, body, animals, ocean, history, tech. Examples: "Could you outswim a shark?", "What if you fell into the Mariana Trench?", "Could a
   swordfish stab through a boat?", "Would a bulletproof vest stop an orca bite?". Research every number with 2+ reliable sources.
2. **Script:** 75-90 words, 8 sentences: hook question, "Some people think…", "But…", 2-3 building facts, mechanism, payoff.
   Spell numbers as words for the voice ("one point eight tonnes"), then fix the captions to digits ("1.8 tonnes").
3. **Voice:** `"$PY" "$SKILL_DIR/tools/tts_kokoro.py" am_michael 1.06` then `bash <repo>/studio/zd/master_voice.sh`.
4. **Captions:** `"$PY" "$SKILL_DIR/tools/words.py" audio/vo.wav script.json` then `python3 captions.py audio/vo.words.json`;
   paste into src/shots.js and regroup into punchy 1-3 word captions. One FADE dip on the "But".
5. **Shots:** 8 shots of 2.5-5 s, cut on caption beats. Best reference: `episodes/2026-12-08-zd-penny-empire-state/src/shots.js` (pro engine, callouts). Also `studio/zd/examples/shark-chainmail/shots.js`
   (underwater) or the skill's own examples (land). `update(t)` must depend only on t. Keep faces and key props out of the
   caption band and away from the edges. Every shot moves the camera; impacts get shake, sparks or the ripple.
6. **Stills:** `node render.mjs stills a,b,c stills`, look at every shot, fix it, then
   `node render.mjs video silent.mp4 30` (run it in the background and poll).
7. **Sound:** copy `examples/shark-chainmail/sfx.py`, set the cut times and impact times, run it to get audio/mix.wav (ambient bed,
   whooshes on cuts, boom on the "But", impacts, voice ducking). Final:
   `ffmpeg -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -vf scale=1080:1920:flags=lanczos -c:v libx264 -crf 18 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5" -c:a aac -b:a 192k -shortest main.mp4`
8. **Thumbnail:** take the strongest frame (the impact or ripple), upscale it to 1080x1920, add a 2-4 word headline in Poppins Bold (white + gold/red)
   and the HIDDEN PLANET chip. Make sure it isn't the first frame of the video.
9. **Publish:** follow the Hidden Planet GUIDE publishing section (Instagram immediately, YouTube via Windsor, which allows
   **1 YouTube upload a day**). Category 28, not made for kids, US English metadata with sources in the description.

## Quality bar (Ansh: "make it professional, not flat")
- The main object must be BIG and clearly visible in every shot (scale props up, e.g. penny(90) for falling shots); check it is not hidden inside buildings or offscreen.
- Every shot: camera movement + at least one event (callout pop, impact, ripple, sparks, streak). 3-5 callouts per video with counters for numbers.
- A music track (use the penny `sfx.py`: 112 BPM beat, drops out on the "But" twist, riser, impacts, whoosh on cuts, tick sounds on counters).
- Thumbnail from a CLEAN still: temporarily empty CAPTIONS/CALLOUTS, render the still, restore, then add text with PIL.
