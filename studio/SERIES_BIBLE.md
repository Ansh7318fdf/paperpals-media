> **6 Dec 2026 — the channel is now HIDDEN PLANET** (YouTube @HiddenPlanetExplained, Instagram @hiddenplanetexplained). Pip episodes and Guess Shorts are discontinued.
> - The old **"Paper Pals daily episode"** tasks must make nothing, upload nothing, and stop with a one-line summary.
> - The **Instagram poster** task keeps working exactly as described in section 8 below (post due Instagram items from episodes/*/post.json).
> - New episodes follow **studio/hiddenplanet/GUIDE.md**.

# Paper Pals — Series Bible & Daily Production Playbook

Read this whole file before making an episode. It is the single source of truth for the daily scheduled run.

## 1. Brand
- Channel: **Paper Pals** · YouTube **@PaperPalsTV** (channel id UCV7RQ0wVEHdzXRE3-_Ry8Vw) · Instagram **@paperpalstv**
- Audience: kids aged 2–6 (YouTube) and their **parents** (Instagram). Made for Kids on YouTube.
- Target countries: English-speaking — **US, UK, Canada, Australia, New Zealand, Ireland**. Use **US spelling** in titles/descriptions/tags ("color", not "colour").
- Look: paper-craft cut-outs with soft drop shadows and paper grain, bright saturated colors, light-blue sky + green paper hills.
- Voice: Kokoro `af_heart`, speed 0.92, lang en-us. Short, warm, simple sentences.
- Music: original synthesized marimba loop (see `audio()` in the episode template) + pop / chime / boing SFX. **Never** use copyrighted music or characters.

## 2. Characters (all drawn in code — reuse from `ep001_pip_lost_its_color.py`)
- **Pip** — smiling yellow paper star, the host. Faces: happy, sad, oh, blink, big. Body color can change.
- **Friends**: red apple, blue water drop, green leaf, the sun (with rotating rays), a grumpy grey rain cloud, rainbow.
- New characters are welcome (e.g., a paper moon, a paper bus, animals) — draw them with `make_sprite` in the same style, with the same small face (`small_face`).

## 3. Episode format (every day)
- **Main episode**: vertical 1080×1920, 30 fps, **40–60 s**.
  - Hook in the first 2 s (Pip on screen and moving immediately).
  - One learning goal per episode, taught by **repetition ×3** (the "Is Pip red? — No!" pattern).
  - Minimal narration; **no words baked into the picture** (so dubbing works worldwide).
  - Ending: interactive question ("Which ___ do you like best? Say it out loud!") with friends bouncing in turn for ~3 s, then "Great job! Bye-bye!"
  - Keep key art inside the safe zone: y 220–1500, x 60–940 (YouTube/IG buttons cover the rest).
- **Highlight Short**: 12–15 s cut of the episode's payoff moment, with fade in/out.
- Quality rules (YouTube kids policy): every episode must have a genuinely new story and learning goal — never re-skin the same video. No distress/shock/disgust moments (a brief "oh no" is fine, crying or fear is not). No real children, no copyrighted characters.

## 4. Files per episode (cloud: GitHub repo `Ansh7318fdf/paperpals-media`, folder `episodes/YYYY-MM-DD-<slug>/`)
Use plain lowercase file names with no spaces (they become public links):
- `main.mp4` and `highlight.mp4` — 1080x1920, H.264 + AAC, **under 8 MB each** (2-pass x264 about 1.2 Mbps video + 96k audio for ~35 s). Keep repo growth small.
- `cover-main.jpg`, `cover-highlight.jpg` — **vertical 1080x1920 JPEG**, under 1 MB (Instagram Reel covers).
- `metadata.md` — titles, descriptions, tags, IG captions, schedule.
- `post.json` — the publishing queue (see section 8). The episode script `epNNN_<slug>.py` and `thumbs_epNNN.py` go in `studio/`.
- Public link of any file: `https://raw.githubusercontent.com/Ansh7318fdf/paperpals-media/main/<path>`
- Never commit render frames, voice caches or the kokoro model (they live in `/home/claude/pp_tools` and a `work/` folder, which is git-ignored).

### Format 2 — "Guess What It Is?" bonus Shorts (since 6 Dec 2026)
`studio/guess.py`: 3 rounds × (navy paper shadow + "?" + 3 ticks → pop into color + name + sound), then the 3 objects line up and bounce, "Which one do you like best? Say it out loud!", "Great job! Bye-bye!". ~26 s. The shadow is on screen from frame 0 (hook). Logged in `studio/BONUS_LOG.md`, not EPISODE_LOG.md. Extra slots 12:30 PM and 11:30 PM IST on both platforms (the Instagram poster task also runs at 12:27 and 23:27).

## 5. Thumbnail / cover style (see `thumbs_ep001.py`)
One **giant character face with a big emotion**, **sticker outline** (white border + dark navy outline + drop shadow), **radial burst background** in a saturated color, sparkles away from faces, and **1 bold word** ("OH NO!", "YAY!", "WOW!", "UH-OH!", "1-2-3!") plus an optional short line at the bottom of the vertical version. Main episode = problem emotion; highlight = payoff emotion.

## 6. SEO templates
- YouTube title (≤ 100 chars): `<Story hook>! <Learning keyword> for Toddlers | <key words> #shorts`
  e.g. "Pip Lost Its Color! Learn Colors for Toddlers | Red, Blue, Green, Yellow #shorts"
- Description:
  ```
  <2-sentence story hook>

  In this cartoon for toddlers and preschoolers (ages 2-6), kids learn:
  - <goal 1>
  - <goal 2>
  - <goal 3>

  Subscribe for new Paper Pals cartoons: https://www.youtube.com/@PaperPalsTV?sub_confirmation=1
  Parents, follow us on Instagram: @paperpalstv

  #<5-6 hashtags incl. #kidscartoon #toddlerlearning #paperpals>
  ```
- Tags: 12–14, comma separated, mix broad (kids cartoon, toddler learning, preschool learning, kids shorts) + specific (the lesson) + brand (pip the star, paper pals).
- Instagram caption (parents): hook + emoji, a question for parents to ask their child, "Full cartoons on YouTube 👉 @PaperPalsTV", 7–8 hashtags (#kidscartoon #toddleractivities #preschoolathome #toddlermom #kidslearning …).
- Playlists: add each episode to the matching playlist (existing: **Learn Colours with Pip**). Create new ones per topic family as needed (e.g., "Shapes with Pip", "Counting with Pip", "Pip Asks Why?").

## 7. Posting schedule (India time, IST) — the next free slot set
| Slot | IST | Audience |
|---|---|---|
| YouTube main episode | **9:30 PM** (day D) | UK/IE after school, US morning |
| Instagram Reel — main | **1:30 AM** (D+1) | UK parents 8 PM, Sydney 7 AM |
| YouTube highlight Short | **4:30 AM** (D+1) | US 6 PM ET, Sydney 10 AM |
| Instagram Reel — highlight | **6:30 AM** (D+1) | US parents 8 PM ET, Sydney noon |
- Best day: Friday (put the strongest episode there). Weakest: Wednesday.
- Daylight saving: from **14 Mar 2027 (US)** / **28 Mar 2027 (UK)** shift every slot **1 hour earlier** in IST; back again from 31 Oct 2027 (UK) / 7 Nov 2027 (US).
- Always check what is already scheduled (YouTube Studio → Content → Shorts; Instagram → Professional dashboard → Scheduled content) and use the next free day.

## 8. Publishing workflow (cloud only: Windsor.ai for Social Media connector — no computer, no browser)
**Approval:** Ansh chose **fully automatic** posting on 5 Dec 2026. Runs post without asking. Still never post anything that breaks section 1 rules, and stop + report if a render looks broken.

Accounts (from `get_connectors`): YouTube account `156263` = channel **Paper Pals** (`UCV7RQ0wVEHdzXRE3-_Ry8Vw`); Instagram account `17841465838691789` = **@paperpalstv**.

### YouTube (done in the 5:35 PM run) — `execute_action` connector `youtube`
1. `upload_video` with `video_url` = raw GitHub link, `title`, `description`, `tags`, `category_id` "27" (Education), **`made_for_kids` true**, `privacy_status` "private", `publish_at` = the slot as ISO 8601 with `+05:30`. YouTube makes it public at that time.
2. `add_video_to_playlist` with the returned video id. Playlist **Learn Colours with Pip** = read its `playlist_id` fresh with `get_data` (fields `playlist_id, playlist_title, video_title`, date_preset `last_30dT`). Windsor cannot create playlists: for a new topic family use the closest existing playlist or skip, and note it in the log.
3. Windsor cannot set custom YouTube thumbnails (YouTube picks a frame for Shorts). So make frame ~1 s of each video a strong, readable shot.
4. Write the returned video ids into `post.json`.

### Instagram (separate runs at the slot time) — `execute_action` connector `instagram`
Instagram's API **cannot schedule**: `create_video_post` publishes immediately. So the 1:27 AM and 6:27 AM IST scheduled tasks post whatever is due:
- `video_url` raw link, `cover_url` raw link to the vertical cover, `caption`, `share_to_feed` true. Do not set `is_ai_generated` (paper-craft cartoons).
- Mark the item `posted` with the returned media id in `post.json`, commit and push.

### `post.json` format
```json
{"episode": "002", "items": [
 {"id": "yt-main", "platform": "youtube", "slot": "2026-12-06T21:30:00+05:30", "video": "main.mp4", "title": "...", "description": "...", "tags": ["..."], "status": "scheduled", "video_id": "..."},
 {"id": "ig-main", "platform": "instagram", "slot": "2026-12-07T01:30:00+05:30", "video": "main.mp4", "cover": "cover-main.jpg", "caption": "...", "status": "pending"},
 {"id": "yt-hl", ...4:30 AM...}, {"id": "ig-hl", ...6:30 AM, highlight.mp4, cover-highlight.jpg...}]}
```
Statuses: `pending` → `scheduled` (YouTube) / `posted` (Instagram), or `failed` with an `error` field.

## 9. Daily checklist (the 5:35 PM IST run)
1. Attach the repo (`add_repo` Ansh7318fdf/paperpals-media, push access), clone it to `/home/claude/paperpals-media`, then `bash studio/setup.sh`.
2. Read `studio/EPISODE_LOG.md`. If today's date already has a row, stop (nothing to do). Pick the next topic from the backlog (don't repeat a learning goal within 14 days; vary characters).
3. Copy the latest `studio/epNNN_*.py` → `studio/epNNN_<slug>.py`; rewrite LINES, characters/props and `draw()` for the new story; keep the toolkit, palette, safe zones, music engine and audio mix. Render in `work/` (PP_OUT).
4. Render test frames → look at them → fix → render video (2 parallel parts) → mix audio → mux.
5. Cut the highlight (ffmpeg -ss/-t with fades). Make the upload copies (section 4 sizes) and the vertical covers with a copy of `thumbs_ep001.py`. Look at them.
6. Write `metadata.md` and `post.json` (slots: today 9:30 PM YouTube main, tomorrow 1:30 AM IG main, 4:30 AM YouTube highlight, 6:30 AM IG highlight; DST rule in section 7).
7. Commit and push (`git -c push.negotiate=true push`). Check each raw link returns HTTP 200 before using it.
8. YouTube: `upload_video` ×2 with `publish_at`, then `add_video_to_playlist`. Update `post.json`.
9. Append the row to `EPISODE_LOG.md`, commit, push, and send Ansh a short summary (titles, times, links).
