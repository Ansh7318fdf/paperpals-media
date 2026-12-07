import sys; sys.path.insert(0, "/home/claude/hp_build")
from common import *
D = sys.argv[1]; S, st, at = setup(D)
G = lambda **k: {"type": "creature", "kind": "gshark", "bob": 6, **k}
ICE = ('<g opacity=".95">' + ''.join(f'<path d="M{x},140 L{x+20},{120-h} L{x+w-30},{118-h} L{x+w},140 Z" fill="#eaf6fb" stroke="#14171a" stroke-width="4"/>'
       f'<path d="M{x+10},140 L{x+w-10},140 L{x+w-40},{140+h*2} L{x+30},{140+h*2} Z" fill="#bfe6f4" opacity=".55"/>'
       for x, w, h in ((600, 220, 18), (850, 160, 10), (1040, 260, 22))) + '</g>')
RULER = ('<g transform="translate(960 300) scale(.9)"><rect x="-260" y="-40" width="520" height="80" rx="10" fill="#f2e35b" stroke="#14171a" stroke-width="5"/>'
         + ''.join(f'<line x1="{-240+i*48}" y1="-40" x2="{-240+i*48}" y2="{-10 if i%5 else 5}" stroke="#14171a" stroke-width="4"/>' for i in range(11))
         + '<text x="-240" y="30" font-family="Poppins" font-weight="800" font-size="24" fill="#14171a">0</text><text x="200" y="30" font-family="Poppins" font-weight="800" font-size="24" fill="#14171a">10 cm</text></g>')
GROW = '<rect x="744" y="264" width="44" height="16" rx="6" fill="#e5383b" stroke="#14171a" stroke-width="3"/>'
def timeline(mark):
    s = '<g><line x1="720" y1="440" x2="1200" y2="440" stroke="#eef2f3" stroke-width="8" stroke-linecap="round"/>'
    for i, lab in enumerate(("0", "100", "200", "300", "400")):
        x = 720 + i * 120; s += f'<line x1="{x}" y1="420" x2="{x}" y2="460" stroke="#eef2f3" stroke-width="6"/><text x="{x}" y="500" font-family="Poppins" font-weight="800" font-size="26" fill="#eef2f3" text-anchor="middle">{lab}</text>'
    s += '<text x="960" y="380" font-family="Poppins" font-weight="800" font-size="28" fill="#bfe6f4" text-anchor="middle">AGE (YEARS)</text></g>'
    return s
PIN = '<g><circle cx="900" cy="440" r="20" fill="#f5a623" stroke="#14171a" stroke-width="5"/><text x="900" y="580" font-family="Poppins" font-weight="800" font-size="30" fill="#f5a623" text-anchor="middle">~150</text></g>'
SHIP = ('<g transform="translate(960 250) rotate(-14)"><path d="M-250,0 L250,0 L220,70 L-230,70 Z" fill="#1d2228" stroke="#14171a" stroke-width="5"/>'
        '<rect x="-250" y="-6" width="500" height="10" fill="#eef2f3"/><rect x="-200" y="-40" width="390" height="36" fill="#eef2f3" stroke="#14171a" stroke-width="4"/>'
        + ''.join(f'<rect x="{x}" y="-110" width="38" height="72" fill="#f5a623" stroke="#14171a" stroke-width="4"/><rect x="{x}" y="-110" width="38" height="16" fill="#14171a"/>' for x in (-150, -60, 30, 120))
        + '</g>')
