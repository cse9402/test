// 장면 연출. render(t)는 시각 t(초)의 화면을 항상 똑같이 그린다.
let TM,LN={},SC=[];
const wt=(id,i)=>LN[id].start+LN[id].words[i][1];           // 단어 시작 시각
const talk=(t,id)=>{const l=LN[id],i=(t-l.start)*30;if(i<0||i>=l.env.length)return 0;const a=Math.floor(i);return lerp(l.env[a]||0,l.env[a+1]||0,i-a)};
const P0=(x,y,z)=>({x,y,z});
const scenes={
hook(t,u,d){cam(1.02+.1*eio(u/d),540,900-20*u);interior(t);glow(540,760,760,'#ffc35a',.55);
  const up=back(seg(t,wt('hook',4)-.1,wt('hook',4)+.5));
  crow({x:470,y:1150,s:1.18,t,lid:.3-.1*up,look:[.25,.35],swing:Math.sin(t*3)*.16,near:[lerp(1.98,3.45,up),lerp(.3,1.15,up),lerp(310,360,up)],far:[lerp(1.2,-.55,up),lerp(.2,1.05,up),lerp(200,350,up)],open:.45*up,headR:-.1*up});
  g.drawImage(heap('A',150,470,760,3),-160,950);for(let i=0;i<9;i++){const q=(t*.5+i/9)%1;acorn(170+i*96+Math.sin(i)*30,1190+Math.abs(i-4)*40+q*520,1.05,q*9+i,i)}},
shout(t,u,d){const ice=sm(seg(t,wt('cry',3)-.1,wt('cry',4)+.3)),sh=ice*(1-seg(t,wt('cry',4),wt('cry',4)+1))*9;cam(1.0+.07*u/d+ice*.05,540+Math.sin(t*50)*sh,960-ice*50);forest('fall',{px:-u*6});
  shade('#4b6cc0',ice*.62);if(ice)shade('#a9c8ff',ice*.16,'screen');
  paint(smooth([[-120,1010],[180,965],[520,985],[800,950],[830,975],[520,1030],[200,1022],[-120,1090]]),'#43223a',{w:24});line(smooth([[640,970],[760,890],[850,860]],false),'#43223a',20);for(let i=0;i<16;i++)leafDab(790+rnd(i)*120,810+rnd(i*3)*110,22,i,PAL.fall.leaf[0][i%4]);
  const a=back(seg(t,LN.cry.start-.15,LN.cry.start+.3)),m=Math.max(talk(t,'cry'));crow({x:410,y:988,s:1.02,t,open:m*1.1,lid:.3-.3*ice,brow:-.1,look:[.5,.7],swing:Math.sin(t*5)*.2,near:[lerp(1.98,3.5+.12*Math.sin(t*8),a),lerp(.3,1.2,a),lerp(310,390,a)],far:[lerp(1.2,-.55-.12*Math.sin(t*8),a),lerp(.2,1.1,a),lerp(200,380,a)],ruffle:.4*a,headR:.14*a-m*.08});
  if(ice<.5)leaves(t,22);if(ice)snow(t,Math.floor(150*ice),420,ice);
  [[200,1795,.98,0],[905,1805,.98,1],[550,1835,1.05,3]].forEach(([x,y,s,v],i)=>{ground(x,y,110*s);squirrel({x,y,s,v,t,sd:i,flip:x>600?-1:1,mood:a>.5?'scare':'calm',look:[x<500?.3:-.3,-.9],shiver:ice,arm:ice>.4?'cheek':'down'})})},
fear(t,u,d){cam(1.05+.1*u/d);g.fillStyle=grad(0,H,'#223468','#47589b','#7f8cc4');g.fillRect(-200,-200,1500,2400);for(let i=0;i<5;i++){g.save();g.globalAlpha=.1;g.fillStyle='#dbe8ff';g.translate(540,820);g.rotate(t*.25+i*TAU/5);g.beginPath();g.moveTo(0,0);g.lineTo(1500,-230);g.lineTo(1500,230);g.fill();g.restore()}
  const q=back(seg(u,0,.35));[[150,1230,1.15,2],[940,1230,1.15,1]].forEach(([x,y,s,v],i)=>squirrel({x,y:y+90*(1-q),s,v,t,sd:i+4,mood:'scare',shiver:1,arm:'cheek',flip:i?-1:1}));squirrel({x:545,y:1480+140*(1-q),s:2,v:0,t,mood:'scare',shiver:1,arm:'cheek',look:[Math.sin(t*9)*.35,0]});snow(t,90,500,.8)},
offer(t,u,d){const z=1+.06*u/d;cam(z,540,960);forest('fall',{seed:3,h:1150,px:-60,skip:[3,2]});shade('#a24a5e',.22);store({x:865,y:1330,s:.72,t,lit:1,door:.9});glow(865,1180,360,'#ffce6a',.45);leaves(t,10);
  const m=talk(t,'offer'),w=sm(seg(t,LN.offer.start+.1,LN.offer.start+.7)),two=seg(t,wt('offer',5)-.1,wt('offer',5)+.25)*(1-seg(t,wt('offer',6)+.5,wt('offer',6)+.9));
  crow({x:330,y:1610,s:1.75,t,open:m,lid:.42,look:[.55,.1],brow:.24,near:[1.98+w*.1,.34+w*.1],far:[lerp(1.2,.12,w)-two*.35,lerp(.2,.75,w),lerp(200,330,w)],swing:Math.sin(t*2.6)*.18,headR:Math.sin(t*2)*.04+.03+two*.06,hx:two*12});
  if(two)for(let i=0;i<2;i++){const k=back(clamp(two*1.5-i*.4));acorn(700+i*200,400-i*20+Math.sin(t*4+i)*10,1.9*k,.2-i*.4,i)}},
haul(t,u,d){cam(1.02+.08*eio(u/d),540+40*u/d,960-25*u/d);forest('night',{seed:2,h:960,px:-20,skip:[2,3]});glow(770,960,520,'#ffb54d',.5);
  paint(smooth([[-200,2200],[-160,1700],[200,1420],[520,1240],[640,1110],[800,1100],[790,1240],[620,1450],[520,1750],[560,2200]]),'#3a3466',{w:30});
  store({x:775,y:1115,s:.72,t,door:1,lit:1,night:true});
  const pos=q=>{const pts=[[-60,1960,1.18],[150,1730,1],[330,1500,.78],[520,1300,.55],[660,1165,.37],[770,1085,.2]],f=q*5,i=Math.min(4,Math.floor(f)),k=f-i;return pts[i].map((v,j)=>lerp(v,pts[i+1][j],k))};
  for(let i=8;i>=0;i--){const q=(i/9+u*.045+.02)%1,[x,y,s]=pos(1-(1-q)),f=1-seg(q,.94,1);g.globalAlpha=f;ground(x,y,110*s,.35);squirrel({x,y,s:s*.95,t,v:i,sd:i,arm:'over',step:t*9+i*1.3,mood:'sad',look:[.4,-.1]});g.globalAlpha=1}
  line(smooth([[-120,640],[120,590],[330,584],[440,566]],false),'#15142f',26);crow({x:250,y:584,s:.56,t,lid:.4,look:[.5,.9],swing:Math.sin(t*3)*.2});shade('#3a4aa8',.16)},
ask0(t,u,d){cam(1.02+.05*u/d,540,960);forest('night',{seed:2,h:1010,px:30,skip:[1,2]});glow(700,1000,620,'#ffb54d',.5);store({x:720,y:1290,s:.98,t,door:1,lit:1,night:true,sign:true});crow({x:800,y:1310,s:.95,flip:-1,t,lid:.4,look:[.3,.7],swing:Math.sin(t*3)*.14});
  [[120,1420,.85,1],[960,1560,1,2]].forEach(([x,y,s,v],i)=>{ground(x,y,100*s);squirrel({x,y,s,v,t,sd:i,arm:'hold',flip:i?-1:1,look:[.4,0]})});
  const k=eo(seg(u,0,1.1)),x=lerp(-160,400,k);ground(x,1810,150);hedgehog({x,y:1810,s:1.35,t,step:k<.97?t*13:0,look:[.5,-.6]})},
ask(t,u,d){const z=1+.05*u/d;cam(z,540,960);forest('night',{seed:2,h:1180,px:80});glow(240,1500,760,'#ffb54d',.42);
  const s=back(seg(u,0,.4));g.save();g.globalAlpha=.55;g.fillStyle='#0c0a24';g.fill(smooth([[1200,-100],[690,60],[610,330],[720,560],[880,700],[960,1200],[1000,2000],[1300,2000]]));g.restore();
  hedgehog({x:400,y:1560,s:2.25,t,open:talk(t,'ask')*1.1,look:[.75,-.7],mood:'ask',arm:t>wt('ask',1)-.15?'point':'down'});
  const kk=sm(seg(t,wt('ask',1)-.15,wt('ask',1)+.4)),gl=seg(t,wt('ask',3),wt('ask',3)+.35);glow(850,lerp(-200,520,kk),330,'#ffdf7a',.35+gl*.35);line(smooth([[850,-300],[850,lerp(-500,300,kk)]],false),'#8d2340',16);key(850,lerp(-500,300,kk),2.1,Math.sin(t*2.4)*.13);
  if(gl>0&&gl<1)for(let i=0;i<8;i++){const a=i*TAU/8;line(poly([[850+Math.cos(a)*(150+gl*80),470+Math.sin(a)*(190+gl*80)],[850+Math.cos(a)*(190+gl*120),470+Math.sin(a)*(230+gl*120)]]),'#fff2b0',9,1-gl)}},
silent(t,u,d){cam(1+.12*eio(u/d),600,800);g.fillStyle=grad(0,H,'#171338','#3a2c62','#5a3a66');g.fillRect(-300,-300,1800,2600);glow(900,500,700,'#ffb54d',.28);
  const s=sm(seg(u,.35,.55))-sm(seg(u,.95,1.1))*2+sm(seg(u,1.45,1.6))*1;crow({x:400,y:2130,s:2.85,t:t*.4,lid:(u>.72&&u<.82)?1:.2,look:[lerp(.5,-.9,clamp(s*.5+.5)),.15],brow:-.05,sweat:seg(u,.5,1.5),swing:Math.sin(t*1.5)*.05,headR:.03});
  {const q=seg(u,.1,1.9);g.save();g.translate(880+Math.sin(u*4)*90,lerp(60,1500,q));g.rotate(u*2);leafDab(0,0,46,0,'#e2711d');line(smooth([[-46,0],[40,0]],false),'#8a3a14',5);g.restore()}},
snow(t,u,d){const sl=t-wt('snow',LN.snow.words.length-1)-.05,k=sl>0?Math.exp(-sl*6)*18:0;cam(1.0+.05*u/d+(sl>0?.05*eo(clamp(sl*4)):0),540+Math.sin(t*70)*k,960+Math.cos(t*63)*k);forest('winter',{seed:5,h:1120});
  store({x:540,y:1400,s:1,t,snowy:true,lit:1,door:1-eio(seg(sl,-.28,0))});if(sl>0)for(let i=0;i<34;i++){const a=rnd(i)*TAU,q=eo(clamp(sl*1.3));g.fillStyle='#fff';g.globalAlpha=1-q;g.beginPath();g.arc(540+Math.cos(a)*q*420,1210+Math.sin(a)*q*300-q*60,26*(1-q*.4),0,TAU);g.fill();g.globalAlpha=1}
  [[165,1560,1,0,1],[925,1570,1,1,-1],[330,1700,1.05,3,1],[770,1710,1.05,2,-1]].forEach(([x,y,s,v,f],i)=>{ground(x,y,105*s,.2);squirrel({x,y,s,v,t,sd:i,flip:f,mood:sl>0?'scare':'sad',shiver:.7,arm:sl>0?'cheek':'down',look:[.5,-.5]})});snow(t,170,120)},
deny(t,u,d){cam(1+.05*u/d,540,960);g.fillStyle=grad(0,H,'#7f97c8','#c3d2ea','#eef3fb');g.fillRect(-200,-200,1500,2400);
  store({x:450,y:2330,s:2.35,t,snowy:true,win:false,sign:false,shake:0});const wy=800,R=300,c=ell(450,wy,R);paint(ell(450,wy,R+52),'#56303a',{w:26});g.save();g.clip(c);g.fillStyle=grad(480,1120,'#ffd57d','#e07b38');g.fillRect(0,0,1080,1500);glow(330,760,420,'#fff3bd',.8);for(let i=0;i<46;i++)acorn(140+rnd(i)*620,1010+rnd(i*3)*110,1.1,rnd(i)*6,i);g.restore();
  g.save();const cp=new Path2D();cp.addPath(c);cp.rect(450,300,900,785);g.clip(cp);crow({x:395,y:1490,s:1.5,t,legs:false,open:talk(t,'deny')*1.1,lid:.45,brow:.26,look:[.5,.8],hasKey:false,headR:.13+talk(t,'deny')*.05,near:[1.98,.3]});g.restore();
  paint(rr(120,1076,690,56,20),'#56303a',{w:18});paint(smooth([[112,1082],[300,1050],[520,1062],[820,1078],[800,1098],[460,1092],[130,1100]]),'#fff',{w:12,lo:'rgba(90,120,180,.3)'});
  const sw=Math.sin(t*4)*.3;wing(640,1030,.1+wob(t,3)*.03,.42,270,false);key(890,1058,1.15,sw);
  [[170,1850,1.15,1,1],[900,1850,1.15,0,-1]].forEach(([x,y,s,v,f],i)=>squirrel({x,y,s,v,t,sd:i,flip:f,mood:'sad',shiver:1,look:[.3,-.9]}));hedgehog({x:535,y:1865,s:1.1,t,mood:'sad',look:[.1,-.9]});snow(t,150,200)},
but(t,u,d){cam(1.02+.1*eio(u/d),540,900+50*u/d);interior(t,true);stove(215,1270,1.02,t);glow(540,900,800,'#ff9a3c',.28);
  crow({x:590,y:1210,s:1.08,t:t*.7,lid:1,legs:false,headR:.34+Math.sin(t*1.6)*.05,hy:16,open:.12+.12*Math.sin(t*1.6),swing:Math.sin(t)*.05});g.drawImage(heap('A',150,470,760,3),-160,985);
  for(let i=0;i<3;i++){const q=(u*.45+i/3)%1;g.save();g.globalAlpha=Math.sin(q*Math.PI);g.fillStyle='#fff3d6';g.font=`${50+q*60}px Jua`;g.fillText('Z',850+q*90+Math.sin(q*6)*20,690-q*260);g.restore()}
  for(let i=0;i<14;i++){const q=(t*.5+rnd(i))%1;g.fillStyle='rgba(190,232,250,.75)';g.beginPath();g.ellipse(60+rnd(i*7)*960,120+q*q*900,5,10,0,0,TAU);g.globalAlpha=1-q;g.fill();g.globalAlpha=1}},
sprout(t,u,d){const c=t-wt('sprout',5)+.15;cam(1.02+.14*eio(u/d),540,930);g.fillStyle=grad(0,H,'#5b2c2c','#8d4a33','#4a2018');g.fillRect(-200,-200,1500,2400);glow(540,760,800,'#ffb659',.6);
  const grow=(x,y,s,c,v)=>{const a=back(seg(c,0,.35)),b=eo(seg(c,.15,1)),e=back(seg(c,.55,1.15));if(b>0){at(x,y,s,()=>{line(smooth([[0,62],[10,62+60*b],[-14,62+130*b],[8,62+190*b]],false),'#f4e7c4',17);if(b>.5)for(const q of[-1,1])line(smooth([[0,150],[q*50*(b-.5)*2,175],[q*70*(b-.5)*2,205]],false),'#f4e7c4',8);
     line(smooth([[0,-40],[-8,-40-60*b],[6,-40-150*b]],false),'#7cb64a',17);if(e>0)for(const q of[-1,1])at(6,-186,Math.max(.01,e),()=>{paint(smooth([[0,0],[q*34,-40],[q*92,-52],[q*120,-24],[q*80,8],[q*30,12]]),q>0?'#8fcf52':'#6fb944',{w:12})},Math.sin(t*3)*.05)})}
   acorn(x+Math.sin(t*50)*3*(c>-.5&&c<0?1:0),y,2*s,v*.4-.2,v);if(a>0)at(x,y,s,()=>{const p=poly([[-8,-6],[8,14],[-6,30],[10,52],[0,66]]);line(p,'#3a1610',7,a)})};
  for(let i=0;i<9;i++){const x=[90,960,250,850,60,1010,330,760,540][i],y=[500,560,330,300,1000,1030,1180,1200,230][i];grow(x,y,.62,c-.25-i*.1,i)}shade('#5b2c2c',.25);glow(540,820,520,'#ffd98a',.5);
  grow(540,800,1.75,c,0);for(let i=0;i<16;i++){const q=(t*.25+rnd(i))%1;g.fillStyle='rgba(255,246,226,.2)';g.beginPath();g.arc(rnd(i*3)*1080+Math.sin(t+i)*40,1900-q*2000,40+rnd(i)*80,0,TAU);g.fill()}},
burst(t,u,d){const c=t-wt('burst',4),pre=clamp(u/(d-c+u)),hit=c>0?Math.exp(-c*2.3)*26:seg(u,.3,2.2)*7;cam(1.03+(c>0?-.04*eo(clamp(c)):.1*seg(u,0,wt('burst',4)-t+u)),540+Math.sin(t*74)*hit,960+Math.cos(t*67)*hit);forest('winter',{seed:5,h:1120});
  const B=[540,1400];if(c<0)store({x:B[0],y:B[1],t,snowy:true,lit:1,shake:seg(u,.2,2),crack:seg(u,.5,wt('burst',4)-t+u)});
  else{const q=eo(clamp(c/.9)),half=(s)=>{g.save();g.translate(B[0]+s*(q*150),B[1]+q*10);g.rotate(s*q*.34);g.beginPath();const z=[[0,-1300],[10,-900],[-34,-760],[36,-600],[-26,-430],[30,-250],[-16,-90],[0,80]];z.forEach((a,i)=>i?g.lineTo(...a):g.moveTo(...a));g.lineTo(s*900,80);g.lineTo(s*900,-1300);g.closePath();g.clip();store({x:0,y:0,t,snowy:true,lit:0,sign:true,crack:0});g.restore()};
   glow(540,1000,900,'#eaffa0',.9*(1-seg(c,.1,1.2)));half(-1);half(1);
   for(let i=0;i<17;i++){const a=-Math.PI/2+(i-8)*.17,L=(560+rnd(i)*380)*back(clamp(c*1.6-rnd(i)*.2)),bx=540+(i-8)*15,ex=bx+Math.cos(a)*L,ey=1390+Math.sin(a)*L,mx=(bx+ex)/2+Math.sin(i*2)*80,my=(1390+ey)/2;if(L<20)continue;const p=smooth([[bx,1400],[mx,my],[ex,ey]],false);line(p,i%2?'#4f8f3c':'#3f7a3a',26-(i%3)*5);line(p,'#a4d76a',7,.6);for(const k of[-1,1])at(ex,ey,.8,()=>paint(smooth([[0,0],[k*34,-40],[k*92,-52],[k*120,-24],[k*80,8],[k*30,12]]),i%2?'#8fcf52':'#6fb944',{w:12}),a+Math.PI/2+Math.sin(t*5+i)*.1)}
   for(let i=0;i<150;i++){const s0=rnd(i*3)*1.3,k=c-s0;if(k<0)continue;const vx=(rnd(i)-.5)*2000,vy=-350-rnd(i*7)*1750;let x=540+vx*k,y=1050+vy*k+1700*k*k;const fl=1480+rnd(i*9)*420;if(y>fl&&vy+3400*k>0){const ov=y-fl;y=fl-Math.abs(Math.sin(ov*.004))*60*Math.exp(-ov*.002);}acorn(x,y,.8+rnd(i*5)*.7,k*(rnd(i)*14-7),i)}
   {const x=540+c*250,y=900-1350*c+620*c*c;crow({x,y:y+260,s:.9,rot:c*5.5,t,open:1,lid:0,look:[0,0],near:[3.6+Math.sin(t*30)*.5,1.3,330],far:[-.5-Math.sin(t*30)*.5,1.2,330],swing:Math.sin(t*12)*.9,ruffle:.8})}
   if(c<1)at(lerp(540,40,c),lerp(1200,2200,c*c),1+c*3,()=>{const dr=ell(0,0,150);paint(dr,'#a8673c',{w:22});paint(rr(-142,-72,284,26,8),'#4a4358',{w:9});paint(rr(-142,46,284,26,8),'#4a4358',{w:9})},c*7);
   if(c<.16){g.fillStyle='#fffbe0';g.globalAlpha=1-c/.16;g.fillRect(-300,-300,2000,2800);g.globalAlpha=1}
   [[120,1790,1,0,1],[950,1800,1,1,-1]].forEach(([x,y,s,v,f],i)=>squirrel({x,y,s,v,t,sd:i,flip:f,mood:c>.9?'happy':'scare',arm:'up',look:[.5,-.8],step:c>.9?t*9:0}))}
  if(c<0)[[120,1790,1,0,1],[950,1800,1,1,-1]].forEach(([x,y,s,v,f],i)=>squirrel({x,y,s,v,t,sd:i,flip:f,mood:'scare',shiver:1,look:[.5,-.7]}));snow(t,90,90)},
share(t,u,d){plantScene('winter',t,u,d,t-LN.share.start)},
spring(t,u,d){plantScene('spring',t,u,d,9)},
moral(t,u,d){cam(1,540,960);forest('spring',{seed:7,h:1180,px:-50,skip:[2,1]});
  at(775,1420,.62,()=>{ground(0,0,260);paint(rr(-210,-420,420,430,30),'#8a5440',{w:30});g.fillStyle='#bfe6c8';g.fill(ell(0,-196,150));paint(ell(0,-196,150),'#a8673c',{w:22});for(let i=-2;i<3;i++)line(smooth([[i*58+29,-320+Math.abs(i)*30],[i*58+29,-70-Math.abs(i)*30]],false),'#3b1a1c',6,.5);paint(rr(66,-226,62,70,12),'#e9b53c',{w:12})});
  crow({x:960,y:1425,s:.56,flip:-1,t,lid:.1,look:[.6,.3],hasKey:true,swing:Math.sin(t*6)*.25,headR:.1+Math.sin(t*3)*.08,near:[1.2+Math.sin(t*7)*.12,.4,250],sweat:(t*.5)%1});
  for(const[x,y,s,i]of[[90,1500,.7,1],[560,1470,.55,2]])sapling(x,y,s,t,i,1);ground(330,1760,190);hedgehog({x:330,y:1760,s:1.55,t,mood:t>TM.total-1.1?'happy':'calm',look:[.2,-.5],arm:'down'});squirrel({x:690,y:1775,s:1.05,v:0,t,mood:'happy',arm:'hold',flip:-1});
  const k=back(seg(u,.05,.5));at(540,560,Math.max(.01,k),()=>{g.save();g.shadowColor='rgba(30,10,40,.4)';g.shadowBlur=40;g.shadowOffsetY=16;g.fillStyle='#fff6e0';g.fill(rr(-450,-310,900,650,46));g.restore();paint(rr(-450,-310,900,650,46),'#fff6e0',{w:24,lo:'rgba(160,110,60,.2)'});line(rr(-418,-278,836,586,32),'#c98a4a',5,.7);
    g.textAlign='center';g.textBaseline='middle';const ln=(s,y,z,c,a)=>{g.save();g.globalAlpha=clamp(a);g.fillStyle=c;g.font=z+'px Jua';g.fillText(s,0,y+16*(1-clamp(a)));g.restore()},f=i=>(t-wt('moral',i))*4;
    ln('누군가 겁을 주며',-190,72,'#4a2738',f(0));ln('열쇠를 달라고 하면,',-95,72,'#4a2738',f(3));ln('먼저 물어보세요.',0,72,'#4a2738',f(6));
    const a=clamp(f(8));if(a>0){g.save();g.globalAlpha=a;g.fillStyle='#b5304f';g.fill(rr(-385,82,770,172,34));g.restore();ln('“왜 하나뿐인가요?”',170,86,'#ffffff',a)}},-.012)}
};
function sapling(x,y,s,t,i,k){if(k<=0)return;at(x,y,s*k,()=>{const r=Math.sin(t*1.8+i)*.05;ground(0,0,80,.2);paint(smooth([[-11,0],[-7,-140],[-5,-250],[6,-250],[9,-140],[13,0]]),'#7d5636',{w:7});for(let n=0;n<8;n++){const q=n%2?1:-1,Y=-90-n*27,L=(1-n*.06);at(0,Y,L,()=>{line(smooth([[0,0],[q*40,-18]],false),'#7d5636',7);paint(smooth([[q*28,-12],[q*52,-50],[q*84,-44],[q*104,-66],[q*132,-40],[q*124,-12],[q*92,0],[q*60,8]]),n%3?'#7cc653':'#a3dc6a',{w:12})},r*q)}paint(smooth([[0,-244],[-26,-290],[-8,-322],[0,-350],[14,-320],[28,-288]]),'#a3dc6a',{w:10})},Math.sin(t*1.4+i)*.02)}
const SPOT=[[170,1330,.62],[520,1290,.55],[890,1340,.64],[300,1500,.85],[760,1510,.88],[120,1720,1.1],[560,1740,1.15],[970,1730,1.1]];
function plantScene(nm,t,u,d,c){const sp=nm=='spring';cam(1.03+(sp?.05*u/d:0),540,960);const draw=(n,green)=>{forest(n,{seed:8,h:1030});if(!green){shade('#ffc9a0',.28);glow(880,420,600,'#ffe2a8',.7)}
   SPOT.forEach(([x,y,s],i)=>{const f=green?1:seg(c,2.4+i*.28,2.7+i*.28);at(x,y,s,()=>{if(!green&&f<1){g.fillStyle='#4b2b2c';g.beginPath();g.ellipse(0,0,66,19,0,0,TAU);g.fill();const h=1-eio(seg(c,2.1+i*.28,2.4+i*.28));if(c>1.9+i*.28)acorn(0,-10-h*190,1.1*(1-.25*(1-h)),h*2,i)}
     if(f>0){g.globalAlpha=1;paint(smooth([[-72,8],[-44,-22*f-4],[0,-36*f],[44,-22*f-4],[72,8],[0,18]]),'#6b4034',{w:12})}})})};
  const CH2=[[250,1420,.8,0,1],[930,1450,.85,1,-1],[420,1660,1.1,3,1],[820,1690,1.1,2,-1]];
  if(!sp){draw('winter',false);CH2.forEach(([x,y,s,v,f],i)=>{ground(x,y,105*s,.2);const dg=c>1.3&&c<4.8;squirrel({x,y,s,v,t,sd:i,flip:f,mood:dg?'calm':'happy',arm:dg?'dig':'hold',step:dg?0:0,rot:dg?Math.sin(t*9+i)*.05:0,look:[.3,dg?.9:0]})});hedgehog({x:610,y:1450,s:.95,t,mood:'happy',arm:'up',step:t*5});snow(t,26,40,.7);return}
  const w=eio(seg(t,LN.spring.start-.2,wt('spring',2)+.1)),R=w*2300;if(w<1)draw('winter',false);g.save();g.beginPath();g.arc(540,1400,R,0,TAU);g.clip();draw('spring',true);g.restore();if(w<1&&w>0)line(ell(540,1400,R),'#fffbd8',26,.8);
  SPOT.forEach(([x,y,s],i)=>sapling(x,y-14*s,s*.92,t,i,back(seg(t,wt('spring',3)+i*.13,wt('spring',3)+.6+i*.13))));
  CH2.forEach(([x,y,s,v,f],i)=>{ground(x,y,105*s,.2);squirrel({x,y,s,v,t,sd:i,flip:f,mood:'happy',arm:t>wt('spring',5)?'up':'down',step:t>wt('spring',5)?t*8+i:0})});hedgehog({x:610,y:1450,s:.95,t,mood:'happy',arm:'up',step:t*6});
  for(let i=0;i<4;i++){const x=(i*310+t*90)%1300-100,y=880+Math.sin(t*2+i*2)*90+i*50,f=Math.abs(Math.sin(t*11+i));g.fillStyle=['#fff','#ffd84d','#f7a8c4','#fff'][i];for(const q of[-1,1]){g.beginPath();g.ellipse(x+q*13*f,y,15*f+2,20,q*.4,0,TAU);g.fill()}}leaves(t,14,['#fbc4d4','#ffe1ea','#f7a8c4','#fff'],70)}

