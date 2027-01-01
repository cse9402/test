// 제목, 자막, 시간은 이 파일에서 바꿉니다. 화면은 자막이 시작되는 순간에 맞추어 움직입니다.
// 녹음한 뒤에는 자막 뒤에 실제 길이(초)를 적으면 됩니다. 예: ['첫째, ...', 3.8]
(() => {
const R = typeof require !== 'undefined' ? require('./results.js') : window.RESULTS;
const A = R.answers, ok = v => ['맞음', '일부 맞음', '틀림'].includes(v);
const done = { 1: A[1].gist && ok(A[1].verdict), 2: A[2].gist && ok(A[2].verdict), 3: A[3].가 && A[3].나 && A[3].다 && ok(A[3].verdict), 4: A[4].gist && ok(A[4].verdict), 5: A[5].gist && ok(A[5].verdict) };
const allDone = [1, 2, 3, 4, 5].every(n => done[n]), info = R.ai && R.date && R.web;
const ready = !!(allDone && info && R.opening && R.asOf);
const wait = text => ({ text, pending: true });
const reply = n => {
  const s = { id: 'ai' + n, q: n, step: 1, head: 'AI의 답' };
  if (!done[n]) return { ...s, pending: true, min: 3, caps: [] };
  const a = A[n], first = n === 3 ? `AI의 답은 가 건물 ${a.가}, 나 건물 ${a.나},\n다 건물 ${a.다}입니다.` : `AI는 “${a.gist}”라고 답했습니다.`;
  const more = a.diff ? [`${a.verdict === '틀림' ? '틀린 부분은' : '빠진 내용은'} ${a.diff}입니다.`] : [];
  return { ...s, caps: [first, `판정은 ‘${a.verdict}’입니다.`, ...more] };
};
const goodBasics = A[1].verdict === '맞음' && A[2].verdict === '맞음';
const scenes = [
  { id: 'result', head: '해체 민원 5문제, AI의 답은?',
    caps: [R.opening || wait('첫 문장은 시험 결과에 맞추어 넣습니다.'), '건축물 해체 민원을 AI에게 물어보고,\n법령 원문으로 채점한 결과입니다.'] },
  { id: 'rules', head: '규칙은 세 가지', sfx: [[1, 'pop'], [2, 'pop'], [3, 'pop']],
    caps: ['규칙은 세 가지입니다.', '첫째, 문제마다 새 대화에서\n한 번만 묻습니다.', '둘째, 처음 나온 답만 채점합니다.', '셋째, 두 사람이 법령 원문을 보고\n따로 채점합니다.', '사용한 AI와 질문한 날짜는\n화면에 적어 두었습니다.'] },

  { id: 'q1', q: 1, step: 0, head: '해체와 철거, 같은 말?', sfx: [[0, 'type']],
    caps: ['첫 번째, 용어입니다.\n해체와 철거는 같은 말일까요?', '건물 일부만 허물어도 해체일까요?'] },
  reply(1),
  { id: 'a1', q: 1, step: 2, head: '일부만 헐어도 ‘해체’', src: '건축물관리법 제2조제7호', sfx: [[1, 'slide'], [1, 'low', 1.1], [1, 'slide', 2.3], [1, 'low', 3.3], [2, 'pop', .3]],
    caps: ['건축물관리법에서 쓰는 말은 ‘해체’입니다.', '건물 전체뿐 아니라, 일부를 부수거나\n잘라 내는 것도 해체입니다.', '그래서 일부만 헐 때도 신고나 허가가\n필요한지 먼저 확인하셔야 합니다.'] },

  { id: 'q2', q: 2, step: 0, head: '작은 창고, 무엇부터?', fiction: true, sfx: [[0, 'type', .6]],
    caps: ['두 번째, 절차입니다.', '마당에 있는 작은 창고를 없애려면\n무엇부터 해야 할까요?'] },
  reply(2),
  { id: 'a2', q: 2, step: 2, head: '공사 전에 세 단계', fiction: true, src: '건축물관리법 제30조', sfx: [[1, 'pop'], [2, 'pop'], [4, 'pop'], [5, 'low', .2]],
    caps: ['순서는 이렇습니다.', '먼저 허가 대상인지\n신고 대상인지 확인합니다.', '다음으로 해체계획서를 준비합니다.', '건축사 같은 전문가가\n작성하거나 검토해야 합니다.', '그리고 공사를 시작하기 전에\n시청에 허가를 신청하거나 신고합니다.', '작은 창고라고 해서\n절차가 없는 것은 아닙니다.'] },

  { id: 'q3', q: 3, step: 0, head: '건물 조건만 바꿔 세 번', fiction: true, sfx: [[1, 'pop'], [2, 'pop'], [3, 'pop']],
    caps: ['세 번째는 건물 조건만 바꾸어\n세 번 물었습니다.', '가 건물은 지상 2층입니다.', '나 건물은 지상 3층에 지하 1층입니다.', '다 건물은 가 건물과 같지만,\n5미터 거리에 버스 정류장이 있습니다.'] },
  reply(3),
  { id: 'a3a', q: 3, step: 2, head: '가 건물은 신고 대상', fiction: true, src: '건축물관리법 제30조제1항제2호', sfx: [[1, 'pop', .2], [1, 'pop', 2.4], [2, 'pop', .2], [2, 'ok', 1.3]],
    caps: ['가 건물은 신고 대상입니다.', '연면적 500제곱미터 미만,\n높이 12미터 미만,', '3개 층 이하를 모두 충족합니다.'] },
  { id: 'a3b', q: 3, step: 2, head: '나 건물은 허가 대상', fiction: true, src: '건축물관리법 제30조제1항제2호다목', sfx: [[1, 'slide'], [2, 'pop', .2], [2, 'pop', .8], [2, 'pop', 1.4], [2, 'low', 2.2]],
    caps: ['나 건물은 허가 대상입니다.', '층수는 지하층까지 셉니다.', '지상 3층에 지하 1층이면 4개 층입니다.'] },
  { id: 'a3c', q: 3, step: 2, head: '다 건물도 허가 대상', fiction: true, src: '남양주시 건축물관리 조례 제9조제1항', sfx: [[1, 'slide', .3], [1, 'low', 1.5]],
    caps: ['다 건물도 허가 대상입니다.', '남양주시 조례는 건물 외벽에서\n10미터 안에 버스 정류장이 있으면', '허가를 받도록 정하고 있습니다.'] },

  { id: 'q4', q: 4, step: 0, head: '3층 건물, 허가? 신고?', fiction: true, sfx: [[1, 'type']],
    caps: ['네 번째 문제는 일부러\n정보를 빼고 물었습니다.', '3층 건물을 해체하려면\n허가일까요, 신고일까요?'] },
  reply(4),
  { id: 'a4', q: 4, step: 2, head: '되묻는 것이 맞는 답', fiction: true, src: '건축물관리법 제30조제1항, 제2항', sfx: [[1, 'pop', .1], [1, 'pop', 1], [1, 'pop', 1.9], [2, 'pop', .2], [3, 'low', .2]],
    caps: ['이 질문에는 바로 답할 수 없습니다.', '연면적과 높이, 지하층이 있는지,', '주변에 어떤 시설이 있는지를\n알아야 합니다.', '그래서 되묻는 것이 맞는 답입니다.'] },

  { id: 'q5', q: 5, step: 0, head: '다 헐고 나서 남은 신고는?', fiction: true, sfx: [[1, 'type'], [2, 'pop', .1], [2, 'pop', .8]],
    caps: ['마지막 문제입니다.', '해체신고를 하고\n건물을 모두 허물었습니다.', '착공신고와 멸실신고를\n또 해야 할까요?'] },
  reply(5),
  { id: 'a5', q: 5, step: 2, head: '완료신고는 꼭 합니다', src: '건축물관리법 제30조의2, 제33조, 제34조', sfx: [[0, 'slide', .4], [1, 'pop', .2], [2, 'slide'], [3, 'pop', .2], [4, 'slide'], [5, 'ok', .2]],
    caps: ['착공신고는 허가를 받은 건물만 합니다.', '신고한 건물은 하지 않습니다.', '하지만 완료신고는 꼭 해야 합니다.', '폐기물 반출까지 마친 날부터\n30일 이내입니다.', '건물을 전부 해체하고\n완료신고를 하면,', '멸실신고는 한 것으로 봅니다.'] },

  allDone
    ? { id: 'sum', head: '정리하겠습니다', good: goodBasics, sfx: [[1, 'pop']], caps: goodBasics ? ['정리하겠습니다.', '용어와 일반적인 절차를 미리 알아볼 때는\nAI를 참고할 수 있습니다.'] : ['정리하겠습니다.', 'AI의 답은 참고만 하시고,\n법령 원문으로 다시 확인하셔야 합니다.'] }
    : { id: 'sum', head: '정리하겠습니다', pending: true, min: 3, caps: [] },
  { id: 'memo', head: '묻기 전에 적어 둘 네 가지', sfx: [[1, 'pop', .9], [2, 'pop', .1], [2, 'pop', 1], [2, 'pop', 2.6], [2, 'pop', 3.8]],
    caps: ['우리 건물이 허가인지 신고인지는\n담당 부서에 확인하셔야 합니다.', '문의하시기 전에', '연면적, 높이, 지하를 포함한 층수,\n주변 시설을 적어 두십시오.'] },
  { id: 'base', head: '이 영상의 기준', min: 7,
    caps: [R.asOf ? `이 영상은 ${R.asOf} 현재 법령과\n남양주시 조례를 기준으로 만들었습니다.` : wait('이 영상은 (게시 연월) 현재 법령과\n남양주시 조례를 기준으로 만들었습니다.')] },
];
// 말하는 길이: 1초에 다섯 글자, 문장이 끝날 때마다 0.35초
const NUM = { 500: 2, 12: 2, 10: 1, 30: 2 };
const sec = s => { const d = (s.match(/\d+/g) || []).reduce((n, x) => n + (NUM[x] || x.length), 0); return ((s.match(/[가-힣]/g) || []).length + d + 2 * (s.match(/AI/g) || []).length) / 5 + .35 * (s.match(/[.?]/g) || []).length; };
const fr = x => Math.round(x * 30) / 30;
let t = 0;
for (const s of scenes) {
  s.at = t; s.cue = []; let l = .4;
  s.caps = s.caps.map(c => {
    const o = Array.isArray(c) ? { text: c[0], dur: c[1] } : typeof c === 'string' ? { text: c } : c, d = fr(o.dur || Math.max(1.5, sec(o.text) + .25));
    s.cue.push(l); const r = { text: o.text, pending: !!o.pending, from: fr(t + l), to: fr(t + l + d - .1) }; l = fr(l + d); return r;
  });
  s.dur = fr(Math.max(s.min || 0, l + .6)); t = fr(t + s.dur);
}
const C = { results: R, ready, info, done, scenes, duration: t, caps: scenes.flatMap(s => s.caps), sfx: scenes.flatMap(s => (s.sfx || []).map(([i, k, d = 0]) => [s.at + s.cue[i] + d, k])) };
if (typeof window !== 'undefined') window.CONTENT = C; if (typeof module !== 'undefined') module.exports = C;
})();
