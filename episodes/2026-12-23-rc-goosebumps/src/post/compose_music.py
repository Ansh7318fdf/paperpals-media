# Goosebumps v2 music bed: a playful "curious science" cue scored to the story, rendered with the FluidR3 GM soundfont (MIT).
# Sections (seconds, from the voice): hook 0-5.7 light pizzicato + marimba; 5.77 scared stab; 6.7-13 full groove (bass, drums,
# glockenspiel on the cat puff); 12.9-14.6 deflation ("barely does a thing": thin, minor); 14.64 hard stop; 14.95 hit + lift
# ("not useless") into a brighter full groove to the end; final hit on "hair" (22.48) and a short ring-out.
#   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 112; B = 60 / BPM; BAR = 4 * B
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
pizz, mar, glk, bass, strg, drm, tim = inst(45, 'pizz'), inst(12, 'marimba'), inst(9, 'glock'), inst(32, 'bass'), inst(48, 'strings'), inst(0, 'drums', True), inst(47, 'timpani')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
STOP, LIFT, DEFL, END = 14.62, 14.95, 12.9, 22.48
# chords (F major): F Dm Bb C ; deflation: Dm Gm ; lift: F C/E Dm Bb -> C
PROG = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]
LIFTP = [[53, 57, 60], [52, 55, 60], [50, 53, 57], [46, 50, 53]]
MOTIF = [0, 2, 1, 2, 0, 2, 1, 3]   # chord-tone index per 8th
def section(t):
    if t >= END + 0.05: return 'out'
    if STOP <= t < LIFT: return 'stop'
    if t >= LIFT: return 'lift'
    if t >= DEFL: return 'defl'
    if t >= 6.7: return 'groove'
    return 'intro'
t = 0.0; k = 0
while t < 23.6:
    bar = int(t // BAR); beat = (t % BAR) / B; e8 = int(round((t % BAR) / (B / 2))) % 8; sec = section(t)
    ch = (LIFTP if sec == 'lift' else PROG)[bar % 4]
    if sec == 'defl': ch = [[50, 53, 57], [43, 46, 50]][bar % 2]
    if sec not in ('stop', 'out'):
        # pizzicato motif on 8ths (an octave up), marimba doubles in the groove sections
        p = ch[MOTIF[e8] % 3] + 12 + (12 if MOTIF[e8] == 3 else 0)
        acc = 1.0 if e8 % 2 == 0 else 0.75
        if sec == 'defl' and e8 % 2: pass
        else: n(pizz, p, t, B * 0.45, (62 if sec == 'intro' else 70) * acc)
        if sec in ('groove', 'lift') and e8 in (0, 3, 6): n(mar, p + 12, t, B * 0.6, 58)
        if sec == 'intro' and e8 in (0, 4): n(mar, ch[0] + 24, t, B * 0.8, 46)
        # bass on beats 1 and 3 (+ a pickup)
        if sec in ('groove', 'lift') and e8 in (0, 4): n(bass, ch[0] - 12, t, B * 0.9, 84)
        if sec in ('groove', 'lift') and e8 == 7: n(bass, ch[2] - 12, t, B * 0.4, 70)
        if sec == 'defl' and e8 == 0: n(bass, ch[0] - 12, t, BAR * 0.9, 66)
        # drums: soft kick 1/3, rim 2/4, shaker 8ths; intro shaker only
        if sec in ('groove', 'lift'):
            if e8 in (0, 4): n(drm, 36, t, 0.1, 82)
            if e8 in (2, 6): n(drm, 37 if sec == 'groove' else 38, t, 0.1, 58 if sec == 'groove' else 62)
            n(drm, 42 if sec == 'lift' else 82, t, 0.05, 44 if e8 % 2 else 56)
        if sec == 'intro': n(drm, 82, t, 0.05, 34 if e8 % 2 else 46)
        # strings pad only in the lift
        if sec == 'lift' and e8 == 0:
            for q in ch: n(strg, q + 12, t, BAR * 0.98, 46)
    t = round(t + B / 2, 6)
# accents
for s, v in ((0.0, 90), (LIFT, 100), (END, 96)):
    n(drm, 49, s, 1.5, v); n(tim, 41, s, 1.2, v)              # crash + timpani on the hook, the twist and the last word
n(tim, 41, 5.77, 0.4, 84); n(drm, 38, 5.77, 0.1, 80)         # "scared?" stab
for i, p in enumerate([84, 88, 91, 96]): n(glk, p, 11.13 + i * 0.06, 0.5, 70)   # the cat puffs up
for i, p in enumerate([77, 81, 84, 89]): n(glk, p, 21.95 + i * 0.07, 0.6, 64)   # new hair sprouts
for q in [53, 57, 60, 65]: n(strg, q + 12, END, 1.2, 52)                         # final chord
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
