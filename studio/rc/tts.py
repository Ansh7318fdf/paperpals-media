# Free offline voiceover with Kokoro.
#   tts.py "text to speak" out.wav [voice] [speed]
#   voices: am_michael (default), af_heart, am_adam, bf_emma, bm_george ...
import os, sys, shutil, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader

KIT = os.environ.get("KIT", "/root/.cache/zach-d-films-kit")
data = espeakng_loader.get_data_path()
if len(data) > 100:  # espeak-ng fails on long paths
    short = os.path.join(tempfile.gettempdir(), "kokoro-espeak-ng-data")
    if not os.path.exists(os.path.join(short, "phontab")):
        shutil.rmtree(short, ignore_errors=True); shutil.copytree(data, short)
    data = short
espeak = EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data)

text, out = sys.argv[1], sys.argv[2]
voice = sys.argv[3] if len(sys.argv) > 3 else "am_michael"
speed = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
k = Kokoro(os.path.join(KIT, "models/kokoro-v1.0.onnx"), os.path.join(KIT, "models/voices-v1.0.bin"), espeak_config=espeak)
samples, sr = k.create(text, voice=voice, speed=speed, lang="en-us")
sf.write(out, samples, sr)
print(f"{out}: {len(samples)/sr:.2f}s at {sr} Hz, voice {voice}")
