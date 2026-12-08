"""Narration: script.json -> vo.wav (processed, confident) + timing.json (line start/end times).
Usage: python3 vo.py <episode_dir>   (needs /home/claude/pp_tools/kokoro.onnx + voices.bin from studio/setup.sh)"""
import sys, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
D = sys.argv[1]; S = json.load(open(f"{D}/script.json"))
k = Kokoro("/home/claude/pp_tools/kokoro.onnx", "/home/claude/pp_tools/voices.bin")
SR = 24000; t = .3; out = []; segs = []
gaps = S.get("gaps") or [.4] * len(S["lines"])
for i, (txt, g) in enumerate(zip(S["lines"], gaps)):
    a, _ = k.create(txt, voice=S.get("voice", "am_michael"), speed=S.get("speed", 1.12), lang=S.get("lang", "en-us"))
    idx = np.where(np.abs(a) > .012)[0]; a = a[max(idx[0] - 150, 0): idx[-1] + 250]
    segs.append({"i": i, "t0": round(t, 3), "t1": round(t + len(a) / SR, 3), "text": txt}); out.append((t, a)); t += len(a) / SR + g
n = int((t + .3) * SR); vo = np.zeros(n, np.float32)
for t0, a in out: i = int(t0 * SR); vo[i:i + len(a)] += a
sf.write(f"{D}/vo_raw.wav", vo / np.abs(vo).max() * .9, SR)
json.dump({"total": round(t + .2, 3), "segs": segs}, open(f"{D}/timing.json", "w"), indent=1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{D}/vo_raw.wav", "-af",
  "highpass=f=70,equalizer=f=140:t=q:w=1:g=3,equalizer=f=3500:t=q:w=1.5:g=2.5,acompressor=threshold=-20dB:ratio=3.5:attack=5:release=80:makeup=4,alimiter=limit=0.95",
  "-ar", "48000", f"{D}/vo.wav"], check=True)
print("total", round(t, 2)); [print(s["t0"], s["t1"], s["text"]) for s in segs]
