#!/usr/bin/env bash
# 영상 전체를 다시 만듭니다. 필요한 것: node(playwright), python3(numpy), ffmpeg
# results.js가 비어 있으면 검토용(out/preview.mp4), 모두 채우면 완성본(out/video.mp4)과 자막(out/subtitle.srt)이 나옵니다.
set -euo pipefail
cd "$(dirname "$0")"; OUT=${OUT:-../out}; TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT; PY=${PYTHON:-python3}; mkdir -p "$OUT"
node subtitle.js "$TMP/subtitle.srt" "$TMP/sfx.json"; "$PY" sound.py "$TMP/sfx.json" "$TMP/sfx.wav"
DUR=$(node -p "require('./content.js').duration"); N=$(node -p "Math.round($DUR*30)"); READY=$(node -p "require('./content.js').ready")
if [ "$READY" = true ]; then NAME=video.mp4; cp "$TMP/subtitle.srt" "$OUT/subtitle.srt"; else NAME=preview.mp4; fi
pids=(); for i in 0 1 2 3; do node shot.js frames "$TMP/f" $((N*i/4)) $((N*(i+1)/4)) & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%05d.jpg" -i "$TMP/sfx.wav" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset fast -crf 17 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 160k -t "$DUR" -movflags +faststart "$OUT/$NAME"
echo "완료: $OUT/$NAME (${DUR}초)"
