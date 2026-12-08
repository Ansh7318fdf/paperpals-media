"""Push-up form guide: frame renderer (cairo) -> ffmpeg. Writes video.mp4 + events.json (for sound design)."""
import cairo, math, json, subprocess, sys
W, H, FPS = 1080, 1920, 30
T = json.load(open("timing.json")); SEG = T["segs"]; END = T["total"] + .2
st = [s["t0"] for s in SEG]; st[0] = 0.0
def S(i): return st[i]
FLOOR = 1260; TOE = 175; L = 610; HAND_X = 712
ORANGE = (1, .42, .17); GREEN = (.22, .9, .45); RED = (1, .25, .25); YELLOW = (1, .86, .2); WHITE = (1, 1, 1); CYAN = (.3, .85, 1)
EVENTS = []
def ev(kind, t): EVENTS.append({"kind": kind, "t": round(t, 3)})
# ---------------------------------------------------------------- helpers
def clamp(x, a=0, b=1): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def back(x):
    x = clamp(x); c = 1.70158; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2
def lerp(a, b, k): return a + (b - a) * k
def appear(t, t0, d=.25): return clamp((t - t0) / d)
def win(t, a, b, fi=.2, fo=.2): return clamp((t - a) / fi) * clamp((b - t) / fo)
def rgba(ctx, c, a=1): ctx.set_source_rgba(c[0], c[1], c[2], a)
def line(ctx, p, q, w, c, a=1):
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_width(w); rgba(ctx, c, a); ctx.move_to(*p); ctx.line_to(*q); ctx.stroke()
def circle(ctx, x, y, r, c, a=1, fill=True, w=4):
    ctx.arc(x, y, r, 0, 2 * math.pi); rgba(ctx, c, a)
    if fill: ctx.fill()
    else: ctx.set_line_width(w); ctx.stroke()
def text(ctx, parts, x, y, size, align="c", outline=10, alpha=1, scale=1, weight=cairo.FONT_WEIGHT_BOLD):
    """parts: list of (string, color). Draws one line centred at x (align c) with dark outline."""
    if isinstance(parts, str): parts = [(parts, WHITE)]
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale)
    ctx.select_font_face("Poppins", cairo.FONT_SLANT_NORMAL, weight); ctx.set_font_size(size)
    tw = sum(ctx.text_extents(s).x_advance for s, _ in parts)
    cx = -tw / 2 if align == "c" else (0 if align == "l" else -tw)
    for s, c in parts:
        ctx.move_to(cx, size * .35); ctx.text_path(s)
        ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_width(outline); ctx.set_source_rgba(.05, .06, .09, alpha); ctx.stroke_preserve()
        rgba(ctx, c, alpha); ctx.fill(); cx += ctx.text_extents(s).x_advance
    ctx.restore()
def rrect(ctx, x, y, w, h, r):
    ctx.new_sub_path(); ctx.arc(x + w - r, y + r, r, -math.pi / 2, 0); ctx.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    ctx.arc(x + r, y + h - r, r, math.pi / 2, math.pi); ctx.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); ctx.close_path()
def chip(ctx, label, x, y, c, t, t0, size=34):
    a = appear(t, t0);
    if a <= 0: return
    sc = lerp(.7, 1, back(appear(t, t0, .3)))
    ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc)
    ctx.select_font_face("Poppins", cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD); ctx.set_font_size(size)
    w = ctx.text_extents(label).x_advance + 60; h = size * 1.7
    rrect(ctx, -w / 2, -h / 2, w, h, h / 2); rgba(ctx, c, .95 * a); ctx.fill()
    ctx.move_to(-w / 2 + 30, size * .36); ctx.set_source_rgba(.06, .07, .1, a); ctx.show_text(label); ctx.restore()
def check(ctx, x, y, r, t, t0):
    a = appear(t, t0, .3)
    if a <= 0: return
    circle(ctx, x, y, r * lerp(.6, 1, back(a)), GREEN, a)
    ctx.set_line_cap(cairo.LINE_CAP_ROUND); ctx.set_line_join(cairo.LINE_JOIN_ROUND); ctx.set_line_width(r * .22); ctx.set_source_rgba(.05, .1, .07, a)
    ctx.move_to(x - r * .45, y); ctx.line_to(x - r * .1, y + r * .35); ctx.line_to(x + r * .5, y - r * .35); ctx.stroke()
