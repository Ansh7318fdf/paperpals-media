# "What if you never cut your hair?" music bed (GM soundfont TimGM6mb), scored to the story, about 15 dB under the voice (mixall.py).
# 0 hook: curious pizzicato + pad ; 2.56 NOPE: a stop-time pluck ; 3.83 grow: marimba + light shaker (time passing) ;
# 7.93 cycle: tick-tock woodblock ; 10.97 max: settle on a held chord ; 13.2 some: strings rise ; 15.93 record: snare roll ;
# 16.8 china: building pulse, rising bass ; 19.67 five and a half meters: cymbal + harp sweep + bright glock to the end.
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 104; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
pad, pizz, mar, glk, bass, drm, strg, harp = inst(89, 'pad'), inst(45, 'pizz'), inst(12, 'marimba'), inst(9, 'glock'), inst(32, 'bass'), inst(0, 'drums', True), inst(48, 'strings'), inst(46, 'harp')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
NOPE, GROW, CYCLE, MAX, SOME, REC, CHINA, LEN, FIN = 2.56, 3.83, 7.93, 10.97, 13.2, 15.93, 16.8, 19.67, 21.29
CH = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]   # C Am F G
t = 0.0
while t < FIN + 0.2:
    e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); c = CH[bar % 4]
    arp = [c[0] + 12, c[2] + 12, c[1] + 12, c[2] + 12][e8 % 4]
    if t < NOPE or (NOPE + 0.5 <= t < MAX):
        if e8 == 0 or t < 0.01: [n(pad, p + 12, t, 4 * B, 32) for p in c]
        n(pizz, arp, t, B * 0.4, 58 if e8 % 2 == 0 else 44)
        if t >= GROW:
            if e8 in (1, 3, 5, 7): n(mar, c[(e8 // 2) % 3] + 24, t, B * 0.4, 46)
            n(drm, 70, t, 0.05, 24)
        if t >= CYCLE and e8 % 2 == 0: n(drm, 76 if e8 % 4 == 0 else 77, t, 0.08, 40)   # tick-tock woodblocks
    elif MAX <= t < SOME:
        if t < MAX + 0.01: [n(pad, p + 12, t, SOME - t, 40) for p in [48, 52, 55, 60]]
        if e8 % 4 == 0: n(glk, 79, t, 0.2, 30)
    elif SOME <= t < REC:
        if t < SOME + 0.01: [n(strg, p + 12, t, REC - t, 40) for p in [45, 48, 52]]
        n(pizz, arp, t, B * 0.4, 48)
    elif REC <= t < CHINA:
        pass
    elif CHINA <= t < LEN:
        u = (t - CHINA) / (LEN - CHINA)
        n(bass, 36 + int(u * 7), t, B * 0.4, 58 + 20 * u)
        n(pizz, arp, t, B * 0.4, 50 + 20 * u)
        if e8 % 2 == 0: [n(strg, p + 12 + int(u * 5), t, B, 40 + 20 * u) for p in c]
        n(drm, 42, t, 0.05, 30 + 30 * u)
    else:
        if t < LEN + 0.01:
            for k, p in enumerate([60, 64, 67, 72, 76, 79, 84]): n(harp, p, t + k * 0.045, 0.7, 62)
            [n(strg, p + 12, t, FIN - t + 0.4, 56) for p in [48, 52, 55, 60]]
        if e8 % 2 == 0: n(glk, [84, 88, 91, 88][(e8 // 2) % 4], t, 0.2, 44)
    t = round(t + B / 2, 6)
n(pizz, 48, NOPE, 0.3, 70); n(drm, 49, LEN, 1.2, 70); n(drm, 49, GROW, 0.6, 36)
for k in range(10): n(drm, 38, REC + k * (CHINA - REC) / 10, 0.05, 30 + 5 * k)   # snare roll into the record
m.write(out); print('wrote', out)
