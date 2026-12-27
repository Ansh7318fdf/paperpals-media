#!/usr/bin/env python3
"""Molasses flood post (from the Taipei 101 post) (from the Goosebumps v2 post): transitions at the cuts + animated word-by-word captions, drawn over the clean (caption-free) frames.
usage: post.py <clean_frames_dir> <timeline.ts with WORDS/CAPS/SHOT_START> <font.ttf> <out_frames_dir> [first last]
Transitions (each 3 frames out + 3 frames in, eased, with motion blur): whipL/whipR (horizontal), swipeU/swipeD (vertical),
zoomIn/zoomOut (zoom blur), quick (2-frame cross-zoom). Captions: 1-3 words, ALL CAPS, Archivo Black, white with a thick dark
outline and a soft shadow, the spoken word yellow #FFE500 and a little bigger; each chunk pops in (scale overshoot + rise) and the
active word bounces when it starts. Captions are drawn AFTER the transitions, so they stay sharp."""
import sys, os, re, json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, tl, font_p, out = sys.argv[1:5]
a0, a1 = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (0, None)
W, H, FPS = 1080, 1920, 30
T = open(tl).read()
WORDS = json.loads(re.search(r'export const WORDS: [^=]+= (\[.*?\]);', T).group(1))
CAPS = json.loads(re.search(r'export const CAPS: [^=]+= (\[.*?\]);', T).group(1))
SHOT = json.loads(re.search(r'export const SHOT_START: [^=]+= (\{.*?\});', T).group(1))
END = float(re.search(r'export const VOICE_END = ([\d.]+);', T).group(1))
TOTAL = math.ceil(END * FPS)
os.makedirs(out, exist_ok=True)
names = {int(re.fullmatch(r'element-0*(\d+)\.jpeg', n).group(1)): n for n in os.listdir(src) if n.endswith('.jpeg')}
def load(f): f = min(max(f, 0), TOTAL - 1); return np.asarray(Image.open(os.path.join(src, names[f])).convert('RGB'), np.float32)

# ---------------- transitions ----------------
KIND = {'burst': 'zoomIn', 'wave': 'whipL', 'leak': 'swipeU', 'study': 'zoomOut', 'cold': 'whipR', 'summer': 'swipeD'}
CUTS = {SHOT[k]: v for k, v in KIND.items() if k in SHOT}
def ease_in(x): return x * x * x
def mblur(a, n, axis):
    """box motion blur of length n px along axis (1 = x, 0 = y), edge-clamped"""
    n = int(n)
    if n < 2: return a
    pad = [(0, 0)] * 3; pad[axis] = (n // 2, n - n // 2)
    p = np.pad(a, pad, mode='edge'); c = np.cumsum(p, axis=axis, dtype=np.float64)
    c = np.concatenate([np.zeros_like(np.take(c, [0], axis=axis)), c], axis=axis)
    L = a.shape[axis]; hi = np.take(c, np.arange(n, n + L), axis=axis); lo = np.take(c, np.arange(0, L), axis=axis)
    return ((hi - lo) / n).astype(np.float32)
def shift(a, d, axis):
    d = int(round(d))
    if d == 0: return a
    return np.roll(a, d, axis=axis)
def zoom(a, s):
    if abs(s - 1) < 1e-3: return a
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); w, h = int(W * s), int(H * s)
    im = im.resize((w, h), Image.BILINEAR); x, y = (w - W) // 2, (h - H) // 2
    if s >= 1: return np.asarray(im.crop((x, y, x + W, y + H)), np.float32)
    bg = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((W, H)); bg.paste(im, (-x, -y)); return np.asarray(bg, np.float32)
def zblur(a, s, amt):
    """zoom to scale s with a zoom (radial) blur of strength amt"""
    if amt < 0.01: return zoom(a, s)
    acc = np.zeros_like(a)
    for i in range(6): acc += zoom(a, s * (1 + amt * i / 5))
    return acc / 6
def trans_frame(f):
    """returns an image for frame f if it lies in a transition window, else None"""
    for c, kind in CUTS.items():
        o = f - c
        if kind == 'quick':
            if o in (-1, 0):
                k = 0.06 if o == -1 else 0.04
                return zblur(load(f), 1 + k, 0.04)
            continue
        if not -3 <= o <= 2: continue
        old = o < 0; p = (o + 3.5) / 6           # 0..1 across the window
        u = (p / 0.5) if old else ((1 - p) / 0.5)   # 1 at the cut, 0 at the window edges
        u = ease_in(min(1, u + 0.12))
        img = load(f)
        if kind in ('whipL', 'whipR', 'swipeU', 'swipeD'):
            axis = 1 if kind.startswith('whip') else 0; L = W if axis == 1 else H
            sgn = (-1 if kind in ('whipL', 'swipeU') else 1)
            d = sgn * L * 0.38 * u * (1 if old else -1)
            img = mblur(shift(img, d, axis), 30 + 230 * u, axis)
            if o in (-1, 0):   # cross-blend the two frames at the cut
                other = load(c if old else c - 1); d2 = sgn * L * 0.38 * (1 if not old else -1)
                img = 0.72 * img + 0.28 * mblur(shift(other, d2 * 0.9, axis), 260, axis)
        else:   # zoomIn: old pushes in, new arrives from big; zoomOut: the reverse
            zin = kind == 'zoomIn'
            s = (1 + 0.35 * u) if (old == zin) else (1 - 0.18 * u)
            img = zblur(img, s, 0.10 * u)
        return img
    return None

