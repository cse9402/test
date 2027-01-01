import json,sys,html
P=sys.argv[1]; d=json.load(open(P+'/src/timing.json')); L={l['id']:l for l in d['lines']}
W={'narr':'해설','crow':'까마귀','kid':'고슴도치'}
B=[("숲을 가진 까마귀",["hook"],1,"도토리 더미 위에서 날개를 펼친 까마귀. 목에 열쇠를 걸고 있다."),
("백 년 만의 겨울",["shout","cry","fear"],2,"나뭇가지에서 소리치는 까마귀와 놀란 다람쥐 세 마리. 눈발이 날린다."),
("두 배로 돌려줄게",["offer","haul"],3,"까마귀가 나무 창고를 가리키고, 머리 위에 도토리 두 알이 떠 있다."),
("하나뿐인 열쇠",["ask0","ask","silent"],4,"밤 숲에서 고슴도치가 매달린 금빛 열쇠를 올려다본다."),
("봄까지 기다려",["snow","deny"],5,"눈 덮인 창고 창문에서 까마귀가 열쇠를 흔들고, 아래에서 동물들이 떨고 있다."),
("싹이 튼 창고",["but","sprout","burst"],6,"창고가 둘로 갈라지며 새싹과 도토리가 솟구치고 까마귀가 튕겨 나간다."),
("나눠 묻은 도토리",["share","spring"],7,"봄 숲에서 어린 참나무 사이로 다람쥐들과 고슴도치가 환호한다."),
("왜 하나뿐인가요?",["moral"],8,"교훈 카드 아래 고슴도치와 다람쥐가 서 있고, 뒤에서 까마귀가 벽 없는 문 앞에 서 있다.")]
m=lambda t:f"{int(t)//60}:{int(t)%60:02d}"
o=[]
for t,ids,n,alt in B:
    s=max(0,L[ids[0]]['start']-.14)
    ls=''.join(f'<p data-a="{L[i]["start"]:.2f}" data-b="{L[i]["start"]+L[i]["dur"]:.2f}"><b>{W[L[i]["who"]]}</b> {html.escape(L[i]["text"])}</p>' for i in ids)
    o.append(f'<li><button type="button" data-t="{s:.2f}" id="scene-{n}" aria-label="{t}, {m(s)}부터 재생"><img src="s{n}.jpg" alt="{alt}" width="540" height="960" loading="lazy"><span>{m(s)}부터 재생</span></button><div><h3>{t}</h3>{ls}</div></li>')
H='''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><title>겨울을 판 까마귀</title>
<meta name="claude:search" content="한국어 더빙 애니메이션 쇼츠 「겨울을 판 까마귀」를 보는 페이지입니다. 세로 영상을 재생하고, 여덟 장면의 그림을 눌러 원하는 부분부터 볼 수 있으며, 전체 대본이 함께 실려 있습니다. 가을 숲의 주황색과 자두색으로 꾸민 우화 단편, 동화 영상 페이지입니다.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;700&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(#f4a862,#35122a);--ink:light-dark(#35122a,#ffeed6);--low:light-dark(#fff3df,#4a1c38);--acc:#a3244a}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;overflow-x:clip;word-break:keep-all}
h1,h2,h3{font-family:Jua,"Noto Sans KR",sans-serif;font-weight:400;line-height:1.15;margin:0;text-wrap:balance}
.in{max-width:1120px;margin:auto;padding-inline:max(5vw,16px)}
header .in{display:grid;grid-template-columns:minmax(0,1fr);gap:22px;padding-top:28px}
h1{font-size:clamp(38px,7vw,64px)}
header p{margin:12px 0 0;max-width:30em}
video{display:block;width:100%;max-width:420px;margin:0 auto 32px;aspect-ratio:9/16;background:#1d1026;border-radius:18px}
.crow{display:none}
main{background:var(--low)}
main .in{padding-block:clamp(32px,5vw,60px)}
h2{font-size:clamp(28px,4vw,38px);margin-bottom:28px}
ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,310px),1fr));gap:36px 40px}
li{display:grid;grid-template-columns:minmax(112px,34%) minmax(0,1fr);gap:18px;align-items:start}
button{display:block;width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:var(--acc);color:#fff6e0;font:700 14px/1.3 inherit;font-family:inherit;cursor:pointer}
button img{display:block;width:100%;height:auto;aspect-ratio:3/4;object-fit:cover}
button span{display:block;padding:12px 6px}
button:hover span{text-decoration:underline}
:focus-visible{outline:4px solid var(--ink);outline-offset:3px}
h3{font-size:24px;margin-bottom:8px}
li p{margin:0 0 8px;padding:2px 8px;margin-left:-8px;border-radius:8px}
li p b{display:block;font-size:14px}
li p.now{background:var(--acc);color:#fff6e0}
footer{font-size:15px}footer .in{padding-block:24px 32px}footer p{margin:0;max-width:none}
@media(min-width:640px){
 header .in{grid-template-columns:minmax(0,1fr) minmax(0,min(42%,calc(82vh*9/16)));grid-template-rows:auto 1fr;column-gap:clamp(20px,4vw,56px);padding-top:36px}
 video{grid-column:2;grid-row:1/3;max-width:none;margin:0 0 36px}
 .crow{display:block;align-self:end;justify-self:center;width:100%;max-width:560px;height:auto}
}
</style></head><body>
<header><div class="in">
<div><h1>겨울을 판 까마귀</h1><p>겁을 줘서 숲의 도토리를 몽땅 맡은 까마귀. 그런데 창고 열쇠는 왜 하나뿐일까요? 한국어 더빙과 자막이 들어간 60초 우화입니다.</p></div>
<video id="film" controls playsinline preload="metadata" poster="s1.jpg" aria-label="겨울을 판 까마귀 영상, 60초. 전체 대본은 아래에 있습니다."><source src="film.mp4" type="video/mp4">이 브라우저에서는 영상을 재생할 수 없습니다. 아래 대본을 참고해 주세요.</video>
<img class="crow" src="crow.webp" alt="" width="1100" height="1000">
</div></header>
<main><div class="in"><h2>장면별로 보기</h2><ol>
@@
</ol></div></main>
<footer><div class="in"><p>이야기, 캐릭터, 그림, 음악은 이 영상을 위해 새로 만들었습니다. 목소리는 AI 음성(Supertonic 3)이며, 글꼴은 Jua(SIL Open Font License)입니다.</p></div></footer>
<script>{
const film=document.getElementById('film'),lines=[...document.querySelectorAll('p[data-a]')];
document.querySelectorAll('button[data-t]').forEach(b=>b.addEventListener('click',()=>{film.currentTime=+b.dataset.t;film.play().catch(()=>{});film.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}));
film.addEventListener('timeupdate',()=>{const t=film.currentTime;lines.forEach(p=>p.classList.toggle('now',t>0&&t>=+p.dataset.a&&t<+p.dataset.b))});
}</script></body></html>
'''
open(P+'/web/index.html','w').write(H.replace('@@','\n'.join(o)))
