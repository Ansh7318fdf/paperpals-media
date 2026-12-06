import json
def setup(d):
    T = json.load(open(f"{d}/timing.json")); S = T["segs"]; END = T["total"] + .2
    st = [s["t0"] for s in S] + [END]; st[0] = 0
    def at(i, frac):
        s = S[i]; return round(max(0, s["t0"] + (s["t1"] - s["t0"]) * frac - st[i]), 2)
    return S, st, at
CX = 960
def cap(text, y, t0, size=58, **k): return {"type": "caption", "text": text, "x": CX, "y": y, "size": size, "t0": t0, **k}
def save(d, shots, st):
    for i, sh in enumerate(shots): sh["start"] = round(st[i], 3); sh["end"] = round(st[i + 1], 3)
    json.dump({"preset": "ink", "width": 1920, "height": 1080, "fps": 30, "grain": .04, "shots": shots}, open(f"{d}/scene.json", "w"), indent=1)
    print("shots", len(shots), "end", st[-1])
def rings(x, y, n=3, col="#8fe3ff"):
    return ''.join(f'<circle cx="{x}" cy="{y}" r="{40+i*45}" fill="none" stroke="{col}" stroke-width="{7-i*2}" opacity="{.9-i*.25}"/>' for i in range(n))
