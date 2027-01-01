// 그림 도구와 캐릭터(까마귀·다람쥐·고슴도치), 소품. 모두 코드로 직접 그린 오리지널 디자인.
const W=1080,H=1920,TAU=Math.PI*2;
let g;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,seg=(t,a,b)=>clamp((t-a)/(b-a));
const eo=t=>1-Math.pow(1-t,3),eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,sm=t=>t*t*(3-2*t);
const back=t=>1+2.70158*Math.pow(t-1,3)+1.70158*Math.pow(t-1,2);
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const wob=(t,s=0)=>Math.sin(t*1.7+s)*.6+Math.sin(t*2.9+s*2.3)*.4;
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(lerp(v,B[i],t)).toString(16).padStart(2,'0')).join('')};
const ell=(x,y,rx,ry=rx,r=0)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,TAU);return p};
const rr=(x,y,w,h,r)=>{const p=new Path2D();p.roundRect(x,y,w,h,r);return p};
function smooth(pts,closed=true){const p=new Path2D(),n=pts.length,q=i=>closed?pts[(i+n)%n]:pts[clamp(i,0,n-1)];p.moveTo(...pts[0]);
  for(let i=0;i<(closed?n:n-1);i++){const a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);p.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,c[0],c[1])}
  if(closed)p.closePath();return p}
const poly=pts=>{const p=new Path2D();pts.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));p.closePath();return p};
function paint(p,c,o={}){g.fillStyle=c;g.fill(p);if(o.flat)return;const w=o.w||22;g.save();g.clip(p);g.lineJoin='round';
  g.translate(-w*.35,-w*.45);g.strokeStyle=o.lo||'rgba(25,8,45,.24)';g.lineWidth=w;g.stroke(p);
  g.translate(w*.62,w*.8);g.strokeStyle=o.hi||'rgba(255,238,200,.17)';g.lineWidth=w*.55;g.stroke(p);g.restore()}
let line=(p,c,w,a=1)=>{g.save();g.globalAlpha*=a;g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke(p);g.restore()};
const at=(x,y,s,f,r=0,sy=s)=>{g.save();g.translate(x,y);g.rotate(r);g.scale(s,Math.abs(sy));f();g.restore()};
const cam=(z,cx=540,cy=960,r=0)=>{g.translate(W/2,H/2);g.scale(z,z);g.rotate(r);g.translate(-cx,-cy)};
let grad=(y0,y1,...c)=>{const q=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));return q};
let glow=(x,y,r,c,a=1)=>{g.save();g.globalAlpha*=a;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c.length>7?c:c+'00');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r);g.restore()};
let shade=(c,a,mode='multiply')=>{g.save();g.globalCompositeOperation=mode;g.globalAlpha=a;g.fillStyle=c;g.fillRect(-2000,-2000,6000,6000);g.restore()};
let ground=(x,y,rx,a=.28)=>{g.save();g.globalAlpha*=a;g.fillStyle='#160a26';g.beginPath();g.ellipse(x,y,rx,rx*.17,0,0,TAU);g.fill();g.restore()};
const cache={};
function layer(key,w,h,f){if(!cache[key]){const c=document.createElement('canvas');c.width=w;c.height=h;const o=g;g=c.getContext('2d');f();g=o;cache[key]=c}return cache[key]}

function eye(x,y,r,o={}){const{look=[0,0],lid=0,low=0,pup=.5,skin='#333',tilt=0,white='#fffaf0',iris=null}=o;const p=ell(x,y,r,r*1.06);
  if(lid>=.97){g.save();g.strokeStyle=o.line||'#20122b';g.lineWidth=r*.2;g.lineCap='round';g.beginPath();g.arc(x,y-r*.1,r*.75,.15*Math.PI,.85*Math.PI);g.stroke();g.restore();return}
  g.save();g.fillStyle=white;g.fill(p);g.clip(p);const px=x+look[0]*r*.5,py=y+look[1]*r*.5;
  if(iris){g.fillStyle=iris;g.beginPath();g.arc(px,py,r*pup*1.5,0,TAU);g.fill()}
  g.fillStyle='#1c1024';g.beginPath();g.arc(px,py,r*pup,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-r*pup*.35,py-r*pup*.4,r*pup*.34,0,TAU);g.fill();
  if(lid>0){g.translate(x,y);g.rotate(tilt);g.fillStyle=skin;g.fillRect(-r*2,-r*3.1,r*4,r*(2+2.1*lid));g.strokeStyle='rgba(15,5,25,.5)';g.lineWidth=r*.14;g.beginPath();g.moveTo(-r*2,-r*1.1+r*2.1*lid);g.lineTo(r*2,-r*1.1+r*2.1*lid);g.stroke()}
  if(low>0){g.fillStyle=skin;g.fillRect(-9999,0,1,1)}
  g.restore()}

