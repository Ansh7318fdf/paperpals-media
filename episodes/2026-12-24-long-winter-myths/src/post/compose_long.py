# Winter myths score (8:48): a curious, wintry cue that changes colour per chapter, rendered with FluidR3 GM (MIT).
# intro: celesta + pizz, light kick ; each myth: groove with a different lead (vibes / marimba / glock / clarinet / flute),
# BUSTED/TRUE stamps get a stinger (timpani + brass), chapter cards a cymbal swell ; the true story: dark pad + slow heartbeat pulse,
# lifting to warm strings when her heart restarts ; recap/outro: full warm groove, final chord.
#   python3 compose_long.py <timeline_with_caps.ts> out.mid
import sys, re, json, math, pretty_midi as pm
T = open(sys.argv[1]).read(); out = sys.argv[2]
WORDS = json.loads(re.search(r'export const WORDS: [^=]+= (\[.*?\]);', T).group(1))
SR = json.loads(re.search(r'export const SHOT_REAL: [^=]+= (\{.*?\});', T).group(1)); END = float(re.search(r'VOICE_END = ([\d.]+);', T).group(1))
norm = lambda s: re.sub(r"[^a-z0-9']", '', s.lower())
def Wd(shot, word):
    for w, s, e in WORDS:
        if s >= SR[shot] - 0.01 and norm(w) == norm(word): return s
BPM = 96; B = 60 / BPM
m = pm.PrettyMIDI(initial_tempo=BPM)
def inst(prog, name, drum=False): i = pm.Instrument(program=prog, is_drum=drum, name=name); m.instruments.append(i); return i
cel, pizz, vib, mar, glk, clar, flute, bass, strg, pad, brass, tim, drm = (inst(8, 'celesta'), inst(45, 'pizz'), inst(11, 'vibes'), inst(12, 'marimba'), inst(9, 'glock'), inst(71, 'clarinet'),
    inst(73, 'flute'), inst(33, 'bass'), inst(48, 'strings'), inst(89, 'pad'), inst(61, 'brass'), inst(47, 'timpani'), inst(0, 'drums', True))
def n(i, p, s, d, v):
    if d > 0 and s < END + 2: i.notes.append(pm.Note(velocity=int(max(1, min(127, v))), pitch=int(p), start=s, end=s + d))
SEC = [('intro', 0), ('m1', SR['h01']), ('m2', SR['k01']), ('m3', SR['a01']), ('m4', SR['f01']), ('m5', SR['s01']), ('true', SR['b01']), ('story', SR['n01']), ('beat', SR['n11']), ('recap', SR['e01'])]
def sec(t):
    r = 'intro'
    for k, a in SEC:
        if t >= a: r = k
    return r
LEAD = {'intro': cel, 'm1': vib, 'm2': mar, 'm3': clar, 'm4': glk, 'm5': flute, 'true': mar, 'recap': vib}
KEY = {'intro': 0, 'm1': 2, 'm2': -3, 'm3': 0, 'm4': 2, 'm5': -2, 'true': 5, 'story': -3, 'beat': 0, 'recap': 0}
PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]       # C Am F G (transposed per section)
DARK = [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]]       # Am F Dm E
MOT = [0, 2, 1, 2, 0, 1, 2, 1]
t = 0.0
while t < END + 1.5:
    s = sec(t); k = KEY[s]; e8 = int(round(t / (B / 2))) % 8; bar = int(t // (4 * B)); fade = max(0.0, min(1.0, (END + 1.2 - t) / 1.5))
    if s in ('story',):
        ch = [q + k for q in DARK[(bar // 2) % 4]]
        if e8 == 0 and bar % 2 == 0:
            for q in ch: n(pad, q, t, 8 * B * 0.98, 46)
        if e8 in (0, 1) and bar % 1 == 0: n(drm, 36, t, 0.1, 54 if e8 == 0 else 38)       # slow heartbeat
        if e8 == 4: n(cel, ch[2] + 12, t, B * 1.5, 34)
    else:
        prog = DARK if s == 'm3' and bar % 2 else PROG
        ch = [q + k for q in prog[bar % 4]]
        lead = LEAD.get(s, vib)
        if s == 'beat': lead = strg
        v = (56 if s != 'intro' else 50) * fade
        if s == 'beat':
            if e8 == 0:
                for q in ch: n(strg, q, t, 4 * B * 0.98, 60 * fade)
            n(glk, ch[MOT[e8] % 3] + 24, t, B * 0.45, 44 * fade)
        else:
            n(lead, ch[MOT[e8] % 3] + 12 + (12 if s in ('m4', 'intro') else 0), t, B * 0.45, v if e8 % 2 == 0 else v * 0.8)
            if e8 in (0, 4): n(bass, ch[0] - 12, t, B * 0.9, 70 * fade)
            if e8 == 6: n(bass, ch[2] - 12, t, B * 0.4, 56 * fade)
            if s != 'intro':
                if e8 in (0, 4): n(drm, 36, t, 0.1, 62 * fade)
                if e8 in (2, 6): n(drm, 37, t, 0.1, 46 * fade)
                n(drm, 42, t, 0.05, (30 if e8 % 2 else 40) * fade)
            else:
                n(pizz, ch[(e8 + 1) % 3] + 12, t, B * 0.3, 44)
            if s in ('true', 'recap') and e8 == 0:
                for q in ch: n(strg, q + 12, t, 4 * B * 0.98, 38 * fade)
    t = round(t + B / 2, 6)
# chapter swells + stingers
for k in ['h01', 'k01', 'a01', 'f01', 's01', 'b01', 'n01', 'e01']: n(drm, 49, SR[k], 1.5, 76); n(tim, 43, SR[k], 0.8, 70)
for shot, word, good in [('h11', 'busted', 0), ('k10', 'busted', 0), ('a09', 'busted', 0), ('f07', 'busted', 0), ('s07', 'busted', 0), ('b08', 'true.', 1)]:
    s0 = Wd(shot, word); n(tim, 41, s0, 0.6, 96); n(drm, 49, s0, 1.2, 84)
    for q in ([60, 64, 67] if good else [58, 61, 65]): n(brass, q, s0, 0.9, 82)
n(drm, 49, Wd('n11', 'beating'), 1.6, 80)
for q in [48, 60, 64, 67, 72]: n(strg, q, END - 0.6, 2.0, 60)
m.write(out); print('wrote', out, round(m.get_end_time(), 1), 's')
