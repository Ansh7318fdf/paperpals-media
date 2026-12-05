import sys, os, math, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw
import ppkit as M
from ppkit import make_sprite, put, clamp, ease_out, ease_in, ease_io, ease_out_back, popv, prog

W, H, FPS = 1080, 1920, 30
ROOT = os.environ.get("PP_OUT", os.getcwd())
SR = 24000
LANG = os.environ.get("LANG_VO", "en")

# ------------------------------------------------------------ script
LINES = {
 "en": [("This is Pip!", "pip", .5), ("Pip is a happy, yellow star.", "happy", .5),
        ("Oh no! Here comes the rain!", "rain", 1.0), ("Pip lost its yellow!", "lost", .9),
        ("Let's help Pip find its colour!", "help", 1.1),
        ("Look!", "look1", .5), ("Red! Like an apple.", "red", .7), ("Is Pip red?", "isred", .5), ("No!", "nored", 1.6),
        ("Blue! Like a water drop.", "blue", .7), ("Is Pip blue?", "isblue", .5), ("No!", "noblue", 1.6),
        ("Green! Like a leaf.", "green", .7), ("Is Pip green?", "isgreen", .5), ("No!", "nogreen", 1.4),
        ("Look! The sun is coming out!", "sun", .8), ("Yellow! Like the sun.", "yellow", .7),
        ("Is Pip yellow?", "isyellow", .5), ("Yes!", "yes", 1.2), ("Pip found its colour!", "found", .9),
        ("Red!", "r_red", .35), ("Blue!", "r_blue", .35), ("Green!", "r_green", .35), ("And yellow!", "r_yellow", .8),
        ("Which colour do you like best?", "q", .4), ("Say it out loud!", "q2", 3.2), ("Great job! Bye-bye!", "bye", 1.8)],
}
VOICE = {"en": ("af_heart", "en-us")}

def timeline():
    from kokoro_onnx import Kokoro
    k = None
    os.makedirs(f"{ROOT}/vo_{LANG}", exist_ok=True)
    E, chunks, t = {}, [], 0.5
    v, lc = VOICE[LANG]
    for i, (txt, ev, gap) in enumerate(LINES[LANG]):
        fn = f"{ROOT}/vo_{LANG}/{i}.npy"
        if not os.path.exists(fn):
            k = k or Kokoro(M.TOOLS + "/kokoro.onnx", M.TOOLS + "/voices.bin")
            a, _ = k.create(txt, voice=v, speed=0.92, lang=lc); np.save(fn, a.astype(np.float32))
        a = np.load(fn); idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(idx[0] - 240, 0): idx[-1] + 480]
        E[ev] = t; chunks.append((t, a, txt)); t += len(a) / SR + gap
    return E, chunks, t + 0.4

E, CHUNKS, TOTAL = timeline()

# ------------------------------------------------------------ art
YEL = (255, 200, 40); RED = (232, 52, 60); BLU = (50, 140, 235); GRN = (70, 185, 90); WHT = (238, 240, 244)
COLS = {"yellow": YEL, "red": RED, "blue": BLU, "green": GRN, "white": WHT}
BLACK = (38, 38, 44)

def star_pts(cx, cy, R, r, rot=-90):
    return [(cx + (R if i % 2 == 0 else r) * math.cos(math.radians(rot + i * 36)),
             cy + (R if i % 2 == 0 else r) * math.sin(math.radians(rot + i * 36))) for i in range(10)]

def lighten(c, f=0.25): return tuple(int(v + (255 - v) * f) for v in c)

S = 460
def pip_body(col):
    def fn(d, K, P):
        c = S / 2
        d.polygon([(P + x * K, P + y * K) for x, y in star_pts(c, c * 1.06, c * .98, c * .5)], fill=col)
        d.polygon([(P + x * K, P + y * K) for x, y in star_pts(c, c * 1.06, c * .62, c * .32)], fill=lighten(col))
    return make_sprite(S, S, fn, sh_off=(7, 12), sh_blur=11)

