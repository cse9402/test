// 시험이 끝나면 이 파일만 채웁니다. 비어 있는 동안에는 영상에 "시험 후 넣을 자리"와 "검토용"이 표시됩니다.
// verdict(판정)는 '맞음', '일부 맞음', '틀림' 중 하나입니다. diff는 빠지거나 틀린 부분이며 '맞음'이면 비워 둡니다.
// image는 저장한 답변 화면 파일 이름입니다(src 폴더에 넣음). 없으면 요지를 글자로 보여 줍니다.
(() => {
const RESULTS = {
  ai: '',        // 예: 서비스 이름과 버전
  date: '',      // 질문한 날짜
  web: '',       // 웹 검색 '사용' 또는 '사용 안 함'
  opening: '',   // 첫 문장(질문지·채점표 탭의 "첫 문장" 표에서 고름)
  asOf: '',      // 게시 기준 연월. 예: '2027년 2월'
  answers: {
    1: { gist: '', verdict: '', diff: '', image: '' },
    2: { gist: '', verdict: '', diff: '', image: '' },
    3: { 가: '', 나: '', 다: '', verdict: '', diff: '' },   // 가·나·다에는 '허가' 또는 '신고'
    4: { gist: '', verdict: '', diff: '', image: '' },
    5: { gist: '', verdict: '', diff: '', image: '' },
  },
};
if (typeof window !== 'undefined') window.RESULTS = RESULTS; if (typeof module !== 'undefined') module.exports = RESULTS;
})();
