# 3분판: 스타일마다 악기·빠르기·가락이 다른 배경음악 + 효과음 + 더빙을 섞는다.
# 사용법: python audio.py <스타일> timing.json <대사 wav 폴더> <출력.wav>
import json,sys,numpy as np,soundfile as sf
from scipy.signal import butter,sosfilt,lfilter,fftconvolve
STY=sys.argv[1]; T=json.load(open(sys.argv[2])); SR=48000; N=int(T['total']*SR); L={l['id']:l for l in T['lines']}
SEED=['cine','clay','felt','voxel','paper','pixel','ink','shadow','chalk','crayon'].index(STY); R=np.random.default_rng(50+SEED)
wt=lambda i,k:L[i]['start']+L[i]['words'][k][1]; st=lambda i:L[i]['start']; en=lambda i:L[i]['start']+L[i]['dur']
mus=np.zeros((N,2)); fx=np.zeros((N,2)); vo=np.zeros(N)
def add(b,t,x,g=1,pan=0):
    i=int(t*SR)
    if i<0: x=x[-i:]; i=0
    n=min(len(x),len(b)-i)
    if n<=0: return
    b[i:i+n,0]+=x[:n]*g*np.cos((pan+1)*np.pi/4)*1.2; b[i:i+n,1]+=x[:n]*g*np.sin((pan+1)*np.pi/4)*1.2
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
lp=lambda x,f,o=2:sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2:sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
tt=lambda d:np.arange(int(d*SR))/SR
f=lambda m:440*2**((m-69)/12)
nz=lambda d:R.normal(0,1,int(d*SR))
env=lambda d,a,r:np.minimum(1,tt(d)/a)*np.minimum(1,np.maximum(0,d-tt(d))/r)
# ---------------------------------------------------------------- 악기
def pluck(m,d=1.1,br=.5,dec=.995,bend=0):
    P=max(2,int(round(SR/f(m)))); n=int(d*SR); x=np.zeros(n); x[:P]=lp(R.uniform(-1,1,P),min(20000,2500+5000*br),1)
    a=np.zeros(P+2); a[0]=1; a[P]=-.5*dec; a[P+1]=-.5*dec; y=lfilter([1],a,x); y=y/(np.abs(y).max()+1e-9)
    if bend: t=tt(d); k=np.clip(np.cumsum(1+bend*np.sin(2*np.pi*5.2*t)*np.minimum(1,t/.25)*.012),0,n-1); y=np.interp(k,np.arange(n),y)
    return y*np.minimum(1,(n-np.arange(n))/(.08*SR))
def bell(m,d=2,b=1): t=tt(d); return sum(a*np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*q) for k,a,q in((1,.6,2.6),(2.76,.22*b,5),(5.4,.1*b,9)))*env(d,.002,.05)
def musicbox(m,d=1.6): t=tt(d); return (.6*np.sin(2*np.pi*f(m)*t)*np.exp(-t*3.2)+.22*np.sin(2*np.pi*f(m)*3*t)*np.exp(-t*8)+.10*np.sin(2*np.pi*f(m)*6.2*t)*np.exp(-t*18))*env(d,.001,.05)
def kalimba(m,d=1.3): t=tt(d); return (.65*np.sin(2*np.pi*f(m)*t)*np.exp(-t*4)+.18*np.sin(2*np.pi*f(m)*5.9*t)*np.exp(-t*22)+.06*lp(nz(d),900)*np.exp(-t*60))*env(d,.002,.05)
def mallet(m,d=.5): t=tt(d); return (np.sin(2*np.pi*f(m)*t)+.35*np.sin(2*np.pi*f(m)*3.95*t)*np.exp(-t*28))*np.exp(-t*8)*.7*env(d,.002,.04)
def wood(m,d=.35): t=tt(d); return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(2*np.pi*f(m)*3.9*t)*np.exp(-t*30))*np.exp(-t*13)
def piano(m,d=1.8,soft=.5):
    t=tt(d); x=sum(np.exp(-k*(.5+soft*.6))*np.sin(2*np.pi*f(m)*k*np.sqrt(1+.0004*k*k)*t+k)*np.exp(-t*(1.6+.55*k)) for k in range(1,9)); return (x/1.1+.03*lp(nz(d),1500)*np.exp(-t*70))*env(d,.003,.12)
