# 10편을 골라 보는 웹페이지: python make_page.py <작품 폴더>
import json,sys,html
P=sys.argv[1]; S=P+'/long/src'; E=json.load(open(S+'/episodes.json')); T={v:json.load(open(f'{S}/timing-{v}.json')) for v in 'AB'}; h=html.escape
W={'narr':'해설','crow':'까마귀','kid':'고슴도치','sq':'다람쥐','gran':'할머니 다람쥐'}
B=[('나눠 묻는 숲','hook tease habit bury gran'),('백 년 만의 겨울','arrive cry cry2 clear fake snowcry fear fear2'),('두 배로 돌려줄게','offer haul haul2'),('하나뿐인 열쇠','ask0 ask silent pick feather shut'),('봄까지 기다려','winter winter2 beg deny last last2'),('싹이 튼 창고','stove cozy but sprout many what burst'),('열 문이 없는 열쇠','fall cryc shovel gran2 why because'),('모두의 숲','share forget spring nokey ours moral')]
ids=[l['id'] for l in T['A']['lines']]; L={l['id']:l for l in T['A']['lines']}; assert [i for _,b in B for i in b.split()]==ids
m=lambda t:f"{int(t)//60}분 {int(round(t))%60}초"; tot=sum(T[e['voice']]['total'] for e in E); VO={'A':'남성 해설','B':'여성 해설'}
pick=''.join(f'<li><button type="button" id="ep-{e["id"]}" data-i="{i}" aria-pressed="{"true" if i==0 else "false"}"><img src="p-{e["id"]}.jpg" alt="" width="540" height="720" loading="lazy"><span>{h(e["name"])}</span></button></li>' for i,e in enumerate(E))
acts=''.join(f'<li><h3>{t}</h3><button type="button" class="go" data-l="{ids.index(b.split()[0])}" aria-label="{t} 장면부터 재생">이 장면부터 재생</button>'+''.join(f'<p data-l="{ids.index(i)}"><b>{W[L[i]["who"]]}</b> {h(L[i]["text"])}</p>' for i in b.split())+'</li>' for t,b in B)
CR='이야기, 캐릭터, 그림, 음악은 이 영상을 위해 새로 만들었습니다.\n목소리는 AI 음성(Supertonic 3)입니다.'
J=json.dumps(dict(ep=[dict(id=e['id'],n=e['name'],v=e['voice'],note=e['note'],len=f'{m(T[e["voice"]]["total"])} · {VO[e["voice"]]}',t=e['title'],d=f'{e["desc"]}\n\n{CR}\n\n{e["tags"]}') for e in E],tm={v:[[round(l['start'],2),round(l['start']+l['dur'],2)] for l in T[v]['lines']] for v in 'AB'}),ensure_ascii=False).replace('<','\\u003c')
e0=E[0]
H=f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>겨울을 판 까마귀: 열 가지 스타일</title>
<meta name="claude:search" content="한국어 더빙 애니메이션 우화 「겨울을 판 까마귀」를 열 가지 그림 스타일로 보는 페이지입니다. 시네마틱 3D, 클레이, 펠트, 블록, 종이, 픽셀, 수묵화, 그림자극, 칠판, 색연필 편을 골라 재생하고, 유튜브 쇼츠에 올릴 제목과 설명 문안, 전체 대본을 볼 수 있습니다.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;700&display=swap">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f4a862,#35122a);--ink:light-dark(#35122a,#ffeed6);--low:light-dark(#fff3df,#4a1c38);--acc:#a3244a}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow-x:clip;word-break:keep-all}}
h1,h2,h3{{font-family:Jua,"Noto Sans KR",sans-serif;font-weight:400;line-height:1.15;margin:0;text-wrap:balance}}
.in{{max-width:1120px;margin:auto;padding-inline:max(5vw,16px)}}
header .in{{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;padding-block:28px 40px}}
h1{{font-size:clamp(38px,6.4vw,60px)}}
header p{{margin:12px 0 0;max-width:32em}}
video{{display:block;width:100%;max-width:400px;margin:0 auto;aspect-ratio:9/16;background:#1d1026;border-radius:18px;scroll-margin-top:12px}}
h2{{font-size:clamp(26px,3.6vw,34px)}}
#pick h2{{font-size:24px;margin-bottom:12px}}
ul,ol{{list-style:none;margin:0;padding:0}}
#pick ul{{display:grid;grid-template-columns:repeat(auto-fill,minmax(98px,1fr));gap:12px}}
button{{font:inherit;cursor:pointer}}
#pick button{{display:block;width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:var(--low);color:var(--ink);font-size:15px;line-height:1.3}}
#pick img{{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover}}
#pick span{{display:block;padding:10px 4px;min-height:44px}}
#pick button:hover span{{text-decoration:underline}}
#pick button[aria-pressed=true]{{background:var(--acc);color:#fff6e0;font-weight:700;box-shadow:0 0 0 4px var(--acc)}}
:focus-visible{{outline:4px solid var(--ink);outline-offset:3px}}
main{{background:var(--low)}}
section{{padding-block:clamp(32px,5vw,56px)}}section+section{{border-top:2px solid light-dark(#eccfa4,#6b3450)}}
.up{{display:grid;gap:28px 48px;margin-top:22px}}
.up h3,#script h3{{font-size:22px}}
.copy{{margin:8px 0 10px;white-space:pre-wrap;user-select:all;padding:14px 16px;border-radius:10px;background:light-dark(#fff,#35122a)}}
.act{{padding:10px 18px;min-height:44px;border:0;border-radius:10px;background:var(--acc);color:#fff6e0;font-weight:700}}
.act:hover,.go:hover{{text-decoration:underline}}
.up div+div{{margin-top:22px}}
.up ul{{margin-top:10px}}.up li{{padding:10px 0;border-top:1px solid light-dark(#eccfa4,#6b3450)}}.up li b{{display:block}}
#script ol{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:36px 44px;margin-top:24px}}
#script p{{margin:0 0 6px;padding:2px 8px;margin-left:-8px;border-radius:8px}}
#script p b{{display:block;font-size:14px}}
#script p.now{{background:var(--acc);color:#fff6e0}}
.go{{margin:8px 0 12px;padding:8px 14px;min-height:40px;border:2px solid var(--acc);border-radius:10px;background:none;color:inherit;font-size:15px;font-weight:700}}
footer{{font-size:15px}}footer .in{{padding-block:24px 32px}}footer p{{margin:0}}
@media(min-width:760px){{
 header .in{{grid-template-columns:minmax(0,1fr) minmax(0,min(40%,calc(88vh*9/16)));grid-template-rows:auto 1fr;column-gap:clamp(24px,4vw,56px);padding-top:36px}}
 video{{grid-column:2;grid-row:1/3;max-width:none}}
 #pick ul{{grid-template-columns:repeat(5,minmax(0,1fr))}}
 .up{{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr)}}
}}
@media(min-width:760px) and (max-width:1000px){{#pick ul{{grid-template-columns:repeat(3,minmax(0,1fr))}}}}
</style></head><body>
<header><div class="in">
<div><h1>겨울을 판 까마귀</h1><p>겁을 줘서 숲의 도토리를 몽땅 맡은 까마귀 이야기를 열 가지 그림으로 만들었습니다. 편마다 그림과 음악이 다르고, 모두 합쳐 {m(tot)}입니다.</p><p id="now" role="status"><b>{h(e0["name"])}</b> · {m(T["A"]["total"])} · {VO["A"]}<br>{h(e0["note"])}</p></div>
<video id="film" controls playsinline preload="metadata" poster="p-cine.jpg" src="cine.mp4" aria-label="겨울을 판 까마귀, 시네마틱 3D 편. 전체 대본은 아래에 있습니다.">이 브라우저에서는 영상을 재생할 수 없습니다. 아래 대본을 참고해 주세요.</video>
<div id="pick"><h2>그림 스타일 고르기</h2><ul>{pick}</ul></div>
</div></header>
<main>
<section id="upload"><div class="in"><h2>유튜브에 올릴 때</h2><div class="up">
<div><div><h3>제목 <span class="ep">({h(e0["name"])} 편)</span></h3><p class="copy" id="yt-t"></p><button type="button" class="act" data-c="yt-t">제목 복사</button></div>
<div><h3>설명 <span class="ep">({h(e0["name"])} 편)</span></h3><p class="copy" id="yt-d"></p><button type="button" class="act" data-c="yt-d">설명 복사</button></div><p id="said" role="status"></p></div>
<div><h3>올리기 전에 정할 것</h3><ul>
<li><b>한꺼번에 올리지 않기</b>같은 이야기라서 열 편을 연달아 올리면 반복 콘텐츠로 보일 수 있습니다. 한 편씩 간격을 두고 반응을 보며 올리시길 권합니다.</li>
<li><b>아동용 여부</b>업로드 화면에서 직접 골라야 합니다. 아이를 주 시청자로 생각하신다면 ‘아동용’에 해당하는지 유튜브 도움말을 확인해 주세요.</li>
<li><b>AI 음성 표시</b>영상 끝과 설명 문안에 AI 음성이라고 적어 두었습니다. 지우지 않는 편이 안전합니다.</li>
<li><b>올릴 파일</b>이 페이지의 영상은 보기용으로 줄인 것입니다. 업로드에는 따로 드린 1080×1920 파일을 써 주세요.</li>
</ul></div></div></div></section>
<section id="script"><div class="in"><h2>전체 대본</h2><ol>{acts}</ol></div></section>
</main>
<footer><div class="in"><p>이야기, 캐릭터, 그림, 음악은 이 영상을 위해 새로 만들었습니다. 목소리는 AI 음성(Supertonic 3)입니다. 글꼴은 Jua, Gaegu, 나눔손글씨 붓, Black Han Sans, Do Hyeon(SIL Open Font License)입니다. 처음 만든 1분판은 <a href="film.mp4" style="color:inherit" id="short">여기서 재생</a>할 수 있습니다.</p></div></footer>
<script>{{
const D={J},$=i=>document.getElementById(i),film=$('film'),now=$('now'),ln=[...document.querySelectorAll('#script p[data-l]')],calm=matchMedia('(prefers-reduced-motion:reduce)');let cur=0;
const play=()=>{{film.play().catch(()=>{{}});film.scrollIntoView({{block:'nearest',behavior:calm.matches?'auto':'smooth'}})}};
const text=e=>{{$('yt-t').textContent=e.t;$('yt-d').textContent=e.d;document.querySelectorAll('.ep').forEach(s=>s.textContent=`(${{e.n}} 편)`)}};text(D.ep[0]);
const pick=(i,go)=>{{const e=D.ep[i];cur=i;document.querySelectorAll('#pick button').forEach((b,k)=>b.setAttribute('aria-pressed',k==i));film.poster=`p-${{e.id}}.jpg`;film.src=e.id+'.mp4';film.setAttribute('aria-label',`겨울을 판 까마귀, ${{e.n}} 편. 전체 대본은 아래에 있습니다.`);const b=document.createElement('b');b.textContent=e.n;now.replaceChildren(b,' · '+e.len,document.createElement('br'),e.note);text(e);$('said').textContent='';if(go)play()}};
document.querySelectorAll('#pick button').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.i,1)));
const at=t=>{{const f=()=>{{film.currentTime=t}};film.readyState?f():film.addEventListener('loadedmetadata',f,{{once:true}})}};
document.querySelectorAll('.go').forEach(b=>b.addEventListener('click',()=>{{if(cur<0)pick(0);at(Math.max(0,D.tm[D.ep[cur].v][+b.dataset.l][0]-.15));play()}}));
$('short').addEventListener('click',e=>{{e.preventDefault();cur=-1;film.poster='s1.jpg';film.src='film.mp4';film.setAttribute('aria-label','겨울을 판 까마귀, 처음 만든 1분판');now.textContent='처음 만든 1분판';document.querySelectorAll('#pick button').forEach(b=>b.setAttribute('aria-pressed',false));play()}});
film.addEventListener('timeupdate',()=>{{const t=film.currentTime,m=cur<0?[]:D.tm[D.ep[cur].v];ln.forEach((p,i)=>p.classList.toggle('now',!!m[i]&&t>0&&t>=m[i][0]&&t<m[i][1]))}});
document.querySelectorAll('.act').forEach(b=>b.addEventListener('click',async()=>{{const p=$(b.dataset.c);let ok=false;try{{await navigator.clipboard.writeText(p.textContent);ok=true}}catch{{}}if(!ok){{const r=document.createRange();r.selectNodeContents(p);const s=getSelection();s.removeAllRanges();s.addRange(r);try{{ok=document.execCommand('copy')}}catch{{}}}}$('said').textContent=ok?'복사했습니다.':'글을 선택해 두었습니다. 길게 누르거나 Ctrl+C로 복사해 주세요.'}}));
}}</script></body></html>
'''
open(P+'/web10/index.html','w').write(H); print('총 길이',m(tot),'| 제목 글자 수',[len(e['title']) for e in E])
