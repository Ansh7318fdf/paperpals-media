import math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S=1600; C=S/2; R=470
def radial(c0,c1,cx,cy,r,size=S):
    y,x=np.mgrid[0:size,0:size]; d=np.clip(np.hypot(x-cx,y-cy)/r,0,1)[...,None]
    return Image.fromarray((np.array(c0)*(1-d)+np.array(c1)*d).astype(np.uint8))
bg=radial((18,62,88),(4,10,18),C,C*0.9,S*0.62).convert("RGBA")
# soft glow behind planet
glow=Image.new("RGBA",(S,S),(0,0,0,0)); ImageDraw.Draw(glow).ellipse((C-R-60,C-R-60,C+R+60,C+R+60),fill=(80,190,230,110))
bg.alpha_composite(glow.filter(ImageFilter.GaussianBlur(70)))
# orbit ring (back half)
def ring(front):
    L=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(L)
    box=(C-R*1.55,C-R*0.42,C+R*1.55,C+R*0.42)
    d.arc(box,0 if front else 180,180 if front else 360,fill=(255,196,40,255),width=26)
    d.arc((box[0]+40,box[1]+14,box[2]-40,box[3]-14),0 if front else 180,180 if front else 360,fill=(255,226,120,160),width=8)
    return L.rotate(-18,resample=Image.BICUBIC,center=(C,C))
bg.alpha_composite(ring(False))
# planet body
P=Image.new("RGBA",(S,S),(0,0,0,0)); y,x=np.mgrid[0:S,0:S]
k=np.clip((y-(C-R))/(2*R),0,1)
sea_y=C-R*0.18
top=np.array((130,214,240)); mid=np.array((34,140,184)); deep=np.array((6,30,48))
col=np.where((y<sea_y)[...,None], top*(1-k[...,None]*0.6)+mid*(k[...,None]*0.6), mid*(1-((y-sea_y)/(C+R-sea_y)).clip(0,1)[...,None])+deep*((y-sea_y)/(C+R-sea_y)).clip(0,1)[...,None])
P=Image.fromarray(np.dstack([col.astype(np.uint8),np.full((S,S),255,np.uint8)]),"RGBA")
d=ImageDraw.Draw(P)
# wave line + light rays underwater
pts=[(x_, sea_y+14*math.sin(x_/55)) for x_ in range(int(C-R),int(C+R)+10,8)]
d.polygon(pts+[(C+R,C+R),(C-R,C+R)],fill=None)
d.line(pts,fill=(230,248,255),width=10)
rays=Image.new("RGBA",(S,S),(0,0,0,0)); rd=ImageDraw.Draw(rays)
for i,xx in enumerate((C-260,C-90,C+80,C+250)):
    rd.polygon([(xx-30,sea_y),(xx+40,sea_y),(xx+150,C+R),(xx+20,C+R)],fill=(200,240,255,38))
P.alpha_composite(rays.filter(ImageFilter.GaussianBlur(14)))
# island silhouette above water
d.polygon([(C+120,sea_y+4),(C+190,sea_y-70),(C+235,sea_y-40),(C+300,sea_y-95),(C+380,sea_y+4)],fill=(36,92,74))
# whale silhouette (sperm whale) + gold bubbles
wh=[(182,-8),(186,-46),(150,-56),(60,-54),(-110,-36),(-160,-26),(-190,-10),(-202,0),(-250,-30),(-240,0),(-250,30),(-202,0),(-190,10),(-160,22),(-110,30),(60,50),(150,54),(186,42),(182,8)]
sc=1.35; wx,wy=C-10,C+R*0.42
d.polygon([(wx+px*sc,wy+py*sc) for px,py in wh],fill=(5,16,26))
for bx,by,br in ((C+235,C+R*0.2,14),(C+262,C+R*0.08,9),(C+250,C-R*0.02,6)):
    d.ellipse((bx-br,by-br,bx+br,by+br),fill=(255,196,40))
# sphere shading: highlight top-left, shadow bottom-right
sh=radial((255,255,255),(0,0,0),C-R*0.45,C-R*0.5,R*1.6)
a=np.array(sh.convert("L")).astype(float)/255
lit=np.array(P).astype(float); lit[...,:3]=lit[...,:3]*(0.55+0.6*a[...,None]); lit=np.clip(lit,0,255)
P=Image.fromarray(lit.astype(np.uint8),"RGBA")
m=Image.new("L",(S,S),0); ImageDraw.Draw(m).ellipse((C-R,C-R,C+R,C+R),fill=255)
planet=Image.new("RGBA",(S,S),(0,0,0,0)); planet.paste(P,(0,0),m)
bg.alpha_composite(planet)
ImageDraw.Draw(bg).ellipse((C-R,C-R,C+R,C+R),outline=(10,22,32),width=10)
# rim light
rim=Image.new("RGBA",(S,S),(0,0,0,0)); ImageDraw.Draw(rim).arc((C-R+8,C-R+8,C+R-8,C+R-8),200,290,fill=(220,250,255,200),width=12)
bg.alpha_composite(rim.filter(ImageFilter.GaussianBlur(3)))
bg.alpha_composite(ring(True))
out=bg.convert("RGB").resize((800,800),Image.LANCZOS); out.save("dp_final.jpg",quality=95)
c=Image.new("RGB",(820,420),"white"); mm=Image.new("L",(400,400),0); ImageDraw.Draw(mm).ellipse((0,0,400,400),fill=255)
c.paste(out.resize((400,400)),(0,10),mm); c.paste(out.resize((110,110)),(450,10)); c.paste(out.resize((40,40)),(600,10)); c.save("dp_check.jpg")
