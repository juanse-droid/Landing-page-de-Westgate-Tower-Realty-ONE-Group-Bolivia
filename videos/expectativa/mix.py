"""mix: python3 mix.py v1 [voice.mp3] -> out/v1_mix.wav  (voice first, soft bed, sfx)"""
import sys, numpy as np, subprocess
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
SR=44100; V0=0.5; NAME=sys.argv[1]
def rd(p):
    sr,x=wavfile.read(p); x=x.astype(np.float32)/32768
    return np.stack([x,x],1) if x.ndim==1 else x
bed=rd(f'out/{NAME}_bed.wav'); fx=rd(f'out/{NAME}_sfx.wav'); N=len(bed)
voice=np.zeros_like(bed)
if len(sys.argv)>2:
    subprocess.run(['ffmpeg','-y','-v','error','-i',sys.argv[2],'-ar','44100','-ac','2',f'out/{NAME}_voice.wav'],check=True)
    v=rd(f'out/{NAME}_voice.wav'); v=v/(np.max(np.abs(v))+1e-9)*0.92; i=int(V0*SR); n=min(len(v),N-i); voice[i:i+n]=v[:n]
    env=np.abs(voice).mean(1); env=sosfilt(butter(1,3,fs=SR,output='sos'),env); env=env/(env.max()+1e-9)
    duck=1-0.7*np.clip(env*4,0,1); bed=bed*duck[:,None]; fx=fx*(1-0.35*np.clip(env*4,0,1))[:,None]
mix=bed*0.30+fx*0.55+voice*1.0
mix=np.tanh(mix*1.05)/np.tanh(1.05)
wavfile.write(f'out/{NAME}_mix.wav',SR,(mix*32767*0.95).astype(np.int16))
print('mixed',NAME,N/SR)
