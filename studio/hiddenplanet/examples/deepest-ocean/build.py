import json
T = json.load(open("timing.json")); S = T["segs"]; END = T["total"] + .2
st = [s["t0"] for s in S] + [END]; st[0] = 0
def at(i, frac):   # time inside shot i at fraction of its spoken line
    s = S[i]; return round(s["t0"] + (s["t1"] - s["t0"]) * frac - st[i], 2)
CX = 960
def cap(text, y, t0, size=58, **k): return {"type": "caption", "text": text, "x": CX, "y": y, "size": size, "t0": t0, **k}
MOUNT = ('<polygon points="700,760 960,266 1220,760" fill="#4a5560" stroke="#14171a" stroke-width="4"/>'
         '<polygon points="960,266 905,370 935,355 960,385 990,350 1015,370" fill="#eef2f3" stroke="#14171a" stroke-width="3"/>'
         '<rect x="640" y="146" width="640" height="6" fill="#bfe6f4" opacity=".8"/>'
         '<text x="690" y="135" font-family="Poppins" font-weight="800" font-size="26" fill="#bfe6f4">SURFACE</text>'
         '<rect x="640" y="760" width="640" height="4" fill="#f5a623" opacity=".8"/>'
         '<text x="690" y="800" font-family="Poppins" font-weight="800" font-size="26" fill="#f5a623">10,935 m</text>'
         '<text x="960" y="560" font-family="Poppins" font-weight="800" font-size="30" fill="#eef2f3" text-anchor="middle">EVEREST</text>'
         '<text x="960" y="596" font-family="Poppins" font-weight="500" font-size="22" fill="#eef2f3" opacity=".7" text-anchor="middle">8,849 m</text>')
ARROWS = ''.join(f'<g transform="translate(960 430) rotate({a})"><path d="M0,-260 L0,-170 M-26,-200 L0,-168 L26,-200" fill="none" stroke="#e5383b" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>' for a in (0, 90, 180, 270, 45, 135, 225, 315))
def bottle(s): return (f'<g transform="translate(960 430) scale({s})"><rect x="-55" y="-120" width="110" height="230" rx="34" fill="#bfe6f4" opacity=".55" stroke="#14171a" stroke-width="5"/>'
                       f'<rect x="-24" y="-170" width="48" height="56" rx="8" fill="#bfe6f4" opacity=".55" stroke="#14171a" stroke-width="5"/><rect x="-28" y="-190" width="56" height="24" rx="6" fill="#f5a623" stroke="#14171a" stroke-width="4"/></g>')
