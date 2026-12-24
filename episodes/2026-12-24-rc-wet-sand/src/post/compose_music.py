# Wet-sand music bed: an ancient-Egypt flavoured cue scored to the story (hijaz-style scale on D), rendered with a GM soundfont.
# 0 hook: mysterious pad + plucked sitar motif ; 4.16 pour: hand drums join ; 6.8 ritual: drums drop, low pad + flute question ;
# 9.36 test (lab): ticking pizzicato, curious ; 12.08 dry: heavy plodding drum + low strings (strain) ; 14.0 "pile" hit ;
# 15.36 wet: lighter, rising arpeggio ; 16.72 "firm" lift ; 18.24 half: pizz build, hit on "half" 20.56 ; 21.04 end: full groove, 22.32 "same" hit, final chord.
#   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 100; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
sitar, pad, flute, pizz, strg, drm, tim, harp = inst(104, 'sitar'), inst(89, 'pad'), inst(73, 'flute'), inst(45, 'pizz'), inst(48, 'strings'), inst(0, 'drums', True), inst(47, 'timpani'), inst(46, 'harp')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
POUR, RIT, TEST, DRY, PILE, WET, FIRM, HALF, HHIT, END, SAME, FIN = 4.16, 6.8, 9.36, 12.08, 14.0, 15.36, 16.72, 18.24, 20.56, 21.04, 22.32, 23.68
HJ = [62, 63, 66, 67, 69, 70, 72, 74]          # D hijaz: D Eb F# G A Bb C D
MOT = [0, 1, 2, 1, 3, 2, 1, 0]
t = 0.0
while t < FIN + 0.3:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B))
    if t < RIT or WET <= t < HALF or t >= END:
        n(sitar, HJ[MOT[e8]] + (12 if t >= END else 0), t, B * 0.45, 64 if e8 % 2 == 0 else 50)
        if e8 == 0: n(pad, 50, t, 4 * B, 46); n(pad, 57, t, 4 * B, 40)
        if t >= POUR:
            n(drm, 60 if e8 in (0, 3, 6) else 61, t, 0.08, 66 if e8 in (0, 3, 6) else 44)   # bongo doum-tek
            if e8 in (0, 4): n(drm, 64, t, 0.1, 58)
        if WET <= t < HALF: n(harp, HJ[(e8 + bar) % 8] + 12, t, B * 0.5, 40 + 30 * (t - WET) / (HALF - WET))
    elif t < TEST:                                      # ritual: a question
        if e8 == 0: n(pad, 50, t, 4 * B, 52); n(pad, 58, t, 4 * B, 42)
        if e8 in (0, 3): n(flute, [74, 75, 72, 70][(bar + e8) % 4], t, B * 1.2, 56)
    elif t < DRY:                                       # lab: curious ticking
        n(pizz, [62, 69, 66, 69][e8 % 4] + 12, t, B * 0.3, 52); n(drm, 75, t, 0.05, 38)
    elif t < WET:                                       # dry: strain
        if e8 in (0, 4): n(drm, 36, t, 0.15, 84); n(tim, 38, t, 0.6, 70); n(strg, 38, t, B * 1.8, 60)
        if e8 in (2, 6): n(drm, 64, t, 0.1, 50)
    else:                                               # half: build to the reveal
        n(pizz, HJ[e8 % 8] + 12, t, B * 0.3, 50 + 35 * (t - HALF) / (HHIT - HALF))
        n(drm, 61, t, 0.06, 40)
    t = round(t + B / 2, 6)
for s, v in ((0.0, 76), (PILE, 96), (FIRM, 84), (HHIT, 100), (SAME, 96)):
    n(drm, 49, s, 1.4, v); n(tim, 38, s, 0.9, v)
for q in [50, 57, 62, 66, 69]: n(strg, q + 12, SAME + 0.6, FIN - SAME, 62)
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