def face(kind, size=S, cheeks=True):
    def fn(d, K, P):
        c = size / 2; e = size * .06; cy = c * 1.06 - size * .07
        for ex in (c - size * .11, c + size * .11):
            if kind == "blink":
                d.arc((P + (ex - e) * K, P + (cy - e * .2) * K, P + (ex + e) * K, P + (cy + e * 1.3) * K), 200, 340, fill=BLACK, width=int(size * .02 * K))
            else:
                d.ellipse((P + (ex - e) * K, P + (cy - e * .6) * K, P + (ex + e) * K, P + (cy + e * 1.4) * K), fill=BLACK)
                d.ellipse((P + (ex - e * .4) * K, P + (cy - e * .2) * K, P + (ex + e * .1) * K, P + (cy + e * .3) * K), fill=(255, 255, 255))
        my = cy + size * .1
        if kind in ("happy", "blink"):
            d.arc((P + (c - size * .12) * K, P + (my - size * .08) * K, P + (c + size * .12) * K, P + (my + size * .1) * K), 20, 160, fill=BLACK, width=int(size * .025 * K))
        elif kind == "sad":
            d.arc((P + (c - size * .1) * K, P + (my + size * .03) * K, P + (c + size * .1) * K, P + (my + size * .17) * K), 200, 340, fill=BLACK, width=int(size * .025 * K))
            d.ellipse((P + (c + size * .13) * K, P + (cy + e * 1.6) * K, P + (c + size * .16) * K, P + (cy + e * 2.6) * K), fill=(120, 190, 255))
        elif kind == "oh":
            d.ellipse((P + (c - size * .035) * K, P + (my + size * .01) * K, P + (c + size * .035) * K, P + (my + size * .1) * K), fill=BLACK)
        elif kind == "big":
            d.chord((P + (c - size * .13) * K, P + (my - size * .1) * K, P + (c + size * .13) * K, P + (my + size * .13) * K), 0, 180, fill=BLACK)
            d.chord((P + (c - size * .07) * K, P + (my + size * .03) * K, P + (c + size * .07) * K, P + (my + size * .13) * K), 0, 180, fill=(240, 110, 120))
        if cheeks:
            for ex in (c - size * .2, c + size * .2):
                d.ellipse((P + (ex - size * .045) * K, P + (my - size * .02) * K, P + (ex + size * .045) * K, P + (my + size * .04) * K), fill=(255, 140, 120, 200))
    return make_sprite(size, size, fn, shadow=False, tex=False)

def small_face(d, K, P, cx, cy, s):
    e = s * .07
    for ex in (cx - s * .14, cx + s * .14):
        d.ellipse((P + (ex - e) * K, P + (cy - e) * K, P + (ex + e) * K, P + (cy + e * 1.5) * K), fill=BLACK)
        d.ellipse((P + (ex - e * .4) * K, P + (cy - e * .5) * K, P + (ex + e * .1) * K, P + cy * K), fill=(255, 255, 255))
    d.arc((P + (cx - s * .13) * K, P + (cy + s * .02) * K, P + (cx + s * .13) * K, P + (cy + s * .2) * K), 20, 160, fill=BLACK, width=int(s * .03 * K))

def apple():
    s = 250
    def fn(d, K, P):
        d.ellipse((P + 10 * K, P + 50 * K, P + 140 * K, P + 245 * K), fill=RED)
        d.ellipse((P + 110 * K, P + 50 * K, P + 240 * K, P + 245 * K), fill=RED)
        d.ellipse((P + 40 * K, P + 75 * K, P + 90 * K, P + 125 * K), fill=lighten(RED, .4))
        d.rectangle((P + 118 * K, P + 10 * K, P + 132 * K, P + 70 * K), fill=(120, 75, 40))
        d.ellipse((P + 135 * K, P + 5 * K, P + 215 * K, P + 45 * K), fill=GRN)
        small_face(d, K, P, 125, 150, 200)
    return make_sprite(s, s, fn)

