#!/usr/bin/env python3
"""Hidden Planet look fix (Ansh, 20 Dec 2026: "don't add glow too much, make the texts readable").
Run once after copying the ricks-clips code to /home/claude/rc:  python3 studio/rc/clean_look.py /home/claude/rc
- bloom: only the very brightest highlights, much weaker (intensity .33 -> .10, threshold .92 -> .97, radius .75 -> .45)
- character halos (the soft light patch behind each person): opacity halved
Safe to run twice."""
import sys, re, os
root = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/rc'
p = os.path.join(root, 'src/engine/look/look.ts'); s = open(p).read(); o = s
s = s.replace("{intensity: 0.33, threshold: 0.92, smoothing: 0.25, radius: 0.75}", "{intensity: 0.10, threshold: 0.97, smoothing: 0.2, radius: 0.45}")
s = s.replace("{day: {color: '#e6f0ff', opacity: 0.16}, golden: {color: '#ffd7a8', opacity: 0.22}, workshop: {color: '#ffe2b8', opacity: 0.16}}",
              "{day: {color: '#e6f0ff', opacity: 0.08}, golden: {color: '#ffd7a8', opacity: 0.11}, workshop: {color: '#ffe2b8', opacity: 0.08}}")
open(p, 'w').write(s)
print('clean_look:', 'patched' if s != o else ('already patched' if '0.97' in s else 'WARNING: patterns not found'))
