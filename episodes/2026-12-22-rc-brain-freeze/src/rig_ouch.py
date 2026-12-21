# Adds an 'ouch' act (hand pressed to the forehead, wince + small shake) to both ricks-clips rigs. Idempotent.
#   python3 rig_ouch.py /home/claude/rc
import sys, re
root = sys.argv[1]
ACT = """  ouch: (c) => {
    const p = idle(c), e = backOut(c.lf / 6), sh = Math.sin(c.f * 1.3 + c.s) * (0.6 + 0.4 * Math.sin(c.f * 0.21));
    p.aL = blendArm(p.aL, armIK(0.3, SK.NECK + SK.HC + 0.02, 1), e); p.hL = 'open'; p.aR = blendArm(p.aR, [0.3, 0.5, 0.1], e);
    p.hd = -0.1 * e + 0.035 * sh; p.tilt = 0.03 * sh; p.sq = 1 - 0.04 * e; p.sh = 0.02 * e; p.brow = -0.01; p.y = -0.01 * e; p.x = 0.008 * sh;
    return p;
  },
"""
for f in ['chars/rig.tsx', 'chars_full/rig.tsx']:
    p = f'{root}/src/engine/{f}'; s = open(p).read()
    if "'ouch'" in s: print(f, 'already'); continue
    s = s.replace("| 'pull' | 'wave';", "| 'pull' | 'wave' | 'ouch';", 1)
    s = s.replace("  think: (c) => {", ACT + "  think: (c) => {", 1)
    assert "'ouch'" in s and 'ouch: (c)' in s
    open(p, 'w').write(s); print(f, 'patched')
# hand props: PersonP.handL / handR (any React node), drawn at the wrist and kept upright (like the basket)
p = f'{root}/src/engine/chars/rig.tsx'; s = open(p).read()
if 'handR?:' not in s:
    s = s.replace("  basket?: boolean; sweat?: boolean; pointUp?: boolean;", "  basket?: boolean; sweat?: boolean; pointUp?: boolean;\n  /** a prop held in the left / right hand (drawn at the wrist, kept upright) */\n  handL?: React.ReactNode; handR?: React.ReactNode;", 1)
    s = s.replace("hand: HandK, basket: boolean) => {", "hand: HandK, basket: boolean, node?: React.ReactNode) => {", 1)
    s = s.replace("            {basket && <group rotation={[0, 0, comp + p.swing]}><Part p={basketTex()} z={-0.0012} far={far} /></group>}",
                  "            {basket && <group rotation={[0, 0, comp + p.swing]}><Part p={basketTex()} z={-0.0012} far={far} /></group>}\n            {node && <group rotation={[0, 0, comp]}>{node}</group>}", 1)
    s = s.replace("{arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false)}", "{arm(p.aL, sg, shx[0], Z.aL, side, p.stL, p.hL, false, c.handL)}", 1)
    s = s.replace("{arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket)}", "{arm(p.aR, 1, shx[1], Z.aR, false, p.stR, p.hR, !!c.basket, c.handR)}", 1)
    assert s.count('c.handL') == 1 and s.count('c.handR') == 1 and '{node &&' in s
    open(p, 'w').write(s); print('hand props patched')