/* 도토리 */
const ACORN=[['#d99a45','#7d4a2c'],['#c9823a','#6b3b2b'],['#e0aa58','#8a5533'],['#b8702f','#5d3226']];
function acornRaw(v=0){const[a,b]=ACORN[v%4];paint(smooth([[-34,-14],[-37,18],[-22,50],[0,68],[22,50],[37,18],[34,-14]]),a,{w:16});
  g.fillStyle='rgba(255,245,210,.5)';g.beginPath();g.ellipse(-16,16,5,17,.15,0,TAU);g.fill();
  const c=smooth([[-44,-8],[-38,-34],[0,-50],[38,-34],[44,-8],[22,0],[0,3],[-22,0]]);paint(c,b,{w:13});g.save();g.clip(c);g.strokeStyle='rgba(255,220,170,.2)';g.lineWidth=3;
  for(let i=-5;i<6;i++){g.beginPath();g.moveTo(i*15-30,-60);g.lineTo(i*15+30,10);g.moveTo(i*15+30,-60);g.lineTo(i*15-30,10);g.stroke()}g.restore();
  line(smooth([[0,-46],[3,-58],[10,-68]],false),b,9)}
function acorn(x,y,s=1,r=0,v=0){const c=layer('ac'+(v%4),240,320,()=>{g.scale(2,2);g.translate(60,84);acornRaw(v)});g.save();g.translate(x,y);g.rotate(r);g.scale(s*.5,s*.5);g.drawImage(c,-120,-168);g.restore()}
/* 열쇠: 위쪽 고리가 원점 */
function key(x,y,s,r=0){at(x,y,s,()=>{const c='#e9b53c',k={w:10,lo:'rgba(110,50,0,.45)',hi:'rgba(255,255,220,.6)'};const p=new Path2D();p.arc(0,34,34,0,TAU);p.arc(0,34,17,0,TAU,true);
  paint(rr(-8,62,16,118,5),c,k);paint(rr(4,128,34,15,3),c,k);paint(rr(4,156,42,17,3),c,k);paint(rr(-14,62,28,13,5),c,k);paint(p,c,k)},r)}

/* 까마귀 (오른쪽을 봄, 발이 원점, 키 약 600) */
function feather(L,w,c){paint(smooth([[0,-w*.35],[L*.45,-w*.62],[L*.86,-w*.38],[L,0],[L*.86,w*.34],[L*.4,w*.5],[0,w*.35]]),c,{w:13});line(smooth([[L*.1,0],[L*.85,0]],false),'#0d0b1e',3,.35)}
function wing(x,y,a,fan,L,far,flap=0){const n=6;for(let k=0;k<n;k++){const i=far?k:n-1-k,u=i/(n-1);at(x,y,1,()=>feather(L*lerp(1,.62,Math.abs(u-.35)*1.4),L*.25,far?mix('#1b1a38','#26244a',u):mix('#292852','#3c3a72',u)),a+(u-.5)*fan+flap*(u+.3))}}
function crow(o={}){const{x=540,y=1200,s=1,flip=1,rot=0,t=0,open=0,look=[.4,0],lid=.34,near=[1.98,.3],far=null,scarf=true,hasKey=true,swing=0,headR=0,legs=true,sweat=0,hx=0,hy=0,brow=.16,ruffle=0}=o;
 at(x,y,s*flip,()=>{const B='#23224a';const br=Math.sin(t*2.2)*4;
  if(legs)for(const q of[-34,46]){line(smooth([[q,-80],[q+6,-34],[q,-6]],false),'#c98a4a',13);for(const a of[-34,4,40])line(smooth([[q,-6],[q+a,4]],false),'#c98a4a',11)}
  for(const[a,L]of[[2.5,250],[2.66,275],[2.84,240]])at(-70,-150,1,()=>feather(L,62,'#1a1936'),a+wob(t,2)*.02);
  if(far)wing(70,-335,far[0],far[1],far[2]||330,true,wob(t,4)*.04);
  const body=smooth([[-120,-120],[-142,-250],[-112,-370],[-40,-440],[60,-450],[132,-400],[158,-300],[140,-180],[80,-88],[-10,-62],[-82,-74]].map(([a,b])=>[a,b+br*(b<-200?1:0)]));paint(body,B,{w:34,lo:'rgba(5,3,20,.5)',hi:'rgba(140,130,230,.2)'});
  for(let i=0;i<9;i++){const px=30+((i*47)%110)-20,py=-290+Math.floor(i/3)*62;line(smooth([[px-16,py-8],[px,py+10],[px+16,py-8]],false),'#6f6bb8',5,.4)}
  // 머리
  at(48+hx,-470+br+hy,1,()=>{
   for(const[a,L]of[[3.75,120],[4.02,138],[4.32,116]])at(-30,-50,1,()=>feather(L*(1+ruffle),44,'#2a2955'),a+wob(t*1.3,a)*.03);
   const op=open*.42;
   at(78,26,.82,()=>paint(smooth([[-30,-14],[40,-12],[104,2],[118,16],[84,34],[10,42],[-34,30]]),'#565068',{w:14}),op);
   if(open>.06){g.fillStyle='#7c1f35';g.beginPath();g.moveTo(66,10);g.lineTo(152,18);g.lineTo(146,30+op*78);g.lineTo(72,40+op*34);g.fill()}
   paint(smooth([[0,-112],[66,-96],[108,-36],[104,38],[56,92],[-20,104],[-88,70],[-112,0],[-88,-70],[-44,-102]]),B,{w:30,lo:'rgba(5,3,20,.45)',hi:'rgba(150,140,240,.24)'});
   at(74,6,1,()=>{paint(smooth([[-6,-56],[48,-54],[100,-28],[130,10],[136,40],[116,28],[78,18],[34,18],[-6,26],[-22,-14]]),'#7d7692',{w:18,lo:'rgba(25,10,50,.4)',hi:'rgba(245,240,255,.42)'});line(smooth([[30,-28],[50,-24]],false),'#3a3350',7)},-op*.3);
   eye(34,-28,43,{look,lid,skin:'#3a3874',tilt:brow,pup:.36,white:'#ffe9a3',iris:'#f0a32c'});
   if(sweat)at(-36,-70+sweat*70,1,()=>paint(smooth([[0,-26],[16,6],[0,20],[-16,6]]),'#9fdcf5',{w:8}))
  },headR);
  if(scarf){const f=wob(t*1.6,1)*12;paint(smooth([[-104,-352],[-170,-330+f],[-236,-286+f*1.6],[-226,-236+f*1.6],[-160,-270+f],[-92,-300]]),'#8d2340',{w:16});
   paint(smooth([[-112,-388],[-30,-366],[60,-366],[140,-394],[162,-346],[120,-312],[30,-296],[-60,-304],[-122,-338]].map(([a,b])=>[a,b+br])),'#b5304f',{w:20})}
  if(hasKey)at(62,-312+br,1,()=>key(0,0,.86),swing);
  if(near)wing(-64,-318+br,near[0],near[1],near[2]||310,false,wob(t,0)*.03)
 },rot,s)}

