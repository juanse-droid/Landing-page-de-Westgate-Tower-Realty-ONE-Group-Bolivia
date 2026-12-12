import sys, numpy as np, subprocess
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; V0=0.6
def rd(p):
    sr,x=wavfile.read(p); x=x.astype(np.float32)/32768
    if x.ndim==1: x=np.stack([x,x],1)
    return x
bed=rd('out/pro_bed.wav'); fx=rd('out/pro_sfx.wav'); N=len(bed)
voice=None
if len(sys.argv)>1:
    subprocess.run(['ffmpeg','-y','-v','error','-i',sys.argv[1],'-ar','44100','-ac','2','out/pro_voice.wav'],check=True)
    v=rd('out/pro_voice.wav'); voice=np.zeros_like(bed); i=int(V0*SR); voice[i:i+len(v)]=v[:N-i]
    env=np.abs(voice).mean(1); env=sosfilt(butter(1,4,fs=SR,output='sos'),env); env=env/(env.max()+1e-9)
    duck=1-0.55*np.clip(env*3,0,1); bed=bed*duck[:,None]
mix=bed*0.55+fx*0.75+(voice*1.0 if voice is not None else 0)
mix=np.tanh(mix*1.1)/np.tanh(1.1)
wavfile.write('out/pro_mix.wav',SR,(mix*32767*0.95).astype(np.int16))
