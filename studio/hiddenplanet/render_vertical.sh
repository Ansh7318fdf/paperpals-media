#!/usr/bin/env bash
# Render a KazChart scene as a full-screen vertical Short.
# Usage: bash render_vertical.sh <episode_dir>   (needs scene.json + mix.wav; KazChart at $KZ, default /home/claude/kazchart)
set -e
E=$(cd "$1" && pwd); KZ=${KZ:-/home/claude/kazchart}
cd "$KZ" && node scripts/render.mjs "$E/scene.json" "$E/wide.mp4" --scale 1.77778
ffmpeg -v error -y -i "$E/wide.mp4" -i "$E/mix.wav" -filter:v "crop=1080:1920:(iw-1080)/2:0" -c:v libx264 -crf 21 -preset veryfast -pix_fmt yuv420p -c:a aac -b:a 160k -shortest -movflags +faststart "$E/main.mp4"
ls -la "$E/main.mp4"