def toypiano(m,d=1): t=tt(d); return (.5*np.sin(2*np.pi*f(m)*t)*np.exp(-t*4)+.4*np.sin(2*np.pi*f(m)*2.02*t)*np.exp(-t*7)+.25*np.sin(2*np.pi*f(m)*4.1*t)*np.exp(-t*14))*env(d,.001,.05)
def saw(fr,d,n=14): t=np.cumsum(fr)/SR; return sum(np.sin(2*np.pi*k*t)/k for k in range(1,n))
def strings(ms,d,at=.5,br=1700):
    t=tt(d); o=0
    for j,m in enumerate(ms):
        for q,p in((-.0024,.1),(.0021,1.7)): o=o+saw(f(m)*(1+q)*(1+.0035*np.sin(2*np.pi*(5+.3*j)*t+p+j)),d,10)
    return lp(o,br)*env(d,at,min(d/2,at*1.3))/(2.4*len(ms))
def pad(ms,d,at=.8): t=tt(d); return lp(sum(np.sin(2*np.pi*f(m)*t*(1+q)+p)*.5+.18*np.sin(4*np.pi*f(m)*t*(1+q)) for m in ms for q,p in((-.0016,0),(.0017,2))),1900)*env(d,at,min(d/2,at))/len(ms)
def reed(m,d,br=.05,v=.006): t=tt(d); fr=f(m)*(1+v*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.35)-.02*np.exp(-t*22)); p=2*np.pi*np.cumsum(fr)/SR; return (lp(sum(np.sin(k*p)/k for k in(1,3,5,7,9)),2400)*.6+bp(nz(d),f(m),min(9000,f(m)*4))*br)*env(d,.04,min(.12,d/3))
def flute(m,d,br=.12,v=.007): t=tt(d); fr=f(m)*(1+v*np.sin(2*np.pi*4.7*t)*np.minimum(1,t/.5)-.035*np.exp(-t*14)); p=2*np.pi*np.cumsum(fr)/SR; return (np.sin(p)*.7+.18*np.sin(2*p)+.07*np.sin(3*p)+bp(nz(d),f(m)*.9,min(9000,f(m)*3))*br)*env(d,.06,min(.16,d/3))
def whistle(m,d): t=tt(d); fr=f(m)*(1+.008*np.sin(2*np.pi*5.5*t)*np.minimum(1,t/.3)-.05*np.exp(-t*25)); return (np.sin(2*np.pi*np.cumsum(fr)/SR)*.6+bp(nz(d),f(m)*.95,min(12000,f(m)*1.1))*.12)*env(d,.03,min(.1,d/3))
def pulse(m,d,w=.5,v=0): t=tt(d); p=np.cumsum(f(m)*(1+v*.01*np.sin(2*np.pi*6*t)))/SR%1; return lp((p<w)*1.-w,9000,1)*.55*env(d,.003,min(.03,d/3))*(.55+.45*np.exp(-t*7))
def tri(m,d): p=(f(m)*tt(d))%1; return np.round((2*np.abs(2*p-1)-1)*7)/7*.8*env(d,.003,min(.02,d/3))
def brass(m,d): t=tt(d); return lp(saw(f(m)*(1+.002*np.sin(2*np.pi*5*t)),d,12),900+900*np.exp(-t*3))*.45*env(d,.05,min(.15,d/3))
def mixn(*xs):
    o=np.zeros(max(map(len,xs)))
    for x in xs: o[:len(x)]+=x
    return o
