#!/usr/bin/env python3
"""Word-by-word captions (ASS) in the Version Six style.
usage: python3 make_captions.py word_timings.json captions.ass [raise_windows]
Style: Archivo Black 86 px, white, 7 px black outline + 3 px shadow, the spoken word in yellow (#FFE500),
1-3 words per chunk (break after , . : ?), bottom margin 400 px (lower third, under faces),
tiny gaps bridged (no flicker), a chunk wider than 960 px is shrunk to fit (never leaves the frame).
raise_windows: 'a-b,c-d' seconds where captions move up to y=560-700 (over a close-up face or a prop)."""
import json,re,sys
from PIL import ImageFont
W=json.load(open(sys.argv[1]));out=sys.argv[2]
raise_w=[tuple(map(float,x.split('-'))) for x in (sys.argv[3].split(',') if len(sys.argv)>3 else [])]
F=ImageFont.truetype(__file__.rsplit('/',1)[0]+'/ArchivoBlack.ttf',86)
ch=[];cur=[]
wid=lambda c:F.getlength(' '.join(x[0].upper() for x in c))+14
for w in W:
    if cur and wid(cur+[w])>960: ch.append(cur);cur=[]   # split instead of shrinking (keeps every caption full size)
    cur.append(w)
    if len(cur)==3 or w[0][-1] in ',.:?':ch.append(cur);cur=[]
if cur:ch.append(cur)
ts=lambda t:f"{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}"
ev=[]
for c in ch:
    for i,w in enumerate(c):
        st=w[1];en=c[i+1][1] if i+1<len(c) else w[2]+.12
        txt=' '.join(('{\\c&H00E5FF&}'+x[0].upper()+'{\\c&HFFFFFF&}') if j==i else x[0].upper() for j,x in enumerate(c))
        ev.append([st,en,txt])
for i in range(len(ev)-1):
    if ev[i][1]>ev[i+1][0] or ev[i+1][0]-ev[i][1]<.25: ev[i][1]=ev[i+1][0]
hdr="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: C,Archivo Black,86,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,7,3,2,60,60,400,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
L=[]
for st,en,txt in ev:
    pre=''
    for a,b in raise_w:
        if a<=st<b: pre='{\\pos(540,640)}'
    w=F.getlength(re.sub(r'\{[^}]*\}','',txt))+14
    if w>960: pre+='{\\fs%d}'%int(86*960/w)
    L.append(f"Dialogue: 0,{ts(st)},{ts(en)},C,,0,0,0,,{pre}{txt}")
open(out,'w').write(hdr+'\n'.join(L)+'\n');print(len(L),'events ->',out)
