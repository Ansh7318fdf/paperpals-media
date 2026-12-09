# Hidden Planet zd-004 sound: 112 BPM beat (drops on the "But" twists), rain bed, thunder cracks, zaps, bang, ticks, pops, ducking
import numpy as np, soundfile as sf
SR = 48000; END = 30.03; N = int(END * SR); t = np.arange(N) / SR; rng = np.random.default_rng(11)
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
    full = not (7.7 <= x < 8.7) and not (21.6 <= x < 22.6)
    intro = x < 4.25
    if full and not intro: add(mus, x, kick(), .85)
    if intro and beat in (0, 2): add(mus, x, kick(), .5)
    if full and beat in (1, 3) and not intro: add(mus, x, clap(), .5)
    if full: add(mus, x + b / 2, hat(), .9)
    add(mus, x, bass(root, b * .9), .55 if full else .25)
    for s in range(4): add(mus, x + s * b / 4, pluck(arp[(k * 4 + s) % 4] + (12 if x > 15.0 else 0)), .25 if full else .12)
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
def wind(d, rise=1.0): n = int(d * SR); tt = np.arange(n) / SR; x = noise(n, 30); return x * (0.4 + 0.6 * (tt / d) ** rise) * np.minimum(1, tt * 3) * np.minimum(1, (d - tt) * 3)
def rumble(d): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 80) * 8 * np.minimum(1, tt * 2) * np.minimum(1, (d - tt) * 3) + np.sin(2 * np.pi * 55 * tt) * .2 * np.sin(2 * np.pi * 9 * tt) ** 2
for c in [4.25, 7.92, 10.95, 15.05, 17.95, 21.7, 26.35]: add(fx, c - .22, whoosh(), .5)
add(fx, 2.15, whoosh(1.2), .6)                          # jump
add(fx, 2.6, wind(1.65), .4)
add(fx, 7.92, boom(), .8)                               # "But" turn
add(fx, 7.92, wind(7.13, 2.0), .7)                      # falling, faster and faster
add(fx, 13.6, riser(1.45), .4)
add(fx, 15.45, boom(), .7)                              # passing the center
add(fx, 19.85, whoosh(.6), .5); add(fx, 19.95, boom(), .35)   # reaching the rim
add(fx, 21.76, boom(), .6)                              # "The catch?"
add(fx, 26.35, rumble(3.68), .5)                        # the drill
for i in range(20): add(fx, 11.6 + i * 0.05, tick(), .5)
for i in range(20): add(fx, 12.5 + i * 0.05, tick(), .5)
for i in range(24): add(fx, 18.1 + i * 0.05, tick(), .5)
for i in range(18): add(fx, 24.85 + i * 0.05, tick(), .5)
for i in range(24): add(fx, 27.7 + i * 0.05, tick(), .5)
for tt_ in (3.1, 5.45, 6.85, 8.1, 13.6, 15.4, 16.9, 20.4, 22.5, 25.4, 28.7): add(fx, tt_, pop(), .45)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
mus = mus / np.abs(mus).max() * .26; fx = fx / np.abs(fx).max() * .5
mix = v / np.abs(v).max() * .9 + mus * (1 - .45 * duck) + fx * (1 - .2 * duck)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")
