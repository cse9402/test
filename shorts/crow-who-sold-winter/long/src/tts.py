# 3분판 더빙: python tts.py <대본> <음성모델> <ASR모델> <출력폴더> <해설 음성번호>
import json,sys,re,difflib,numpy as np,soundfile as sf,sherpa_onnx as so,os
from scipy.signal import resample_poly,butter,sosfilt
sc,M,A,out,nsid=sys.argv[1:6]; d=json.load(open(sc)); SR=48000; os.makedirs(out,exist_ok=True)
m=so.OfflineTtsSupertonicModelConfig(duration_predictor=f"{M}/duration_predictor.int8.onnx",text_encoder=f"{M}/text_encoder.int8.onnx",vector_estimator=f"{M}/vector_estimator.int8.onnx",vocoder=f"{M}/vocoder.int8.onnx",tts_json=f"{M}/tts.json",unicode_indexer=f"{M}/unicode_indexer.bin",voice_style=f"{M}/voice.bin")
tts=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m,num_threads=2)))
rec=so.OfflineRecognizer.from_sense_voice(model=f"{A}/model.int8.onnx",tokens=f"{A}/tokens.txt",language="ko",use_itn=False,num_threads=2)
# 화자: 음성번호, 말 속도, 음높이 배율
V={"narr":(int(nsid),1.07 if int(nsid)>4 else 1.02,1.0),"crow":(9,1.06,1.0),"kid":(1,.86,1.18),"sq":(3,.92,1.14),"gran":(4,1.0,.90)}
norm=lambda s:re.sub(r'[^가-힣0-9]','',s)
def trim(x):
    n=480; e=np.sqrt(np.array([(x[i:i+n]**2).mean() for i in range(0,len(x)-n,n)])); k=np.where(e>.012)[0]; a=max(0,k[0]*n-1400); y=x[a:min(len(x),(k[-1]+1)*n+4300)].copy(); f=570; y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3); return y
def proc(x,sr,who):
    p=V[who][2]; y=resample_poly(x,int(SR/100),int(round(sr*p/100)))
    if who=='crow': t=np.arange(len(y))/SR; y=np.tanh(y*(1+.16*np.sin(2*np.pi*38*t))*2.2)/2
    y=trim(sosfilt(butter(2,75,'high',fs=SR,output='sos'),y)); a=np.abs(y)>.02; y=y/np.sqrt((y[a]**2).mean())*.13; return np.tanh(y*1.1)/1.1
def hear(y):
    s=rec.create_stream(); s.accept_waveform(SR,y.astype(np.float32)); rec.decode_stream(s); r=s.result; h=[];t=[]
    for a,b in zip(r.tokens,r.timestamps):
        for i,c in enumerate(norm(a)): h.append(c); t.append(b+i*.11)
    return ''.join(h),t,r.text
old={l['id']:l for l in json.load(open(out+'/timing.json'))['lines']} if os.path.exists(out+'/timing.json') else {}
for l in d['lines']:
    o=old.get(l['id'])
    if o and o['text']==l['text']: l.update({k:o[k] for k in('dur','words','env')}); continue   # 바뀐 줄만 다시 녹음
    best=None; ref=norm(l['text'])
    for k in range(6):
        g=so.GenerationConfig(); g.sid=V[l['who']][0]; g.num_steps=14; g.speed=V[l['who']][1]*(1-.025*k); g.extra={"lang":"ko"}; a=tts.generate(l['text'],g)
        y=proc(np.array(a.samples),a.sample_rate,l['who']); H,T,tx=hear(y); q=difflib.SequenceMatcher(None,ref,H,autojunk=False); r=q.ratio()
        if best is None or r>best[0]: best=(r,y,T,q,tx)
        if r>.965: break
    r,y,T,q,tx=best; sf.write(f"{out}/{l['id']}.wav",y,SR); dur=len(y)/SR; pts={}
    for a,b,n in q.get_matching_blocks():
        for i in range(n): pts[a+i]=T[b+i]
    xs=sorted(pts); xp=[-1]+xs+[len(ref)]; fp=[0]+[pts[i] for i in xs]+[dur]; W=[]; p=0
    for w in l['text'].split(): W.append([w,round(float(np.interp(p,xp,fp)),3)]); p+=len(norm(w))
    W[0][1]=0
    for i in range(1,len(W)): W[i][1]=max(W[i][1],round(W[i-1][1]+.08,3))
    l.update(dur=round(dur,3),words=W,env=[round(min(1,float(np.sqrt((y[i:i+1600]**2).mean()))/.16),2) for i in range(0,len(y),1600)]); print(f"{r:.2f} {k+1} {dur:5.2f} {l['id']}",'' if r>.93 else tx,flush=True)
t=.3
for l in d['lines']: l['start']=round(t,3); t+=l['dur']+l['gap']
d['total']=round(t,2); print('TOTAL',t); json.dump(d,open(out+'/timing.json','w'),ensure_ascii=False)
