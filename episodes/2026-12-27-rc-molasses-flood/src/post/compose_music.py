# Molasses flood music bed (GM soundfont TimGM6mb), scored to the story, about 15 dB under the voice (mixall.py).
# 0 hook: low ominous pad + pulsing timpani ; 2.56 burst: creaking low strings rising, timpani roll, crash on the burst (6.16) ;
# 6.64 wave: driving low strings + drums ; 11.04 leak: light pizzicato (years earlier) ; 14.32 study: curious marimba + glock ;
# 17.92 cold: tremolo strings + celesta (winter) ; 22.08 summer: warm major chord, harp.   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 112; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
pad, strg, trem, pizz, drm, tim, glk, bass, mar, cel, harp = inst(89, 'pad'), inst(48, 'strings'), inst(44, 'tremolo'), inst(45, 'pizz'), inst(0, 'drums', True), inst(47, 'timpani'), inst(9, 'glock'), inst(33, 'bass'), inst(12, 'marimba'), inst(8, 'celesta'), inst(46, 'harp')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
BURST, HIT, WAVE, LEAK, STUDY, COLD, SUMMER, FIN = 2.56, 6.16, 6.64, 11.04, 14.32, 17.92, 22.08, 24.54
DM = [[38, 45, 50, 53], [34, 41, 46, 50], [36, 43, 48, 52], [33, 40, 45, 49]]   # Dm Bb C A (low)
t = 0.0
while t < FIN + 0.2:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); c = DM[bar % 4]
    if t < BURST:
        if e8 == 0: [n(pad, p + 12, t, 4 * B, 40) for p in c]
        if e8 in (0, 4): n(tim, 38, t, 0.5, 62)
    elif t < WAVE:
        u = (t - BURST) / (HIT - BURST)
        if e8 % 2 == 0: n(trem, c[0] + 12, t, B, 40 + 40 * u); n(trem, c[1] + 12, t, B, 34 + 36 * u)
        if t > HIT - 1.2: n(tim, 38, t, B * 0.5, 50 + 50 * u)
    elif t < LEAK:
        if e8 % 2 == 0: n(strg, c[0] + 12, t, B * 0.9, 74); n(strg, c[2] + 12, t, B * 0.9, 64)
        n(bass, c[0], t, B * 0.45, 80)
        if e8 in (0, 4): n(drm, 36, t, 0.12, 78)
        if e8 in (2, 6): n(drm, 38, t, 0.1, 62)
        n(drm, 42, t, 0.05, 36)
    elif t < STUDY:
        n(pizz, [62, 65, 69, 65][e8 % 4], t, B * 0.4, 62 if e8 % 2 == 0 else 48)
        if e8 == 0: n(bass, 38, t, 4 * B, 50)
    elif t < COLD:
        cm = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 55, 59]][bar % 4]
        n(mar, [cm[0] + 12, cm[1] + 12, cm[2] + 12, cm[1] + 12][e8 % 4], t, B * 0.4, 62 if e8 % 2 == 0 else 48)
        if e8 in (0, 5): n(glk, cm[2] + 24, t, 0.2, 46)
        if e8 == 0: n(bass, cm[0] - 24, t, 4 * B, 52)
    elif t < SUMMER:
        if e8 % 2 == 0: n(trem, 50, t, B, 52); n(trem, 57, t, B, 46)
        n(cel, [74, 77, 81, 77, 76, 74, 72, 69][e8], t, B * 0.5, 50)
    else:
        if t < SUMMER + 0.01 or e8 == 0: [n(strg, p, t, FIN - t + 0.5, 60) for p in [53, 57, 60, 65]]
        n(harp, [65, 69, 72, 77][e8 % 4], t, B * 0.5, 58)
    t = round(t + B / 2, 6)
n(drm, 49, HIT, 1.0, 100); n(tim, 38, HIT, 1.2, 110); n(drm, 57, WAVE, 0.8, 70); n(drm, 49, SUMMER, 0.6, 50)
m.write(out); print('wrote', out)
