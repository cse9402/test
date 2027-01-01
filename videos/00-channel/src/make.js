// 프로필(800×800)과 배너(2560×1440)를 ../out 에 저장합니다.
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 2560, height: 2400 } });
  await pg.goto('file://' + path.join(__dirname, 'channel.html'));
  await pg.evaluate(() => document.fonts.load('800 100px Pretendard').then(() => document.fonts.ready));
  // 글자가 잘리지 않는 영역(1235×338)을 넘으면 알려 줍니다.
  const r = await pg.evaluate(() => { const s = document.getElementById('safe').getBoundingClientRect(), a = [...document.querySelectorAll('#safe svg,#name,#line')].map(e => { const g = document.createRange(); g.selectNodeContents(e); const q = e.tagName === 'svg' ? e.getBoundingClientRect() : g.getBoundingClientRect(); return [q.left - s.left, q.right - s.left, q.top - s.top, q.bottom - s.top]; });
    return { left: Math.min(...a.map(x => x[0])), right: Math.max(...a.map(x => x[1])), top: Math.min(...a.map(x => x[2])), bottom: Math.max(...a.map(x => x[3])) }; });
  const ok = r.left >= 0 && r.right <= 1235 && r.top >= 0 && r.bottom <= 338; console.log(ok ? '안전 영역 안' : '안전 영역을 벗어남: 이름을 줄이십시오', JSON.stringify(r));
  await pg.locator('#profile').screenshot({ path: path.join(__dirname, '../out/profile.png') });
  await pg.locator('#banner').screenshot({ path: path.join(__dirname, '../out/banner.png') });
  await br.close();
})();
