#!/usr/bin/env python3
"""비슷한 채널의 쇼츠 가운데, 그 채널 평소보다 유난히 잘된 편을 찾는다.

  python3 trend.py @채널1 @채널2 …          결과를 표로 보여 준다
  python3 trend.py --file channels.txt      한 줄에 채널 하나

공개된 조회수만 읽는다. 채널마다 최근 30편을 보고, 가장 새로운 3편은 아직 조회가 덜 쌓여 뺀다.
그다음 12편 조회수의 가운데 값(중앙값)을 그 채널의 평소 실력으로 보고, 3배 이상이면 '잘된 편'으로 친다.
순위에는 채널마다 5편까지만 싣는다. 같은 소재가 두 번 이상 나오면 참고할 만하고, 한 번뿐이면 운일 수 있다.
제목이나 이야기를 베끼지 않는다. 어떤 궁금증이 통했는지만 참고해 새로 쓴다.
"""
import sys,re,json,argparse,subprocess as sp,urllib.parse,concurrent.futures as cf,datetime as dt
UA='Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/126 Safari/537.36'; UNIT={'':1,'천':1e3,'만':1e4,'억':1e8}

def channel(c):
    u=c if c.startswith('http') else 'https://www.youtube.com/@'+urllib.parse.quote(c.lstrip('@'))
    o=sp.run(['curl','-sSL','-m','30','-A',UA,'-H','Accept-Language: ko-KR,ko',u.rstrip('/')+'/shorts?hl=ko&gl=KR'],capture_output=True,text=True).stdout
    n=re.search(r'<meta property="og:title" content="([^"]*)"',o); n=n.group(1) if n else c; r=[]
    for m in re.finditer(r'"accessibilityText":("(?:[^"\\]|\\.)*")',o):
        k=re.search(r'^(.*), 조회수 ([\d.,]+)(천|만|억)?\s*회',json.loads(m.group(1)),re.S)
        if not k: continue
        i=re.search(r'"videoId":"([\w-]{11})"',o[m.end():m.end()+3000])
        r.append((i.group(1) if i else '',int(float(k.group(2).replace(',',''))*UNIT[k.group(3) or '']),' '.join(k.group(1).split())))
    r=r[:30]
    if len(r)<8: return n,None,f'조회수를 읽은 쇼츠가 {len(r)}편뿐이라 계산하지 않음'
    b=sorted(v for _,v,_ in r[3:15]); m=b[len(b)//2]
    return n,(m,[(round(v/max(m,1),1),v,t,i) for i,v,t in r]),'' if len(r)>=15 else '편수가 적어 참고만'

def main():
    a=argparse.ArgumentParser(); a.add_argument('ch',nargs='*'); a.add_argument('--file'); a.add_argument('--min',type=float,default=3); o=a.parse_args()
    ch=o.ch+([l.split('#')[0].strip() for l in open(o.file,encoding='utf-8') if l.split('#')[0].strip()] if o.file else [])
    if not ch: a.error('채널을 하나 이상 적어 주세요')
    rows=[]; print(f'# 잘된 편 찾기 ({dt.date.today()}, 공개 조회수 기준)\n\n| 채널 | 평소 조회(중앙값) | 잘된 편 | 비고 |\n|---|---|---|---|')
    with cf.ThreadPoolExecutor(4) as ex:
        for c,d,n in ex.map(channel,ch):
            if not d: print(f'| {c} | - | - | {n} |'); continue
            hit=[h for h in d[1] if h[0]>=o.min]; ad=len(hit)>.4*len(d[1])
            if ad: n='잘된 편이 너무 많음. 광고로 올린 조회일 수 있어 순위에서 뺌'
            else: rows+=[(*h,c) for h in sorted(hit,reverse=True)[:5]]
            print(f'| {c} | {d[0]:,} | {len(hit)} / {len(d[1])} | {n} |')
    print('\n| 평소의 몇 배 | 조회 | 제목 | 채널 | 주소 |\n|---|---|---|---|---|')
    for x,v,t,i,n in sorted(rows,reverse=True)[:25]: print(f'| {x}배 | {v:,} | {t.replace("|","/")} | {n} | https://www.youtube.com/shorts/{i} |')
if __name__=='__main__': main()
