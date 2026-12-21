"""Soft music bed + interactive SFX for the expectativa ads.
usage: python3 audio.py v1|v2|v3  -> out/<v>_bed.wav, out/<v>_sfx.wav"""
import sys, json, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
NAME=sys.argv[1]; SR=44100; EV=json.load(open(f'out/{NAME}_events.json')); DUR=EV['dur']+0.5; N=int(SR*DUR)
rng=np.random.default_rng({'v1':3,'v2':5,'v3':9}[NAME])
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
bed=np.zeros((N,2))
def pad(notes,t0,d,g=0.05,lp=1800):
    t=ta(d); env=np.minimum(1,t/1.5)*np.minimum(1,(d-t)/1.6); x=np.zeros(len(t))
    for m in notes:
        for det in (-0.06,0.0,0.05):
            f=midi(m)*2**(det/12); ph=rng.random()*6; x+=np.sin(2*np.pi*f*t+ph)+0.2*np.sin(4*np.pi*f*t+ph)
    add(bed,flt(x,'low',lp)*env*g/len(notes),t0)
def pluck(m,t0,g=0.06,pan=0.0,dec=2.2):
    t=ta(2.4); f=midi(m); x=(np.sin(2*np.pi*f*t)+0.3*np.sin(4*np.pi*f*t)*np.exp(-t*3))*np.exp(-t*dec); x*=np.minimum(1,t/0.006); add(bed,flt(x,'low',3200)*g,t0,pan)
def bell(m,t0,g=0.03,pan=0.0):
    t=ta(3.0); f=midi(m); x=(np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*2)+0.25*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*4))*np.exp(-t*1.4); add(bed,x*np.minimum(1,t/0.004)*g,t0,pan)
def pulse(t0,g=0.06,f0=48):
    t=ta(0.3); f=f0+55*np.exp(-t*30); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*10); add(bed,np.tanh(x*1.3)*g,t0)
def sub(t0,d,m=38,g=0.1):
    t=ta(d); env=np.minimum(1,t/0.8)*np.exp(-np.maximum(0,t-0.8)*1.2); add(bed,np.sin(2*np.pi*midi(m)*t)*env*g,t0)
if NAME=='v1':   # warm: Dmaj9 | Bm11 | Gmaj9 | A6sus, 88 bpm, felt piano, gentle pulse later
    prog=[[38,50,57,61,64],[35,47,54,57,62],[43,50,54,57,66],[45,52,57,59,62]]; bpm=88
    bar=4*60/bpm
    for k in range(int(DUR/bar)+1): pad(prog[k%4],max(0,k*bar-0.3),bar+1.4,0.05)
    mel=[69,73,76,74,71,74,78,76,67,71,74,73,69,72,76,74]; t=0.5;i=0
    while t<DUR-2.5: pluck(mel[i%len(mel)],t,0.045,0.3*np.sin(i*1.3)); t+=60/bpm*2; i+=1
    t=11.8
    while t<26.6: pulse(t,0.05); t+=60/bpm*2
    sub(11.8,3,38,0.09); sub(24.3,6,38,0.13)
elif NAME=='v2': # airy morning: Ebmaj9 | Abmaj7#11 | Cm9 | Bbsus, slow, bells, no drums
    prog=[[39,51,58,62,65],[44,56,60,63,67],[36,48,55,58,62],[46,53,58,60,65]]; bar=4.4
    for k in range(int(DUR/bar)+1): pad(prog[k%4],max(0,k*bar-0.3),bar+1.6,0.05,2400)
    t=0.6;i=0;mel=[75,79,82,77,74,79,84,82]
    while t<DUR-2.5: bell(mel[i%len(mel)],t,0.022,0.4*np.sin(i*1.7)); t+=1.1 if i%3 else 2.2; i+=1
    sub(0.2,4,39,0.06); sub(24.3,6,39,0.12)
else:            # suspense: Am(add9) | Fmaj7#11 | Dm9 | E7sus, ticking pulse
    prog=[[45,57,64,67,71],[41,53,60,64,71],[38,50,57,60,64],[40,52,57,59,62]]; bar=3.2
    for k in range(int(DUR/bar)+1): pad(prog[k%4],max(0,k*bar-0.3),bar+1.2,0.05,1500)
    t=0.5
    while t<DUR-3: pulse(t,0.05,44); t+=0.8
    t=0.9;i=0;mel=[76,72,71,69,76,77,76,72]
    while t<DUR-2.5: pluck(mel[i%len(mel)],t,0.035,0.4*np.sin(i),3.2); t+=1.6; i+=1
    sub(0,4,33,0.08); sub(16.9,5,33,0.13)
