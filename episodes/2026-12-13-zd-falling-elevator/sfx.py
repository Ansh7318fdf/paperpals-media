import numpy as np, soundfile as sf
SR = 48000; END = 32.6; N = int(END * SR); t = np.arange(N) / SR; rng = np.random.default_rng(11)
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
def whoosh(d=.45): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 16) * np.sin(np.pi * tt / d) ** 2
def boom(): n = int(1.6 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(30 + 80 * np.exp(-tt * 7)) / SR) * env(n, .002, .55) + noise(n, 5) * np.exp(-tt * 12) * .4
def ting(f=2900): n = int(1.0 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (5 + 3 * i)) for i, r in enumerate((1, 1.48, 2.15, 2.9))) * .3
def tick(): n = int(.03 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 120) * .5
def pop(): n = int(.12 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(500 + 1800 * tt / .12) / SR) * np.exp(-tt * 28)
def wind(d): n = int(d * SR); tt = np.arange(n) / SR; x = noise(n, 30); return x * (0.4 + 0.3 * np.sin(2 * np.pi * .7 * tt)) * np.minimum(1, tt * 3) * np.minimum(1, (d - tt) * 3)
def riser(d=1.3): n = int(d * SR); tt = np.arange(n) / SR; return (noise(n, 4) * .4 + np.sin(2 * np.pi * np.cumsum(180 + 1100 * (tt / d) ** 2) / SR) * .3) * (tt / d) ** 2
def crack(): n = int(.25 * SR); tt = np.arange(n) / SR; return noise(n) * np.exp(-tt * 40) * 1.2 + np.sin(2 * np.pi * np.cumsum(120 + 300 * np.exp(-tt * 30)) / SR) * np.exp(-tt * 18)
def drone(d): n = int(d * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 55 * tt) * .5 + np.sin(2 * np.pi * 82.5 * tt + np.sin(tt * .7)) * .3 + noise(n, 60) * .3) * np.minimum(1, tt * 2) * np.minimum(1, (d - tt) * 2)
def crackle(d):
    n = int(d * SR); x = np.zeros(n); r = np.random.default_rng(3)
    for i in r.integers(0, n - 400, int(d * 25)): x[i:i + 400] += np.convolve(r.standard_normal(400), [1, -1], "same") * np.exp(-np.arange(400) / 60) * r.uniform(.2, 1)
    return x + noise(n, 40) * .15
def screech(d=.9): n = int(d * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * np.cumsum(2400 + 500 * np.sin(tt * 30)) / SR) * .4 + np.convolve(noise(n), [1, -1], "same") * .3) * np.exp(-tt * 2.5) * np.minimum(1, tt * 40)

BPM = 112; b = 60 / BPM
prog = [(38, [62, 65, 69, 74]), (34, [62, 65, 70, 74]), (36, [60, 64, 67, 72]), (33, [61, 64, 69, 73])]
k = 0; x = 0.0
while x < END - .5:
    bar = int(k // 4); beat = k % 4; root, arp = prog[bar % 4]
    full = not any(a <= x < c for a, c in [(6.55, 7.5), (28.3, 28.8)])
    intro = x < 3.9
    if full and not intro: add(mus, x, kick(), .85)
    if intro and beat in (0, 2): add(mus, x, kick(), .5)
    if full and beat in (1, 3) and not intro: add(mus, x, clap(), .5)
    if full: add(mus, x + b / 2, hat(), .9)
    add(mus, x, bass(root, b * .9), .55 if full else .25)
    for s in range(4): add(mus, x + s * b / 4, pluck(arp[(k * 4 + s) % 4] + (12 if x > 19.5 else 0)), .25 if full else .12)
    k += 1; x += b

for c in [3.95, 6.7, 10.05, 13.0, 16.45, 19.5, 23.55, 25.1, 28.35]: add(fx, c - .22, whoosh(), .55)
add(fx, 0.85, crack(), .9); add(fx, 0.85, ting(2300), .6)              # cable snaps
add(fx, 0.95, wind(3.0), .5); add(fx, 3.95, wind(2.75), .55); add(fx, 10.05, wind(5.3), .6); add(fx, 16.45, wind(3.0), .4)
add(fx, 6.7, boom(), .8)                                               # the "But"
add(fx, 7.9, whoosh(.5), .4)                                           # jump
for i in range(16): add(fx, 8.16 + i * 0.05, tick(), .5)               # 7 mph
for i in range(14): add(fx, 10.1 + i * 0.135, tick(), .45)             # floors counting
for i in range(12): add(fx, 12.08 + i * 0.05, tick(), .5)              # 72 mph
add(fx, 13.9, riser(1.3), .4)
add(fx, 15.2, boom(), 1.0); add(fx, 15.2, crack(), .7)                 # impact at the bottom
add(fx, 18.87, ting(1600), .9); add(fx, 18.87, crack(), .4)            # head bonk
add(fx, 25.6, crack(), .9); add(fx, 25.6, ting(2300), .5)              # all cables snap
add(fx, 26.45, screech(1.0), .7); add(fx, 26.45, boom(), .7)           # safety brakes
for tt_ in (0.96, 4.8, 5.2, 5.8, 8.16, 10.1, 12.08, 13.1, 15.2, 18.9, 19.55, 21.84, 24.2, 25.6, 26.45, 28.4, 30.3): add(fx, tt_, pop(), .45)
fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
mus = mus / np.abs(mus).max() * .26; fx = fx / np.abs(fx).max() * .5
mix = v / np.abs(v).max() * .9 + mus * (1 - .45 * duck) + fx * (1 - .2 * duck)
mix = np.tanh(mix * 1.1) / np.tanh(1.1)
sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")