def cross(ctx, x, y, r, t, t0):
    a = appear(t, t0, .25)
    if a <= 0: return
    circle(ctx, x, y, r * lerp(.6, 1, back(a)), RED, a)
    d = r * .4; line(ctx, (x - d, y - d), (x + d, y + d), r * .22, WHITE, a); line(ctx, (x - d, y + d), (x + d, y - d), r * .22, WHITE, a)
def dashed(ctx, p, q, c, w=6, a=1, prog=1):
    q = (lerp(p[0], q[0], prog), lerp(p[1], q[1], prog))
    ctx.set_dash([22, 14]); line(ctx, p, q, w, c, a); ctx.set_dash([])
def glow(ctx, x, y, rx, ry, c, a):
    if a <= 0: return
    g = cairo.RadialGradient(0, 0, 0, 0, 0, 1)
    g.add_color_stop_rgba(0, c[0], c[1], c[2], .85 * a); g.add_color_stop_rgba(1, c[0], c[1], c[2], 0)
    ctx.save(); ctx.translate(x, y); ctx.scale(rx, ry); ctx.arc(0, 0, 1, 0, 2 * math.pi); ctx.set_source(g); ctx.fill(); ctx.restore()
# ---------------------------------------------------------------- athlete kinematics
def pose(depth, sag=0.0):
    h = lerp(300, 112, depth); th = math.asin(h / L)
    u = (math.cos(th), -math.sin(th)); n = (math.sin(th), math.cos(th))  # n points toward the floor
    P = lambda k, off=0: (TOE + u[0] * L * k + n[0] * off, FLOOR - 30 + u[1] * L * k + n[1] * off)
    sh = P(1.0); hip = P(.47, sag); knee = P(.24, sag * .45); toe = P(0)
    hand = (HAND_X, FLOOR - 14); up, fo = 168, 158
    dx, dy = sh[0] - hand[0], sh[1] - hand[1]; d = min(math.hypot(dx, dy), up + fo - 1)
    a = math.atan2(dy, dx); cb = clamp((fo * fo + d * d - up * up) / (2 * fo * d), -1, 1); b = math.acos(cb)
    el = (hand[0] + fo * math.cos(a - b), hand[1] + fo * math.sin(a - b))  # elbow points back toward the feet
    if el[0] > hand[0] + 5: el = (hand[0] + fo * math.cos(a + b), hand[1] + fo * math.sin(a + b))
    head = (sh[0] + u[0] * 78 - n[0] * 14, sh[1] + u[1] * 78 - n[1] * 14)
    chest = P(.86, 28); core = P(.66, 10 + sag * .6); glute = P(.47, -10 + sag)
    return dict(sh=sh, hip=hip, knee=knee, toe=toe, hand=hand, el=el, head=head, u=u, n=n, chest=chest, core=core, glute=glute)
def athlete(ctx, p, alpha=1, dim=False):
    k = .55 if dim else 1
    skin = (.88 * k, .64 * k, .48 * k); top = (ORANGE[0] * k, ORANGE[1] * k, ORANGE[2] * k); shorts = (.12, .13, .17); leg = (.27 * k, .29 * k, .35 * k)
    ol = (.04, .05, .07)
    def limb(a, b, w, c):
        line(ctx, a, b, w + 9, ol, alpha); line(ctx, a, b, w, c, alpha)
    # far arm (behind)
    off = (-10, -6); limb((p["sh"][0] + off[0], p["sh"][1] + off[1]), (p["el"][0] + off[0], p["el"][1] + off[1]), 30, (skin[0] * .8, skin[1] * .8, skin[2] * .8))
    limb((p["el"][0] + off[0], p["el"][1] + off[1]), (p["hand"][0] - 14, p["hand"][1]), 26, (skin[0] * .8, skin[1] * .8, skin[2] * .8))
    # legs
    limb(p["toe"], p["knee"], 40, leg); limb(p["knee"], p["hip"], 52, shorts)
    # shoe
    ctx.save(); ctx.translate(*p["toe"]); ctx.rotate(math.atan2(p["u"][1], p["u"][0]) - .9)
    rrect(ctx, -30, -18, 62, 38, 16); ctx.set_source_rgba(*ol, alpha); ctx.fill(); rrect(ctx, -26, -14, 54, 30, 13); ctx.set_source_rgba(.95, .95, .97, alpha); ctx.fill(); ctx.restore()
    # torso
    limb(p["hip"], p["sh"], 84, top)
    # head
    circle(ctx, *p["head"], 46, ol, alpha); circle(ctx, *p["head"], 41, skin, alpha)
    hx, hy = p["head"]; ctx.save(); ctx.arc(hx, hy, 41, math.pi * .95, math.pi * 1.95); ctx.close_path(); ctx.set_source_rgba(.1, .08, .07, alpha); ctx.fill(); ctx.restore()
    ex = hx + p["u"][0] * 18 + p["n"][0] * 4; ey = hy + p["u"][1] * 18 + p["n"][1] * 4; circle(ctx, ex, ey, 5, ol, alpha)
    # near arm
    limb(p["sh"], p["el"], 36, skin); limb(p["el"], p["hand"], 30, skin)
    circle(ctx, p["hand"][0] + 8, p["hand"][1] + 2, 17, ol, alpha); circle(ctx, p["hand"][0] + 8, p["hand"][1] + 2, 13, skin, alpha)
