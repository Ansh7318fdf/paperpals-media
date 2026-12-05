import sys, os, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ep001_pip_lost_its_color as P, ppkit as M
from PIL import Image, ImageDraw, ImageFilter, ImageChops
OUT = os.environ.get("PP_OUT", os.getcwd()) + "/"

def burst(w, h, c1, c2, cx, cy, n=22, vign=0.35):
    im = Image.new("RGB", (w, h), c1); d = ImageDraw.Draw(im)
    R = math.hypot(w, h)
    for i in range(n):
        a0 = 2 * math.pi * i / n; a1 = a0 + math.pi / n
        d.polygon([(cx, cy), (cx + R * math.cos(a0), cy + R * math.sin(a0)), (cx + R * math.cos(a1), cy + R * math.sin(a1))], fill=c2)
    # soft glow in the centre + vignette at the edges
    g = Image.new("L", (w, h), 0); gd = ImageDraw.Draw(g)
    for k in range(30):
        r = R * (0.05 + k * 0.02); gd.ellipse((cx - r, cy - r, cx + r, cy + r), fill=int(90 * (1 - k / 30)))
    im = Image.composite(Image.new("RGB", (w, h), (255, 255, 255)), im, g.filter(ImageFilter.GaussianBlur(40)).point(lambda v: v * 0.6))
    v = Image.new("L", (w, h), 0); vd = ImageDraw.Draw(v)
    vd.rectangle((0, 0, w, h), fill=int(255 * vign)); vd.ellipse((-w * .15, -h * .2, w * 1.15, h * 1.2), fill=0)
    return Image.composite(Image.new("RGB", (w, h), (20, 20, 60)), im, v.filter(ImageFilter.GaussianBlur(120)))

