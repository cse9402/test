#!/usr/bin/env python3
"""이야기 파일 하나로 쇼츠 한 편을 끝까지 만든다. 여러 편을 주면 연달아 만든다.

  python make.py moon name rumor        # 정한 이야기만
  python make.py --all                  # stories/ 전체 (이미 끝난 편은 건너뛴다)
  python make.py --check moon           # 만들지 않고 이야기 파일만 검사
  python make.py --plan 2027-01-05 --days 화,금 --time 19:00   # 완성한 편에 올릴 날짜 배정

순서: 이야기 검사 → 더빙 → 음악·효과음 → 장면별 그리기(4개 동시) → 합치기 → 점검 → 표지와 업로드 정보
한 장면만 고치면 그 장면만 다시 그린다. 결과는 OUT(기본: ~/story-maker-out)에 모인다."""
import argparse,concurrent.futures as cf,datetime as dt,glob,hashlib,json,math,os,re,subprocess as sp,sys
HERE=os.path.dirname(os.path.abspath(__file__)); AV=os.path.join(HERE,'..','auto-voice'); FPS=24
WORK=os.environ.get('WORK',os.path.expanduser('~/.cache/story-maker/work')); OUT=os.environ.get('OUT',os.path.expanduser('~/story-maker-out'))
Q=os.path.join(HERE,'queue.json'); COL='-colorspace bt709 -color_primaries bt709 -color_trc bt709'.split()
SETS='fall clear night winter spring inside'.split(); WHO='crow kid gran sq0 sq1 sq2 sq3 sq4'.split()
PROPS='bucket home sign leafdoc pile acorn bigkey sack stump branch shade quill door shawl specs'.split(); BGM='sly warm cold lazy spring tense none'.split()
SFX='caw chime pop bell boom whoosh plop drip write flap knock splash whisper creak whistle giggle spill cricket birds steps wind'.split()
def run(c,**k):
    r=sp.run(c,capture_output=True,text=True,**k)
    if r.returncode: sys.exit(f'실패: {" ".join(map(str,c[:4]))}\n{r.stdout[-1500:]}\n{r.stderr[-2500:]}')
    return r.stdout+r.stderr