def rep(t, t0, period, lo=0, hi=1):
    """depth for continuous reps starting at top at t0"""
    x = ((t - t0) % period) / period; return lo + (hi - lo) * (.5 - .5 * math.cos(2 * math.pi * x))
# ---------------------------------------------------------------- top-view inset (elbow angle)
def topview(ctx, cx, cy, R, ang, ok, t, t0, label):
    a = appear(t, t0, .3)
    if a <= 0: return
    sc = lerp(.8, 1, back(a)); ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc)
    circle(ctx, 0, 0, R, (.1, .12, .16), .95 * a); circle(ctx, 0, 0, R, GREEN if ok else RED, a, False, 8)
    text(ctx, [("TOP VIEW", (.7, .75, .8))], 0, -R + 42, 26, outline=0, alpha=a)
    sk = (.88, .64, .48)
    rrect(ctx, -58, -60, 116, 190, 40); ctx.set_source_rgba(*ORANGE, a); ctx.fill()
    circle(ctx, 0, -100, 40, sk, a)
    for s in (-1, 1):
        shx, shy = s * 58, -40; r = math.radians(ang)
        ex, ey = shx + s * 120 * math.sin(r), shy + 120 * math.cos(r)
        line(ctx, (shx, shy), (ex, ey), 30, sk, a); line(ctx, (ex, ey), (ex + s * 10, ey - 95), 26, sk, a)
        circle(ctx, ex + s * 10, ey - 100, 16, sk, a)
    # angle arc on the right arm
    r = math.radians(ang); ctx.set_line_width(6); rgba(ctx, YELLOW, a)
    ctx.arc(58, -40, 70, math.pi / 2 - r, math.pi / 2); ctx.stroke()
    text(ctx, [(label, YELLOW)], 150, 70, 44, outline=8, alpha=a)
    ctx.restore()
    (check if ok else cross)(ctx, cx + R * .72, cy - R * .72, 40, t, t0 + .3)
# ---------------------------------------------------------------- scene
def background(ctx, t):
    g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, .09, .1, .14); g.add_color_stop_rgb(.65, .06, .07, .1); g.add_color_stop_rgb(1, .03, .03, .05)
    ctx.set_source(g); ctx.paint()
    ctx.set_line_width(2); ctx.set_source_rgba(1, 1, 1, .035)
    for x in range(0, W, 90): ctx.move_to(x, 0); ctx.line_to(x, FLOOR);
    for y in range(0, FLOOR, 90): ctx.move_to(0, y); ctx.line_to(W, y)
    ctx.stroke()
    spot = cairo.RadialGradient(540, 980, 50, 540, 980, 700); spot.add_color_stop_rgba(0, 1, .55, .25, .13); spot.add_color_stop_rgba(1, 1, .5, .2, 0)
    ctx.set_source(spot); ctx.paint()
    ctx.rectangle(0, FLOOR, W, H - FLOOR); fg = cairo.LinearGradient(0, FLOOR, 0, H); fg.add_color_stop_rgb(0, .16, .17, .2); fg.add_color_stop_rgb(1, .05, .05, .07)
    ctx.set_source(fg); ctx.fill()
    rrect(ctx, 110, FLOOR - 6, 860, 22, 8); ctx.set_source_rgb(.07, .55, .52); ctx.fill()
    for x in range(-200, W + 200, 160):  # floor perspective lines
        xx = (x - t * 40) % (W + 400) - 200; line(ctx, (xx, FLOOR + 30), (xx * 1.6 - 324, H), 3, (1, 1, 1), .05)
