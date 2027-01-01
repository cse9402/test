#!/usr/bin/env bash
# 음성 도구를 별도 폴더에 설치합니다. 이미 있으면 아무것도 하지 않습니다.
set -euo pipefail
V=${VOICE_ENV:-$HOME/.cache/video-voice}
[ -x "$V/bin/python" ] && "$V/bin/python" -c 'import supertonic, faster_whisper' 2>/dev/null && { echo "$V/bin/python"; exit 0; }
python3 -m venv "$V" && "$V/bin/pip" -q install --disable-pip-version-check supertonic==1.3.1 faster-whisper==1.2.1 numpy >&2
echo "$V/bin/python"
