"""Add Hidden Planet creatures to a fresh KazChart copy.
creatures.js: spermwhale, jelly, polyp · creatures2.js: gshark (Greenland shark), mantis (mantis shrimp; strikes:[t..])
Usage: python3 apply.py /home/claude/kazchart   (idempotent)"""
import sys, os
p = os.path.join(sys.argv[1], "engine/engine.js"); s = open(p).read(); here = os.path.dirname(os.path.abspath(__file__))
for fn, marker in (("creatures.js", "C.spermwhale"), ("creatures2.js", "C.mantis")):
    if marker not in s:
        anchor = "  function colorsFor"; s = s.replace(anchor, open(os.path.join(here, fn)).read() + anchor, 1); print("patched", fn)
    else: print("already patched", fn)
open(p, "w").write(s)