def drop():
    s = 250
    def fn(d, K, P):
        d.ellipse((P + 25 * K, P + 70 * K, P + 225 * K, P + 250 * K), fill=BLU)
        d.polygon([(P + 125 * K, P), (P + 36 * K, P + 130 * K), (P + 214 * K, P + 130 * K)], fill=BLU)
        d.ellipse((P + 60 * K, P + 110 * K, P + 95 * K, P + 160 * K), fill=lighten(BLU, .5))
        small_face(d, K, P, 125, 170, 200)
    return make_sprite(s, s + 5, fn)

def leaf():
    s = 260
    def fn(d, K, P):
        big = Image.new("RGBA", (s * K, s * K), (0, 0, 0, 0)); bd = ImageDraw.Draw(big)
        bd.ellipse((30 * K, 70 * K, 230 * K, 190 * K), fill=GRN)
        bd.line([(30 * K, 130 * K), (230 * K, 130 * K)], fill=lighten(GRN, .35), width=6 * K)
        for x in (80, 130, 180):
            bd.line([(x * K, 130 * K), ((x + 25) * K, 95 * K)], fill=lighten(GRN, .35), width=4 * K)
            bd.line([(x * K, 130 * K), ((x + 25) * K, 165 * K)], fill=lighten(GRN, .35), width=4 * K)
        bd.line([(5 * K, 150 * K), (40 * K, 130 * K)], fill=(110, 140, 60), width=8 * K)
        big = big.rotate(-25, resample=Image.BICUBIC)
        d._image.alpha_composite(big, (P, P))
        small_face(d, K, P, 125, 120, 190)
    return make_sprite(s, s, fn)

def sun_core():
    s = 230
    def fn(d, K, P):
        d.ellipse((P, P, P + s * K, P + s * K), fill=YEL)
        d.ellipse((P + 25 * K, P + 25 * K, P + (s - 25) * K, P + (s - 25) * K), fill=lighten(YEL, .3))
        small_face(d, K, P, s / 2, s / 2 - 5, 210)
    return make_sprite(s, s, fn)

def sun_rays():
    s = 420
    def fn(d, K, P):
        c = s / 2
        for i in range(12):
            a = math.radians(i * 30)
            pts = [(c + 140 * math.cos(a - .13), c + 140 * math.sin(a - .13)), (c + 205 * math.cos(a), c + 205 * math.sin(a)),
                   (c + 140 * math.cos(a + .13), c + 140 * math.sin(a + .13))]
            d.polygon([(P + x * K, P + y * K) for x, y in pts], fill=(255, 170, 30))
    return make_sprite(s, s, fn, sh_a=60)

def cloud():
    s = 420
    def fn(d, K, P):
        for x, y, r in [(110, 150, 85), (210, 110, 110), (310, 150, 85), (210, 175, 90), (130, 190, 60), (300, 190, 60)]:
            d.ellipse((P + (x - r) * K, P + (y - r) * K, P + (x + r) * K, P + (y + r) * K), fill=(150, 160, 178))
        e = 8
        for ex in (180, 240):
            d.ellipse((P + (ex - e) * K, P + (150 - e) * K, P + (ex + e) * K, P + (150 + e * 1.4) * K), fill=BLACK)
        d.line([(P + 165 * K, P + 125 * K), (P + 195 * K, P + 135 * K)], fill=BLACK, width=5 * K)
        d.line([(P + 255 * K, P + 125 * K), (P + 225 * K, P + 135 * K)], fill=BLACK, width=5 * K)
    return make_sprite(s, 260, fn)

def rainbow():
    w, h = 920, 470
    def fn(d, K, P):
        cols = [RED, (255, 150, 40), YEL, GRN, BLU]
        for i, c in enumerate(cols):
            r = 450 - i * 42
            d.ellipse((P + (460 - r) * K, P + (460 - r) * K, P + (460 + r) * K, P + (460 + r) * K), fill=c)
        r = 450 - 5 * 42
        d.ellipse((P + (460 - r) * K, P + (460 - r) * K, P + (460 + r) * K, P + (460 + r) * K), fill=(0, 0, 0, 0))
        d.rectangle((P, P + 460 * K, P + 920 * K, P + 940 * K), fill=(0, 0, 0, 0))
    return make_sprite(w, h, fn, sh_a=60)

