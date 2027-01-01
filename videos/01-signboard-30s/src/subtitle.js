// content.js의 자막으로 유튜브용 자막 파일(.srt)을 만듭니다.
global.window={}; require('./content.js'); const C=window.CONTENT, fs=require('fs');
const f=t=>{const ms=Math.round(t*1000),p=(n,l=2)=>String(n).padStart(l,'0');return `${p(Math.floor(ms/36e5))}:${p(Math.floor(ms/6e4)%60)}:${p(Math.floor(ms/1e3)%60)},${p(ms%1e3,3)}`};
fs.writeFileSync(process.argv[2],[...C.caps,C.lastVoice].map((c,i)=>`${i+1}\n${f(c.from)} --> ${f(c.to)}\n${c.text}\n`).join('\n'));