# ---------------- captions ----------------
FONT = {}
def font(sz):
    if sz not in FONT: FONT[sz] = ImageFont.truetype(font_p, sz)
    return FONT[sz]
INK, YEL, WHITE = (18, 12, 20), (255, 229, 0), (255, 255, 255)
BASE, ACT, STROKE, CY, MAXW = 92, 100, 10, 1300, 960
# split any chunk that would not fit at full size (keeps every caption big)
def fits(i, j): return sum(font(BASE).getlength(WORDS[q][0].upper()) for q in range(i, j + 1)) + 26 * (j - i) + (ACT - BASE) * 6 <= MAXW
NC = []
for i, j in CAPS:
    a = i
    while a <= j:
        b = a
        while b + 1 <= j and fits(a, b + 1): b += 1
        NC.append([a, b]); a = b + 1
CAPS = NC
chunks = []
for k, (i, j) in enumerate(CAPS):
    st = WORDS[i][1]; en = WORDS[CAPS[k + 1][0]][1] if k + 1 < len(CAPS) else WORDS[j][2] + 0.25
    if k + 1 < len(CAPS) and en - WORDS[j][2] > 0.6: en = WORDS[j][2] + 0.35
    chunks.append((st, en, i, j))
CACHE = {}
def chunk_img(ci, act):
    key = (ci, act)
    if key in CACHE: return CACHE[key]
    st, en, i, j = chunks[ci]; ws = [WORDS[q][0].upper() for q in range(i, j + 1)]
    sc = 1.0
    while True:
        szs = [int((ACT if q + i == act else BASE) * sc) for q in range(len(ws))]
        gap = int(26 * sc); widths = [font(s).getlength(w) for s, w in zip(szs, ws)]
        tw = sum(widths) + gap * (len(ws) - 1)
        if tw <= MAXW or sc < 0.5: break
        sc *= 0.94
    pad = 40; hh = int(ACT * sc * 1.5) + 2 * pad
    im = Image.new('RGBA', (int(tw) + 2 * pad, hh), (0, 0, 0, 0))
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); d, ds = ImageDraw.Draw(im), ImageDraw.Draw(sh)
    x = pad; base_y = pad + int(ACT * sc * 1.08)
    for q, (w, s, wd) in enumerate(zip(ws, szs, widths)):
        f = font(s); col = YEL if q + i == act else WHITE
        ds.text((x + 2, base_y + 9), w, font=f, fill=(0, 0, 0, 150), anchor='ls', stroke_width=STROKE, stroke_fill=(0, 0, 0, 150))
        d.text((x, base_y), w, font=f, fill=col, anchor='ls', stroke_width=STROKE, stroke_fill=INK)
        x += wd + gap
    sh = sh.filter(ImageFilter.GaussianBlur(7)); sh.alpha_composite(im)
    CACHE[key] = sh; return sh
def overshoot(x):
    x = min(max(x, 0), 1); return 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2 if x < 1 else 1
def draw_caps(img, f):
    t = f / FPS
    for ci, (st, en, i, j) in enumerate(chunks):
        if not st - 0.001 <= t < en: continue
        act = i
        for q in range(i, j + 1):
            if WORDS[q][1] <= t + 0.001: act = q
        lay = chunk_img(ci, act)
        e = (t - st) * FPS / 5                           # chunk pop-in over 5 frames
        s = 0.72 + 0.28 * overshoot(e)
        wa = (t - WORDS[act][1]) * FPS / 4                # active-word bounce
        s *= 1 + 0.05 * math.sin(math.pi * min(max(wa, 0), 1))
        rise = int(26 * (1 - min(e, 1)) ** 2)
        if abs(s - 1) > 1e-3: lay = lay.resize((max(1, int(lay.width * s)), max(1, int(lay.height * s))), Image.BICUBIC)
        LOW = any(SHOT[k] <= f < SHOT[n] for k, n in [('burst', 'wave'), ('cold', 'summer')]) or f >= SHOT['summer']
        cy = 1525 if LOW else CY   # captions below the characters in the burst / cold / summer shots (never over faces)
        x = (W - lay.width) // 2; y = cy - lay.height // 2 + rise
        img.alpha_composite(lay, (x, y))
        break
    return img

last = TOTAL - 1 if a1 is None else min(a1, TOTAL - 1)
for f in range(a0, last + 1):
    o = os.path.join(out, f'{f:05d}.jpg')
    if os.path.exists(o) and os.path.getsize(o) > 1000: continue
    a = trans_frame(f)
    if a is None: a = load(f)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')
    im = draw_caps(im, f).convert('RGB')
    im.save(o, quality=95)
print('post done', a0, last, 'cuts', CUTS)
