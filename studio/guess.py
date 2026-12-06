"""Paper Pals — "Guess What It Is?" Shorts (format 2).
Three rounds: a paper shadow appears, Pip asks, 3 ticks, the shadow pops into colour, its name + sound.
Usage:  THEME=farm PP_OUT=<dir> python3 guess.py frames 0 3.2 ...  |  part k n  |  audio  |  cover
Themes are in THEMES; add new objects as draw functions in OBJ."""
import sys, os, math, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import ppkit as M
from ppkit import make_sprite, put, clamp, ease_out, ease_in, ease_io, popv, prog, Spr

W, H, FPS = 1080, 1920, 30
ROOT = os.environ.get("PP_OUT", os.getcwd())
THEME = os.environ.get("THEME", "farm")
SR = 24000

# ------------------------------------------------------------ themes
THEMES = {
    "farm":     dict(bg=((150, 214, 112), (128, 198, 94)), tempo=118,
                     items=[("cow", "It's a cow!", "Moo!"), ("duck", "It's a duck!", "Quack quack!"), ("pig", "It's a pig!", "Oink oink!")]),
    "sea":      dict(bg=((96, 196, 228), (74, 176, 218)), tempo=112,
                     items=[("fish", "It's a fish!", "Blub blub!"), ("crab", "It's a crab!", "Snap snap!"), ("whale", "It's a whale!", "Splash!")]),
    "fruits":   dict(bg=((255, 160, 190), (250, 136, 172)), tempo=120,
                     items=[("banana", "It's a banana!", "Yum yum!"), ("strawberry", "It's a strawberry!", "So sweet!"), ("watermelon", "It's a watermelon!", "Crunch crunch!")]),
    "vehicles": dict(bg=((176, 150, 238), (156, 130, 226)), tempo=124,
                     items=[("car", "It's a car!", "Beep beep!"), ("plane", "It's an airplane!", "Zoom!"), ("boat", "It's a boat!", "Toot toot!")]),
}
TH = THEMES[THEME]
ASK = ["Guess what it is!", "What is this one?", "One more! What is it?"]

def build_lines():
    L = []
    for i, (_, ans, snd) in enumerate(TH["items"]):
        L += [(ASK[i], f"q{i}", 2.1), (ans, f"a{i}", .15), (snd, f"s{i}", 1.0)]
    L += [("You did it!", "done", .4), ("Which one do you like best?", "fav", .3), ("Say it out loud!", "loud", 2.6),
          ("Great job! Bye-bye!", "bye", 1.3)]
    return L
LINES = build_lines()

def timeline():
    from kokoro_onnx import Kokoro
    k = None
    os.makedirs(f"{ROOT}/vo", exist_ok=True)
    E, END, chunks, t = {}, {}, [], 0.15
    for i, (txt, ev, gap) in enumerate(LINES):
        fn = f"{ROOT}/vo/{THEME}_{i}.npy"
        if not os.path.exists(fn):
            k = k or Kokoro(M.TOOLS + "/kokoro.onnx", M.TOOLS + "/voices.bin")
            a, _ = k.create(txt, voice="af_heart", speed=0.95, lang="en-us"); np.save(fn, a.astype(np.float32))
        a = np.load(fn); idx = np.where(np.abs(a) > 0.01)[0]; a = a[max(idx[0] - 240, 0): idx[-1] + 480]
        E[ev] = t; END[ev] = t + len(a) / SR; chunks.append((t, a)); t += len(a) / SR + gap
    return E, END, chunks, t + 0.3
E, END, CHUNKS, TOTAL = timeline()
TICKS = {i: [END[f"q{i}"] + .2 + k * .6 for k in range(3)] for i in range(3)}
REV = {i: E[f"a{i}"] - .3 for i in range(3)}          # reveal moment (just before the answer)
APPEAR = {0: -1.0, 1: E["q1"] - .35, 2: E["q2"] - .35}
TRAY_T = {i: END[f"s{i}"] + .25 for i in range(3)}    # flies to the top row
OUT_T = E["done"]                                     # tray comes down for the finale

