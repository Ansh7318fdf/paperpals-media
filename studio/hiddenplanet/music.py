"""Hidden Planet sound design v2: music bed + scene-driven SFX + voice mix.
Usage: python3 music.py <episode_dir>      (reads timing.json, vo.wav, scene.json -> mix.wav)

Every visual event in scene.json gets a matching sound automatically:
  shot cut ........ airy whoosh (+ low sub hit when the depth jumps)
  caption ......... soft tick
  pill/factstack .. pop + click (red pill = deeper "warning" pop)
  stamp ........... heavy thud + metal clank
  bignumber ....... fast counting ticks + a bright "ding" when it lands
  meter ........... rising tone sweep + ring
  circle .......... marker scribble
  redx ............ buzz
  sonar / blips ... sonar pings
  creature swim-by  low water swoosh;  approach/threat -> deep growl swell
  svg ............. soft "reveal" shimmer
Plus: underwater ambience (filtered rumble + random bubbles), a dark ambient pad that gets darker with depth,
a heartbeat once depth >= 0.9, a riser into the last line, sidechain ducking under the voice, loudness ~ -14 LUFS."""
import sys, json, numpy as np, soundfile as sf

D = sys.argv[1]; SR = 48000
T = json.load(open(f"{D}/timing.json")); SEG = T["segs"]
try: SC = json.load(open(f"{D}/scene.json"))
except Exception: SC = {"shots": []}
SHOTS = SC.get("shots", [])
END = max(T["total"] + .6, SHOTS[-1]["end"] + .3 if SHOTS else 0)
N = int(END * SR); t = np.arange(N) / SR
rng = np.random.default_rng(7)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def env(n, a=.005, r=.2):
    e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na)
    e *= np.exp(-np.arange(n) / SR / max(r, 1e-3)); return e
def noise(n, smooth=1):
    x = rng.standard_normal(n)
    return np.convolve(x, np.ones(smooth) / smooth, "same") if smooth > 1 else x
sfx = np.zeros(N)
def add(t0, x, g=1.0):
    i = int(max(0, t0) * SR)
    if i >= N: return
    x = x[:N - i]; sfx[i:i + len(x)] += g * x
# ---------------------------------------------------------------- sound library
def whoosh(d=.5):
    n = int(d * SR); tt = np.arange(n) / SR
    return noise(n, 18) * np.sin(np.pi * tt / d) ** 2 * .9
def sub_hit():
    n = int(.9 * SR); tt = np.arange(n) / SR
    return np.sin(2 * np.pi * (38 + 60 * np.exp(-tt * 18)) * tt) * env(n, .002, .35)
def tick(f=2400, a=.35):
    n = int(.05 * SR); tt = np.arange(n) / SR
    return a * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 90)
def pop(f0=420, red=False):
    n = int(.16 * SR); tt = np.arange(n) / SR; f = (f0 * (.7 if red else 1)) + 1100 * tt / .16
    return .8 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 24)
def thud():
    n = int(.7 * SR); tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * (55 + 70 * np.exp(-tt * 22)) * tt) * env(n, .001, .22)
    clank = sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * (9 + k * 3)) for k, f in enumerate((612, 1027, 1530, 2211))) * .12
    return body + clank + noise(n, 4) * np.exp(-tt * 40) * .3
def ding(f=1568):
    n = int(1.2 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt * 6)) * env(n, .002, .45) * .45
def sweep(d=1.6):
    n = int(d * SR); tt = np.arange(n) / SR; f = 180 * (6 ** (tt / d))
    return .35 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt * 4) * (1 - .3 * tt / d)
def scribble(d=.45):
    n = int(d * SR); tt = np.arange(n) / SR
    return noise(n, 3) * (.5 + .5 * np.sin(2 * np.pi * 13 * tt)) * np.sin(np.pi * tt / d) * .25
def buzz():
    n = int(.4 * SR); tt = np.arange(n) / SR
    return np.sign(np.sin(2 * np.pi * 110 * tt)) * .18 * env(n, .005, .25)
def ping():
    n = int(1.4 * SR); tt = np.arange(n) / SR
    return .35 * np.sin(2 * np.pi * 1180 * tt) * np.exp(-tt * 4) * (1 + .3 * np.sin(2 * np.pi * 7 * tt))
def swoosh_low(d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR
    x = np.convolve(noise(n), np.ones(60) / 60, "same")
    return x * np.sin(np.pi * tt / d) ** 2 * 2.5
def growl(d=2.2):
    n = int(d * SR); tt = np.arange(n) / SR
    return .5 * np.sin(2 * np.pi * (42 + 6 * np.sin(2 * np.pi * 3 * tt)) * tt) * np.minimum(1, tt / d * 1.4) * (1 - np.clip((tt - d * .8) / (d * .2), 0, 1)) \
         + np.convolve(noise(n), np.ones(90) / 90, "same") * np.minimum(1, tt / d) * 2
def shimmer():
    n = int(.9 * SR); tt = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt * 5) * np.minimum(1, tt * 30) for m in (84, 88, 91, 96)) * .08
def bubble():
    n = int(.08 * SR); tt = np.arange(n) / SR; f0 = rng.uniform(500, 1400)
    return np.sin(2 * np.pi * (f0 + 2500 * tt) * tt) * np.exp(-tt * 45) * .25
