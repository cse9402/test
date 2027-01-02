// 시간(초)을 넣으면 그 순간의 화면을 글(SVG)로 돌려줍니다. 같은 시간에는 항상 같은 화면이 나옵니다.
(() => {
const C = window.CONTENT, R = C.results;
const INK='#1F2933', NAVY='#1D4E89', AMBER='#B45309', GRAY='#52606B', NIGHT='#14202B', SKY='#E9EFF4', LAND='#B4BFCA', EARTH='#9AA7B4', WALL='#CBD6E0', LINE='#70808F', PALE='#F3F6F9';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), out=x=>1-Math.pow(1-clamp(x),3), io=x=>{x=clamp(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2}, mix=(a,b,k)=>a+(b-a)*k;
const n=v=>Math.round(v*10)/10;
const rect=(x,y,w,h,f,o='')=>`<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0,w))}" height="${n(Math.max(0,h))}" fill="${f}" ${o}/>`;
const T=(x,y,s,t,{f=INK,w=600,a='start',o=''}={})=>`<text x="${n(x)}" y="${n(y)}" font-size="${s}" font-weight="${w}" fill="${f}" text-anchor="${a}" ${o}>${t}</text>`;
const box=(x,y,w,h,s,t,css='')=>`<foreignObject x="${n(x)}" y="${n(y)}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:${s}px;font-weight:600;line-height:1.42;color:${INK};${css}">${t}</div></foreignObject>`;
const inn=(k,s,dy=26)=>k<=0?'':`<g opacity="${n(k*10)/10}" transform="translate(0 ${n(mix(dy,0,k))})">${s}</g>`;   // 아래에서 살짝 올라오며 나타남
const tick=(x,y,r,f=NAVY)=>`<g transform="translate(${n(x)} ${n(y)})"><circle r="${r}" fill="${f}"/><path d="M${n(-r*.44)} ${n(r*.04)} L${n(-r*.1)} ${n(r*.37)} L${n(r*.46)} ${n(-r*.31)}" fill="none" stroke="#fff" stroke-width="${n(r*.24)}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const num=(x,y,r,t,f=NAVY)=>`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"/>`+T(x,y+r*.37,r*1.08,t,{f:'#fff',w:800,a:'middle'});
const pill=(cx,cy,w,h,t,f,s=h*.52)=>rect(cx-w/2,cy-h/2,w,h,f,`rx="${h/2}"`)+T(cx,cy+s*.35,s,t,{f:'#fff',w:800,a:'middle'});
const kind=v=>v==='허가'?AMBER:NAVY;
const land=(g=770,f=LAND)=>rect(0,g,1920,860-g,f);

/* 건물: 왼쪽 x, 땅 높이 g, 폭 w, 층수 fl, 층 높이 fh */
function bld(x,g,w,fl,fh,o={}){
  const c=o.cols||Math.max(2,Math.round(w/120)), ww=w/c*.5, wh=fh*.42; let s=rect(x,g-fl*fh,w,fl*fh,WALL);
  for(let f=0;f<fl;f++){ const y=g-(f+1)*fh; if(f<fl-1||1) s+=rect(x,y,w,4,LINE);
    for(let i=0;i<c;i++){ const cx=x+w/c*(i+.5); s+= f===0&&i===(o.door??0) ? rect(cx-ww*.42,y+fh*.32,ww*.84,fh*.68,'#4B5B6A') : rect(cx-ww/2,y+fh*.28,ww,wh,'#F7FAFC',`stroke="${LINE}" stroke-width="4"`); } }
  return s+rect(x-8,g-fl*fh-14,w+16,16,'#4B5B6A','rx="3"');
}
const base=(x,g,w,h)=>rect(x,g,w,h,'#AEBBC8',`stroke="#4B5B6A" stroke-width="5"`)+rect(x+w*.14,g+h*.3,w*.3,h*.3,'#E3EAF0',`stroke="${LINE}" stroke-width="4"`)+rect(x+w*.58,g+h*.3,w*.28,h*.3,'#E3EAF0',`stroke="${LINE}" stroke-width="4"`);
const ghost=(x,y,w,h)=>rect(x,y,w,h,'none',`stroke="${LINE}" stroke-width="5" stroke-dasharray="18 14"`);
/* 정류장: 왼쪽 끝 x, 땅 g, 1m의 크기 u */
const stop=(x,g,u)=>{const w=u*3,h=u*2.5;return rect(x,g-h,w,u*.22,NAVY,'rx="3"')+rect(x+u*.12,g-h,u*.14,h,INK)+rect(x+w-u*.26,g-h,u*.14,h,INK)+rect(x+u*.3,g-h+u*.3,w-u*.6,h*.55,'#DCE8F3')+rect(x+u*.5,g-u*.62,w-u,u*.16,INK)+rect(x+w+u*.35,g-u*3.1,u*.12,u*3.1,INK)+`<circle cx="${n(x+w+u*.41)}" cy="${n(g-u*3.1)}" r="${n(u*.52)}" fill="${NAVY}"/>`+T(x+w+u*.41,g-u*2.93,u*.46,'버스',{f:'#fff',w:800,a:'middle'});};
const shed=(x,g)=>rect(x+16,g-196,308,196,WALL)+`<path d="M${x-14} ${g-190} L${x+40} ${g-262} H${x+300} L${x+354} ${g-190} Z" fill="#4B5B6A"/>`+rect(x+52,g-140,112,140,'#7B8C9C')+rect(x+106,g-140,4,140,'#4B5B6A')+rect(x+206,g-136,76,58,'#F7FAFC',`stroke="${LINE}" stroke-width="4"`);
const yard=g=>{let s='';for(let i=0;i<7;i++)s+=rect(60+i*26,g-92,12,92,'#9FAEBC','rx="4"');s+=rect(50,g-72,190,10,'#9FAEBC')+rect(50,g-36,190,10,'#9FAEBC');return s;};
/* 위에서부터 무너지는 표현 */
function crash(id,x,g,w,h,k,body){
  if(k<=0) return body; const top=g-h*(1-k), st=w/8; let d=`M${n(x-12)} ${g}`; for(let i=0;i<=8;i++) d+=` L${n(x-12+(w+24)/8*i)} ${n(Math.min(g,top+(i%2?26:-8)*(k<1?1:0)))}`; d+=` L${n(x+w+12)} ${g} Z`;
  let s=k<1?`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`:'';
  if(k<1) for(let i=0;i<9;i++){ const p=(k*2.6+i*.37)%1, px=x+w*((i*.618)%1); s+=rect(px,Math.min(g-22,top+p*(g-top)),22+i%3*8,18+i%2*8,i%2?WALL:'#8798A8'); }
  return s;
}
/* 질문 입력 화면 */
const Q={1:'건축물 해체와 철거는 같은 말인가요?\n건물 일부만 허무는 것도 해체에 해당하나요?',2:'마당에 있는 작은 창고 건물을\n없애려고 합니다.\n공사하기 전에 무엇부터 해야 하나요?',4:'3층 건물을 해체하려고 합니다.\n허가를 받아야 하나요, 신고만 하면 되나요?',5:'해체신고를 하고 작은 건물을 모두 허물었습니다.\n폐기물도 다 치웠습니다.\n착공신고와 멸실신고를 따로 해야 하나요?\n더 해야 할 신고가 있나요?'};
function ask(x,y,w,h,s,t,k){ const c=Math.round(clamp(k)*t.length);
  return rect(x,y,w,h,'#fff',`rx="24" stroke="${LINE}" stroke-width="3"`)+T(x+48,y+66,36,'AI에 입력한 질문',{f:GRAY,w:700})+rect(x+48,y+92,w-96,3,'#D5DEE6')+box(x+48,y+118,w-96,h-130,s,`${t.slice(0,c)}<span style="opacity:0">${t.slice(c)}</span>`,'font-weight:700;line-height:1.5;white-space:pre-line');}
const slot=(x,y,w,h,a,b)=>rect(x,y,w,h,'#FFF8EF',`rx="20" stroke="${AMBER}" stroke-width="5" stroke-dasharray="20 14"`)+T(x+w/2,y+h/2-(b?8:-16),b?52:38,a,{f:AMBER,w:800,a:'middle'})+(b?T(x+w/2,y+h/2+56,36,b,{f:INK,a:'middle'}):'');
const mark=(v,cx,cy,w=330,h=104)=>v==='맞음'?rect(cx-w/2,cy-h/2,w,h,NAVY,`rx="${h/2}"`)+tick(cx-w*.27,cy,h*.27,'#2F6DB5')+T(cx+w*.1,cy+h*.19,h*.52,v,{f:'#fff',w:800,a:'middle'})
  :v==='틀림'?rect(cx-w/2,cy-h/2,w,h,AMBER,`rx="${h/2}"`)+`<path d="M${cx-w*.27-h*.16} ${cy-h*.16} l${h*.32} ${h*.32} m0 ${-h*.32} l${-h*.32} ${h*.32}" stroke="#fff" stroke-width="${h*.1}" stroke-linecap="round"/>`+T(cx+w*.1,cy+h*.19,h*.52,v,{f:'#fff',w:800,a:'middle'})
  :rect(cx-w/2,cy-h/2,w,h,'#fff',`rx="${h/2}" stroke="${NAVY}" stroke-width="7"`)+T(cx,cy+h*.18,h*.5,v,{f:NAVY,w:800,a:'middle'});
const cond=(x,y,w,a,b,c)=>rect(x,y,w,172,'#fff','rx="18"')+T(x+w/2,y+56,42,a,{w:800,a:'middle'})+T(x+w/2,y+104,34,b,{a:'middle'})+T(x+w/2,y+148,34,c,{a:'middle',f:GRAY});
const dim=(x1,x2,y,t,f,s=44)=>`<path d="M${n(x1)} ${y} H${n(x2)} M${n(x1)} ${y-16} V${y+16} M${n(x2)} ${y-16} V${y+16}" stroke="${f}" stroke-width="6"/>`+(t?rect((x1+x2)/2-58,y-64,116,54,'#fff','rx="10"')+T((x1+x2)/2,y-22,s,t,{f,w:800,a:'middle'}):'');

/* 세 건물(문제 3). m: 1m의 크기 */
function trio(l,c,tag){ const g=560,m=24,X=[340,960,1580],k=i=>out((l-c[i])/.4); let s=rect(0,g,1920,300,EARTH);
  const a=out(l/.4);
  s+=inn(a,bld(X[0]-144,g,288,2,108,{cols:3})+bld(X[1]-103,g,206,3,88,{cols:2})+bld(X[2]-144-50,g,288,2,108,{cols:3}),16);
  ['가','나','다'].forEach((t,i)=>{ s+=num(X[i]-(i===2?50:0),g-[216,264,216][i]-62,36,t,INK); });
  if(k(2)>0) s+=`<g opacity="${n(k(2)*10)/10}">${base(X[1]-103,g,206,88)}</g>`;
  if(k(3)>0) s+=`<g opacity="${n(k(3)*10)/10}">${stop(X[2]+94+120,g,24)}${dim(X[2]+94,X[2]+214,g-96,'5m',AMBER,36)}</g>`;
  s+=inn(k(1),cond(70,664,540,'지상 2층, 지하 없음','연면적 300㎡ · 높이 9m',tag?'':'주변 시설 없음'));
  s+=inn(k(2),cond(690,664,540,'지상 3층, 지하 1층','연면적 300㎡ · 높이 11m',tag?'':'주변 시설 없음'));
  s+=inn(k(3),cond(1310,664,540,'가와 같은 건물','연면적 300㎡ · 높이 9m',tag?'':'5m 거리에 버스 정류장'));
  return s; }

const D={
  result(l,c,S){ const N=['용어','절차','조건','예외','함정']; let s=land();
    N.forEach((t,i)=>{ const x=90+i*352,k=out((l-.2-i*.12)/.35),v=C.done[i+1]?R.answers[i+1].verdict:''; s+=inn(k,rect(x,240,332,460,'#fff','rx="24"')+num(x+166,340,58,i+1)+T(x+166,482,60,t,{w:800,a:'middle'})+(v?(l>c[0]+.6+i*.35?mark(v,x+166,604,280,92):''):slot(x+26,552,280,104,'시험 후'))); });
    return s; },
  rules(l,c){ let s=land(); [['문제마다 새 대화, 한 번만'],['처음 나온 답만 채점'],['법령 원문을 보고 직접 채점']].forEach(([t],i)=>{ s+=inn(out((l-c[i+1])/.35),rect(260,206+i*166,1400,146,'#fff','rx="22"')+num(350,279+i*166,46,i+1)+T(436,300+i*166,62,t,{w:800})); });
    const k=out((l-c[4])/.35); s+=inn(k,C.info?T(960,815,38,`${R.ai} · ${R.date} · 웹 검색 ${R.web}`,{w:700,a:'middle'}):slot(260,718,1400,104,'AI 이름과 버전, 질문한 날짜, 웹 검색 여부: 시험 후 넣을 자리'),10); return s; },

  q1(l,c){ return land()+inn(out(l/.35),ask(260,260,1400,430,70,Q[1],(l-c[0])/4.6)); },
  a1(l,c){ const g=770,a=io((l-c[1]-1)/1.3),b=io((l-c[1]-2.3)/.9); let s=land();
    const w=480,h=390,x1=180,x2=980,cut=320;
    if(a>0) s+=ghost(x1,g-h,w,h); s+=crash('c1',x1,g,w,h,a,bld(x1,g,w,3,130));
    const body=bld(x2,g,w,3,130);
    s+=`<clipPath id="c2"><rect x="${x2-20}" y="300" width="${cut+20}" height="480"/></clipPath><g clip-path="url(#c2)">${body}</g>`;
    if(b<1) s+=`<clipPath id="c3"><rect x="${x2+cut}" y="300" width="220" height="480"/></clipPath><g opacity="${n((1-b)*10)/10}" transform="translate(${n(b*130)} 0)"><g clip-path="url(#c3)">${body}</g></g>`;
    if(b>0) s+=ghost(x2+cut,g-h,w-cut,h);
    if(l>c[1]+1.7) s+=`<path d="M${x2+cut} ${g-h-50} V${g}" stroke="${AMBER}" stroke-width="8" stroke-dasharray="22 14"/>`;
    s+=T(x1+w/2,826,44,'건물 전체',{w:800,a:'middle'})+T(x2+w/2,826,44,'건물 일부',{w:800,a:'middle'});
    s+=inn(out((l-c[1]-2.1)/.3),pill(x1+w/2,290,230,92,'해체',NAVY))+inn(out((l-c[1]-3.3)/.3),pill(x2+150,290,230,92,'해체',NAVY));
    s+=inn(out((l-c[2]-.3)/.35),rect(x2+w+40,420,270,210,'#fff',`rx="22" stroke="${AMBER}" stroke-width="6"`)+T(x2+w+175,506,54,'신고?',{f:AMBER,w:800,a:'middle'})+T(x2+w+175,586,54,'허가?',{f:AMBER,w:800,a:'middle'}));
    return s; },

  q2(l,c){ return land()+yard(770)+shed(300,770)+inn(out((l-.5)/.35),ask(790,230,1040,430,54,Q[2],(l-1)/3.6)); },
  a2(l,c){ let s=land()+yard(770)+shed(300,770); const row=(i,k,a,b,bk)=>inn(k,rect(790,206+i*184,1050,162,'#fff','rx="22"')+num(880,287+i*184,48,i+1)+T(962,bk>0?274+i*184:308+i*184,58,a,{w:800})+(bk>0?inn(bk,T(962,330+i*184,38,b,{f:GRAY}),10):''));
    s+=row(0,out((l-c[1])/.35),'허가인지 신고인지 확인','',0)+row(1,out((l-c[2])/.35),'해체계획서 준비','건축사 등 전문가가 작성하거나 검토',out((l-c[3])/.3))+row(2,out((l-c[4])/.35),'공사 전에 신청 또는 신고','',0);
    s+=inn(out((l-c[5]-.2)/.35),rect(276,404,390,86,AMBER,'rx="16"')+T(471,464,46,'절차가 있습니다',{f:'#fff',w:800,a:'middle'})); return s; },

  q3:(l,c)=>trio(l,c,false),
  a3a(l,c){ const g=770,x=170; let s=land()+bld(x,g,480,2,180,{cols:3})+num(x+240,330,44,'가',INK);
    [['연면적','300㎡','500㎡ 미만',c[1]+.2],['높이','9m','12m 미만',c[1]+2.4],['층수','2개 층','3개 층 이하',c[2]+.2]].forEach(([a,b,d,at],i)=>{ const y=206+i*142; s+=rect(800,y,1040,124,'#fff','rx="20"')+T(846,y+80,48,a,{w:700,f:GRAY})+T(1040,y+82,58,b,{w:800})+T(1290,y+80,46,d,{w:700}); const k=out((l-at)/.25); s+=k>0?`<g opacity="${n(k*10)/10}">${tick(1766,y+62,38)}</g>`:`<circle cx="1766" cy="${y+62}" r="35" fill="none" stroke="${LINE}" stroke-width="5"/>`; });
    s+=inn(out((l-c[2]-1.3)/.3),pill(1320,696,420,104,'신고 대상',NAVY)); return s+T(1120,828,34,'주변 시설이 없는 조건입니다.',{w:600,a:'middle'}); },
  a3b(l,c){ const d=io((l-c[1])/.9), g=mix(770,646,d), x=330, fh=126; let s=rect(0,g,1920,860-g,EARTH)+(d>0?`<clipPath id="under"><path d="M0 0H1920V784H0z"/></clipPath><g clip-path="url(#under)">${base(x,g,310,fh)}</g>`:'')+bld(x,g,310,3,fh,{cols:2})+num(x-212,g-3*fh+48,44,'나',INK);
    ['지상 3층','지상 2층','지상 1층','지하 1층'].forEach((t,i)=>{ const at=[c[2]+.2,c[2]+.8,c[2]+1.4,c[2]+2.2][i],y=g-3*fh+i*fh+fh/2; s+=inn(out((l-at)/.25),num(x-64,y,42,i+1,i===3?AMBER:NAVY)+T(x+346,y+16,44,t,{w:700}),0); });
    const k=out((l-c[2]-2.2)/.3); s+=rect(1010,216,830,300,'#fff','rx="24"')+T(1060,290,44,'신고 대상이 되려면',{f:GRAY,w:700})+T(1060,366,58,'지하층 포함 3개 층 이하',{w:800})+(k>0?inn(k,T(1060,466,58,'이 건물은 <tspan fill="'+AMBER+'" font-weight="900">4개 층</tspan>',{w:800}),10):'');
    s+=inn(k,pill(1425,600,420,104,'허가 대상',AMBER)); return s; },
  a3c(l,c){ const g=770,x=150,m=40,w=480,r=io((l-c[1]-.3)/1.2); let s=land();
    if(r>0) s+=`<g>${rect(x+w,g-360,400*r,360,'#F6DDBF')}${rect(Math.max(0,x-400*r),g-360,Math.min(x,400*r),360,'#F6DDBF')}<path d="M${n(x+w+400*r)} ${g-360} V${g}" stroke="${AMBER}" stroke-width="6" stroke-dasharray="18 12"/></g>`;
    s+=bld(x,g,w,2,180,{cols:3})+num(x+w/2,330,44,'다',INK)+stop(x+w+200,g,m)+T(x+w+288,g-164,34,'버스 정류장',{w:800,a:'middle'})+dim(x+w,x+w+200,g-236,'5m',INK);
    if(r>=1) s+=dim(x+w,x+w+400,g-392,'10m',AMBER);
    s+=rect(1150,216,690,300,'#fff','rx="24"')+T(1196,290,44,'남양주시 조례 기준',{f:GRAY,w:700})+T(1196,366,54,'외벽에서 10m 안에',{w:800})+T(1196,440,54,'버스 정류장이 있으면 허가',{w:800});
    s+=inn(out((l-c[2])/.3),pill(1495,600,420,104,'허가 대상',AMBER)); return s; },

  q4(l,c){ const g=770; let s=land()+bld(130,g,330,3,128,{cols:2}); for(let i=0;i<4;i++) s+=inn(out((l-.8-i*.25)/.3),num(590,424+i*100,42,'?',AMBER)); return s+inn(out(l/.35),ask(740,230,1100,400,60,Q[4],(l-c[1])/2.6)); },
  a4(l,c){ const g=770,at=[c[1]+.1,c[1]+1,c[1]+1.9,c[2]+.2]; let s=land()+bld(130,g,330,3,128,{cols:2});
    [['연면적','500㎡ 미만인지'],['높이','12m 미만인지'],['지하층','있는지, 몇 층인지'],['주변 시설','정류장, 횡단보도 등']].forEach(([a,b],i)=>{ const x=580+(i%2)*640,y=216+(i>>1)*182,k=out((l-at[i])/.3),q=1-k; s+=rect(x,y,616,160,'#fff','rx="22"')+(k<1?`<g opacity="${n(q*10)/10}">${num(x+80,y+80,44,'?',AMBER)}</g>`:'')+(k>0?`<g opacity="${n(k*10)/10}">${num(x+80,y+80,44,i+1)}${T(x+152,y+76,54,a,{w:800})}${T(x+152,y+128,38,b,{f:GRAY})}</g>`:''); });
    s+=inn(out((l-c[3]-.2)/.35),rect(580,586,1256,142,NAVY,'rx="28"')+T(624,640,36,'되묻는 답의 예',{f:'#DCE8F3',w:700})+T(624,698,46,'“연면적과 높이, 지하층이 있는지 알려 주시겠습니까?”',{f:'#fff',w:700})); return s; },

  q5(l,c){ const g=770; let s=land()+ghost(110,g-250,440,250)+[0,1,2,3,4].map(i=>rect(170+i*74,g-16-(i%2)*8,40,16+(i%2)*8,'#8798A8')).join('');
    ['착공신고','멸실신고'].forEach((t,i)=>{ s+=inn(out((l-c[2]-.1-i*.7)/.3),rect(130+i*214,440,196,250,'#fff',`rx="12" stroke="${LINE}" stroke-width="4"`)+T(228+i*214,506,42,t,{w:800,a:'middle'})+rect(158+i*214,532,140,6,'#D5DEE6')+T(228+i*214,646,92,'?',{f:AMBER,w:800,a:'middle'})); });
    return s+inn(out(l/.35),ask(640,214,1200,500,56,Q[5],(l-c[1]+1)/5)); },
  a5(l,c){ const st=l<c[2]?0:l<c[4]?1:2, u=(t,a)=>{const k=clamp((l-a)/.9);return `<u style="background:linear-gradient(${AMBER},${AMBER}) no-repeat 0 100%/${n(k*100)}% 8px;padding-bottom:4px;font-weight:800">${t}</u>`;};
    const L=[['제30조의2제1항 단서',`다만, 제30조제1항 각 호 외의 부분 단서에 따라 ${u('신고를 한 건축물의 경우는 제외한다.',c[1])}`],['제33조제1항',`… 날부터 ${u('30일 이내에',c[3]+1.6)} 허가권자에게 건축물 해체공사 ${u('완료신고를 하여야 한다.',c[2]+.5)}<br>2. … 해체신고 대상의 경우, 건축물을 해체하고 ${u('폐기물 반출이 완료된 날',c[3]+.2)}`],['제34조제1항 단서',`다만, 건축물을 전면해체하고 제33조에 따른 건축물 해체공사 완료신고를 한 경우에는 ${u('멸실신고를 한 것으로 본다.',c[5])}`]][st];
    let s=land()+rect(80,206,960,530,'#fff',`rx="24" stroke="${LINE}" stroke-width="3"`)+inn(out((l-[0,c[2],c[4]][st])/.35),T(132,278,40,'건축물관리법 '+L[0],{f:GRAY,w:700})+rect(132,302,856,3,'#D5DEE6')+box(132,330,856,390,st===1?48:54,L[1],'line-height:1.52'),14);
    [['착공신고','하지 않음',c[1]+.2,INK],['완료신고','30일 이내',c[3]+1.6,AMBER],['멸실신고','한 것으로 봄',c[5]+.2,NAVY]].forEach(([a,b,at,f],i)=>{ const y=206+i*182,k=out((l-at)/.3); s+=rect(1080,y,760,166,'#fff','rx="22"')+T(1124,y+102,54,a,{w:800})+(k>0?`<g opacity="${n(k*10)/10}">${rect(1390,y+30,420,106,f,'rx="18"')+T(1600,y+102,52,b,{f:'#fff',w:800,a:'middle'})}</g>`:rect(1392,y+32,416,102,'none',`rx="18" stroke="${LINE}" stroke-width="4" stroke-dasharray="14 12"`)); }); return s; },

  sum(l,c,S){ let s=land(); if(S.pending) return s+slot(260,300,1400,300,'정리 첫 문장','1번과 2번의 판정에 따라 두 문장 중 하나를 넣습니다');
    const k=i=>out((l-c[1]-i*.5)/.35); return s+inn(k(0),rect(120,260,820,400,'#fff','rx="24"')+T(170,350,46,S.good?'AI를 참고할 수 있는 것':'AI의 답은 참고만',{f:NAVY,w:800})+T(170,470,64,S.good?'용어':'먼저 AI에게',{w:800})+T(170,570,64,S.good?'일반적인 절차':'물어보더라도',{w:800}))+inn(k(1),rect(980,260,820,400,'#fff','rx="24"')+T(1030,350,46,S.good?'담당 부서에 확인할 것':'반드시 할 것',{f:AMBER,w:800})+T(1030,470,64,S.good?'우리 건물이 허가인지':'법령 원문으로',{w:800})+T(1030,570,64,S.good?'신고인지':'다시 확인',{w:800})); },
  memo(l,c){ const g=770; let s=land()+bld(190,g,420,3,122,{cols:3}); s+=inn(out((l-.5)/.3),rect(170,214,460,104,'#fff',`rx="20" stroke="${AMBER}" stroke-width="6"`)+T(400,284,52,'허가? 신고?',{f:AMBER,w:800,a:'middle'}));
    s+=inn(out((l-1.6)/.35),rect(880,206,860,532,'#fff','rx="14"')+rect(880,206,860,112,NAVY,'rx="14"')+rect(880,290,860,28,NAVY)+T(930,281,50,'담당 부서에 물어볼 때',{f:'#fff',w:800}));
    [['연면적',c[1]+.9],['높이',c[2]+.1+.9],['층수(지하 포함)',c[2]+2.6],['주변 시설',c[2]+3.8]].forEach(([t,at],i)=>{ const y=394+i*92; if(l>=1.6) s+=`<g opacity="${n(out((l-1.6)/.35)*10)/10}">${rect(930,y+24,760,3,'#D5DEE6')}</g>`; s+=inn(out((l-at)/.3),tick(958,y-16,24)+T(1010,y+4,56,t,{w:800}),10); }); return s; },
  base(l){ let s=land()+rect(200,206,1520,500,'#fff','rx="24"'); [['건축물관리법','2025. 6. 4. 시행'],['건축물관리법 시행령','2026. 9. 22. 시행'],['건축물관리법 시행규칙','2026. 12. 29. 시행'],['남양주시 건축물관리 조례','2025. 10. 14. 시행']].forEach(([a,b],i)=>{ const y=300+i*116; s+=T(260,y,52,a,{w:800})+T(1660,y,46,b,{w:600,a:'end'})+(i<3?rect(260,y+40,1400,3,'#D5DEE6'):''); });
    return s+T(960,826,36,'화면의 그림은 AI로 만들었습니다.',{w:700,a:'middle'}); },
};
/* AI의 답: 시험 전에는 빈자리, 시험 후에는 실제 답 */
for(const q of [1,2,3,4,5]) D['ai'+q]=(l,c,S)=>{ if(S.pending) return land()+slot(260,290,1400,320,'AI의 답: 시험 후 넣을 자리','저장한 답변 화면, 답변 요지, 판정'); const a=R.answers[q], k=out((l-c[1])/.3);
  if(q===3){ let s=trio(99,[0,0,0,0],false); ['가','나','다'].forEach((t,i)=>s+=inn(out((l-c[0]-.4-i*.5)/.3),pill([340,960,1530][i],500,210,84,a[t],kind(a[t])))); return s+inn(k,mark(a.verdict,1235,232,270,84)); }
  return land()+rect(120,210,1160,530,'#fff',`rx="24" stroke="${LINE}" stroke-width="3"`)+(a.image?`<image href="${a.image}" x="140" y="230" width="1120" height="490" preserveAspectRatio="xMidYMid meet"/>`:T(170,280,38,R.ai||'AI의 답',{f:GRAY,w:700})+box(170,310,1060,410,56,a.gist,'font-weight:700'))+inn(k,mark(a.verdict,1570,340,420,130))+(a.diff&&c[2]?inn(out((l-c[2])/.3),box(1320,440,500,290,44,a.diff,'text-align:center;font-weight:700')):''); };

window.frame=t=>{
  const S=C.scenes.findLast(s=>t>=s.at-1e-6)||C.scenes[0], l=n((t-S.at)*100)/100, k=S.at?out(l/.3):1;
  let s=rect(0,0,1920,1080,SKY)+`<g>${D[S.id](l,S.cue,S)}</g>`;
  if(S.src) s+=S.id==='a1'?T(1840,828,36,'근거: '+S.src,{a:'end'}):T(80,828,36,'근거: '+S.src);
  if(S.id==='q3'||S.id==='ai3'&&!S.pending) s+=T(80,222,34,'가상 예시 · 질문 전문은 설명란');
  else if(S.fiction) s+=T(1840,828,34,'가상 예시',{a:'end'});
  s+=rect(0,0,1920,166,'#fff'); let x=80;
  if(S.q){ s+=rect(80,46,176,76,NAVY,'rx="38"')+T(168,99,42,'문제 '+S.q,{f:'#fff',w:800,a:'middle'}); x=288; }
  s+=`<g transform="translate(0 ${n(mix(18,0,k))})">${T(x,109,70,S.head,{w:800})}</g>`;
  if(S.q) ['질문','AI의 답','정답'].forEach((t,i)=>{ const cx=[1410,1578,1756][i],on=i===S.step,w=[130,170,130][i]; s+=(on?rect(cx-w/2,54,w,60,INK,'rx="30"'):'')+T(cx,97,36,t,{f:on?'#fff':GRAY,w:on?800:600,a:'middle'}); });
  if(!C.ready) s+=rect(1694,134,226,46,AMBER)+T(1807,168,32,'검토용 영상',{f:'#fff',w:700,a:'middle'});
  s+=rect(0,860,1920,220,NIGHT);
  const c=C.caps.find(c=>t>=c.from-1e-6&&t<c.to-1e-6);
  if(c){ const L=c.text.split('\n'); L.forEach((q,i)=>{ s+=T(960,(L.length===1?986:948+i*74),58,q,{f:'#fff',a:'middle'}); }); if(c.pending) s+=rect(80,880,140,50,AMBER,'rx="10"')+T(150,917,34,'시험 후',{f:'#fff',w:800,a:'middle'}); }
  return s;
};
const v=document.getElementById('v'); let last=''; window.render=t=>{ const s=frame(t); if(s===last) return false; v.innerHTML=last=s; return true; };
const q=new URLSearchParams(location.search); if(q.has('t')) render(+q.get('t')); else if(!q.has('render')) document.fonts.load('800 60px Pretendard').then(()=>{ const t0=performance.now(); (function f(){ render(((performance.now()-t0)/1000)%C.duration); requestAnimationFrame(f); })(); });
})();