/* 자막: 2~3어절씩, 말하는 순간에 표시 */
const HOT=/겨울|도토리|두|배로|열쇠|하나|싹이|뿌리|함께|참나무|까마귀/;let CAP=[];
function buildCaps(){for(const l of TM.lines){if(l.id=='moral')continue;let cur=[];const fl=()=>{if(cur.length){CAP.push({a:l.start+cur[0][1],ws:cur.map(w=>w[0]),who:l.who,l});cur=[]}};l.words.forEach((w,i)=>{const len=cur.reduce((n,a)=>n+a[0].length+1,0)+w[0].length;if(cur.length&&len>10)fl();cur.push(w);if(/[,.!?]$/.test(w[0]))fl()});fl()}
 CAP.forEach((c,i)=>{const n=CAP[i+1];c.b=Math.min(c.l.start+c.l.dur+.22,n?n.a:1e9);if(c.who!='narr'){const mine=CAP.filter(x=>x.l===c.l);if(mine[0]===c)c.ws[0]='“'+c.ws[0];if(mine[mine.length-1]===c)c.ws[c.ws.length-1]+='”'}})}
function captions(t){const c=CAP.find(c=>t>=c.a-.03&&t<c.b);if(!c)return;const k=back(seg(t,c.a-.03,c.a+.13));g.save();g.translate(540,c.l.id=='share'||c.l.id=='spring'?960:1365);g.scale(lerp(.8,1,k),lerp(.8,1,k));g.font='98px Jua';const sp=26,ws=c.ws.map(w=>w.replace(/[.,]/g,'')),wd=ws.map(w=>g.measureText(w).width),tot=wd.reduce((a,b)=>a+b,0)+sp*(ws.length-1),f=Math.min(1,960/tot);g.scale(f,f);let x=-tot/2;g.textAlign='left';g.textBaseline='middle';g.lineJoin='round';
 ws.forEach((w,i)=>{g.shadowColor='rgba(0,0,0,.45)';g.shadowBlur=14;g.shadowOffsetY=7;g.strokeStyle='#1d1026';g.lineWidth=24;g.strokeText(w,x,0);g.shadowColor='transparent';g.fillStyle=c.who=='crow'?'#ffc46b':c.who=='kid'?'#a8f0d8':HOT.test(w)?'#ffe04f':'#ffffff';g.fillText(w,x,0);x+=wd[i]+sp});g.restore()}
