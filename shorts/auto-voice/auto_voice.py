#!/usr/bin/env python3
"""쇼츠 목소리 자동화: 내용에 맞는 목소리를 고르고, 더빙하고, 영상에 입히고, 성과로 배운다.

  plan   어떤 목소리를 고를지만 보기
  make   한 편 더빙 (영상을 주면 소리까지 교체)
  batch  여러 편을 한 번에 (편마다 다른 목소리를 배정)
  learn  유튜브 스튜디오 성과표(CSV)를 읽어 다음 선택에 반영
"""
import argparse,csv,datetime,difflib,hashlib,json,os,re,shlex,shutil,subprocess,sys,tempfile
from concurrent.futures import ProcessPoolExecutor
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__)); HOME=os.environ.get('AUTO_VOICE_HOME',os.path.expanduser('~/.cache/auto-voice')); SR=48000
CFG=json.load(open(f'{HERE}/concepts.json')); CON={c['id']:c for c in CFG['concepts']}
norm=lambda s:re.sub(r'[^가-힣0-9]','',s)
def load(p,d): return json.load(open(p)) if os.path.exists(p) else d
def num(s):
    m=re.search(r'-?[\d,]*\.?\d+',str(s or '')); return float(m.group().replace(',','')) if m else None

# ------------------------------------------------------------ 1. 고르기
def results():
    """성과표: 조회수가 적은 영상은 그만큼 약하게 반영한다. 점수 = 골라 본 비율 x 평균 조회율"""
    p=f'{HERE}/results.csv'; R=[]
    for r in (csv.DictReader(open(p,encoding='utf-8-sig')) if os.path.exists(p) else []):
        v,c,a=num(r.get('조회수')),num(r.get('골라본비율')),num(r.get('평균조회율'))
        if r.get('콘셉트') in CON and a: R.append((r['콘셉트'],(c if c else 60)/100*min(a,150)/100,min(1,(v or 0)/1000)))
    m=sum(y*w for _,y,w in R)/max(1e-9,sum(w for *_,w in R)) if R else 1
    return [(c,y/m,w) for c,y,w in R if w>0]
def choose(title,desc,script,style,recent,avoid=()):
    body=' '.join(l['text'] for l in script['lines']); R=results(); boost=load(f'{HERE}/trends.json',{}).get('boost',{}); rows=[]
    sids={CFG['characters'][l['who']][0] for l in script['lines'] if l['who'] in CFG['characters']}
    rng=np.random.default_rng(int(hashlib.md5((title+style).encode()).hexdigest()[:8],16))
    for c in CFG['concepts']:
        k=[w for w in c['keywords'] if w in title]; d=[w for w in c['keywords'] if w in desc and w not in k]; b=[w for w in c['keywords'] if w in body and w not in k+d]
        fit=.16*len(k)+.10*len(d)+.02*min(4,len(b))+(.30 if style in c['styles'][:1] else .18 if style in c['styles'] else 0)
        prior=1+min(.6,fit)-.3+max(-.2,min(.2,boost.get(c['id'],0)))
        mine=[(y,w) for i,y,w in R if i==c['id']]; n=sum(w for _,w in mine); K=3.0
        score=(K*prior+sum(y*w for y,w in mine))/(K+n)
        if R: score+=rng.normal(0,.10/np.sqrt(1+n))          # 덜 써 본 목소리도 가끔 시험한다
        last=[r for r in recent[-2:] if r==c['id']]; score-=.35*len(last)+.06*recent[-10:].count(c['id'])
        why=[f'제목 "{w}"' for w in k]+[f'소개 "{w}"' for w in d]+([f'{style} 화면'] if style in c['styles'] else [])+([f'내 채널 성과 {len(mine)}편'] if mine else [])
        vs=[v for v in c['voices'] if v[0] not in sids] or c['voices']; rows.append(dict(id=c['id'],name=c['name'],score=round(float(score),3),why=why or ['기본값'],voices=vs))
    return sorted(rows,key=lambda r:-r['score'])
def warn(title,desc,script):
    t=title+desc+' '.join(l['text'] for l in script['lines'])
    return [f'{k}({", ".join(w for w in ws if w in t)})' for k,ws in CFG['sensitive'].items() if any(w in t for w in ws)]

