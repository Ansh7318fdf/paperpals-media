"""Gym soundtrack: 104 BPM workout beat + event SFX from events.json + ducked voice -> mix.wav"""
import json, sys, numpy as np, soundfile as sf
D = sys.argv[1] if len(sys.argv) > 1 else "."
SR = 48000; E = json.load(open(f"{D}/events.json")); END = E["end"]; N = int(END * SR); t = np.arange(N) / SR
rng = np.random.default_rng(3)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def noise(n, s=1):
    x = rng.standard_normal(n); return np.convolve(x, np.ones(s) / s, "same") if s > 1 else x
mus = np.zeros(N); fx = np.zeros(N)
def add(buf, t0, x, g=1.):
    i = int(max(0, t0) * SR)
    if i >= N: return
    x = x[:N - i]; buf[i:i + len(x)] += g * x
def env(n, a, r):
    e = np.exp(-np.arange(n) / SR / r); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
# drums
def kick():
    n = int(.4 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(45 + 110 * np.exp(-tt * 30)) / SR) * env(n, .001, .16)
def clap():
    n = int(.25 * SR); tt = np.arange(n) / SR; x = noise(n, 2) * env(n, .001, .07)
    return np.convolve(x, [1, -.9], "same") * .6
def hat(o=False):
    n = int((.18 if o else .05) * SR); x = np.diff(noise(n + 1)); return x * env(n, .001, .06 if o else .015) * .35
def bass(m, d):
    n = int(d * SR); tt = np.arange(n) / SR; f = hz(m)
    return (np.sin(2 * np.pi * f * tt) + .3 * np.sign(np.sin(2 * np.pi * f * tt))) * env(n, .005, d * .8) * .5
def stab(ms, d=.22):
    n = int(d * SR); tt = np.arange(n) / SR; return sum(np.sign(np.sin(2 * np.pi * hz(m) * tt)) * .5 + np.sin(2 * np.pi * hz(m) * 1.005 * tt) for m in ms) * env(n, .003, .09) * .12
BPM = 104; b = 60 / BPM; prog = [(33, (57, 60, 64)), (29, (53, 57, 60)), (36, (55, 60, 64)), (31, (55, 59, 62))]
k = 0; x = 0.0
while x < END - .8:
    bar = int(k // 4); beat = k % 4; root, ch = prog[bar % 4]
    intensity = 1.0 if x > 2.4 else .6
    add(mus, x, kick(), .9 * intensity)
    if beat in (1, 3): add(mus, x, clap(), .55)
    add(mus, x + b / 2, hat(), .8); add(mus, x, hat(beat == 3), .5)
    add(mus, x, bass(root, b * .9), .55); add(mus, x + b * .5, bass(root + 12, b * .4), .25)
    if beat in (0, 2): add(mus, x + b * .75, stab(ch), 1)
    k += 1; x += b
# break: drop the beat for the "3 MISTAKES" hit
cut7 = E["cuts"][6]
i0, i1 = int((cut7 - .1) * SR), int((cut7 + .6) * SR); mus[i0:i1] *= np.linspace(1, .15, i1 - i0) ** 0 * .15
# SFX
def whoosh():
    n = int(.45 * SR); tt = np.arange(n) / SR; return noise(n, 14) * np.sin(np.pi * tt / .45) ** 2 * .8
def pop():
    n = int(.12 * SR); tt = np.arange(n) / SR; return .7 * np.sin(2 * np.pi * np.cumsum(500 + 1600 * tt / .12) / SR) * np.exp(-tt * 30)
def tick():
    n = int(.05 * SR); tt = np.arange(n) / SR; return .4 * np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt * 90)
def ding():
    n = int(.9 * SR); tt = np.arange(n) / SR; f = 1760
    return (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.5 * tt)) * env(n, .002, .25) * .35
def buzz():
    n = int(.35 * SR); tt = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * 98 * tt)) * env(n, .003, .2) * .25
def thud():
    n = int(.8 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt * 18)) / SR) * env(n, .001, .3) + noise(n, 3) * np.exp(-tt * 35) * .3
def sweep():
    n = int(.9 * SR); tt = np.arange(n) / SR; return .3 * np.sin(2 * np.pi * np.cumsum(300 * 4 ** (tt / .9)) / SR) * np.minimum(1, tt * 6)
def shimmer():
    n = int(.7 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * hz(m) * tt) for m in (84, 88, 91)) * np.exp(-tt * 5) * .09
def rise():
    n = int(.7 * SR); tt = np.arange(n) / SR; return (noise(n, 5) * .4 + .4 * np.sin(2 * np.pi * np.cumsum(200 + 1200 * (tt / .7) ** 2) / SR)) * (tt / .7) ** 2
LIB = dict(whoosh=(whoosh, .55), pop=(pop, .5), tick=(tick, .6), ding=(ding, .6), buzz=(buzz, .7), thud=(thud, .9), sweep=(sweep, .6), shimmer=(shimmer, .8), rise=(rise, .6))
for e in E["events"]:
    f, g = LIB[e["kind"]]; add(fx, e["t"], f(), g)
# final riser into CTA
add(fx, E["cuts"][-1] - .9, rise(), .4)
fo = int(1.0 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read(f"{D}/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
if sr != SR: vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
mus = mus / max(1e-6, np.abs(mus).max()) * .32
mix = v + mus * (1 - .55 * duck) + fx * .5 * (1 - .2 * duck)
mix /= max(1, np.abs(mix).max() / .97)
rms = np.sqrt(np.mean(mix ** 2)); mix = mix * min(2.0, 10 ** (-14.5 / 20) / max(rms, 1e-6))
mix = np.where(np.abs(mix) > .8, np.sign(mix) * (.8 + .17 * np.tanh((np.abs(mix) - .8) / .17)), mix)
sf.write(f"{D}/mix.wav", mix.astype(np.float32), SR); print("mix ok", round(END, 2))
