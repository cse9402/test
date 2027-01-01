// 사용법: node shot.js sheet <저장파일> <시각,시각,...>   여러 순간을 한 장으로 확인
//         node shot.js frames <폴더> <시작프레임> <끝프레임>  영상용 화면 저장
//         node shot.js cover <저장파일>                       썸네일 저장
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
(async () => {
  const [mode, out, a, b] = process.argv.slice(2);
  const br = await chromium.launch(); const url = 'file://' + path.join(__dirname, 'index.html');
  const pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('오류', e.message));
  await pg.goto(url + '?render'); await pg.evaluate(() => document.fonts.load('800 100px Pretendard').then(() => document.fonts.ready));
  if (mode === 'frames') {
    fs.mkdirSync(out, { recursive: true });
    for (let f = +a; f < +b; f++) { await pg.evaluate(t => render(t), f / 30); await pg.screenshot({ path: path.join(out, String(f).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 96 }); }
  } else if (mode === 'cover') { await pg.evaluate(() => render(1, true)); await pg.screenshot({ path: out }); }
  else {
    const ts = a.split(',').map(Number), im = [];
    for (const t of ts) { await pg.evaluate(t => render(t), t); im.push((await pg.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')); }
    const w = +(b || 360), p2 = await br.newPage({ viewport: { width: (w + 12) * Math.min(5, ts.length), height: 100 } });
    await p2.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:12px;background:#888">${im.map((d, i) => `<div style="position:relative"><img width=${w} src="data:image/jpeg;base64,${d}"><b style="position:absolute;left:4px;top:4px;background:#ff0;font:14px sans-serif">${ts[i]}s</b></div>`).join('')}</body>`);
    await p2.screenshot({ path: out, fullPage: true });
  }
  await br.close();
})();