PEA = '<circle cx="960" cy="440" r="16" fill="#7dcf5a" stroke="#14171a" stroke-width="4"/><circle cx="955" cy="435" r="5" fill="#c9f0b4"/>'
shots = [
 {"bg": {"depth": 0, "surface": True, "sun": {"x": 960, "y": 120, "r": 420}}, "camera": {"zoomFrom": 1, "zoomTo": 1.08, "x": 960, "y": 320}, "fadeIn": .3,
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 300, "scale": .85, "bob": 1},
               cap("This is *you*", 640, at(0, .1), 70)]},
 {"bg": {"depth": .15, "surface": True},
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 230, "scale": .8, "rotate": 35, "moveTo": {"x": 960, "y": 520, "dur": 2.4, "t0": 0}},
               cap("the *deepest* point", 760, at(1, .45), 54)]},
 {"bg": {"depth": .55}, "camera": {"zoomFrom": 1, "zoomTo": 1.12, "x": 960, "y": 450},
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 470, "scale": .7, "rotate": 35, "swim": {"vx": 0, "vy": 18}},
               {"type": "bignumber", "from": 0, "to": 200, "suffix": " m", "x": 960, "y": 280, "size": 120, "t0": at(2, .15), "dur": 1.2},
               {"type": "pill", "text": "Sunlight ends", "x": 760, "y": 690, "w": 400, "size": 28, "t0": at(2, .75), "tone": "red"}]},
 {"bg": {"depth": .75, "rays": False},
  "elements": [{"type": "creature", "kind": "whale", "mode": "silhouette", "x": 1500, "y": 330, "scale": .55, "flip": True, "swim": {"vx": -260}, "t0": at(3, .3)},
               {"type": "creature", "kind": "diver", "x": 960, "y": 520, "scale": .6, "rotate": 35, "swim": {"vx": 0, "vy": 14}},
               {"type": "factstack", "x": 720, "y": 650, "w": 480, "size": 26, "gap": 76, "items": [
                   {"text": "Whales: ~2 km", "t0": at(3, .45)}, {"text": "Titanic: ~3.8 km", "t0": at(3, .78)}]}]},
 {"bg": {"depth": .95, "rays": False, "seabed": "dark", "spotlight": {"x": 960, "w": 360}},
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 300, "scale": .7, "rotate": 30, "moveTo": {"x": 960, "y": 620, "dur": 2.4, "t0": 0}},
               {"type": "bignumber", "from": 0, "to": 10935, "suffix": " m", "x": 960, "y": 300, "size": 96, "t0": at(4, .05), "dur": 2.0}]},
 {"bg": {"depth": 1, "rays": False, "seabed": "dark", "spotlight": {"x": 960, "w": 360}}, "camera": {"zoomFrom": 1.1, "zoomTo": 1.2, "x": 960, "y": 620},
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 640, "scale": .7, "rotate": 10},
               {"type": "stamp", "text": "Challenger Deep", "x": 960, "y": 330, "size": 40, "color": "#f2e35b", "t0": at(5, .2)}]},
 {"bg": {"depth": .9, "rays": False},
  "elements": [{"type": "svg", "markup": MOUNT, "t0": 0, "fade": .3},
               {"type": "bracket", "x1": 1180, "y1": 152, "x2": 1180, "y2": 266, "label": "2 km", "t0": at(6, .62)},
               {"type": "circle", "x": 960, "y": 266, "rx": 60, "ry": 50, "t0": at(6, .5)}]},
 {"bg": {"depth": 1, "rays": False},
  "elements": [{"type": "meter", "x": 700, "y": 520, "w": 520, "value": .98, "number": 1071, "unit": "x", "title": "Pressure", "sub": "vs. the surface", "t0": at(7, .3), "dur": 2.0}]},
 {"bg": {"depth": 1, "rays": False, "spotlight": {"x": 960, "w": 300}}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 430},
  "elements": [{"type": "creature", "kind": "diver", "x": 960, "y": 430, "scale": .7},
               {"type": "svg", "markup": ARROWS, "t0": at(8, .15), "fade": .25},
               {"type": "pill", "text": "8 tons per square inch", "x": 700, "y": 720, "w": 520, "size": 26, "tone": "red", "t0": at(8, .45)}]},
 {"bg": {"depth": 1, "rays": False},
  "elements": [{"type": "svg", "markup": bottle(1), "t0": 0, "t1": at(9, .55), "fade": .15},
               {"type": "svg", "markup": bottle(.55), "t0": at(9, .55), "t1": at(9, .72), "fade": .1},
               {"type": "svg", "markup": bottle(.25), "t0": at(9, .72), "t1": at(9, .85), "fade": .1},
               {"type": "svg", "markup": PEA, "t0": at(9, .85), "fade": .1},
               {"type": "circle", "x": 960, "y": 440, "rx": 55, "ry": 55, "t0": at(9, .9)},
               cap("the size of a *pea*", 720, at(9, .75), 54)]},
 {"bg": {"mode": "sonar"},
  "elements": [{"type": "sonar", "x": 960, "y": 560, "r": 300, "t0": 0, "blips": [{"x": 960, "y": 380, "label": "LIFE", "t": at(10, .7)}]},
               {"type": "creature", "kind": "fish", "mode": "sonar", "x": 960, "y": 420, "scale": .35, "t0": at(10, .7)},
               cap("something *lives* here", 780, at(10, .55), 50)]},
 {"bg": {"depth": 1, "rays": False, "spotlight": {"x": 960, "w": 300}, "seabed": "dark"}, "fadeOut": .7, "camera": {"zoomFrom": 1, "zoomTo": 1.12, "x": 960, "y": 520},
  "elements": [{"type": "creature", "kind": "diver", "mode": "silhouette", "x": 960, "y": 560, "scale": .6},
               cap("Would *you* go?", 340, at(11, .05), 54)]},
]
for i, sh in enumerate(shots): sh["start"] = round(st[i], 3); sh["end"] = round(st[i + 1], 3)
json.dump({"preset": "ink", "width": 1920, "height": 1080, "fps": 30, "grain": .04, "shots": shots}, open("scene.json", "w"), indent=1)
print("ok", END)