def boom(d=1.2,a=95,b=38): t=tt(d); return np.sin(2*np.pi*(b*t+(a-b)/9*(1-np.exp(-9*t))))*np.exp(-t*3.6)
def drum(a,b,d=.35,n=.15): t=tt(d); return np.sin(2*np.pi*(b*t+(a-b)/25*(1-np.exp(-25*t))))*np.exp(-t*11)+lp(nz(d),2500)*np.exp(-t*45)*n
def shake(d=.06,a=5000,b=11000): return bp(nz(d),a,b)*np.exp(-tt(d)*60)
def brush(d=.16): t=tt(d); return bp(nz(d),1800,8000)*np.sin(np.pi*np.minimum(1,t/d))**1.5*.6
def gong(m,d=3): t=tt(d); return sum(a*np.sin(2*np.pi*f(m)*k*t+k)*np.exp(-t*q) for k,a,q in((1,.6,1.3),(1.48,.3,1.9),(2.02,.28,2.4),(2.74,.2,3.4),(3.9,.12,6)))*env(d,.004,.2)
# ---------------------------------------------------------------- 스타일별 편성: 빠르기, 저음, 화음, 가락, 바탕, 타악(큰북, 잔박), 흐름
K={'cine':dict(bpm=96,bass=lambda m,d:strings([m,m-12],d,.03,700)*1.1,ch=lambda m,d:strings([m],max(.18,d*.5),.02,2600)*1.0,ld=lambda m,d:mixn(reed(m,d,.03)*.55,bell(m+12,d+.6,.4)*.35),pad=lambda ms,d:strings(ms,d,.9,1300),k=lambda:drum(95,48,.6,.1),h=lambda:shake(.05)*.5,key=0,sw=0),
 'clay':dict(bpm=112,bass=lambda m,d:reed(m+12,min(d,.28),.03,0)*.8,ch=lambda m,d:pluck(m+12,.5,.8,.985)*.9,ld=lambda m,d:mallet(m,.7)*1.1,pad=lambda ms,d:pad(ms,d)*.5,k=lambda:drum(140,90,.2,.3)*.7,h=lambda:wood(91,.07),key=3,sw=.14),
 'felt':dict(bpm=84,bass=lambda m,d:piano(m,1.6,.9),ch=lambda m,d:piano(m,1.4,1.1)*.7,ld=lambda m,d:musicbox(m+12,1.8)*1.0,pad=lambda ms,d:strings(ms,d,1.2,900)*.7,k=lambda:drum(80,50,.3,.02)*.5,h=lambda:shake(.05)*.25,key=5,sw=0,wz=1),
 'voxel':dict(bpm=118,bass=lambda m,d:tri(m,min(d,.24)),ch=lambda m,d:pulse(m,min(d,.14),.25)*.7,ld=lambda m,d:mixn(mallet(m+12,.5)*.7,pulse(m,min(d,.22),.5,.5)*.35),pad=lambda ms,d:pad(ms,d)*.8,k=lambda:drum(150,55,.22,.1),h=lambda:shake(.04)*.6,key=-2,sw=0),
 'paper':dict(bpm=104,bass=lambda m,d:pluck(m,1.4,.3),ch=lambda m,d:pluck(m,.35,.6)*.8,ld=lambda m,d:wood(m+12,.35)*.9,pad=lambda ms,d:pad(ms,d),k=lambda:drum(110,70,.2,.1)*.5,h=lambda:shake(.05)*.6,key=0,sw=0),
 'pixel':dict(bpm=132,bass=lambda m,d:tri(m,min(d,.2))*1.1,ch=lambda m,d:pulse(m+12,min(d,.1),.125)*.7,ld=lambda m,d:pulse(m,d*.9,.5,1)*.8,pad=lambda ms,d:sum(pulse(ms[j%len(ms)]+12,d,.25)*0 for j in range(1)),k=lambda:np.sign(drum(180,50,.14,0))*.45,h=lambda:np.round(nz(.035)*1.2)*.25*np.exp(-tt(.035)*70),key=2,sw=0,arp=1),
 'ink':dict(bpm=72,bass=lambda m,d:pluck(m,2.2,.15,.997,.6),ch=lambda m,d:pluck(m,1.4,.35,.996,1)*.8,ld=lambda m,d:flute(m,d*1.05,.16,.012)*.8,pad=lambda ms,d:flute(ms[0]+12,d,.06,.004)*.35,k=lambda:drum(120,62,.5,.12),h=lambda:wood(79,.1)*.7,key=-3,sw=.1,pent=1),
 'shadow':dict(bpm=92,bass=lambda m,d:gong(m,2.4)*.8,ch=lambda m,d:bell(m,.9,1.6)*.8,ld=lambda m,d:reed(m,d,.05,.016)*.85,pad=lambda ms,d:pad([ms[0],ms[0]+7],d)*.8,k=lambda:drum(130,70,.4,.2),h=lambda:wood(83,.06)*.8,key=1,sw=.06,phr=1),
 'chalk':dict(bpm=116,bass=lambda m,d:pluck(m,.7,.05,.99)*1.15,ch=lambda m,d:piano(m,.5,.5)*.75,ld=lambda m,d:piano(m+12,.9,.25)*.9,pad=lambda ms,d:pad(ms,d)*.4,k=lambda:brush(.2),h=lambda:brush(.09)*.7,key=-1,sw=.3,walk=1),
 'crayon':dict(bpm=100,bass=lambda m,d:pluck(m+12,.9,.3,.99)*.8,ch=lambda m,d:kalimba(m+12,.9)*.8,ld=lambda m,d:mixn(whistle(m+12,d)*.45,toypiano(m+12,.7)*.35),pad=lambda ms,d:pad(ms,d)*.5,k=lambda:drum(120,80,.18,.2)*.5,h=lambda:shake(.07)*.5,key=4,sw=.08,wz=STY=='crayon')}[STY]