# ------------------------------------------------------------ art helpers
BLACK = (38, 38, 44); NAVY = (48, 42, 92)
def lighten(c, f=.3): return tuple(int(v + (255 - v) * f) for v in c)
def darken(c, f=.2): return tuple(int(v * (1 - f)) for v in c)

class Dr:
    def __init__(s, d, K, P): s.d, s.K, s.P = d, K, P
    def p(s, x, y): return (s.P + x * s.K, s.P + y * s.K)
    def el(s, x0, y0, x1, y1, c): s.d.ellipse((*s.p(x0, y0), *s.p(x1, y1)), fill=c)
    def pg(s, pts, c): s.d.polygon([s.p(x, y) for x, y in pts], fill=c)
    def rr(s, x0, y0, x1, y1, r, c): s.d.rounded_rectangle((*s.p(x0, y0), *s.p(x1, y1)), radius=r * s.K, fill=c)
    def ln(s, pts, c, w): s.d.line([s.p(x, y) for x, y in pts], fill=c, width=int(w * s.K), joint="curve")
    def pie(s, x0, y0, x1, y1, a0, a1, c): s.d.pieslice((*s.p(x0, y0), *s.p(x1, y1)), a0, a1, fill=c)
    def eye(s, x, y, r):
        s.el(x - r, y - r * 1.2, x + r, y + r * 1.2, BLACK); s.el(x - r * .45, y - r * .7, x + r * .15, y - r * .05, (255, 255, 255))
    def smile(s, x, y, w, th=7):
        s.d.arc((*s.p(x - w, y - w * .6), *s.p(x + w, y + w * .7)), 20, 160, fill=BLACK, width=int(th * s.K))
    def face(s, x, y, sc=1.0, cheeks=True):
        s.eye(x - 34 * sc, y, 13 * sc); s.eye(x + 34 * sc, y, 13 * sc); s.smile(x, y + 30 * sc, 26 * sc, 7 * sc)
        if cheeks:
            for cx in (x - 62 * sc, x + 62 * sc): s.el(cx - 14 * sc, y + 20 * sc, cx + 14 * sc, y + 36 * sc, (255, 140, 120, 210))

OS = 520
def obj(fn): return make_sprite(OS, OS, lambda d, K, P: fn(Dr(d, K, P)))

def cow(q):
    for x in (40, 350):
        q.el(x, 165, x + 130, 245, (246, 246, 246)); q.el(x + 25, 185, x + 105, 228, (255, 180, 190))
    q.el(150, 80, 205, 175, (215, 180, 120)); q.el(315, 80, 370, 175, (215, 180, 120))
    q.el(115, 105, 405, 440, (247, 247, 247))
    q.el(135, 140, 225, 240, (55, 52, 60)); q.el(305, 125, 380, 195, (55, 52, 60))
    q.el(150, 320, 370, 470, (255, 178, 188))
    q.el(205, 375, 240, 410, (220, 120, 140)); q.el(280, 375, 315, 410, (220, 120, 140))
    q.eye(215, 265, 15); q.eye(305, 265, 15)

def duck(q):
    Y = (255, 212, 66)
    q.pg([(80, 300), (25, 235), (130, 270)], Y)
    q.el(65, 230, 430, 440, Y)
    q.el(255, 80, 435, 260, Y)
    q.pg([(420, 155), (505, 182), (420, 212)], (255, 135, 40))
    q.el(150, 285, 335, 385, lighten(Y, .35))
    q.el(185, 425, 255, 465, (255, 135, 40)); q.el(275, 425, 345, 465, (255, 135, 40))
    q.eye(370, 150, 14); q.el(330, 185, 360, 205, (255, 140, 120, 210))

