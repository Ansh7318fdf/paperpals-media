# Synthesised royalty-free music bed: soft curious pad + plucked arpeggio + light kick/shaker, 104 bpm, C major-ish.
# usage: bed.py out.wav seconds
import sys, numpy as np, soundfile as sf
out, dur = sys.argv[1], float(sys.argv[2]); SR = 48000; n = int(dur * SR); t = np.arange(n) / SR
bpm = 104; beat = 60 / bpm
def note(m): return 440 * 2 ** ((m - 69) / 12)
chords = [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65]]   # Cmaj7 Am7 Fmaj7 G7
pad = np.zeros(n); arp = np.zeros(n); drum = np.zeros(n)
bar = 4 * beat
for i in range(int(dur / bar) + 2):
    c = chords[i % 4]; s0 = int(i * bar * SR); s1 = min(n, int((i + 1) * bar * SR) + int(0.3 * SR))
    if s0 >= n: break
    tt = np.arange(s1 - s0) / SR; env = np.minimum(1, tt / 0.4) * np.minimum(1, (bar + 0.3 - tt) / 0.5).clip(0)
    for m in c: pad[s0:s1] += env * (np.sin(2 * np.pi * note(m - 12) * tt) * 0.5 + 0.25 * np.sin(2 * np.pi * note(m - 12) * 2.003 * tt)) / len(c)
    for k in range(8):   # eighth-note arpeggio
        a0 = s0 + int(k * beat / 2 * SR); L = int(0.35 * SR)
        if a0 >= n: break
        a1 = min(n, a0 + L); ta = np.arange(a1 - a0) / SR; m = c[[0, 1, 2, 3, 2, 1, 2, 3][k]] + 12
        arp[a0:a1] += np.exp(-ta * 9) * (np.sin(2 * np.pi * note(m) * ta) + 0.3 * np.sin(2 * np.pi * note(m) * 2 * ta))
    for k in range(4):   # soft kick on each beat, shaker on offbeats
        d0 = s0 + int(k * beat * SR)
        if d0 >= n: break
        d1 = min(n, d0 + int(0.25 * SR)); td = np.arange(d1 - d0) / SR
        drum[d0:d1] += 0.8 * np.exp(-td * 18) * np.sin(2 * np.pi * (50 + 60 * np.exp(-td * 30)) * td)
        h0 = d0 + int(beat / 2 * SR); h1 = min(n, h0 + int(0.06 * SR))
        if h0 < n: drum[h0:h1] += 0.12 * np.random.default_rng(k + i).standard_normal(h1 - h0) * np.exp(-np.arange(h1 - h0) / SR * 60)
mix = 0.55 * pad + 0.22 * arp + 0.35 * drum
fade = np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 1.2).clip(0)
mix *= fade; mix /= np.abs(mix).max() + 1e-9
st = np.stack([mix, np.roll(mix, int(0.012 * SR))], 1) * 0.8
sf.write(out, st.astype(np.float32), SR)
print('bed', out, dur)
