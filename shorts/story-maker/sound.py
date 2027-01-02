# 이야기 파일의 장면에 맞춰 배경음악·효과음·더빙을 섞는다: python sound.py <이야기.json> <timing.json> <대사 폴더> <출력.wav>
# 악기와 섞는 방법은 1편의 audio.py를 그대로 쓴다(악기 부분과 마지막 섞기 부분만 불러온다).
import json,os,sys
HERE=os.path.dirname(os.path.abspath(__file__)); SJ=json.load(open(sys.argv[1])); sys.argv=[sys.argv[0],SJ.get('style','cine'),*sys.argv[2:]]
SRC=open(HERE+'/../crow-who-sold-winter/long/src/audio.py',encoding='utf-8').read(); cut=lambda a,b:SRC[SRC.index(a):SRC.index(b)]
exec(SRC[:SRC.index("sh=lambda i:")]); exec(cut("PX=STY=='pixel'","SC='tease"))
SEED=SJ.get('seed',1); R=np.random.default_rng(SEED); KEY=K['key']+SJ.get('key',0); K['key']=KEY; K['bpm']*=SJ.get('tempo',1)
S=SJ['scenes']; A0=[.1 if i==0 else st(s['at'])-.2 for i,s in enumerate(S)]; A1=A0[1:]+[T['total']]
def when(w,a):                                            # 숫자는 장면 시작 뒤 초, ["대사",낱말,밀기]는 낱말 시각
    if not isinstance(w,list): return a+float(w)
    l=L[w[0]]; i=w[1] if len(w)>1 else 0; n=len(l['words']); o=w[2] if len(w)>2 else 0
    return l['start']+o+(l['dur'] if i=='end' else l['words'][i if i<0 else min(i,n-1)][1])
# ---------------------------------------------------------------- 음악: 분위기가 바뀔 때마다 새 가락
MOOD={'sly':('sly',1,(1.05,1,1,1,.85)),'warm':('warm',.9,(.8,.85,1,1,.3)),'cold':('cold',1.1,(1.1,1,.6,1.2,.9)),'lazy':('lazy',.95,(.9,.9,.9,.8,.5)),'spring':('spring',1.05,(1,1.1,1,1,.8)),'tense':('cold',.85,(.4,.35,0,1.1,0))}
seg_=[]; cur=None
for s,a,b in zip(S,A0,A1):
    m=s.get('bgm',cur); 
    if seg_ and m==cur: seg_[-1][2]=b
    else: seg_.append([m,a,b])
    cur=m
E1=T['total']-2.1
for i,(m,a,b) in enumerate(seg_):
    if m in MOOD: p,t,lv=MOOD[m]; music(a,min(b,E1),p,t,lv,seed=SEED+list(MOOD).index(m))
for j,m in enumerate([38,50,57,62,66,74]): add(mus,E1+j*.06,(K['bass'] if j<1 else K['ch'])(m+KEY,1.6),.28,(j-2)*.2)
add(mus,E1+.1,K['ld'](74+KEY,1.3),.2); add(mus,E1,K['pad']([50+KEY,54+KEY,57+KEY],2),.18)
# ---------------------------------------------------------------- 효과음
ru=lambda a,b:float(R.uniform(a,b)); span=lambda a,b,d:np.arange(a+.1,b-.15,d)
def knock(t,g): [add(fx,t+k*.13,mixn(wood(64,.16),lp(nz(.05),1500)*np.exp(-tt(.05)*60)),.5*g) for k in range(3)]
def splash(t,g): add(fx,t,bp(nz(.7),500,7000)*np.exp(-tt(.7)*7),.55*g); [add(fx,t+.1+k*.06,pop(ru(300,900)),.16*g,ru(-.5,.5)) for k in range(9)]
def whisper(t,g): [add(fx,t+k*.11,bp(nz(.09),2500,8500)*np.sin(np.pi*tt(.09)/.09)**2,.14*g*ru(.5,1),ru(-.4,.4)) for k in range(9) if k%4!=3]
def creak(t,g): d=.5; x=tt(d); add(fx,t,bp(np.sign(np.sin(2*np.pi*np.cumsum(70+40*np.sin(2*np.pi*1.7*x))/SR))*.5,300,2600)*np.sin(np.pi*x/d)**.7,.22*g)
def whistle_(t,g): [add(fx,t+a,whistle(m,d),.1*g,.2) for a,d,m in((0,.3,79),(.34,.22,83),(.6,.5,81))]
def giggle(t,g): [add(fx,t+k*.12,np.sin(2*np.pi*np.cumsum(ru(620,820)*(1-.25*tt(.09)/.09))/SR*1.)*np.sin(np.pi*tt(.09)/.09)**1.5,.09*g,(-1)**k*.5) for k in range(8)]
def spill(t,g): add(fx,t,lp(nz(.6),1600)*np.exp(-tt(.6)*6),.3*g); [add(fx,t+x,tick(-6),.19*g*np.exp(-x*.5),ru(-.8,.8)) for x in np.sort(R.uniform(0,2.4,80))]
ONE={'caw':lambda t,g:add(fx,t,caw(.34,430),.28*g,.1),'chime':lambda t,g:chime(t,[78,83,90],.13*g,.08),'pop':lambda t,g:add(fx,t,pop(470),.4*g),'bell':lambda t,g:add(fx,t,bell(88,1.4),.14*g),'boom':lambda t,g:add(fx,t,boom(1.0,120,42),.7*g),
 'whoosh':lambda t,g:add(fx,t-.1,whoosh(.45),.28*g),'plop':lambda t,g:(add(fx,t,pop(260),.3*g),add(fx,t+.03,wood(60,.14),.22*g)),'drip':lambda t,g:(add(fx,t,pop(720),.3*g),add(fx,t+.16,pop(980),.14*g)),'write':lambda t,g:[add(fx,t+k*.12,brush(.1),.24*g,-.2) for k in range(5)],
 'flap':lambda t,g:flap(t,7,.32*g),'knock':knock,'splash':splash,'whisper':whisper,'creak':creak,'whistle':whistle_,'giggle':giggle,'spill':spill}
def cricket(a,b,g): [[add(fx,x+j*.055,np.sin(2*np.pi*4300*tt(.04))*np.hanning(int(.04*SR)),.05*g,.4) for j in range(4)] for x in span(a,b,.66)]
def birds(a,b,g): [[add(fx,x+j*.15+ru(0,.1),bird(ru(2900,4000)),.035*g,ru(-.8,.8)) for j in range(3)] for x in span(a+.1,b,1.3)]
def steps(a,b,g): [add(fx,x,tick(-16),.1*g,ru(-.6,.6)) for x in span(a,b,.19)]
ALL={'cricket':cricket,'birds':birds,'steps':steps,'wind':lambda a,b,g:add(fx,a,wind(max(.6,b-a),350,1300,1),.25*g)}
for i,(s,a,b) in enumerate(zip(S,A0,A1)):
    if i: add(fx,a-.12,whoosh(),.13)
    for q in s.get('sfx',[]):
        n,w,g=q[0],q[1],q[2] if len(q)>2 else 1
        if n in ALL: t0=a if w=='scene' else when(w,a); ALL[n](t0,b if w=='scene' or n=='wind' else min(b,t0+1.5),g)
        else: ONE[n](max(.02,when(w,a)),g)
exec(SRC[SRC.index("# ---------------------------------------------------------------- 더빙 + 잔향"):])
