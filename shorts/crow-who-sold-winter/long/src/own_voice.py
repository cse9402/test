# 직접 녹음한 해설을 영상에 맞춘다: python own_voice.py <녹음파일> <timing-X.json> <기존 음성폴더> <ASR모델> <출력폴더>
# 문장 순서가 바뀌거나 틀려서 다시 읽은 문장이 있어도 대본과 대조해 찾고, 같은 문장은 마지막에 읽은 것을 쓴다.
import sys,json,re,os,shutil,difflib,subprocess,tempfile,numpy as np,soundfile as sf,sherpa_onnx as so
rec,tj,src,A,out=sys.argv[1:6]; SR=48000; os.makedirs(out,exist_ok=True); T=json.load(open(tj)); norm=lambda s:re.sub(r'[^가-힣0-9]','',s)
def ff(i,af): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',i,'-af',af,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
x=ff(rec,'highpass=f=75,afftdn=nr=12:nf=-45')
asr=so.OfflineRecognizer.from_sense_voice(model=f"{A}/model.int8.onnx",tokens=f"{A}/tokens.txt",language="ko",use_itn=False,num_threads=4)
def hear(y): s=asr.create_stream(); s.accept_waveform(SR,y); asr.decode_stream(s); return norm(s.result.text)
# 0.45초 이상 조용한 곳에서 나눈다
n=480; e=np.sqrt((x[:len(x)//n*n].reshape(-1,n)**2).mean(1)); th=max(np.percentile(e,10)*3.5,np.percentile(e,95)*.06); on=np.where(e>th)[0]; seg=[]
for k in on:
    if seg and k-seg[-1][1]<=45: seg[-1][1]=k
    else: seg.append([k,k])
seg=[(max(0,a*n-2400),min(len(x),(b+1)*n+4800)) for a,b in seg if b-a>=12]; txt=[hear(x[a:b]) for a,b in seg]; bad=[]
for l in T['lines']:
    if l['who']!='narr': shutil.copy(f"{src}/{l['id']}.wav",out); continue
    ref=norm(l['text']); c=[]
    for i in range(len(seg)):
        for j in range(i,min(i+5,len(seg))):
            if seg[j][1]-seg[i][0]<20*SR: c.append((difflib.SequenceMatcher(None,ref,''.join(txt[i:j+1]),autojunk=False).ratio(),i,j))
    top=max(c)[0]; r,i,j=max((q for q in c if q[0]>=top-.04),key=lambda q:(q[2],q[0]))
    y=x[seg[i][0]:seg[j][1]]; d=len(y)/SR; k=float(np.clip(d/l['dur'],.9,1.22))
    with tempfile.NamedTemporaryFile(suffix='.wav') as f: sf.write(f.name,y,SR); y=ff(f.name,f'rubberband=tempo={k:.4f}:formant=preserved:pitchq=quality').copy()
    room=int((l['dur']+l['gap']*.8)*SR); over=len(y)>room; y=y[:room]; f=480; y[:f]*=np.linspace(0,1,f); y[-f*3:]*=np.linspace(1,0,f*3)
    a=np.abs(y)>.02*np.abs(y).max(); y=y/np.sqrt((y[a]**2).mean())*.13; y=np.tanh(y*1.1)/1.1; sf.write(f"{out}/{l['id']}.wav",y,SR)
    w='' if r>.85 and not over else '<- 확인'; bad+=[l['id']] if w else []; print(f"{r:.2f} 녹음 {d:4.1f}초 -> {len(y)/SR:4.1f}초 (기존 {l['dur']:.1f}) {l['text'][:22]} {w}")
print('다시 확인할 문장',len(bad),bad)