def pig(q):
    P_ = (255, 172, 192); D = darken(P_, .1)
    for x in (120, 175, 300, 355): q.rr(x, 330, x + 45, 445, 14, D)
    q.d.arc((*q.p(25, 200), *q.p(95, 270)), 90, 400, fill=D, width=12 * q.K)
    q.el(65, 160, 420, 400, P_)
    q.el(290, 110, 470, 320, P_)
    q.pg([(330, 150), (350, 60), (405, 140)], D)
    q.el(440, 190, 508, 275, (240, 128, 156))
    q.el(462, 212, 476, 238, (190, 80, 110)); q.el(484, 212, 498, 238, (190, 80, 110))
    q.eye(395, 190, 15); q.smile(430, 285, 22, 6); q.el(345, 235, 380, 258, (255, 120, 140, 200))

def fish(q):
    O = (255, 140, 50)
    q.pg([(370, 260), (495, 150), (465, 260), (495, 370)], darken(O, .05))
    q.pg([(200, 160), (290, 80), (320, 175)], darken(O, .05)); q.pg([(220, 355), (290, 430), (300, 350)], darken(O, .05))
    q.el(60, 145, 400, 375, O)
    q.el(235, 150, 275, 370, (255, 245, 235)); q.el(315, 170, 345, 350, (255, 245, 235))
    q.eye(150, 235, 16); q.smile(140, 290, 26)

def crab(q):
    R = (232, 72, 62)
    for sx in (1, -1):
        cx = 260 + sx * 205
        for k in range(3):
            q.ln([(260 + sx * 110, 330 + k * 25), (260 + sx * 175, 390 + k * 30), (260 + sx * 195, 450 + k * 12)], darken(R, .1), 16)
        q.ln([(260 + sx * 120, 280), (cx, 230)], darken(R, .1), 20)
        q.el(cx - 60, 150, cx + 60, 270, R)
        q.pg([(cx, 210), (cx - sx * 10, 140), (cx + sx * 55, 170)], (0, 0, 0, 0))
    for x in (215, 305):
        q.ln([(x, 250), (x - (215 - x) * .0, 175)], darken(R, .1), 14)
        q.el(x - 32, 130, x + 32, 200, (255, 255, 255)); q.eye(x, 168, 13)
    q.el(110, 220, 410, 400, R)
    q.smile(260, 300, 34); q.el(160, 300, 195, 325, (255, 140, 120, 210)); q.el(325, 300, 360, 325, (255, 140, 120, 210))

def whale(q):
    B = (72, 132, 222)
    for k, (dx, dy) in enumerate([(-45, -40), (0, -65), (45, -40)]):
        q.el(150 + dx - 16, 120 + dy - 30, 150 + dx + 16, 120 + dy + 30, (150, 205, 255))
    q.ln([(150, 175), (150, 120)], (150, 205, 255), 16)
    q.pg([(390, 300), (470, 175), (505, 200), (445, 300)], B)
    q.pg([(390, 320), (505, 280), (500, 330), (430, 345)], B)
    q.el(30, 175, 430, 425, B)
    q.el(70, 320, 380, 425, lighten(B, .45))
    q.eye(140, 265, 16); q.smile(150, 315, 30)
    q.el(190, 300, 225, 322, (255, 140, 120, 210))

def banana(q):
    Yb = (255, 218, 70)
    q.el(30, 20, 500, 490, Yb)
    q.el(-20, -60, 480, 380, (0, 0, 0, 0))
    q.pg([(455, 210), (500, 150), (515, 165), (480, 230)], (120, 90, 50))
    q.eye(205, 405, 13); q.eye(290, 410, 13); q.smile(250, 438, 18, 6)

