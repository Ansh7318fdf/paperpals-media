"""Underwater bed + SFX for the shark short; mixes with audio/vo.wav -> audio/mix.wav"""
import numpy as np, soundfile as sf
SR = 48000; END = 32.66; N = int(END * SR); t = np.arange(N) / SR; rng = np.random.default_rng(4)
def noise(n, s=1):
    x = rng.standard_normal(n); return np.convolve(x, np.ones(s) / s, "same") if s > 1 else x
def env(n, a, r):
    e = np.exp(-np.arange(n) / SR / r); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
bed = np.zeros(N); fx = np.zeros(N)
def add(buf, t0, x, g=1.):
    i = int(max(0, t0) * SR); x = x[:N - i]; buf[i:i + len(x)] += g * x
# ambient: filtered rumble + slow pad (A minor) + bubbles
amb = np.convolve(noise(N), np.ones(500) / 500, "same"); amb /= np.abs(amb).max()
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
pad = sum(np.sin(2 * np.pi * hz(m) * t + k) for k, m in enumerate((45, 52, 57, 60, 64))) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 8) ** 2)
pad = np.convolve(pad, np.ones(30) / 30, "same")
bed += amb * .35 + pad / np.abs(pad).max() * .5
# tension pulse from the bite section on
for b in np.arange(17.3, 29.0, 60 / 90):
    n = int(.3 * SR); tt = np.arange(n) / SR; add(bed, b, np.sin(2 * np.pi * (50 + 30 * np.exp(-tt * 20)) * tt) * env(n, .002, .15), .6)
def bubble():
    n = int(.07 * SR); tt = np.arange(n) / SR; f0 = rng.uniform(400, 1200); return np.sin(2 * np.pi * (f0 + 3000 * tt) * tt) * np.exp(-tt * 50)
for b in rng.uniform(0, END, 70): add(fx, b, bubble(), .12)
def whoosh(d=.5):
    n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 20) * np.sin(np.pi * tt / d) ** 2
def boom():
    n = int(1.6 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(32 + 70 * np.exp(-tt * 8)) / SR) * env(n, .003, .6) + noise(n, 6) * np.exp(-tt * 12) * .5
def crunch():
    n = int(.5 * SR); tt = np.arange(n) / SR; x = noise(n, 2) * env(n, .001, .08); return np.convolve(x, [1, -.95], "same") * .9 + np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 30) * .3
def clink(f=3100):
    n = int(.6 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (8 + 4 * k)) for k in (1, 1.51, 2.3)) * .25
def riser(d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR; return (noise(n, 4) * .5 + np.sin(2 * np.pi * np.cumsum(150 + 900 * (tt / d) ** 2) / SR) * .3) * (tt / d) ** 2
cuts = [4.75, 7.88, 13.55, 17.3, 21.78, 25.82, 29.05]
for c in cuts: add(fx, c - .25, whoosh(), .5)
add(fx, 3.0, riser(1.4), .35)          # build into the hook question
add(fx, 7.88, boom(), .6)              # "But" turn
add(fx, 15.0, clink(), .5); add(fx, 15.6, clink(3600), .35)   # glint on the rings
add(fx, 17.3 + 2.0, crunch(), .9); add(fx, 17.3 + 2.0, clink(2800), .7); add(fx, 17.3 + 2.05, boom(), .5)  # teeth hit mesh
add(fx, 21.78, boom(), 1.0); add(fx, 21.78, crunch(), .6)     # 1.8 tonnes clamp
add(fx, 25.82, boom(), .5)
fo = int(1.2 * SR); bed[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
bed = bed / np.abs(bed).max() * .2; fx = fx / np.abs(fx).max() * .55
mix = v / max(1e-6, np.abs(v).max()) * .9 + bed * (1 - .5 * duck) + fx * (1 - .25 * duck)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")