/* 다람쥐 (발이 원점, 키 약 400) */
const FUR=[['#c8612f','#f6dfc0','#8f3d22'],['#a9683f','#f3e0c6','#74432a'],['#8a7f8f','#ece4ea','#5d5467'],['#dc8540','#fdeaca','#a5552a']];
function squirrel(o={}){const{x=540,y=1200,s=1,flip=1,t=0,v=0,look=[0,0],mood='calm',arm='down',shiver=0,lid=0,hold=false,step=0,sd=v,rot=0}=o;const[C,L,D]=FUR[v%4];
 const j=shiver*Math.sin(t*46+sd*3)*5,bl=(t*.9+sd*1.37)%3.4<.11?1:lid;
 at(x+j*s,y-Math.abs(Math.sin(step))*16*s,s*flip,()=>{const sw=wob(t,sd)*9;
  paint(smooth([[-34,-52],[-128,-30],[-214,-92],[-240+sw,-210],[-214+sw*1.5,-326],[-146+sw*2,-384],[-76+sw*2,-356],[-66+sw*1.7,-300],[-112+sw,-262],[-122,-184],[-84,-112]]),C,{w:34});
  line(smooth([[-120,-70],[-176,-150],[-180+sw,-250],[-136+sw*1.6,-326]],false),L,26,.45);
  paint(ell(-44,-10+Math.sin(step)*10,42,19),D,{w:9});paint(ell(44,-10-Math.sin(step)*10,42,19),D,{w:9});
  paint(smooth([[0,-208],[62,-180],[84,-100],[62,-28],[0,-10],[-62,-28],[-84,-100],[-62,-180]]),C,{w:24});paint(ell(0,-90,50,68),L,{w:12});
  const hands={down:[[-64,-84],[64,-84]],up:[[-112,-312],[112,-312]],cheek:[[-74,-214],[74,-214]],hold:[[-36,-92],[36,-92]],over:[[-52,-388],[52,-388]],point:[[-64,-84],[138,-244]],dig:[[20,-60],[66,-52]]}[arm];
  const arms=()=>hands.forEach(([hx,hy],i)=>{const q=i?1:-1,b=arm=='down'||arm=='hold'?q*92:q*104;line(smooth([[q*58,-166],[b,(hy-166)/2-14],[hx,hy]],false),D,33);line(smooth([[q*58,-166],[b,(hy-166)/2-14],[hx,hy]],false),C,25);paint(ell(hx,hy,17),D,{w:7})});
  if(arm=='over'){acorn(0,-430,1.7,.08,sd)}
  if(arm!='cheek'&&arm!='hold')arms();
  at(0,-208,1,()=>{
   for(const q of[-1,1]){paint(smooth([[q*38,-82],[q*58,-148],[q*92,-186],[q*100,-120],[q*94,-58]]),C,{w:16});paint(smooth([[q*56,-84],[q*68,-130],[q*84,-150],[q*86,-104],[q*80,-70]]),'#e9a48e',{w:8});line(smooth([[q*90,-180],[q*98,-204]],false),D,11)}
   paint(smooth([[0,-118],[70,-102],[114,-52],[110,8],[62,42],[0,50],[-62,42],[-110,8],[-114,-52],[-70,-102]]),C,{w:30});
   paint(smooth([[0,-20],[42,-32],[88,-12],[84,20],[44,38],[0,42],[-44,38],[-84,20],[-88,-12],[-42,-32]]),L,{w:14});
   line(smooth([[0,-112],[0,-78]],false),D,15,.55);
   const big=mood=='scare';for(const q of[-1,1]){if(mood=='happy'){line(smooth([[q*48-20,-32],[q*48,-52],[q*48+20,-32]],false),'#20122b',9)}
     else eye(q*48,-42,big?35:28,{look,lid:mood=='sad'?Math.max(.3,bl):bl,pup:big?.32:.6,skin:C,tilt:mood=='sad'?q*.3:0});
     if(big||mood=='sad')line(smooth([[q*70,-82],[q*34,-98]],false),D,9);g.fillStyle='rgba(235,110,90,.32)';g.beginPath();g.ellipse(q*78,2,19,13,0,0,TAU);g.fill()}
   paint(ell(0,-12,13,9),'#4a2024',{w:5});
   if(big){paint(ell(0,20,15,19+Math.sin(t*30+sd)*2),'#6c1c30',{w:6})}
   else if(mood=='happy'){const m=smooth([[-26,2],[0,8],[26,2],[16,28],[0,35],[-16,28]]);paint(m,'#7c2136',{w:6});paint(rr(-9,4,18,12,3),'#fffdf4',{flat:1})}
   else if(mood=='sad')line(smooth([[-17,20],[0,12],[17,20]],false),'#4a2024',6);
   else line(smooth([[-18,8],[-8,16],[0,8],[8,16],[18,8]],false),'#4a2024',6);
  },rot+wob(t,sd)*.025);
  if(arm=='hold'){if(!o.noAc)acorn(0,-98,1.05,0,sd);arms()}if(arm=='cheek')arms();
 },0,s)}

