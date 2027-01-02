#!/bin/bash
# 새 대화(새 컴퓨터)에서 처음 한 번: 목소리 모델과 3D 라이브러리를 받는다
set -e
cd "$(dirname "$0")"; ../auto-voice/setup.sh
H=${STORY_MAKER_HOME:-$HOME/.cache/story-maker}; mkdir -p "$H"; cd "$H"
[ -d node_modules/three/build ] || npm i --silent --ignore-scripts --prefix "$H" three@0.170.0
echo "3D 준비 완료: $H"
