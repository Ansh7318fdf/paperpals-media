import sys; sys.path.insert(0, "/home/claude/hp_build")
from common import *
D = sys.argv[1]; S, st, at = setup(D)
M = lambda **k: {"type": "creature", "kind": "mantis", "bob": 5, **k}
F = 'font-family="Poppins" font-weight="800"'
def club(x, y, s):  # folded club position for a mantis at x,y,scale s
    return x + 168 * s, y + 90 * s
def tip(x, y, s):   # club tip when striking
    return x + 290 * s, y + 22 * s
RULER = (f'<g transform="translate(960 640)"><rect x="-250" y="0" width="500" height="70" rx="10" fill="#f2e35b" stroke="#14171a" stroke-width="5"/>'
         + ''.join(f'<line x1="{-230+i*46}" y1="0" x2="{-230+i*46}" y2="{28 if i%5 else 42}" stroke="#14171a" stroke-width="4"/>' for i in range(11))
         + f'<text x="-230" y="62" {F} font-size="22" fill="#14171a">0</text><text x="186" y="62" {F} font-size="22" fill="#14171a">10 cm</text></g>')
def bubbles(cx, cy, n=7, seed=1, big=1.0):
    import random; r = random.Random(seed); s = ''
    for i in range(n):
        x = cx + r.uniform(-60, 60); y = cy + r.uniform(-50, 50); rr = r.uniform(8, 22) * big
        s += f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rr:.0f}" fill="#dff6ff" fill-opacity=".35" stroke="#eef9ff" stroke-width="4"/><circle cx="{x-rr*.35:.0f}" cy="{y-rr*.35:.0f}" r="{rr*.25:.0f}" fill="#fff"/>'
    return s
def ring(cx, cy, r, col="#fff6c0", w=10): return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{col}" stroke-width="{w}" opacity=".9"/>'
CRAB = ('<g transform="translate(830 720)"><path d="M-70,10 L-120,50 M-60,22 L-100,70 M70,10 L120,50 M60,22 L100,70" stroke="#14171a" stroke-width="9" stroke-linecap="round"/>'
        '<path d="M-70,10 L-120,50 M-60,22 L-100,70 M70,10 L120,50 M60,22 L100,70" stroke="#d9602f" stroke-width="5" stroke-linecap="round"/>'
        '<ellipse rx="90" ry="55" fill="#d9602f" stroke="#14171a" stroke-width="5"/><path d="M-80,-20 L-120,-70" stroke="#14171a" stroke-width="12"/><circle cx="-125" cy="-80" r="24" fill="#e57a46" stroke="#14171a" stroke-width="5"/>'
        '<path d="M80,-20 L120,-70" stroke="#14171a" stroke-width="12"/><circle cx="125" cy="-80" r="24" fill="#e57a46" stroke="#14171a" stroke-width="5"/>'
        '<circle cx="-22" cy="-52" r="9" fill="#fff" stroke="#14171a" stroke-width="3"/><circle cx="22" cy="-52" r="9" fill="#fff" stroke="#14171a" stroke-width="3"/><circle cx="-22" cy="-52" r="4" fill="#14171a"/><circle cx="22" cy="-52" r="4" fill="#14171a"/></g>')
SNAIL = ('<g transform="translate(1110 740)"><path d="M-80,30 C-80,10 40,10 90,30 Z" fill="#e8d3a8" stroke="#14171a" stroke-width="5"/>'
         '<circle cx="0" cy="-20" r="58" fill="#c8a06a" stroke="#14171a" stroke-width="5"/><path d="M0,-20 m-40,0 a40,40 0 1,1 40,40 a28,28 0 1,1 -26,-30 a14,14 0 1,1 16,14" fill="none" stroke="#7d5a30" stroke-width="6"/></g>')
def cracks(cx, cy, s=1.0):
    return f'<g transform="translate({cx} {cy}) scale({s})" stroke="#14171a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M0,0 L-30,-24 L-44,-60 M0,0 L34,-14 L60,-40 M0,0 L10,36 L-6,64 M0,0 L-40,18 L-70,24"/></g>'
TANK = ('<g><rect x="720" y="230" width="480" height="470" rx="10" fill="#8fe3ff" fill-opacity=".12" stroke="#bfe6f4" stroke-width="10"/>'
        '<rect x="700" y="690" width="520" height="34" rx="6" fill="#3b444b" stroke="#14171a" stroke-width="5"/><path d="M740,260 L800,260 M740,280 L770,280" stroke="#fff" stroke-width="6" opacity=".6"/>'
        '<path d="M724,640 C800,630 900,650 1196,636 L1196,690 L724,690 Z" fill="#d9c48f" stroke="#14171a" stroke-width="4"/></g>')
