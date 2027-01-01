// 글자, 시간, 측정값은 이 파일에서만 바꿉니다. 시간(초)은 각 장면이 시작된 뒤부터 잽니다.
(() => {
const C = {
  // 실제로 3회 이상 잰 시간의 중간값(분). 두 값을 모두 넣으면 시간 비교 장면 2개(12초)가 추가됩니다.
  minutes: { before: null, after: null },
  note: '가상 예시 · AI로 만든 그림',
  prompt: '쉬운 말로 바꿔 줘',
  hard: ['구비서류 미비 사항을', '2027. 3. 12.까지 보완하여', '제출하시기 바랍니다.'],
  easy: ['빠진 서류를', '3월 21일까지', '내 주십시오.'],
  fixed: '3월 12일까지',
  checks: [['날짜', '기한, 시행일'], ['금액', '수수료, 과태료'], ['연락처', '부서, 전화번호']],
};
const has = C.minutes.before > 0 && C.minutes.after > 0;
if (has) C.note = '안내문은 가상 예시 · AI로 만든 그림';
const all = [
  { id: 'hook', dur: 4.5, head: '이대로 <span class="key">보낼까</span>?', size: 138,
    caps: [[0, 4.4, 'AI가 쓴 안내문입니다.\n그대로 보내도 될까요?']], sfx: [[1.0, 'slide'], [1.75, 'low']] },
  has && { id: 'time1', dur: 5, head: `이 한 장에 <span class="key">${C.minutes.before}분</span>`, size: 110,
    caps: [[.1, 4.9, '안내문 한 장을 쓰는\n시간을 재 봤습니다.']], sfx: [[.5, 'slide'], [1.5, 'low']] },
  { id: 'hard', dur: 4.5, head: '원문은 이렇습니다', size: 108,
    caps: [[.1, 4.3, '원래 문장에는\n어려운 말이 많습니다.']], sfx: [[1.1, 'pop'], [1.7, 'pop'], [2.3, 'pop']] },
  { id: 'draft', dur: 8, no: 1, head: '초안은 AI',
    caps: [[.1, 3.4, 'AI에게 쉬운 말로\n바꿔 달라고 합니다.'], [3.6, 7.8, '‘구비서류 미비’가\n‘빠진 서류’로 바뀝니다.']],
    sfx: [[.5, 'type'], [2.3, 'slide'], [3.5, 'slide'], [4.7, 'slide']] },
  { id: 'check', dur: 11, no: 2, head: '확인은 사람',
    caps: [[.1, 5.1, '그런데 날짜가 다릅니다.\n원문은 3월 12일입니다.'], [5.3, 10.8, '담당자가 원문과 대조해\n12일로 바로잡습니다.']],
    sfx: [[.9, 'pop'], [2.1, 'low'], [5.9, 'slide'], [6.7, 'ok']] },
  { id: 'list', dur: 6.5, head: '꼭 볼 세 가지',
    caps: [[.1, 6.3, '날짜, 금액, 연락처는\n원문과 하나씩 대조하십시오.']], sfx: [[.5, 'pop'], [1.7, 'pop'], [2.9, 'pop']] },
  has && { id: 'time2', dur: 7, head: `${C.minutes.before}분 → <span class="key">${C.minutes.after}분</span>`, size: 120,
    caps: [[.1, 6.8, '담당자가 확인한 시간까지\n포함한 결과입니다.']], sfx: [[.8, 'slide'], [1.6, 'low']] },
  { id: 'end', dur: 5.5, head: '초안은 AI, <span class="key">책임</span>은 사람', size: 92, note: true,
    caps: [[.1, 5.3, '초안은 AI가 써도\n마지막 확인은 사람이 합니다.']], sfx: [[1.1, 'low'], [2.5, 'pop'], [2.9, 'ok']] },
].filter(Boolean);
let t = 0; for (const s of all) { s.at = t; t += s.dur; }
C.scenes = all; C.duration = t;
C.caps = all.flatMap(s => s.caps.map(([a, b, text]) => ({ from: s.at + a, to: s.at + b, text })));
C.sfx = all.flatMap(s => (s.sfx || []).map(([a, k]) => [s.at + a, k]));
if (typeof window !== 'undefined') window.CONTENT = C; if (typeof module !== 'undefined') module.exports = C;
})();
