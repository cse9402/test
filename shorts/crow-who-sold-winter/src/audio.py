# 배경음악·효과음 합성 후 더빙과 섞기:  python audio.py timing.json <대사 wav 폴더> <출력.wav>
import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
T=json.load(open(sys.argv[1])); SR=48000; N=int(T['total']*SR); L={l['id']:l for l in T['lines']}; R=np.random.default_rng(5)
wt=lambda i,k:L[i]['start']+L[i]['words'][k][1]
mus=np.zeros((N,2)); fx=np.zeros((N,2)); vo=np.zeros(N)
def add(b,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(b)-i)
    if n<=0: return
    b[i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.2; b[i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
def pluck(m,d=1.1,br=.5):           # 현을 뜯는 소리
    P=int(SR/f(m)); n=int(d*SR); x=np.zeros(n); x[:P]=lp(R.uniform(-1,1,P),2500+5000*br,1)
    y=lfilter([1],np.r_[1,np.zeros(P-1),-.497*.995,-.497*.995][:P+2],x); y=y/np.abs(y).max(); return y*np.minimum(1,(n-np.arange(n))/(.08*SR))
def bell(m,d=2): t=tt(d); return sum(a*np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*q) for k,a,q in((1,.6,2.6),(2.76,.22,5),(5.4,.1,9)))
def wood(m,d=.35): t=tt(d); return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(2*np.pi*f(m)*3.9*t)*np.exp(-t*30))*np.exp(-t*13)
def pad(ms,d,at=.8):
    t=tt(d); e=np.minimum(1,t/at)*np.minimum(1,(d-t)/at); return lp(sum(np.sin(2*np.pi*f(m)*t*(1+q)+p)*.5+.18*np.sin(4*np.pi*f(m)*t*(1+q)) for m in ms for q,p in((-.0016,0),(.0017,2))),1900)*e/len(ms)