/* 고슴도치 (발이 원점, 키 약 320) */
function hedgehog(o={}){const{x=540,y=1200,s=1,flip=1,t=0,open=0,look=[0,0],mood='calm',arm='down',step=0,lid=0,prop=null}=o;const bl=(t*.8+1.1)%3.1<.11?1:lid;
 at(x,y-Math.abs(Math.sin(step))*12*s,s*flip,()=>{
  const spikes=(R,r,n,c,off)=>{const q=[];for(let i=0;i<=n*2;i++){const a=Math.PI*.86+(Math.PI*1.28)*(i/(n*2)),k=(i%2?R:r)*(1+.03*Math.sin(t*2+i));q.push([Math.cos(a+(i%2?off:0))*k,-150+Math.sin(a+(i%2?off:0))*k])}q.push([90,-20],[-90,-20]);paint(poly(q),c,{w:16})};
  spikes(206,158,12,'#4d3340',.03);spikes(178,138,11,'#6d4a4d',-.02);spikes(146,118,10,'#8d6459',.03);
  paint(ell(-42,-8+Math.sin(step)*8,36,17),'#b77f63',{w:8});paint(ell(42,-8-Math.sin(step)*8,36,17),'#b77f63',{w:8});
  paint(smooth([[0,-170],[78,-140],[92,-70],[62,-18],[0,-8],[-62,-18],[-92,-70],[-78,-140]]),'#eccda6',{w:20});
  for(const q of[-1,1])paint(ell(q*88,-236,26,28),'#a97361',{w:9});
  paint(smooth([[0,-226],[44,-262],[98,-236],[112,-176],[84,-122],[0,-100],[-84,-122],[-112,-176],[-98,-236],[-44,-262]]),'#f7e0bd',{w:20});
  for(const q of[-1,1]){if(mood=='happy')line(smooth([[q*48-20,-180],[q*48,-202],[q*48+20,-180]],false),'#20122b',9);else if(bl>=.97)line(smooth([[q*48-20,-188],[q*48,-178],[q*48+20,-188]],false),'#20122b',8);
   else{const px=q*48+look[0]*9,py=-188+look[1]*9;g.fillStyle='#21131f';g.beginPath();g.ellipse(px,py,25,29,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(px-8+look[0]*5,py-11,9,0,TAU);g.arc(px+9,py+10,4.5,0,TAU);g.fill()}
   g.fillStyle='rgba(240,120,110,.38)';g.beginPath();g.ellipse(q*80,-150,20,13,0,0,TAU);g.fill();line(smooth([[q*32,-236-(mood=='calm'?0:10)],[q*60,-236+(mood=='calm'?0:4)]],false),'#8d6459',7)}
  paint(ell(0,-164,21,16),'#3a2029',{w:8});g.fillStyle='rgba(255,255,255,.7)';g.beginPath();g.ellipse(-6,-169,6,4,0,0,TAU);g.fill();
  if(open>.08)paint(ell(0,-130,16,5+open*15),'#7c2136',{w:5});else line(smooth(mood=='sad'?[[-15,-124],[0,-133],[15,-124]]:[[-16,-134],[0,-126],[16,-134]],false),'#5a2a2c',6);
  paint(smooth([[-88,-112],[0,-92],[88,-112],[92,-80],[0,-56],[-92,-80]]),'#3fa08b',{w:13});paint(smooth([[44,-82],[74,-84],[84,-22],[52,-18]]),'#348674',{w:10});
  const H={down:[[-72,-46],[72,-46]],up:[[-122,-190],[122,-190]],point:[[-72,-46],[146,-176]],hold:[[-30,-64],[30,-64]]}[arm];
  const A=()=>H.forEach(([a,b],i)=>{const q=i?1:-1;line(smooth([[q*70,-98],[(q*84+a)/2+q*8,(b-98)/2],[a,b]],false),'#d9b38b',25);paint(ell(a,b,15),'#b77f63',{w:6})});
  if(prop)prop();A();
 },0,s)}

/* 잎·눈·나무·숲 */
function leafDab(x,y,r,a,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,r*.55,a,0,TAU);g.fill()}
const PAL={fall:{sky:['#f7b267','#f79d65','#f4845f','#7b2d4b'],hill:['#c96b5b','#9e4a4f','#6e3144','#4c2238'],leaf:[['#f2a03d','#e2711d','#c44536','#f6c453'],['#d9643a','#a8323e','#ec9a3c','#7e2440']],trunk:'#4a2738',ground:'#5b2b3a',sun:'#fff0b8'},
 night:{sky:['#0e1440','#1d2460','#3d3a80','#6a4a86'],hill:['#35356f','#282858','#1c1c44','#131433'],leaf:[['#4b4a8d','#3a3873','#5c549a','#2e2d61'],['#33326b','#252450','#443f80','#1d1d45']],trunk:'#15142f',ground:'#1a1a3d',sun:'#fdf3cf'},
 winter:{sky:['#6e86b8','#9fb4d6','#c9d6ea','#eef3fa'],hill:['#b9c9e2','#d3deef','#e6edf8','#f6f9fd'],leaf:[['#e9f0fa','#cfdcee','#f8fbff','#b4c5df'],['#dce6f4','#bfcfe6','#ffffff','#a5b8d6']],trunk:'#56608a',ground:'#eef3fb',sun:'#ffffff'},
 spring:{sky:['#6fc7e8','#a5e0ec','#d9f3e4','#fdf3cf'],hill:['#9fd59a','#74bf7f','#4fa66c','#3b8d5d'],leaf:[['#8fd16f','#5fb35a','#c3e682','#fbc4d4'],['#4fa35a','#78c267','#f7a8c4','#3a8a50']],trunk:'#6d4a3d',ground:'#4fa66c',sun:'#fffbe0'}};