def strawberry(q):
    Rs = (232, 52, 72)
    q.el(80, 135, 440, 330, Rs); q.pg([(84, 250), (436, 250), (290, 470), (230, 470)], Rs)
    q.el(212, 430, 308, 485, Rs)
    for (x, y) in [(150, 230), (370, 230), (190, 330), (330, 330), (260, 400), (130, 290), (390, 290), (260, 190), (210, 270), (310, 270)]:
        if not (200 < x < 320 and 245 < y < 330): q.el(x - 7, y - 11, x + 7, y + 11, (255, 225, 120))
    for a in range(5):
        r = math.radians(-90 + a * 72)
        q.pg([(260, 140), (260 + 120 * math.cos(r - .35), 140 + 80 * math.sin(r - .35)), (260 + 135 * math.cos(r), 140 + 95 * math.sin(r)),
              (260 + 120 * math.cos(r + .35), 140 + 80 * math.sin(r + .35))], (70, 175, 80))
    q.rr(250, 50, 270, 140, 8, (90, 140, 60))
    q.face(260, 285, .85)

def watermelon(q):
    q.pie(20, -120, 500, 380 + 100, 0, 180, (60, 150, 70))
    q.pie(40, -100, 480, 360 + 100, 0, 180, (185, 235, 150))
    q.pie(62, -78, 458, 338 + 100, 0, 180, (240, 70, 85))
    for (x, y) in [(130, 230), (200, 300), (390, 230), (320, 300), (260, 360), (170, 200), (350, 200)]:
        q.el(x - 9, y - 14, x + 9, y + 14, (45, 40, 45))
    q.face(260, 230, .9)

def car(q):
    Rc = (232, 64, 64)
    q.rr(130, 120, 380, 260, 60, Rc)
    q.rr(160, 145, 245, 230, 18, (175, 225, 255)); q.rr(265, 145, 350, 230, 18, (175, 225, 255))
    q.rr(30, 215, 490, 365, 50, Rc)
    q.el(450, 245, 490, 285, (255, 225, 90)); q.rr(30, 255, 60, 290, 8, (255, 140, 60))
    for x in (130, 380):
        q.el(x - 58, 300, x + 58, 416, (50, 50, 58)); q.el(x - 26, 332, x + 26, 384, (200, 205, 215))
    q.eye(195, 192, 12); q.eye(305, 192, 12)
    q.smile(255, 300, 30)

def plane(q):
    Bp = (64, 132, 232)
    q.pg([(60, 220), (95, 95), (150, 95), (170, 220)], (240, 80, 80))
    q.pg([(215, 255), (330, 255), (240, 450), (195, 450)], Bp)
    q.rr(40, 200, 470, 310, 55, (244, 246, 250))
    q.el(400, 200, 500, 310, (244, 246, 250))
    q.rr(40, 268, 470, 290, 10, Bp)
    for x in (170, 230, 290, 350): q.el(x - 16, 222, x + 16, 254, (150, 210, 255))
    q.pg([(215, 255), (320, 255), (250, 130), (215, 130)], darken(Bp, .1))
    q.eye(430, 240, 12); q.smile(440, 268, 18, 6)

def boat(q):
    q.ln([(255, 40), (255, 340)], (120, 85, 55), 14)
    q.pg([(268, 60), (268, 315), (450, 315)], (255, 255, 255))
    q.pg([(242, 105), (242, 315), (90, 315)], (255, 210, 70))
    q.pg([(262, 40), (330, 58), (262, 78)], (240, 80, 80))
    q.pg([(25, 330), (495, 330), (420, 455), (100, 455)], (232, 72, 62))
    q.rr(60, 360, 460, 382, 10, (255, 255, 255))
    q.eye(205, 410, 13); q.eye(315, 410, 13)

OBJ = {"cow": cow, "duck": duck, "pig": pig, "fish": fish, "crab": crab, "whale": whale, "banana": banana,
       "strawberry": strawberry, "watermelon": watermelon, "car": car, "plane": plane, "boat": boat}

