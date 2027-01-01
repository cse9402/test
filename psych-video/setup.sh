#!/usr/bin/env bash
# 처음 한 번만: 필요한 프로그램 설치 + 보이스박스 서버 실행
set -euo pipefail; cd "$(dirname "$0")"; export HF_HUB_DISABLE_XET=1 HF_HUB_DISABLE_TELEMETRY=1
VB="${VOICEBOX_DIR:-$HOME/jamiepine/voicebox}"
[ -d node_modules ] || npm i --silent
[ -x .venv/bin/python ] || { python3 -m venv .venv; .venv/bin/pip install -q numpy soundfile supertonic; }
if [ ! -d "$VB" ]; then mkdir -p "$(dirname "$VB")"; GIT_LFS_SKIP_SMUDGE=1 git clone -q --depth 1 https://github.com/jamiepine/voicebox "$VB"; fi
[ -x .vb/bin/python ] || { python3 -m venv .vb; .vb/bin/pip install -q torch torchaudio "qwen-tts>=0.1.1" "transformers<=4.57.6" fastapi "uvicorn[standard]" pydantic "sqlalchemy>=2" alembic accelerate huggingface_hub soundfile librosa fastmcp python-multipart httpx pyloudnorm pedalboard; }
.vb/bin/hf download Qwen/Qwen3-TTS-12Hz-1.7B-Base >/dev/null
if ! curl -sf -m 3 http://127.0.0.1:17493/health >/dev/null; then
  mkdir -p voice/voicebox; D="$PWD/voice/voicebox"; P="$PWD/.vb/bin/python"; L="$PWD/voice/server.log"
  # torch를 맨 먼저 불러와야 CPU 음성 생성에서 'unsupported scalarType' 오류가 나지 않는다
  (cd "$VB" && exec setsid "$P" -c "import torch, runpy; runpy.run_module('backend.main', run_name='__main__', alter_sys=True)" --host 127.0.0.1 --port 17493 --data-dir "$D") </dev/null >"$L" 2>&1 &
  for _ in $(seq 60); do curl -sf -m 3 http://127.0.0.1:17493/health >/dev/null && break; sleep 2; done
fi
curl -sf -m 5 http://127.0.0.1:17493/health >/dev/null && echo "준비 완료: 보이스박스 실행 중"