function tree(x,y,s,pal,tone,seed,bare=false){const T=mix(pal.trunk,pal.hill[tone?2:0],tone?0:.35);paint(smooth([[x-26*s,y],[x-15*s,y-170*s],[x-18*s,y-330*s],[x+14*s,y-330*s],[x+15*s,y-160*s],[x+30*s,y]]),T,{w:10*s});
  for(const[a,b]of[[-110,-430],[95,-450],[-50,-500]])line(smooth([[x,y-250*s],[x+a*.5*s,y-340*s],[x+a*s,y+b*s]],false),T,15*s);
  const C=pal.leaf[tone?1:0],n=bare?70:330;for(let i=0;i<n;i++){const a=rnd(seed*31+i)*TAU,q=Math.sqrt(rnd(seed*17+i*3)),dx=Math.cos(a)*q*180*s,dy=Math.sin(a)*q*150*s-430*s,k=clamp((dx+dy+430*s)/(260*s)*.5+.5);
   const c=C[Math.floor((k*.6+rnd(i+seed)*.4)*3.99)];leafDab(x+dx,y+dy,(15+rnd(i*7+seed)*19)*s,rnd(i*5)*3,c)}}
function hill(y,amp,seed,c,w=1500){const q=[[-200,2600]];for(let i=0;i<=10;i++)q.push([-200+i*w/10,y+Math.sin(i*1.1+seed)*amp+Math.sin(i*2.3+seed*2)*amp*.4]);q.push([w,2600]);paint(smooth(q),c,{w:30})}
const CW=1400,CH=2100; // 배경 캔버스: 여백 포함
function forestBack(name,seed=1,horizon=1060){const P=PAL[name];return layer('fb'+name+seed,CW,CH,()=>{g.fillStyle=grad(0,horizon+200,...P.sky);g.fillRect(0,0,CW,CH);
  if(name=='night'){for(let i=0;i<130;i++){g.globalAlpha=.3+rnd(i)*.7;g.fillStyle='#fff8dc';g.beginPath();g.arc(rnd(i*3)*CW,rnd(i*7)*900,1+rnd(i*9)*3,0,TAU);g.fill()}g.globalAlpha=1;glow(330,360,380,'#cfc8ff',.45);paint(ell(330,360,98),P.sun,{w:24,lo:'rgba(190,160,120,.4)'})}
  else glow(1000,430,620,P.sun,.85);
  for(let i=0;i<5;i++){g.globalAlpha=name=='night'?.10:.3;g.fillStyle='#fff';for(let k=0;k<7;k++){g.beginPath();g.ellipse(120+i*300+k*34+rnd(i)*80,230+rnd(i*4)*420+Math.sin(k*1.4)*14,70,26,0,0,TAU);g.fill()}}g.globalAlpha=1;
  hill(horizon-90,60,seed,P.hill[0]);for(let i=0;i<9;i++)tree(-20+i*180+rnd(i+seed)*60,horizon-20+rnd(i*3)*40,.62+rnd(i)*.2,P,0,i+seed*10,name=='winter');hill(horizon+50,45,seed+2,P.hill[1])})}
