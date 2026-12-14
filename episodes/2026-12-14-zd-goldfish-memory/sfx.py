# Hidden Planet zd-011: goldfish memory. Music (104 BPM, drops on the "But"), bubbles, bonk, lever clicks, clock ticks.
END = 29.3; SEED = 33; BPM = 104; INTRO = 3.76; LIFT = 22.0
DROPS = [(6.15, 7.9), (27.2, 27.5)]
PROG = [(41, [65, 69, 72, 77]), (38, [65, 69, 74, 77]), (34, [65, 70, 74, 77]), (36, [64, 67, 72, 76])]
import numpy as np, soundfile as sf
SR = 48000; N = int(END * SR); rng = np.random.default_rng(SEED)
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
b = 60 / BPM; k = 0; x = 0.0
while x < END - .5:
    bar = int(k // 4); beat = k % 4; root, arp = PROG[bar % len(PROG)]
    full = not any(a <= x < c for a, c in DROPS); intro = x < INTRO
    if full and not intro: add(mus, x, kick(), .85)
    if intro and beat in (0, 2): add(mus, x, kick(), .5)
    if full and beat in (1, 3) and not intro: add(mus, x, clap(), .5)
    if full: add(mus, x + b / 2, hat(), .9)
    add(mus, x, bass(root, b * .9), .55 if full else .25)
    for s in range(4): add(mus, x + s * b / 4, pluck(arp[(k * 4 + s) % 4] + (12 if x > LIFT else 0)), .25 if full else .12)
    k += 1; x += b
def whoosh(d=.45): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 16) * np.sin(np.pi * tt / d) ** 2
def boom(): n = int(1.6 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(30 + 80 * np.exp(-tt * 7)) / SR) * env(n, .002, .55) + noise(n, 5) * np.exp(-tt * 12) * .4
def thud(): n = int(.4 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(60 + 140 * np.exp(-tt * 30)) / SR) * env(n, .001, .09) + noise(n, 8) * np.exp(-tt * 40) * .3
def squish(): n = int(.35 * SR); tt = np.arange(n) / SR; return noise(n, 6) * np.exp(-tt * 12) * (1 + np.sin(2 * np.pi * 30 * tt)) * .4 + thud() [:n] * .6
def ting(f=2900): n = int(1.0 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (5 + 3 * i)) for i, r in enumerate((1, 1.48, 2.15, 2.9))) * .3
def tick(f=2200): n = int(.03 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * f * tt) * np.exp(-tt * 120) * .5
def click(): n = int(.06 * SR); tt = np.arange(n) / SR; return (np.sin(2 * np.pi * 1400 * tt) + noise(n) * .5) * np.exp(-tt * 90) * .6
def pop(): n = int(.12 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(500 + 1800 * tt / .12) / SR) * np.exp(-tt * 28)
def boing(f=300): n = int(.25 * SR); tt = np.arange(n) / SR; return .5 * np.sin(2 * np.pi * np.cumsum(f + f * 2.5 * tt / .25 + 40 * np.sin(2 * np.pi * 18 * tt)) / SR) * np.exp(-tt * 10)
def bloop(f=500): n = int(.18 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(f * (1 + 3 * tt / .18)) / SR) * np.sin(np.pi * tt / .18)
def ding(): return ting(1760) * .9 + ting(2637) * .4
def riser(d=1.3): n = int(d * SR); tt = np.arange(n) / SR; return (noise(n, 4) * .4 + np.sin(2 * np.pi * np.cumsum(180 + 1100 * (tt / d) ** 2) / SR) * .3) * (tt / d) ** 2
def bed(d, s=30): n = int(d * SR); tt = np.arange(n) / SR; x = noise(n, s); return x * (0.4 + 0.3 * np.sin(2 * np.pi * .5 * tt)) * np.minimum(1, tt * 3) * np.minimum(1, (d - tt) * 3)
def finish():
    global mus, fx
    fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
    vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
    vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
    v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
    duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
    mus = mus / np.abs(mus).max() * .26; fx = fx / np.abs(fx).max() * .5
    mix = v / np.abs(v).max() * .9 + mus * (1 - .45 * duck) + fx * (1 - .2 * duck)
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    sf.write("audio/mix.wav", mix.astype(np.float32), SR); print("mix ok")
CUTS = [3.76, 6.32, 9.12, 13.6, 16.48, 19.04, 22.0, 24.56]
for c in CUTS: add(fx, c - .22, whoosh(), .55)
add(fx, 0.0, bed(3.7, 60), .25)
R = np.random.default_rng(5)
for t0 in np.sort(R.uniform(0, 29, 46)): add(fx, t0, bloop(R.uniform(500, 1100)), .18)   # bubbles
add(fx, 4.4, thud(), 1.0); add(fx, 4.4, ting(2300), .35)        # BONK on the glass
for i in range(4): add(fx, 2.4 + i * .45, tick(), .6)           # 3..2..1
add(fx, 6.32, boom(), .8)                                       # the "But" turn
for i in range(22): add(fx, 8.0 + i * .05, tick(), .4)          # test counter
add(fx, 12.08, click(), 1.0); add(fx, 12.1, ding(), .6)         # lever press
for i in range(10): add(fx, 12.3 + i * .06, bloop(900 + 40 * i), .25)   # pellets
for i in range(16): add(fx, 13.65 + i * .18, tick(1500 + 300 * (i % 2)), .5)   # clock spinning
add(fx, 16.48, bed(1.4, 60), .2)
add(fx, 17.6, riser(.35), .4)
add(fx, 17.93, click(), 1.0); add(fx, 17.95, ding(), .8)        # right on time
for i in range(10): add(fx, 18.1 + i * .06, bloop(900 + 40 * i), .25)
add(fx, 20.94, ding(), .9); add(fx, 20.94, boom(), .35)         # picks red
for t0 in (22.2, 22.72, 23.24): add(fx, t0, whoosh(.25), .7)    # calendar pages
add(fx, 23.76, ding(), .5)
for i in range(14): add(fx, 27.46 + i * .035, tick(900 + 200 * (i % 3)), .5)   # food shaker
for tt_ in (2.4, 2.9, 4.5, 5.36, 7.2, 8.0, 9.5, 12.1, 14.4, 15.76, 16.6, 17.95, 20.9, 22.2, 25.6, 27.5): add(fx, tt_, pop(), .45)
finish()
