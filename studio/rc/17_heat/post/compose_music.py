# Heat-through-your-head music bed: a playful winter cue scored to the story, rendered with FluidR3 GM (MIT).
# 0 hook: sleigh bells + glock + pizzicato in C ; 3.03 army: snare march + brass-ish low strings, hit on "45%" 5.13 ;
# 6.16 test (sepia): mysterious celesta + low pad, minor ; 9.76 "only their heads" rising tension ; 11.76 "of course" comic stop + hit ;
# 13.6 reality: bright groove back in C ; 18.72 "no pants?" comic tuba-ish bass + boing slot ; 20.48 final hit, 21.6 last chord.
#   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 116; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
glk, pizz, cel, bass, strg, tuba, drm, tim, pad = inst(9, 'glock'), inst(45, 'pizz'), inst(8, 'celesta'), inst(32, 'bass'), inst(48, 'strings'), inst(58, 'tuba'), inst(0, 'drums', True), inst(47, 'timpani'), inst(89, 'pad')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
ARMY, P45, TEST, ONLY, OFC, REAL, PANTS, END, HAT, FIN = 3.03, 5.13, 6.16, 9.76, 11.76, 13.6, 18.72, 20.48, 21.6, 21.95
C, F, G, Am, Dm, E = [48, 52, 55], [41, 45, 48], [43, 47, 50], [45, 48, 52], [38, 41, 45], [40, 44, 47]
t = 0.0
while t < 22.6:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B))
    if t < ARMY or (REAL <= t < PANTS):
        ch = [C, F, G, C][bar % 4]
        n(drm, 83, t, 0.08, 52 if e8 % 2 == 0 else 38)                    # sleigh bells
        n(pizz, ch[[0, 1, 2, 1][e8 % 4]] + 12, t, B * 0.4, 62)
        if e8 in (0, 3, 6): n(glk, ch[e8 % 3] + 36, t, B * 0.6, 54)
        if e8 in (0, 4): n(bass, ch[0] - 12, t, B * 0.8, 72)
        if t >= REAL and e8 in (2, 6): n(drm, 38, t, 0.08, 46)
    elif t < TEST:                                                     # army march
        n(drm, 38, t, 0.06, 70 if e8 % 2 == 0 else 50)
        if e8 in (0, 4): n(drm, 36, t, 0.1, 80); n(strg, 43 if e8 == 0 else 48, t, B * 0.9, 70)
    elif t < OFC:                                                      # mysterious test, tension from ONLY
        ch = [Am, Dm, Am, E][bar % 4]
        n(cel, ch[[0, 2, 1, 2][e8 % 4]] + 24, t, B * 0.45, 48 + (14 if t >= ONLY else 0))
        if e8 == 0: n(pad, ch[0] + 12, t, 4 * B, 40)
        if t >= ONLY: n(strg, 52 + (e8 % 2), t, B * 0.45, 56 + 30 * (t - ONLY) / (OFC - ONLY))
    elif t < REAL:                                                     # "of course" - comic stop, then pizz shuffle
        if t > OFC + 0.6: n(pizz, [48, 55, 52, 55][e8 % 4] + 12, t, B * 0.3, 54)
    elif t < END:                                                      # no pants: comic tuba
        n(tuba, [36, 43, 36, 43][e8 % 4], t, B * 0.45, 70 if e8 % 2 == 0 else 54)
        n(drm, 83, t, 0.08, 40)
    elif t < FIN + 0.1:
        n(drm, 83, t, 0.08, 46); n(glk, [72, 76, 79, 84][e8 % 4], t, B * 0.4, 56)
    t = round(t + B / 2, 6)
for s, v in ((0.0, 80), (P45, 100), (OFC, 100), (REAL, 84), (END, 96)):
    n(drm, 49, s, 1.4, v); n(tim, 36, s, 0.9, v)
for q in [48, 52, 55, 60]: n(strg, q + 12, HAT, 1.2, 60)
n(glk, 84, HAT, 1.0, 66)
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
