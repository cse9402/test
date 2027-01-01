// 사용법: node shot.js sheet <저장파일> <시각,시각,...> [한 장의 너비]   여러 순간을 한 장으로 확인
//         node shot.js frames <폴더> <시작프레임> <끝프레임>             영상용 화면 저장(같은 화면은 다시 찍지 않음)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [mode, out, a, b] = process.argv.slice(2), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => { console.log('오류', e.message); process.exitCode = 1; });
  await pg.goto('file://' + path.join(__dirname, 'index.html') + '?render'); await pg.evaluate(() => Promise.all([500, 600, 700, 800, 900].map(w => document.fonts.load(w + ' 60px Pretendard'))).then(() => document.fonts.ready));
  if (mode === 'frames') {
    fs.mkdirSync(out, { recursive: true }); let prev = '', shots = 0;
    for (let f = +a; f < +b; f++) { const p = path.join(out, String(f).padStart(5, '0') + '.jpg'); const changed = await pg.evaluate(t => render(t), f / 30);
      if (changed || !prev) { await pg.screenshot({ path: p, type: 'jpeg', quality: 95 }); prev = p; shots++; } else fs.linkSync(prev, p); }
    console.log(`${a}~${b}: ${shots}장 촬영`);
  } else {
    const ts = a.split(',').map(Number), im = [], w = +(b || 620), cols = Math.min(3, ts.length);
    for (const t of ts) { await pg.evaluate(t => render(t), t); im.push((await pg.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')); }
    const p2 = await br.newPage({ viewport: { width: (w + 10) * cols, height: 100 } });
    await p2.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;gap:10px;background:#888">${im.map((d, i) => `<div style="position:relative;line-height:0"><img width=${w} src="data:image/jpeg;base64,${d}"><b style="position:absolute;left:4px;bottom:4px;background:#ff0;font:14px sans-serif">${ts[i]}s</b></div>`).join('')}</body>`);
    await p2.screenshot({ path: out, fullPage: true });
  }
  await br.close();
})();
