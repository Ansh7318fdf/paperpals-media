import sys; sys.path.insert(0, "/home/claude/hp_build")
from common import *
D = sys.argv[1]; S, st, at = setup(D)
J = lambda **k: {"type": "creature", "kind": "jelly", "bob": 10, **k}
NAIL = ('<g transform="translate(1080 470)"><rect x="-70" y="-200" width="140" height="420" rx="70" fill="#e8b89a" stroke="#14171a" stroke-width="5"/>'
        '<rect x="-48" y="-180" width="96" height="120" rx="40" fill="#f6dccd" stroke="#14171a" stroke-width="4"/>'
        '<text x="0" y="250" font-family="Poppins" font-weight="800" font-size="26" fill="#eef2f3" text-anchor="middle">PINKY NAIL</text></g>')
def cell(x, y, label, col):
    return (f'<g transform="translate({x} {y})"><circle r="90" fill="{col}" stroke="#14171a" stroke-width="5"/><circle r="26" fill="#14171a" opacity=".55"/>'
            f'<text y="140" font-family="Poppins" font-weight="800" font-size="30" fill="#eef2f3" text-anchor="middle">{label}</text></g>')
ARROW = '<path d="M900,470 L1010,470 M985,445 L1012,470 L985,495" fill="none" stroke="#f5a623" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
DNA = ''.join(f'<circle cx="{820+i*40}" cy="{430+(28 if i%2 else -28)}" r="9" fill="#8fe3ff"/>' for i in range(8))
shots = [
 {"bg": {"depth": .35, "sun": {"x": 960, "y": 150, "r": 360}}, "camera": {"zoomFrom": 1, "zoomTo": 1.18, "x": 960, "y": 420}, "fadeIn": .25,
  "elements": [J(x=960, y=400, scale=1.1),
               {"type": "school", "x": 1250, "y": 250, "w": 200, "h": 80, "count": 5, "scale": .15, "swim": {"vx": -90}, "flip": True, "t0": at(0, .2)},
               cap("Never dies of", 690, at(0, .35), 50), cap("*old age*?", 765, at(0, .6), 72)]},
 {"bg": {"depth": .4}, "camera": {"zoomFrom": 1.1, "zoomTo": 1, "x": 960, "y": 450},
  "elements": [{"type": "svg", "markup": NAIL, "t0": at(1, .15), "fade": .3},
               J(x=840, y=330, scale=.28, t0=0),
               {"type": "circle", "x": 840, "y": 340, "rx": 60, "ry": 60, "t0": at(1, .35)},
               {"type": "pill", "text": "About 4.5 mm", "x": 700, "y": 780, "w": 420, "size": 30, "tone": "red", "t0": at(1, .65)}]},
 {"bg": {"depth": .55}, "camera": {"zoomFrom": 1, "zoomTo": 1.1, "x": 960, "y": 450},
  "elements": [J(x=960, y=250, scale=.55, opacity=.8),
               {"type": "factstack", "x": 720, "y": 470, "w": 480, "size": 30, "gap": 85, "items": [
                   {"text": "Hurt", "t0": at(2, .1)}, {"text": "Starving", "t0": at(2, .45)}, {"text": "Stressed", "t0": at(2, .8), "tone": "red"}]}]},
 {"bg": {"depth": .6, "spotlight": {"x": 960, "w": 420}}, "camera": {"zoomFrom": 1.2, "zoomTo": 1.05, "x": 960, "y": 440},
  "elements": [J(x=960, y=420, scale=.8),
               {"type": "reticle", "x": 960, "y": 420, "r": 150, "t0": at(3, .2)},
               {"type": "stamp", "text": "REWIND!", "x": 960, "y": 220, "size": 40, "color": "#f2e35b", "t0": at(3, .6)}]},
 {"bg": {"depth": .75, "seabed": "sand", "rays": False}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 600},
  "elements": [J(x=960, y=260, scale=.6, moveTo={"x": 960, "y": 700, "dur": 1.6, "t0": 0}, t1=at(4, .62)),
               {"type": "creature", "kind": "polyp", "x": 960, "y": 860, "scale": 1.1, "t0": at(4, .6)},
               cap("back into a *baby*", 330, at(4, .65), 56),
               {"type": "pill", "text": "Polyp stage", "x": 760, "y": 420, "w": 400, "size": 28, "t0": at(4, .85)}]},
 {"bg": {"depth": .6}, "camera": {"zoomFrom": 1, "zoomTo": 1.1, "x": 960, "y": 470},
  "elements": [{"type": "svg", "markup": cell(800, 470, "MUSCLE", "#c2543f"), "t0": at(5, .5), "fade": .2},
               {"type": "svg", "markup": ARROW, "t0": at(5, .72), "fade": .15},
               {"type": "svg", "markup": cell(1120, 470, "SKIN", "#e8b89a"), "t0": at(5, .85), "fade": .2},
               cap("cells *switch jobs*", 250, at(5, .05), 48)]},
 {"bg": {"depth": .65, "seabed": "sand", "rays": False}, "camera": {"zoomFrom": 1.15, "zoomTo": 1, "x": 960, "y": 560},
  "elements": [{"type": "creature", "kind": "polyp", "x": 960, "y": 860, "scale": 1.1},
               J(x=960, y=690, scale=.2, t0=at(6, .15), moveTo={"x": 960, "y": 380, "dur": 1.3, "t0": at(6, .15)}, approach={"from": .2, "to": .8, "dur": 1.3, "t0": at(6, .15)}),
               cap("grows up *again*", 230, at(6, .4), 56)]},
 {"bg": {"depth": .5}, "camera": {"zoomFrom": 1, "zoomTo": 1.12, "x": 960, "y": 450},
  "elements": [J(x=780, y=560, scale=.5, t0=at(7, .1)), J(x=960, y=420, scale=.6, t0=at(7, .42), phase=1),
               J(x=1140, y=580, scale=.5, t0=at(7, .72), phase=2),
               {"type": "stamp", "text": "AGAIN & AGAIN", "x": 960, "y": 220, "size": 42, "color": "#f2e35b", "t0": at(7, .85)}]},
 {"bg": {"depth": .7, "spotlight": {"x": 960, "w": 400}}, "camera": {"zoomFrom": 1.05, "zoomTo": 1.2, "x": 960, "y": 450},
  "elements": [J(x=960, y=450, scale=.75),
               cap("Really *immortal*?", 230, at(8, .05), 56),
               {"type": "stamp", "text": "NOT QUITE", "x": 960, "y": 760, "size": 48, "color": "#e5383b", "t0": at(8, .75)}]},
 {"bg": {"depth": .7}, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 460},
  "elements": [J(x=1000, y=420, scale=.55, t1=at(9, .75)),
               {"type": "creature", "kind": "fish", "x": 620, "y": 440, "scale": 1.0, "threat": True, "moveTo": {"x": 1000, "y": 430, "dur": .9, "t0": at(9, .3)}},
               cap("!Eaten!", 760, at(9, .8), 76)]},
 {"bg": {"depth": .5}, "camera": {"zoomFrom": 1.1, "zoomTo": 1, "x": 960, "y": 450},
  "elements": [{"type": "doccard", "x": 960, "y": 400, "w": 480, "h": 380, "header": "RESEARCH", "title": "How does\naging work?", "footer": "Turritopsis dohrnii", "rotate": -2, "t0": at(10, .1)},
               {"type": "svg", "markup": DNA, "t1": 0, "t0": at(10, .5), "fade": .3},
               J(x=1100, y=740, scale=.35, t0=at(10, .7))]},
 {"bg": {"depth": .85, "rays": False, "spotlight": {"x": 960, "w": 360}}, "fadeOut": .7, "camera": {"zoomFrom": 1, "zoomTo": 1.15, "x": 960, "y": 500},
  "elements": [J(x=960, y=520, scale=.9, mode="silhouette"),
               {"type": "school", "x": 960, "y": 780, "w": 300, "h": 60, "count": 5, "scale": .14, "swim": {"vx": 40}, "t0": at(11, .3)},
               cap("Would *you* restart?", 280, at(11, .05), 54)]},
]
save(D, shots, st)
