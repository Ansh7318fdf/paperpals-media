# "How cats purr" music bed (GM soundfont TimGM6mb), scored to the story, about 15 dB under the voice (mixall.py).
# 0 hook: curious pizzicato + soft pad ; 3.43 buzz: marimba joins, light shaker ; 8.07 old idea: clarinet-ish low line ;
# 11.93 lab: ticking glock + bass pulse ; 16.73 NO BRAIN: drop to a held pad ; 17.76 purred: bright glock + harp sweep ;
# 18.4 pads: warm strings ; 21.43 twist: minor turn, soft strings to the end.   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 100; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
pad, pizz, mar, glk, bass, drm, strg, harp, clar = inst(89, 'pad'), inst(45, 'pizz'), inst(12, 'marimba'), inst(9, 'glock'), inst(32, 'bass'), inst(0, 'drums', True), inst(48, 'strings'), inst(46, 'harp'), inst(71, 'clarinet')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
BUZZ, OLD, LAB, NOB, PURRED, PADS, TWIST, FIN = 3.43, 8.07, 11.93, 16.73, 17.76, 18.40, 21.43, 24.71
CH = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]   # F Dm Bb C
CHm = [[50, 53, 57], [46, 50, 53]]                               # Dm Bb (twist)
t = 0.0
while t < FIN + 0.2:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); c = CH[bar % 4]
    if t < NOB:
        if e8 == 0: [n(pad, p + 12, t, 4 * B, 34) for p in c]
        n(pizz, [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12][e8 % 4], t, B * 0.4, 60 if e8 % 2 == 0 else 46)
        if t >= BUZZ:
            if e8 in (1, 3, 5, 7): n(mar, c[(e8 // 2) % 3] + 24, t, B * 0.4, 48)
            n(drm, 70, t, 0.05, 26)   # maracas
        if OLD <= t < LAB and e8 in (0, 3, 6): n(clar, c[0], t, B * 1.2, 50)
        if t >= LAB:
            if e8 % 2 == 0: n(glk, c[2] + 24, t, 0.15, 38)
            n(bass, c[0] - 12, t, B * 0.4, 62)
    elif t < PURRED:
        if t < NOB + 0.01: [n(pad, p + 12, t, PURRED - t, 44) for p in [53, 57, 60]]
    elif t < TWIST:
        if t < PURRED + 0.01:
            for k, p in enumerate([65, 69, 72, 77, 81, 84]): n(harp, p, t + k * 0.05, 0.6, 60)
        if e8 % 2 == 0: n(glk, [77, 81, 84, 81][(e8 // 2) % 4], t, 0.2, 44)
        if t >= PADS and (e8 == 0 or t < PADS + 0.01): [n(strg, p + 12, t, 4 * B, 46) for p in c]
        n(pizz, [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12][e8 % 4], t, B * 0.4, 52)
    else:
        cm = CHm[bar % 2]
        if e8 == 0 or t < TWIST + 0.01: [n(strg, p + 12, t, min(4 * B, FIN - t + 0.4), 50) for p in cm]
        n(pizz, [cm[0] + 12, cm[2] + 12, cm[1] + 12, cm[2] + 12][e8 % 4], t, B * 0.4, 44)
    t = round(t + B / 2, 6)
n(drm, 49, NOB, 0.8, 60); n(drm, 81, PURRED, 1.0, 60); n(drm, 49, TWIST, 0.6, 46)
m.write(out); print('wrote', out)