def riser(d=1.4):
    n = int(d * SR); tt = np.arange(n) / SR
    return (noise(n, 6) * .5 + np.sin(2 * np.pi * np.cumsum(200 + 900 * (tt / d) ** 2) / SR) * .4) * (tt / d) ** 2
# ---------------------------------------------------------------- place SFX from the scene
prev_depth = None
for i, sh in enumerate(SHOTS):
    s0 = sh["start"]; bg = sh.get("bg", {}); depth = bg.get("depth", .4)
    if i > 0:
        add(s0 - .28, whoosh(), .55)
        if prev_depth is not None and depth - prev_depth >= .25: add(s0, sub_hit(), .7)
    prev_depth = depth
    if bg.get("mode") == "sonar": add(s0 + .1, ping(), .5)
    for e in sh.get("elements", []):
        ty = e.get("type"); t0 = s0 + max(0, e.get("t0", 0) or 0)
        if ty == "caption": add(t0, tick(2600, .18))
        elif ty == "pill": add(t0, pop(red=e.get("tone") == "red"), .45); add(t0 + .02, tick(3400, .2))
        elif ty == "factstack":
            for it in e.get("items", []): add(s0 + it.get("t0", 0), pop(red=it.get("tone") == "red"), .45)
        elif ty == "stamp": add(t0, thud(), .75)
        elif ty == "bignumber":
            dur = e.get("dur", 1)
            for k in range(int(dur / .055)): add(t0 + k * .055, tick(1800 + 30 * k, .14))
            add(t0 + dur, ding(), .6)
        elif ty == "meter":
            dur = e.get("dur", 1.6); add(t0 + .3, sweep(dur), .5); add(t0 + .3 + dur, ding(1318), .5)
        elif ty == "circle": add(t0, scribble(), .7)
        elif ty == "redx": add(t0, buzz(), .6)
        elif ty == "sonar":
            for b in e.get("blips", []): add(s0 + b.get("t", 0), ping(), .55)
        elif ty in ("creature", "school"):
            if e.get("threat") or e.get("approach"): add(t0, growl(), .7)
            elif abs((e.get("swim") or {}).get("vx", 0)) > 80 or e.get("moveTo"): add(t0 + .1, swoosh_low(), .5)
        elif ty == "svg" and (e.get("t0", 0) or 0) > 0: add(t0, shimmer(), .7)
# riser into the final line (the question)
if SEG: add(SEG[-1]["t0"] - 1.4, riser(), .35)
# ---------------------------------------------------------------- music bed
pad = np.zeros(N)
for m, a in ((45, .5), (52, .35), (57, .3), (60, .22), (64, .18)):
    for det in (-.08, .08): pad += a * np.sin(2 * np.pi * hz(m) * (1 + det / 100) * t + det * 7)
pad *= .55 + .45 * np.sin(2 * np.pi * t / 9) ** 2
lp = np.convolve(pad, np.ones(40) / 40, "same")
depth_t = np.full(N, .4)
for sh in SHOTS:
    a, b = int(sh["start"] * SR), int(sh["end"] * SR); depth_t[a:b] = sh.get("bg", {}).get("depth", .4)
depth_t = np.convolve(depth_t, np.ones(SR) / SR, "same")
mus = pad * (1 - depth_t * .6) + lp * depth_t * .6
mus = mus / np.abs(mus).max() * .15
# pulse: soft 8th-note pluck that builds energy in the middle third
beat = 60 / 100
for k, b in enumerate(np.arange(.5, END - 1, beat / 2)):
    n = int(.25 * SR); tt = np.arange(n) / SR; f = hz([57, 64, 60, 64][k % 4] + 12)
    g = .035 + .035 * min(1, b / (END * .5))
    add(b, np.sin(2 * np.pi * f * tt) * np.exp(-tt * 14) * g / .35 * .35)
# heartbeat in the deep
for b in np.arange(0, END, .95):
    i = int(b * SR)
    if i < N and depth_t[i] >= .88:
        for off, amp in ((0, 1), (.22, .6)):
            n = int(.25 * SR); tt = np.arange(n) / SR
            add(b + off, np.sin(2 * np.pi * (48 + 40 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 14) * amp * .3)
# underwater ambience: rumble + bubbles
amb = np.convolve(noise(N), np.ones(400) / 400, "same"); amb = amb / np.abs(amb).max() * .05
for b in rng.uniform(0, END, int(END * 1.6)): add(b, bubble(), .5)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
# ---------------------------------------------------------------- mix
vo, sr = sf.read(f"{D}/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
if sr != SR: vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.2 * SR)) / (.2 * SR), "same") * 3, 0, 1)
bed = (mus + amb) * (1 - .5 * duck)
fx = sfx * (1 - .25 * duck)
mix = v + bed + fx * .55
mix /= max(1, np.abs(mix).max() / .97)
rms = np.sqrt(np.mean(mix ** 2)); target = 10 ** (-15 / 20)
mix = mix * min(2.0, target / max(rms, 1e-6))
mix = np.where(np.abs(mix) > .8, np.sign(mix) * (.8 + .17 * np.tanh((np.abs(mix) - .8) / .17)), mix)  # soft limiter, no hard clipping
sf.write(f"{D}/mix.wav", mix.astype(np.float32), SR)
print("mix ok", round(END, 2), "s,", len(SHOTS), "shots")
