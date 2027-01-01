import json,sys,numpy as np,soundfile as sf,difflib,re
from scipy.signal import resample_poly,butter,sosfilt
import sherpa_onnx as so
d=json.load(open(sys.argv[1])); SR=48000
import glob; A=glob.glob('asr/*')[0]
rec=so.OfflineRecognizer.from_sense_voice(model=f"{A}/model.int8.onnx",tokens=f"{A}/tokens.txt",language="ko",use_itn=False,num_threads=4)
def trim(x,sr):
    n=int(sr*.01); e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); k=np.where(e>0.012)[0]
    a=max(0,k[0]*n-int(.03*sr)); b=min(len(x),(k[-1]+1)*n+int(.09*sr)); y=x[a:b].copy(); f=int(.012*sr); y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3); return y
norm=lambda s:re.sub(r'[^가-힣a-zA-Z0-9]','',s)
for l in d['lines']:
    x,sr=sf.read(f"raw/{l['id']}.wav"); x=x.astype(np.float64)
    if l['who']=='kid': y=resample_poly(x,100*160,118*147)  # +2.9 semitones
    else: y=resample_poly(x,160,147)
    if l['who']=='crow':
        t=np.arange(len(y))/SR; y=y*(1+.16*np.sin(2*np.pi*38*t)); y=np.tanh(y*2.2)/2.0
    y=sosfilt(butter(2,75,'high',fs=SR,output='sos'),y); y=trim(y,SR)
    act=np.abs(y)>.02; y=y/np.sqrt((y[act]**2).mean())*.13; y=np.tanh(y*1.1)/1.1
    sf.write(f"lines/{l['id']}.wav",y,SR)
    s=rec.create_stream(); s.accept_waveform(SR,y.astype(np.float32)); rec.decode_stream(s); r=s.result
    # char timing: ASR tokens -> script chars
    hyp=[];ht=[]
    for tk,tt in zip(r.tokens,r.timestamps):
        c=norm(tk)
        for i,ch in enumerate(c): hyp.append(ch); ht.append(tt+i*.11)
    ref=norm(l['text']); H=''.join(hyp); sm=difflib.SequenceMatcher(None,ref,H,autojunk=False)
    pts={}
    for a,b,n in sm.get_matching_blocks():
        for i in range(n): pts[a+i]=ht[b+i]
    dur=len(y)/SR; xs=sorted(pts); xp=[-1]+xs+[len(ref)]; fp=[0]+[pts[i] for i in xs]+[dur]
    words=[];p=0
    for w in l['text'].split():
        n=len(norm(w)); words.append([w,round(float(np.interp(p,xp,fp)),3)]); p+=n
    for i in range(1,len(words)): words[i][1]=max(words[i][1],words[i-1][1]+.08)
    words[0][1]=0
    n=SR//30; l['env']=[round(min(1,float(np.sqrt((y[i:i+n]**2).mean()))/.16),2) for i in range(0,len(y),n)]
    l['dur']=round(dur,3); l['words']=words
    print(f"{sm.ratio():.2f} {dur:5.2f}s {l['id']:7s} {r.text}")
t=.25
for l in d['lines']: l['start']=round(t,3); t+=l['dur']+l['gap']
d['total']=round(t,2); print('total',t)
json.dump(d,open(sys.argv[2],'w'),ensure_ascii=False,indent=None)