def silhouette(spr):
    a = np.asarray(spr.img.split()[3])
    m = Image.fromarray(((a > 150) * 255).astype(np.uint8))
    ring = m.filter(ImageFilter.MaxFilter(17))
    im = Image.new("RGBA", m.size, (0, 0, 0, 0))
    sh = Image.new("RGBA", m.size, (30, 20, 50, 0)); sa = Image.new("L", m.size, 0); sa.paste(ring, (8, 12))
    sh.putalpha(sa.filter(ImageFilter.GaussianBlur(8)).point(lambda v: v * 90 // 255))
    im.alpha_composite(sh)
    w = Image.new("RGBA", m.size, (255, 255, 255, 0)); w.putalpha(ring); im.alpha_composite(w)
    n = Image.new("RGBA", m.size, NAVY + (0,)); n.putalpha(m); im.alpha_composite(n)
    return Spr(im)

# ------------------------------------------------------------ Pip (from episode 1)
def star_pts(cx, cy, R, r, rot=-90):
    return [(cx + (R if i % 2 == 0 else r) * math.cos(math.radians(rot + i * 36)),
             cy + (R if i % 2 == 0 else r) * math.sin(math.radians(rot + i * 36))) for i in range(10)]
PS = 460; YEL = (255, 200, 40)
def pip_body():
    def fn(d, K, P):
        c = PS / 2
        d.polygon([(P + x * K, P + y * K) for x, y in star_pts(c, c * 1.06, c * .98, c * .5)], fill=YEL)
        d.polygon([(P + x * K, P + y * K) for x, y in star_pts(c, c * 1.06, c * .62, c * .32)], fill=lighten(YEL, .25))
    return make_sprite(PS, PS, fn, sh_off=(7, 12), sh_blur=11)
def pip_face(kind):
    def fn(d, K, P):
        q = Dr(d, K, P); c = PS / 2; cy = c * 1.06 - 32
        if kind == "blink":
            for ex in (c - 50, c + 50): d.arc((*q.p(ex - 28, cy - 6), *q.p(ex + 28, cy + 36)), 200, 340, fill=BLACK, width=9 * K)
        else:
            q.eye(c - 50, cy + 8, 27)
            q.eye(c + 50, cy + 8, 27)
        my = cy + 46
        if kind in ("happy", "blink"): d.arc((*q.p(c - 55, my - 37), *q.p(c + 55, my + 46)), 20, 160, fill=BLACK, width=11 * K)
        elif kind == "oh": q.el(c - 18, my + 4, c + 18, my + 48, BLACK)
        elif kind == "big":
            d.chord((*q.p(c - 60, my - 46), *q.p(c + 60, my + 60)), 0, 180, fill=BLACK)
            d.chord((*q.p(c - 32, my + 14), *q.p(c + 32, my + 60)), 0, 180, fill=(240, 110, 120))
        for ex in (c - 92, c + 92): q.el(ex - 21, my - 9, ex + 21, my + 18, (255, 140, 120, 200))
    return make_sprite(PS, PS, fn, shadow=False, tex=False)

# ------------------------------------------------------------ assets
NAMES = [n for n, _, _ in TH["items"]]
COL = {n: obj(OBJ[n]) for n in NAMES}
SIL = {n: silhouette(COL[n]) for n in NAMES}
PIP = pip_body(); PF = {k: pip_face(k) for k in ("happy", "oh", "big", "blink")}
QM = M.text_spr("?", 260, (255, 255, 255), stroke=NAVY, sw=16)
C1, C2 = TH["bg"]
GRAIN = None

def background(t):
    fr = Image.new("RGB", (W, H), C1); d = ImageDraw.Draw(fr)
    cx, cy = 540, 860; R = 2400; rot = t * 6
    for i in range(24):
        if i % 2: continue
        a0 = math.radians(rot + i * 15); a1 = math.radians(rot + (i + 1) * 15)
        d.polygon([(cx, cy), (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))], fill=C2)
    # floating paper confetti
    rng = np.random.default_rng(11)
    for k in range(18):
        x = rng.uniform(40, 1040); y0 = rng.uniform(0, H); sp = rng.uniform(25, 60); s = rng.uniform(10, 22)
        y = (y0 + t * sp) % (H + 60) - 30; ang = t * rng.uniform(1, 3) + k
        col = [(255, 255, 255), (255, 230, 120), lighten(C1, .5)][k % 3]
        pts = [(x + s * math.cos(ang + j * math.pi / 2), y + s * .6 * math.sin(ang + j * math.pi / 2)) for j in range(4)]
        d.polygon(pts, fill=col)
    return fr

def sparkle_burst(fr, t, t0, col, cx, cy, n=16, R=360):
    p = prog(t, t0, .8)
    if 0 < p < 1:
        d = ImageDraw.Draw(fr)
        for i in range(n):
            a = i * 2 * math.pi / n + t0
            r = 140 + R * ease_out(p); s = 24 * (1 - p) + 3
            x, y = cx + r * math.cos(a), cy + r * math.sin(a)
            d.polygon(star_pts(x, y, s * 1.4, s * .6, rot=p * 200), fill=col)

CENTER = (540, 860)
TRAY = {0: (270, 360), 1: (540, 360), 2: (810, 360)}
FINAL = {0: (265, 830), 1: (540, 830), 2: (815, 830)}

def obj_state(t, i):
    """returns (x, y, scale, reveal 0..1) or None"""
    t_in = APPEAR[i]
    if t < t_in: return None
    x, y = CENTER; s = popv(t, t_in, .5) * 1.0
    y += 14 * math.sin(t * 3 + i)
    r = ease_io(prog(t, REV[i], .25))
    if REV[i] <= t < REV[i] + .5: s *= 1 + .16 * math.sin(math.pi * prog(t, REV[i], .5))
    if t >= TRAY_T[i]:
        p = ease_io(prog(t, TRAY_T[i], .55))
        tx, ty = TRAY[i]
        x = x + (tx - x) * p; y = y + (ty - y) * p - 120 * math.sin(math.pi * p); s = s + (.36 - s) * p
        y += 6 * math.sin(t * 4 + i)
    if t >= OUT_T:
        p = ease_io(prog(t, OUT_T, .7))
        fx, fy = FINAL[i]; x = x + (fx - x) * p; y = y + (fy - y) * p; s = s + (.47 - s) * p
        if E["fav"] <= t < E["bye"] and int((t - E["fav"]) / .5) % 3 == i:
            y -= 60 * math.sin(math.pi * (((t - E["fav"]) / .5) % 1))
    return x, y, s, r

def mystery(t):
    for i in range(3):
        if APPEAR[i] <= t < REV[i]: return i
    return None

def pip_kind(t):
    k = "happy"
    i = mystery(t)
    if i is not None and t >= E[f"q{i}"]: k = "oh"
    for j in range(3):
        if REV[j] <= t < REV[j] + 1.2: k = "big"
    if E["fav"] <= t < E["loud"] + 1: k = "oh" if t < E["loud"] else "happy"
    if k == "happy" and (t % 3.1) < .14: k = "blink"
    return k

def draw(t):
    fr = background(t).convert("RGBA")
    # objects
    for i, n in enumerate(NAMES):
        st = obj_state(t, i)
        if not st: continue
        x, y, s, r = st
        rot = 4 * math.sin(t * 2.5 + i)
        if r < 1: put(fr, SIL[n], x, y, s, rot=rot)
        if r > 0: put(fr, COL[n], x, y, s, rot=rot, a=r)
    i = mystery(t)
    if i is not None and t >= APPEAR[i] + .2:
        qs = popv(t, APPEAR[i] + .2, .5) * (1 + .06 * math.sin(t * 7))
        put(fr, QM, 840, 560 + 14 * math.sin(t * 4), qs * .9, rot=12 * math.sin(t * 2))
        d = ImageDraw.Draw(fr)
        for k, tk in enumerate(TICKS[i]):
            x = 470 + k * 70; on = t >= tk; rr = 22 + (10 * (1 - prog(t, tk, .25)) if on else 0)
            d.ellipse((x - rr, 1250 - rr, x + rr, 1250 + rr), fill=(255, 255, 255) if on else (255, 255, 255, 90), outline=NAVY, width=5)
    # flash ring on reveal
    for j in range(3):
        p = prog(t, REV[j], .45)
        if 0 < p < 1:
            d = ImageDraw.Draw(fr); r = 200 + 520 * ease_out(p); w = int(40 * (1 - p)) + 2
            d.ellipse((CENTER[0] - r, CENTER[1] - r, CENTER[0] + r, CENTER[1] + r), outline=(255, 255, 255), width=w)
        sparkle_burst(fr, t, REV[j], (255, 255, 255), CENTER[0], CENTER[1])
    # Pip
    bob = 10 * math.sin(t * 3.2); hop = 0
    for ev, hgt in [(f"a{j}", 90) for j in range(3)] + [("done", 110), ("bye", 120)]:
        q = prog(t, E[ev], .55)
        if 0 < q < 1: hop = max(hop, hgt * math.sin(math.pi * q))
    rot = 10 * math.sin((t - E["bye"]) * 9) if t >= E["bye"] else (6 * math.sin(math.pi * prog(t, E[f"q{i}"], .9)) if i is not None and t >= E[f"q{i}"] else 0)
    px, py = 225, 1330 + bob - hop
    if t >= OUT_T:   # Pip comes to the middle for the finale
        p = ease_io(prog(t, OUT_T, .7)); px += (540 - px) * p; py += (1230 - py) * p
    sq = 1 + .05 * math.sin(t * 6.4)
    put(fr, PIP, px, py, .55, rot=rot, sy=sq); put(fr, PF[pip_kind(t)], px, py, .55, rot=rot, sy=sq)
    return fr.convert("RGB")

# ------------------------------------------------------------ audio
def note(f, dur, amp, decay=5.5):
    tt = np.arange(int(dur * SR)) / SR
    return amp * np.exp(-tt * decay) * (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 18))
