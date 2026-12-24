# Hidden Planet — production guide (since 6 Dec 2026)

Channel: **Hidden Planet** — YouTube **@HiddenPlanetExplained** (channel id UCV7RQ0wVEHdzXRE3-_Ry8Vw, Windsor youtube account 156263), Instagram **@hiddenplanetexplained** (Windsor instagram account 17841465838691789). Formerly "Paper Pals"; the old Pip format is discontinued.
Audience: general (teens + adults), kid-safe, **not Made for Kids**. Target: English-speaking countries (US, UK, CA, AU, NZ, IE).
Format: 30–45 s vertical Shorts, deep-sea / ocean / wild-nature facts, told in second person ("This is you…"), confident narrator, KazChart flat-vector documentary look.

## 1. Setup in a fresh cloud session
1. `add_repo` Ansh7318fdf/paperpals-media (push), clone to /home/claude/paperpals-media.
2. `cd studio && PP_TOOLS=/home/claude/pp_tools bash setup.sh` (voice engine kokoro + fonts).
3. KazChart: copy the saved skill folder (`ls -d /root/.claude/skills/synced/*/kazchart-skill`) to `/home/claude/kazchart`, then `cd /home/claude/kazchart && npm install --silent`. Its render.mjs already uses /usr/bin/google-chrome when present (Playwright's own browser download is blocked). Test: `node scripts/render.mjs examples/ink-demo.json /tmp/t.mp4 --scale 0.5 --to 2`. Then add the Hidden Planet creatures: `python3 /home/claude/paperpals-media/studio/hiddenplanet/engine_patch/apply.py /home/claude/kazchart`.
4. Read the KazChart SKILL.md, references/style-guide.md and references/elements.md before writing a scene.

## 2. Make one episode (folder `episodes/YYYY-MM-DD-hp-<slug>/`)
1. **Topic**: next unused one from §6 (check `HP_LOG.md`; never repeat; alternate creature stories with place/phenomenon stories).
2. **Research**: WebSearch every number and claim (2+ reliable sources: NOAA, NASA, Smithsonian, National Geographic, university/peer-reviewed, Britannica). Use rounded, defensible numbers ("about", "over"). If a claim is disputed, say so or drop it. Note sources in metadata.md.
3. **Script** (`script.json`: voice am_michael, speed 1.12, 9–13 lines, 30–45 s): line 1 is the hook and puts the viewer in the story ("This is you…", "Imagine…", "Most people think…"). One idea per line, short punchy sentences, a surprising escalation, and a final short question to the viewer ("Would you go?", "Which one scares you more?"). US spelling, no profanity, no gore.
4. `python3 studio/hiddenplanet/vo.py <ep>` → vo.wav + timing.json (line times).
5. **Scene**: copy `examples/deepest-ocean/build.py` and adapt. One shot per line (shot start = line start). Rules for the vertical crop:
   - The vertical frame shows only world x **656–1264** (centre strip). Keep everything that matters in **x 690–1230, y 130–830** (Shorts UI covers the bottom and the right edge).
   - Captions: 1–4 words, size 50–70, `*keyword*` highlight; max ~16 characters at size 58. Pills: `w` ≤ 520, size 26–28, starting x ≥ 700. Bignumbers size ≤ 120 and ≤ 8 characters.
   - Preset `ink`. Depth gets darker as the story goes deeper. Vary set-pieces (creature, bignumber, meter, pills/factstack, stamp, circle, sonar, svg diagram); never the same twice in a row; something changes every 1.5–3 s.
   - **Animation rules (mandatory, check each shot in build.py before rendering):**
     - Every shot has a camera move: `zoomFrom→zoomTo` push-in (1.0→1.15–1.3) or a gentle `panX`; alternate push-in / pull-back / pan so consecutive shots never move the same way.
     - Nothing sits still: every creature has `swim` (vx, bob) or `moveTo`; add a `school` of small fish or bubbles in the background of at least half the shots for parallax.
     - Stagger entrances: elements in a shot appear 0.3–0.6 s apart (t0), never all at t0=0. Land each on a stressed word.
     - At least one "approach"/`threat:true` beat or size-reveal per video (something coming at the camera or towering over the diver).
     - No frame stays visually static for more than ~2 s; each shot has ≥3 timed events (caption, pill, circle, stamp, bignumber, meter, creature move…) — these also trigger the sound effects.
     - Use a `fade` only on the final shot; hard cuts elsewhere.
   - Creatures available: whale, shark, orca, squid, fish, diver, person, sharkFront, blob (+ school), plus our own **spermwhale** (`click: true` opens the jaw), **jelly** (pulsing jellyfish), **polyp**, **gshark** (Greenland shark; `threat` = red eye) and **mantis** (mantis shrimp; `strikes: [t, ...]` punches the club with a flash; `threat` = red eyes). Creatures fade in from t0, so use `t0: -1` when they must be visible on the first frame (thumbnails). Helpers for build.py: `engine_patch/common.py` (setup/at/cap/save/rings). Anything else: draw a simple flat SVG with the `svg` element (14px-ish dark outlines #14171a, palette from the preset).
6. QC: `node scripts/render.mjs <ep>/scene.json <ep>/sheet.png --contact` (from /home/claude/kazchart), LOOK at it; fix anything outside the strip, overlapping or unreadable.
7. `python3 studio/hiddenplanet/music.py <ep>` → mix.wav. Sound design v2 reads scene.json and places SFX automatically on every event (whoosh+sub hit on cuts, pops on pills, thud on stamps, counting ticks+ding on bignumbers, sweep on meters, scribble on circles, pings on sonar, growl on threats, swooshes on fast swims), plus a depth-following pad, pulse, heartbeat in the deep, bubbles, riser into the last line and voice ducking. More timed elements = richer sound, so follow the animation rules.
8. `bash studio/hiddenplanet/render_vertical.sh <ep>` → main.mp4 (~12 min render). Grab 6–10 frames with ffmpeg and LOOK at them.
9. **Thumbnail / cover** (used as the Instagram cover; YouTube can't take it through Windsor): `studio/hiddenplanet/thumbs.py` (read its docstring). Render a CLEAN hero frame with no captions (a 1-shot KazChart scene: subject big in the middle of the strip, spotlight, one strong visual such as red pressure arrows, a creature with threat eyes, a size comparison) — crop it to 1080x1920 like render_vertical.sh — then `make()` with a 2–3 line ALL-CAPS question/claim headline (one huge gold keyword), one red badge with the shock number, optional red circle/arrow on the subject. Make 2 variants, LOOK at both, keep the clearer one as `cover-main.jpg`. Example specs: `examples/thumbs_examples.json`.
10. `metadata.md` + `post.json` (section 4). Delete wide.mp4/vo_raw.wav before committing; commit only main.mp4, cover-main.jpg, script.json, scene.json, build.py, metadata.md, post.json.

## 3. Schedule (2 a day, IST)
| Slot | IST | Why |
|---|---|---|
| A | **11:30 PM** | UK/IE 6 PM, US East 1 PM |
| B | **6:30 AM** (next day) | US East 8 PM, US West 5 PM, Sydney noon |
Shift both 1 hour earlier during US/UK daylight saving (from 14 Mar 2027 US / 28 Mar 2027 UK; back from 31 Oct / 7 Nov 2027). YouTube uses these slots. **Instagram does NOT wait for a slot: post each Reel immediately once the video is finished** (Ansh's instruction, 6 Dec 2026).

## 4. Publishing (Windsor.ai for Social Media connector)
- **YouTube priority (Ansh, 24 Dec 2026): the long-form video "Winter body myths" (episodes/2026-12-24-long-winter-myths/) takes the next free YouTube upload slot, before the queued Shorts.** If that folder's post.json says pending_youtube, upload it first. If the folder exists but has no main.mp4 yet (still being made in another session), do not use the YouTube slot for a Short in that run: leave it free and mark your Short pending_youtube as usual. Remove this line once the long video is uploaded.
- YouTube: `execute_action youtube upload_video` — video_url = raw GitHub link, title, description, tags, `category_id "28"` (Science & Technology), **`made_for_kids` false**, privacy_status "private", publish_at = slot (+05:30). Windsor's daily YouTube capacity resets at 1:30 PM IST — upload after that. If refused, retry once ~1 h later and tell Ansh.
- Instagram: **post immediately** right after the main.mp4 + cover are pushed and their raw links return HTTP 200: `execute_action instagram create_video_post` (account 17841465838691789) with video_url, cover_url, caption, share_to_feed true. Record status "posted", media_id and posted_at in post.json. If it fails, retry once after a few minutes; if it still fails set status "pending" with slot = now — the "Paper Pals Instagram poster" task (runs 01:27, 06:27, 12:27, 23:27 IST) acts as the backup and posts any pending item that is due.
- post.json format is in SERIES_BIBLE.md §8 (items yt + ig, statuses pending/scheduled/posted/failed).
- Raw link: https://raw.githubusercontent.com/Ansh7318fdf/paperpals-media/main/<path> (check HTTP 200 first).

### Metadata templates
- YouTube title (≤ 70 chars best, ≤ 100): `<Hooky claim or question> <emoji> #shorts` — e.g. "Why You'd Never Survive the Deepest Ocean 🌊 #shorts".
- Description: 2-sentence hook · 3 bullet facts · "Sources: <short list>" · "Subscribe for a new hidden-planet fact every day: https://www.youtube.com/@HiddenPlanetExplained?sub_confirmation=1" · 5–6 hashtags (#ocean #deepsea #sciencefacts #animalfacts #didyouknow #hiddenplanet).
- Tags: 12–15 (topic words + ocean facts, deep sea, science facts, animal facts, did you know, hidden planet).
- Instagram caption: hook line + emoji, 2–3 short lines of the best facts, a question to comment on, "Follow for daily facts 🌊", 8–10 hashtags.

## 5. Log
Append every episode to `studio/hiddenplanet/HP_LOG.md` (date, topic, title, slots, YouTube id, status).

## 6. Topic backlog (verify every fact when you make it)
1. ✅ The deepest point in the ocean (Challenger Deep) — made 6 Dec 2026
2. ✅ The sperm whale — the loudest animal on Earth — made 6 Dec 2026
3. ✅ The "immortal" jellyfish that can age backwards — made 6 Dec 2026
4. ✅ The Greenland shark — hundreds of years old — made 7 Dec 2026
5. ✅ The mantis shrimp's punch — made 7 Dec 2026
6. The octopus — three hearts and blue blood
7. Anglerfish and the light in the dark (bioluminescence)
8. How big is a blue whale's heart?
9. Megalodon — what we really know
10. The colossal squid's giant eyes
11. Box jellyfish — the most venomous sea animal?
12. The pistol shrimp's bubble that's hotter than you'd think
13. Electric eels — how much power?
14. Where half your oxygen really comes from (phytoplankton)
15. The deepest fish ever filmed
16. Tardigrades — almost indestructible
17. The axolotl's regrowing superpower
18. Cuttlefish — masters of camouflage
19. Dolphins sleep with half their brain awake
20. Point Nemo — the loneliest place in the ocean
21. The "Bloop" — the ocean's mystery sound
22. The coelacanth — the fish thought extinct
23. Rogue waves — monsters once called a myth
24. Hydrothermal vents — life without sunlight
25. Sea otters hold hands while they sleep
26. Sharks can sense electricity
27. The narwhal's tusk is a tooth
28. Whale falls — when a whale feeds the deep for decades
29. The Great Pacific Garbage Patch — how big is it really?
30. Barreleye fish — the fish with a see-through head

## 7. Look, text and animation rules (Ansh, 20 Dec 2026 — apply to every video)
**Less glow.** Right after copying the ricks-clips code, run `python3 studio/rc/clean_look.py /home/claude/rc` (bloom 0.33 → 0.10, threshold 0.97, smaller radius; character halos halved). Never add extra glow: no additive glow sprites, no white/neon card backgrounds, no light sources right next to characters or walls (keep practical lights 2.5 m+ away). Colours stay rich but not blown out; check that no wall or card turns white in the stills.
**Readable text.** Every card/label: dark ink text (#241726 or a deep colour) on a solid light-but-not-white background (#f3e9d2, #ffe8a8) or white text on a solid dark/red pill, with a thick ink outline. No coloured text without a backing pill (no yellow-on-pink, no green-on-cream). At most 2-3 words per card, letters at least ~4 % of the frame height on a phone (check a 540x960 still: you must read it instantly). Cards never overlap faces, the caption band (about 62-72 % of the height) or the frame edges, and never sit behind props.
**Better animation.** Something meaningful moves at least every 1-1.5 s, and no frame is static for more than 1.5 s:
- Characters: a new pose/expression on every beat, plus body motion (lean in, hop, recoil, nod, look round) with anticipation and overshoot; secondary motion (hat bob, hair) where possible. Extras do small idle actions, never frozen.
- Camera: every shot has a move (push-in, pull-back, arc or pan) and consecutive shots move differently; use `move: 'arc' | 'pullpush' | 'whip'` keys inside a shot for the reveal beat, and KICKS only on impacts.
- Props and cards: animate IN with motion (slide/drop in from off-screen, scale with overshoot, a little wobble/settle), animate while on screen (meters fill with easing, arrows bounce, needles swing, steam rises) and animate OUT (or cut away) - no plain pop-on/pop-off.
- Use eased curves (smoothstep / overshoot), never linear snaps; keep the stability gates (CAMJUMP POP SNAP) at 0.
- Contact sheets every ~0.5 s: if two neighbouring thumbnails look the same, add motion there before rendering.

## 8. Voice note (21 Dec 2026)
ElevenLabs works through the connector (free plan, ~10,000 credits a month), but its audio download hosts (elevenlabsusercontent.com and storage.googleapis.com) are blocked in the cloud sandbox (HTTP 403), so a generated take can't be downloaded here. Check `curl -sI https://elevenlabsusercontent.com` first; if it is still blocked, skip ElevenLabs (it wastes credits) and use Kokoro am_michael 1.2.
