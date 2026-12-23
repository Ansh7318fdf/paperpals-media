# Mars music bed: a curious space-mystery cue scored to the story, rendered with the FluidR3 GM soundfont (MIT).
# Sections (seconds, from the voice): 0 hook (low pulse + celesta) ; 1.92 movie tease (pizzicato), hit on "explode" 2.97, stab on
# "wouldn't" 3.53 ; 4.08 groove (bass 8ths, celesta arps, soft kick) ; 6.32 tension (string pad) ; 9.6 ticking clock + heartbeat ;
# 11.13 blackout = silence ; 11.76 1966 (vibraphone motif, brushes) ; 15.84 alarm tension (low strings, timpani) ; 19.37 thin ;
# 20.08 rising build ; 21.68 relief in D major ; final chord on "fine" 22.73.
#   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 100; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
cel, pizz, bass, strg, vib, glk, drm, tim, pad = inst(8, 'celesta'), inst(45, 'pizz'), inst(38, 'synthbass'), inst(48, 'strings'), inst(11, 'vibes'), inst(9, 'glock'), inst(0, 'drums', True), inst(47, 'timpani'), inst(89, 'pad')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
EXP, NOPE, AIR, BOIL, BLK, OUT, REAL, LEAK, FAINT, PUMP, END, FINE = 1.92, 3.53, 4.08, 6.32, 9.6, 11.13, 11.76, 15.84, 19.37, 20.08, 21.68, 22.73
Dm, Bb, Gm, A = [50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]
PROG = [Dm, Dm, Bb, A]
D, G = [50, 54, 57], [43, 47, 50]
t = 0.0
while t < 23.6:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); ch = PROG[bar % 4]
    if t < EXP:                                          # hook: low pulse + celesta
        n(bass, ch[0] - 12, t, B * 0.4, 70 if e8 % 2 == 0 else 52)
        if e8 in (0, 3, 6): n(cel, ch[(e8 // 3) % 3] + 24, t, B * 0.9, 58)
    elif t < AIR:                                        # movie tease
        if t < 2.97 or t > NOPE: n(pizz, ch[e8 % 3] + 12, t, B * 0.4, 62)
    elif t < BLK:                                        # groove (+ tension pad from BOIL)
        n(bass, ch[0] - 12, t, B * 0.42, 74 if e8 % 2 == 0 else 56)
        n(cel, ch[[0, 1, 2, 1][e8 % 4]] + 24, t, B * 0.45, 50)
        if e8 in (0, 4): n(drm, 36, t, 0.1, 70)
        if e8 in (2, 6): n(drm, 42, t, 0.05, 40)
        if t >= BOIL and e8 == 0:
            for q in ch: n(strg, q + 12, t, 4 * B * 0.98, 44)
    elif t < OUT:                                        # countdown: clock + heartbeat
        if e8 % 2 == 0: n(drm, 76 if (e8 // 2) % 2 == 0 else 77, t, 0.05, 72)
        if e8 in (0, 1): n(drm, 36, t, 0.1, 80 if e8 == 0 else 60)
        if e8 == 0: n(pad, 50, t, 4 * B, 40)
    elif t < REAL: pass                                  # blackout: silence
    elif t < LEAK:                                       # 1966: vibes motif + brushes
        mot = [62, 65, 69, 65, 64, 62, 61, 64]
        n(vib, mot[e8], t, B * 0.6, 56 if e8 % 2 == 0 else 46)
        if e8 in (0, 4): n(bass, ch[0] - 12, t, B * 0.9, 60)
        n(drm, 82, t, 0.05, 30 if e8 % 2 else 40)
    elif t < FAINT:                                      # alarm tension
        n(strg, 38 + (1 if e8 % 2 else 0), t, B * 0.45, 70)
        if e8 in (0, 4): n(tim, 38, t, 0.4, 76)
        if e8 % 4 == 2: n(drm, 42, t, 0.05, 46)
    elif t < PUMP:                                       # fainted: thin and quiet
        if e8 == 0: n(pad, 45, t, 2 * B, 36)
    elif t < END:                                        # build up
        k = (t - PUMP) / (END - PUMP); n(strg, 50 + int(k * 10), t, B * 0.45, 50 + 30 * k); n(drm, 36, t, 0.1, 50 + 30 * k)
    elif t < FINE + 0.05:                                # relief, D major
        c = D if t < 22.2 else G
        n(glk, c[e8 % 3] + 24, t, B * 0.6, 58)
        if e8 == 0 or abs(t - END) < 0.01:
            for q in c: n(strg, q + 12, t, 2 * B, 56)
        n(bass, c[0] - 12, t, B * 0.4, 64)
    t = round(t + B / 2, 6)
for s, v in ((0.0, 84), (2.97, 96), (LEAK, 96), (END, 90)):
    n(drm, 49, s, 1.5, v); n(tim, 38, s, 1.0, v)
n(drm, 38, NOPE, 0.1, 86); n(tim, 38, NOPE, 0.5, 80)
for q in [50, 54, 57, 62]: n(strg, q + 12, FINE, 1.0, 58)
n(glk, 86, FINE, 1.0, 64)
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
