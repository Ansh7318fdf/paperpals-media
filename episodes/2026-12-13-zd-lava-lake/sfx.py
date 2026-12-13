import numpy as np, soundfile as sf
SR = 48000
def setup(END, seed=11):
    g = globals(); g['END'] = END; g['N'] = int(END * SR); g['rng'] = np.random.default_rng(seed)
    g['mus'] = np.zeros(g['N']); g['fx'] = np.zeros(g['N'])
def noise(n, s=1):
    x = rng.standard_normal(n); return np.convolve(x, np.ones(s) / s, "same") if s > 1 else x
def env(n, a, r):
    e = np.exp(-np.arange(n) / SR / r); na = max(1, int(a * SR)); e[:na] *= np.linspace(0, 1, na); return e
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(buf, t0, x, g=1.):
    i = int(max(0, t0) * SR)
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += g * x
def kick(): n = int(.35 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(48 + 120 * np.exp(-tt * 28)) / SR) * env(n, .001, .14)
def clap(): n = int(.2 * SR); x = noise(n, 2) * env(n, .001, .06); return np.convolve(x, [1, -.9], "same") * .5
def hat(): n = int(.04 * SR); return np.diff(noise(n + 1)) * env(n, .001, .012) * .3
def bass(m, d): n = int(d * SR); tt = np.arange(n) / SR; return np.tanh(2 * np.sin(2 * np.pi * hz(m) * tt)) * env(n, .004, d * .7) * .45
def pluck(m, d=.2): n = int(d * SR); tt = np.arange(n) / SR; return (np.sign(np.sin(2 * np.pi * hz(m) * tt)) * .3 + np.sin(2 * np.pi * hz(m) * 2 * tt) * .3) * env(n, .002, .07)
def whoosh(d=.45): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 16) * np.sin(np.pi * tt / d) ** 2
def boom(): n = int(1.6 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(30 + 80 * np.exp(-tt * 7)) / SR) * env(n, .002, .55) + noise(n, 5) * np.exp(-tt * 12) * .4
def ting(f=2900): n = int(1.0 * SR); tt = np.arange(n) / SR; return sum(np.sin(2 * np.pi * f * r * tt) * np.exp(-tt * (5 + 3 * i)) for i, r in enumerate((1, 1.48, 2.15, 2.9))) * .3
def tick(): n = int(.03 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 120) * .5
def pop(): n = int(.12 * SR); tt = np.arange(n) / SR; return .6 * np.sin(2 * np.pi * np.cumsum(500 + 1800 * tt / .12) / SR) * np.exp(-tt * 28)
def wind(d): n = int(d * SR); tt = np.arange(n) / SR; x = noise(n, 30); return x * (0.4 + 0.3 * np.sin(2 * np.pi * .7 * tt)) * np.minimum(1, tt * 3) * np.minimum(1, (d - tt) * 3)
def riser(d=1.3): n = int(d * SR); tt = np.arange(n) / SR; return (noise(n, 4) * .4 + np.sin(2 * np.pi * np.cumsum(180 + 1100 * (tt / d) ** 2) / SR) * .3) * (tt / d) ** 2
def splash(): n = int(1.0 * SR); tt = np.arange(n) / SR; return noise(n, 3) * np.exp(-tt * 5) * .8 + noise(n, 40) * np.exp(-tt * 3) * 1.5
def thud(): n = int(.5 * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(60 + 90 * np.exp(-tt * 20)) / SR) * env(n, .001, .12) + noise(n, 8) * np.exp(-tt * 30) * .5
def rumble(d): n = int(d * SR); tt = np.arange(n) / SR; return noise(n, 300) * 8 * np.minimum(1, tt * 2) * np.minimum(1, (d - tt) * 2)
def sizzle(d): n = int(d * SR); tt = np.arange(n) / SR; x = np.diff(noise(n + 1)) * (0.5 + 0.5 * np.abs(np.sin(tt * 7.3) * np.sin(tt * 3.1))); return x * .25 * np.minimum(1, tt * 2) * np.minimum(1, (d - tt) * 2)
def snort(): n = int(.5 * SR); tt = np.arange(n) / SR; return noise(n, 6) * np.sin(np.pi * tt / .5) ** 2 * .8
def hooves(d, rate=6.5):
    n = int(d * SR); out = np.zeros(n); x = 0.0
    while x < d - .1:
        add(out, x, thud(), .5); x += 1 / rate
    return out
