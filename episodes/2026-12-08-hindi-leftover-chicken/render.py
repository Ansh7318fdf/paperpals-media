"""Hindi science short: leftover chicken. cairo frames + PIL(raqm) Devanagari text -> video.mp4, events.json"""
import cairo, math, json, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
T = json.load(open("timing.json")); SEG = T["segs"]; END = T["total"] + .2
st = [s["t0"] for s in SEG]; st[0] = 0.0
def S(i): return st[i]
ORANGE = (1, .55, .15); GREEN = (.25, .88, .45); RED = (1, .27, .27); YELLOW = (1, .85, .25); WHITE = (1, 1, 1); CYAN = (.35, .8, 1); PURPLE = (.62, .35, .95)
BROWN = (.72, .38, .16); BROWN2 = (.85, .52, .22); BONE = (.97, .94, .86); OL = (.05, .05, .08)
EVENTS = []
def ev(k, t): EVENTS.append({"kind": k, "t": round(t, 3)})
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def back(x):
    x = clamp(x); c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, k): return a + (b - a) * k
def ap(t, t0, d=.25): return clamp((t - t0) / d)
def rgba(c, a=1): CTX.set_source_rgba(c[0], c[1], c[2], a)
def line(p, q, w, c, a=1):
    CTX.set_line_cap(cairo.LINE_CAP_ROUND); CTX.set_line_width(w); rgba(c, a); CTX.move_to(*p); CTX.line_to(*q); CTX.stroke()
def circ(x, y, r, c, a=1, fill=True, w=5):
    CTX.arc(x, y, r, 0, 2 * math.pi); rgba(c, a)
    if fill: CTX.fill()
    else: CTX.set_line_width(w); CTX.stroke()
def rrect(x, y, w, h, r):
    CTX.new_sub_path(); CTX.arc(x + w - r, y + r, r, -math.pi / 2, 0); CTX.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    CTX.arc(x + r, y + h - r, r, math.pi / 2, math.pi); CTX.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); CTX.close_path()
def fill_ol(c, a=1, w=7):
    rgba(c, a); CTX.fill_preserve(); CTX.set_line_width(w); CTX.set_source_rgba(*OL, a); CTX.stroke()
# ---------------------------------------------------------------- Devanagari text via PIL
FONT = "/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf"; _cache = {}
def _surf(s, size, col, stroke):
    key = (s, size, col, stroke)
    if key in _cache: return _cache[key]
    f = ImageFont.truetype(FONT, size, layout_engine=ImageFont.Layout.RAQM)
    l, t_, r, b = f.getbbox(s, stroke_width=stroke); w, h = r - l + 8, b - t_ + 8
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((4 - l, 4 - t_), s, font=f, fill=tuple(int(v * 255) for v in col) + (255,), stroke_width=stroke, stroke_fill=(13, 13, 20, 255))
    a = np.asarray(im).astype(np.float32); al = a[..., 3:4] / 255.0
    pm = np.concatenate([a[..., :3] * al, a[..., 3:4]], -1).astype(np.uint8)[..., [2, 1, 0, 3]]
    stride = cairo.ImageSurface.format_stride_for_width(cairo.FORMAT_ARGB32, w)
    buf = bytearray(stride * h); arr = np.frombuffer(buf, np.uint8).reshape(h, stride)
    arr[:, :w * 4] = pm.reshape(h, w * 4)
    sf_ = cairo.ImageSurface.create_for_data(buf, cairo.FORMAT_ARGB32, w, h, stride)
    _cache[key] = (sf_, w, h, buf); return _cache[key]