function forestMid(name,seed=1,horizon=1060,skip=[9,9]){const P=PAL[name];return layer('fm'+name+seed+skip,CW,CH,()=>{const xs=[20,250,CW-260,CW-20];xs.forEach((x,i)=>{if(i!=skip[0]&&i!=skip[1])tree(x,horizon+190+rnd(i+seed)*70,1.25+rnd(i+seed)*.3,P,1,i+40+seed*9,name=='winter')});
  hill(horizon+190,40,seed+4,P.hill[2]);const gs=name=='spring'?['#6cc06e','#9ddb78','#f9d65c','#f7a8c4']:P.leaf[name=='fall'?0:1];for(let i=0;i<420;i++){const y=horizon+230+rnd(i*13+seed)*900;leafDab(rnd(i*3+seed)*CW,y,7+rnd(i)*9*(1+(y-horizon)/900),rnd(i*9)*3,gs[i%4])}})}
function forest(name,o={}){const{seed=1,h=1060,px=0,py=0,skip}=o;g.drawImage(forestBack(name,seed,h),-160+px*.35,-90+py*.35);g.drawImage(forestMid(name,seed,h,skip),-160+px,-90+py)}
function leaves(t,n=26,pal=PAL.fall.leaf[0],wind=130,o={}){for(let i=0;i<n;i++){const sp=150+rnd(i)*170,y=(rnd(i*3)*2100+t*sp)%2100-90,x=((rnd(i*7)*1400+t*wind*(.6+rnd(i*5))+Math.sin(t*2+i)*50)%1400+1400)%1400-160,r=10+rnd(i*11)*15;g.save();g.translate(x,y);g.rotate(t*(1+rnd(i)*2)+i);g.scale(1,Math.cos(t*3+i)*.7+.3||.1);leafDab(0,0,r,0,pal[i%4]);g.restore()}}
function snow(t,n=130,wind=70,a=.95){g.fillStyle='#fff';for(let i=0;i<n;i++){const d=.35+rnd(i)*.9,y=(rnd(i*3)*2050+t*210*d)%2050-60,x=((rnd(i*7)*1300+t*wind*d+Math.sin(t*1.3+i)*36)%1300+1300)%1300-110;g.globalAlpha=a*(.5+.5*rnd(i*5));g.beginPath();g.arc(x,y,3+d*7,0,TAU);g.fill()}g.globalAlpha=1}