GLASS_CRACK = '<g stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"><path d="M1196,470 L1150,430 L1120,360 M1196,470 L1140,480 L1090,470 M1196,470 L1160,520 L1150,590 M1196,470 L1130,450 L1080,410 M1150,430 L1170,390"/></g>'
SHOT1C = club(960, 520, .45)
shots = [
 # 0 hook: punch on the reef
 {"bg": {"depth": .1, "sun": {"x": 960, "y": 120, "r": 360}, "seabed": "sand"}, "camera": {"zoomFrom": 1, "zoomTo": 1.12, "x": 960, "y": 540}, "fadeIn": .25,
  "elements": [M(x=900, y=600, scale=.8, strikes=[at(0, .55), at(0, .8)], t0=-1),
               {"type": "school", "x": 1050, "y": 260, "w": 300, "h": 90, "count": 6, "scale": .13, "swim": {"vx": -70}, "flip": True, "t0": at(0, .1)},
               {"type": "tag", "text": "ANIMAL RECORD", "x": 700, "y": 150, "size": 28, "t0": at(0, .25)},
               cap("fastest *punch*", 330, at(0, .5), 62)]},
 # 1 size with a ruler
 {"bg": {"depth": .2, "seabed": "sand"}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 520},
  "elements": [M(x=930, y=520, scale=.85, swim={"vx": 8}),
               {"type": "svg", "markup": RULER, "t0": at(1, .45), "fade": .25},
               {"type": "pill", "text": "Mantis shrimp", "x": 760, "y": 200, "w": 400, "size": 28, "check": True, "t0": at(1, .1)},
               {"type": "bracket", "x1": 730, "y1": 400, "x2": 1190, "y2": 400, "label": "~10 cm", "t0": at(1, .7)}]},
 # 2 folded clubs
 {"bg": {"depth": .3, "rays": False, "spotlight": {"x": 960, "w": 440}}, "camera": {"zoomFrom": 1, "zoomTo": 1, "x": 960, "y": 480, "panX": 50},
  "elements": [M(x=870, y=470, scale=.9, strikes=[at(2, .9)]),
               {"type": "reticle", "x": club(870, 470, .9)[0], "y": club(870, 470, .9)[1], "r": 60, "t0": at(2, .2)},
               cap("*spring-loaded*", 250, at(2, .3), 50),
               {"type": "pill", "text": "Folded like a pocket knife", "x": 700, "y": 700, "w": 520, "size": 26, "t0": at(2, .6)}]},
 # 3 club speed meter
 {"bg": {"depth": .25, "seabed": "sand"}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 420},
  "elements": [M(x=920, y=330, scale=.65, strikes=[at(3, .4), at(3, .75)]),
               {"type": "meter", "x": 700, "y": 640, "w": 520, "value": .8, "number": 80, "unit": "km/h", "title": "Club speed", "sub": "about 50 mph", "t0": at(3, .2), "dur": 1.2},
               {"type": "school", "x": 1100, "y": 180, "w": 220, "h": 60, "count": 4, "scale": .12, "swim": {"vx": -120}, "flip": True, "t0": at(3, .5)}]},
 # 4 time: under 3 ms
 {"bg": {"depth": .35}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 450},
  "elements": [{"type": "bignumber", "from": 9, "to": 3, "prefix": "<", "suffix": " ms", "x": 960, "y": 330, "size": 120, "t0": at(4, .1), "dur": .8},
               cap("faster than a *blink*", 470, at(4, .55), 52),
               M(x=860, y=700, scale=.55, strikes=[at(4, .4)], t0=at(4, .05))]},
 # 5 g-force comparison
 {"bg": {"depth": .4}, "camera": {"zoomFrom": 1, "zoomTo": 1, "x": 960, "y": 450, "panX": -50},
  "elements": [{"type": "bignumber", "from": 0, "to": 10000, "suffix": " g", "x": 960, "y": 280, "size": 110, "t0": at(5, .05), "dur": 1.2},
               {"type": "factstack", "x": 720, "y": 470, "w": 500, "size": 26, "gap": 80, "items": [
                   {"text": "Space shuttle: ~3 g", "t0": at(5, .45)}, {"text": "Mantis club: 10,000 g", "t0": at(5, .75), "tone": "red"}]},
               M(x=1250, y=740, scale=.45, flip=True, swim={"vx": -60}, t0=at(5, .2))]},
 # 6 water boils into bubbles
 {"bg": {"depth": .5, "rays": False, "spotlight": {"x": 960, "w": 420}}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 470},
  "elements": [M(x=840, y=470, scale=.75, strikes=[at(6, .15), at(6, .7)]),
               {"type": "svg", "markup": bubbles(*tip(840, 470, .75), 6, 1), "t0": at(6, .2), "fade": .15, "layer": "world"},
               {"type": "svg", "markup": bubbles(*tip(840, 470, .75), 8, 2, 1.3), "t0": at(6, .45), "fade": .15, "layer": "world"},
               cap("water *boils*", 250, at(6, .5), 62),
               {"type": "pill", "text": "Cavitation bubbles", "x": 740, "y": 740, "w": 440, "size": 28, "t0": at(6, .8)}]},
 # 7 bubble collapse: second hit
 {"bg": {"mode": "black", "spotlight": {"x": 960, "w": 380}}, "camera": {"zoomFrom": 1.2, "zoomTo": 1, "x": 960, "y": 400},
  "elements": [{"type": "svg", "markup": bubbles(960, 380, 7, 3, 1.4), "t0": 0, "t1": at(7, .2), "fade": .1},
               {"type": "rect", "x": 0, "y": 0, "w": 1920, "h": 1080, "fill": "#fff6c0", "opacity": .5, "t0": at(7, .2), "t1": at(7, .24), "fade": .05},
               {"type": "svg", "markup": ring(960, 380, 60), "t0": at(7, .2), "t1": at(7, .3), "fade": .05},
               {"type": "svg", "markup": ring(960, 380, 140, w=8), "t0": at(7, .27), "t1": at(7, .38), "fade": .05},
               {"type": "svg", "markup": ring(960, 380, 230, "#f5a623", 6), "t0": at(7, .34), "t1": at(7, .48), "fade": .05},
               cap("hits *again*", 170, at(7, .3), 60),
               {"type": "factstack", "x": 760, "y": 600, "w": 400, "size": 28, "gap": 76, "items": [
                   {"text": "Heat", "t0": at(7, .6)}, {"text": "Light", "t0": at(7, .72)}, {"text": "Sound", "t0": at(7, .85), "tone": "red"}]}]},
 # 8 THREAT: shells crack
 {"bg": {"depth": .3, "seabed": "sand"}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 520},
  "elements": [M(x=900, y=360, scale=.4, threat=True, approach={"from": .4, "to": .75, "dur": 1.0, "t0": 0}, strikes=[at(8, .2), at(8, .65)]),
               {"type": "svg", "markup": CRAB, "t0": -1, "layer": "world"}, {"type": "svg", "markup": SNAIL, "t0": -1, "layer": "world"},
               {"type": "svg", "markup": cracks(830, 700), "t0": at(8, .25), "fade": .08, "layer": "world"},
               {"type": "svg", "markup": cracks(1110, 730, .9), "t0": at(8, .7), "fade": .08, "layer": "world"},
               {"type": "stamp", "text": "CRACK!", "x": 960, "y": 170, "size": 52, "color": "#e5383b", "t0": at(8, .3)}]},
 # 9 aquarium glass
 {"bg": {"depth": .2, "rays": False}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 470},
  "elements": [{"type": "svg", "markup": TANK, "t0": -1},
               M(x=920, y=470, scale=.55, strikes=[at(9, .5)]),
               {"type": "svg", "markup": GLASS_CRACK, "t0": at(9, .55), "fade": .06},
               {"type": "tag", "text": "TRUE STORY", "x": 700, "y": 150, "size": 30, "t0": at(9, .1)},
               {"type": "stamp", "text": "SMASHED", "x": 960, "y": 820, "size": 50, "color": "#e5383b", "t0": at(9, .68)}]},
 # 10 club wears out -> new one
 {"bg": {"depth": .35, "spotlight": {"x": 960, "w": 420}}, "camera": {"zoomFrom": 1, "zoomTo": 1.18, "x": club(820, 450, 1.1)[0], "y": 470},
  "elements": [M(x=820, y=450, scale=1.1, strikes=[at(10, .05)]),
               {"type": "circle", "x": club(820, 450, 1.1)[0], "y": club(820, 450, 1.1)[1], "rx": 70, "ry": 60, "t0": at(10, .3)},
               cap("worn *out*", 230, at(10, .2), 60),
               {"type": "pill", "text": "New club every few months", "x": 700, "y": 760, "w": 520, "size": 26, "check": True, "t0": at(10, .7)}]},
 # 11 question
 {"bg": {"depth": .3, "seabed": "sand", "spotlight": {"x": 960, "w": 400}}, "fadeOut": .7, "camera": {"zoomFrom": 1.12, "zoomTo": 1, "x": 960, "y": 500},
  "elements": [M(x=880, y=560, scale=.75, strikes=[at(11, .75)], t0=-1),
               {"type": "school", "x": 980, "y": 800, "w": 300, "h": 60, "count": 5, "scale": .13, "swim": {"vx": 40}, "t0": at(11, .3)},
               cap("Keep one as a *pet*?", 280, at(11, .1), 54)]},
]
save(D, shots, st)