function badge(t){const k=back(seg(t,.05,.45))*(1-eio(seg(t,LN.shout.start-.55,LN.shout.start-.2)));if(k<=.01)return;at(540,300,k,()=>{g.save();g.shadowColor='rgba(20,5,30,.5)';g.shadowBlur=30;g.shadowOffsetY=12;g.fillStyle='#b5304f';g.fill(rr(-420,-92,840,184,40));g.restore();paint(rr(-420,-92,840,184,40),'#b5304f',{w:22});line(rr(-398,-70,796,140,28),'#ffd98a',5,.8);g.fillStyle='#fff6e0';g.font='112px Jua';g.textAlign='center';g.textBaseline='middle';g.fillText('겨울을 판 까마귀',0,6)},-.025)}
let paper;
function init(ctx,tm){g=ctx;TM=tm;tm.lines.forEach(l=>LN[l.id]=l);const b=(n,id)=>SC.push([n,LN[id].start-.14]);b('hook','hook');SC[0][1]=-1;for(const n of['shout','fear','offer','haul','ask0','ask','silent','snow','deny','but','sprout','burst','share','spring','moral'])b(n,n);SC.forEach((s,i)=>s[2]=SC[i+1]?SC[i+1][1]:tm.total);buildCaps();
 paper=document.createElement('canvas');paper.width=W;paper.height=H;const p=paper.getContext('2d'),im=p.createImageData(W,H);let s=7;for(let i=0;i<im.data.length;i+=4){s=(s*16807)%2147483647;const v=120+(s%1000)/1000*16;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}p.putImageData(im,0,0);p.globalAlpha=.5;p.filter='blur(1.2px)';p.drawImage(paper,0,0)}
function render(t){const s=SC.find(s=>t<s[2])||SC[SC.length-1],a=Math.max(0,s[1]);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);g.save();scenes[s[0]](t,t-a,s[2]-a);g.restore();g.globalAlpha=1;
 const v=g.createRadialGradient(540,900,620,540,960,1230);v.addColorStop(0,'rgba(20,5,40,0)');v.addColorStop(1,'rgba(20,5,40,.5)');g.fillStyle=v;g.fillRect(0,0,W,H);
 g.save();g.globalCompositeOperation='overlay';g.globalAlpha=.75;g.drawImage(paper,0,0);g.restore();badge(t);captions(t);
 const f=seg(t,TM.total-.35,TM.total);if(f){g.fillStyle='#1d1026';g.globalAlpha=f;g.fillRect(0,0,W,H);g.globalAlpha=1}}
