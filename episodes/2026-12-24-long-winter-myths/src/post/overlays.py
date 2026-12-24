#!/usr/bin/env python3
"""Winter body myths (16:9, 1280x720) post step: cut transitions + animated 2D infographics (chapter cards, pills, stamps, stats,
bars, thermometer, timer, ECG, body heat map, painting, quote, checklist, emoji icons) + word-pop captions, over the clean 3D frames.
Also writes the overlay sound cues (cues JSON in the sfx_dump format) so every graphic gets its sound on the frame it appears.
usage: overlays.py <clean_frames_dir> <timeline_with_caps.ts> <out_frames_dir> [first last] [--cues out.json] [--only-cues]
Fonts: Archivo Black (OFL) for text, Noto Color Emoji (OFL) for icons."""
import sys, os, re, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
args = [a for a in sys.argv[1:] if not a.startswith('--')]
src, tl, out = args[0], args[1], args[2]
a0, a1 = (int(args[3]), int(args[4])) if len(args) > 4 else (0, None)
CUES = sys.argv[sys.argv.index('--cues') + 1] if '--cues' in sys.argv else None
ONLY_CUES = '--only-cues' in sys.argv
if CUES and CUES in args: args.remove(CUES)
W, H, FPS = 1280, 720, 30
FONT_P = '/usr/share/fonts/truetype/google-fonts/ofl/archivoblack/ArchivoBlack-Regular.ttf'
EMOJI_P = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
T = open(tl).read()
WORDS = json.loads(re.search(r'export const WORDS: [^=]+= (\[.*?\]);', T).group(1))
CAPS = json.loads(re.search(r'export const CAPS: [^=]+= (\[.*?\]);', T).group(1))
SHOT = json.loads(re.search(r'export const SHOT_START: [^=]+= (\{.*?\});', T).group(1))
SREAL = json.loads(re.search(r'export const SHOT_REAL: [^=]+= (\{.*?\});', T).group(1))
END = float(re.search(r'export const VOICE_END = ([\d.]+);', T).group(1))
TOTAL = math.ceil(END * FPS)
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def Wd(shot, word, n=1, off=0.0):
    """time (s) of the n-th occurrence of word at/after the shot start"""
    a = SREAL[shot]; k = 0
    for w, s, e in WORDS:
        if s >= a - 0.01 and norm(w) == norm(word):
            k += 1
            if k == n: return s + off
    raise SystemExit(f'word not found: {shot} {word} {n}')
ORDER = sorted(SHOT, key=lambda k: SHOT[k])
def S(shot): return SREAL[shot]
def E(shot):
    i = ORDER.index(shot); return SREAL[ORDER[i + 1]] if i + 1 < len(ORDER) else END

# ---------------- drawing helpers ----------------
INK = (36, 23, 38); CREAM = (243, 233, 210); YEL = (255, 232, 168); RED = (208, 32, 42); GRN = (31, 138, 74); NAVY = (32, 44, 80); ORG = (232, 120, 30); WHITE = (255, 255, 255); BLUE = (47, 127, 200)
STY = {'red': (RED, WHITE), 'cream': (CREAM, INK), 'yel': (YEL, INK), 'green': (GRN, WHITE), 'navy': (NAVY, WHITE), 'orange': (ORG, WHITE), 'blue': (BLUE, WHITE)}
_F = {}
def font(sz):
    if sz not in _F: _F[sz] = ImageFont.truetype(FONT_P, sz)
    return _F[sz]