def txt(parts, x, y, size, alpha=1, scale=1, stroke=None):
    if isinstance(parts, str): parts = [(parts, WHITE)]
    stroke = stroke if stroke is not None else max(4, size // 10)
    surfs = [_surf(s, size, c, stroke) for s, c in parts]; tw = sum(w for _, w, _, _ in surfs) - 8 * (len(surfs) - 1); th = max(h for _, _, h, _ in surfs)
    if alpha <= 0: return
    CTX.save(); CTX.translate(x, y); CTX.scale(scale, scale); cx = -tw / 2
    for s_, w, h, _ in surfs:
        CTX.set_source_surface(s_, cx, -th / 2); CTX.paint_with_alpha(alpha); cx += w - 8
    CTX.restore()
def pop_txt(parts, x, y, size, t, t0):
    a = ap(t, t0); txt(parts, x, y, size, a, lerp(.6, 1, back(ap(t, t0, .3))))
def chip(parts, x, y, bg, t, t0, size=40):
    a = ap(t, t0)
    if a <= 0: return
    if isinstance(parts, str): parts = [(parts, OL)]
    surfs = [_surf(s, size, c, 0) for s, c in parts]; tw = sum(w for _, w, _, _ in surfs); h = size * 1.75
    sc = lerp(.7, 1, back(ap(t, t0, .3))); CTX.save(); CTX.translate(x, y); CTX.scale(sc, sc)
    rrect(-tw / 2 - 34, -h / 2, tw + 68, h, h / 2); rgba(bg, a); CTX.fill(); CTX.restore()
    txt(parts, x, y + 2, size, a, sc, 0)
def check(x, y, r, t, t0):
    a = ap(t, t0, .3)
    if a <= 0: return
    circ(x, y, r * lerp(.6, 1, back(a)), GREEN, a)
    CTX.set_line_join(cairo.LINE_JOIN_ROUND); line((x - r * .45, y), (x - r * .1, y + r * .35), r * .22, OL, a); line((x - r * .1, y + r * .35), (x + r * .5, y - r * .35), r * .22, OL, a)
def cross(x, y, r, t, t0):
    a = ap(t, t0, .25)
    if a <= 0: return
    circ(x, y, r * lerp(.6, 1, back(a)), RED, a); d = r * .4
    line((x - d, y - d), (x + d, y + d), r * .22, WHITE, a); line((x - d, y + d), (x + d, y - d), r * .22, WHITE, a)
def glow(x, y, r, c, a):
    if a <= 0: return
    g = cairo.RadialGradient(x, y, 0, x, y, r); g.add_color_stop_rgba(0, c[0], c[1], c[2], .8 * a); g.add_color_stop_rgba(1, c[0], c[1], c[2], 0)
    CTX.set_source(g); CTX.arc(x, y, r, 0, 2 * math.pi); CTX.fill()
# ---------------------------------------------------------------- props
def drumstick(x, y, s=1, rot=-.5, a=1):
    CTX.save(); CTX.translate(x, y); CTX.rotate(rot); CTX.scale(s, s)
    # bone
    rrect(60, -14, 110, 28, 14); fill_ol(BONE, a)
    for dy in (-20, 20): CTX.arc(172, dy, 22, 0, 2 * math.pi); fill_ol(BONE, a)
    rrect(60, -14, 60, 28, 10); rgba(BONE, a); CTX.fill()
    # meat
    CTX.save(); CTX.scale(1.25, 1); CTX.arc(-10, 0, 82, 0, 2 * math.pi); CTX.restore(); fill_ol(BROWN, a, 8)
    CTX.save(); CTX.scale(1.25, 1); CTX.arc(-22, -18, 50, 0, 2 * math.pi); CTX.restore(); rgba(BROWN2, a * .9); CTX.fill()
    circ(-50, -38, 12, (1, .85, .6), a * .7)
    CTX.restore()
def plate(x, y, s=1, a=1):
    CTX.save(); CTX.translate(x, y); CTX.scale(s, s * .32); CTX.arc(0, 0, 230, 0, 2 * math.pi); CTX.restore(); fill_ol((.93, .94, .97), a, 8)
    CTX.save(); CTX.translate(x, y); CTX.scale(s, s * .32); CTX.arc(0, 0, 160, 0, 2 * math.pi); CTX.restore(); rgba((.82, .84, .9), a); CTX.fill()
def bacterium(x, y, r, t, ph=0, col=GREEN, a=1, dead=False):
    wob = 1 + .06 * math.sin(t * 6 + ph)
    CTX.save(); CTX.translate(x, y); CTX.rotate(.2 * math.sin(t * 2 + ph)); CTX.scale(wob, 1 / wob)
    for k in range(8):
        an = k * math.pi / 4 + ph; line((math.cos(an) * r, math.sin(an) * r * .75), (math.cos(an) * (r + 14 + 4 * math.sin(t * 9 + k)), math.sin(an) * (r * .75 + 14)), 5, col, a)
    CTX.save(); CTX.scale(1, .75); CTX.arc(0, 0, r, 0, 2 * math.pi); CTX.restore(); fill_ol(col, a, max(3, r * .12))
    for ex in (-.3, .3):
        if dead:
            d = r * .14; line((ex * r - d, -r * .1 - d), (ex * r + d, -r * .1 + d), 4, OL, a); line((ex * r - d, -r * .1 + d), (ex * r + d, -r * .1 - d), 4, OL, a)
        else: circ(ex * r, -r * .1, r * .17, WHITE, a); circ(ex * r + r * .04, -r * .08, r * .08, OL, a)
    CTX.restore()
def fridge(x, y, door, a=1, t=0):
    rrect(x - 170, y - 330, 340, 660, 36); fill_ol((.82, .9, .97), a, 9)
    line((x - 170, y - 90), (x + 170, y - 90), 7, OL, a)
    if door > 0:  # open door: interior
        rrect(x - 150, y - 70, 300, 380, 18); rgba((.2, .45, .65), a * door); CTX.fill()
        for k in range(6):
            px = x - 120 + (k * 53 + t * 30) % 240; py = y - 40 + (k * 61 + t * 50) % 330; circ(px, py, 5, WHITE, a * door * .7)
        # door swinging (drawn as narrowing panel)
        dw = 340 * (1 - door) + 40; rrect(x - 170 - (40 if door > .5 else 0), y - 90, dw, 420, 20); fill_ol((.9, .95, 1), a, 7)
    else:
        line((x + 130, y + 0), (x + 130, y + 120), 12, (.5, .55, .62), a)
    line((x + 130, y - 250), (x + 130, y - 160), 12, (.5, .55, .62), a)
    txt([("❄", CYAN)], x, y - 210, 60, a, 1, 0) if False else None
def thermo(x, y, val, lo=0, hi=80, danger=None, a=1, col=RED, h=620):
    top = y - h / 2; bot = y + h / 2 - 60
    if danger:
        y1 = bot - (danger[1] - lo) / (hi - lo) * (bot - top); y0 = bot - (danger[0] - lo) / (hi - lo) * (bot - top)
        rrect(x - 120, y1, 240, y0 - y1, 14); rgba(RED, .22 * a); CTX.fill()
    rrect(x - 34, top, 68, h - 60, 34); fill_ol(WHITE, a, 8)
    circ(x, bot + 30, 62, OL, a); circ(x, bot + 30, 54, col, a)
    lv = bot - (clamp(val, lo, hi) - lo) / (hi - lo) * (bot - top - 20)
    rrect(x - 18, lv, 36, bot - lv + 30, 18); rgba(col, a); CTX.fill()
    for v in range(lo, hi + 1, 10):
        yy = bot - (v - lo) / (hi - lo) * (bot - top - 20); line((x + 40, yy), (x + 62, yy), 5, WHITE, a * .8)
def clock(x, y, r, hrs, a=1):
    circ(x, y, r, OL, a); circ(x, y, r - 8, WHITE, a)
    for k in range(12): an = k * math.pi / 6; line((x + math.cos(an) * (r - 26), y + math.sin(an) * (r - 26)), (x + math.cos(an) * (r - 16), y + math.sin(an) * (r - 16)), 5, OL, a)
    ha = hrs / 12 * 2 * math.pi - math.pi / 2; ma = (hrs % 1) * 2 * math.pi - math.pi / 2
    line((x, y), (x + math.cos(ha) * r * .45, y + math.sin(ha) * r * .45), 11, OL, a); line((x, y), (x + math.cos(ma) * r * .7, y + math.sin(ma) * r * .7), 7, RED, a)
    circ(x, y, 9, OL, a)
def flames(x, y, w, t, a=1):
    for k in range(5):
        fx = x - w / 2 + k * w / 4; hgt = 70 + 25 * math.sin(t * 11 + k * 1.7)
        CTX.move_to(fx - 26, y); CTX.curve_to(fx - 30, y - hgt * .5, fx - 4, y - hgt * .7, fx, y - hgt); CTX.curve_to(fx + 4, y - hgt * .7, fx + 30, y - hgt * .5, fx + 26, y); CTX.close_path()
        rgba(ORANGE, a); CTX.fill_preserve(); CTX.set_source_rgba(1, .85, .2, a * .7); CTX.set_line_width(4); CTX.stroke()
def pan(x, y, a=1):
    rrect(x - 240, y - 40, 480, 70, 30); fill_ol((.3, .32, .38), a, 8); line((x + 240, y - 5), (x + 400, y - 30), 26, OL, a); line((x + 240, y - 5), (x + 395, y - 30), 16, (.35, .25, .2), a)
def steam(x, y, t, a=1):
    for k in range(3):
        ph = (t * .8 + k / 3) % 1; yy = y - ph * 160; aa = a * math.sin(ph * math.pi) * .7
        CTX.move_to(x - 60 + k * 60, yy); CTX.curve_to(x - 80 + k * 60, yy - 30, x - 40 + k * 60, yy - 60, x - 60 + k * 60, yy - 90)
        CTX.set_line_width(10); CTX.set_line_cap(cairo.LINE_CAP_ROUND); CTX.set_source_rgba(1, 1, 1, aa); CTX.stroke()
def bin_(x, y, lid, a=1):
    CTX.move_to(x - 150, y - 160); CTX.line_to(x + 150, y - 160); CTX.line_to(x + 120, y + 200); CTX.line_to(x - 120, y + 200); CTX.close_path(); fill_ol((.35, .4, .46), a, 9)
    for k in (-60, 0, 60): line((x + k, y - 110), (x + k * .85, y + 160), 8, (.25, .28, .33), a)
    CTX.save(); CTX.translate(x - 165, y - 165); CTX.rotate(-lid * 1.1); rrect(0, -30, 330, 34, 14); fill_ol((.45, .5, .56), a, 8); CTX.restore()
def calendar(x, y, a=1, label="3-4"):
    rrect(x - 160, y - 150, 320, 300, 26); fill_ol(WHITE, a, 9); rrect(x - 160, y - 150, 320, 80, 26); rgba(RED, a); CTX.fill()
    CTX.rectangle(x - 160, y - 100, 320, 30); CTX.fill()
    for dx in (-80, 80): line((x + dx, y - 175), (x + dx, y - 125), 16, OL, a)
    txt([(label, OL)], x, y + 20, 110, a, 1, 0); txt([("दिन", OL)], x, y + 110, 44, a, 1, 0)
def bg(t, warm=0.0, night=0.0):
    g = cairo.LinearGradient(0, 0, 0, H)
    g.add_color_stop_rgb(0, lerp(.08, .05, night), lerp(.09, .06, night), lerp(.14, .2, night)); g.add_color_stop_rgb(1, .03, .03, .05)
    CTX.set_source(g); CTX.paint()
    for k in range(0, W, 120):
        for j in range(0, 1300, 120): CTX.rectangle(k + 4, j + 4, 112, 112)
    CTX.set_source_rgba(1, 1, 1, .025); CTX.fill()
    glow(540, 1050, 700, (1, .6, .3) if warm == 0 else (1, .35, .2), .18 + warm * .15)
    CTX.rectangle(0, 1420, W, H - 1420); g2 = cairo.LinearGradient(0, 1420, 0, H); g2.add_color_stop_rgb(0, .42, .3, .22); g2.add_color_stop_rgb(1, .14, .1, .08); CTX.set_source(g2); CTX.fill()
    line((0, 1420), (W, 1420), 10, (.55, .4, .3))
def brand():
    rrect(355, 140, 370, 58, 29); CTX.set_source_rgba(0, 0, 0, .45); CTX.fill()
    txt([("HIDDEN PLANET", ORANGE), (" · साइंस", WHITE)], 540, 170, 26, 1, 1, 0)
# ---------------------------------------------------------------- frame
def frame(t):
    i = max(k for k in range(len(st)) if st[k] <= t); ts = t - S(i); nxt = st[i + 1] if i + 1 < len(st) else END
    k = ease(ts / max(.1, nxt - S(i))); z = lerp(1.0, 1.06, k) if i % 2 == 0 else lerp(1.06, 1.0, k)
    warm = 1.0 if i in (3, 6, 7) else 0.0
    bg(t, warm, 1.0 if i in (0, 5, 10) else 0)
    CTX.save(); CTX.translate(540, 1090); CTX.scale(z, z); CTX.translate(-540, -1000)
    if i == 0:
        # window with moon, plate with chicken
        rrect(640, 470, 300, 300, 20); fill_ol((.07, .1, .25), 1, 9); circ(810, 560, 50, (1, .95, .75)); circ(830, 545, 46, (.07, .1, .25))
        for sx, sy in ((700, 520), (880, 700), (720, 690)): circ(sx, sy, 5, WHITE, .8)
        line((790, 470), (790, 770), 7, OL); line((640, 620), (940, 620), 7, OL)
        plate(500, 1220, 1.1); drumstick(500, 1130, 1.1); drumstick(420, 1160, .95, -.9)
        clock(250, 640, 120, 2.0 + ts * .6)
        q = 1 + .08 * math.sin(t * 8); txt([("?", YELLOW)], 820, 1000, int(200 * q), ap(t, .8), 1, 14)
    elif i == 1:
        plate(540, 1220, 1.1); drumstick(540, 1130, 1.1)
        pop_txt([("हाँ", GREEN)], 470, 650, 170, t, S(1) + .1); check(690, 650, 70, t, S(1) + .4)
        chip([("लेकिन ", OL), ("1 शर्त", OL)], 540, 860, YELLOW, t, S(1) + 1.4, 54)
    elif i == 2:
        door = 1 - ease((ts - 2.6) / .6); fridge(540, 950, door, 1, t)
        sx = lerp(180, 540, ease((ts - .6) / 1.6)); sy = lerp(1230, 950 + 120, ease((ts - .6) / 1.6))
        if ts < 2.9: plate(sx, sy + 70, .55); drumstick(sx, sy + 25, .55)
        # 2 hour timer ring
        a = ap(t, S(2) + .2); prog = 1 - clamp(ts / 4.5)
        if a > 0:
            circ(880, 520, 110, OL, a); circ(880, 520, 100, (.15, .17, .22), a)
            CTX.arc(880, 520, 88, -math.pi / 2, -math.pi / 2 + 2 * math.pi * prog); CTX.set_line_width(18); rgba(GREEN, a); CTX.stroke()
            txt([("2", WHITE)], 880, 500, 80, a, 1, 0); txt([("घंटे", WHITE)], 880, 565, 34, a, 1, 0)
    elif i == 3:
        # sun + thermometer 32+
        sx, sy = 280, 560; circ(sx, sy, 90, (1, .8, .2))
        for k in range(12): an = k * math.pi / 6 + t; line((sx + math.cos(an) * 115, sy + math.sin(an) * 115), (sx + math.cos(an) * 150, sy + math.sin(an) * 150), 12, (1, .75, .2))
        thermo(540, 980, lerp(20, 36, ease(ts / 1.5)), 0, 50, None, 1, RED, 560)
        txt([("32°C+", RED)], 790, 760, 80, ap(t, S(3) + .6))
        a = ap(t, S(3) + 1.8)
        if a > 0:
            circ(860, 1050, 110, OL, a); circ(860, 1050, 100, (.15, .17, .22), a)
            CTX.arc(860, 1050, 88, -math.pi / 2, -math.pi / 2 + math.pi); CTX.set_line_width(18); rgba(RED, a); CTX.stroke()
            txt([("1", WHITE)], 860, 1030, 80, a, 1, 0); txt([("घंटा", WHITE)], 860, 1095, 34, a, 1, 0)
    elif i == 4:
        thermo(330, 980, 4 + 56 * (.5 + .5 * math.sin(ts * 1.5)), 0, 80, (4, 60), 1, RED, 760)
        txt([("60°C", RED)], 330 + 170, 980 - 380 + 60 + (80 - 60) / 80 * 640 * 0 + 120, 40, ap(t, S(4) + .3), 1, 6)
        txt([("4°C", CYAN)], 500, 1180, 40, ap(t, S(4) + .3), 1, 6)
        txt([("DANGER", RED)], 330, 560, 50, ap(t, S(4) + .5)); txt([("ZONE", RED)], 330, 615, 50, ap(t, S(4) + .5))
        for j, (bx, by) in enumerate(((720, 760), (860, 900), (700, 1040), (880, 1150))):
            if ts > .8 + j * .5: bacterium(bx, by, 55 * ap(t, S(4) + .8 + j * .5, .3), t, j)
        chip([("हर 20 मिनट में ×2", OL)], 540, 1430, YELLOW, t, S(4) + 2.6, 46)
    elif i == 5:
        hrs = clamp(ts / (nxt - S(5) - .6)) * 7; n = int(2 ** (hrs * 3))
        clock(540, 520, 115, 22 + hrs)
        cols = 11; cnt = min(cols * 9, max(1, int(2 ** (hrs * 1.0)) if hrs < 6.7 else cols * 9))
        for j in range(cnt):
            bx = 110 + (j % cols) * 86; by = 760 + (j // cols) * 70
            bacterium(bx, by, 26, t, j * .7)
        val = min(2097152, n)
        txt([("{:,}".format(val), GREEN)], 540, 1440, 96, 1, 1, 10)
        txt([("7 घंटे में ", WHITE), ("20 लाख+", GREEN)], 540, 1560, 54, ap(t, nxt - 1.4))
    elif i in (6, 7):
        pan(540, 1150); flames(540, 1215, 360, t)
        if i == 6:
            for j in range(5):
                bx = 380 + j * 80; by = 1085 - 30 * math.sin(j)
                bacterium(bx, by, 34, t, j, GREEN, 1 - ap(t, S(6) + 1.0 + j * .25, .4) * .7, ts > 1.0 + j * .25)
            txt([("गरम किया... ", WHITE), ("सब ठीक?", YELLOW)], 540, 600, 66, ap(t, S(6) + .2))
        else:
            for j in range(3):
                bx = 420 + j * 120; by = 1070 + 10 * math.sin(t * 3 + j); bacterium(bx, by, 46, t, j, PURPLE)
                CTX.arc(bx, by, 72, math.pi * 1.05, math.pi * 1.95); CTX.set_line_width(8); rgba(CYAN, .8); CTX.stroke()
            txt([("ज़हर ", PURPLE), ("(Toxin)", WHITE)], 540, 560, 76, ap(t, S(7) + .3))
            txt([("गरम करने से भी ", WHITE), ("ख़त्म नहीं!", RED)], 540, 680, 58, ap(t, S(7) + 2.6))
            glow(540, 1080, 300, PURPLE, .3 + .15 * math.sin(t * 5))
    elif i == 8:
        fridge(330, 960, 0, 1, t); calendar(780, 900)
        check(330, 1340, 55, t, S(8) + 1.0); check(780, 1160, 55, t, S(8) + 2.6)
        txt([("फ्रिज में रखो", WHITE)], 330, 560, 52, ap(t, S(8) + .3))
    elif i == 9:
        pan(400, 1150); flames(400, 1215, 360, t); drumstick(400, 1060, .6); steam(400, 1000, t)
        v = lerp(10, 74, ease((ts - .4) / 2.2)); thermo(860, 900, v, 0, 100, None, 1, GREEN if v > 73 else ORANGE, 660)
        txt([("{}°C".format(int(v)), GREEN if v > 73 else WHITE)], 860, 520, 72, 1)
        txt([("अंदर तक ", WHITE), ("गरम", ORANGE)], 400, 640, 62, ap(t, S(9) + .2))
        check(860, 1360, 50, t, S(9) + 2.7)
    elif i == 10:
        bin_(760, 1130, ease((ts - .3) / .4) * (1 - ease((ts - 2.0) / .4)))
        p = ease((ts - .5) / 1.2); x = lerp(260, 760, p); y = lerp(1180, 950, p) - math.sin(p * math.pi) * 380
        if ts < 1.9: drumstick(x, y, .7, -.5 + p * 6)
        moon = (230, 520); circ(*moon, 70, (1, .95, .75)); circ(moon[0] + 28, moon[1] - 14, 64, (.05, .06, .2))
        txt([("पूरी रात बाहर?", WHITE)], 540, 690, 64, ap(t, S(10) + .1))
        txt([("फेंक दो!", RED)], 540, 820, 92, ap(t, S(10) + 1.6), lerp(.6, 1, back(ap(t, S(10) + 1.6, .3))))
    elif i == 11:
        rows = [("2 घंटे में फ्रिज", GREEN), ("3-4 दिन में खाओ", GREEN), ("74°C तक गरम", GREEN)]
        for j, (s, c) in enumerate(rows):
            t0 = S(11) + .2 + j * .4; check(240, 760 + j * 140, 40, t, t0); txt([(s, WHITE)], 600, 760 + j * 140, 56, ap(t, t0))
        chip([("फॉलो करो, ", OL), ("और साइंस के लिए", OL)], 540, 1240, ORANGE, t, S(11) + 1.6, 52)
    CTX.restore()
    brand()
    # header caption per shot (top title)
    heads = {0: [("रात का बचा ", WHITE), ("चिकन", ORANGE)], 2: [("2 घंटे", GREEN), (" के अंदर फ्रिज", WHITE)], 3: [("गर्मी में? ", WHITE), ("सिर्फ़ 1 घंटा", RED)],
             4: [("बैक्टीरिया ", GREEN), ("की पार्टी", WHITE)], 5: [("1 से ", WHITE), ("20 लाख+", GREEN)], 8: [("सही तरीका", GREEN)], 9: [("74°C", GREEN), (" तक गरम करो", WHITE)], 11: [("याद रखो", ORANGE)]}
    if i in heads: pop_txt(heads[i], 540, 330, 70, t, S(i))
    if i == 0: pop_txt([("सुबह खाएं?", YELLOW)], 540, 430, 80, t, .9)
    if t < .25: CTX.set_source_rgba(0, 0, 0, 1 - t / .25); CTX.paint()
    if t > END - .6: CTX.set_source_rgba(0, 0, 0, clamp((t - (END - .6)) / .6)); CTX.paint()
# ---------------------------------------------------------------- sound events
for k in range(1, len(st)): ev("whoosh", st[k] - .2)
ev("pop", .1); ev("pop", .9); ev("tick", 1.2)
ev("ding", S(1) + .1); ev("pop", S(1) + 1.4)
ev("pop", S(2)); ev("pop", S(2) + .2); ev("sweep", S(2) + .6); ev("thud", S(2) + 2.9)
ev("pop", S(3)); ev("sweep", S(3) + .1); ev("buzz", S(3) + 1.8)
ev("pop", S(4)); ev("buzz", S(4) + .5)
for j in range(4): ev("pop", S(4) + .8 + j * .5)
ev("pop", S(4) + 2.6)
for j in range(14): ev("tick", S(5) + j * (S(6) - S(5) - .6) / 14)
ev("ding", S(6) - .7)
ev("pop", S(6) + .2)
for j in range(5): ev("tick", S(6) + 1.0 + j * .25)
ev("thud", S(7)); ev("pop", S(7) + .3); ev("buzz", S(7) + 2.6)
ev("pop", S(8) + .3); ev("ding", S(8) + 1.0); ev("ding", S(8) + 2.6)
ev("pop", S(9) + .2); ev("sweep", S(9) + .4); ev("ding", S(9) + 2.7)
ev("pop", S(10) + .1); ev("whoosh", S(10) + .5); ev("thud", S(10) + 1.7); ev("buzz", S(10) + 1.6)
for j in range(3): ev("ding", S(11) + .2 + j * .4)
ev("pop", S(11) + 1.6)
if __name__ == "__main__":
    json.dump({"events": EVENTS, "end": END, "cuts": st[1:]}, open("events.json", "w"))
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    only = [float(x) for x in sys.argv[1:]]
    if only:
        for tt in only:
            CTX = cairo.Context(surf); frame(tt); surf.write_to_png(f"still_{tt}.png")
        sys.exit()
    n = int(END * FPS)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "video_tmp.mp4"], stdin=subprocess.PIPE)
    for f in range(n):
        CTX = cairo.Context(surf); frame(f / FPS); surf.flush(); ff.stdin.write(bytes(surf.get_data()))
    ff.stdin.close(); ff.wait(); os.replace("video_tmp.mp4", "video.mp4"); print("frames", n)
