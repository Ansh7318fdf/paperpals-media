"""Add Hidden Planet creatures (spermwhale, jelly, polyp) to a fresh KazChart copy.
Usage: python3 apply.py /home/claude/kazchart   (idempotent)"""
import sys, os
p = os.path.join(sys.argv[1], "engine/engine.js"); s = open(p).read()
add = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "creatures.js")).read()
if "C.spermwhale" not in s:
    anchor = "  function colorsFor"; s = s.replace(anchor, add + anchor, 1); open(p, "w").write(s); print("patched")
else: print("already patched")