def sticker(img, border=16, outline=6, dark=(35, 40, 90)):
    """thick white sticker border + dark outline + drop shadow around an RGBA cut-out"""
    pad = border + outline + 30
    base = Image.new("RGBA", (img.width + 2 * pad, img.height + 2 * pad), (0, 0, 0, 0)); base.paste(img, (pad, pad))
    a = base.split()[3].point(lambda v: 255 if v > 60 else 0)
    def grow(m, r):
        for _ in range(r // 6 + 1): m = m.filter(ImageFilter.MaxFilter(13 if r >= 6 else 3))
        return m
    white = grow(a, border).filter(ImageFilter.GaussianBlur(1.2))
    outer = grow(white, outline).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new("RGBA", base.size, (0, 0, 0, 0))
    sh = Image.new("RGBA", base.size, (10, 10, 40, 0)); sh.putalpha(outer.point(lambda v: v * 0.45))
    out.alpha_composite(sh, (10, 16))
    o = Image.new("RGBA", base.size, dark + (0,)); o.putalpha(outer); out.alpha_composite(o)
    wl = Image.new("RGBA", base.size, (255, 255, 255, 0)); wl.putalpha(white); out.alpha_composite(wl)
    out.alpha_composite(base)
    return M.Spr(out.filter(ImageFilter.SMOOTH_MORE) if False else out)

def clean(spr):
    """take a P/M sprite and strip its baked soft shadow (keep only solid pixels)"""
    im = spr.img.copy(); a = im.split()[3]
    rgb = im.convert("RGB")
    # shadow pixels are dark & semi transparent; keep strong alpha only
    im.putalpha(a.point(lambda v: 255 if v > 200 else (v if v > 120 else 0)))
    return im

def pip_img(col, face, size=900):
    body = P.BODY[col].img; fc = P.FACE[face].img
    s = Image.new("RGBA", body.size, (0, 0, 0, 0)); s.alpha_composite(body)
    off = ((body.width - fc.width) // 2, (body.height - fc.height) // 2); s.alpha_composite(fc, off)
    s = clean(M.Spr(s)); f = size / P.S
    return s.resize((int(s.width * f), int(s.height * f)), Image.LANCZOS)

def scaled(spr, f):
    im = clean(spr); return im.resize((int(im.width * f), int(im.height * f)), Image.LANCZOS)

def word(txt, size, fill, stroke=(35, 40, 90), sw=22, inner=None):
    f = M.ImageFont.truetype(M.FONT, size); bb = f.getbbox(txt, stroke_width=sw)
    im = Image.new("RGBA", (bb[2] - bb[0] + 80, bb[3] - bb[1] + 80), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.text((40 - bb[0] + 8, 40 - bb[1] + 12), txt, font=f, fill=(20, 20, 50, 160), stroke_width=sw, stroke_fill=(20, 20, 50, 160))
    d.text((40 - bb[0], 40 - bb[1]), txt, font=f, fill=fill, stroke_width=sw, stroke_fill=stroke)
    if inner:  # white inner highlight stroke for a 3D 'toy' look
        d.text((40 - bb[0], 40 - bb[1]), txt, font=f, fill=fill, stroke_width=max(2, sw // 4), stroke_fill=inner)
    return M.Spr(im)

def sparkles(im, n, seed, cols, area):
    r = random.Random(seed); d = ImageDraw.Draw(im)
    for _ in range(n):
        x = r.uniform(area[0], area[2]); y = r.uniform(area[1], area[3]); s = r.uniform(10, 26)
        d.polygon(P.star_pts(x, y, s * 1.5, s * .55, rot=r.uniform(0, 72)), fill=r.choice(cols))

def tear_streams(im, cx, cy, scale):
    d = ImageDraw.Draw(im)
    for dx in (-0.11, 0.11):
        x = cx + dx * 900 * scale
        d.rounded_rectangle((x - 16 * scale * 2, cy, x + 16 * scale * 2, cy + 260 * scale), radius=int(16 * scale * 2), fill=(110, 190, 255))
        d.ellipse((x - 34 * scale, cy + 230 * scale, x + 34 * scale, cy + 300 * scale), fill=(110, 190, 255))

def drips(im, cx, cy, scale):
    d = ImageDraw.Draw(im); r = random.Random(4)
    for k in range(7):
        x = cx + (-260 + k * 85) * scale; y = cy + r.uniform(0, 160) * scale
        d.ellipse((x - 22 * scale, y - 30 * scale, x + 22 * scale, y + 30 * scale), fill=P.YEL)

def spark_rects(im, n, seed, cols, rects):
    for i, r in enumerate(rects): sparkles(im, n, seed + i, cols, r)

def rain(im, cx, cy, width, n=14):
    d = ImageDraw.Draw(im)
    for k in range(n):
        rx = cx - width / 2 + k * width / n; ry = cy + (k * 53) % 90
        d.line([(rx, ry), (rx - 8, ry + 42)], fill=(150, 205, 255), width=8)

# ---------------------------------------------------------------- THUMB A : OH NO!
def thumb_a(w, h, vertical=False):
    if not vertical:
        im = burst(w, h, (70, 60, 190), (95, 85, 225), 330, 420)
        rain(im, 330, 150, 300)
        drips(im, 330, 600, .7)
        M.put(im, sticker(pip_img("white", "sad", 520)), 330, 430, 1, rot=-8)
        M.put(im, sticker(scaled(P.CLOUD, .62), 10, 5), 330, 85, 1)
        for (c, rot), (x, y) in zip((("red", -12), ("blue", 4), ("green", 14)), ((760, 190), (950, 175), (1135, 200))):
            M.put(im, sticker(scaled(P.FR[c], .62), 10, 5), x, y, 1, rot=rot)
        spark_rects(im, 4, 2, [(255, 220, 80), (255, 255, 255)], [(640, 330, 1250, 380), (620, 30, 1260, 70)])
        M.put(im, word("OH NO!", 175, (255, 70, 80), inner=(255, 255, 255)), 945, 505, 1, rot=-5)
    else:
        im = burst(w, h, (70, 60, 190), (95, 85, 225), 540, 950)
        M.put(im, word("OH NO!", 220, (255, 70, 80), inner=(255, 255, 255)), 540, 290, 1, rot=-5)
        rain(im, 540, 640, 380, 16)
        drips(im, 540, 1270, 1.0)
        M.put(im, sticker(pip_img("white", "sad", 720)), 540, 1000, 1, rot=-6)
        M.put(im, sticker(scaled(P.CLOUD, .95), 12, 5), 540, 560, 1)
        for (c, rot), (x, y) in zip((("red", -12), ("blue", 4), ("green", 14)), ((230, 1500), (540, 1520), (850, 1500))):
            M.put(im, sticker(scaled(P.FR[c], .85), 12, 5), x, y, 1, rot=rot)
        spark_rects(im, 5, 2, [(255, 220, 80), (255, 255, 255)], [(40, 420, 200, 1250), (880, 420, 1040, 1250)])
        M.put(im, word("Where's my color?", 86, (255, 220, 70)), 540, 1760)
    return im

# ---------------------------------------------------------------- THUMB B : YAY!
def thumb_b(w, h, vertical=False):
    cols = [(255, 255, 255), (255, 90, 140), (90, 200, 255), (120, 220, 120)]
    if not vertical:
        im = burst(w, h, (255, 170, 30), (255, 205, 60), 380, 420)
        M.put(im, sticker(scaled(P.RAINBOW, .95), 14, 6), 380, 620, 1)
        M.put(im, M.Spr(scaled(P.RAYS, .95)), 1110, 165, 1, rot=12); M.put(im, sticker(scaled(P.SUN, .95), 10, 5), 1110, 165, 1)
        M.put(im, sticker(pip_img("yellow", "big", 540)), 380, 390, 1, rot=6)
        spark_rects(im, 5, 7, cols, [(30, 20, 120, 300), (650, 30, 950, 300), (640, 640, 1260, 700)])
        M.put(im, word("YAY!", 230, (255, 90, 160), inner=(255, 255, 255)), 930, 470, 1, rot=-8)
    else:
        im = burst(w, h, (255, 170, 30), (255, 205, 60), 540, 950)
        M.put(im, M.Spr(scaled(P.RAYS, 1.1)), 830, 300, 1, rot=12); M.put(im, sticker(scaled(P.SUN, 1.1), 12, 5), 830, 300, 1)
        M.put(im, sticker(scaled(P.RAINBOW, 1.12), 14, 6), 540, 1240, 1)
        M.put(im, sticker(pip_img("yellow", "big", 760)), 540, 960, 1, rot=6)
        spark_rects(im, 6, 7, cols, [(40, 200, 600, 560), (40, 1300, 1040, 1420)])
        M.put(im, word("YAY!", 240, (255, 90, 160), inner=(255, 255, 255)), 540, 1540, 1, rot=-6)
        M.put(im, word("Yellow like the sun!", 86, (255, 255, 255)), 540, 1760)
    return im

if __name__ == "__main__":
    thumb_a(1280, 720).save(OUT + "Thumbnail - Pip Lost Its Colour.jpg", quality=93)
    thumb_b(1280, 720).save(OUT + "Thumbnail - Yellow Like the Sun.jpg", quality=93)
    thumb_a(1080, 1920, True).save(OUT + "Cover - Pip Lost Its Colour.jpg", quality=92)
    thumb_b(1080, 1920, True).save(OUT + "Cover - Yellow Like the Sun.jpg", quality=92)
