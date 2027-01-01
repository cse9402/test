# 겨울을 판 까마귀 (세로 쇼츠, 1080×1920)

겁을 줘서 숲의 도토리를 몽땅 맡게 한 까마귀가 반전을 맞는 1분 우화입니다.
이야기·캐릭터·그림·음악·효과음은 모두 새로 만든 오리지널입니다.

| 파일 | 내용 |
|---|---|
| `crow-who-sold-winter.mp4` | 완성 영상 (한국어 더빙·자막 포함) |
| `web/` | 영상을 보는 웹페이지 (장면별 재생, 전체 대본) |
| `src/script.json` | 대본 (문장, 화자, 문장 사이 간격) |
| `src/tts_generate.py`, `src/tts_post.py` | 한국어 음성 생성, 발음 대조, 자막 시각 계산 |
| `src/rig.js`, `src/scenes.js` | 캐릭터·배경 그림, 장면 연출 |
| `src/render.js` | 화면을 영상으로 저장 |
| `src/audio.py` | 배경음악·효과음 합성, 더빙과 섞기 |

사용한 외부 자료
- 글꼴: Jua (SIL Open Font License 1.1, `fonts/LICENSE`)
- 음성: Supertonic 3 음성합성 모델 (AI 음성, 저장소에는 포함하지 않음)