/* 나무 창고 바깥 (바닥 중앙이 원점, 높이 약 1050) */
function bark(w,h,seed,c){for(let i=0;i<22;i++){const x=-w/2+rnd(i+seed)*w,y=-rnd(i*3+seed)*h;line(smooth([[x,y],[x+rnd(i)*16-8,y-60],[x+rnd(i*2)*14-7,y-130-rnd(i)*90]],false),c,5+rnd(i)*5,.35)}}
const TR=[[-350,24],[-262,-50],[-216,-240],[-206,-520],[-226,-800],[-180,-880],[180,-880],[226,-800],[206,-520],[216,-240],[262,-50],[350,24],[150,2],[0,16],[-150,2]];
function store(o={}){const{x=540,y=1300,s=1,t=0,door=0,lit=1,snowy=false,night=false,sign=true,shake=0,crack=0,rot=0,win=true}=o;
 at(x+shake*Math.sin(t*61)*9,y,s,()=>{const C=night?'#4a2f4f':'#8a5440',D=night?'#2b1b38':'#56303a';
  const tr=smooth(TR);paint(tr,C,{w:58});g.save();g.clip(tr);bark(430,860,3,D);g.restore();
  const roof=smooth([[-330,-790],[-250,-880],[-110,-1010],[0,-1120],[110,-1010],[250,-880],[330,-790],[170,-770],[0,-760],[-170,-770]]);paint(rr(118,-1120,62,170,8),night?'#3b2b4a':'#7c5a62',{w:16});paint(roof,night?'#63305a':'#b34a3f',{w:34});
  g.save();g.clip(roof);for(let r=0;r<6;r++)for(let i=-7;i<8;i++)line((()=>{const p=new Path2D();p.arc(i*58+(r%2)*29,-1060+r*56,32,0,Math.PI);return p})(),'#2b0f26',5,.3);g.restore();
  if(snowy){paint(smooth([[-344,-800],[-250,-900],[-110,-1034],[0,-1146],[110,-1034],[250,-900],[344,-800],[270,-812],[200,-850],[130,-838],[40,-880],[-50,-846],[-140,-864],[-230,-818]]),'#f6faff',{w:22,lo:'rgba(90,120,180,.28)'});paint(rr(110,-1140,78,34,16),'#fff',{w:10})}
  if(win){paint(ell(0,-640,98),D,{w:14});g.fillStyle=lit?'#ffcf6b':'#3a2a46';g.fill(ell(0,-640,76));if(lit){glow(0,-640,70,'#fff6c9',.9)}line(smooth([[0,-714],[0,-566]],false),D,12);line(smooth([[-74,-640],[74,-640]],false),D,12)}
  // 문
  paint(ell(0,-196,172),D,{w:18});g.save();g.clip(ell(0,-196,150));g.fillStyle=lit?grad(-340,-50,'#ffdf8a','#e88f3c'):'#1d1230';g.fillRect(-160,-360,320,320);
  if(lit)for(let i=0;i<30;i++)acorn(-130+rnd(i)*260,-60-rnd(i*3)*80,.62,rnd(i)*6,i);g.restore();
  const w=Math.cos(door*1.95),dx=-150;g.save();g.translate(dx,0);g.scale(w,1);g.translate(-dx,0);if(w<0)g.globalAlpha=1;const dr=ell(0,-196,150);paint(dr,night?'#7d4a45':'#a8673c',{w:22});g.save();g.clip(dr);for(let i=-2;i<3;i++)line(smooth([[i*58+29,-360],[i*58+29,-30]],false),'#3b1a1c',6,.55);g.restore();
  paint(rr(-142,-268,284,26,8),'#4a4358',{w:9});paint(rr(-142,-150,284,26,8),'#4a4358',{w:9});
  if(w>.2){paint(rr(66,-226,62,70,12),'#e9b53c',{w:12,lo:'rgba(110,50,0,.45)'});g.fillStyle='#3b1a1c';g.beginPath();g.arc(97,-200,10,0,TAU);g.fill();g.fillRect(92,-200,10,26)}g.restore();
  if(sign)at(0,-430,1,()=>{paint(rr(-212,-46,424,92,14),'#f0d6a2',{w:16});paint(rr(-212,-46,424,92,14),'rgba(0,0,0,0)',{w:14});g.fillStyle='#5a2a2c';g.font='56px Jua';g.textAlign='center';g.textBaseline='middle';g.fillText('안심 도토리 금고',0,4);if(snowy)paint(smooth([[-216,-44],[-120,-66],[0,-58],[120,-68],[216,-44],[120,-34],[20,-40],[-100,-32]]),'#fff',{w:8,lo:'rgba(90,120,180,.3)'})},-.03);
  if(crack>0){g.save();g.shadowColor='#d8ff8a';g.shadowBlur=30;for(let k=0;k<5;k++){const q=[[[-20,-60],[30,-260],[-30,-430],[40,-640],[0,-860]],[[40,-640],[120,-700],[180,-800]],[[-30,-430],[-120,-520],[-190,-560]],[[30,-260],[130,-330],[205,-360]],[[-20,-60],[-110,-150],[-200,-190]]][k],n=q.length,u=clamp(crack*1.5-k*.14)*(n-1),z=[q[0]];for(let i=1;i<n;i++){const f=clamp(u-i+1);if(f>0)z.push([lerp(q[i-1][0],q[i][0],f),lerp(q[i-1][1],q[i][1],f)])}const p=new Path2D();z.forEach((a,i)=>i?p.lineTo(...a):p.moveTo(...a));line(p,'#3c1a28',26);line(p,'#eaffb0',11)}g.restore()}
 },rot)}

