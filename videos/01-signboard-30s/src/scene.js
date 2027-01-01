// 시간(초)을 넣으면 그 순간의 화면을 그립니다. render(t)는 항상 같은 결과를 냅니다.
(() => {
const C = window.CONTENT;
const INK='#1F2933', NAVY='#1D4E89', AMBER='#B45309', NIGHT='#14202B';
const WALL='#D3DCE4', WALL2='#C2CDD8', GLASS='#F7FAFC', GLASS2='#AFBDCA', FAR='#DCE5EC', WALK='#AEBAC6';
const GY = 1312;                                   // 화면에서 땅의 높이
const $ = s => document.querySelector(s);
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const out = x => 1-Math.pow(1-clamp(x),3);          // 빠르게 시작해 천천히 멈춤
const inout = x => { x=clamp(x); return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; };
const p = (t,a,d,e=out) => e((t-a)/d);
const mix = (a,b,k) => a+(b-a)*k;

const R=(x,y,w,h,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;

/* ---------- 거리와 건물 ---------- */
function building(){
  let s='';
  s+=R(-2400,-900,900,900,FAR)+R(-1480,-1250,620,1250,FAR)+R(760,-1080,760,1080,FAR)+R(1560,-1500,900,1500,FAR);
  s+=R(-620,-2000,1240,2000,WALL)+R(-650,-2044,1300,48,WALL2);
  for(let f=0;f<4;f++){                              // 2~5층
    const y=-560-360*f;
    s+=R(-620,y-14,1240,14,WALL2);
    for(let i=0;i<4;i++){ const x=-540+i*286;
      s+=R(x,y-300,222,190,GLASS2)+R(x+10,y-290,96,170,GLASS)+R(x+116,y-290,96,170,GLASS);
    }
  }
  return s;
}
function shop(){                                     // 1층 가게
  let s=R(-470,-540,940,540,WALL2);
  s+=R(-430,-336,860,336,INK);
  s+=R(-414,-320,210,304,GLASS)+R(-188,-320,196,320,GLASS)+R(24,-320,390,304,GLASS);
  // 진열대와 상자
  s+=R(60,-96,318,14,GLASS2)+R(60,-190,318,12,GLASS2);
  s+=R(86,-176,58,80,'#D3DCE4')+R(160,-152,74,56,GLASS2)+R(262,-166,46,70,'#D3DCE4')+R(318,-144,44,48,GLASS2);
  s+=R(96,-258,96,68,GLASS2)+R(214,-240,60,50,'#D3DCE4');
  s+=R(-388,-70,160,54,GLASS2)+R(-376,-128,96,58,'#D3DCE4');
  // 문
  s+=`<rect x="-166" y="-176" width="12" height="74" rx="6" fill="${INK}"/>`;
  s+=`<g id="doorTag"><rect x="-136" y="-262" width="120" height="58" rx="8" fill="${NAVY}"/><text id="doorText" x="-76" y="-222" text-anchor="middle" font-size="36" font-weight="700" fill="#fff">준비 중</text></g>`;
  return s;
}
function owner(){                                    // 뒷모습으로 벽을 올려다보는 사장님
  return `<g id="owner">
    <rect x="-34" y="-96" width="28" height="92" rx="8" fill="${INK}"/><rect x="6" y="-96" width="28" height="92" rx="8" fill="${INK}"/>
    <rect x="-42" y="-14" width="38" height="16" rx="8" fill="${NIGHT}"/><rect x="4" y="-14" width="38" height="16" rx="8" fill="${NIGHT}"/>
    <path d="M-46 -84 L-46 -176 Q-46 -206 -16 -208 L16 -208 Q46 -206 46 -176 L46 -84 Z" fill="${NAVY}"/>
    <path d="M-30 -208 L26 -128 M30 -208 L-26 -128" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <path d="M-46 -128 H46" stroke="#fff" stroke-width="10"/><path d="M0 -128 l-15 30 M0 -128 l15 30" stroke="#fff" stroke-width="8" stroke-linecap="round"/>
    <path d="M-42 -186 Q-74 -150 -60 -96" stroke="${NAVY}" stroke-width="24" fill="none" stroke-linecap="round"/>
    <g id="arm"><path d="M42 -186 Q84 -196 78 -240 L50 -262" stroke="${NAVY}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="46" cy="-264" r="13" fill="#E3B78F"/></g>
    <rect x="-11" y="-222" width="22" height="22" fill="#E3B78F"/>
    <g id="headP"><circle cx="0" cy="-252" r="38" fill="${NIGHT}"/><circle cx="-38" cy="-246" r="8" fill="#E3B78F"/><circle cx="38" cy="-246" r="8" fill="#E3B78F"/></g>
  </g>`;
}
function boxes(){ return `<g id="boxes">${R(250,-96,128,96,'#98A7B5')}${R(300,-96,26,96,'#C2CDD8')}${R(272,-166,92,70,'#8697A6')}${R(307,-166,20,70,'#C2CDD8')}</g>`; }
function sign(id,txt='새 가게'){                     // 호박색은 간판에만 씁니다
  return `<g id="${id}"><rect class="bg" fill="${AMBER}" rx="8"/><text class="tx" text-anchor="middle" font-weight="800" fill="#fff" letter-spacing="4">${txt}</text></g>`;
}
function setSign(root,x,y,w,h,fs,op=1){              // x,y는 중심
  const g=root, r=g.querySelector('.bg'), t=g.querySelector('.tx');
  r.setAttribute('x',x-w/2); r.setAttribute('y',y-h/2); r.setAttribute('width',Math.max(0,w)); r.setAttribute('height',h);
  t.setAttribute('x',x); t.setAttribute('y',y+fs*.36); t.setAttribute('font-size',fs); g.setAttribute('opacity',op);
}
const ruler = id => `<g id="${id}"><path fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><rect rx="10" fill="#fff"/><text text-anchor="middle" font-weight="800" fill="${INK}"></text></g>`;
function setRuler(g,x1,y1,x2,y2,label,fs,op,cw){     // 양끝 막대가 있는 치수선
  const v=Math.abs(x1-x2)<1, c=18;
  g.querySelector('path').setAttribute('d', v?`M${x1} ${y1}V${y2}M${x1-c} ${y1}h${2*c}M${x1-c} ${y2}h${2*c}`:`M${x1} ${y1}H${x2}M${x1} ${y1-c}v${2*c}M${x2} ${y1-c}v${2*c}`);
  const mx=(x1+x2)/2,my=(y1+y2)/2, r=g.querySelector('rect'),t=g.querySelector('text');
  r.setAttribute('x',mx-cw/2);r.setAttribute('y',my-fs*.68);r.setAttribute('width',cw);r.setAttribute('height',fs*1.36);
  t.textContent=label;t.setAttribute('x',mx);t.setAttribute('y',my+fs*.35);t.setAttribute('font-size',fs);
  const show=clamp(op); g.setAttribute('opacity',show>0?1:0); r.setAttribute('opacity',show>=.6?1:0); t.setAttribute('opacity',show>=.6?1:0);
}
const ghost=(id,x,y,w,h)=>`<rect id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${AMBER}" stroke-width="12" stroke-dasharray="34 24"/>`;
const tag=(id,txt,fs,w)=>`<g id="${id}"><rect x="0" y="${-fs*.78}" width="${w}" height="${fs*1.56}" rx="12" fill="#fff"/><text x="${w/2}" y="${fs*.36}" text-anchor="middle" font-size="${fs}" font-weight="800" fill="${INK}" letter-spacing="-1">${txt}</text></g>`;

const SX=0, SY=-445, SW=840, SH=150;                 // 1층 간판 자리
$('#world').innerHTML = `
 <g id="cam">${building()}${R(-4000,0,8000,1200,WALK)}${shop()}
  <path id="outline" d="M${SX-SW/2} ${SY-SH/2}h${SW}v${SH}h${-SW}z" fill="${GLASS}" stroke="${AMBER}" stroke-width="9" stroke-dasharray="30 20"/>
  <g id="g4">${ghost('gh1',-420,-520,840,150)}${ghost('gh4',-420,-1387,840,100)}</g>
  <g id="roofLegs">${R(-300,-2090,26,50,INK)}${R(274,-2090,26,50,INK)}</g>
  ${sign('sMain')}
  <g id="pole">${R(-874,-340,24,340,INK)}${R(-910,-16,96,16,INK)}${sign('sPole')}</g>
  <g id="proj">${R(-664,-1010,44,16,INK)}${R(-664,-790,44,16,INK)}${sign('sProj','')}<text id="projT" x="-744" font-size="84" font-weight="800" fill="#fff" text-anchor="middle"><tspan x="-744" y="-948">새</tspan><tspan x="-744" y="-858">가</tspan><tspan x="-744" y="-768">게</tspan></text></g>
  ${boxes()}<g id="ownerPos">${owner()}</g>
 </g>
 <g id="hud">${ruler('rw')}${ruler('rh')}
  <g id="leads" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path id="l1"/><path id="l2"/><path id="l3"/></g>
  ${tag('t1','1층 벽',54,210)}${tag('t2','4층 이상',54,250)}${tag('t3','옥상',54,160)}
  ${tag('k1','벽면 이용 간판',46,330)}${tag('k2','돌출간판',46,220)}${tag('k3','지주 이용 간판',46,330)}
  <g id="okMark"><circle r="46" fill="${NAVY}" stroke="#fff" stroke-width="8"/><path d="M-20 2 L-5 17 L21 -14" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></g>
 </g>`;

/* 6번 장면: 휴대전화 속 사진 */
const PX=250, PY=492, PW=620, PH=980;
$('#photo').innerHTML=`<g id="ph"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" rx="72" fill="${NIGHT}"/>
 <clipPath id="pc"><rect x="${PX+20}" y="${PY+20}" width="${PW-40}" height="${PH-40}" rx="54"/></clipPath>
 <g clip-path="url(#pc)"><rect x="${PX}" y="${PY}" width="${PW}" height="${PH}" fill="#E9EFF4"/>
  <g id="pcam" transform="translate(${PX+PW/2} 1228) scale(.56)">${building()}${R(-4000,0,8000,600,WALK)}${shop()}<rect x="-420" y="-520" width="840" height="150" rx="8" fill="${GLASS}" stroke="${AMBER}" stroke-width="12" stroke-dasharray="30 20"/></g>
 </g>
 <g fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M304 840v-44h44M816 840v-44h-44M304 1276v44h44M816 1276v44h-44"/></g>
 ${ruler('pw')}${ruler('phh')}</g>`;
document.querySelectorAll('#photo #doorText').forEach(n=>n.removeAttribute('id'));

/* 글자 */
$('#heads').innerHTML=C.heads.map((h,i)=>`<div class="head" id="h${i}" style="${h.size?`font-size:${h.size}px;`:''}${h.end?'top:200px;':''}">${h.no?`<span class="no">${h.no}</span>`:''}<span>${h.html}</span></div>`).join('')+`<div class="note">${C.note}</div>`;
const hasContact=!!(C.dept&&C.tel), caps=hasContact?C.caps:[...C.caps,{...C.lastVoice,to:C.duration+.1}];
$('#caps').innerHTML=caps.map((c,i)=>`<div class="cap" id="c${i}">${c.text}</div>`).join('');
$('#end .d').textContent='문의  '+C.dept; $('#end .t').textContent=C.tel;

const W=id=>document.getElementById(id);
const op=(el,v)=>{ el.style.opacity=v; el.style.visibility=v<=0?'hidden':'visible'; };
const outline=W('outline'), outLen=2*(SW+SH);

const CAM={ shop:[1,0], all:[.365,372], type:[.62,-262] };
function camAt(t){
  let a=CAM.shop,b=CAM.shop,k=0;
  if(t>=12&&t<17){ b=CAM.all; k=p(t,12,.75,inout); }
  else if(t>=17&&t<22){ a=CAM.all; b=CAM.type; k=p(t,17,.75,inout); }
  else if(t>=22){ a=CAM.type; b=CAM.shop; k=p(t,22,.6,inout); }
  return [Math.exp(mix(Math.log(a[0]),Math.log(b[0]),k)), mix(a[1],b[1],k)];
}
window.render = (t, cover=false) => {
  document.body.classList.toggle('cover',cover);
  let [s,fx]=camAt(t); let gy=GY;
  if(cover){ s=1.13; fx=0; gy=1700; }
  const X=x=>540+s*(x-fx), Y=y=>gy+s*y;
  W('cam').setAttribute('transform',`translate(540 ${gy}) scale(${s}) translate(${-fx} 0)`);

  /* 1. 빈 간판 자리의 점선이 그려짐 */
  const inShop = t<8.9 || cover;
  const draw=cover||t>3?1:p(t,.1,.7,inout);
  outline.setAttribute('opacity', inShop&&(cover||t>.1)||t>=26.3&&t<26.75?1:0);
  outline.style.clipPath=`inset(-20px ${(1-draw)*100}% -20px -20px)`;
  outline.style.transformBox='fill-box';

  /* 3. 크기: 작은 간판이 자리만큼 자람 */
  const grow=p(t,8.1,.8,inout), sIn=p(t,7.35,.35);
  let sx=SX,sy=SY,sw=mix(300,SW,grow),sh=mix(92,SH,grow),fs=mix(56,104,grow),so=t>=7.35?1:0;
  if(t<8.1) { sw*=mix(.9,1,sIn); }
  /* 4. 위치: 1층 → 4층 → 옥상 */
  if(t>=12){ sw=SW;sh=SH;fs=104;
    const a=p(t,13.45,.5,inout), b=p(t,15.05,.5,inout);
    sy=mix(mix(SY,-1337,a),-2165,b); const m=a*(1-b); sh=mix(SH,100,m); fs=mix(104,78,m); }
  /* 5. 종류: 다시 1층 벽 */
  if(t>=17){ sy=SY; so=t>=17.75?1:0; const k=p(t,17.75,.35); sw=SW*mix(.86,1,k); sh=SH*mix(.86,1,k); fs=104*mix(.86,1,k); }
  if(t>=22){ so=0; }
  if(t>=26.3){ const k=p(t,26.75,.45); so=t>=26.75?1:0; sy=mix(SY-46,SY,k); sw=SW;sh=SH;fs=104; }
  if(cover) so=0;
  setSign(W('sMain'),sx,sy,sw,sh,fs,so);
  W('gh1').setAttribute('opacity', t>=13.45&&t<17?1:0);
  W('gh4').setAttribute('opacity', t>=15.05&&t<17?1:0);
  W('roofLegs').setAttribute('opacity', t>=15.45&&t<17?1:0);

  /* 치수선 */
  const rw=p(t,9.05,.5,inout), rh=p(t,10.15,.4,inout), on3=t>=9.05&&t<12;
  const x1=X(-SW/2),x2=X(SW/2);
  if(cover) setRuler(W('rw'),X(-SW/2),Y(SY-SH/2)-64,X(SW/2),Y(SY-SH/2)-64,'가로 ? m',84,1,390);
  else setRuler(W('rw'),x1,Y(-576),mix(x1+2,x2,rw),Y(-576),'가로',56,on3?rw:0,150);
  setRuler(W('rh'),990,Y(SY-SH/2),990,mix(Y(SY-SH/2)+2,Y(SY+SH/2),rh),'',56,t>=10.15&&t<12?rh:0,0);
  const rhText=W('rh').querySelector('text'); rhText.textContent='세로'; rhText.setAttribute('x',905); rhText.setAttribute('y',Y(SY+SH/2)+72); rhText.setAttribute('font-size',56);
  const rr=W('rh').querySelector('rect'); rr.setAttribute('x',832); rr.setAttribute('y',Y(SY+SH/2)+14); rr.setAttribute('width',146); rr.setAttribute('height',78);

  /* 위치 이름표 */
  const lab=(g,l,t0,t1,y,w)=>{ const k=p(t,t0,.3), v=t>=t0&&t<t1; const ex=X(440), tx=690;
    g.setAttribute('transform',`translate(${tx} ${y})`); g.setAttribute('opacity',v?1:0);
    l.setAttribute('d',`M${ex} ${y}H${mix(ex,tx-2,k)}`); l.setAttribute('opacity',v?1:0); };
  lab(W('t1'),W('l1'),12.8,17,Y(SY)); lab(W('t2'),W('l2'),13.95,17,Y(-1337)); lab(W('t3'),W('l3'),15.55,17,Y(-2165));

  /* 종류 */
  const pop=(g,t0,cx,cy)=>{ const k=p(t,t0,.35), v=t>=t0&&t<22; g.setAttribute('opacity',v?1:0); g.setAttribute('transform',`translate(${cx} ${cy}) scale(${mix(.86,1,k)}) translate(${-cx} ${-cy})`); };
  setSign(W('sProj'),-744,-885,168,330,10); setSign(W('sPole'),-862,-420,300,190,74);
  pop(W('proj'),19.05,-620,-885); pop(W('pole'),20.3,-862,0);
  const kt=(g,t0,x,y)=>{ g.setAttribute('transform',`translate(${x} ${y})`); g.setAttribute('opacity',t>=t0&&t<22?1:0); };
  kt(W('k1'),18.0,X(-420),Y(-590)); kt(W('k2'),19.3,X(-600),Y(-885)); kt(W('k3'),20.55,82,Y(-590));

  /* 사람과 소품 */
  const late=t>=26.3;
  W('ownerPos').setAttribute('transform', `translate(${late?-300:-286} 6)`);
  W('ownerPos').setAttribute('opacity', t>=22&&t<26.3?0:1);
  W('headP').setAttribute('transform',`rotate(${cover?0:mix(0,-7,p(t,.9,.6,inout))-(late?-7:0)} 0 -215)`);
  W('arm').setAttribute('transform', late?`translate(0 ${mix(0,-16,p(t,27.1,.35))})`:'');
  W('boxes').setAttribute('opacity', late?0:1);
  W('doorText').textContent = late&&t>=26.75?'영업 중':'준비 중';
  const okk=p(t,27.25,.35); W('okMark').setAttribute('opacity',t>=27.25?1:0);
  W('okMark').setAttribute('transform',`translate(${X(SW/2)-14} ${Y(SY-SH/2)}) scale(${mix(.6,1,okk)})`);

  /* 2. 상담 화면 */
  const ph=$('#phone'); const up=p(t,3,.5), dn=p(t,6.85,.45,x=>{x=clamp(x);return x*x*x;});
  ph.style.transform=`translateY(${mix(1500,0,up)+dn*1500}px)`; op(ph,t>=3&&t<7.35?1:0);
  const n=Math.floor(clamp((t-3.4)/1.1)*C.question.length); const typing=t>=3.35&&t<4.5;
  $('#q').textContent=C.question.slice(0,n)+(typing?'|':''); op($('#q'),t>=3.3?1:0);
  op($('#dots'),t>=4.5&&t<4.8?1:0);
  const ak=p(t,4.8,.3); op($('#a'),t>=4.8?1:0); $('#a').style.transform=`scale(${mix(.9,1,ak)})`;
  document.querySelectorAll('.pill').forEach((e,i)=>{ const t0=5.3+i*.2,k=p(t,t0,.25); op(e,t>=t0?1:0); e.style.transform=`translateY(${mix(24,0,k)}px)`; });

  /* 6. 사진과 치수 */
  const pu=p(t,22.15,.5), pd=p(t,26.0,.35,x=>{x=clamp(x);return x*x*x;});
  W('ph').setAttribute('transform',`translate(0 ${mix(1000,0,pu)+pd*1000})`); op($('#photo'),t>=22.15&&t<26.4?1:0);
  const a=p(t,23.1,.45,inout), b=p(t,23.85,.4,inout);
  const ox=PX+PW/2, q=.56, yT=1228+q*(-520), yB=1228+q*(-370);
  setRuler(W('pw'),ox-q*420,yT-42,mix(ox-q*420+2,ox+q*420,a),yT-42,'가로',52,t>=23.1?a:0,138);
  setRuler(W('phh'),ox+q*420+34,yT,ox+q*420+34,mix(yT+2,yB,b),'',52,0,0);
  const phh=W('phh'), pt=phh.querySelector('text'), pr=phh.querySelector('rect'); const sb=t>=23.85;
  phh.setAttribute('opacity',sb?1:0); const late2=b>=.6?1:0;
  pt.textContent='세로'; pt.setAttribute('x',770); pt.setAttribute('y',yB+68); pt.setAttribute('font-size',52); pt.setAttribute('opacity',late2);
  pr.setAttribute('x',701); pr.setAttribute('y',yB+14); pr.setAttribute('width',138); pr.setAttribute('height',72); pr.setAttribute('opacity',late2);

  /* 제목과 자막 */
  C.heads.forEach((h,i)=>{ const e=W('h'+i), v=t>=h.from&&t<h.to, k=i===0?1:p(t,h.from,.3); op(e,v?1:0); e.style.transform=`translateY(${mix(26,0,k)}px)`; });
  op($('.note'),t>=26.3&&!cover?1:0);
  caps.forEach((c,i)=>op(W('c'+i),t>=c.from&&t<c.to?1:0));
  op($('#end'),hasContact&&t>=26.45?1:0);
};
const q=new URLSearchParams(location.search);
if(q.has('t')) render(+q.get('t')); else if(q.has('cover')) render(1,true);
else if(!q.has('render')){ const t0=performance.now(); (function loop(){ render(((performance.now()-t0)/1000)%C.duration); requestAnimationFrame(loop); })(); }
})();
