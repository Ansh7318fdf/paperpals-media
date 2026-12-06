"""Music bed + SFX + voice mix: python3 music.py <episode_dir>  (reads timing.json, vo.wav -> mix.wav)
Edit the SFX block per episode: whoosh on every cut is automatic; the stamp thud (shot 5) and sonar pings (shot 10) are examples."""
import sys, numpy as np, json, soundfile as sf
SR=48000; T=json.load(open(sys.argv[1]+"/timing.json")); S=T["segs"]; N=int((T["total"]+.6)*SR); t=np.arange(N)/SR
def hz(m): return 440*2**((m-69)/12)
# deep ambient pad (A minor), slow swell, darker as we sink
pad=np.zeros(N)
for m,a in ((45,.5),(52,.35),(57,.3),(60,.22),(64,.18)):
    for det in (-0.08,0.08): pad+=a*np.sin(2*np.pi*hz(m)*(1+det/100)*t+det*7)
pad*=0.55+0.45*np.sin(2*np.pi*t/9)**2
lp=np.convolve(pad,np.ones(40)/40,'same')
dark=np.clip(t/T["total"],0,1); mus=(pad*(1-dark*.6)+lp*dark*.6)
# heartbeat pulse from the bottom (shot 5) on
hb=np.zeros(N); start=S[min(4,len(S)-1)]["t0"]
for b in np.arange(start,T["total"],0.95):
    for off,amp in ((0,1),(.22,.6)):
        i=int((b+off)*SR); n=int(.25*SR); tt=np.arange(n)/SR
        hb[i:i+n]+=amp*np.sin(2*np.pi*(48+40*np.exp(-tt*25))*tt)*np.exp(-tt*14)
mus=mus/np.abs(mus).max()*.16+hb*.32
# whooshes on cuts, thud on stamp, ping on sonar blip
def add(t0,x):
    i=int(t0*SR); mus[i:i+len(x)]+=x[:N-i]
rng=np.random.default_rng(3)
for s in S[1:]:
    n=int(.45*SR); tt=np.arange(n)/SR; nz=np.convolve(rng.standard_normal(n),np.ones(30)/30,'same')
    add(s["t0"]-.25, .9*nz*np.sin(np.pi*tt/.45)**2)
STAMP=[int(x) for x in (sys.argv[2:3] or ["-1"])]
for si in STAMP:
  if si<0: continue
  n=int(.5*SR); tt=np.arange(n)/SR; add(S[si]["t0"]+.3, .7*np.sin(2*np.pi*(60+60*np.exp(-tt*20))*tt)*np.exp(-tt*9))
for k in range(4 if len(sys.argv)>3 else 0):
    n=int(.6*SR); tt=np.arange(n)/SR; add(S[int(sys.argv[3])]["t0"]+k*.9, .25*np.sin(2*np.pi*1180*tt)*np.exp(-tt*7))
fo=int(1.2*SR); mus[-fo:]*=np.linspace(1,0,fo)
vo,sr=sf.read(sys.argv[1]+"/vo.wav"); vo=vo if vo.ndim==1 else vo.mean(1); v=np.zeros(N); v[:min(N,len(vo))]=vo[:N]
env=np.clip(np.convolve(np.abs(v)>.03,np.ones(int(.2*SR))/(.2*SR),'same')*3,0,1)
mix=v+mus*(1-.45*env); mix/=max(1,np.abs(mix).max()/.97)
sf.write(sys.argv[1]+"/mix.wav",mix.astype(np.float32),SR); print("mix ok", N/SR)
