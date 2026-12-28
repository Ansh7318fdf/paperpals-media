# final audio (Leaning tower, from the wet-sand post): voice+sfx mix (mix_sfx output) + music bed with its RMS 15 dB under the voice active RMS, faded at the end
import sys, subprocess, numpy as np
mixp, voice, music, out, dur = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], float(sys.argv[5])
SR = 48000
def load(p): return np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']), np.float32).reshape(-1, 2).copy()
def arms(x):
    m = x.mean(1); hop = 480; n = len(m) // hop; e = np.sqrt((m[:n * hop].reshape(n, hop) ** 2).mean(1)); a = e[e > e.max() * 10 ** (-30 / 20)]; return np.sqrt((a ** 2).mean())
M = load(mixp); V = load(voice); B = load(music); N = int(round(dur * SR))
M = np.pad(M, ((0, max(0, N - len(M))), (0, 0)))[:N]; B = np.pad(B, ((0, max(0, N - len(B))), (0, 0)))[:N]
B *= arms(V) * 10 ** (-15 / 20) / arms(B)
fo = int(0.6 * SR); B[-fo:] *= np.linspace(1, 0, fo)[:, None]
o = M + B; pk = np.abs(o).max(); print('peak dBFS', round(20 * np.log10(pk), 2))
if pk > 0.98: o *= 0.98 / pk
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', out], input=o.astype(np.float32).tobytes(), check=True); print('wrote', out)
