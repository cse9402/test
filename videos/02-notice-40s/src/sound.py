"""효과음만 직접 합성합니다(외부 음원 없음). 정보가 바뀌는 순간에만 짧게 넣습니다."""
import json, sys, wave
import numpy as np
d=json.load(open(sys.argv[1])); SR=48000; rng=np.random.default_rng(7); mix=np.zeros(int(SR*d['duration']))
def add(t,x,g):
    i=int(t*SR); n=min(len(x),len(mix)-i); mix[i:i+n]+=x[:n]*g
def env(n,k,a=.003): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-k*t)
def noise(n,w): return np.convolve(rng.standard_normal(n),np.ones(w)/w,'same')
def tone(f0,f1,s,k): n=int(s*SR); t=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-t*40); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,k)
def slide(s=.4): n=int(s*SR); return noise(n,24)*np.sin(np.pi*np.arange(n)/n)**2
for t,k in d['events']:
    if k=='pop': add(t,tone(420,760,.16,32),.22)
    elif k=='low': add(t,tone(240,120,.28,20),.28)
    elif k=='slide': add(t,slide(),.3)
    elif k=='ok': add(t,tone(660,660,.3,12),.12); add(t+.12,tone(880,880,.5,9),.12)
    elif k=='type':
        for i in range(11): n=int(.035*SR); add(t+i*.11+rng.uniform(-.015,.015),noise(n,5)*env(n,160),rng.uniform(.16,.24))
    else: raise SystemExit('알 수 없는 효과음: '+k)
mix=np.clip(mix,-.9,.9)
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