def background():
    y = np.linspace(0, 1, H)[:, None, None]
    top = np.array([120, 190, 245], np.float32); bot = np.array([200, 232, 252], np.float32)
    img = np.broadcast_to(top + (bot - top) * y, (H, W, 3)).copy()
    img *= (np.random.default_rng(3).random((H, W, 1)) * .04 + .98)
    bg = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    d = ImageDraw.Draw(bg)
    for (cx, cy, s) in [(170, 300, 1.0), (930, 250, .8), (820, 760, .6), (120, 900, .7)]:
        for dx, dy, r in [(-60, 0, 50), (0, -25, 65), (60, 0, 50), (0, 15, 55)]:
            d.ellipse((cx + (dx - r) * s, cy + (dy - r) * s, cx + (dx + r) * s, cy + (dy + r) * s), fill=(250, 252, 255))
    return bg

def hills():
    h = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(h)
    for col, yy, amp, ph in [((150, 215, 150), 1430, 55, 0), ((110, 195, 120), 1530, 45, 2)]:
        d.polygon([(x, yy + amp * math.sin(x / 210 + ph)) for x in range(0, W + 20, 20)] + [(W, H), (0, H)], fill=col)
    for i in range(14):
        x = 40 + i * 77; yy = 1560 + 30 * math.sin(i * 1.7)
        c = [RED, YEL, (255, 130, 180), (255, 255, 255)][i % 4]
        d.line([(x, yy), (x, yy + 40)], fill=(70, 140, 70), width=5)
        for a in range(5):
            ax = x + 13 * math.cos(a * 1.256); ay = yy + 13 * math.sin(a * 1.256)
            d.ellipse((ax - 9, ay - 9, ax + 9, ay + 9), fill=c)
        d.ellipse((x - 6, yy - 6, x + 6, yy + 6), fill=(255, 210, 60))
    return h

BG = background(); HILLS = hills()
BODY = {k: pip_body(c) for k, c in COLS.items()}
FACE = {k: face(k) for k in ("happy", "sad", "oh", "blink", "big")}
FR = {"red": apple(), "blue": drop(), "green": leaf()}
SUN, RAYS, CLOUD, RAINBOW = sun_core(), sun_rays(), cloud(), rainbow()

# ------------------------------------------------------------ state over time
PIP = (540, 980)
SLOT = (540, 500)
TRANS = [(E["lost"] - .2, "yellow", "white", 1.6)]
for c in ("red", "blue", "green"):
    TRANS += [(E[c] + .15, "white", c, .45), (E["no" + c] + .35, c, "white", .7)]
TRANS += [(E["yellow"] + .15, "white", "yellow", .6)]

def pip_colour(t):
    cur = ("yellow", "yellow", 0)
    for t0, a, b, d in TRANS:
        if t >= t0: cur = (a, b, ease_io(prog(t, t0, d)))
    return cur

def pip_face(t):
    if t >= E["yes"]: f = "big" if t < E["found"] + .8 else "happy"
    elif t >= E["rain"] and t < E["help"]: f = "sad"
    else:
        f = "happy"
        for c in ("red", "blue", "green", "yellow"):
            if E.get("is" + c, 1e9) <= t: f = "oh"
            if E.get("no" + c, 1e9) <= t: f = "sad"
            if E.get(c, 1e9) <= t: f = "happy" if t >= E[c] and (E.get("is" + c, 1e9) > t) else f
    if E["q"] <= t < E["bye"]: f = "oh" if t < E["q2"] else "happy"
    if f == "happy" and (t % 3.1) < .14: f = "blink"
    return f

