import cairo, math
import render as R
W,H=1080,1920
s=cairo.ImageSurface(cairo.FORMAT_ARGB32,W,H); c=cairo.Context(s)
R.background(c, 0)
c.save(); c.translate(560,1262); c.scale(1.12,1.12); c.translate(-560,-1262)
p=R.pose(.55,0); q=R.pose(.55,0)
R.dashed(c,(q["toe"][0]-30,q["toe"][1]+12),(q["head"][0]+q["u"][0]*40,q["head"][1]+q["u"][1]*40),R.GREEN,8,1)
R.athlete(c,p); R.glow(c,*p["chest"],110,70,R.RED,.9)
c.restore()
# headline
R.text(c,[("PUSH-UP",R.WHITE)],540,330,150,outline=18)
R.text(c,[("YOU'RE DOING IT",R.WHITE)],540,480,78,outline=14)
R.text(c,[("WRONG",R.RED)],540,610,150,outline=18)
R.check(c,540,1380,60,10,0)
R.chip(c,"PERFECT FORM IN 30s",540,1500,R.ORANGE,10,0,52)
s.write_to_png("thumb.png")
