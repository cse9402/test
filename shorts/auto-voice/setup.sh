#!/bin/bash
# 목소리 자동화에 필요한 모델과 프로그램을 받는다 (처음 한 번, 약 400MB)
set -e
D=${AUTO_VOICE_HOME:-$HOME/.cache/auto-voice}; mkdir -p "$D"; cd "$D"; R=https://github.com/k2-fsa/sherpa-onnx/releases/download
get(){ ls -d $2* >/dev/null 2>&1 || { curl -fsSL -o t.tar.bz2 "$1"; tar xjf t.tar.bz2; rm t.tar.bz2; }; }
get $R/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 sherpa-onnx-supertonic-3 &
p=$!; (mkdir -p asr.tmp; cd asr.tmp; [ -d ../sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17 ] || { curl -fsSL -o t.tar.bz2 $R/asr-models/sherpa-onnx-sense-voice-zh-en-ja-ko-yue-int8-2024-07-17.tar.bz2; tar xjf t.tar.bz2; mv sherpa-onnx-sense-voice* ..; }); rm -rf asr.tmp; wait $p
[ -x venv/bin/python ] || python3 -m venv venv; venv/bin/pip -q install numpy scipy soundfile sherpa-onnx
command -v ffmpeg >/dev/null || echo "ffmpeg가 없습니다. 설치가 필요합니다."
echo "준비 완료: $D/venv/bin/python"