def friend_pos(t, c, i):
    """main entrance/exit + roll call position"""
    ent = E["look1"] if c == "red" else E["no" + {"blue": "red", "green": "blue"}[c]] + .9
    ex = E["no" + c] + .9
    if t < ent: return None
    pin = ease_out(prog(t, ent, .7)); pout = ease_in(prog(t, ex, .6))
    x = 1350 + (SLOT[0] - 1350) * pin - 1000 * pout
    y = SLOT[1] - 120 * math.sin(math.pi * pin) * (pin < 1) + 10 * math.sin(t * 4 + i)
    s = 1.0
    if t >= E["found"]:
        rx = [190, 400, 610][i]
        p = ease_out(prog(t, E["found"], .8))
        x = (-250 if i < 2 else 1330) + (rx - (-250 if i < 2 else 1330)) * p
        y = 420; s = .75
        rt = E["r_" + c]
        y -= 70 * math.sin(math.pi * prog(t, rt, .45)) if rt <= t < rt + .45 else 0
        y += 8 * math.sin(t * 5 + i)
        if E["q"] <= t < E["bye"] and int((t - E["q"]) / .5) % 4 == i:
            y -= 50 * math.sin(math.pi * (((t - E["q"]) / .5) % 1))
    elif t >= ex + .6: return None
    return x, y, s

def sparkle_burst(fr, t, t0, col, cx, cy, n=14, R=330):
    p = prog(t, t0, .8)
    if 0 < p < 1:
        d = ImageDraw.Draw(fr)
        for i in range(n):
            a = i * 2 * math.pi / n + t0
            r = 120 + R * ease_out(p); s = 22 * (1 - p) + 3
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            d.polygon(star_pts(x, y, s * 1.4, s * .6, rot=p * 200), fill=col)

def trail(fr, t, t0, col, a, b):
    p = prog(t, t0 - .25, .45)
    if 0 < p < 1:
        d = ImageDraw.Draw(fr)
        for k in range(7):
            q = clamp(p * 1.3 - k * .05)
            x = a[0] + (b[0] - a[0]) * q; y = a[1] + (b[1] - a[1]) * q - 80 * math.sin(math.pi * q)
            r = 20 - k * 2
            d.ellipse((x - r, y - r, x + r, y + r), fill=col)