bed=reverb(bed,3.0,0.4)
fi=np.minimum(1,np.arange(N)/SR/0.8); fo=np.clip((DUR-0.6-np.arange(N)/SR)/2.0,0,1); bed*=(fi*fo)[:,None]
# hush marker: dip music for ~1.3 s
for e in EV['events']:
    if e['type']=='hush':
        tt=np.arange(N)/SR; d=np.clip(1-np.exp(-((tt-(e['t']+0.5))/0.55)**2)*0.85,0,1); bed*=d[:,None]
# ---------------- SFX ----------------
fx=np.zeros((N,2))
def key(g=1.0):
    t=ta(0.06); n=rng.standard_normal(len(t)); f0=2400+rng.random()*900; x=bp(n,f0,f0*3.2)*np.exp(-t*140)*0.5+np.sin(2*np.pi*(260+rng.random()*40)*t)*np.exp(-t*90)*0.3; return x*g
def click(g=1.0):
    t=ta(0.05); x=bp(rng.standard_normal(len(t)),1500,8000)*np.exp(-t*260)*0.6+np.sin(2*np.pi*1100*t)*np.exp(-t*160)*0.25
    out=np.zeros(int(0.12*SR)); out[:len(x)]+=x; o=int(0.07*SR); out[o:o+len(x)]+=x*0.5; return out*g
def whoosh(g=1.0,d=0.5):
    n=rng.standard_normal(int(d*SR)); k=np.linspace(0,1,len(n)); out=np.zeros(len(n)); seg=int(0.02*SR)
    for i in range(0,len(n),seg):
        c=400*(12)**(k[i]**0.7); out[i:i+seg]=bp(n[i:i+seg+200],c,c*2.5)[:len(out[i:i+seg])]
    return out*np.sin(np.pi*k)**2*0.3*g
def swish(g=1.0): return whoosh(g*0.8,0.32)
def boom(g=1.0):
    t=ta(2.0); f=36+40*np.exp(-t*6); x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.8)*0.55+flt(rng.standard_normal(len(t)),'low',300)*np.exp(-t*5)*0.12; return np.tanh(x*1.5)*g
def shimmer(g=1.0):
    t=ta(1.4); x=np.zeros(len(t))
    for m in (81,85,88,93): x+=np.sin(2*np.pi*midi(m)*t+rng.random()*6)*np.exp(-t*2.4)
    return x*np.minimum(1,t/0.08)*0.045*g
def pop(g=1.0,m=79):
    t=ta(0.16); f=midi(m)*(1+0.7*np.exp(-t*55)); return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*30)*0.3*g
def tick(g=1.0): t=ta(0.03); return np.sin(2*np.pi*3200*t)*np.exp(-t*160)*0.16*g
def sparkle(g=1.0):
    out=np.zeros(int(0.8*SR))
    for j in range(5):
        t=ta(0.3); m=86+rng.integers(0,10); x=np.sin(2*np.pi*midi(m)*t)*np.exp(-t*12)*0.05; s=int(j*0.08*SR); out[s:s+len(x)]+=x
    return out*g
def twinkle(g=1.0): t=ta(0.4); m=88+rng.integers(0,8); return np.sin(2*np.pi*midi(m)*t)*np.exp(-t*9)*0.04*g
def flip(g=1.0):
    t=ta(0.12); return (bp(rng.standard_normal(len(t)),1200,7000)*np.exp(-t*45)*0.3+np.sin(2*np.pi*180*t)*np.exp(-t*60)*0.2)*g
def scan(g=1.0):
    t=ta(1.0); f=600+900*t; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.pi*t)**2*0.035*g+bp(rng.standard_normal(len(t)),3000,8000)*np.sin(np.pi*t)**2*0.025*g
def ok(g=1.0):
    out=np.zeros(int(0.6*SR))
    for o,m in ((0,84),(0.09,91)):
        t=ta(0.5); x=(np.sin(2*np.pi*midi(m)*t)+0.3*np.sin(4*np.pi*midi(m)*t))*np.exp(-t*8)*0.11; s=int(o*SR); out[s:s+len(x)]+=x
    return out*g
def notif(g=1.0):
    out=np.zeros(int(0.9*SR))
    for o,m in ((0,88),(0.11,93),(0.22,96)):
        t=ta(0.6); x=(np.sin(2*np.pi*midi(m)*t)+0.2*np.sin(4*np.pi*midi(m)*t))*np.exp(-t*7)*0.09; s=int(o*SR); out[s:s+len(x)]+=x
    return out*g
