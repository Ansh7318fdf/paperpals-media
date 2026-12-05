#!/usr/bin/env bash
# One-time setup for a fresh cloud workspace. Installs the voice engine, font and Python libs.
# Usage:  PP_TOOLS=/home/claude/pp_tools bash setup.sh
set -e
T="${PP_TOOLS:-/home/claude/pp_tools}"
mkdir -p "$T"
pip install --break-system-packages -q kokoro-onnx soundfile fonttools brotli numpy pillow 2>&1 | grep -v WARNING || true
cd "$T"
[ -s kokoro.onnx ] || curl -sSL -o kokoro.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -s voices.bin ]  || curl -sSL -o voices.bin  https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
if [ ! -s fredoka700.ttf ]; then
  mkdir -p fnt && cd fnt && npm pack @fontsource/fredoka@latest -s >/dev/null 2>&1 && tar xzf fontsource-fredoka-*.tgz && cd ..
  python3 - <<'PY'
from fontTools.ttLib import TTFont
for w in ("600", "700"):
    f = TTFont(f"fnt/package/files/fredoka-latin-{w}-normal.woff2"); f.flavor = None; f.save(f"fredoka{w}.ttf")
PY
fi
ls -la "$T" | grep -E "onnx|voices|fredoka"
which ffmpeg >/dev/null && echo "ffmpeg ok"
echo "setup done"