def hz(m): return 440 * 2 ** ((m - 69) / 12)

def audio():
    n = int((TOTAL + .5) * SR)
    vo = np.zeros(n, np.float32)
    for t0, a in CHUNKS:
        i = int(t0 * SR); vo[i:i + len(a)] += a[:n - i]
    vo /= np.abs(vo).max(); vo *= .85
    beat = 60 / TH["tempo"]
    chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    mel = [[72, None, 67, 69, 72, None, 74, None], [72, None, 69, 67, 64, None, 67, None],
           [65, 69, 72, None, 69, None, 65, None], [67, 71, 74, None, 71, 69, 67, None]]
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
            if m: i = int((b0 + e * beat / 2) * SR); s = note(hz(m + 12), beat, .16, 7); loop[i:i + len(s)] += s
    loop[:SR * 2] += loop[L:L + SR * 2]; loop = loop[:L]
    mus = np.tile(loop, n // L + 1)[:n]; mus /= np.abs(mus).max()
    env = np.clip(np.convolve(np.abs(vo) > .02, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
    lvl = np.full(n, .17)
    for i in range(3):   # suspense: music dips while the ticks play
        a0, a1 = int((END[f"q{i}"] + .05) * SR), int(REV[i] * SR); lvl[a0:a1] = .06
    lvl = np.convolve(lvl, np.ones(SR // 4) / (SR // 4), "same")
    mus *= lvl * (1 - .5 * env)
    fl = int(.4 * SR); mus[:fl] *= np.linspace(.3, 1, fl); mus[-fl * 4:] *= np.linspace(1, 0, fl * 4)
    sfx = np.zeros(n, np.float32)
    def add(t0, s):
        i = max(0, int(t0 * SR)); sfx[i:i + len(s)] += s[:n - i]
    def pop(t0, f0=500, amp=.3):
        tt = np.arange(int(.12 * SR)) / SR; f = f0 + 900 * tt / .12
        add(t0, amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30))
    def tick(t0, f=1500):
        tt = np.arange(int(.08 * SR)) / SR
        add(t0, .28 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 70))
    def chime(t0, base=84, amp=.22):
        for k, m in enumerate([0, 4, 7, 12]): add(t0 + k * .06, note(hz(base + m), 1.0, amp))
    def whoosh(t0, d=.45):
        tt = np.arange(int(d * SR)) / SR
        nz = np.random.default_rng(int(t0 * 100)).standard_normal(len(tt)).astype(np.float32)
        nz = np.convolve(nz, np.ones(9) / 9, "same")
        add(t0, .22 * nz * np.sin(np.pi * tt / d) ** 2)
    pop(0.02, 380, .25)
    for i in range(3):
        if i: pop(APPEAR[i], 360)
        for k, tk in enumerate(TICKS[i]): tick(tk, 1300 + 200 * k)
        chime(REV[i], 79 + 2 * i, .26); pop(REV[i] + .02, 650, .25)
        whoosh(TRAY_T[i])
    whoosh(OUT_T); chime(E["done"], 72, .25)
    k = 0
    while E["fav"] + k * .5 < E["bye"] - .1:
        pop(E["fav"] + k * .5, [520, 660, 800][k % 3], .16); k += 1
    chime(E["bye"], 79, .2)
    mix = vo + mus + sfx; mix /= max(1, np.abs(mix).max() / .95)
    import soundfile as sf
    sf.write(f"{ROOT}/audio_{THEME}.wav", mix, SR)

# ------------------------------------------------------------ cover (1080x1920, also used as the IG cover)
WORD = {"farm": "MOO?", "sea": "SPLASH?", "fruits": "YUM?", "vehicles": "BEEP?"}
def cover():
    fr = background(2.0).convert("RGBA")
    n = NAMES[0]
    put(fr, SIL[n], 540, 900, 1.18, rot=-4)
    put(fr, QM, 820, 560, 1.25, rot=12)
    put(fr, M.text_spr("GUESS!", 190, (255, 220, 60), stroke=NAVY, sw=18), 540, 330, 1.0, rot=-4)
    put(fr, PIP, 250, 1330, .62, rot=-8); put(fr, PF["oh"], 250, 1330, .62, rot=-8)
    put(fr, M.text_spr("What is it?", 92, (255, 255, 255), stroke=NAVY, sw=12), 640, 1390, 1.0, rot=-3)
    fr.convert("RGB").save(f"{ROOT}/cover_{THEME}.jpg", quality=88)

def render(a, b, name):
    tmp = f"{ROOT}/{name}.tmp.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    for fi in range(a, b): p.stdin.write(draw(fi / FPS).tobytes())
    p.stdin.close(); p.wait()
    if p.returncode == 0: os.rename(tmp, f"{ROOT}/{name}.mp4")

if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "frames":
        for x in sys.argv[2:]:
            draw(float(x)).save(f"{ROOT}/f_{THEME}_{x}.jpg", quality=85)
        print({k: round(v, 2) for k, v in E.items()}, round(TOTAL, 2))
    elif cmd == "part":
        nf = int(TOTAL * FPS); k, nparts = int(sys.argv[2]), int(sys.argv[3])
        render(nf * k // nparts, nf * (k + 1) // nparts, f"{THEME}_part{k}")
    elif cmd == "audio": audio()
    elif cmd == "cover": cover()
    elif cmd == "sheet":   # all 12 objects + silhouettes on one image, for checking the drawings
        sh = Image.new("RGB", (1560, 1040), C1)
        for k, nm in enumerate(OBJ):
            s = obj(OBJ[nm]); si = silhouette(s)
            put(sh, si, 130 + (k % 6) * 260, 130 + (k // 6) * 520, .42); put(sh, s, 130 + (k % 6) * 260, 390 + (k // 6) * 520, .42)
        sh.save(f"{ROOT}/sheet.jpg", quality=85)