# ------------------------------------------------------------ 2. 목소리 만들기
class Voice:
    def __init__(s,threads=2):
        import sherpa_onnx as so,glob; s.so=so; M=glob.glob(f'{HOME}/*supertonic*')[0]; A=glob.glob(f'{HOME}/*sense-voice*')[0]
        m=so.OfflineTtsSupertonicModelConfig(duration_predictor=f'{M}/duration_predictor.int8.onnx',text_encoder=f'{M}/text_encoder.int8.onnx',vector_estimator=f'{M}/vector_estimator.int8.onnx',vocoder=f'{M}/vocoder.int8.onnx',tts_json=f'{M}/tts.json',unicode_indexer=f'{M}/unicode_indexer.bin',voice_style=f'{M}/voice.bin')
        s.t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m,num_threads=threads)))
        s.r=so.OfflineRecognizer.from_sense_voice(model=f'{A}/model.int8.onnx',tokens=f'{A}/tokens.txt',language='ko',use_itn=False,num_threads=threads)
    def hear(s,y,sr=SR):
        from scipy.signal import resample_poly
        st=s.r.create_stream(); st.accept_waveform(16000,resample_poly(y,1,sr//16000).astype(np.float32)); s.r.decode_stream(st); h=[];t=[]
        for a,b in zip(st.result.tokens,st.result.timestamps):
            for i,c in enumerate(norm(a)): h.append(c); t.append(b+i*.11)
        return ''.join(h),t
    def say(s,text,v,fx='',tries=5,want=None):
        """읽힌 뒤 다시 받아써서, 대본과 가장 잘 맞는 녹음을 고른다"""
        from scipy.signal import resample_poly,butter,sosfilt
        ref=norm(text); best=None; sp=v[1]
        if len(ref)<12: tries*=2                                  # 짧은 외침은 잘못 읽히기 쉬워 더 여러 번 읽힌다
        for k in range(tries):
            g=s.so.GenerationConfig(); g.sid=v[0]; g.num_steps=14; g.speed=sp*(1-.02*(k%3)); g.extra={'lang':'ko'}; a=s.t.generate(text,g)
            y=resample_poly(np.array(a.samples),int(SR/100),int(round(a.sample_rate*v[2]/100)))
            if fx=='rough': t=np.arange(len(y))/SR; y=np.tanh(y*(1+.16*np.sin(2*np.pi*38*t))*2.2)/2
            y=sosfilt(butter(2,75,'high',fs=SR,output='sos'),y); n=480; e=np.sqrt((y[:len(y)//n*n].reshape(-1,n)**2).mean(1)); q=np.where(e>.012)[0]
            y=y[max(0,q[0]*n-1400):(q[-1]+1)*n+4300].copy(); f=570; y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3)
            y=y/np.sqrt((y[np.abs(y)>.02]**2).mean())*.13; y=np.tanh(y*1.1)/1.1; H,T=s.hear(y); m=difflib.SequenceMatcher(None,ref,H,autojunk=False)
            q=len(y)/SR/want if want else 1; good=m.ratio()-.5*max(0,abs(q-1)-.04)      # 정해진 길이에 가까운 녹음을 고른다
            if best is None or good>best[0]: best=(good,y,T,m)
            if good>.95: break
            if want and abs(q-1)>.05: sp=float(np.clip(sp*q,v[1]*.84,v[1]*1.25))
        _,y,T,m=best; r=m.ratio(); dur=len(y)/SR; pts={p+i:T[q+i] for p,q,n in m.get_matching_blocks() for i in range(n)}; xs=sorted(pts); W=[]; p=0
        for w in text.split(): W.append([w,round(float(np.interp(p,[-1]+xs+[len(ref)],[0]+[pts[i] for i in xs]+[dur])),3)]); p+=len(norm(w))
        W[0][1]=0
        for i in range(1,len(W)): W[i][1]=max(W[i][1],round(W[i-1][1]+.08,3))
        return r,y,W
def tone(y):
    """억양 폭(반음): 소리가 얼마나 단조롭지 않은지"""
    from scipy.signal import resample_poly
    x=resample_poly(y,1,6); f=[]                                  # 8kHz
    for i in range(0,len(x)-400,160):
        w=x[i:i+400]*np.hanning(400)
        if np.sqrt((w**2).mean())<.015: continue
        c=np.fft.irfft(np.abs(np.fft.rfft(w,1024))**2)[:130]; k=20+int(np.argmax(c[20:])); 
        if c[k]>.45*c[0]: f.append(8000/k)
    if len(f)<8: return 0
    s=12*np.log2(np.array(f)/np.median(f)); return float(np.percentile(s,90)-np.percentile(s,10))
def ffmpeg(y,af):
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        import soundfile as sf; sf.write(t.name,y,SR); return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',t.name,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy()
def fit(y,W,old,split=True):
    """이미 만든 영상에 맞추기: 쉼표로 나눈 마디마다 원래 자막이 뜨는 시각에 맞춰 빠르기를 조절한다"""
    words=[w for w,_ in W]; cut=[0]
    for i,w in enumerate(words[:-1]):                             # 세 글자 이하 짧은 마디는 낱말이 잘리지 않게 다음 마디와 붙인다
        if split and re.search(r'[,.!?]$',w) and len(norm(''.join(words[cut[-1]:i+1])))>3 and len(norm(''.join(words[i+1:])))>3: cut.append(i+1)
    n=len(y); e=np.convolve(np.abs(y),np.ones(960)/960,'same'); at=[0]
    for i in cut[1:]:
        c=int(W[i][1]*SR); a,b=max(at[-1]+4800,c-8600),min(n-4800,c+2400); at.append(a+int(np.argmin(e[a:b])) if b>a else c)
    at.append(n); ow=[t for _,t in old['words']]; st=[ow[i] for i in cut]+[old['dur']]; room=int((old['dur']+old['gap']*.8)*SR); out=np.zeros(room+SR); pos=0
    for j in range(len(cut)):
        g=y[at[j]:at[j+1]]; D=st[j+1]-st[j]; k=float(np.clip(len(g)/SR/D,.84,1.28))
        if abs(k-1)>.015: g=ffmpeg(g,f'rubberband=tempo={k:.4f}:formant=preserved:pitchq=quality')
        f=240; g[:f]*=np.linspace(0,1,f); g[-f:]*=np.linspace(1,0,f); i=max(pos,int(st[j]*SR)); g=g[:len(out)-i]; out[i:i+len(g)]+=g; pos=i+len(g)
    over=max(0,pos-room)/SR; out=out[:min(pos,room)]; out[-1440:]*=np.linspace(1,0,1440); return out,over

# ------------------------------------------------------------ 3. 한 편 만들기
def make(j):
    import soundfile as sf
    out=j['out']; os.makedirs(out+'/voices',exist_ok=True); S=json.load(open(j['script'])); old={l['id']:l for l in json.load(open(j['timing']))['lines']} if j.get('timing') else None
    V=Voice(j.get('threads',2)); top=j['rank']; narr=[l for l in S['lines'] if l['who']=='narr'] or S['lines']; tests=[]; log=[]
    for r in top[:2]:                                             # 첫 두 문장을 네 가지 목소리로 시험
        for v in r['voices'][:2]:
            a=[V.say(l['text'],v,tries=2) for l in narr[:2]]; clear=float(np.mean([q[0] for q in a])); d=len(a[0][1])/SR; want=old[narr[0]['id']]['dur'] if old else min(3.2,d)
            t=tone(np.concatenate([q[1] for q in a])); hook=max(0,1-abs(d/want-1)); tests.append(dict(concept=r['id'],name=r['name'],voice=v,clear=round(clear,3),first=round(d,2),tone=round(t,1),total=round(r['score']-top[0]['score']+.6*clear+.15*hook+.15*min(1,t/10),3)))
    b=max(tests,key=lambda t:t['total']); c=CON[b['concept']]; v=b['voice']; lines=[]; t=.3
    for i,l in enumerate(S['lines']):
        l=dict(l); n=l['who']=='narr' or l['who'] not in CFG['characters']; p=f"{out}/voices/{l['id']}.wav"
        if not n and j.get('voices'): shutil.copy(f"{j['voices']}/{l['id']}.wav",p); y=None
        else:
            u=([v[0],v[1]*(1.04 if l is not None and i<1 else .97 if i==len(S['lines'])-1 else 1),v[2]],'') if n else (CFG['characters'][l['who']][:3],CFG['characters'][l['who']][3])
            r,y,W=V.say(l['text'],*u,want=old[l['id']]['dur'] if old else None); over=0
            ok=lambda q:difflib.SequenceMatcher(None,norm(l['text']),V.hear(q)[0],autojunk=False).ratio(); r2=r
            if old:
                raw=y; y,over=fit(raw,W,old[l['id']]); r2=ok(y)
                if r2<r-.02: z,o2=fit(raw,W,old[l['id']],False); y,over,r2=max((y,over,r2),(z,o2,ok(z)),key=lambda q:q[2])   # 맞추다 발음이 나빠지면 자르지 않는다
            sf.write(p,y,SR); log.append((l['id'],round(r2,2),round(over,2)))
        if old: l=old[l['id']]
        else:
            y=y if y is not None else sf.read(p)[0]; l.update(gap=round(l['gap']*(c['pause'] if n else 1),2),dur=round(len(y)/SR,3),words=W,env=[round(min(1,float(np.sqrt((y[k:k+1600]**2).mean()))/.16),2) for k in range(0,len(y),1600)]); l['start']=round(t,3); t+=l['dur']+l['gap']
        lines.append(l)
    T=json.load(open(j['timing'])) if old else dict(title=S.get('title',''),lines=lines,total=round(t,2)); json.dump(T,open(out+'/timing.json','w'),ensure_ascii=False)
    res=dict(name=j['name'],title=j['title'],concept=c['id'],concept_name=c['name'],voice=v,why=next(r['why'] for r in top if r['id']==c['id']),tests=tests,clear=round(float(np.mean([q[1] for q in log])),3),check=[q for q in log if q[1]<.8 or q[2]>.02],total=T['total'],date=str(datetime.date.today()))
    mix=f'{out}/mix.wav'                                          # 음악과 섞기
    if j.get('score'): subprocess.run([a.format(timing=out+'/timing.json',voices=out+'/voices',out=mix,python=sys.executable) for a in shlex.split(j['score'])],check=True,capture_output=True)
    else:
        x=np.zeros(int(T['total']*SR)+SR)
        for l in T['lines']: y,_=sf.read(f"{out}/voices/{l['id']}.wav"); i=int(l['start']*SR); y=y[:len(x)-i]; x[i:i+len(y)]+=y
        sf.write(f'{out}/voice.wav',x[:int(T['total']*SR)],SR)
        if j.get('music'): subprocess.run(['ffmpeg','-v','error','-y','-i',f'{out}/voice.wav','-stream_loop','-1','-i',j['music'],'-filter_complex',f"[0]asplit[v][k];[1]volume=.28[m];[m][k]sidechaincompress=threshold=.02:ratio=5:attack=20:release=400[d];[v][d]amix=2:normalize=0:duration=first",'-ar',str(SR),mix],check=True)
        else: shutil.copy(f'{out}/voice.wav',mix)
    I=re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',mix,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1]
    final=f"{out}/{j['name']}.m4a"; subprocess.run(['ffmpeg','-v','error','-y','-i',mix,'-af',f'volume={-14-float(I):.2f}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=disabled,aresample={SR}','-c:a','aac','-b:a','192k',final],check=True); res['audio']=final
    for k,tag in (('video',''),('web','_web')):                   # 그림은 그대로 두고 소리만 바꾼다
        if j.get(k): p=f"{out}/{j['name']}{tag}.mp4"; subprocess.run(['ffmpeg','-v','error','-y','-i',j[k],'-i',final,'-map','0:v','-map','1:a','-c:v','copy','-c:a',*(['copy'] if not tag else ['aac','-b:a','112k']),'-movflags','+faststart',p],check=True); res[k]=p
    json.dump(res,open(out+'/choice.json','w'),ensure_ascii=False,indent=1); return res
def remember(rs):
    p=f'{HERE}/history.json'; H=[h for h in load(p,[]) if h['name'] not in {r['name'] for r in rs}]+[{k:r[k] for k in('name','title','concept','voice','date')} for r in rs]; json.dump(H,open(p,'w'),ensure_ascii=False,indent=1)
def show(r): print(f"{r['name']}: {r['concept_name']} (목소리 {r['voice'][0]}번, 빠르기 {r['voice'][1]}, 음높이 {r['voice'][2]}) | 이유 {', '.join(r['why'])} | 받아쓰기 일치 {r['clear']} | {r['total']}초"+(f" | 확인할 문장 {r['check']}" if r['check'] else ''),flush=True)

# ------------------------------------------------------------ 4. 성과 배우기
def learn(path):
    """유튜브 스튜디오 CSV(한국어·영어 열 이름)를 읽어 제목으로 짝을 맞춘다"""
    H=load(f'{HERE}/history.json',[]); R=list(csv.DictReader(open(path,encoding='utf-8-sig'))); cols=R[0].keys() if R else []
    def col(*ps): return next((c for p in ps for c in cols if re.search(p,c,re.I)),None)
    ti,vw,ch,av=col('제목','title'),col('참여 조회','engaged','^조회수','^views'),col('골라|선택|계속 시청|stayed|chose|viewed \\(vs'),col('평균 조회율|평균조회율','average percentage viewed')
    if not ti or not av: sys.exit(f'제목과 평균 조회율 열을 찾지 못했습니다. 파일에 있는 열: {list(cols)}')
    key=lambda s:norm(s)+''.join(re.findall('[a-zA-Z]+',s)).lower(); p=f'{HERE}/results.csv'; F=['영상','콘셉트','조회수','골라본비율','평균조회율','기록일']; O={r['영상']:r for r in csv.DictReader(open(p,encoding='utf-8-sig'))} if os.path.exists(p) else {}; n=0
    for r in R:
        m=[h for h in H if key(h['title']) and (key(h['title']) in key(r[ti]) or key(r[ti]) and key(r[ti]) in key(h['title']))]
        if m and num(r[av]): h=m[-1]; n+=1; O[h['name']]=dict(zip(F,[h['name'],h['concept'],r.get(vw) or '',r.get(ch) or '' if ch else '',r[av],datetime.date.today()]))
    with open(p,'w',encoding='utf-8-sig',newline='') as f: w=csv.DictWriter(f,F); w.writeheader(); w.writerows(O.values())
    print(f'성과 {n}편 반영 (전체 {len(O)}편)'+('' if ch else ' | 골라 본 비율 열이 없어 60%로 가정했습니다')); best={}
    for c,y,w in results(): best.setdefault(c,[]).append((y,w))
    for c,v in sorted(best.items(),key=lambda q:-sum(a*b for a,b in q[1])/sum(b for _,b in q[1])): print(f"  {CON[c]['name']}: 채널 평균의 {sum(a*b for a,b in v)/sum(b for _,b in v)*100:.0f}% ({len(v)}편)")

if __name__=='__main__':
    a=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter); q=a.add_subparsers(dest='cmd',required=True)
    for c in('plan','make'):
        p=q.add_parser(c); p.add_argument('--script',required=True,help='대본 JSON'); p.add_argument('--title',required=True); p.add_argument('--desc',default=''); p.add_argument('--style',default=''); p.add_argument('--sid',type=int,help='해설 목소리 번호를 고정한다(시리즈 통일용)'); p.add_argument('--concept',help='직접 고를 때')
        if c=='make': [p.add_argument('--'+k) for k in('name','video','web','timing','voices','score','music')]; p.add_argument('--out',required=True)
    p=q.add_parser('batch'); p.add_argument('jobs'); p.add_argument('--only'); p.add_argument('--workers',type=int,default=max(1,(os.cpu_count() or 2)//2)); p.add_argument('--dry',action='store_true')
    p=q.add_parser('learn'); p.add_argument('csv'); A=a.parse_args()
    if A.cmd=='learn': learn(A.csv); sys.exit()
    J=json.load(open(A.jobs)) if A.cmd=='batch' else [dict(vars(A),name=getattr(A,'name',None) or re.sub(r'\W+','_',A.title)[:30])]
    names={j['name'] for j in J}; recent=[h['concept'] for h in load(f'{HERE}/history.json',[]) if h['name'] not in names]
    for j in J:
        S=json.load(open(j['script'])); j['rank']=choose(j['title'],j.get('desc',''),S,j.get('style',''),recent); 
        if j.get('concept'): j['rank']=[r for r in j['rank'] if r['id']==j['concept']] or sys.exit(f"없는 콘셉트: {j['concept']}")
        if j.get('sid') is not None:                              # 그 번호를 쓰는 콘셉트만 남기고 목소리를 고정
            j['rank']=[{**r,'voices':[v for v in r['voices'] if v[0]==j['sid']]} for r in j['rank'] if any(v[0]==j['sid'] for v in r['voices'])] or sys.exit(f"{j['sid']}번 목소리를 쓰는 콘셉트가 없습니다")
        recent.append(j['rank'][0]['id']); w=warn(j['title'],j.get('desc',''),S)
        if A.cmd=='plan' or getattr(A,'dry',False): print(f"[{j['name']}] "+' > '.join(f"{r['name']} {r['score']} ({', '.join(r['why'])})" for r in j['rank'][:3]))
        if w: print(f"  주의: {' / '.join(w)} 주제로 보입니다. AI 목소리를 전문가처럼 쓰면 유튜브 수익 창출에서 제외될 수 있어 본인 목소리를 권합니다.")
    if A.cmd=='batch':                                            # 같은 콘셉트가 겹치면 편마다 다른 목소리를 쓴다
        for c in CON:
            same=[j for j in J if j['rank'][0]['id']==c]
            for i,j in enumerate(same): vs=j['rank'][0]['voices']; j['rank']=[dict(j['rank'][0],voices=vs if len(same)==1 else [vs[i%len(vs)]])]
    if A.cmd=='plan' or getattr(A,'dry',False): sys.exit()
    if A.cmd=='make': r=[make(J[0])]; show(r[0])
    else:
        J=[j for j in J if not A.only or j['name'] in A.only.split(',')]; r=[]
        with ProcessPoolExecutor(A.workers) as ex:
            for x in ex.map(make,J): show(x); r.append(x)
    remember(r)