PENT=K.get('pent'); KEY=K['key']
MIN=[0,2,3,5,7,8,11]; MAJ=[0,2,4,5,7,9,11]
if PENT: MIN=[0,3,5,7,10]; MAJ=[0,2,4,7,9]
if K.get('phr'): MIN=[0,1,4,5,7,8,11]
# 화음: 으뜸음 50(레) 기준
PR={'sly':[(50,'m'),(46,'M'),(43,'m'),(45,'M')],'warm':[(50,'M'),(47,'m'),(43,'M'),(45,'M')],'cold':[(50,'m'),(48,'M'),(46,'M'),(45,'M')],'lazy':[(43,'M'),(45,'M'),(50,'M'),(47,'m')],'spring':[(50,'M'),(45,'M'),(47,'m'),(43,'M'),(50,'M'),(43,'M'),(45,'M'),(50,'M')]}
if PENT: PR={k:[(r,'5') for r,_ in v] for k,v in PR.items()}
tri_={'m':(12,15,19),'M':(12,16,19),'5':(12,19,24)}
def melody(major,seed,bars):                              # 두 마디 동기를 조금씩 바꿔 가며 반복
    q=np.random.default_rng(1000+SEED*31+seed); sc=MAJ if major else MIN; n=len(sc); rh=[[1,1,2],[1.5,.5,1,1],[1,.5,.5,2],[2,1,1],[.5,.5,1,2],[1.5,.5,2]]
    A=[rh[q.integers(6)],rh[q.integers(6)]]; ps=[]; p=int(q.integers(n//2,n+2))
    for b in A:
        for _ in b: ps.append(p); p=int(np.clip(p+q.choice([-2,-1,-1,1,1,2,3]),1,n+5))
    out=[]
    for k in range(0,bars,2):
        i=0; sh=[0,1,0,-1][(k//2)%4]; end=(k//2)%2
        for bi,b in enumerate(A):
            pos=0
            for ln in b:
                d=ps[i]+sh
                if bi==1 and pos+ln>=4 and end: d=n if d>n-2 else 0 if d<2 else n
                out.append((4*(k+bi)+pos,ln,62+sc[d%n]+12*(d//n))); pos+=ln; i+=1
    return out
def music(t0,t1,prog,tempo=1,lv=(1,1,1,1,1),bar=4,seed=0,mel=True,tail=.3):
    """lv=(저음,화음,가락,바탕,타악)"""
    if t1-t0<.3: return
    B=60/(K['bpm']*tempo); nb=max(1,round((t1-t0)/(bar*B))); B=(t1-t0)/(nb*bar) if (t1-t0)/(nb*bar*B)<1.35 else B
    major=prog in('warm','lazy','spring'); P=PR[prog]; sw=K['sw']*B*.5; ends=t1+tail
    for b in range(nb+1):
        r,q=P[b%len(P)]; T0=t0+b*bar*B
        if T0>t1-.1: break
        c=[r+x+KEY for x in tri_[q]]
        if lv[3]: add(mus,T0,K['pad'](c,min(bar*B+.5,ends-T0)),.17*lv[3])
        for e in range(bar*2):
            t=T0+e*B/2+(sw if e%2 else 0)
            if t>t1-.06: break
            if lv[0]:
                if K.get('walk'):
                    if e%2==0: add(mus,t,K['bass']([r,r+4 if q=='M' else r+3,r+7,r+9][e//2%4]+KEY-12,B),.36*lv[0])
                elif e%8==0 or (e%8==4 and bar==4): add(mus,t,K['bass'](r+KEY-(12 if e%8==0 else 5),B*1.9),.36*lv[0])
            if lv[1]:
                if K.get('arp'): [add(mus,t+j*B/8,K['ch'](c[j%3],B/8),.15*lv[1],.3*np.sin(e+j)) for j in range(4)]
                elif PENT or K.get('phr'): add(mus,t,K['ch'](c[[0,1,2,1,0,2,1,2][e%8]],B),.18*lv[1],.35*np.sin(e)) if e%3!=2 else None
                elif e%2==1: [add(mus,t,K['ch'](m,B/2),.125*lv[1],p) for m,p in zip(c,(-.4,0,.4))]
            if lv[4]:
                if e%4==0: add(mus,t,K['k'](),.24*lv[4])
                if e%2==1 or STY in('voxel','pixel','chalk'): add(mus,t,K['h'](),.13*lv[4],.4)
    if mel and lv[2]:
        for p,ln,m in melody(major,seed,nb+2):
            t=t0+p*B+(sw if (p*2)%2 else 0)
            if t+ln*B*.5>t1: continue
            add(mus,t,K['ld'](m+KEY,max(.12,min(ln*B*.96,t1-t+.2))),.21*lv[2],.18)
sh=lambda i:st(i)-.2
music(.1,sh('habit'),'sly',1,(1,.9,1,1,.7),seed=1)
music(sh('habit'),sh('arrive'),'warm',1,(.9,1,1,.8,.6),seed=2)
music(sh('arrive'),sh('clear'),'sly',1.1,(1.2,1,.5,1.2,1.1),seed=3)
music(sh('clear')+.1,sh('fake'),'warm',.9,(.5,.6,.8,.6,0),seed=2)
music(sh('fake'),sh('snowcry'),'sly',.95,(.9,.6,.9,.4,.6),seed=4)
music(sh('snowcry'),sh('offer'),'cold',1.25,(1.2,1.2,.6,1.2,1.2),seed=5)
music(sh('offer'),sh('ask0'),'sly',1,(1.1,1,1,1,.9),seed=1)
music(sh('ask0'),wt('ask',3),'cold',.85,(.4,.35,0,1.1,0),mel=False)
music(sh('pick'),wt('shut',5)-.05,'cold',.85,(.6,.6,.7,.9,.15),seed=6,tail=0)
music(sh('winter'),sh('stove'),'cold',.72,(.8,.55,1,1.4,0),seed=7)
music(sh('stove'),wt('sprout',5)-.2,'lazy',.82,(.8,.8,.9,.8,.35),seed=8,tail=0)
s1=wt('sprout',5)+.5; b0=wt('burst',4); t=s1; k=0; AR=[50,53,57,62,65,62,57,53] if not PENT else [50,53,57,62,65,62,60,57]
while t<b0-.04:                                            # 싹이 트며 점점 빨라지는 긴장
    q=(t-s1)/(b0-s1); add(mus,t,K['ch'](AR[k%8]+KEY+(12 if q>.66 else 0),.3),.13+.2*q,.4*(-1)**k)
    if k%4==0: add(mus,t,K['k'](),.14+.3*q); add(mus,t,K['bass'](38+KEY+int(q*4),.5),.16+.2*q)
    t+=.5*60/K['bpm']/(1 if q<.45 else 2); k+=1
add(mus,s1,K['pad']([50+KEY,53+KEY,56+KEY,62+KEY],b0-s1)*np.linspace(.2,1.3,int((b0-s1)*SR)),.3)
music(b0+1.1,sh('fall'),'spring',1.15,(1.1,1.1,1.1,1,1),seed=9)
music(wt('fall',2)+.5,sh('shovel'),'sly',.7,(.6,.3,.55,.5,0),seed=4)
music(sh('shovel'),sh('share'),'warm',.78,(.6,.7,.9,1.1,0),seed=2)
E1=T['total']-2.1
music(sh('share'),sh('spring'),'warm',.95,(.9,1,.8,1,.6),seed=2); music(sh('spring'),sh('moral'),'spring',1.05,(1.1,1.1,1.1,1,1),seed=9); music(sh('moral'),E1,'spring',.95,(.9,.9,.8,1,.5),seed=9)
for j,m in enumerate([38,50,57,62,66,74] if not PENT else [38,50,57,62,64,74]): add(mus,E1+j*.06,(K['bass'] if j<1 else K['ch'])(m+KEY,1.6),.28,(j-2)*.2)
add(mus,E1+.1,K['ld'](74+KEY,1.3),.2); add(mus,E1,K['pad']([50+KEY,54+KEY,57+KEY] if not PENT else [50+KEY,57+KEY],2),.18)
# ---------------------------------------------------------------- 효과음
PX=STY=='pixel'
def wind(d,a,b,s): t=tt(d); return bp(nz(d),a,b)*(.55+.45*np.sin(2*np.pi*.23*t+s))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/.5)
def caw(d=.38,p=430):
    t=tt(d); fr=p*(1+.25*np.sin(np.pi*t/d))*(1+.05*np.sin(2*np.pi*58*t)); x=np.sign(np.sin(2*np.pi*np.cumsum(fr)/SR))*.5+nz(d)*(.1 if PX else .45); return bp(x,800,3400)*np.sin(np.pi*np.minimum(1,t/d))**.6
def tick(m=0): return pulse(82+m+R.integers(0,8),.04,.25)*.7 if PX else wood(70+m+R.uniform(-5,8),.12)
def whoosh(d=.4): t=tt(d); return bp(nz(d),400,3800)*np.sin(np.pi*t/d)**2
def chime(t0,ms,g=.16,dt=.07): [add(fx,t0+k*dt,pulse(m,.12,.5)*.5 if PX else bell(m,1.2),g,.3*(-1)**k) for k,m in enumerate(ms)]
pop=lambda p:np.sin(2*np.pi*(p*tt(.1)+p*5*tt(.1)**2))*np.exp(-tt(.1)*28)
def bird(p): t=tt(.13); return np.sin(2*np.pi*np.cumsum(p+700*np.sin(2*np.pi*11*t))/SR)*np.sin(np.pi*t/.13)
def flap(t0,n,g=.3,dt=.16): [add(fx,t0+k*dt,lp(nz(.12),900)*np.sin(np.pi*tt(.12)/.12)**2,g,.2*(-1)**k) for k in range(n)]
SC='tease habit gran arrive cry clear fake snowcry offer haul ask0 ask pick shut winter beg last stove but sprout what burst fall shovel share spring nokey moral'.split()
for s in SC: add(fx,st(s)-.32,whoosh(),.15)
[add(fx,.1+x,tick(),.16,R.uniform(-.7,.7)) for x in np.sort(R.uniform(0,st('tease')-.5,26))]
add(fx,sh('tease'),wind(sh('habit')-sh('tease')+.4,350,1300,1),.3)
for a,b in((sh('habit'),sh('arrive')),(sh('clear'),sh('fake')),(sh('spring'),T['total']-1)):
    for x in np.arange(a+.2,b-.4,1.25): [add(fx,x+j*.15+R.uniform(0,.1),bird(R.uniform(2900,4000)),.04,R.uniform(-.8,.8)) for j in range(3)]
for k in range(9): add(fx,st('bury')+.9+k*.27,tick(-20),.2,(k%3-1)*.5)
flap(st('arrive')+.1,11,.32); add(fx,st('arrive')+2.0,caw(.34,430),.26,.1); [add(fx,st('cry')-d,caw(.3,p),.28,.1) for d,p in((.45,430),(.14,400))]
c=wt('cry',5); add(fx,c-.2,wind(sh('clear')-c+.2,300,1500,0),.5); add(fx,c,boom(1.2),.35)
add(fx,sh('fake'),wind(sh('snowcry')-sh('fake'),500,1600,2),.14); [add(fx,st('fake')+.3+k*.32,brush(.14),.22,.5) for k in range(10)]
for k in range(12): add(fx,st('fear')-.1+k*.085,wood(84,.06),.07,(-1)**k*.3)
chime(wt('offer',5),[78,85],.16,.16); a,b=sh('haul'),sh('ask0')
for k in range(int((b-a)/.21)): add(fx,a+k*.21,tick(-14),.11,R.uniform(-.6,.6))
for k in range(5): add(fx,st('ask0')+k*.24-.05,tick(-6),.13,-.5+k*.1)
chime(wt('ask',3),[90,97,102],.1,.05); c0=en('ask')+.15
for k in range(int((sh('pick')-c0)/.66)+1): [add(fx,c0+k*.66+j*.055,np.sin(2*np.pi*4300*tt(.04))*np.hanning(int(.04*SR)),.07,.4) for j in range(4)]
chime(wt('pick',3)+.1,[85,92],.1,.09)
sl=wt('shut',5)+.05; add(fx,sl,boom(.7,130,50),.8); add(fx,sl,lp(nz(.25),1200)*np.exp(-tt(.25)*22),.6); add(fx,sl+.17,wood(88,.1),.3); add(fx,sl+.24,wood(95,.08),.25)
add(fx,sh('winter'),wind(sh('stove')-sh('winter'),350,1300,1),.34); [add(fx,st('deny')+x,bell(98,.5),.05,.6) for x in(.5,1.1,1.75)]
a,b=sh('stove'),sh('burst'); fire=np.zeros(int((b-a)*SR)); ix=R.integers(0,len(fire),int((b-a)*14)); fire[ix]=R.uniform(.3,1,len(ix)); add(fx,a,bp(fire,900,5000)*6*env((len(fire)+.5)/SR,.3,2)[:len(fire)],.24,-.5)
t=tt(1.6); add(fx,st('stove')+2.6,np.sin(2*np.pi*(1500+250*t)*t)*env(1.6,.9,.4)*.25+bp(nz(1.6),3000,8000)*env(1.6,.9,.4)*.15,.12,-.5)
for k in range(3): t=tt(1); add(fx,st('but')-.1+k*1.3,lp(nz(1),500)*np.sin(np.pi*t)**2*(1+np.sin(2*np.pi*26*t)),.33,.2)
q=wt('sprout',5); add(fx,q,bp(nz(.09),900,6000)*np.exp(-tt(.09)*50),.6); add(fx,q+.4,pop(480),.45); [add(fx,q+.3+k*.1,pop(380+60*k),.16,(-1)**k*.5) for k in range(9)]; chime(q+.5,[74,79,83,86],.1)
add(fx,wt('many',0)+.1,pop(470),.4); [add(fx,wt('many',3)+k*.07,pop(400+50*k),.2,(-1)**k*.5) for k in range(10)]; [add(fx,wt('many',6)+k*.035,pop(R.uniform(380,1000)),.13,R.uniform(-.8,.8)) for k in range(40)]
s=st('burst')
for x in s+np.sort(R.uniform(.2,1,18))**.6*(b0-s): add(fx,x,bp(nz(.07),500,4500)*np.exp(-tt(.07)*60),R.uniform(.25,.6),R.uniform(-.5,.5))
add(fx,st('what')-.2,lp(nz(b0-st('what')+.2),160)*np.linspace(.05,1,len(nz(b0-st('what')+.2))),1.2)
add(fx,b0,boom(1.8,150,34),1.25); add(fx,b0,lp(nz(.9),2600)*np.exp(-tt(.9)*6),.75); [add(fx,b0+x,bp(nz(.1),400,3500)*np.exp(-tt(.1)*40),.7,p) for x,p in((.05,-.5),(.13,.5),(.24,0))]
[add(fx,b0+.12+x,tick(-4),.2*np.exp(-x*.4),R.uniform(-.9,.9)) for x in np.sort(R.uniform(0,3.8,130))]; [add(fx,b0+.25+k*.4,caw(.26,560+70*k),.3-.07*k,.3+.2*k) for k in range(3)]
t=tt(.45); add(fx,sh('fall'),np.sin(2*np.pi*(1300*t-1100*t*t))*env(.45,.02,.05),.12); add(fx,sh('fall')+.45,lp(nz(.5),900)*np.exp(-tt(.5)*9),.9); add(fx,sh('fall')+.45,boom(.6,100,45),.5); add(fx,wt('fall',3)+.1,bell(97,.6),.08)
add(fx,sh('fall'),wind(sh('shovel')-sh('fall'),350,1200,3),.2); [add(fx,st('shovel')+.1+k*.3,brush(.12),.16,-.4) for k in range(5)]; add(fx,wt('shovel',5)+.2,wood(66,.15),.2)
[add(fx,st('share')+.4+k*.34,lp(nz(.14),1500)*np.exp(-tt(.14)*24),.34,(k%3-1)*.5) for k in range(int((sh('spring')-st('share'))/.34)-1)]
chime(wt('spring',1)+.1,[74,78,81,86,90],.12); [add(fx,wt('spring',5)+k*.13,pop(420+50*k),.24,(k%3-1)*.5) for k in range(8)]; chime(wt('moral',9),[81,86,90],.14,.09)
# ---------------------------------------------------------------- 더빙 + 잔향 + 음악 자동 줄임
for l in T['lines']:
    x,_=sf.read(f"{sys.argv[3]}/{l['id']}.wav"); i=int(l['start']*SR); x=x[:N-i]; vo[i:i+len(x)]+=x
if K.get('wz'):                                           # 오래된 오르골처럼 음높이가 살짝 흔들림
    k=np.arange(N)+SR*.0011*np.sin(2*np.pi*.7*np.arange(N)/SR)+SR*.0004*np.sin(2*np.pi*2.3*np.arange(N)/SR); mus=np.stack([np.interp(k,np.arange(N),mus[:,c]) for c in(0,1)],1)
ir=lambda d,s:np.random.default_rng(s).normal(0,1,int(d*SR))*np.exp(-tt(d)*6/d*1.1)*.02
rev=lambda b,d:np.stack([fftconvolve(b[:,c],ir(d,c))[:N] for c in(0,1)],1)
wet={'pixel':.25,'cine':1.7,'ink':1.6,'shadow':1.4,'chalk':.7}.get(STY,1)
mus=mus+rev(mus,2.2 if wet>1.3 else 1.3)*1.1*wet; fx=fx+rev(fx,1.0)*.7*min(1.3,wet); mus=hp(mus.T,38).T
e=np.abs(vo); w=int(.02*SR); e=np.convolve(e,np.ones(w)/w,'same'); g=np.zeros(N//480+1); cur=0
for k in range(len(g)):
    v=min(1,e[min(N-1,k*480)]/.04); cur+=(v-cur)*(.35 if v>cur else .03); g[k]=cur
g=np.interp(np.arange(N),np.arange(len(g))*480,g)[:,None]
mus/=np.sqrt((mus**2).mean()); mus=np.tanh(mus/3.2)*3.2; fx/=np.abs(fx).max()
mix=vo[:,None]*1.0+mus*.058*(1-.52*g)+fx*.5*(1-.35*g)
fo=int(.6*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]; mix=np.tanh(mix*1.25)/1.25
sf.write(sys.argv[4],mix/np.abs(mix).max()*.9,SR)
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); a=e>.03
print(STY,'대사구간 dB: 목소리 %.1f / 음악+효과 %.1f'%(db(vo[a]),db((mix-vo[:,None])[a])),'비는 구간 음악 %.1f'%db(mus[e<.004]*.058))
