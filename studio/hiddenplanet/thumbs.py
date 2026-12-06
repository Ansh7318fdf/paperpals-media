"""Hidden Planet thumbnail / cover maker (1080x1920, YouTube Shorts thumbnail + Instagram Reel cover).
Usage (python):  from thumbs import make; make(spec_dict)
CLI:             python3 thumbs.py spec.json
Spec fields:
  bg        path to a clean video frame (no captions) — pick the most dramatic moment
  out       output jpg
  zoom      1.0–1.5 punch-in on `focus` (x, y in the 1080x1920 frame)
  lines     [[text, size, "white"|"gold"|"red"], ...] headline, 2–3 short lines, ALL CAPS, max ~12 chars per line at size 150
  headline_y  centre y of the headline block (default 360; keep 240–1250, the bottom is covered by the Shorts UI)
  badge     {"text": "11 KM DOWN", "x": 540, "y": 1180, "color": "red"|"gold"}   (optional pill)
  arrow     [x1, y1, x2, y2]  thick red arrow pointing at the subject (optional)
  circle    [x, y, r]         red hand-drawn ring around the subject (optional)
  brand     true  -> small HIDDEN PLANET tag at the top
Rules: one idea, 2–5 words, huge; subject big and in the middle; high contrast (dark bg, white/gold text, red accents); no clutter."""
import json, math, sys, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance

FONT = "/home/claude/explainer_tools/montserrat900.ttf"
import os
for cand in (os.path.join(os.path.dirname(os.path.abspath(__file__)), "montserrat900.ttf"), FONT, "/home/claude/pp_tools/fredoka700.ttf"):
    try: ImageFont.truetype(cand, 10); FONT = cand; break
    except Exception: pass
W, H = 1080, 1920
COL = {"white": (255, 255, 255), "gold": (255, 196, 40), "red": (240, 58, 58), "cyan": (120, 220, 255)}

def _bg(spec):
    im = Image.open(spec["bg"]).convert("RGB").resize((W, H))
    z = spec.get("zoom", 1.0)
    if z > 1.001:
        fx, fy = spec.get("focus", (W / 2, H / 2)); w, h = W / z, H / z
        x0 = min(max(fx - w / 2, 0), W - w); y0 = min(max(fy - h / 2, 0), H - h)
        im = im.crop((int(x0), int(y0), int(x0 + w), int(y0 + h))).resize((W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(1.18); im = ImageEnhance.Color(im).enhance(1.25)
    # cinematic vignette + darker top band for the headline
    v = Image.new("L", (W, H), 0); d = ImageDraw.Draw(v)
    for i in range(60):
        a = int(255 * (i / 60) ** 1.6)
        d.ellipse((-W * .35 + i * 9, -H * .2 + i * 14, W * 1.35 - i * 9, H * 1.2 - i * 14), fill=a)
    v = v.filter(ImageFilter.GaussianBlur(60))
    dark = Image.new("RGB", (W, H), (2, 6, 12))
    im = Image.composite(im, dark, v.point(lambda p: int(70 + p * 185 / 255)))
    top = Image.new("L", (W, H), 0); td = ImageDraw.Draw(top)
    for y in range(0, 900):
        td.line([(0, y), (W, y)], fill=int(150 * (1 - y / 900) ** 1.5))
    im = Image.composite(dark, im, top)
    return im.convert("RGBA")

def _text_block(im, lines, cy):
    d = ImageDraw.Draw(im)
    fonts = [ImageFont.truetype(FONT, s) for _, s, _ in lines]
    hs = [f.getbbox(t)[3] - f.getbbox(t)[1] for (t, _, _), f in zip(lines, fonts)]
    gap = 18; total = sum(hs) + gap * (len(lines) - 1); y = cy - total / 2
    for (t, s, c), f, h in zip(lines, fonts, hs):
        # shrink to fit width
        while f.getlength(t) > W - 90 and s > 40:
            s -= 6; f = ImageFont.truetype(FONT, s)
        sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        sd.text((W / 2 + 8, y + h / 2 + 12), t, font=f, fill=(0, 0, 0, 200), anchor="mm", stroke_width=int(s * .09), stroke_fill=(0, 0, 0, 200))
        im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)))
        fill = COL.get(c, c) if isinstance(c, str) else tuple(c)
        if c == "gold":   # vertical gold gradient fill
            mask = Image.new("L", im.size, 0); ImageDraw.Draw(mask).text((W / 2, y + h / 2), t, font=f, fill=255, anchor="mm")
            grad = Image.new("RGBA", im.size); gd = ImageDraw.Draw(grad)
            for yy in range(int(y - 20), int(y + h + 30)):
                k = (yy - y) / max(h, 1); gd.line([(0, yy), (W, yy)], fill=(255, int(226 - 70 * k), int(80 - 60 * k), 255))
            d.text((W / 2, y + h / 2), t, font=f, fill=(0, 0, 0, 0), anchor="mm", stroke_width=int(s * .085), stroke_fill=(12, 10, 16))
            im.paste(grad, (0, 0), mask)
        else:
            d.text((W / 2, y + h / 2), t, font=f, fill=fill, anchor="mm", stroke_width=int(s * .085), stroke_fill=(12, 10, 16))
        y += h + gap

