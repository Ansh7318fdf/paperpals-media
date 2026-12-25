# Taipei 101 music bed: curious, light "engineering wonder" cue scored to the story (D minor -> F major), GM soundfont.
# 0 hook: mysterious plucked motif + soft pad ; 2.96 save: lift to major, glock sparkle ; 4.72 city: light groove ;
# 7.68 "typhoon": low tremolo strings + timpani roll ; 8.96 ball: ticking glock, low hit as the ball lands (~10.8) ;
# 13.36 swing: pendulum motif (low notes rocking left/right) ; 17.44 less: rising strings ; 19.84 record: tense, timpani hit on
# "meter" 22.72 ; 23.28 end: bright final chord.   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 108; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
harp, pad, strg, trem, drm, tim, glk, bass, mar = inst(46, 'harp'), inst(89, 'pad'), inst(48, 'strings'), inst(44, 'tremolo'), inst(0, 'drums', True), inst(47, 'timpani'), inst(9, 'glock'), inst(33, 'bass'), inst(12, 'marimba')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
SAVE, CITY, TYPH, BALL, LAND, SWING, LESS, REC, METER, END, FIN = 2.96, 4.72, 7.68, 8.96, 10.8, 13.36, 17.44, 19.84, 22.72, 23.28, 24.64
CH_MIN = [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]]   # Dm Bb C A
CH_MAJ = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]   # F Dm Bb C
t = 0.0
while t < FIN + 0.2:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B))
    if t < SAVE:
        c = CH_MIN[bar % 4]; n(harp, [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12][e8 % 4], t, B * 0.5, 58)
        if e8 == 0: [n(pad, p, t, 4 * B, 34) for p in c]
    elif t < TYPH:
        c = CH_MAJ[bar % 4]; n(mar, [c[0] + 12, c[1] + 12, c[2] + 12, c[1] + 12][e8 % 4], t, B * 0.4, 60 if e8 % 2 == 0 else 46)
        if e8 in (0, 4): n(bass, c[0] - 12, t, B * 0.9, 72)
        if e8 in (0, 4): n(drm, 36, t, 0.1, 52)
        if e8 % 2 == 1: n(drm, 42, t, 0.05, 30)
        if t < CITY and e8 % 2 == 0: n(glk, c[2] + 24, t, B * 0.3, 50)
    elif t < BALL:
        if e8 % 2 == 0: n(trem, 38, t, B, 58); n(trem, 45, t, B, 50)
        n(tim, 38, t, B * 0.5, 40 + 40 * (t - TYPH) / (BALL - TYPH))
    elif t < SWING:
        c = CH_MIN[bar % 4]; n(glk, 81 if e8 % 2 == 0 else 76, t, 0.08, 44)
        if e8 == 0: [n(strg, p, t, 4 * B, 40) for p in c]
        if e8 in (0, 4): n(bass, c[0] - 12, t, B * 0.9, 62)
    elif t < LESS:
        c = CH_MIN[bar % 4]; n(mar, [c[0], c[0] + 7][(e8 // 2) % 2] + 12, t, B * 0.6, 62 if e8 % 2 == 0 else 0)   # rocking pendulum
        if e8 == 0: [n(pad, p, t, 4 * B, 36) for p in c]
        if e8 in (0, 4): n(drm, 36, t, 0.1, 46)
    elif t < REC:
        k = int((t - LESS) / (B / 2)); n(strg, 53 + [0, 2, 4, 5, 7, 9, 11, 12][min(7, k // 2)], t, B * 0.5, 50 + k * 2)
        if e8 % 2 == 0: n(glk, 77 + [0, 3, 7][(k // 2) % 3], t, 0.1, 46)
    elif t < END:
        if e8 % 2 == 0: n(trem, 38, t, B, 62); n(trem, 44, t, B, 56)
        if e8 in (0, 4): n(drm, 36, t, 0.12, 60)
    else:
        if t < END + 0.01 or e8 == 0: [n(strg, p + 12, t, FIN - t + 0.4, 62) for p in CH_MAJ[0]]
        n(harp, [65, 69, 72, 77][e8 % 4], t, B * 0.5, 56)
    t = round(t + B / 2, 6)
for s, p, v in [(SAVE, 41, 80), (LAND, 36, 90), (METER, 38, 100)]: n(tim, p, s, 0.9, v)
n(drm, 49, SAVE, 0.6, 70); n(drm, 49, METER, 0.6, 80); n(drm, 49, END, 0.6, 60)
m.write(out); print('wrote', out)