/* 도토리 더미와 창고 안 */
function heap(key_,top,spread,n,seed=1){return layer('heap'+key_,CW,1400,()=>{const q=[];for(let i=0;i<n;i++){const x=rnd(i*3+seed)*CW,d=(x-CW/2)/spread,y0=top+d*d*360,y=y0+Math.pow(rnd(i*7+seed),1.1)*(1400-y0);q.push([x,y,i])}q.sort((a,b)=>a[1]-b[1]);g.fillStyle='#4d2618';const b=[[-60,1460]];for(let i=0;i<=12;i++){const x=i*CW/12,d=(x-CW/2)/spread;b.push([x,top+d*d*360+34])}b.push([CW+60,1460]);g.fill(smooth(b));
  for(const[x,y,i]of q){const k=.8+rnd(i)*.5;g.save();g.globalAlpha=.3;g.fillStyle='#2a0f12';g.beginPath();g.ellipse(x+6,y+12,38*k,40*k,0,0,TAU);g.fill();g.restore();acorn(x,y,1.05*k,rnd(i*5)*TAU,i)}})}
function interior(t,cold=false){g.drawImage(layer('int'+cold,CW,CH,()=>{g.fillStyle=grad(0,CH,'#4a2433','#7a3f34','#5a2b2c');g.fillRect(0,0,CW,CH);for(let i=0;i<26;i++){const q=[];for(let k=0;k<9;k++)q.push([i*58-20+Math.sin(k*.9+i)*13,k*270-20]);line(smooth(q,false),i%2?'#2b1222':'#a05a3c',8+rnd(i)*12,.3)}
   for(const[x,y]of[[230,540],[1180,900],[1120,300]])for(let r=4;r>0;r--)line(ell(x,y,r*17,r*23),'#2b1222',7,.4);
   const wn=ell(700,430,172);paint(ell(700,430,206),'#37182a',{w:22});g.save();g.clip(wn);g.fillStyle=cold?grad(250,610,'#5d77ad','#c5d3ea'):grad(250,610,'#f4845f','#f7c873');g.fillRect(500,230,400,400);hill(520,16,3,cold?'#eef3fb':'#9e4a4f');g.restore();line(smooth([[700,262],[700,598]],false),'#37182a',18);line(smooth([[530,430],[870,430]],false),'#37182a',18)}),-160,-90)}
function stove(x,y,s,t){at(x,y,s,()=>{glow(0,-120,420,'#ff9a3c',.5+.06*Math.sin(t*13));paint(rr(20,-760,58,560,10),'#39334a',{w:16});paint(rr(-120,-260,240,240,40),'#453e59',{w:28});for(const q of[-84,62])paint(rr(q,-30,24,34,6),'#39334a',{w:8});paint(ell(0,-136,74,70),'#241b33',{w:12});
   for(let i=0;i<4;i++){const h=60+22*Math.sin(t*11+i*2);paint(smooth([[-44+i*26,-84],[-34+i*26,-84-h],[-20+i*26,-84]]),['#ff7a2f','#ffb53f','#ff8f35','#ffd35e'][i],{flat:1})}
   for(let i=-2;i<3;i++)line(smooth([[i*26,-196],[i*26,-78]],false),'#39334a',9);
   at(-46,-262,1,()=>{paint(smooth([[-62,-4],[-70,-60],[-30,-94],[30,-94],[66,-60],[58,-4]]),'#5f9ea0',{w:18});paint(smooth([[54,-50],[104,-88],[112,-74],[62,-20]]),'#4d8587',{w:8});line((()=>{const p=new Path2D();p.arc(0,-92,44,Math.PI,0);return p})(),'#37313f',10)})});
  for(let i=0;i<12;i++){const u=((t*.33+i/12)%1);g.fillStyle=`rgba(255,250,240,${.25*(1-u)*Math.min(1,u*6)})`;g.beginPath();g.arc(x+(62+u*190+Math.sin(t+i*2)*26)*s,y-(350+u*560)*s,(20+u*92)*s,0,TAU);g.fill()}}