def alarm(g=1.0):
    out=np.zeros(int(1.7*SR))
    for o,m in ((0,84),(0.18,88),(0.36,91),(0.75,84),(0.93,88),(1.11,91)):
        t=ta(0.5); x=(np.sin(2*np.pi*midi(m)*t)+0.4*np.sin(2*np.pi*midi(m)*2.76*t)*np.exp(-t*5))*np.exp(-t*6)*0.07; s=int(o*SR); out[s:s+len(x)]+=x
    return out*g
def stamp(g=1.0):
    t=ta(0.4); x=np.sin(2*np.pi*(70+60*np.exp(-t*25))*t)*np.exp(-t*14)*0.5+bp(rng.standard_normal(len(t)),500,4000)*np.exp(-t*40)*0.3; return np.tanh(x*1.4)*g
def rise(g=1.0):
    t=ta(0.9); n=bp(rng.standard_normal(len(t)),800,9000)*(t/0.9)**2.5*0.12; f=300*2**(t*2.5); x=n+np.sin(2*np.pi*np.cumsum(f)/SR)*(t/0.9)**2*0.03; return x*np.exp(-np.maximum(0,t-0.8)*30)*g
def mixs(a,b,o=0):
    n=max(len(a),len(b)+o); out=np.zeros(n); out[:len(a)]+=a; out[o:o+len(b)]+=b; return out
def card(g=1.0): return mixs(swish(0.6),pop(0.6,72),int(0.15*SR))*g
def lock(g=1.0):
    out=np.zeros(int(0.35*SR))
    for o in (0,0.12):
        t=ta(0.08); x=bp(rng.standard_normal(len(t)),1500,6000)*np.exp(-t*120)*0.45+np.sin(2*np.pi*900*t)*np.exp(-t*90)*0.2; s=int(o*SR); out[s:s+len(x)]+=x
    return out*g
def door(g=1.0):
    t=ta(1.4); n=flt(rng.standard_normal(len(t)),'low',900)*np.sin(np.pi*t/1.4)**2*0.18; x=n+np.sin(2*np.pi*55*t)*np.exp(-t*3)*0.15; return x*g
def curtain(g=1.0):
    t=ta(1.2); n=bp(rng.standard_normal(len(t)),1500,9000)*np.sin(np.pi*t/1.2)**1.5*0.12*(0.7+0.3*np.sin(t*40)); return n*g
def bloom(g=1.0):
    t=ta(2.2); x=np.zeros(len(t))
    for m in (72,76,79,84,88): x+=np.sin(2*np.pi*midi(m)*t+rng.random()*6)
    return x*np.minimum(1,t/0.25)*np.exp(-t*1.3)*0.035*g
def dream(g=1.0):
    t=ta(2.4); x=np.zeros(len(t))
    for m in (79,83,86,91):
        x+=np.sin(2*np.pi*midi(m)*t*(1+0.003*np.sin(t*5))+rng.random()*6)
    return x*np.minimum(1,t/0.6)*np.exp(-t*0.9)*0.025*g
def swell(g=1.0):
    t=ta(1.8); n=flt(rng.standard_normal(len(t)),'low',1800); return n*(t/1.8)**2*np.exp(-np.maximum(0,t-1.5)*8)*0.07*g
def toggle(g=1.0): return mixs(click(0.8),pop(0.7,84),int(0.04*SR))*g
bank={'key':key,'click':click,'whoosh':whoosh,'swish':swish,'boom':boom,'shimmer':shimmer,'pop':pop,'tick':tick,'sparkle':sparkle,'twinkle':twinkle,'flip':flip,'scan':scan,'ok':ok,
      'notif':notif,'alarm':alarm,'stamp':stamp,'rise':rise,'card':card,'lock':lock,'door':door,'curtain':curtain,'bloom':bloom,'dream':dream,'swell':swell,'toggle':toggle,
      'drop':lambda g:pop(g,67),'hush':lambda g:np.zeros(10)}
for e in EV['events']:
    x=bank[e['type']](e['g']); pan=float(np.clip(rng.normal(0,0.15),-0.4,0.4)); add(fx,x,e['t'],pan)
fx=reverb(fx,1.0,0.15)
for name,buf in ((f'{NAME}_bed',bed),(f'{NAME}_sfx',fx)):
    m=np.max(np.abs(buf))+1e-9; wavfile.write(f'out/{name}.wav',SR,(buf/m*0.9*32767).astype(np.int16))
print('ok',NAME,DUR,len(EV['events']))
