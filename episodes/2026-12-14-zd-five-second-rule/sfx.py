# Hidden Planet zd-010: five-second rule. Music (118 BPM, drops on the "But"), whooshes, splats, germ boings, ticks.
END = 33.7; SEED = 21; BPM = 118; INTRO = 2.0; LIFT = 25.84
DROPS = [(7.3, 9.2), (31.4, 31.75)]
PROG = [(40, [64, 67, 71, 76]), (36, [64, 67, 72, 76]), (38, [62, 66, 69, 74]), (35, [63, 66, 71, 75])]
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
CUTS = [2.0, 5.28, 7.44, 11.28, 14.24, 17.2, 20.56, 23.6, 25.84, 29.2]
for c in CUTS: add(fx, c - .22, whoosh(), .55)
add(fx, 0.5, whoosh(.7), .4)                                  # slice slips
add(fx, 2.2, squish(), 1.0); add(fx, 2.2, boom(), .5)          # SPLAT on the floor
for i in range(6): add(fx, 2.6 + i * .5, tick(), .6)            # 1..5 seconds
for i in range(5): add(fx, 5.4 + i * .4, tick(1800), .6)        # countdown
add(fx, 7.44, boom(), .8)                                       # the "But" turn
add(fx, 10.61, thud(), .9)                                      # lab drop
for t0 in (12.36, 13.32, 13.96): add(fx, t0, thud(), .8)        # three foods land
for i in range(11): add(fx, 14.73 + i * .225, thud(), .35)      # rapid tests
for i in range(20): add(fx, 15.92 + i * .05, tick(), .45)       # 2,560 counter
for i in range(11): add(fx, 17.92 + (i % 11) * .07 + .14, boing(260 + 30 * (i % 5)), .5)   # germs jump on
add(fx, 18.1, boom(), .45)
for i in range(18): add(fx, 17.95 + i * .05, tick(2600), .3)    # 0.9 s timer
add(fx, 20.56, bed(3.0, 40), .25)
for i in range(18): add(fx, 20.86 + i * .13, boing(380 + 20 * (i % 4)), .3)
add(fx, 23.75, bloop(420), .8); add(fx, 24.4, bloop(560), .6); add(fx, 25.0, bloop(700), .5)
add(fx, 30.3, riser(1.35), .45)
add(fx, 31.68, boom(), 1.0); add(fx, 31.68, ting(1900), .6)     # snap to ZERO
for tt_ in (2.6, 3.9, 5.4, 6.2, 8.4, 9.4, 11.9, 12.85, 13.45, 14.6, 14.85, 15.05, 15.25, 15.92, 17.95, 19.8, 20.7, 21.9, 24.6, 26.96, 28.56, 29.7): add(fx, tt_, pop(), .45)
finish()