def draw(t):
    fr = BG.copy()
    # sun (behind hills)
    if t >= E["sun"]:
        p = ease_out(prog(t, E["sun"], 1.6))
        sx, sy = SLOT[0], 1650 + (SLOT[1] - 1650) * p
        if t >= E["found"]:
            q = ease_io(prog(t, E["found"], .8)); sx += (820 - sx) * q; sy += (420 - sy) * q
            sc = 1 - .3 * q
            rt = E["r_yellow"]
            if rt <= t < rt + .45: sy -= 70 * math.sin(math.pi * prog(t, rt, .45))
            if E["q"] <= t < E["bye"] and int((t - E["q"]) / .5) % 4 == 3:
                sy -= 50 * math.sin(math.pi * (((t - E["q"]) / .5) % 1))
        else: sc = 1
        put(fr, RAYS, sx, sy, sc, rot=t * 25)
        put(fr, SUN, sx, sy, sc)
    if t >= E["yes"]:
        put(fr, RAINBOW, 540, 1170, popv(t, E["yes"], .7))
    fr.paste(HILLS, (0, 0), HILLS)
    # friends
    for i, c in enumerate(("red", "blue", "green")):
        fp = friend_pos(t, c, i)
        if fp: put(fr, FR[c], fp[0], fp[1], fp[2], rot=6 * math.sin(t * 3 + i))
    # pip
    a, b, p = pip_colour(t)
    bob = 12 * math.sin(t * 3.2)
    hop = 0
    for ev, hgt in (("pip", 120), ("happy", 70), ("yes", 110), ("found", 90), ("bye", 120), ("r_yellow", 80)):
        q = prog(t, E[ev], .55)
        if 0 < q < 1: hop = max(hop, hgt * math.sin(math.pi * q))
    rot = 0
    for c in ("red", "blue", "green"):
        q = prog(t, E["no" + c], .8)
        if 0 < q < 1: rot = 16 * math.sin(q * math.pi * 6) * (1 - q)
        q2 = prog(t, E["is" + c], .9)
        if 0 < q2 < 1: rot = 10 * math.sin(math.pi * q2)
    if E["bye"] <= t: rot = 10 * math.sin((t - E["bye"]) * 9)
    sq = 1 + .06 * math.sin(t * 6.4)
    sc = popv(t, .1, .6)
    x, y = PIP[0], PIP[1] + bob - hop
    put(fr, BODY[a], x, y, sc, rot=rot, sy=sq)
    if p > 0: put(fr, BODY[b], x, y, sc, rot=rot, a=p, sy=sq)
    put(fr, FACE[pip_face(t)], x, y, sc, rot=rot, sy=sq)
    # colour drips while losing yellow
    q = prog(t, E["lost"] - .2, 1.8)
    if 0 < q < 1:
        d = ImageDraw.Draw(fr)
        for k in range(9):
            dx = -150 + k * 38; dy = 120 + ((q * 900 + k * 97) % 380)
            d.ellipse((x + dx - 12, y + dy - 18, x + dx + 12, y + dy + 18), fill=YEL)
    # cloud & rain
    if E["rain"] <= t:
        pin = ease_out(prog(t, E["rain"], .9)); pout = ease_in(prog(t, E["help"], 1.0))
        cx = -300 + (540 + 300) * pin + 900 * pout; cy = 460 + 10 * math.sin(t * 2)
        if pout < 1:
            if E["rain"] + .7 < t < E["help"] + .3:
                d = ImageDraw.Draw(fr)
                for k in range(26):
                    rx = cx - 170 + (k * 53) % 340; ry = cy + 110 + ((t * 900 + k * 131) % 520)
                    d.line([(rx, ry), (rx - 6, ry + 34)], fill=(90, 150, 230), width=7)
            put(fr, CLOUD, cx, cy)
    # magic trails + bursts
    for c in ("red", "blue", "green"):
        trail(fr, t, E[c] + .15, COLS[c], SLOT, (x, y)); sparkle_burst(fr, t, E[c] + .2, COLS[c], x, y)
    trail(fr, t, E["yellow"] + .15, YEL, SLOT, (x, y))
    sparkle_burst(fr, t, E["yellow"] + .2, YEL, x, y)
    sparkle_burst(fr, t, E["yes"], (255, 120, 170), x, y, n=20, R=420)
    for c, cx in (("r_red", 190), ("r_blue", 400), ("r_green", 610), ("r_yellow", 820)):
        sparkle_burst(fr, t, E[c], COLS[c[2:]], cx, 420, n=8, R=110)
    return fr

