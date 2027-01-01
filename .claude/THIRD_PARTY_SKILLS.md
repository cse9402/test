# 외부 스킬 출처와 라이선스

이 저장소에 설치한 외부 스킬의 출처, 설치 시점 버전, 수정 내용을 기록합니다.

| 스킬 | 출처 | 설치 버전 | 라이선스 | 수정 여부 |
|---|---|---|---|---|
| `th-post` `th-reply` `ig-caption` `ig-carousel` `ig-reel` `yt-short` `sns-human` `sns-plan` `sns-audit` | https://github.com/aikoreaclub/skills | `c82efab` | MIT | `yt-short` 설명문의 형식 오류(콜론) 1곳만 수정, 나머지는 원본 그대로 |
| `naver-blog-writer` | https://github.com/ninestonelee/naver-blog-writer | `775fa66` | MIT (`naver-blog-writer/LICENSE`) | 아래 참고 |
| `gov-docs-core` (플러그인) | https://github.com/uscaidev/gov-docs-kr | 연결 방식(설치 시 1.2.0, `d806a8b`) | 저장소에 표시 없음 | 복사하지 않고 `settings.json`에서 원저장소를 연결 |

## naver-blog-writer 수정 내용

- "개인적 경험담 필수 포함" 규칙을 "사용자가 제공한 경험담만 사용"으로 변경
- 제작자 PC 경로에 작업 기록을 남기는 단계와 제작자 전용 파일 참조를 삭제
- 날짜·정원·가격·신청 방법은 확인된 것만 쓰고, 나머지는 `[확인 필요: ○○]`로 표시하도록 변경

## aikoreaclub/skills 라이선스 전문

```
MIT License

Copyright (c) 2026 IMP Entertainment (AI Korea Club, aikoreaclub.com)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

```
