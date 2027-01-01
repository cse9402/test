// 시간(초)을 넣으면 그 순간의 화면을 그립니다. render(t)는 항상 같은 결과를 냅니다.
(() => {
const C = window.CONTENT;
const INK='#1F2933', NAVY='#1D4E89', AMBER='#B45309', GRAY='#5B6770', NIGHT='#14202B', DESK='#AEBAC6', MARK='#D6E4F2';
const $ = s => document.querySelector(s), W = id => document.getElementById(id);
const clamp = (v,a=0,b=1) => Math.min(b,Math.max(a,v));
const out = x => 1-Math.pow(1-clamp(x),3);
const inout = x => { x=clamp(x); return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2; };
const p = (t,a,d,e=out) => e((t-a)/d), mix = (a,b,k) => a+(b-a)*k;
const set = (e,o) => { for (const k in o) e.setAttribute(k,o[k]); };
const show = (e,v) => e.setAttribute('visibility', v?'visible':'hidden');
const R=(x,y,w,h,f,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${x2}/>`;
const T=(id,x,y,fs,txt,x2='')=>`<text id="${id}" x="${x}" y="${y}" font-size="${fs}" ${x2}>${txt}</text>`;
const tick=(id,r,f=NAVY)=>`<g id="${id}"><circle r="${r}" fill="${f}"/><path d="M${-r*.44} ${r*.04} L${-r*.1} ${r*.37} L${r*.46} ${-r*.31}" fill="none" stroke="#fff" stroke-width="${r*.24}" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const L=188, Ys=[800,890,980], FS=56;                // 본문 왼쪽 선, 세 줄의 높이, 글자 크기

$('#world').innerHTML = `
<defs><clipPath id="scr"><rect x="92" y="508" width="896" height="696" rx="10"/></clipPath></defs>
<g id="cam">
  ${R(0,0,1080,1920,'#E9EFF4')}${R(-400,1252,1900,800,DESK)}
  ${R(-60,470,150,24,'#C2CDD8')}
  ${R(470,1200,140,64,'#33414E')}${R(380,1252,320,18,'#33414E','rx="9"')}
  ${R(70,486,940,740,NIGHT,'rx="30"')}
  <g clip-path="url(#scr)">${R(92,508,896,696,'#fff')}${R(92,508,896,84,'#E4EBF1')}
    ${T('bar',L,566,42,'안내문 작성',`font-weight="700" fill="${INK}"`)}
    ${T('ex',855,565,38,'가상 예시',`font-weight="600" fill="${GRAY}" text-anchor="end"`)}
    <g id="doc">
      ${T('title',L,692,62,'민원 서류 안내',`font-weight="800" fill="${INK}" letter-spacing="-1"`)}
      <g id="marks"></g>
      ${[0,1,2].map(i=>`<g id="ln${i}"><rect id="sw${i}" fill="${MARK}" rx="6"/>${T('h'+i,L,Ys[i],FS,C.hard[i],`font-weight="600" fill="${INK}" letter-spacing="-1"`)}${T('e'+i,L,Ys[i],FS,C.easy[i],`font-weight="600" fill="${INK}" letter-spacing="-1"`)}</g>`).join('')}
      <g id="btn">${R(630,1054,225,98,NAVY,'rx="18" id="btnR"')}${T('btnT',742,1121,52,'보내기','font-weight="700" fill="#fff" text-anchor="middle"')}</g>
      <g id="ask">${R(L,1034,667,92,NAVY,'rx="46"')}${T('askT',L+40,1097,50,'','font-weight="600" fill="#fff"')}${T('askN',L+8,1176,36,'개인정보는 입력하지 않습니다.',`font-weight="600" fill="${GRAY}"`)}</g>
      <g id="stamp"><g transform="rotate(-7)"><rect x="-150" y="-58" width="300" height="116" rx="16" fill="#fff" stroke="${NAVY}" stroke-width="8"/><text y="18" text-anchor="middle" font-size="50" font-weight="800" fill="${NAVY}">담당자 확인</text></g></g>
    </g>
    <g id="cmp">
      ${['원문','AI 초안'].map((n,i)=>`<g id="card${i}">${R(L-8,620+i*236,675,206,'#F3F6F9','rx="20"')}${T('cl'+i,L+22,676+i*236,40,n,`font-weight="700" fill="${GRAY}"`)}<rect id="cb${i}" rx="12"/>${T('ct'+i,L+22,774+i*236,76,'',`font-weight="700" fill="${INK}" letter-spacing="-1"`)}<path id="cs${i}" stroke="#fff" stroke-width="9" stroke-linecap="round"/></g>`).join('')}
      <g id="tagBad">${R(L-8,1092,300,80,'#fff',`rx="40" stroke="${AMBER}" stroke-width="6"`)}<text x="${L+142}" y="1147" text-anchor="middle" font-size="42" font-weight="800" fill="${AMBER}">원문과 다름</text></g>
      <g id="tagOk">${R(L-8,1092,340,80,'#fff',`rx="40" stroke="${NAVY}" stroke-width="6"`)}<g transform="translate(${L+38} 1132)">${tick('tk',24)}</g><text x="${L+76}" y="1147" font-size="42" font-weight="800" fill="${NAVY}">담당자 수정</text></g>
    </g>
    <g id="list">${C.checks.map(([a,b],i)=>`<g id="row${i}">${R(L-8,622+i*186,675,166,'#F3F6F9','rx="20"')}<g transform="translate(${L+62} ${705+i*186})"><circle r="38" fill="none" stroke="${NAVY}" stroke-width="7"/>${tick('rk'+i,41)}</g><text x="${L+132}" y="${694+i*186}" font-size="62" font-weight="800" fill="${INK}">${a}</text><text x="${L+132}" y="${752+i*186}" font-size="38" font-weight="600" fill="${GRAY}">${b}</text></g>`).join('')}</g>
    <g id="bars">${[['직접 작성',660],['AI와 함께 작성하고 확인',900]].map(([n,y],i)=>`<text x="${L}" y="${y}" font-size="44" font-weight="700" fill="${INK}">${n}</text>${R(L,y+26,667,112,'none',`rx="14" stroke="${GRAY}" stroke-width="5" stroke-dasharray="20 14" id="slot${i}"`)}${R(L,y+26,10,112,i?NAVY:GRAY,`rx="14" id="br${i}"`)}<text id="bt${i}" x="${L+28}" y="${y+102}" font-size="60" font-weight="800" fill="#fff"></text>`).join('')}</g>
    <g id="cursor"><path d="M0 0 V74 L18 58 L31 88 L46 81 L33 53 L57 52 Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/></g>
  </g>
</g>
<g id="clerk">
  <path d="M-10 1560 V1420 Q0 1322 118 1312 H300 Q404 1322 420 1420 V1560 Z" fill="${NAVY}"/>
  <path d="M378 1368 Q470 1372 560 1318" stroke="${NAVY}" stroke-width="66" fill="none" stroke-linecap="round"/>
  <circle cx="580" cy="1306" r="27" fill="#E3B78F"/><rect x="560" y="1288" width="86" height="40" rx="20" fill="#F7FAFC"/>
  <path d="M150 1316 Q208 1352 268 1316 L258 1282 H160 Z" fill="#fff"/>
  <rect x="180" y="1262" width="58" height="62" fill="#E3B78F"/>
  <circle cx="122" cy="1222" r="17" fill="#E3B78F"/><circle cx="296" cy="1222" r="17" fill="#E3B78F"/>
  <path d="M124 1216 Q124 1126 209 1126 Q294 1126 294 1216 V1244 Q294 1290 250 1294 H168 Q124 1290 124 1244 Z" fill="${NIGHT}"/>
</g>
<g id="mug">${R(892,1262,76,92,'#F7FAFC','rx="10"')}<path d="M966 1284 q34 2 32 26 q-2 24 -34 22" fill="none" stroke="#F7FAFC" stroke-width="12"/></g>`;

$('#heads').innerHTML=C.scenes.map(s=>`<div class="head${s.note?' hasnote':''}" id="H${s.id}" style="${s.size?`font-size:${s.size}px`:''}">${s.no?`<span class="no">${s.no}</span>`:''}<span>${s.head}</span></div>`).join('')+`<div class="note">${C.note}</div>`;
$('#caps').innerHTML=C.caps.map((c,i)=>`<div class="cap" id="c${i}">${c.text}</div>`).join('');
const vis=(el,v)=>{ el.style.visibility=v?'visible':'hidden'; };
const part=(el,str,sub)=>{ const i=str.indexOf(sub), a=el.getStartPositionOfChar(i).x; return [a-el.getAttribute('x'), el.getEndPositionOfChar(i+sub.length-1).x-a]; };
const split=(str,sub,f)=>{ const i=str.indexOf(sub); return `${str.slice(0,i)}<tspan ${i?'dx="12"':''} ${f?`fill="${f}"`:''}>${sub}</tspan><tspan dx="18">${str.slice(i+sub.length)}</tspan>`; };
// 글자 일부를 감싸는 상자
function boxOn(box,el,str,sub,o){ const [a,w]=part(el,str,sub), x=+el.getAttribute('x'), y=+el.getAttribute('y'), f=+el.getAttribute('font-size'); set(box,{x:x+a-f*.1,y:y-f*.9,width:(w+f*.18)*(o.k??1),height:f*1.16,fill:o.fill||'none',stroke:o.stroke||'none','stroke-width':6}); return [x+a,w]; }

window.render = (t, cover=false) => {
  document.body.classList.toggle('cover',cover);
  const S=cover?C.scenes[0]:C.scenes.findLast(s=>t>=s.at-1e-6), id=S.id, l=cover?4:t-S.at;
  /* 카메라: 책상 → 화면 속 안내문 → 책상 */
  const second=C.scenes[1].id; let z=id==='hook'?0:id==='end'?1-p(l,0,.7,inout):1; if(id===second) z=p(l,0,.7,inout);
  const s=mix(1,1.3,z), cy=mix(895,856,z);
  W('cam').setAttribute('transform', cover?'translate(540 1440) scale(1.13) translate(-540 -905)':`translate(540 895) scale(${s}) translate(-540 ${-cy})`);
  const k=cover?'translate(-60 390) scale(1.13)':`translate(0 ${z*420})`; W('clerk').setAttribute('transform',k);
  W('mug').setAttribute('transform',`translate(0 ${z*420})`); show(W('mug'),!cover);

  const docOn=['hook','hard','draft','end'].includes(id);
  show(W('doc'),docOn); W('cmp').style.display=id==='check'?'':'none'; W('list').style.display=id==='list'?'':'none'; W('bars').style.display=id.startsWith('time')?'':'none';
  W('bar').textContent={check:'원문 대조',list:'보내기 전 확인',time1:'걸린 시간',time2:'걸린 시간'}[id]||'안내문 작성';
  W('ex').textContent=id.startsWith('time')?'실측 중간값':'가상 예시';

  /* 본문: 어려운 말 → 쉬운 말 */
  const M=W('marks'); M.innerHTML='';
  for(let i=0;i<3;i++){
    const h=W('h'+i), e=W('e'+i), sw=W('sw'+i); let easy=id==='hook'||id==='end', w=0, x=L;
    if(id==='draft'){ const a=2.3+i*1.2, full=Math.max(h.getComputedTextLength(),e.getComputedTextLength())+24; const inn=p(l,a,.35,inout), off=p(l,a+.35,.35,inout); easy=l>=a+.35; w=full*(inn-off); x=L-12+full*off; }
    e.textContent = i===1&&id==='end'?C.fixed:C.easy[i];
    show(h,docOn&&!easy); show(e,docOn&&easy); set(sw,{x,y:Ys[i]-FS*.92,width:Math.max(0,w),height:FS*1.2}); show(sw,docOn&&w>1);
  }
  if(id==='hard') [[0,'구비서류',1.1],[0,'미비',1.7],[1,'보완',2.3]].forEach(([i,sub,a])=>{   // 어려운 말 밑줄
    if(l<a||!C.hard[i].includes(sub)) return; const [o,w]=part(W('h'+i),C.hard[i],sub);
    M.innerHTML+=R(L+o,Ys[i]+13,w*p(l,a,.35,inout),9,AMBER,'rx="4"'); });
  const end=id==='end';
  show(W('btn'),id==='hook'||end); show(W('ask'),id==='draft');
  const sent=end&&l>=2.9; W('btnT').textContent=sent?'보냄':'보내기';
  const press=end?1-.06*(p(l,2.5,.15)-p(l,2.7,.2)):1; W('btn').setAttribute('transform',`translate(742 1103) scale(${press}) translate(-742 -1103)`);
  W('btnR').setAttribute('fill',sent?INK:NAVY);
  const n=Math.floor(clamp((l-.5)/1.2)*C.prompt.length+1e-6); W('askT').textContent=id==='draft'?C.prompt.slice(0,n)+(l>.35&&l<1.9?'|':''):'';
  const st=p(l,.9,.25); show(W('stamp'),end&&l>=.9); W('stamp').setAttribute('transform',`translate(690 905) scale(${mix(1.35,1,st)})`);
  /* 화살표: 누르기 직전에 멈춤 */
  const cu=id==='hook'?p(l,1,.8,inout):end?p(l,1.9,.55,inout):0; show(W('cursor'),id==='hook'||end&&l>=1.6);
  W('cursor').setAttribute('transform',`translate(${mix(560,818,cu)} ${mix(990,1098,cu)})`);

  /* 원문 대조 */
  if(id==='check'){
    const fix=l>=6.3, A=C.hard[1].split('까지')[0]+'까지', B=fix?C.fixed:C.easy[1];
    const a=p(l,.1,.35), b=p(l,.9,.35);
    W('card0').setAttribute('transform',`translate(0 ${mix(30,0,a)})`); W('card1').setAttribute('transform',`translate(0 ${mix(30,0,b)})`); show(W('card0'),l>=.1); 
    W('card1').style.display=l>=.9?'':'none';
    const dA=A.replace(/^\d+\. /,'').replace('까지',''), dB=B.replace('까지',''), hi=l>=2.55;
    W('ct0').innerHTML=split(A,dA); W('ct1').innerHTML=split(B,dB,hi&&'#fff');
    boxOn(W('cb0'),W('ct0'),A,dA,{stroke:NAVY,k:p(l,2.1,.35,inout)}); show(W('cb0'),l>=2.1);
    const [bx,bw]=boxOn(W('cb1'),W('ct1'),B,dB,{fill:fix?NAVY:AMBER,k:1}); show(W('cb1'),hi);
    const sk=p(l,5.7,.35,inout); show(W('cs1'),l>=5.7&&!fix); W('cs1').setAttribute('d',`M${bx} ${984} H${bx+bw*sk}`);
    W('tagBad').style.display=l>=2.95&&!fix?'':'none'; W('tagOk').style.display=l>=6.7?'':'none';
  }
  if(id==='list') C.checks.forEach((_,i)=>{ const a=.2+i*1.2,k=p(l,a,.35); W('row'+i).style.display=l>=a?'':'none'; W('row'+i).setAttribute('transform',`translate(0 ${mix(30,0,k)})`); const c=p(l,a+.45,.25); W('rk'+i).style.display=l>=a+.45?'':'none'; W('rk'+i).setAttribute('transform',`scale(${mix(.6,1,c)})`); });
  if(id.startsWith('time')){ const {before:b,after:a}=C.minutes, mx=Math.max(a,b), two=id==='time2';
    const g=two?1:p(l,.7,.8,inout), g2=p(l,.8,.8,inout), w0=667*b/mx*g, w1=667*mix(1,a/mx,g2);
    W('br0').setAttribute('width',Math.max(1,w0)); W('bt0').textContent=g>.25?Math.round(b*g)+'분':'';
    W('br1').setAttribute('width',two?w1:0); const small=w1<190;
    const shown=two&&l>=1.6; set(W('bt1'),{x:!two?L+28:small?L+w1+20:L+28,fill:!two||small?INK:'#fff'}); W('bt1').textContent=!two?'?':shown?a+'분':''; }

  /* 제목과 자막 */
  C.scenes.forEach((s,i)=>{ const e=W('H'+s.id), k=i?p(l,0,.3):1; vis(e,s===S&&!cover); e.style.transform=s===S?`translateY(${mix(26,0,k)}px)`:''; });
  vis($('.note'),!!S.note&&!cover);
  C.caps.forEach((c,i)=>vis(W('c'+i),!cover&&t>=c.from&&t<c.to));
};
const q=new URLSearchParams(location.search);
if(q.has('t')) render(+q.get('t')); else if(q.has('cover')) render(0,true);
else if(!q.has('render')) document.fonts.load('800 100px Pretendard').then(()=>{ const t0=performance.now(); (function loop(){ render(((performance.now()-t0)/1000)%C.duration); requestAnimationFrame(loop); })(); });
})();
