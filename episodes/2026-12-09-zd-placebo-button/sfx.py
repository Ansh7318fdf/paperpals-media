import numpy as np, soundfile as sf
SR = 48000; END = 50.7; N = int(END * SR); t = np.arange(N) / SR; rng = np.random.default_rng(11)
def noise(n, s=1):
    x = rng.standard_normal(n); return np.convolve(x, np.ones(s) / s, "same") if s > 1 else x
def env(n, a, r):
    e = np.exp(-np.arange(n) / SR / r); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N); fx = np.zeros(N)
def add(buf, t0, x, g=1.):
    i = int(max(0, t0) * SR)
    if i >= N: return
    x = x[:N - i]; buf[i:i + len(x)] += g * x
def kick(): n = int(.35 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-tt * 28)) / SR) * env(n, .001, .14)
def clap(): n = int(.2 * SR); x = noise(n, 2) * env(n, .001, .06); return np.convolve(x, [1, -.9], "same") * .5
def hat(): n = int(.04 * SR); return np.diff(noise(n + 1)) * env(n, .001, .012) * .3
def bass(m, d): n = int(d * SR); tt = np.arange(n) / SR; return np.tanh(2 * np.sin(2 * np.pi * hz(m) * tt)) * env(n, .004, d * .7) * .45
def pluck(m, d=.2): n = int(d * SR); tt = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * hz(m) * tt)) * .3 + np.sin(2 * np.pi * hz(m) * 2 * tt) * .3) * env(n, .002, .07)
BPM = 124; b = 60 / BPM
prog = [(43, [67, 71, 74, 79]), (40, [64, 67, 71, 76]), (36, [64, 67, 72, 76]), (38, [62, 66, 69, 74])]
k = 0; x = 0.0
while x < END - .5:
    bar = int(k // 4); beat = k % 4; root, arp = prog[bar % 4]
    stop = (17.05 <= x < 17.85) or (49.0 <= x)
    if not stop:
        if beat in (0, 2): add(mus, x, kick(), .35)
        add(mus, x + b / 2, hat(), .7)
        add(mus, x, bass(root, b * .35), .55)
        add(mus, x + b / 2, bass(root + 7, b * .3), .35)
        for s_ in (0, 2): add(mus, x + s_ * b / 4, pluck(arp[(k * 2 + s_) % 4] + (12 if 41.5 < x < 47 else 0), .12), .22)
    k += 1; x += b
def whoosh(d=.35): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 16) * np.sin(np.pi * tt / d) ** 2
def boom(): n = int(1.2 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(40 + 90 * np.exp(-tt * 9)) / SR) * env(n, .002, .4) + noise(n, 3) * np.exp(-tt * 14) * .6
def clang(f=820): n = int(1.0 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (6 + 4 * i)) for i, r in enumerate((1, 1.37, 2.03, 2.71))) * .35
def click(): n = int(.05 * SR); tt = np.arange(n) / SR; return (noise(n, 2) * .5 + np.sin(2 * np.pi * 1400 * tt)) * np.exp(-tt * 160)
def ding(f=1320): n = int(1.2 * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * f * tt) + .4 * np.sin(2 * np.pi * f * 2 * tt)) * np.exp(-tt * 4) * .5
def tick(): n = int(.03 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 120) * .5
def pop(): n = int(.12 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(500 + 1800 * tt / .12) / SR) * np.exp(-tt * 28)
def scratch(): n = int(.4 * SR); tt = np.arange(n) / SR; return noise(n, 3) * np.sin(2 * np.pi * np.cumsum(300 + 900 * np.sin(np.pi * tt / .4)) / SR) * np.sin(np.pi * tt / .4)
def rattle(d): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 2) * (np.sin(2 * np.pi * 7 * tt) > .3) * .5
def chirp(t0):
    for i in range(6): add(fx, t0 + i * .12, ding(2300 + 200 * (i % 2)), .25)
cuts = [2.2, 4.35, 6.6, 8.75, 11.0, 13.5, 17.1, 17.85, 20.5, 23.05, 26.0, 29.1, 31.0, 37.95, 41.55, 47.2]
for c in cuts: add(fx, c - .18, whoosh(), .3)
taps = [0.114, 0.568, 1.02, 1.48, 1.93, 2.325, 2.825, 7.5, 8.93, 9.64] + [8.75 + (0.25 + n) / 5 for n in range(5, 11)] + [20.0, 42.4, 47.75]
for tp in taps: add(fx, tp, click(), .8)
add(fx, 15.05, boom(), .9); add(fx, 15.05, clang(), .8)
add(fx, 17.05, scratch(), .6)
add(fx, 21.4, ding(), .9); chirp(45.45)
for i in range(32): add(fx, 31.6 + i * 0.05, tick(), .5)
add(fx, 38.1, rattle(3.3), .35)
for tp in (24.0, 29.3, 37.2, 48.8): add(fx, tp, pop(), .45)
add(fx, 48.8, ding(990), .4)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
mus = mus / np.abs(mus).max() * .26; fx = fx / np.abs(fx).max() * .5
mix = v / np.abs(v).max() * .9 + mus * (1 - .45 * duck) + fx * (1 - .2 * duck)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")
