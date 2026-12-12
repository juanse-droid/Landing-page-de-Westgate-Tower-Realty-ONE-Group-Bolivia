"""Ambient cinematic bed + UI sound design for the Westgate 'architect-style' ad.
reads out/pro_events.json -> writes out/wg_bed.wav (music) and out/wg_sfx.wav (effects)"""
import json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; EV=json.load(open('out/pro_events.json')); DUR=EV['dur']+1.0; N=int(SR*DUR)
rng=np.random.default_rng(3)
def ta(d): return np.arange(int(d*SR))/SR
def midi(m): return 440*2**((m-69)/12)
def flt(x,kind,f,o=2): return sosfilt(butter(o,f,btype=kind,fs=SR,output='sos'),x,axis=0)
def bp(x,lo,hi): return flt(x,'band',[lo,min(hi,SR/2.1)])
def add(buf,x,t0,pan=0.0,g=1.0):
    i=int(t0*SR)
    if i>=N: return
    if i<0: x=x[-i:]; i=0
    j=min(N,i+len(x)); x=x[:j-i]*g
    if x.ndim==1: x=np.stack([x*(1-max(0,pan)),x*(1+min(0,pan))],1)
    buf[i:j]+=x
def reverb(x,dec=2.2,mix=0.3):
    L=int(dec*SR); ir=rng.standard_normal((L,2))*np.exp(-np.arange(L)/SR*6.9/dec)[:,None]; ir=flt(ir,'low',6000)
    wet=np.stack([fftconvolve(x[:,c],ir[:,c])[:len(x)] for c in range(2)],1); wet/=np.max(np.abs(wet))+1e-9
    return x*(1-mix)+wet*mix*np.max(np.abs(x))
# ---------------- music bed ----------------
bed=np.zeros((N,2))
def pad(notes,t0,d,g=0.05):
    t=ta(d); env=np.minimum(1,t/1.2)*np.minimum(1,(d-t)/1.4)
    x=np.zeros(len(t))
    for m in notes:
        for det in (-0.07,0.0,0.06):
            f=midi(m)*2**(det/12); ph=rng.random()*6
            x+=np.sin(2*np.pi*f*t+ph)+0.25*np.sin(4*np.pi*f*t+ph)
    x=flt(x,'low',2200)*env*g/len(notes); add(bed,x,t0,pan=0)
def pluck(m,t0,g=0.10,pan=0.0):  # soft felt-piano-like
    t=ta(2.2); f=midi(m); x=(np.sin(2*np.pi*f*t)+0.35*np.sin(4*np.pi*f*t)*np.exp(-t*3)+0.12*np.sin(6*np.pi*f*t)*np.exp(-t*5))*np.exp(-t*2.2)
    x*=np.minimum(1,t/0.006); add(bed,flt(x,'low',3500)*g,t0,pan)
def sub(t0,d,m=38,g=0.16):
    t=ta(d); env=np.minimum(1,t/0.8)*np.exp(-np.maximum(0,t-0.8)*1.2); add(bed,np.sin(2*np.pi*midi(m)*t)*env*g,t0)
def pulse(t0,g=0.10):  # soft heartbeat kick
    t=ta(0.35); f=50+60*np.exp(-t*30); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9); add(bed,np.tanh(x*1.4)*g,t0)
# cinematic build: Dm9 | Bbmaj7 | Fmaj9 | C6sus  (96 bpm)
prog=[[38,50,57,60,64],[34,46,53,57,62],[41,53,57,60,67],[36,48,55,57,62]]
bpm=96; beat=60/bpm; bar=4*beat
for k in range(int(DUR/bar)+1):
    t0=k*bar; pad(prog[k%4],max(0,t0-0.3),bar+1.2,0.04 if t0<5 else 0.06)
mel=[69,72,76,74, 65,69,72,74, 72,76,79,77, 67,69,72,74]
t=0.6; i=0
while t<DUR-2.5:
    if not (25.6<t<26.8): pluck(mel[i%len(mel)],t,0.05 if t<5.3 else 0.075,pan=0.35*np.sin(i*1.3))
    t+=beat*(2 if t<5.3 else (1 if i%4!=3 else 2)); i+=1
t=5.35
while t<9.4: pulse(t,0.07); t+=beat*2
while t<25.5:
    pulse(t,0.08+0.05*(t-9.4)/16); t+=beat
t=26.65
while t<DUR-2.0: pulse(t,0.09); t+=beat*2
sub(0.0,5.0,38,0.08); sub(5.35,4.0,38,0.16); sub(9.45,3.0,38,0.10); sub(18.45,3.0,34,0.10); sub(26.65,7,38,0.18)
# riser into the logo drop
tr=ta(1.3); rz=flt(rng.standard_normal(len(tr)),'band',[300,6000])*(tr/1.3)**3*0.12; add(bed,rz,25.35)
bed=reverb(bed,2.6,0.35)
# fade in/out
fi=np.minimum(1,np.arange(N)/SR/0.6); fo=np.clip((DUR-0.4-np.arange(N)/SR)/2.0,0,1); bed*= (fi*fo)[:,None]
# ---------------- SFX ----------------
fx=np.zeros((N,2))
def key(g=1.0,low=False):
    t=ta(0.06); n=rng.standard_normal(len(t)); f0=900+rng.random()*300 if low else 2400+rng.random()*900
    x=bp(n,f0,f0*3.2)*np.exp(-t*140)*0.55
    x+=np.sin(2*np.pi*(180 if low else 260+rng.random()*40)*t)*np.exp(-t*90)*0.35  # thock
    t2=ta(0.05); x2=bp(rng.standard_normal(len(t2)),3000,9000)*np.exp(-t2*200)*0.18
    out=np.zeros(int(0.09*SR)); out[:len(x)]+=x; o=int(0.028*SR); out[o:o+len(x2)]+=x2  # key-up
    return out*g
