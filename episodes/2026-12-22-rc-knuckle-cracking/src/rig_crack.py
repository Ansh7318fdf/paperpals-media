# Adds a 'crack' act (hands meet in front of the chest, fingers laced, a sharp push-out + shoulder shrug every half second:
# cracking the knuckles) to both ricks-clips rigs. Needs rig_ouch.py first (12_freeze). Idempotent.
#   python3 rig_crack.py /home/claude/rc
import sys
root = sys.argv[1]
ACT = """  crack: (c) => {
    const p = idle(c), e = backOut(c.lf / 6), u = (c.lf % 15) / 15, pk = Math.pow(pos(Math.sin(Math.PI * 2 * u)), 4);
    const hand = armIK(-0.03 + 0.03 * pk, 0.44 - 0.05 * pk, 1);
    p.aL = blendArm(p.aL, hand, e); p.aR = blendArm(p.aR, hand, e); p.hL = p.hR = 'fist';
    p.sh = 0.025 * pk; p.hd = -0.05 * pk + 0.02 * Math.sin(c.t * 2); p.tsy = 1 + 0.018 * pk; p.brow = 0.012 * pk; p.y = 0.006 * pk; p.tilt = 0.02 * Math.sin(c.t * 1.6);
    return p;
  },
"""
for f in ['chars/rig.tsx', 'chars_full/rig.tsx']:
    p = f'{root}/src/engine/{f}'; s = open(p).read()
    if 'crack: (c)' in s: print(f, 'already'); continue
    s = s.replace("| 'wave' | 'ouch';", "| 'wave' | 'ouch' | 'crack';", 1)
    s = s.replace("  think: (c) => {", ACT + "  think: (c) => {", 1)
    assert "'crack'" in s and 'crack: (c)' in s
    open(p, 'w').write(s); print(f, 'patched')