EYE = '<g><circle cx="960" cy="430" r="120" fill="#bfe3dc" stroke="#14171a" stroke-width="8"/><circle cx="960" cy="430" r="62" fill="#8fe3ff" opacity=".8"/><circle cx="960" cy="430" r="30" fill="#1a1d1f"/><circle cx="940" cy="410" r="12" fill="#fff"/></g>'
shots = [
 # 0 hook: shark glides in under dark water
 {"bg": {"depth": .6, "rays": True}, "camera": {"zoomFrom": 1, "zoomTo": 1.2, "x": 960, "y": 430}, "fadeIn": .25,
  "elements": [G(x=1150, y=430, scale=.95, flip=True, swim={"vx": -40}, t0=-1),
               {"type": "school", "x": 900, "y": 230, "w": 300, "h": 90, "count": 6, "scale": .13, "swim": {"vx": 60}, "t0": at(0, .1)},
               {"type": "tag", "text": "BORN BEFORE 1776?", "x": 700, "y": 160, "size": 28, "t0": at(0, .3)},
               cap("Older than", 650, at(0, .45), 52), cap("the *USA*?", 730, at(0, .72), 72)]},
 # 1 arctic ice above
 {"bg": {"depth": .35, "surface": True}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 380},
  "elements": [{"type": "svg", "markup": ICE, "t0": 0, "fade": .2, "layer": "world"},
               G(x=760, y=470, scale=.8, swim={"vx": 55}, t0=at(1, .05)),
               cap("Greenland *shark*", 690, at(1, .2), 56),
               {"type": "pill", "text": "Freezing Arctic waters", "x": 720, "y": 780, "w": 480, "size": 26, "check": True, "t0": at(1, .65)}]},
 # 2 growth ruler
 {"bg": {"depth": .45}, "camera": {"zoomFrom": 1, "zoomTo": 1.08, "x": 960, "y": 420},
  "elements": [{"type": "svg", "markup": RULER, "t0": at(2, .05), "fade": .25},
               {"type": "svg", "markup": GROW, "t0": at(2, .45), "fade": .15},
               {"type": "circle", "x": 766, "y": 272, "rx": 52, "ry": 42, "t0": at(2, .6)},
               {"type": "bignumber", "from": 0, "to": 1, "prefix": "<", "suffix": " cm", "x": 960, "y": 520, "size": 110, "t0": at(2, .3), "dur": .6},
               cap("per *year*", 650, at(2, .7), 54),
               G(x=1150, y=760, scale=.45, flip=True, swim={"vx": -30})]},
 # 3 speed: you walk faster
 {"bg": {"depth": .5, "seabed": "sand"}, "camera": {"zoomFrom": 1, "zoomTo": 1, "x": 960, "y": 450, "panX": 60},
  "elements": [G(x=760, y=270, scale=.6, swim={"vx": 22}),
               {"type": "creature", "kind": "diver", "x": 640, "y": 400, "scale": .5, "swim": {"vx": 160}, "t0": at(3, .55)},
               {"type": "meter", "x": 700, "y": 680, "w": 520, "value": .3, "number": 3, "unit": "km/h", "title": "Shark top speed", "sub": "you walk ~5 km/h", "t0": at(3, .1), "dur": 1.2},
               {"type": "pill", "text": "Slower than you walk", "x": 720, "y": 150, "w": 480, "size": 26, "tone": "red", "t0": at(3, .7)}]},
 # 4 eye lens
 {"bg": {"depth": .65, "rays": False, "spotlight": {"x": 960, "w": 380}}, "camera": {"zoomFrom": 1.25, "zoomTo": 1.05, "x": 960, "y": 430},
  "elements": [G(x=960, y=470, scale=.9, flip=True, swim={"vx": -12}, t1=at(4, .5)),
               {"type": "reticle", "x": 810, "y": 455, "r": 70, "t0": at(4, .25), "t1": at(4, .5)},
               {"type": "svg", "markup": EYE, "t0": at(4, .5), "fade": .2},
               cap("How *old*?", 220, at(4, .05), 60),
               {"type": "pill", "text": "Eye lens dating", "x": 760, "y": 650, "w": 400, "size": 28, "check": True, "t0": at(4, .75)}]},
 # 5 size reveal: 5 m shark looms over a diver
 {"bg": {"depth": .7, "rays": False}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 450},
  "elements": [{"type": "creature", "kind": "diver", "x": 1000, "y": 690, "scale": .75, "bob": 4},
               G(x=1500, y=420, scale=1.3, flip=True, threat=True, moveTo={"x": 980, "y": 420, "dur": 1.4, "t0": 0}, t0=-1),
               {"type": "bracket", "x1": 700, "y1": 250, "x2": 1240, "y2": 250, "label": "5 m", "t0": at(5, .65)},
               cap("*5 meters*", 820, at(5, .7), 64)]},
 # 6 age counter
 {"bg": {"depth": .8, "rays": False, "spotlight": {"x": 960, "w": 340}}, "camera": {"zoomFrom": 1, "zoomTo": 1.18, "x": 960, "y": 420},
  "elements": [G(x=960, y=620, scale=.7, mode="silhouette", swim={"vx": 10}),
               {"type": "school", "x": 1100, "y": 760, "w": 260, "h": 60, "count": 5, "scale": .12, "swim": {"vx": -40}, "flip": True},
               {"type": "bignumber", "from": 0, "to": 272, "suffix": "+", "x": 960, "y": 300, "size": 120, "t0": at(6, .15), "dur": 1.4},
               cap("years old", 410, at(6, .45), 50),
               {"type": "pill", "text": "Maybe ~400 years", "x": 740, "y": 780, "w": 440, "size": 28, "tone": "red", "t0": at(6, .72)}]},
 # 7 record holder
 {"bg": {"depth": .7, "rays": False}, "camera": {"zoomFrom": 1, "zoomTo": 1, "x": 960, "y": 450, "panX": -60},
  "elements": [{"type": "factstack", "x": 720, "y": 560, "w": 500, "size": 26, "gap": 80, "items": [
                   {"text": "Bowhead whale: ~211 yrs", "t0": at(7, .3)}, {"text": "Greenland shark: 272+", "t0": at(7, .65), "tone": "red"}]},
               {"type": "stamp", "text": "RECORD", "x": 960, "y": 260, "size": 52, "color": "#f2e35b", "t0": at(7, .1)},
               cap("with a *backbone*", 420, at(7, .45), 50),
               {"type": "creature", "kind": "whale", "x": 1350, "y": 830, "scale": .45, "flip": True, "swim": {"vx": -80}, "t0": at(7, .3)}]},
 # 8 babies at ~150
 {"bg": {"depth": .75, "rays": False}, "camera": {"zoomFrom": 1.12, "zoomTo": 1, "x": 960, "y": 450},
  "elements": [{"type": "svg", "markup": timeline(0), "t0": at(8, .05), "fade": .25},
               {"type": "svg", "markup": PIN, "t0": at(8, .7), "fade": .15},
               {"type": "circle", "x": 900, "y": 440, "rx": 50, "ry": 50, "t0": at(8, .78)},
               cap("first *babies*", 230, at(8, .35), 56),
               G(x=700, y=720, scale=.45, swim={"vx": 50}, t0=at(8, .2))]},
 # 9 Titanic 1912
 {"bg": {"depth": .55, "surface": True}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 380},
  "elements": [{"type": "svg", "markup": SHIP, "t0": 0, "fade": .25, "layer": "world"},
               {"type": "tag", "text": "1912", "x": 700, "y": 120, "size": 34, "t0": at(9, .3)},
               G(x=1200, y=600, scale=.85, flip=True, swim={"vx": -70}, t0=at(9, .1)),
               {"type": "pill", "text": "Already adults", "x": 760, "y": 790, "w": 400, "size": 28, "check": True, "t0": at(9, .75)}]},
 # 10 threat: still out there, right now
 {"bg": {"depth": 1, "rays": False, "spotlight": {"x": 960, "w": 360}}, "camera": {"zoomFrom": 1, "zoomTo": 1.2, "x": 960, "y": 450},
  "elements": [{"type": "creature", "kind": "sharkFront", "mode": "silhouette", "x": 960, "y": 450, "threat": True, "approach": {"from": .15, "to": .95, "dur": 2.0, "t0": 0}},
               {"type": "school", "x": 960, "y": 220, "w": 400, "h": 80, "count": 6, "scale": .12, "swim": {"vx": 70}, "mode": "silhouette", "t0": at(10, .2)},
               cap("right *now*", 760, at(10, .6), 64)]},
 # 11 question
 {"bg": {"depth": .9, "rays": False, "spotlight": {"x": 960, "w": 340}}, "fadeOut": .7, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 480},
  "elements": [G(x=1150, y=520, scale=.8, flip=True, swim={"vx": -40}, t0=-1),
               {"type": "school", "x": 900, "y": 760, "w": 300, "h": 60, "count": 5, "scale": .13, "swim": {"vx": 40}, "t0": at(11, .3)},
               cap("Live *400 years*?", 280, at(11, .1), 56)]},
]
save(D, shots, st)
