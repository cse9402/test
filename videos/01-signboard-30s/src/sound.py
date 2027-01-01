"""효과음만 직접 합성합니다(외부 음원 없음). 정보가 바뀌는 순간에만 짧게 넣습니다."""
import numpy as np, wave, sys
SR=48000; D=30; rng=np.random.default_rng(7); mix=np.zeros(SR*D)
def add(t,x,g):
    i=int(t*SR); n=min(len(x),len(mix)-i); mix[i:i+n]+=x[:n]*g
def env(n,a=.002,k=30): t=np.arange(n)/SR; return np.minimum(t/a,1)*np.exp(-k*t)
def tick():                                   # 자판
    n=int(.035*SR); x=np.diff(rng.standard_normal(n+1)); x=np.convolve(x,np.ones(6)/6,'same'); return x*env(n,k=160)
def tone(f0,f1,d,k): n=int(d*SR); t=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-t*40); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.004,k)
pop=lambda:tone(420,760,.16,32); low=lambda:tone(240,120,.28,20)+.25*tone(480,240,.28,50)
def slide(d): n=int(d*SR); t=np.arange(n)/SR; x=np.convolve(rng.standard_normal(n),np.ones(24)/24,'same'); return x*np.sin(np.pi*t/d)**2
for k in range(15): add(3.4+k*.073+rng.uniform(-.012,.012),tick(),rng.uniform(.10,.16))
add(4.8,pop(),.22)
for k in range(3): add(5.3+.2*k,tone(560+80*k,640+80*k,.12,40),.12)
add(8.1,slide(.7),.35); add(8.85,low(),.2)
add(9.05,slide(.45),.28); add(10.15,slide(.35),.28)
for t in (13.92,15.52): add(t,low(),.26)
for t in (17.75,19.05,20.3): add(t,pop(),.22)
add(23.1,slide(.4),.28); add(23.85,slide(.35),.28)
add(27.15,low(),.32); add(27.27,tone(660,660,.3,12),.12); add(27.39,tone(880,880,.5,9),.12)
mix=np.clip(mix,-.9,.9)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes())
