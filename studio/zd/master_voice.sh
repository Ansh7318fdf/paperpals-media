#!/bin/bash
# Studio mastering for the free Kokoro voice: run from a project folder after tts_kokoro.py
# usage: bash master_voice.sh   (reads audio/vo_kokoro.wav, writes audio/vo.wav)
ffmpeg -v error -y -i audio/vo_kokoro.wav -af "highpass=f=75,equalizer=f=180:t=q:w=1.2:g=2.5,equalizer=f=3200:t=q:w=1.5:g=2,equalizer=f=7000:t=q:w=2:g=-2.5,deesser=i=0.4,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=3,aecho=0.85:0.5:28|46:0.12|0.08,alimiter=limit=0.9" -ac 1 -ar 44100 audio/vo.wav