def boom(d=1.2,a=95,b=38): t=tt(d); return np.sin(2*np.pi*(b*t+(a-b)/9*(1-np.exp(-9*t))))*np.exp(-t*3.6)
# ---- 음악: 라단조(음흉함) -> 차가움 -> 긴장 -> 라장조(봄)
B=60/104; A0=0; A1=L['ask0']['start']-.1
CH=[[50,57,62,65],[46,58,62,65],[43,55,58,62],[45,57,61,64]]; t=.1; i=0
while t<A1-.05:
    c=CH[(i//8)%4]
    if i%4==0: add(mus,t,pluck(c[0]-12 if i%8 else c[0],1.4,.3),.5)
    if i%2==1: [add(mus,t,pluck(m,.35,.6),.16,p) for m,p in zip(c[1:],(-.4,0,.4))]
    if i%8 in(2,3,6): add(mus,t,wood([74,77,76,73,69][(i*3+i//8)%5]),.13,.5)
    if i%2==0: add(mus,t,bp(R.normal(0,1,int(.05*SR)),4000,9000)*np.exp(-tt(.05)*90),.05,-.5)
    t+=B/2; i+=1
add(mus,0,pad([38,50,57],A1,1.5),.16)
add(mus,A1,pad([50,57,65],wt('ask',3)-A1,.7),.17); [add(mus,A1+.3+k*B,pluck(m,1.2,.7),.2,.2) for k,m in enumerate([69,74,77,76,74,69])]
s0=L['snow']['start']-.2; s1=L['sprout']['start']; add(mus,s0,pad([38,45,53,57],s1-s0+.6,1.2),.24)
for k in range(int((s1-s0)/B)): add(mus,s0+k*B,bell([81,77,74,76,72,69,74,77][k%8],1.8),.09,.5*np.sin(k))
for k in range(int((s1-s0)/(2*B))): add(mus,s0+k*2*B,pluck([38,38,34,33][(k//2)%4]+12,1.6,.25),.34)
b0=wt('burst',4); t=s1; k=0
while t<b0-.04:
    q=(t-s1)/(b0-s1); add(mus,t,pluck([50,53,57,62,65,62,57,53][k%8]+(12 if q>.6 else 0),.4,.5+.4*q),.14+.22*q,.4*(-1)**k)
    if k%4==0: add(mus,t,boom(.5,80,45),.2+.4*q)
    t+=B/(2 if q<.5 else 4); k+=1
add(mus,s1,pad([38,50,53,56],b0-s1,1.5)*np.linspace(.3,1.3,int((b0-s1)*SR)),.3)
v0=L['share']['start']-.5; V=[[50,62,66,69],[47,59,62,66],[43,59,62,67],[45,61,64,69]]; mel=[78,81,83,81,78,76,74,76, 78,81,86,83,81,78,76,74]; t=v0; i=0; e1=T['total']-1.9
while t<e1:
    c=V[(i//8)%4]; add(mus,t,pluck(c[1+i%3]+(12 if i%4==3 else 0),.9,.7),.2,.35*np.sin(i))
    if i%4==0: add(mus,t,pluck(c[0],1.6,.3),.42)
    if i%2==0: add(mus,t,bell(mel[(i//2)%16],1.6),.11,.25)
    if i%2==1: add(mus,t,bp(R.normal(0,1,int(.05*SR)),5000,10000)*np.exp(-tt(.05)*80),.04,.4)
    if i%16==0: add(mus,t,pad(c,8*B+.6,.5),.2); add(mus,t+4*B,pad(V[(i//8+1)%4],4*B+.5,.4),.16)
    t+=B/2; i+=1
[add(mus,t+k*.05,pluck(m,2,.6),.3,(k-2)*.2) for k,m in enumerate([38,50,62,66,69,74])]; add(mus,t+.1,bell(86,2),.14)
# ---- 효과음
nz=lambda d:R.normal(0,1,int(d*SR))
def wind(d,a,b,s): t=tt(d); return bp(nz(d),a,b)*(.55+.45*np.sin(2*np.pi*.23*t+s))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
def caw(d=.38,p=430): t=tt(d); fr=p*(1+.25*np.sin(np.pi*t/d))*(1+.05*np.sin(2*np.pi*58*t)); x=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))*.5+nz(d)*.45; return bp(x,800,3400)*np.sin(np.pi*np.minimum(1,t/d))**.6
def tick(m=0): return wood(70+m+R.uniform(-5,8),.12)
def whoosh(d=.4): t=tt(d); return bp(nz(d),400,3800)*np.sin(np.pi*t/d)**2
def chime(t0,ms,g=.16,dt=.07): [add(fx,t0+k*dt,bell(m,1.2),g,.3*(-1)**k) for k,m in enumerate(ms)]
[add(fx,s+d,caw(.34,p),.3,.1) for s,d,p in((L['shout']['start'],-.52,430),(L['shout']['start'],-.16,400))]
for k in('shout','fear','offer','haul','ask0','ask','snow','deny','but','sprout','share','spring','moral'): add(fx,L[k]['start']-.32,whoosh(),.16)
[add(fx,.1+x,tick(),.16,R.uniform(-.7,.7)) for x in np.sort(R.uniform(0,3.2,26))]
add(fx,wt('cry',3)-.2,wind(L['fear']['start']+1.4-wt('cry',3),300,1500,0),.5); add(fx,wt('cry',3),boom(1.2),.35)
for k in range(10): add(fx,L['fear']['start']+.15+k*.085,wood(84,.06),.07,(-1)**k*.3)
chime(wt('offer',5),[78,85],.16,.16); a,b=L['haul']['start'],L['ask0']['start']
for k in range(int((b-a)/.21)): add(fx,a+k*.21,tick(-14),.12,R.uniform(-.6,.6))
for k in range(5): add(fx,L['ask0']['start']+k*.24-.05,tick(-6),.13,-.5+k*.1)
chime(wt('ask',3),[90,97,102],.1,.05)
c0=L['silent']['start']-.7                                                         # 귀뚜라미만 남는 정적
for k in range(4): [add(fx,c0+k*.66+j*.055,np.sin(2*np.pi*4300*tt(.04))*np.hanning(int(.04*SR)),.07,.4) for j in range(4)]
add(fx,L['snow']['start']-.3,wind(L['but']['start']-L['snow']['start'],350,1300,1),.4)
sl=wt('snow',len(L['snow']['words'])-1)+.05; add(fx,sl,boom(.7,130,50),.8); add(fx,sl,lp(nz(.25),1200)*np.exp(-tt(.25)*22),.6); add(fx,sl+.17,wood(88,.1),.3); add(fx,sl+.24,wood(95,.08),.25)
[add(fx,L['deny']['start']+x,bell(98,.5),.05,.6) for x in(.5,1.1,1.75)]
b=L['but']['start']; d=L['sprout']['start']-b; fire=np.zeros(int((d+1)*SR)); ix=R.integers(0,len(fire),70); fire[ix]=R.uniform(.3,1,70); add(fx,b-.1,bp(fire,900,5000)*6,.3,-.5); add(fx,b-.1,bp(nz(d+4),2500,6000)*np.minimum(1,tt(d+4)),.022,-.5)
for k in range(2): t=tt(1); add(fx,b+.3+k*1.35,lp(nz(1),500)*np.sin(np.pi*t)**2*(1+np.sin(2*np.pi*26*t)),.35,.2)
for k in range(8): add(fx,b+.4+k*.62,np.sin(2*np.pi*(900+900*np.exp(-tt(.09)*40))*tt(.09))*np.exp(-tt(.09)*45),.12,R.uniform(-.7,.7))
q=wt('sprout',5)-.15; pop=lambda p:np.sin(2*np.pi*(p*tt(.1)+p*5*tt(.1)**2))*np.exp(-tt(.1)*28)
add(fx,q,bp(nz(.09),900,6000)*np.exp(-tt(.09)*50),.6); add(fx,q+.55,pop(480),.45); [add(fx,q+.35+k*.1,pop(380+60*k),.17,(-1)**k*.5) for k in range(9)]; chime(q+.6,[74,79,83,86],.1)
s=L['burst']['start']
for x in s+np.sort(R.uniform(.2,1,16))**.6*(b0-s): add(fx,x,bp(nz(.07),500,4500)*np.exp(-tt(.07)*60),R.uniform(.25,.6),R.uniform(-.5,.5))
add(fx,s,lp(nz(b0-s),160)*np.linspace(.1,1,int((b0-s)*SR)),1.3)
add(fx,b0,boom(1.8,150,34),1.25); add(fx,b0,lp(nz(.9),2600)*np.exp(-tt(.9)*6),.75); [add(fx,b0+x,bp(nz(.1),400,3500)*np.exp(-tt(.1)*40),.7,p) for x,p in((.05,-.5),(.13,.5),(.24,0))]
[add(fx,b0+.12+x,tick(-4),.2*np.exp(-x*.45),R.uniform(-.9,.9)) for x in np.sort(R.uniform(0,3.1,110))]; [add(fx,b0+.25+k*.4,caw(.26,560+70*k),.3-.07*k,.3+.2*k) for k in range(3)]
[add(fx,L['share']['start']+2.68+k*.28,tick(-20),.34,(k%3-1)*.5) for k in range(8)]
def bird(p): t=tt(.13); return np.sin(2*np.pi*np.cumsum(p+700*np.sin(2*np.pi*11*t))/SR)*np.sin(np.pi*t/.13)
for x in np.arange(L['spring']['start'],T['total']-1,1.15): [add(fx,x+k*.15+R.uniform(0,.1),bird(R.uniform(2900,4000)),.045,R.uniform(-.8,.8)) for k in range(3)]
chime(wt('spring',0)+.1,[74,78,81,86,90],.12); [add(fx,wt('spring',3)+k*.13,pop(420+50*k),.26,(k%3-1)*.5) for k in range(8)]; chime(wt('moral',8),[81,86,90],.15,.09)
# ---- 더빙 + 잔향 + 음악 자동 줄임
for l in T['lines']:
    x,_=sf.read(f"{sys.argv[2]}/{l['id']}.wav"); i=int(l['start']*SR); vo[i:i+len(x)]+=x[:N-i]
ir=lambda d,s:np.random.default_rng(s).normal(0,1,int(d*SR))*np.exp(-tt(d)*6/d*1.1)*.02
rev=lambda b,d:np.stack([fftconvolve(b[:,c],ir(d,c))[:N] for c in(0,1)],1)
mus=mus+rev(mus,1.3)*1.1; fx=fx+rev(fx,1.0)*.7
e=np.abs(vo); w=int(.02*SR); e=np.convolve(e,np.ones(w)/w,'same'); g=np.zeros(N//480+1); cur=0
for k in range(len(g)):
    v=min(1,e[min(N-1,k*480)]/.04); cur+=(v-cur)*(.35 if v>cur else .035); g[k]=cur
g=np.interp(np.arange(N),np.arange(len(g))*480,g)[:,None]
mus/=np.sqrt((mus**2).mean()); fx/=np.abs(fx).max()
mix=vo[:,None]*1.0+mus*.060*(1-.52*g)+fx*.5*(1-.35*g)
fo=int(.5*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]; mix=np.tanh(mix*1.25)/1.25
sf.write(sys.argv[3],mix/np.abs(mix).max()*.9,SR)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.03
print('대사구간 dB: 목소리 %.1f / 음악+효과 %.1f'%(db(vo[a]),db((mix-vo[:,None])[a])))