# ------------------------------------------------------------ audio
def note(f, dur, amp, decay=5.5):
    tt = np.arange(int(dur * SR)) / SR
    return amp * np.exp(-tt * decay) * (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 18))
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def audio():
    n = int((TOTAL + .5) * SR)
    vo = np.zeros(n, np.float32)
    for t0, a, _ in CHUNKS:
        i = int(t0 * SR); vo[i:i + len(a)] += a[:n - i]
    vo /= np.abs(vo).max(); vo *= .85
    # music: bouncy 112bpm marimba C-G-Am-F
    beat = 60 / 112
    chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
    mel = [[67, 69, 67, 64, 72, None, 67, None], [67, 69, 67, 62, 71, None, 67, None],
           [69, 72, 69, 64, 67, None, 64, None], [65, 67, 69, 72, 71, None, None, None]]
    L = int(16 * beat * SR); loop = np.zeros(L + SR * 2, np.float32)
    for bar in range(4):
        b0 = bar * 4 * beat
        for b in range(4):
            i = int((b0 + b * beat) * SR); r = chords[bar][0] - 12
            s = note(hz(r if b % 2 == 0 else r + 7), beat * 1.1, .35); loop[i:i + len(s)] += s
            if b % 2:
                for m in chords[bar]:
                    s = note(hz(m), beat, .1); loop[i:i + len(s)] += s
        for e, m in enumerate(mel[bar]):
            if m: i = int((b0 + e * beat / 2) * SR); s = note(hz(m + 12), beat, .17, 7); loop[i:i + len(s)] += s
    loop[:SR * 2] += loop[L:L + SR * 2]; loop = loop[:L]
    mus = np.tile(loop, n // L + 1)[:n]; mus /= np.abs(mus).max()
    env = np.clip(np.convolve(np.abs(vo) > .02, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
    lvl = np.full(n, .17)
    a0, a1 = int((E["rain"]) * SR), int(E["help"] * SR); lvl[a0:a1] = .05   # sad bit: music almost out
    lvl = np.convolve(lvl, np.ones(SR // 2) / (SR // 2), "same")
    mus *= lvl * (1 - .5 * env)
    fl = int(1 * SR); mus[:fl] *= np.linspace(0, 1, fl); mus[-fl * 2:] *= np.linspace(1, 0, fl * 2)
    sfx = np.zeros(n, np.float32)
    def add(t0, s):
        i = int(t0 * SR); sfx[i:i + len(s)] += s[:n - i]
    def pop(t0, f0=500, amp=.3):
        tt = np.arange(int(.12 * SR)) / SR; f = f0 + 900 * tt / .12
        add(t0, amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30))
    def chime(t0, base=84, amp=.22):
        for k, m in enumerate([0, 4, 7, 12]): add(t0 + k * .07, note(hz(base + m), 1.0, amp))
    def boing(t0):
        tt = np.arange(int(.35 * SR)) / SR; f = 420 - 260 * tt / .35 + 30 * np.sin(2 * np.pi * 18 * tt)
        add(t0, .3 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 6))
    def sad(t0):
        for k, m in enumerate([67, 66, 65, 64]):
            tt = np.arange(int(.45 * SR)) / SR; f = hz(m) * (1 + .01 * np.sin(2 * np.pi * 6 * tt))
            s = .18 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt * 20) * np.exp(-tt * 2.5)
            add(t0 + k * .38, s)
    # rain noise
    r0, r1 = int((E["rain"] + .7) * SR), int((E["help"] + .3) * SR)
    nz = np.random.default_rng(1).standard_normal(r1 - r0).astype(np.float32)
    nz = np.convolve(nz, np.ones(6) / 6, "same") * .06
    ramp = np.minimum(1, np.minimum(np.arange(len(nz)), np.arange(len(nz))[::-1]) / (SR * .5))
    sfx[r0:r1] += nz * ramp
    pop(.1, 400); pop(E["pip"], 300)
    sad(E["lost"] - .1)
    for c, b in (("red", 79), ("blue", 81), ("green", 84)):
        pop(E["look1"] if c == "red" else E["no" + {"blue": "red", "green": "blue"}[c]] + .9, 350)
        chime(E[c] + .2, b); boing(E["no" + c])
    chime(E["yellow"] + .2, 86); chime(E["yes"], 72, .3); chime(E["yes"] + .3, 84, .25)
    for k, c in enumerate(("r_red", "r_blue", "r_green", "r_yellow")): pop(E[c], 500 + 120 * k)
    k = 0
    while E["q"] + k * .5 < E["bye"] - .1:
        pop(E["q"] + k * .5, [500, 620, 740, 860][k % 4], .18); k += 1
    chime(E["bye"], 79, .2)
    mix = vo + mus + sfx; mix /= max(1, np.abs(mix).max() / .95)
    import soundfile as sf
    sf.write(f"{ROOT}/audio_{LANG}.wav", mix, SR)

def render(a, b, name):
    tmp = f"{ROOT}/{name}.tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for fi in range(a, b): p.stdin.write(draw(fi / FPS).convert("RGB").tobytes())
    p.stdin.close(); p.wait()
    if p.returncode == 0: os.rename(tmp, f"{ROOT}/{name}.mp4")

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "frames":
        for x in sys.argv[2:]:
            t = float(x) if x[0].isdigit() else E[x.split("+")[0]] + float(x.split("+")[1] if "+" in x else 0)
            draw(t).convert("RGB").save(f"{ROOT}/f_{x}.jpg", quality=85)
        print({k: round(v, 2) for k, v in E.items()}, TOTAL)
    elif cmd == "part":
        nf = int(TOTAL * FPS); k, nparts = int(sys.argv[2]), int(sys.argv[3])
        render(nf * k // nparts, nf * (k + 1) // nparts, f"part{k}")
    elif cmd == "audio": audio()
