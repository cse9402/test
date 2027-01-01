// content.js의 자막과 효과음 시각으로 자막 파일(.srt)과 효과음 목록을 만듭니다.
const C=require('./content.js'), fs=require('fs'), [,,srt,sfx]=process.argv;
const f=t=>{const ms=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return `${p(Math.floor(ms/36e5))}:${p(Math.floor(ms/6e4)%60)}:${p(Math.floor(ms/1e3)%60)},${p(ms%1e3,3)}`};
fs.writeFileSync(srt,C.caps.map((c,i)=>`${i+1}\n${f(c.from)} --> ${f(c.to)}\n${c.text}\n`).join('\n'));
fs.writeFileSync(sfx,JSON.stringify({duration:C.duration,events:C.sfx}));