def beat(BPM, prog, quiet, intro_end, octave_at):
    b = 60 / BPM; k = 0; x = 0.0
    while x < END - .5:
        bar = int(k // 4); bt = k % 4; root, arp = prog[bar % 4]
        full = not any(a <= x < c for a, c in quiet); intro = x < intro_end
        if full and not intro: add(mus, x, kick(), .85)
        if intro and bt in (0, 2): add(mus, x, kick(), .5)
        if full and bt in (1, 3) and not intro: add(mus, x, clap(), .5)
        if full: add(mus, x + b / 2, hat(), .9)
        add(mus, x, bass(root, b * .9), .55 if full else .25)
        for s in range(4): add(mus, x + s * b / 4, pluck(arp[(k * 4 + s) % 4] + (12 if x > octave_at else 0)), .25 if full else .12)
        k += 1; x += b
def finish(out="audio/mix.wav"):
    global mus, fx
    fo = int(1.2 * SR); mus[-fo:] *= np.linspace(1, 0, fo)
    vo, sr = sf.read("audio/vo.wav"); vo = vo if vo.ndim == 1 else vo.mean(1)
    vo = np.interp(np.arange(int(len(vo) * SR / sr)) * sr / SR, np.arange(len(vo)), vo)
    v = np.zeros(N); v[:min(N, len(vo))] = vo[:N]
    duck = np.clip(np.convolve(np.abs(v) > .03, np.ones(int(.25 * SR)) / (.25 * SR), "same") * 3, 0, 1)
    m = mus / np.abs(mus).max() * .26; f = fx / np.abs(fx).max() * .5
    mix = v / np.abs(v).max() * .9 + m * (1 - .45 * duck) + f * (1 - .2 * duck)
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    sf.write(out, mix.astype(np.float32), SR); print("mix ok")
# ---- Hidden Planet: lava episode ----
setup(29.2)
beat(112, [(38, [62, 65, 69, 74]), (34, [62, 65, 70, 74]), (36, [60, 64, 67, 72]), (33, [61, 64, 69, 73])], [(7.7, 8.9), (16.9, 17.8)], 4.1, 20.2)
CUTS = [4.16, 7.84, 10.88, 14.0, 16.96, 20.24, 23.68]
for c in CUTS: add(fx, c - .22, whoosh(), .55)
add(fx, 0.0, rumble(4.2), .5); add(fx, 0.0, sizzle(4.2), .4)                 # crater bed
add(fx, 1.3, whoosh(.8), .5)                                                  # slip
for i in range(5): add(fx, 1.35 + i * .07, tick(), .3)                        # pebbles
add(fx, 2.3, wind(1.9), .6)                                                   # falling
add(fx, 4.16 + .85, splash(), .9)                                             # into the water
add(fx, 7.84, boom(), .8)                                                     # the "But"
for t_ in (9.0, 9.32, 9.62): add(fx, t_, thud(), .7); add(fx, t_, ting(2400), .35)   # cubes land
add(fx, 10.88, rumble(13.0), .45); add(fx, 10.88, sizzle(13.0), .5)           # lava bed for shots 4-6
for i in range(26): add(fx, 11.2 + i * .05, tick(), .5)                       # million counter
add(fx, 13.4, riser(1.4), .45)
add(fx, 14.9, boom(), 1.0); add(fx, 14.9, splash(), .5)                       # lands on lava
for i in range(20): add(fx, 18.4 + i * .05, tick(), .5)                       # 1,100 counter
add(fx, 20.44, whoosh(.6), .4)                                                # oven door
for i in range(18): add(fx, 20.7 + i * .05, tick(), .4)
for i in range(26): add(fx, 21.3 + i * .05, tick(), .5)
add(fx, 22.9, boom(), .5)
add(fx, 23.68, rumble(5.5), .7); add(fx, 23.68, sizzle(5.5), .5); add(fx, 24.3, riser(1.6), .3)   # fountain
for t_ in (0.3, 2.56, 5.84, 8.2, 8.96, 11.4, 15.6, 16.3, 17.0, 22.9, 25.0, 26.6): add(fx, t_, pop(), .45)
finish()
