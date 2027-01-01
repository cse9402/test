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

## 3분판: 열 가지 그림 스타일 (`long/`)

같은 우화를 약 3분으로 늘려 시네마틱 3D, 클레이, 펠트 인형, 블록 세상, 종이 오리기, 픽셀아트, 수묵화, 그림자극, 칠판 분필, 색연필 그림책으로 만들었습니다. 모두 합쳐 28분 39초이며, 편마다 배경음악이 다릅니다.
완성 영상은 용량이 커서 저장소에 넣지 않았습니다. 아래 파일로 다시 만들 수 있습니다.

| 파일 | 내용 |
|---|---|
| `long/src/script.json`, `tts.py`, `timing-A·B.json` | 대본, 음성 생성, 대사 시각 (A 남성 해설, B 여성 해설) |
| `long/voice/` | 더빙만 담은 소리 파일 |
| `long/src/e3d.js`, `shots3d.js` | 3D 캐릭터·배경·조명, 3D 장면 30개 |
| `long/src/scenes2d.js`, `skins2d.js` | 그림 장면 30개, 여섯 가지 화법 |
| `long/src/common.js` | 자막, 제목, 교훈 카드 |
| `long/src/audio.py` | 스타일별 음악과 효과음, 더빙과 섞기 |
| `long/src/render.js` | 화면을 영상 조각으로 저장 (`three` 0.170 필요) |
| `long/src/episodes.json`, `make_page.py` | 업로드용 제목·설명, 웹페이지 만들기 |
| `long/src/own_voice.py` | 직접 녹음한 해설을 문장별로 찾아 영상 길이에 맞추기 (녹음 파일은 저장소에 올리지 않음) |
| `long/src/voice_jobs.py` | 10편의 목소리를 자동으로 고르는 작업표 만들기 (`shorts/auto-voice` 사용) |
| `long/src/finish.sh` | 영상 조각과 소리를 합쳐 업로드용·웹용 파일 만들기 |
| `web10/` | 10편을 골라 보는 웹페이지 (영상 파일은 용량 때문에 제외) |

추가 글꼴: Gaegu, 나눔손글씨 붓, Black Han Sans, Do Hyeon (SIL Open Font License, `fonts/licenses/`)