_EM = {}
def emoji(ch, size):
    k = (ch, size)
    if k not in _EM:
        f = ImageFont.truetype(EMOJI_P, 109); im = Image.new('RGBA', (160, 160), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.text((80, 80), ch, font=f, embedded_color=True, anchor='mm'); bb = im.getbbox() or (0, 0, 160, 160); im = im.crop(bb)
        s = size / max(im.size); _EM[k] = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    return _EM[k]
SS = 2   # supersampling for crisp shapes
def pill(text, style='red', size=40, pad=(26, 12), lines=None, radius=None):
    bg, fg = STY[style]; lines = lines or [text]
    f = font(size * SS); lw = [f.getlength(l) for l in lines]; lh = int(size * SS * 1.16)
    w = int(max(lw) + pad[0] * 2 * SS); h = int(lh * len(lines) + pad[1] * 2 * SS); sh = int(7 * SS)
    im = Image.new('RGBA', (w + sh + 8 * SS, h + sh + 8 * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    r = radius * SS if radius else min(h // 2, 26 * SS); o = 4 * SS
    d.rounded_rectangle((o + sh, o + sh, o + w + sh, o + h + sh), r, fill=(36, 23, 38, 235))
    d.rounded_rectangle((o, o, o + w, o + h), r, fill=bg + (255,), outline=INK, width=int(5 * SS))
    for i, l in enumerate(lines):
        d.text((o + w / 2, o + pad[1] * SS + lh * (i + 0.5) + SS * 3), l, font=f, fill=fg, anchor='mm')
    return im.resize((im.width // SS, im.height // SS), Image.LANCZOS)
def stamp_img(text, col, size=64):
    f = font(size * SS); tw = f.getlength(text); w = int(tw + 70 * SS); h = int(size * SS * 1.7)
    im = Image.new('RGBA', (w + 20, h + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((10, 10, 10 + w, 10 + h), 18 * SS, fill=CREAM + (240,), outline=col, width=int(9 * SS))
    d.rounded_rectangle((10 + 14 * SS, 10 + 14 * SS, 10 + w - 14 * SS, 10 + h - 14 * SS), 10 * SS, outline=col, width=int(3 * SS))
    d.text((10 + w / 2, 10 + h / 2 + 3 * SS), text, font=f, fill=col, anchor='mm')
    return im.resize((im.width // SS, im.height // SS), Image.LANCZOS)
def card_box(w, h, bg=CREAM):
    im = Image.new('RGBA', ((w + 14) * SS, (h + 14) * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle((8 * SS, 8 * SS, (w + 8) * SS, (h + 8) * SS), 22 * SS, fill=(36, 23, 38, 230))
    d.rounded_rectangle((2 * SS, 2 * SS, (w + 2) * SS, (h + 2) * SS), 22 * SS, fill=bg + (255,), outline=INK, width=5 * SS)
    return im, d
def down(im): return im.resize((im.width // SS, im.height // SS), Image.LANCZOS)
def overshoot(x):
    x = min(max(x, 0), 1); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 if x < 1 else 1
def ease(x): x = min(max(x, 0), 1); return x * x * (3 - 2 * x)

# ---------------- events ----------------
EV = []   # dict(kind, t0, t1, ...)
def ev(kind, t0, t1, **k): EV.append(dict(kind=kind, t0=t0, t1=t1, **k)); return EV[-1]
L, R, C = 285, 995, 640
TOP, MID = 150, 300
def tag(t0, t1, text, x, y, style='red', size=40, **k): return ev('tag', t0, t1, text=text, x=x, y=y, style=style, size=size, **k)
def icon(t0, t1, ch, x, y, size=110): return ev('icon', t0, t1, ch=ch, x=x, y=y, size=size)
def stamp(t0, text, col, x=C, y=200, t1=None, size=70): return ev('stamp', t0, t1 or (t0 + 1.9), text=text, col=col, x=x, y=y, size=size)
def stat(t0, t1, big, label, x, y, col=RED, **k): return ev('stat', t0, t1, big=big, label=label, x=x, y=y, col=col, **k)
def source(t0, t1, text): return ev('source', t0, t1, text=text)
def chapter(shot, num, title, dur=3.0, col=RED): return ev('chapter', S(shot) + 0.05, S(shot) + dur, num=num, title=title, col=col)

# cold open
tag(Wd('c01', 'hat'), S('c02') - 0.1, 'WEAR A HAT!', R, 130, 'cream'); icon(Wd('c01', 'hat') + 0.1, S('c02') - 0.1, '🧢', R - 190, 130, 70)
tag(Wd('c01', 'hair'), S('c02') - 0.1, 'WET HAIR = COLD?', R, 225, 'cream'); icon(Wd('c01', 'hair') + 0.1, S('c02') - 0.1, '💧', R - 225, 225, 64)
tag(Wd('c01', 'drink'), S('c02') - 0.1, 'DRINK = WARM?', R, 320, 'cream'); icon(Wd('c01', 'drink') + 0.1, S('c02') - 0.1, '🥃', R - 195, 320, 64)
for i, (w_, ch, lab) in enumerate([('mom', '👩', 'MOM'), ('movies', '🎬', 'MOVIES'), ('survival', '📖', 'SURVIVAL GUIDE')]):
    icon(Wd('c02', w_), S('c03') - 0.1, ch, 330 + i * 310 - 50, 62, 62); tag(Wd('c02', w_) + 0.15, S('c03') - 0.1, lab, 330 + i * 310 + 45, 62, 'yel', 28)
stamp(Wd('c03', 'wrong'), 'WRONG', RED, C, 170, t1=Wd('c03', 'hurt') - 0.05, size=84)
tag(Wd('c03', 'hurt'), S('c04') - 0.1, 'SOME COULD HURT YOU', C, 170, 'red', 44)
ev('title', S('c04') + 0.1, Wd('c04', 'test') + 0.4, line1='WINTER MYTHS', line2='vs SCIENCE')
tag(Wd('c04', 'lies'), S('c05') - 0.1, 'LIES', 330, 150, 'red', 46); icon(Wd('c04', 'lies') + 0.1, S('c05') - 0.1, '❌', 330, 250, 70)
tag(Wd('c04', 'true'), S('c05') - 0.1, '1 IS TRUE', C, 150, 'green', 46); icon(Wd('c04', 'true') + 0.1, S('c05') - 0.1, '✅', C, 250, 70)
tag(Wd('c04', 'woman'), S('c05') - 0.1, 'A TRUE STORY', 950, 150, 'navy', 46); icon(Wd('c04', 'woman') + 0.1, S('c05') - 0.1, '🧊', 950, 250, 70)
# myth 1: head heat
chapter('h01', 'MYTH #1', ['YOU LOSE MOST HEAT', 'THROUGH YOUR HEAD'])
icon(Wd('h02', 'wind'), S('h03') - 0.1, '🥶', R, 200, 120); icon(Wd('h02', 'ears'), S('h03') - 0.1, '❄️', R + 120, 120, 70)
stat(Wd('h03', 'forty'), S('h04') - 0.1, '40–45%', 'ARMY MANUAL CLAIM', R, 200, RED)
source(Wd('h03', 'manual'), S('h04'), 'Old U.S. Army field manual (via Live Science)')
icon(Wd('h04', 'where'), S('h05') - 0.1, '❓', R, 210, 130)
tag(Wd('h05', '1950s.'), S('h06') + 1.5, '1950s COLD TESTS', L, 120, 'cream', 38)
ev('body', Wd('h05', 'bundled'), E('h06') - 0.1, mode='claim', x=R, y=330)
tag(Wd('h06', 'only'), E('h06') - 0.1, 'ONLY THE HEAD WAS OUT', L, 220, 'red', 36)
icon(Wd('h07', 'wetsuits'), S('h08') - 0.1, '🌊', R, 160, 100); tag(Wd('h07', 'water'), S('h08') - 0.1, 'COLD WATER TEST', R, 270, 'blue', 38)
ev('body', Wd('h08', 'seven'), S('h09') - 0.1, mode='real', x=L, y=330)
stat(Wd('h08', 'seven'), S('h09') - 0.1, '7%', 'OF YOUR SKIN', R, 200, BLUE)
stat(Wd('h09', 'seven'), E('h09') - 0.1, '7–10%', 'MAX HEAT LOSS', R, 210, GRN)
source(Wd('h09', 'BMJ'), E('h09'), 'Vreeman & Carroll, BMJ (2008)')
for i, (w_, ch) in enumerate([('hat', '🧢'), ('glove', '🧤'), ('sock', '🧦')]): icon(Wd('h10', w_), E('h10') - 0.1, ch, 860 + i * 135, 150, 95)
tag(Wd('h10', 'Cover'), E('h10') - 0.1, "COVER WHAT'S SHOWING", 995, 270, 'green', 34)
stamp(Wd('h11', 'busted'), 'BUSTED', RED, R, 200)
# myth 2: cold gives you a cold
chapter('k01', 'MYTH #2', ['THE COLD GIVES', 'YOU A COLD'])
icon(Wd('k02', 'virus'), S('k03') - 0.1, '🦠', R, 190, 130); tag(Wd('k02', 'weather'), S('k03') - 0.1, 'NOT THE WEATHER', R, 320, 'red', 38)
icon(Wd('k03', 'snow'), S('k04') - 0.1, '❄️', L, 150, 80); icon(Wd('k03', 'wet'), S('k04') - 0.1, '💧', L + 110, 150, 70)
tag(Wd('k03', 'virus'), S('k04') - 0.1, 'NO VIRUS = NO COLD', L, 260, 'green', 36)
icon(Wd('k04', 'indoors'), S('k05') - 0.1, '🏠', C - 80, 120, 90); icon(Wd('k04', 'close'), S('k05') - 0.1, '👥', C + 60, 120, 90)
tag(Wd('k04', 'breathing'), S('k05') - 0.1, 'SHARED AIR', C, 225, 'cream', 40)
tag(Wd('k05', '2022,'), E('k05') - 0.1, '2022 STUDY', L, 150, 'navy', 42); icon(Wd('k05', 'nose'), E('k05') - 0.1, '👃', L, 270, 100)
ev('thermo', Wd('k06', 'fifteen'), S('k07') - 0.1, x=L, y=330, v0=0.7, v1=0.25, t_anim=Wd('k06', 'four'), label='ROOM', reading='4°C')
stat(Wd('k06', 'dropped'), S('k07') - 0.1, '–5°C', 'INSIDE THE NOSE', R, 200, BLUE)
source(Wd('k06', 'Boston'), S('k07'), 'Huang ... Bleier, J Allergy Clin Immunol (2022)')
ev('decoys', Wd('k07', 'virus'), E('k07') - 0.1, x=R, y=280, t_rel=Wd('k07', 'swarms'))
tag(Wd('k07', 'decoys'), E('k07') - 0.1, 'DECOY BUBBLES', R, 120, 'cream', 38)
ev('bars', Wd('k08', 'cooled'), E('k08') - 0.1, x=R, y=300, title='DECOYS RELEASED', items=[('WARM NOSE', 1.0, GRN, '100%'), ('COLD NOSE', 0.58, RED, '–42%')], t_anim=Wd('k08', 'forty-two'))
tag(Wd('k09', 'virus'), S('k10') - 0.1, 'VIRUS STILL NEEDED', L, 150, 'cream', 36); tag(Wd('k09', 'guard'), S('k10') - 0.1, 'GUARD DOWN', L, 245, 'red', 40)
stamp(Wd('k10', 'busted'), 'MOSTLY BUSTED', ORG, R, 200, size=58)
# myth 3: alcohol
chapter('a01', 'MYTH #3', ['A DRINK', 'WARMS YOU UP'])
icon(Wd('a02', 'sip'), S('a03') - 0.1, '🥃', L, 170, 110); tag(Wd('a02', 'glow'), S('a03') - 0.1, 'WARM GLOW...', L, 290, 'yel', 38)
tag(Wd('a03', 'trick'), S('a04') - 0.1, "IT'S A TRICK", R, 120, 'red', 40)
ev('heatout', Wd('a03', 'widens'), S('a04') + 2.5, x=R, y=330)
ev('thermo', Wd('a04', 'heat'), S('a05') - 0.1, x=L, y=330, v0=0.72, v1=0.5, t_anim=Wd('a04', 'core'), label='CORE', reading='DOWN')
tag(Wd('a04', 'core'), S('a05') - 0.1, 'CORE TEMP DROPS', L + 10, 110, 'red', 36)
icon(Wd('a05', 'St.'), S('a06') - 0.1, '🐕', R, 200, 140); tag(Wd('a05', 'barrel'), S('a06') - 0.1, 'THE BRANDY DOG', R, 340, 'cream', 38)
ev('painting', Wd('a06', 'painting'), E('a06') - 0.1, x=R, y=300)
tag(Wd('a06', '1820,'), E('a06') - 0.1, '1820', L, 140, 'yel', 52); tag(Wd('a06', 'seventeen-year-old'), E('a06') - 0.1, 'PAINTER AGE 17', L, 240, 'cream', 34)
tag(Wd('a07', 'legend'), S('a08') - 0.1, 'A LEGEND', L, 130, 'yel', 42); tag(Wd('a07', 'never'), S('a08') - 0.1, 'NO BRANDY ON MISSIONS', L, 230, 'red', 34)
source(Wd('a07', 'history'), S('a08'), 'Landseer painting via KING 5 Verify / National Gallery of Art')
tag(Wd('a08', 'worst'), S('a09') - 0.1, 'WORST FOR HYPOTHERMIA', R, 140, 'red', 34)
stamp(Wd('a09', 'busted'), 'BUSTED', RED, R, 200)
# myth 4: frostbite
chapter('f01', 'MYTH #4', ['RUB FROSTBITE', '(WITH SNOW)'])
ev('cells', Wd('f02', 'freeze'), S('f03') - 0.1, x=R, y=270, t_burst=Wd('f02', 'burst'))
tag(Wd('f02', 'crystals'), S('f03') - 0.1, 'ICE CRYSTALS', R, 110, 'blue', 40)
tag(Wd('f03', 'grinding'), S('f04') - 0.1, 'GRINDING DAMAGE', L, 140, 'red', 38); tag(Wd('f03', 'cold.'), S('f04') - 0.1, '+ MORE COLD', L, 235, 'red', 36)
tag(Wd('f04', "Don't"), S('f05') - 0.1, "DON'T RUB IT", R, 180, 'red', 52)
source(Wd('f04', 'Mayo'), S('f05'), 'Mayo Clinic, Frostbite: First aid')
icon(Wd('f05', 'Soak'), S('f06') - 0.1, '🛁', L, 160, 100); stat(Wd('f05', 'thirty'), S('f06') - 0.1, '30 MIN', 'WARM, NOT HOT', L, 330, BLUE)
icon(Wd('f06', 'fire,'), S('f07') - 0.1, '🔥', R - 70, 150, 90); icon(Wd('f06', 'fire,') + 0.15, S('f07') - 0.1, '🚫', R + 60, 150, 90)
tag(Wd('f06', 'heat'), S('f07') - 0.1, 'NUMB SKIN BURNS', R, 260, 'red', 36)
stamp(Wd('f07', 'busted'), 'BUSTED', RED, R, 200)
# myth 5: snow
chapter('s01', 'MYTH #5', ['THIRSTY?', 'JUST EAT SNOW'])
icon(Wd('s02', 'Snow'), S('s03') - 0.1, '❄️', R, 180, 120); tag(Wd('s02', 'air.'), S('s03') - 0.1, 'MOSTLY AIR', R, 310, 'cream', 42)
ev('bars', Wd('s03', 'eat'), E('s03') - 0.1, x=R, y=300, title='SAME WATER', items=[('SNOW', 1.0, BLUE, '8–10 qt'), ('WATER', 0.11, GRN, '1 qt')], t_anim=Wd('s03', 'eight'))
source(Wd('s03', 'Utah'), E('s03'), 'University of Utah Health (2022)')
icon(Wd('s04', 'freezing.'), S('s05') - 0.1, '🔥', L, 160, 90); tag(Wd('s04', 'heat'), S('s05') - 0.1, 'COSTS BODY HEAT', L, 270, 'red', 36)
tag(Wd('s05', 'colder.'), S('s06') - 0.1, 'YOU GET COLDER', R, 170, 'red', 44)
icon(Wd('s06', 'bottle,'), S('s07') - 0.1, '🧴', R - 60, 150, 90); icon(Wd('s06', 'bottle,') + 0.2, S('s07') - 0.1, '💧', R + 60, 150, 80)
tag(Wd('s06', 'melt'), S('s07') - 0.1, 'MELT IT FIRST', R, 260, 'green', 44)
stamp(Wd('s07', 'busted'), 'BUSTED', RED, R, 200)
# the true one
chapter('b01', 'MYTH #6', ['THE COLD MAKES', 'YOU BURN ENERGY'], col=GRN)
icon(Wd('b02', 'shiver.'), S('b03') - 0.1, '🥶', R, 190, 120); tag(Wd('b02', 'heat.'), S('b03') - 0.1, 'SHIVERING = HEAT', R, 320, 'yel', 38)
stat(Wd('b03', 'fifteen'), E('b03') - 0.1, '15 MIN', 'SHIVERING', 860, 210, BLUE)
tag(Wd('b03', 'hour'), E('b03') - 0.1, '≈', 1000, 210, 'cream', 44)
stat(Wd('b03', 'hour'), E('b03') - 0.1, '1 HOUR', 'EXERCISE', 1140, 210, ORG)
source(Wd('b03', 'scientists'), E('b03'), 'Lee et al., Cell Metabolism (2014), via National Geographic')
icon(Wd('b04', 'brown'), E('b04') - 0.1, '🔥', L, 170, 100); tag(Wd('b04', 'brown'), E('b04') - 0.1, 'BROWN FAT', L, 290, 'orange', 44)
tag(Wd('b05', 'stores'), E('b05') - 0.1, 'WHITE FAT: STORES', R, 130, 'cream', 34); tag(Wd('b05', 'burns'), E('b05') - 0.1, 'BROWN FAT: BURNS', R, 220, 'orange', 34)
icon(Wd('b05', 'Babies'), E('b05') - 0.1, '👶', R, 330, 90)
stat(Wd('b06', 'ten'), E('b06') - 0.1, '10 DAYS', 'COLD EVERY DAY', R, 190, BLUE); tag(Wd('b06', 'active'), E('b06') - 0.1, 'MORE ACTIVE BROWN FAT', R, 330, 'orange', 32)
source(Wd('b06', 'study,'), E('b06'), 'van der Lans et al., J Clin Invest (2013)')
tag(Wd('b07', 'gym.'), S('b08') - 0.1, 'NOT A GYM', L, 160, 'cream', 44); icon(Wd('b07', 'gym.') + 0.1, S('b08') - 0.1, '🏋️', L, 270, 90)
stamp(Wd('b08', 'true.'), 'TRUE', GRN, R, 200)
# true story
chapter('n01', 'TRUE STORY', ['THE WOMAN', 'WHO FROZE'], dur=3.0, col=NAVY)
tag(Wd('n02', '1999.'), S('n03') - 0.1, 'MAY 1999 · NORWAY', L, 120, 'cream', 38); tag(Wd('n02', 'Anna'), S('n03') - 0.1, 'DR. ANNA BÅGENHOLM, 29', L, 210, 'navy', 32)
icon(Wd('n03', 'ice'), S('n04') - 0.1, '🧊', R, 170, 110); tag(Wd('n03', 'stream.'), S('n04') - 0.1, 'UNDER THE ICE', R, 290, 'red', 40)
tag(Wd('n04', 'pocket'), S('n05') - 0.1, 'A POCKET OF AIR', R, 170, 'cream', 40)
ev('timer', Wd('n05', 'forty'), S('n06') - 0.1, x=R, y=230, txt='40 MIN', col=ORG)
ev('timer', Wd('n06', 'eighty'), S('n07') - 0.1, x=L, y=230, txt='80 MIN', col=RED)
ev('ecg', Wd('n06', 'heart'), S('n07') - 0.1, x=R, y=240, t_beat=None)
icon(Wd('n07', 'helicopter'), S('n08') - 0.1, '🚁', L, 160, 110)
ev('thermo', Wd('n07', 'measure'), S('n08') + 2.4, x=R, y=330, v0=0.72, v1=0.12, t_anim=Wd('n07', 'thirteen'), label='BODY', reading='13.7°C')
stat(Wd('n08', 'thirty-seven.'), S('n09') - 0.1, '37°C', 'NORMAL', L, 200, GRN)
tag(Wd('n08', 'survive'), S('n09') - 0.1, 'NEVER SURVIVED BEFORE', L, 330, 'red', 30)
ev('quote', Wd('n09', 'we'), S('n10') - 0.1, lines=['"WE WILL NOT DECLARE HER', 'DEAD UNTIL SHE IS', 'WARM AND DEAD."'], x=R - 30, y=230)
source(Wd('n09', 'we'), S('n10'), 'Dr. Mads Gilbert, quoted by ScienceAlert (2016)')
tag(Wd('n10', 'machine'), S('n11') - 0.1, 'HEART-LUNG MACHINE', L, 140, 'navy', 34); tag(Wd('n10', 'slowly,'), S('n11') - 0.1, 'WARMED SLOWLY', L, 230, 'cream', 36)
ev('ecg', S('n11') - 0.05, S('n12') + 1.6, x=R, y=240, t_beat=Wd('n11', 'beating'))
stat(Wd('n12', 'Twelve'), E('n12') - 0.1, '12 DAYS', 'EYES OPEN', R, 190, BLUE); tag(Wd('n12', 'year'), E('n12') - 0.1, '1+ YEAR TO WALK', R, 330, 'cream', 32)
icon(Wd('n13', 'recovers.'), E('n13') - 0.1, '🏥', L, 160, 100); tag(Wd('n13', 'work'), E('n13') - 0.1, 'BACK AT WORK', L, 280, 'green', 40)
icon(Wd('n14', 'brain'), E('n14') - 0.1, '🧠', R, 180, 110); tag(Wd('n14', 'oxygen'), E('n14') - 0.1, 'LESS OXYGEN NEEDED', R, 300, 'cream', 34)
source(Wd('n14', 'cold'), E('n14'), 'ScienceAlert (2016); Explorersweb (2022)')
# recap
chapter('e01', 'RECAP', ['WHAT SCIENCE', 'ACTUALLY SAYS'], dur=2.4, col=NAVY)
ev('check', Wd('e02', 'chimney.'), E('e03') - 0.1, x=R + 10, y=110, items=[(Wd('e02', 'chimney.'), 'HEAD IS NOT A CHIMNEY', 'x'), (Wd('e02', 'virus'), 'VIRUSES CAUSE COLDS', 'x'), (Wd('e02', 'steals'), 'ALCOHOL STEALS HEAT', 'x'),
    (Wd('e02', 'rub'), 'NEVER RUB FROSTBITE', 'x'), (Wd('e02', 'Melt'), 'MELT SNOW FIRST', 'x'), (Wd('e03', 'burn'), 'COLD BURNS A LITTLE EXTRA', 'v')])
tag(Wd('e04', 'comments.'), END, 'COMMENT BELOW', L, 150, 'cream', 40); icon(Wd('e04', 'comments.') + 0.1, END, '👇', L, 255, 80)
tag(Wd('e04', 'subscribe.'), END, 'SUBSCRIBE', R, 150, 'red', 52); icon(Wd('e04', 'subscribe.') + 0.1, END, '🔔', R, 260, 80)

# ---------------- layout: keep graphics off faces and off the caption band ----------------
HEADS = {}
_hp = os.path.join(os.path.dirname(os.path.abspath(tl)), '..', '..', '..', 'out', 'w_heads.json')
for cand in [os.environ.get('HEADS', ''), _hp, '/home/claude/rcl/out/w_heads.json']:
    if cand and os.path.exists(cand): HEADS = {int(k): v for k, v in json.load(open(cand)).items()}; break
FIXED = {'source', 'chapter', 'title'}
SIZE = {'bars': (434, 314), 'thermo': (330, 374), 'timer': (244, 244), 'ecg': (434, 204), 'body': (244, 354), 'heatout': (314, 314), 'decoys': (354, 314),
        'cells': (354, 274), 'painting': (374, 350), 'quote': (534, 224)}
def esize(e):
    k = e['kind']
    if k == 'tag': return pill(e['text'], e['style'], e['size']).size
    if k == 'icon': return emoji(e['ch'], e['size']).size
    if k == 'stamp': w, h = stamp_img(e['text'], e['col'], e['size']).size; return (int(w * 1.1), int(h * 1.3))
    if k == 'stat':
        f1, f2 = font(76), font(26); return (int(max(f1.getlength(e['big']), f2.getlength(e['label'])) + 70), 164)
    if k == 'check': return (480, 62 * len(e['items']) + 20)
    return SIZE[k]
def ebox(e, dx=0, dy=0):
    w, h = esize(e); x, y = e['x'] + dx, e['y'] + dy
    if e['kind'] == 'check': return (x - 240, y - 30, x + 240, y + h - 30)
    if e['kind'] == 'thermo': return (x - 92, y - 187, x + 238, y + 187)
    return (x - w / 2, y - h / 2, x + w / 2, y + h / 2)
def heads_in(t0, t1):
    out_ = []
    for f in range(int(t0 * FPS) // 3 * 3, int(t1 * FPS) + 1, 3): out_ += HEADS.get(f, [])
    return out_
def ov(a, b): return max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1]))
movable = [e for e in EV if e['kind'] not in FIXED]
# groups: overlapping in time and anchored close together (icon + its pill, stat pairs, ...)
gid = list(range(len(movable)))
def root(i):
    while gid[i] != i: i = gid[i]
    return i
for i, ea in enumerate(movable):
    for j in range(i):
        eb = movable[j]
        if ea['t0'] < eb['t1'] and eb['t0'] < ea['t1'] and abs(ea['x'] - eb['x']) < 300 and abs(ea['y'] - eb['y']) < 240 and abs(ea['t0'] - eb['t0']) < 1.2: gid[root(i)] = root(j)
groups = {}
for i, e in enumerate(movable): groups.setdefault(root(i), []).append(e)
placed = []   # (box, t0, t1)
for g in sorted(groups.values(), key=lambda g: min(e['t0'] for e in g)):
    t0, t1 = min(e['t0'] for e in g), max(e['t1'] for e in g)
    hb = [(b[0] - 12, b[1] - 12, b[2] + 12, b[3] + 8) for b in heads_in(t0 + 0.15, min(t1, t0 + 4.0))]
    def boxes(dx, dy): return [ebox(e, dx, dy) for e in g]
    def cost(dx, dy):
        bs = boxes(dx, dy); c = 0.0
        for b in bs:
            for h in hb: c += ov(b, h) * 3
            if b[3] > 590: c += (b[3] - 590) * (b[2] - b[0]) * 4      # caption band
            if b[1] < 8: c += (8 - b[1]) * (b[2] - b[0]) * 60
            if b[0] < 8: c += (8 - b[0]) * (b[3] - b[1]) * 60
            if b[2] > W - 8: c += (b[2] - W + 8) * (b[3] - b[1]) * 60
            if b[1] < 70 and b[2] > W - 420: c += 2000                  # keep the source credit corner clear
            for pb, p0, p1 in placed:
                if p0 < t1 and t0 < p1: c += ov(b, pb) * 5
        return c + (abs(dx) + abs(dy)) * 3
    best = (cost(0, 0), 0, 0)
    if best[0] > 0:
        for dx in range(-900, 901, 60):
            for dy in range(-300, 301, 30):
                c = cost(dx, dy)
                if c < best[0]: best = (c, dx, dy)
    for e in g: e['x'] += best[1]; e['y'] += best[2]
    for b in boxes(0, 0): placed.append((b, t0, t1))

# ---------------- rendering each overlay ----------------
CACHE = {}
def cached(key, fn):
    if key not in CACHE: CACHE[key] = fn()
    return CACHE[key]
def place(frame, im, x, y, s=1.0, rot=0.0, alpha=1.0):
    if s <= 0.02 or alpha <= 0.01: return
    if abs(s - 1) > 1e-3: im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.BICUBIC)
    if abs(rot) > 0.05: im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if alpha < 0.999: a = im.getchannel('A').point(lambda v: int(v * alpha)); im = im.copy(); im.putalpha(a)
    frame.alpha_composite(im, (int(x - im.width / 2), int(y - im.height / 2)))
def anim(e, t, din=0.28, dout=0.2):
    """scale / dy / rot for an element: pop in with overshoot + drop, idle bob, shrink out"""
    pin = (t - e['t0']) / din; pout = (e['t1'] - t) / dout; sg = 1 if (hash(e['kind'] + str(e['t0'])) & 1) else -1
    s = overshoot(pin) if pin < 1 else 1.0
    dy = -40 * (1 - ease(pin * 1.2)) + 3 * math.sin(t * 2.6 + e['t0'])
    rot = sg * (14 * (1 - ease(pin)) + 1.2 * math.sin(t * 2.1 + e['t0']))
    if pout < 1: s *= ease(pout) ** 0.8; rot += sg * 10 * (1 - pout)
    return s, dy, rot
def r_tag(fr, e, t):
    im = cached(('tag', e['text'], e['style'], e['size']), lambda: pill(e['text'], e['style'], e['size']))
    s, dy, rot = anim(e, t); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.35)
def r_icon(fr, e, t):
    im = emoji(e['ch'], e['size']); s, dy, rot = anim(e, t); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.6)
def r_stamp(fr, e, t):
    im = cached(('stamp', e['text'], e['col'], e['size']), lambda: stamp_img(e['text'], e['col'], e['size']))
    p = (t - e['t0']) / 0.18; s = 1 + 1.2 * (1 - ease(p)) if p < 1 else 1 + 0.03 * math.sin((t - e['t0']) * 30) * math.exp(-(t - e['t0']) * 5)
    pout = (e['t1'] - t) / 0.2
    if pout < 1: s *= ease(pout)
    sh = 6 * math.exp(-(t - e['t0']) * 7) * math.sin((t - e['t0']) * 60)
    place(fr, im, e['x'] + sh, e['y'], s, -8, min(1, p * 2 + 0.3))
def r_stat(fr, e, t):
    def mk():
        f1, f2 = font(76 * SS), font(26 * SS); w = int(max(f1.getlength(e['big']), f2.getlength(e['label'])) / SS + 56); h = 150
        im, d = card_box(w, h, CREAM); d.text(((w / 2 + 2) * SS, 62 * SS), e['big'], font=f1, fill=e['col'], anchor='mm')
        d.text(((w / 2 + 2) * SS, 122 * SS), e['label'], font=f2, fill=INK, anchor='mm'); return down(im)
    im = cached(('stat', e['big'], e['label']), mk); s, dy, rot = anim(e, t); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.3)
def r_source(fr, e, t):
    im = cached(('src', e['text']), lambda: pill('Source: ' + e['text'], 'navy', 17, pad=(14, 6)))
    p = ease((t - e['t0']) / 0.3) * ease((e['t1'] - t) / 0.3); place(fr, im, W - 20 - im.width / 2 + (1 - p) * 60, 36, 1, 0, p)
def r_chapter(fr, e, t):
    def mk():
        im, d = card_box(620, 230, CREAM)
        d.rounded_rectangle((180 * SS, 22 * SS, 440 * SS, 82 * SS), 18 * SS, fill=e['col'], outline=INK, width=4 * SS)
        d.text((310 * SS, 53 * SS), e['num'], font=font(36 * SS), fill=WHITE, anchor='mm')
        for i, l in enumerate(e['title']):
            sz = 50; f = font(sz * SS)
            while f.getlength(l) > 570 * SS: sz -= 2; f = font(sz * SS)
            d.text((312 * SS, (130 + i * 58) * SS), l, font=f, fill=INK, anchor='mm')
        return down(im)
    im = cached(('ch', e['num'], tuple(e['title'])), mk)
    pin = (t - e['t0']) / 0.35; pout = (e['t1'] - t) / 0.3; vis = ease(min(pin * 1.5, pout * 1.5, 1))
    dim = Image.new('RGBA', (W, H), (14, 22, 44, int(150 * vis))); fr.alpha_composite(dim)
    s_ = overshoot(pin) if pin < 1 else 1.0
    if pout < 1: s_ *= ease(pout)
    place(fr, im, C, 300 + 4 * math.sin(t * 2), s_ * 1.15, (1 - ease(pin)) * 8 if pin < 1 else 0.6 * math.sin(t * 1.7))
def r_title(fr, e, t):
    def mk():
        im = Image.new('RGBA', (1000 * SS, 300 * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.text((500 * SS, 100 * SS), e['line1'], font=font(96 * SS), fill=WHITE, anchor='mm', stroke_width=12 * SS, stroke_fill=INK)
        d.rounded_rectangle((300 * SS, 170 * SS, 700 * SS, 270 * SS), 24 * SS, fill=RED, outline=INK, width=6 * SS)
        d.text((500 * SS, 222 * SS), e['line2'], font=font(58 * SS), fill=WHITE, anchor='mm'); return down(im)
    im = cached(('title',), mk); s, dy, rot = anim(e, t, 0.4, 0.3); place(fr, im, C, 175 + dy, s, rot * 0.2)
def r_bars(fr, e, t):
    s, dy, rot = anim(e, t); k = ease((t - e['t_anim'] + 0.3) / 0.9)
    w, h = 420, 300; im, d = card_box(w, h, CREAM)
    d.text((w / 2 * SS, 36 * SS), e['title'], font=font(30 * SS), fill=INK, anchor='mm')
    n = len(e['items']); bw = 120
    for i, (lab, v, col, txt) in enumerate(e['items']):
        cx = w / (n + 1) * (i + 1); top = 255 - 175 * v * k
        d.rounded_rectangle(((cx - bw / 2) * SS, top * SS, (cx + bw / 2) * SS, 255 * SS), 10 * SS, fill=col, outline=INK, width=4 * SS)
        d.text((cx * SS, (top - 22) * SS), txt, font=font(28 * SS), fill=INK, anchor='mm')
        d.text((cx * SS, 280 * SS), lab, font=font(22 * SS), fill=INK, anchor='mm')
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.25)
def r_thermo(fr, e, t):
    s, dy, rot = anim(e, t); k = ease((t - e['t_anim']) / 1.4); v = e['v0'] + (e['v1'] - e['v0']) * k
    w, h = 170, 360; im, d = card_box(w, h, CREAM); cx = w / 2
    d.rounded_rectangle(((cx - 22) * SS, 40 * SS, (cx + 22) * SS, 270 * SS), 22 * SS, fill=WHITE, outline=INK, width=5 * SS)
    d.ellipse(((cx - 40) * SS, 250 * SS, (cx + 40) * SS, 330 * SS), fill=RED, outline=INK, width=5 * SS)
    top = 262 - 210 * v; d.rectangle(((cx - 12) * SS, top * SS, (cx + 12) * SS, 262 * SS), fill=RED)
    d.text((cx * SS, 290 * SS), e['label'], font=font(18 * SS), fill=WHITE, anchor='mm')
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.2)
    if k > 0.6:
        rd = cached(('rd', e['reading']), lambda: pill(e['reading'], 'red' if e['v1'] < e['v0'] else 'green', 34))
        place(fr, rd, e['x'] + 150, e['y'] - 40 + dy, overshoot((k - 0.6) / 0.3) * s)
def r_timer(fr, e, t):
    s, dy, rot = anim(e, t); w, h = 230, 230; im, d = card_box(w, h, CREAM); cx, cy, r = w / 2 + 2, h / 2 + 8, 92
    d.ellipse(((cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS), fill=WHITE, outline=INK, width=6 * SS)
    a = (t - e['t0']) * 4.0; d.line((cx * SS, cy * SS, (cx + 70 * math.sin(a)) * SS, (cy - 70 * math.cos(a)) * SS), fill=e['col'], width=8 * SS)
    d.rectangle(((cx - 20) * SS, (cy - r - 22) * SS, (cx + 20) * SS, (cy - r - 4) * SS), fill=INK)
    d.text((cx * SS, (cy + 40) * SS), e['txt'], font=font(34 * SS), fill=INK, anchor='mm')
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.3)
def r_ecg(fr, e, t):
    s, dy, rot = anim(e, t); w, h = 420, 190; im, d = card_box(w, h, (24, 32, 40)); col = (90, 230, 140)
    pts = []
    for i in range(0, 380, 3):
        x = 20 + i; tt = t * 1.6 - (380 - i) / 380 * 2.2; y = 110
        if e['t_beat'] is not None and tt > e['t_beat'] * 1.6 - 2.2 + 2.2 * (i / 380) * 0 and t > e['t_beat']:
            ph = (tt * 1.1) % 1
            if ph < 0.08: y -= 70 * math.sin(ph / 0.08 * math.pi)
            elif ph < 0.14: y += 25 * math.sin((ph - 0.08) / 0.06 * math.pi)
        pts.append((x * SS, y * SS))
    d.line(pts, fill=col, width=5 * SS, joint='curve')
    txt = 'HEARTBEAT' if (e['t_beat'] is not None and t > e['t_beat']) else 'NO PULSE'
    d.text((w / 2 * SS, 30 * SS), txt, font=font(24 * SS), fill=col if txt == 'HEARTBEAT' else (255, 110, 110), anchor='mm')
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.2)
def r_body(fr, e, t):
    s, dy, rot = anim(e, t)
    def mk(mode):
        w, h = 230, 340; im, d = card_box(w, h, CREAM); cx = w / 2 + 2
        cold, hot = (110, 160, 220), (226, 70, 50)
        head_c = hot if mode == 'claim' else (240, 150, 70); body_c = (90, 110, 150) if mode == 'claim' else (240, 150, 70)
        d.ellipse(((cx - 34) * SS, 26 * SS, (cx + 34) * SS, 94 * SS), fill=head_c, outline=INK, width=5 * SS)
        d.rounded_rectangle(((cx - 50) * SS, 100 * SS, (cx + 50) * SS, 220 * SS), 26 * SS, fill=body_c, outline=INK, width=5 * SS)
        for sx in (-1, 1):
            d.rounded_rectangle(((cx + sx * 54 - 14) * SS, 104 * SS, (cx + sx * 54 + 14) * SS, 205 * SS), 12 * SS, fill=body_c, outline=INK, width=4 * SS)
            d.rounded_rectangle(((cx + sx * 24 - 16) * SS, 215 * SS, (cx + sx * 24 + 16) * SS, 318 * SS), 12 * SS, fill=body_c, outline=INK, width=4 * SS)
        lab = '45%?' if mode == 'claim' else '7%'
        d.text(((cx + 70) * SS, 52 * SS), lab, font=font(30 * SS), fill=RED if mode == 'claim' else INK, anchor='mm')
        if mode == 'claim': d.text((cx * SS, 160 * SS), 'BUNDLED', font=font(18 * SS), fill=WHITE, anchor='mm')
        return down(im)
    im = cached(('body', e['mode']), lambda: mk(e['mode'])); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.25)
def r_heatout(fr, e, t):
    s, dy, rot = anim(e, t); w, h = 300, 300; im, d = card_box(w, h, CREAM); cx, cy = w / 2 + 2, h / 2 + 10
    d.ellipse(((cx - 60) * SS, (cy - 60) * SS, (cx + 60) * SS, (cy + 60) * SS), fill=(240, 150, 70), outline=INK, width=5 * SS)
    d.text((cx * SS, cy * SS), 'YOU', font=font(26 * SS), fill=INK, anchor='mm')
    for i in range(8):
        a = i / 8 * math.pi * 2; ph = ((t - e['t0']) * 0.9 + i * 0.13) % 1; r0 = 70 + 50 * ph
        x0, y0 = cx + math.cos(a) * r0, cy + math.sin(a) * r0; x1, y1 = cx + math.cos(a) * (r0 + 28), cy + math.sin(a) * (r0 + 28)
        d.line((x0 * SS, y0 * SS, x1 * SS, y1 * SS), fill=RED, width=8 * SS)
        d.polygon([(x1 * SS + math.cos(a) * 14 * SS, y1 * SS + math.sin(a) * 14 * SS), (x1 * SS + math.cos(a + 2.4) * 12 * SS, y1 * SS + math.sin(a + 2.4) * 12 * SS), (x1 * SS + math.cos(a - 2.4) * 12 * SS, y1 * SS + math.sin(a - 2.4) * 12 * SS)], fill=RED)
    d.text((cx * SS, 28 * SS), 'HEAT ESCAPES', font=font(24 * SS), fill=RED, anchor='mm')
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.2)
def r_decoys(fr, e, t):
    s, dy, rot = anim(e, t); w, h = 340, 300; im, d = card_box(w, h, CREAM); cx, cy = w / 2 + 2, h / 2 + 10
    vir = emoji('🦠', 70); k = ease((t - e['t_rel']) / 1.2)
    for i in range(14):
        a = i / 14 * math.pi * 2 + t * 0.6; r = 125 - 75 * k + 6 * math.sin(t * 4 + i)
        x, y = cx + math.cos(a) * r, cy + math.sin(a) * r * 0.8
        d.ellipse(((x - 13) * SS, (y - 13) * SS, (x + 13) * SS, (y + 13) * SS), fill=(205, 240, 255), outline=INK, width=4 * SS)
    im2 = down(im); im2.alpha_composite(vir, (int(cx - vir.width / 2), int(cy - vir.height / 2)))
    place(fr, im2, e['x'], e['y'] + dy, s, rot * 0.2)
def r_cells(fr, e, t):
    s, dy, rot = anim(e, t); w, h = 340, 260; im, d = card_box(w, h, CREAM); burst = t > e['t_burst']
    for i in range(6):
        cx, cy = 70 + (i % 3) * 100, 85 + (i // 3) * 100; r = 40 + (6 * math.sin((t - e['t_burst']) * 20) if burst and i in (1, 3, 5) else 0)
        if burst and i in (1, 3, 5) and t - e['t_burst'] > 0.3:
            for j in range(6): a = j * 1.05; d.line(((cx + math.cos(a) * 20) * SS, (cy + math.sin(a) * 20) * SS, (cx + math.cos(a) * 46) * SS, (cy + math.sin(a) * 46) * SS), fill=RED, width=5 * SS)
            continue
        d.ellipse(((cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS), fill=(250, 200, 190), outline=INK, width=4 * SS)
        for j in range(3): a = j * 2.1 + i; d.polygon([((cx + math.cos(a) * 6) * SS, (cy + math.sin(a) * 6) * SS), ((cx + math.cos(a) * 26) * SS, (cy + math.sin(a) * 26 - 4) * SS), ((cx + math.cos(a) * 26 + 6) * SS, (cy + math.sin(a) * 26 + 4) * SS)], fill=(120, 190, 235))
    place(fr, down(im), e['x'], e['y'] + dy, s, rot * 0.2)
def r_painting(fr, e, t):
    def mk():
        w, h = 360, 290; im = Image.new('RGBA', ((w + 14) * SS, (h + 60) * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        d.rectangle((8 * SS, 8 * SS, (w + 8) * SS, (h + 8) * SS), fill=(36, 23, 38))
        d.rectangle((0, 0, w * SS, h * SS), fill=(196, 150, 60), outline=INK, width=5 * SS)
        d.rectangle((24 * SS, 24 * SS, (w - 24) * SS, (h - 24) * SS), fill=(214, 226, 236), outline=INK, width=4 * SS)
        d.polygon([(24 * SS, 200 * SS), (130 * SS, 110 * SS), (230 * SS, 190 * SS), ((w - 24) * SS, 130 * SS), ((w - 24) * SS, (h - 24) * SS), (24 * SS, (h - 24) * SS)], fill=(244, 247, 251))
        dog = emoji('🐕', 120 * SS // 2 * 2); im.alpha_composite(dog, (int(120 * SS), int(130 * SS)))
        d.rounded_rectangle((200 * SS, 200 * SS, 236 * SS, 228 * SS), 8 * SS, fill=(140, 90, 40), outline=INK, width=3 * SS)
        d.rounded_rectangle(((w / 2 - 60) * SS, (h + 10) * SS, (w / 2 + 60) * SS, (h + 50) * SS), 6 * SS, fill=(196, 150, 60), outline=INK, width=3 * SS)
        d.text((w / 2 * SS, (h + 30) * SS), 'LANDSEER, 1820', font=font(14 * SS), fill=INK, anchor='mm')
        return down(im)
    im = cached(('painting',), mk); s, dy, rot = anim(e, t); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.2)
def r_quote(fr, e, t):
    def mk():
        w, h = 520, 210; im, d = card_box(w, h, YEL)
        for i, l in enumerate(e['lines']): d.text(((w / 2 + 2) * SS, (50 + i * 56) * SS), l, font=font(32 * SS), fill=INK, anchor='mm')
        return down(im)
    im = cached(('quote',), mk); s, dy, rot = anim(e, t, 0.35); place(fr, im, e['x'], e['y'] + dy, s, rot * 0.15)
def r_check(fr, e, t):
    s, dy, _ = anim(e, t, 0.3)
    for i, (ti, text, mark) in enumerate(e['items']):
        if t < ti: continue
        p = (t - ti) / 0.25; im = cached(('chk', text, mark), lambda: pill(('✓ ' if False else '') + text, 'green' if mark == 'v' else 'cream', 28, pad=(18, 8)))
        mk = emoji('✅' if mark == 'v' else '❌', 34)
        x = e['x'] + (1 - overshoot(p)) * 200; y = e['y'] + i * 62 + dy
        place(fr, im, x + 20, y, s); place(fr, mk, x - im.width / 2 - 8, y, s * overshoot(p))
RENDER = {k[2:]: v for k, v in globals().items() if k.startswith('r_')}

# ---------------- transitions (from the Shorts post step, 16:9) ----------------
CHAP = {'h01', 'k01', 'a01', 'f01', 's01', 'b01', 'n01', 'e01'}
cyc = ['whipL', 'swipeU', 'whipR', 'quick', 'swipeD', 'quick']
CUTS = {}
for i, k in enumerate(ORDER[1:]):
    CUTS[SHOT[k]] = 'zoomIn' if k in CHAP else cyc[i % len(cyc)]
names = {}
if not ONLY_CUES:
    names = {int(re.fullmatch(r'element-0*(\d+)\.jpeg', n).group(1)): n for n in os.listdir(src) if n.endswith('.jpeg')}
def load(f): f = min(max(f, 0), TOTAL - 1); return np.asarray(Image.open(os.path.join(src, names[f])).convert('RGB'), np.float32)
def ease_in(x): return x * x * x
def mblur(a, n, axis):
    n = int(n)
    if n < 2: return a
    pad = [(0, 0)] * 3; pad[axis] = (n // 2, n - n // 2)
    p = np.pad(a, pad, mode='edge'); c = np.cumsum(p, axis=axis, dtype=np.float64)
    c = np.concatenate([np.zeros_like(np.take(c, [0], axis=axis)), c], axis=axis)
    Lx = a.shape[axis]; hi = np.take(c, np.arange(n, n + Lx), axis=axis); lo = np.take(c, np.arange(0, Lx), axis=axis)
    return ((hi - lo) / n).astype(np.float32)
def shift(a, d, axis): d = int(round(d)); return a if d == 0 else np.roll(a, d, axis=axis)
def zoom(a, s):
    if abs(s - 1) < 1e-3: return a
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); w, h = int(W * s), int(H * s); im = im.resize((w, h), Image.BILINEAR); x, y = (w - W) // 2, (h - H) // 2
    if s >= 1: return np.asarray(im.crop((x, y, x + W, y + H)), np.float32)
    bg = Image.fromarray(a.clip(0, 255).astype(np.uint8)); bg.paste(im, (-x, -y)); return np.asarray(bg, np.float32)
def zblur(a, s, amt):
    if amt < 0.01: return zoom(a, s)
    acc = np.zeros_like(a)
    for i in range(5): acc += zoom(a, s * (1 + amt * i / 4))
    return acc / 5
def trans_frame(f):
    for c, kind in CUTS.items():
        o = f - c
        if kind == 'quick':
            if o in (-1, 0): return zblur(load(f), 1.05 if o == -1 else 1.035, 0.035)
            continue
        if not -3 <= o <= 2: continue
        old = o < 0; p = (o + 3.5) / 6; u = (p / 0.5) if old else ((1 - p) / 0.5); u = ease_in(min(1, u + 0.12)); img = load(f)
        if kind in ('whipL', 'whipR', 'swipeU', 'swipeD'):
            axis = 1 if kind.startswith('whip') else 0; Lx = W if axis == 1 else H; sgn = (-1 if kind in ('whipL', 'swipeU') else 1)
            img = mblur(shift(img, sgn * Lx * 0.38 * u * (1 if old else -1), axis), 20 + 160 * u, axis)
        else:
            s = (1 + 0.3 * u) if old else (1 - 0.15 * u); img = zblur(img, s, 0.08 * u)
        return img
    return None

# ---------------- captions (bottom, 1-3 words, active word yellow) ----------------
YELC = (255, 229, 0); BASE, ACT, STROKE, CY, MAXW = 46, 51, 6, 650, 980
NC = []
for i, j in CAPS:
    a = i
    while a <= j:
        b = a
        while b + 1 <= j and sum(font(BASE).getlength(WORDS[q][0].upper()) for q in range(a, b + 2)) + 18 * (b + 1 - a) <= MAXW: b += 1
        NC.append([a, b]); a = b + 1
chunks = []
for k, (i, j) in enumerate(NC):
    st = WORDS[i][1]; en = WORDS[NC[k + 1][0]][1] if k + 1 < len(NC) else WORDS[j][2] + 0.3
    if k + 1 < len(NC) and en - WORDS[j][2] > 0.6: en = WORDS[j][2] + 0.35
    chunks.append((st, en, i, j))
CC = {}
def chunk_img(ci, act):
    if (ci, act) in CC: return CC[(ci, act)]
    st, en, i, j = chunks[ci]; ws = [WORDS[q][0].upper() for q in range(i, j + 1)]
    szs = [ACT if q + i == act else BASE for q in range(len(ws))]; gap = 18; widths = [font(s).getlength(w) for s, w in zip(szs, ws)]
    tw = sum(widths) + gap * (len(ws) - 1); pad = 24; hh = int(ACT * 1.5) + 2 * pad
    im = Image.new('RGBA', (int(tw) + 2 * pad, hh), (0, 0, 0, 0)); sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = pad; by = pad + int(ACT * 1.05)
    for q, (w, s, wd) in enumerate(zip(ws, szs, widths)):
        f = font(s); ds.text((x + 2, by + 5), w, font=f, fill=(0, 0, 0, 150), anchor='ls', stroke_width=STROKE, stroke_fill=(0, 0, 0, 150))
        d.text((x, by), w, font=f, fill=YELC if q + i == act else WHITE, anchor='ls', stroke_width=STROKE, stroke_fill=INK); x += wd + gap
    sh = sh.filter(ImageFilter.GaussianBlur(4)); sh.alpha_composite(im); CC[(ci, act)] = sh; return sh
def draw_caps(img, t):
    for ci, (st, en, i, j) in enumerate(chunks):
        if not st - 0.001 <= t < en: continue
        act = i
        for q in range(i, j + 1):
            if WORDS[q][1] <= t + 0.001: act = q
        lay = chunk_img(ci, act); e = (t - st) * FPS / 4; s = 0.8 + 0.2 * overshoot(e)
        if abs(s - 1) > 1e-3: lay = lay.resize((max(1, int(lay.width * s)), max(1, int(lay.height * s))), Image.BICUBIC)
        img.alpha_composite(lay, ((W - lay.width) // 2, CY - lay.height // 2 + int(14 * (1 - min(e, 1)) ** 2))); break

# ---------------- sound cues ----------------
SND = {'tag': 'pop', 'icon': 'pop_soft', 'stamp': 'stamp', 'stat': 'ding', 'chapter': 'whoosh_soft', 'title': 'chime_up', 'bars': 'slide', 'thermo': 'slide', 'timer': 'tick', 'ecg': 'tick',
       'quote': 'paper', 'painting': 'paper', 'check': 'pop', 'body': 'pop_soft', 'heatout': 'swish', 'decoys': 'pop_soft', 'cells': 'pop_soft'}
if CUES:
    cues = []; last = -9
    for e in sorted(EV, key=lambda e: e['t0']):
        if e['kind'] == 'source': continue
        s = SND.get(e['kind']); strong = e['kind'] in ('stamp', 'chapter', 'stat', 'title')
        if s and (strong or e['t0'] - last > 0.35): cues.append({'t': round(e['t0'], 3), 's': s, 'v': 0.3, 'why': e['kind']}); last = e['t0']
        if e['kind'] == 'check':
            for ti, _, mk in e['items']: cues.append({'t': round(ti, 3), 's': 'ding' if mk == 'v' else 'pop', 'v': 0.3, 'why': 'checklist'})
        if e['kind'] == 'ecg' and e.get('t_beat'): cues.append({'t': round(e['t_beat'], 3), 's': 'chime_up', 'v': 0.3, 'why': 'heart starts'})
    json.dump(sorted(cues, key=lambda c: c['t']), open(CUES, 'w')); print('cues', len(cues), 'events', len(EV))
if ONLY_CUES: sys.exit()

os.makedirs(out, exist_ok=True)
last = TOTAL - 1 if a1 is None else min(a1, TOTAL - 1)
for f in range(a0, last + 1):
    o = os.path.join(out, f'{f:05d}.jpg')
    if os.path.exists(o) and os.path.getsize(o) > 1000: continue
    if f not in names: print('missing frame', f); continue
    a = trans_frame(f)
    if a is None: a = load(f)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA'); t = f / FPS
    for e in EV:
        if e['t0'] <= t < e['t1']: RENDER[e['kind']](im, e, t)
    draw_caps(im, t)
    im.convert('RGB').save(o, quality=93)
print('post done', a0, last)