def click(g=1.0):
    t=ta(0.05); x=bp(rng.standard_normal(len(t)),1500,8000)*np.exp(-t*260)*0.6+np.sin(2*np.pi*1100*t)*np.exp(-t*160)*0.25
    t2=ta(0.05); x2=bp(rng.standard_normal(len(t2)),1200,6000)*np.exp(-t2*300)*0.35; out=np.zeros(int(0.12*SR)); out[:len(x)]+=x; o=int(0.07*SR); out[o:o+len(x2)]+=x2; return out*g
def whoosh(g=1.0,d=0.55):
    n=rng.standard_normal(int(d*SR)); k=np.linspace(0,1,len(n)); out=np.zeros(len(n)); seg=int(0.02*SR)
    for i in range(0,len(n),seg):
        c=400*(12)**(k[i]**0.7); out[i:i+seg]=bp(n[i:i+seg+200],c,c*2.5)[:len(out[i:i+seg])]
    return out*np.sin(np.pi*k)**2*0.35*g
def boom(g=1.0):
    t=ta(2.2); f=36+40*np.exp(-t*6); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.8)*0.6
    x+=flt(rng.standard_normal(len(t)),'low',300)*np.exp(-t*5)*0.15; return np.tanh(x*1.6)*g
def shimmer(g=1.0):
    t=ta(1.4); x=np.zeros(len(t))
    for m in (81,85,88,93): x+=np.sin(2*np.pi*midi(m)*t+rng.random()*6)*np.exp(-t*2.4)
    return x*np.minimum(1,t/0.08)*0.05*g
def pop(g=1.0,m=79):
    t=ta(0.16); f=midi(m)*(1+0.7*np.exp(-t*55)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)*0.32*g
def tick(g=1.0):
    t=ta(0.03); return np.sin(2*np.pi*3200*t)*np.exp(-t*160)*0.18*g
def sparkle(g=1.0):
    t=ta(0.25); m=84+rng.integers(0,12); return np.sin(2*np.pi*midi(m)*t)*np.exp(-t*14)*0.06*g
def flip(g=1.0):
    t=ta(0.09); return bp(rng.standard_normal(len(t)),1500,7000)*np.exp(-t*60)*0.25*g
def scan(g=1.0):
    t=ta(1.0); f=600+900*t; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t)**2*0.04*g+bp(rng.standard_normal(len(t)),3000,8000)*np.sin(np.pi*t)**2*0.03*g
def ok(g=1.0):
    out=np.zeros(int(0.6*SR))
    for o,m in ((0,84),(0.09,91)):
        t=ta(0.5); x=(np.sin(2*np.pi*midi(m)*t)+0.3*np.sin(4*np.pi*midi(m)*t))*np.exp(-t*8)*0.12; s=int(o*SR); out[s:s+len(x)]+=x
    return out*g
def coin(g=1.0):
    t=ta(0.5); return (np.sin(2*np.pi*midi(88)*t)*np.exp(-t*10)+0.6*np.sin(2*np.pi*midi(95)*t)*np.where(t>0.07,np.exp(-(t-0.07)*9),0))*0.09*g
def morph(g=1.0):
    t=ta(0.9); f=200*2**(t*2.2); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t/0.9)**2*0.05*g
def swell(g=1.0):
    t=ta(1.8); n=flt(rng.standard_normal(len(t)),'low',1800); return n*(t/1.8)**2*np.exp(-np.maximum(0,t-1.5)*8)*0.08*g
bank={'key':lambda g:key(g),'space':lambda g:key(g,True),'click':click,'whoosh':whoosh,'boom':boom,'shimmer':shimmer,'pop':pop,'tick':tick,'sparkle':sparkle,
      'flip':flip,'scan':scan,'ok':ok,'coin':coin,'morph':morph,'swell':swell,'pick':lambda g:pop(0.6*g,72),'drop':lambda g:pop(g,67),'hover':lambda g:tick(1.4*g)}
for e in EV['events']:
    x=bank[e['type']](e['g']); pan=float(np.clip(rng.normal(0,0.15),-0.4,0.4)); add(fx,x,e['t'],pan)
fx=reverb(fx,1.0,0.15)
for name,buf in (('pro_bed',bed),('pro_sfx',fx)):
    m=np.max(np.abs(buf))+1e-9; wavfile.write(f'out/{name}.wav',SR,(buf/m*0.9*32767).astype(np.int16))
print('ok',DUR,len(EV['events']))
