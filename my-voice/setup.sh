#!/usr/bin/env bash
# 처음 한 번만 실행: 프로그램과 음성 모델(약 6GB)을 내려받는다 (huggingface.co, us.aws.cdn.hf.co 접속 필요)
set -euo pipefail; cd "$(dirname "$0")"
command -v ffmpeg >/dev/null || { echo "ffmpeg가 필요합니다."; exit 1; }
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -c "import qwen_tts" 2>/dev/null || .venv/bin/pip install -q torch torchaudio "qwen-tts==0.1.1" soundfile numpy
.venv/bin/python download.py "${SIZE:-1.7B}"
echo "준비 완료"
