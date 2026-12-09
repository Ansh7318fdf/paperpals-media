# Hidden Planet zd-003 sound: 112 BPM beat (drops on the "But" twists), rain bed, thunder cracks, zaps, bang, ticks, pops, ducking
import numpy as np, soundfile as sf
SR = 48000; END = 31.06; N = int(END * SR); t = np.arange(N) / SR; rng = np.random.default_rng(11)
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
BPM = 112; b = 60 / BPM
prog = [(36, [60, 63, 67, 72]), (32, [60, 63, 68, 72]), (34, [62, 65, 70, 74]), (31, [62, 67, 71, 74])]
k = 0; x = 0.0
while x < END - .5:
    bar = int(k // 4); beat = k % 4; root, arp = prog[bar % 4]
    full = not (7.0 <= x < 8.0) and not (27.35 <= x < 28.1)
    intro = x < 4.0
    if full and not intro: add(mus, x, kick(), .85)
    if intro and beat in (0, 2): add(mus, x, kick(), .5)
    if full and beat in (1, 3) and not intro: add(mus, x, clap(), .5)
    if full: add(mus, x + b / 2, hat(), .9)
    add(mus, x, bass(root, b * .9), .55 if full else .25)
    for s in range(4): add(mus, x + s * b / 4, pluck(arp[(k * 4 + s) % 4] + (12 if x > 20.0 else 0)), .25 if full else .12)
    k += 1; x += b
def whoosh(d=.45): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 16) * np.sin(np.pi * tt / d) ** 2
def boom(): n = int(1.6 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(30 + 80 * np.exp(-tt * 7)) / SR) * env(n, .002, .55) + noise(n, 5) * np.exp(-tt * 12) * .4
def tick(): n = int(.03 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 120) * .5
def pop(): n = int(.12 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(500 + 1800 * tt / .12) / SR) * np.exp(-tt * 28)
def riser(d=1.3): n = int(d * SR); tt = np.arange(n) / SR; return (noise(n, 4) * .4 + np.sin(2 * np.pi * np.cumsum(180 + 1100 * (tt / d) ** 2) / SR) * .3) * (tt / d) ** 2
def thunder(d=3.0, crack=1.0):
    n = int(d * SR); tt = np.arange(n) / SR
    c = noise(n) * np.exp(-tt * 18) * crack                              # crack
    r = noise(n, 60) * 6 * (np.exp(-tt * 1.3) * (0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * tt) ** 2))   # rumble
    return c + r
def zap(d=.6): n = int(d * SR); tt = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * (120 + 60 * np.sin(tt * 90)) * tt)) * noise(n, 2) * .5 * np.exp(-tt * 5)
def bang(): n = int(.8 * SR); tt = np.arange(n) / SR; return noise(n, 2) * np.exp(-tt * 14) + np.sin(2 * np.pi * np.cumsum(60 + 140 * np.exp(-tt * 20)) / SR) * np.exp(-tt * 6)
def rain(d): n = int(d * SR); tt = np.arange(n) / SR; x = np.diff(noise(n + 1)) * .5 + noise(n, 3) * .4; return x * np.minimum(1, tt * 4) * np.minimum(1, (d - tt) * 4)
for c in [4.0, 7.2, 10.3, 12.0, 17.33, 20.05, 24.5, 27.5]: add(fx, c - .22, whoosh(), .5)
add(fx, 0.0, rain(12.0), .12); add(fx, 17.33, rain(31.06 - 17.33), .12)
add(fx, 0.95, thunder(3.2, 1.2), .9); add(fx, 0.95, boom(), .5)
add(fx, 5.0, thunder(2.2, .3), .35)
add(fx, 7.2, boom(), .8)                               # "But" turn
add(fx, 8.3, riser(1.9), .35)
add(fx, 10.7, zap(.7), .6); add(fx, 10.7, thunder(1.4, .8), .5)
add(fx, 12.0, zap(5.2), .18)                           # sizzling bolt in the energy shot
add(fx, 20.25, thunder(2.6, 1.2), .8); add(fx, 20.4, zap(2.5), .3)
add(fx, 22.95, boom(), .45)                            # ripple into the ground
add(fx, 25.35, bang(), .9); add(fx, 26.15, zap(.5), .6)
add(fx, 28.9, thunder(2.0, .3), .35)
for i in range(24): add(fx, 12.3 + i * 0.05, tick(), .5)
for i in range(24): add(fx, 14.3 + i * 0.05, tick(), .5)
for tt_ in (1.2, 6.2, 8.6, 11.1, 15.3, 19.3, 21.2, 23.7, 26.2, 28.3, 29.9): add(fx, tt_, pop(), .45)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
mus = mus / np.abs(mus).max() * .26; fx = fx / np.abs(fx).max() * .5
mix = v / np.abs(v).max() * .9 + mus * (1 - .45 * duck) + fx * (1 - .2 * duck)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")
