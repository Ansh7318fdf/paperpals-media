# Sugar rush music bed: a playful "curious science" cue scored to the story, rendered with the FluidR3 GM soundfont (MIT).
# Sections (seconds, from the voice): hook 0-1.8 bouncy pizzicato + marimba; 1.84 groove (bass, drums); 7.28 "full of sugar" stab;
# 9.7 glock run up on the HYPER needle; 12.93 hard stop; 13.6 hit on "zero" + a brighter lift (strings) through the review;
# 18.88 thinner, minor ("the sugar high?"); final hit on "heads" (21.28) and a short ring-out.
#   python3 compose_music.py out.mid
import sys, pretty_midi as pm
out = sys.argv[1]
BPM = 112; B = 60 / BPM; BAR = 4 * B
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
pizz, mar, glk, bass, strg, drm, tim = inst(45, 'pizz'), inst(12, 'marimba'), inst(9, 'glock'), inst(32, 'bass'), inst(48, 'strings'), inst(0, 'drums', True), inst(47, 'timpani')
def n(i, p, s, d, v):
    if d > 0: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=p, start=s, end=s + d))
STOP, LIFT, DEFL, END = 12.93, 13.58, 18.86, 21.28
# chords (F major): F Dm Bb C ; deflation: Dm Gm ; lift: F C/E Dm Bb -> C
PROG = [[53, 57, 60], [50, 53, 57], [46, 50, 53], [48, 52, 55]]
LIFTP = [[53, 57, 60], [52, 55, 60], [50, 53, 57], [46, 50, 53]]
MOTIF = [0, 2, 1, 2, 0, 2, 1, 3]   # chord-tone index per 8th
def section(t):
    if t >= END + 0.05: return 'out'
    if t >= DEFL: return 'defl'
    if STOP <= t < LIFT: return 'stop'
    if t >= LIFT: return 'lift'
    if t >= 1.84: return 'groove'
    return 'intro'
t = 0.0; k = 0
while t < 22.3:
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
n(tim, 41, 7.18, 0.4, 84); n(drm, 38, 7.18, 0.1, 80)         # "full of sugar!" stab
for i, p in enumerate([77, 81, 84, 88, 91, 96]): n(glk, p, 9.55 + i * 0.06, 0.5, 66)   # the needle swings to HYPER
for i, p in enumerate([89, 84, 81, 77]): n(glk, p, 17.05 + i * 0.07, 0.6, 58)   # "no change"
for q in [53, 57, 60, 65]: n(strg, q + 12, END, 1.2, 52)                         # final chord
m.write(out); print('wrote', out, round(m.get_end_time(), 2), 's')
