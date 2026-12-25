# Leaning-tower music bed: a light Italian-flavoured cue scored to the story (G major / E minor), rendered with a GM soundfont.
# 0 hook: plucked guitar + accordion waltz-ish groove ; 2.56 why: drops to a held question chord ; 4.08 soil: low pizz, wobbly ;
# 6.08 "tipping" slide down ; 7.84 shut: tense low strings, hit on "shut" 9.44 ; 10.32 fix: ticking glockenspiel, rising ;
# 12.8 straighten lift, 13.44 "40" hit ; 14.72 twist: hush + timpani rolls on the quakes ; 18.48 hit ; 19.36 rock: steady pulse ;
# 21.76 end: full groove, 23.2 "keeps" hit, final chord.   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 112; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
gtr, acc, pizz, strg, drm, tim, glk, bass = inst(25, 'guitar'), inst(21, 'accordion'), inst(45, 'pizz'), inst(48, 'strings'), inst(0, 'drums', True), inst(47, 'timpani'), inst(9, 'glock'), inst(32, 'bass')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
WHY, SOIL, TIP, SHUT, SHIT, FIX, STR, B40, TWIST, EQ, ROCK, END, KEEPS, FIN = 2.56, 4.08, 6.08, 7.84, 9.44, 10.32, 12.8, 13.44, 14.72, 18.48, 19.36, 21.76, 23.2, 24.17
QS = [16.78, 17.2, 17.62, 18.04]
CH = [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]   # G Em C D
t = 0.0
while t < FIN + 0.3:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); c = CH[bar % 4]
    if t < WHY or t >= END:
        n(gtr, c[[0, 1, 2, 1, 2, 1, 0, 2][e8]] + 12, t, B * 0.45, 62 if e8 % 2 == 0 else 48)
        if e8 in (0, 4): n(bass, c[0] - 12, t, B * 0.9, 70)
        if e8 in (2, 6): n(acc, c[1] + 12, t, B * 0.5, 46); n(acc, c[2] + 12, t, B * 0.5, 42)
        if e8 in (0, 4): n(drm, 36, t, 0.1, 50)
        if e8 % 2 == 1: n(drm, 42, t, 0.05, 30)
    elif t < SOIL:                                       # why: held question
        if e8 == 0: n(strg, 52, t, 4 * B, 50); n(strg, 59, t, 4 * B, 44); n(acc, 66, t, 2 * B, 40)
    elif t < SHUT:                                       # soil: wobbly low pizz, slides down at "tipping"
        down = max(0, t - TIP) * 2.2
        n(pizz, [43, 50, 47, 50][e8 % 4] - int(down), t, B * 0.3, 54)
    elif t < FIX:                                        # shut: tension
        if e8 in (0, 4): n(strg, 40, t, B * 1.8, 62); n(drm, 36, t, 0.12, 70)
        if e8 % 2 == 1: n(pizz, 52, t, B * 0.2, 40)
    elif t < TWIST:                                      # fix: ticking, rising
        k = (t - FIX) / (TWIST - FIX)
        n(glk, [67, 71, 74, 79][e8 % 4] + (5 if t > STR else 0), t, B * 0.3, 40 + 30 * k)
        n(drm, 75, t, 0.05, 34)
        if e8 == 0: n(bass, 43 + (5 if t > STR else 0), t, 2 * B, 62)
    elif t < ROCK:                                       # twist: hush, low drone
        if e8 == 0: n(strg, 40, t, 4 * B, 46); n(strg, 47, t, 4 * B, 40)
    else:                                                # rock: steady pulse
        n(pizz, c[e8 % 3] + 12, t, B * 0.3, 50); n(drm, 42, t, 0.05, 28)
        if e8 in (0, 4): n(bass, c[0] - 12, t, B, 60)
    t = round(t + B / 2, 6)
for s, v in ((0.0, 70), (SHIT, 96), (B40, 88), (EQ, 100), (KEEPS, 96)):
    n(drm, 49, s, 1.4, v); n(tim, 43, s, 0.9, v)
for q in QS:
    for k in range(5): n(tim, 31, q + k * 0.05, 0.08, 95 - k * 12)
for q in [55, 59, 62, 67, 71]: n(strg, q, KEEPS + 0.3, FIN - KEEPS, 60)
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