def load(id): return json.load(open(f'{HERE}/stories/{id}.json',encoding='utf-8'))
def queue(): return json.load(open(Q,encoding='utf-8')) if os.path.exists(Q) else []
def save_queue(q): json.dump(q,open(Q,'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(Q,'a').write('\n')

def check(s):
    """그리기 전에 잡을 수 있는 실수를 먼저 잡는다"""
    e=[]; w=[]; ids=[l['id'] for l in s['lines']]; n={l['id']:len(l['text'].split()) for l in s['lines']}
    if len(set(ids))<len(ids): e.append('대사 id가 겹칩니다')
    at=[x['at'] for x in s['scenes']]
    if [i for i in ids if i in at]!=at: e.append('장면 순서가 대사 순서와 다르거나 없는 대사를 가리킵니다')
    if not at or at[0]!=ids[0]: e.append('첫 장면은 첫 대사에서 시작해야 합니다')
    for x in s['scenes']:
        k=x['at']; bad=lambda v,ok,t:None if v in ok else e.append(f'{k}: 없는 {t} "{v}"')
        bad(x.get('set'),SETS,'배경'); bad(x.get('bgm','sly'),BGM,'음악')
        for c in x.get('cast',[]): bad(c['who'],WHO,'배우')
        for c in x.get('props',[]): bad(c['p'],PROPS,'소품')
        for c in x.get('sfx',[]): bad(c[0],SFX,'효과음')
        def walk(v):
            if isinstance(v,dict):
                if isinstance(v.get('w'),list): ref(v['w'])
                if isinstance(v.get('until'),list): ref(v['until'])
                for y in v.values(): walk(y)
            elif isinstance(v,list): [walk(y) for y in v]
        def ref(r):
            if r[0] not in n: e.append(f'{k}: 없는 대사 "{r[0]}"')
            elif len(r)>1 and r[1]!='end' and r[1]>=n[r[0]]: e.append(f'{k}: {r[0]}에는 낱말이 {n[r[0]]}개인데 {r[1]}번을 가리킵니다')
        walk(x); [ref(c[1]) for c in x.get('sfx',[]) if isinstance(c[1],list)]
    y=s.get('yt',{}); 
    for f in('title','desc','tags','pin'):
        if not y.get(f): e.append(f'업로드 정보 "{f}"가 비었습니다')
    if len(y.get('title',''))>30: w.append(f'제목이 {len(y["title"])}자입니다. 30자 이하를 권합니다')
    if 'AI 음성' not in y.get('desc',''): w.append('설명에 AI 음성 안내가 없습니다')
    t=s['lines'][0]['text']
    if len(t)>40: w.append(f'첫 문장이 {len(t)}자입니다. 40자 이하를 권합니다')
    if sum(bool(re.search('그런데|근데|하지만',l['text'])) for l in s['lines'])<2: w.append('이야기가 뒤집히는 말(그런데·하지만)이 두 번이 안 됩니다')
    for x in s['scenes']:
        if x.get('cap',1400)>1480: w.append(f'{x["at"]}: 자막이 {x["cap"]}에 있어 휴대폰의 제목·버튼에 가릴 수 있습니다. 1480 이하를 권합니다')
    f=f'{WORK}/{s["id"]}/timing.json'
    if os.path.exists(f):
        tm=json.load(open(f)); L={l['id']:l for l in tm['lines']}
        if all(i in L for i in ids):
            if L[ids[0]]['dur']>4: w.append(f'첫 문장을 읽는 데 {L[ids[0]]["dur"]:.1f}초 걸립니다. 4초 이하를 권합니다')
            c=[0]+[L[k]['start'] for k in at[1:]]+[tm['total']]
            w+=[f'{k}: 한 장면이 {c[i+1]-c[i]:.1f}초 이어집니다. 8초 안에 바꾸길 권합니다' for i,k in enumerate(at) if c[i+1]-c[i]>8]
    return e,w

def dub(id,s,d):
    sig=hashlib.md5(json.dumps([s['lines'],s.get('concept'),s.get('voice',7)],ensure_ascii=False).encode()).hexdigest()
    if os.path.exists(d+'/voice.sig') and open(d+'/voice.sig').read()==sig: return '더빙: 그대로 사용'
    o=run([sys.executable,AV+'/auto_voice.py','make','--script',f'{HERE}/stories/{id}.json','--title',s['yt']['title'],'--style',s.get('style','cine'),'--concept',s.get('concept','trailer'),'--sid',str(s.get('voice',7)),'--name',id,'--out',d])
    open(d+'/voice.sig','w').write(sig); return '더빙: 새로 녹음 '+' '.join(x.strip() for x in o.splitlines() if '확인할' in x or '일치' in x)[:200]

def draw(id,s,tm,d,jobs):
    L={l['id']:l for l in tm['lines']}; st=[0]+[max(0,math.ceil((L[x['at']]['start']-.2)*FPS)) for x in s['scenes'][1:]]+[round(tm['total']*FPS)]
    eng=hashlib.md5(b''.join(open(f,'rb').read() for f in [HERE+'/stage.js',HERE+'/ui.js',HERE+'/page.html',HERE+'/../crow-who-sold-winter/long/src/e3d.js'])).hexdigest()
    top={k:v for k,v in s.items() if k not in('scenes','yt','poster')}; todo=[]; parts=[]
    for i,x in enumerate(s['scenes']):
        a,b=st[i],st[i+1]; near=[l for l in tm['lines'] if l['start']<b/FPS+1.5 and l['start']+l['dur']>a/FPS-1.5]; pic={k:v for k,v in x.items() if k not in('sfx','bgm')}
        h=hashlib.md5(json.dumps([eng,top,pic,a,b,near,tm['total']],ensure_ascii=False,sort_keys=True).encode()).hexdigest()[:10]; f=f'{d}/parts/{i:02d}_{x["at"]}_{h}.mp4'; parts.append(f)
        if not os.path.exists(f): todo.append((b-a,f,a,b))
    def one(t): return run(['node',HERE+'/render.js',f'{HERE}/stories/{id}.json',d+'/timing.json','part',t[1],str(t[2]),str(t[3])])
    with cf.ThreadPoolExecutor(jobs) as ex: list(ex.map(one,sorted(todo,reverse=True)))    # 긴 장면부터
    return parts,len(todo)

def join(id,s,tm,d,parts,f):
    open(d+'/list.txt','w').write(''.join(f"file '{p}'\n" for p in parts)); mix=d+'/mix.wav'
    i=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',run(['ffmpeg','-hide_banner','-nostats','-i',mix,'-af','ebur128','-f','null','-']))[-1])
    run(['ffmpeg','-v','error','-y','-i',mix,'-af',f'volume={-14-i:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=disabled,aresample=48000','-c:a','aac','-b:a','192k',d+'/mix.m4a'])
    run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',d+'/list.txt','-i',d+'/mix.m4a','-map','0:v','-map','1:a','-vf','scale=1080:1920:flags=lanczos,unsharp=5:5:0.35:5:5:0,fps=24','-c:v','libx264','-preset','fast','-crf','21','-maxrate','5M','-bufsize','12M','-pix_fmt','yuv420p',*COL,'-c:a','copy','-movflags','+faststart',f])
    run(['ffmpeg','-v','error','-y','-ss',str(s.get('poster',2)),'-i',f,'-frames:v','1','-q:v','2',f[:-4]+'_표지.jpg'])

def inspect(f,tm):
    """완성 파일 점검: 크기·길이·음량·무음·검은 화면·멈춤"""
    j=json.loads(sp.run(['ffprobe','-v','error','-show_streams','-of','json',f],capture_output=True,text=True).stdout)['streams']; v,a=[next(x for x in j if x['codec_type']==t) for t in('video','audio')]
    o=run(['ffmpeg','-hide_banner','-nostats','-i',f,'-vf','blackdetect=d=0.3:pix_th=0.05,freezedetect=n=0.0005:d=1.2','-af','ebur128,silencedetect=n=-50dB:d=1','-f','null','-']); p=[]
    lu=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',o)[-1]); vd,ad=float(v['duration']),float(a['duration'])
    if (v['width'],v['height'])!=(1080,1920): p.append(f'크기 {v["width"]}x{v["height"]}')
    if abs(vd-ad)>.15 or abs(vd-tm['total'])>.15: p.append(f'길이 그림 {vd:.2f} 소리 {ad:.2f} 대본 {tm["total"]:.2f}')
    if vd>179: p.append('3분에 가까워 쇼츠로 분류되지 않을 수 있음')
    if abs(lu+14)>.6: p.append(f'음량 {lu}')
    for t,k in(('검은 화면','black_start'),('멈춘 화면','freeze_start'),('무음','silence_start')):
        if k in o: p.append(f'{t} {len(re.findall(k,o))}곳')
    return dict(길이=round(vd,1),음량=lu,크기MB=round(os.path.getsize(f)/1e6,1),문제=p)

def make(id,jobs):
    t0=dt.datetime.now(); s=load(id); e,w=check(s)
    if e: print(f'[{id}] 이야기 파일을 고쳐야 합니다:\n  - '+'\n  - '.join(e)); return False
    d=f'{WORK}/{id}'; os.makedirs(d+'/parts',exist_ok=True); os.makedirs(OUT,exist_ok=True); print(f'[{id}]',dub(id,s,d),flush=True)
    tm=json.load(open(d+'/timing.json')); run([sys.executable,HERE+'/sound.py',f'{HERE}/stories/{id}.json',d+'/timing.json',d+'/voices',d+'/mix.wav'])
    parts,n=draw(id,s,tm,d,jobs); f=f"{OUT}/{s.get('no',0):02d}_{re.sub(r'[^가-힣A-Za-z0-9]+','_',s['badge']).strip('_')}.mp4"; join(id,s,tm,d,parts,f); r=inspect(f,tm)
    q=[x for x in queue() if x['id']!=id]; old=next((x for x in queue() if x['id']==id),{})
    q.append({**old,'id':id,'no':s.get('no',0),'파일':os.path.basename(f),**s['yt'],'길이':r['길이'],'상태':old.get('상태','올리기 전'),'예약':old.get('예약')}); save_queue(sorted(q,key=lambda x:x['no']))
    print(f'[{id}] 장면 {n}/{len(parts)}개 새로 그림, {(dt.datetime.now()-t0).seconds//60}분 {(dt.datetime.now()-t0).seconds%60}초 | {r}',*[f'\n  주의: {x}' for x in w],f'\n  → {f}',flush=True); return not r['문제']

def plan(start,days,time):
    """아직 올리지 않은 편에 요일을 차례로 배정한다 (한국 시간)"""
    wd=['월화수목금토일'.index(x) for x in days.split(',')]; d=dt.date.fromisoformat(start); q=queue()
    for x in q:
        if x['상태']!='올리기 전': continue
        while d.weekday() not in wd: d+=dt.timedelta(1)
        x['예약']=f'{d.isoformat()}T{time}:00+09:00'; d+=dt.timedelta(1)
    save_queue(q); [print(x['예약'],x['title'],'|',x['상태']) for x in q]

if __name__=='__main__':
    a=argparse.ArgumentParser(); a.add_argument('ids',nargs='*'); a.add_argument('--all',action='store_true'); a.add_argument('--check',action='store_true'); a.add_argument('--jobs',type=int,default=os.cpu_count() or 2)
    a.add_argument('--plan'); a.add_argument('--days',default='화,금'); a.add_argument('--time',default='19:00'); o=a.parse_args()
    if o.plan: plan(o.plan,o.days,o.time); sys.exit()
    ids=o.ids or sorted((os.path.basename(f)[:-5] for f in glob.glob(HERE+'/stories/*.json')),key=lambda i:load(i).get('no',0)); done={x['id'] for x in queue() if x['상태']!='올리기 전'}
    if not o.ids: ids=[i for i in ids if i not in done]
    if o.check:
        r=[(i,*check(load(i))) for i in ids]; [print(i,'이상 없음' if not e else '오류',*['\n  - '+x for x in e+w]) for i,e,w in r]; sys.exit(any(e for _,e,_ in r))
    sys.exit(0 if all([make(i,o.jobs) for i in ids]) else 1)