def _arrow(im, x1, y1, x2, y2):
    d = ImageDraw.Draw(im); ang = math.atan2(y2 - y1, x2 - x1); L = 70
    tip = (x2, y2); base = (x2 - L * math.cos(ang), y2 - L * math.sin(ang))
    for w, c in ((44, (12, 10, 16)), (28, COL["red"])):
        d.line([(x1, y1), base], fill=c, width=w)
    for grow, c in ((14, (12, 10, 16)), (0, COL["red"])):
        p = [(tip[0] + grow * math.cos(ang), tip[1] + grow * math.sin(ang)),
             (base[0] + (52 + grow) * math.cos(ang + math.pi / 2), base[1] + (52 + grow) * math.sin(ang + math.pi / 2)),
             (base[0] + (52 + grow) * math.cos(ang - math.pi / 2), base[1] + (52 + grow) * math.sin(ang - math.pi / 2))]
        d.polygon(p, fill=c)

def _circle(im, x, y, r):
    d = ImageDraw.Draw(im); rnd = random.Random(3)
    for w, c in ((22, (12, 10, 16)), (12, COL["red"])):
        pts = []
        for i in range(0, 380, 6):
            a = math.radians(i - 30); rr = r * (1 + .05 * math.sin(i * .05) + rnd.uniform(-.01, .01))
            pts.append((x + rr * 1.1 * math.cos(a), y + rr * .95 * math.sin(a)))
        d.line(pts, fill=c, width=w, joint="curve")

def _badge(im, b):
    d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, b.get("size", 64)); t = b["text"]
    tw = f.getlength(t); x, y = b.get("x", 540), b.get("y", 1180); pad = 34; h = b.get("size", 64) + 40
    bg = COL["red"] if b.get("color", "red") == "red" else COL["gold"]; fg = (255, 255, 255) if b.get("color", "red") == "red" else (20, 16, 10)
    box = (x - tw / 2 - pad, y - h / 2, x + tw / 2 + pad, y + h / 2)
    sh = Image.new("RGBA", im.size, (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((box[0] + 8, box[1] + 12, box[2] + 8, box[3] + 12), 22, fill=(0, 0, 0, 170))
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(8)))
    d.rounded_rectangle(box, 22, fill=bg, outline=(12, 10, 16), width=6)
    d.text((x, y + 2), t, font=f, fill=fg, anchor="mm")

def _brand(im):
    d = ImageDraw.Draw(im); f = ImageFont.truetype(FONT, 34); t = "HIDDEN PLANET"
    x, y = 540, 150; tw = f.getlength(t)
    d.rounded_rectangle((x - tw / 2 - 70, y - 32, x + tw / 2 + 30, y + 32), 32, fill=(8, 18, 28, 210), outline=(255, 196, 40), width=3)
    d.ellipse((x - tw / 2 - 56, y - 20, x - tw / 2 - 16, y + 20), fill=(42, 143, 179), outline=(255, 196, 40), width=3)
    d.text((x + 20, y + 1), t, font=f, fill=(255, 255, 255), anchor="mm")

def make(spec):
    im = _bg(spec)
    if spec.get("circle"): _circle(im, *spec["circle"])
    if spec.get("arrow"): _arrow(im, *spec["arrow"])
    _text_block(im, spec["lines"], spec.get("headline_y", 400))
    if spec.get("badge"): _badge(im, spec["badge"])
    if spec.get("brand", True): _brand(im)
    im.convert("RGB").save(spec["out"], quality=90)
    return spec["out"]

if __name__ == "__main__":
    make(json.load(open(sys.argv[1])))
