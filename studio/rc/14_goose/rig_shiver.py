# Adds a 'shiver' act (arms hugging the chest, fast small shake, shoulders up, teeth-chatter head jitter: cold) to both
# ricks-clips rigs. Needs rig_ouch.py (12_freeze) and rig_crack.py (13_knuckles) first. Idempotent.
#   python3 rig_shiver.py /home/claude/rc
import sys
root = sys.argv[1]
ACT = """  shiver: (c) => {
    const p = idle(c), e = backOut(c.lf / 6), sh = Math.sin(c.f * 2.1 + c.s) * (0.7 + 0.3 * Math.sin(c.f * 0.37));
    p.aR = blendArm(p.aR, armIK(-0.13 + 0.01 * sh, 0.3, 1), e); p.aL = blendArm(p.aL, armIK(-0.1 - 0.01 * sh, 0.27, 1), e); p.hL = p.hR = 'fist';
    p.sh = 0.03 * e + 0.008 * sh; p.hy = -0.025 * e; p.hd = 0.03 * sh + 0.03; p.x = 0.009 * sh; p.tilt = 0.02 * sh; p.tsy = 0.985 + 0.006 * sh; p.brow = 0.01;
    p.lL = [0.03, 0, 0, 0.02 * Math.max(0, sh)]; p.lR = [0.03, 0, 0, 0.02 * Math.max(0, -sh)];
    return p;
  },
"""
for f in ['chars/rig.tsx', 'chars_full/rig.tsx']:
    p = f'{root}/src/engine/{f}'; s = open(p).read()
    if 'shiver: (c)' in s: print(f, 'already'); continue
    s = s.replace("| 'ouch' | 'crack';", "| 'ouch' | 'crack' | 'shiver';", 1)
    s = s.replace("  think: (c) => {", ACT + "  think: (c) => {", 1)
    assert "'shiver'" in s and 'shiver: (c)' in s
    open(p, 'w').write(s); print(f, 'patched')
