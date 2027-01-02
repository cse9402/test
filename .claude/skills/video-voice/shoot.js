// 사용법: node shoot.js <index.html> <시각목록.json> <저장폴더> <시작> <끝>   같은 화면은 다시 찍지 않습니다.
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [html, list, out, a, b] = process.argv.slice(2), times = JSON.parse(fs.readFileSync(list)), br = await chromium.launch();
  const pg = await br.newPage({ viewport: { width: times.w, height: times.h } }); let bad = '';
  pg.on('pageerror', e => { bad = e.message; }); await pg.goto('file://' + html + '?render');
  await pg.evaluate(() => document.fonts.load('800 100px Pretendard').then(() => document.fonts.ready)); fs.mkdirSync(out, { recursive: true });
  const name = f => path.join(out, String(f).padStart(5, '0') + '.jpg'); let last = null, from = null;
  for (let f = +a; f < +b; f++) {
    const now = await pg.evaluate(t => { render(t); return document.body.className + document.body.innerHTML; }, times.t[f]);
    if (now === last) fs.copyFileSync(name(from), name(f)); else { await pg.screenshot({ path: name(f), type: 'jpeg', quality: 95 }); from = f; last = now; }
  }
  await br.close(); if (bad) { console.error('화면 오류: ' + bad); process.exit(1); }
})();
