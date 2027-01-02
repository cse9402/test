# 우화 쇼츠 연속 제작기

이야기 파일(JSON) 하나를 주면 시네마틱 3D 우화 쇼츠 한 편이 끝까지 나옵니다. 여러 편을 주면 연달아 만듭니다.

```bash
./setup.sh                                          # 새 컴퓨터에서 처음 한 번
PY=~/.cache/auto-voice/venv/bin/python
$PY make.py --check                                 # 이야기 파일 검사 (몇 초)
$PY make.py moon name rumor                         # 정한 편만
$PY make.py --all                                   # 아직 올리지 않은 편 전부
$PY make.py --plan 2027-01-05 --days 화,금 --time 19:00   # 올릴 날짜 배정
```

순서는 검사 → 더빙 → 음악·효과음 → 장면 그리기 → 합치기 → 점검 → 표지·업로드 정보입니다. 결과는 `~/story-maker-out`(또는 `OUT`)에 모이고, 제목·설명·예약 시각은 `queue.json`에 적힙니다. 한 장면만 고치면 그 장면만 다시 그립니다.

## 이야기 파일 쓰는 법

`stories/moon.json`이 본보기입니다.

| 칸 | 뜻 |
|---|---|
| `no`, `id`, `badge` | 편 번호, 영문 이름, 첫 장면 제목 |
| `seed`, `key` | 편마다 다른 숫자를 넣으면 음악 가락과 조가 달라짐 |
| `lines` | 대사. `who`는 narr(해설)·crow·kid·gran·sq, `as`는 말하는 다람쥐(sq0~sq4), `gap`은 말한 뒤 쉬는 시간 |
| `card`, `hot` | 마지막 교훈 카드, 자막에서 노랗게 강조할 낱말 |
| `yt`, `poster` | 제목·설명·태그·고정 댓글, 표지로 쓸 시각(초) |
| `scenes` | 장면. `at` 대사에서 시작해 다음 장면까지 이어짐 |

### 장면

```json
{"at":"hook","set":"night","bgm":"sly","cam":{"p":[0,3,11],"a":[0,2.5,0],"fov":30},
 "cast":[{"who":"crow","x":0.8,"z":0,"ry":-0.2}],"props":[{"p":"bucket","x":-1,"z":1.3}],
 "air":["fly"],"tags":[{"text":"도토리 100알!","w":["pitch",2],"y":470}],"sfx":[["caw",0.1,0.8]]}
```

- 배경 `set`: fall(가을) clear(맑음) night winter spring inside(나무 속 방) / 음악 `bgm`: sly warm cold lazy spring tense none(쓰지 않으면 앞 장면 음악을 이어 감)
- 카메라: 한 명 확대는 거리 약 7, 여러 명은 약 12. 세로 화면이라 좌우 폭이 좁음(거리 12에서 x는 -1.7~1.7)
- 움직임 값: `{"k":[[0,시작],[1,끝]]}` 장면 비율 / `{"s":[[초,값],…]}` / `{"w":["대사",낱말번호],"a":전,"b":후,"d":초}` 그 낱말에서 바뀜 / `{"sin":[폭,빠르기,기준]}`
- 배우 crow kid gran sq0~sq4: `x z y ry s walk look head lid open mood armp acorn`, 까마귀는 `wings fwd tilt brow sw(땀)`
- 팔 `armp`: down hold up over cheek beg give point / 표정 `mood`: calm scare happy sad, 고슴도치는 ask happy sad
- 소품: bucket home sign leafdoc pile acorn bigkey sack stump branch shade quill door shawl specs. 들고 있게 하려면 `"on":"sq0","off":[x,y,z]`
- 집 안 장면: `"set":"inside"`에 `"room":{"stoveAt":[x,z,돌림],"boil":true,"win":"창 색","heap":true}`. 바닥이 평평해 인물 높이는 자동으로 맞는다. `door`는 `open` 0~1로 열린다(5편 `stories/voice.json` 참고)
- 까마귀 변장: `shawl`(보라 목도리)과 `specs`(안경)를 `"on":"crow"`로 붙인다. 붙인 장면에서는 까마귀의 `head`, `rx`, `rz`를 쓰지 않는다
- 남의 목소리 흉내: 대사에 `"who":"gran","as":"crow"`처럼 쓰면 할머니 목소리에 까마귀 입이 움직인다
- 공기 효과: leaf petal snow fly(반딧불) dust spill(도토리 쏟아짐)
- 효과음: caw chime pop bell boom whoosh plop drip write flap knock splash whisper creak whistle giggle spill cricket birds steps wind

### 이야기 짜는 법

1. 첫 문장에서 결과부터 보여 준다(40자 이하).
2. 까마귀가 솔깃한 제안을 한다.
3. 꼬마 고슴도치가 질문 하나를 한다. 이 질문이 마지막 교훈 카드가 된다.
4. 까마귀의 꾀가 스스로에게 돌아간다.
5. 60~80초, 20문장 안팎. 다음 소재는 `ideas.md`에 있다.

## 그리기 전에 확인

```bash
node render.js stories/moon.json <작업폴더>/moon/timing.json sheet <폴더> mid   # 장면마다 한 장씩 뽑아 보기
```

자막이 얼굴이나 소품을 가리면 그 장면에 `"cap": 세로 위치`(기본 약 1390, 화면 높이 1920)를 넣습니다.

## 잘된 편 찾기

```bash
python3 trend.py --file channels.txt
```

비슷한 채널의 최근 쇼츠 가운데 그 채널 평소 조회의 3배가 넘은 편을 표로 보여 줍니다. 공개된 조회수만 읽고 영상은 내려받지 않습니다. 살펴볼 채널은 `channels.txt`에 적습니다.