def brand(ctx):
    rrect(ctx, 370, 140, 340, 56, 28); ctx.set_source_rgba(0, 0, 0, .45); ctx.fill()
    text(ctx, [("FORM CHECK", ORANGE), ("  ·  PUSH-UP", WHITE)], 540, 168, 26, outline=0)
def frame(ctx, t):
    background(ctx, t)
    # which shot
    i = max(k for k in range(len(st)) if st[k] <= t); ts = t - st[i]; nxt = st[i + 1] if i + 1 < len(st) else END
    # camera: alternate push-in / pull-back around the athlete
    k = ease((t - st[i]) / max(.1, nxt - st[i])); z = lerp(1.16, 1.24, k) if i % 2 == 0 else lerp(1.24, 1.16, k)
    depth, sag, dim = 0.0, 0.0, False
    if i == 0: depth = rep(t, 0, .9); sag = 70
    elif i == 1: depth = 0;
    elif i in (2, 3): depth = 0
    elif i == 4: depth = .85 * ease((t - S(4)) / (S(5) - S(4)))
    elif i == 5: depth = lerp(.85, 1, ease((t - S(5)) / .6))
    elif i == 6: depth = 1 - ease((t - S(6) - .1) / .7)
    elif i == 7:
        depth = 0 if t < S(7) + 1.2 else rep(t, S(7) + 1.2, 2.2); sag = 115 * ease((t - S(7) - 1.0) / .5)
    elif i == 8: depth = rep(t, S(8), 2.0); dim = True
    elif i == 9: depth = rep(t, S(9), .8, 0, .38) if t < S(9) + 2.1 else rep(t, S(9) + 2.1, 1.6)
    elif i == 10: depth = rep(t, S(10) + .3, 1.5)
    p = pose(depth, sag)
    ctx.save(); ctx.translate(560, 1120); ctx.scale(z, z); ctx.translate(-560, -1120)
    # under-layers (guides behind athlete)
    if i == 2:
        a = win(t, S(2) + .2, S(3), .3, .2); dashed(ctx, p["sh"], (p["sh"][0], FLOOR), CYAN, 6, a)
        a2 = clamp((t - S(2) - 2.2) / .9)
        if a2 > 0:
            hd = p["head"]; ext = (p["toe"][0] - 30, p["toe"][1] + 12)
            dashed(ctx, ext, (hd[0] + p["u"][0] * 40, hd[1] + p["u"][1] * 40), GREEN, 8, 1, a2)
    if i == 7 and t > S(7) + 1.2:
        q = pose(depth, 0); dashed(ctx, q["toe"], q["sh"], GREEN, 6, .55)
    athlete(ctx, p, 1, dim)
    # muscle glows
    pulse = .6 + .4 * math.sin(t * 7)
    if i == 3: glow(ctx, *p["core"], 90, 60, YELLOW, pulse * appear(t, S(3) + .1)); glow(ctx, *p["glute"], 70, 55, YELLOW, pulse * appear(t, S(3) + .9))
    if i in (5, 6): glow(ctx, *p["chest"], 100, 60, RED, pulse); glow(ctx, *((p["sh"][0] + p["el"][0]) / 2, (p["sh"][1] + p["el"][1]) / 2), 60, 40, RED, pulse * .8)
    if i == 7 and t > S(7) + 1.4: glow(ctx, *p["core"], 110, 70, RED, pulse)
    ctx.restore()
    # ------------- overlays (screen space)
    brand(ctx)
    if i == 0:
        ctx.set_source_rgba(1, .1, .1, .10 + .08 * math.sin(t * 12)); ctx.paint()
        text(ctx, "YOU'RE DOING", 540, 420, 80, scale=lerp(.6, 1, back(appear(t, .3))), alpha=appear(t, .3))
        text(ctx, [("PUSH-UPS ", WHITE), ("WRONG", RED)], 540, 530, 92, scale=lerp(.6, 1, back(appear(t, 1.0))), alpha=appear(t, 1.0))
        cross(ctx, 540, 720, 60, t, 1.5)
    elif i == 1:
        text(ctx, [("THE ", WHITE), ("PERFECT", ORANGE)], 540, 420, 96, scale=lerp(.6, 1, back(appear(t, S(1) + .1))), alpha=appear(t, S(1) + .1))
        text(ctx, "PUSH-UP FORM", 540, 535, 84, scale=lerp(.6, 1, back(appear(t, S(1) + .6))), alpha=appear(t, S(1) + .6))
        chip(ctx, "IN 30 SECONDS", 540, 660, YELLOW, t, S(1) + 1.2)
    elif i == 2:
        chip(ctx, "STEP 1 · SETUP", 540, 330, ORANGE, t, S(2))
        text(ctx, [("HANDS ", WHITE), ("UNDER SHOULDERS", CYAN)], 540, 470, 54, alpha=appear(t, S(2) + .3))
        text(ctx, [("ONE ", WHITE), ("STRAIGHT LINE", GREEN)], 540, 560, 54, alpha=appear(t, S(2) + 2.2))
        text(ctx, "head to heels", 540, 635, 40, alpha=appear(t, S(2) + 2.6), outline=6)
        check(ctx, 540, 1460, 46, t, S(2) + 3.2)
    elif i == 3:
        chip(ctx, "STEP 2 · BRACE", 540, 330, ORANGE, t, S(3))
        text(ctx, [("SQUEEZE ", WHITE), ("CORE", YELLOW), (" + ", WHITE), ("GLUTES", YELLOW)], 540, 480, 54, alpha=appear(t, S(3) + .2))
        text(ctx, "like a plank", 540, 560, 40, alpha=appear(t, S(3) + .9), outline=6)
    elif i == 4:
        chip(ctx, "STEP 3 · LOWER", 540, 330, ORANGE, t, S(4))
        topview(ctx, 540, 640, 240, 45, True, t, S(4) + .5, "45°")
    elif i == 5:
        chip(ctx, "STEP 3 · LOWER", 540, 330, ORANGE, t, S(4))
        text(ctx, [("CHEST ", WHITE), ("ALMOST", ORANGE)], 540, 470, 64, alpha=appear(t, S(5) + .1))
        text(ctx, "TOUCHES THE FLOOR", 540, 560, 60, alpha=appear(t, S(5) + .4))
        a = appear(t, S(5) + .6)
        if a > 0:
            cx = p["chest"][0]; line(ctx, (cx + 70, p["chest"][1] + 30), (cx + 70, FLOOR - 8), 6, ORANGE, a)
            line(ctx, (cx + 50, p["chest"][1] + 30), (cx + 90, p["chest"][1] + 30), 6, ORANGE, a); line(ctx, (cx + 50, FLOOR - 8), (cx + 90, FLOOR - 8), 6, ORANGE, a)
        check(ctx, 540, 1460, 46, t, S(5) + 1.0)
    elif i == 6:
        chip(ctx, "STEP 4 · PUSH", 540, 330, ORANGE, t, S(6))
        text(ctx, [("PUSH THE ", WHITE), ("FLOOR AWAY", ORANGE)], 540, 480, 60, alpha=appear(t, S(6) + .1))
        a = win(t, S(6), S(7), .2, .3); y0 = 760 - 90 * ease((t - S(6)) / .8)
        if a > 0:
            line(ctx, (870, y0 + 140), (870, y0), 16, GREEN, a); ctx.move_to(830, y0 + 10); ctx.line_to(870, y0 - 40); ctx.line_to(910, y0 + 10); ctx.close_path(); rgba(ctx, GREEN, a); ctx.fill()
        text(ctx, [("FULL LOCKOUT", GREEN)], 540, 570, 44, alpha=appear(t, S(6) + 1.0), outline=6)
    elif i == 7:
        if t < S(7) + 1.25:
            a = appear(t, S(7)); text(ctx, [("3 ", RED), ("MISTAKES", WHITE)], 540, 560, 120, scale=lerp(1.5, 1, ease(a)), alpha=a)
        else:
            chip(ctx, "MISTAKE #1", 540, 330, RED, t, S(7) + 1.25)
            text(ctx, [("SAGGING ", RED), ("HIPS", WHITE)], 540, 470, 70, alpha=appear(t, S(7) + 1.4))
            text(ctx, "stresses your lower back", 540, 560, 40, alpha=appear(t, S(7) + 2.2), outline=6)
            cross(ctx, 540, 1460, 46, t, S(7) + 1.8)
    elif i == 8:
        chip(ctx, "MISTAKE #2", 540, 330, RED, t, S(8))
        text(ctx, [("FLARED ", RED), ("ELBOWS", WHITE)], 540, 450, 70, alpha=appear(t, S(8) + .1))
        if t < S(8) + 2.0: topview(ctx, 540, 760, 230, 90, False, t, S(8) + .4, "90°")
        else: topview(ctx, 540, 760, 230, 45, True, t, S(8) + 2.0, "45°")
    elif i == 9:
        chip(ctx, "MISTAKE #3", 540, 330, RED, t, S(9))
        text(ctx, [("HALF ", RED), ("REPS", WHITE)], 540, 450, 70, alpha=appear(t, S(9) + .1))
        full = t >= S(9) + 2.1
        # depth meter
        mx, my, mh = 930, 560, 420; rrect(ctx, mx - 22, my, 44, mh, 22); ctx.set_source_rgba(1, 1, 1, .12); ctx.fill()
        rrect(ctx, mx - 22, my, 44, max(44, mh * depth), 22); rgba(ctx, GREEN if full else RED); ctx.fill()
        text(ctx, "DEPTH", mx, my - 40, 28, outline=6)
        if not full: cross(ctx, 540, 1460, 46, t, S(9) + .9)
        else:
            text(ctx, [("ALL THE WAY ", GREEN), ("DOWN", WHITE)], 540, 540, 48, alpha=appear(t, S(9) + 2.1), outline=6)
            check(ctx, 540, 1460, 46, t, S(9) + 2.4)
    elif i == 10:
        n = int(max(0, t - S(10) - .3 + .75) // 1.5)
        text(ctx, [("EVERY REP ", WHITE), ("COUNTS", ORANGE)], 540, 420, 70, alpha=appear(t, S(10)))
        for j, s in enumerate(["Straight line", "Elbows 45°", "Full range"]):
            t0 = S(10) + .5 + j * .45; a = appear(t, t0)
            if a > 0:
                check(ctx, 300, 530 + j * 80, 26, t, t0); text(ctx, s, 345, 530 + j * 80, 42, align="l", alpha=a, outline=6)
        chip(ctx, "REPS: %d" % n, 540, 1460, YELLOW, t, S(10) + .2, 40)
        a = appear(t, S(10) + 2.6)
        if a > 0:
            sc = 1 + .05 * math.sin(t * 6); chip(ctx, "SAVE THIS FOR YOUR WORKOUT", 540, 1560, ORANGE, t, S(10) + 2.6, 34)
    # fades
    if t < .25: ctx.set_source_rgba(0, 0, 0, 1 - t / .25); ctx.paint()
    if t > END - .6: ctx.set_source_rgba(0, 0, 0, clamp((t - (END - .6)) / .6)); ctx.paint()
# ---------------------------------------------------------------- events for sound
for k in range(1, len(st)): ev("whoosh", st[k] - .2)
ev("buzz", 1.5); ev("pop", .3); ev("pop", 1.0)
ev("pop", S(1) + .1); ev("pop", S(1) + .6); ev("pop", S(1) + 1.2)
ev("pop", S(2)); ev("tick", S(2) + .3); ev("sweep", S(2) + 2.2); ev("ding", S(2) + 3.2)
ev("pop", S(3)); ev("shimmer", S(3) + .1); ev("shimmer", S(3) + .9)
ev("pop", S(4)); ev("pop", S(4) + .5); ev("ding", S(4) + .8)
ev("thud", S(5) + .5); ev("ding", S(5) + 1.0)
ev("pop", S(6)); ev("rise", S(6) + .05); ev("ding", S(6) + 1.0)
ev("thud", S(7)); ev("pop", S(7) + 1.25); ev("buzz", S(7) + 1.8)
ev("pop", S(8)); ev("buzz", S(8) + .7); ev("pop", S(8) + 2.0); ev("ding", S(8) + 2.3)
ev("pop", S(9)); ev("buzz", S(9) + .9); ev("ding", S(9) + 2.4)
for j in range(3): ev("ding", S(10) + .5 + j * .45)
ev("pop", S(10) + 2.6)
if __name__ == "__main__":
    json.dump({"events": EVENTS, "end": END, "cuts": st[1:]}, open("events.json", "w"))
    only = [float(x) for x in sys.argv[1:]]
    surf = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    if only:
        for tt in only:
            ctx = cairo.Context(surf); frame(ctx, tt); surf.write_to_png(f"still_{tt}.png")
        sys.exit()
    n = int(END * FPS)
    ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", "video_tmp.mp4"], stdin=subprocess.PIPE)
    for f in range(n):
        ctx = cairo.Context(surf); frame(ctx, f / FPS); surf.flush(); ff.stdin.write(bytes(surf.get_data()))
    ff.stdin.close(); ff.wait(); import os; os.replace("video_tmp.mp4", "video.mp4"); print("frames", n)
