"""Paper Pals drawing toolkit: paper-texture sprites, sticker text, easing, compositing.
Shared by every episode script and the thumbnail designer."""
import os, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
TOOLS = os.environ.get("PP_TOOLS", "/home/claude/pp_tools")   # kokoro model, voices, fonts (see setup.sh)
FONT = TOOLS + "/fredoka700.ttf"
FONT6 = TOOLS + "/fredoka600.ttf"
SR = 24000
W, H = 2048, 2048   # texture size only
rng = np.random.default_rng(7)

# ---------------------------------------------------------------- helpers
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease_out_back(p):
    c1 = 1.9; c3 = c1 + 1
    return 1 + c3 * (p - 1) ** 3 + c1 * (p - 1) ** 2
def ease_io(p): return p * p * (3 - 2 * p)
def ease_out(p): return 1 - (1 - p) ** 3
def ease_in(p): return p ** 3
def popv(t, t0, d=0.45):
    if t0 is None or t < t0: return 0.0
    return ease_out_back(clamp((t - t0) / d))
def prog(t, t0, d): return clamp((t - t0) / d)

TEX = None
def texture():
    global TEX
    if TEX is None:
        n = rng.random((H // 2, W // 2)).astype(np.float32)
        im = Image.fromarray((n * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(0.8))
        TEX = np.asarray(im).astype(np.float32) / 255 * 0.07 + 0.93
    return TEX

class Spr:
    def __init__(self, img): self.img = img; self.cache = {}

def make_sprite(w, h, fn, shadow=True, tex=True, pad=36, sh_off=(6, 10), sh_blur=8, sh_a=95):
    K = 2
    big = Image.new("RGBA", ((w + 2 * pad) * K, (h + 2 * pad) * K), (0, 0, 0, 0))
    d = ImageDraw.Draw(big)
    fn(d, K, pad * K)
    im = big.resize((w + 2 * pad, h + 2 * pad), Image.LANCZOS)
    arr = np.asarray(im).astype(np.float32)
    if tex:
        tx = texture()[:arr.shape[0], :arr.shape[1]]
        arr[..., :3] *= tx[..., None]
    im = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")
    if shadow:
        a = im.split()[3]
        sh = Image.new("RGBA", im.size, (40, 25, 10, 0))
        sa = Image.new("L", im.size, 0)
        sa.paste(a, sh_off)
        sa = sa.filter(ImageFilter.GaussianBlur(sh_blur)).point(lambda v: v * sh_a // 255)
        sh.putalpha(sa)
        sh.alpha_composite(im)
        im = sh
    return Spr(im)

def put(dst, spr, cx, cy, s=1.0, rot=0.0, a=1.0, sy=None):
    if spr is None or s <= 0.01 or a <= 0.01: return
    im = spr.img
    sx_ = s; sy_ = s if sy is None else s * sy
    if abs(sx_ - 1) > 1e-3 or abs(sy_ - 1) > 1e-3:
        im = im.resize((max(1, int(im.width * sx_)), max(1, int(im.height * sy_))), Image.BILINEAR)
    if abs(rot) > 0.05:
        im = im.rotate(rot, resample=Image.BICUBIC, expand=True)
    if a < 0.999:
        al = im.split()[3].point(lambda v: int(v * a))
        im = im.copy(); im.putalpha(al)
    x, y = int(round(cx - im.width / 2)), int(round(cy - im.height / 2))
    if dst.mode == "RGBA":
        # clip into bounds
        x0, y0 = max(0, -x), max(0, -y)
        x1, y1 = min(im.width, dst.width - x), min(im.height, dst.height - y)
        if x1 <= x0 or y1 <= y0: return
        dst.alpha_composite(im.crop((x0, y0, x1, y1)), (x + x0, y + y0))
    else:
        dst.paste(im, (x, y), im)

def text_spr(txt, size, fill, stroke=(255, 255, 255), sw=10, font=FONT, shadow=True):
    f = ImageFont.truetype(font, size)
    bb = f.getbbox(txt, stroke_width=sw)
    w, h = bb[2] - bb[0], bb[3] - bb[1]
    def fn(d, K, P):
        fk = ImageFont.truetype(font, size * K)
        bk = fk.getbbox(txt, stroke_width=sw * K)
        d.text((P - bk[0], P - bk[1]), txt, font=fk, fill=fill, stroke_width=sw * K, stroke_fill=stroke)
    return make_sprite(w, h, fn, shadow=shadow, tex=False, pad=24, sh_off=(4, 7), sh_blur=5, sh_a=80)

def pill_spr(txt, size, bg, fg=(255, 255, 255), padx=42, pady=22, font=FONT):
    f = ImageFont.truetype(font, size)
    bb = f.getbbox(txt)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    w, h = tw + 2 * padx, th + 2 * pady
    def fn(d, K, P):
        d.rounded_rectangle((P, P, P + w * K, P + h * K), radius=h * K // 2, fill=bg, outline=(255, 255, 255), width=6 * K)
        fk = ImageFont.truetype(font, size * K)
        bk = fk.getbbox(txt)
        d.text((P + padx * K - bk[0], P + pady * K - bk[1]), txt, font=fk, fill=fg)
    return make_sprite(w, h, fn, tex=False)

def multi_pill(lines, size, bg, fg=(60, 45, 30), padx=46, pady=28, gap=10, font=FONT):
    f = ImageFont.truetype(font, size)
    bbs = [f.getbbox(l) for l in lines]
    tw = max(b[2] - b[0] for b in bbs); lh = size + gap
    w, h = tw + 2 * padx, lh * len(lines) - gap + 2 * pady + 8
    def fn(d, K, P):
        d.rounded_rectangle((P, P, P + w * K, P + h * K), radius=44 * K, fill=bg, outline=(255, 255, 255), width=7 * K)
        fk = ImageFont.truetype(font, size * K)
        for i, l in enumerate(lines):
            b = fk.getbbox(l); lw = b[2] - b[0]
            d.text((P + (w * K - lw) / 2 - b[0], P + (pady + i * lh) * K), l, font=fk, fill=fg)
    return make_sprite(w, h, fn, tex=False)

