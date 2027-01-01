#!/usr/bin/env bash
# 영상 전체를 다시 만듭니다. 필요한 것: node(playwright), python3(numpy), ffmpeg
set -euo pipefail
cd "$(dirname "$0")"; OUT=${OUT:-../out}; TMP=$(mktemp -d); PY=${PYTHON:-python3}; mkdir -p "$OUT"
node subtitle.js "$OUT/subtitle.srt" "$TMP/sfx.json"; "$PY" sound.py "$TMP/sfx.json" "$TMP/sfx.wav"
DUR=$(node -p "require('./content.js').duration"); N=$(node -p "Math.round($DUR*30)")
pids=(); for i in 0 1 2 3; do node shot.js frames "$TMP/f" $((N*i/4)) $((N*(i+1)/4)) & pids+=($!); done
for p in "${pids[@]}"; do wait "$p"; done; node shot.js cover "$OUT/thumbnail.png"
ffmpeg -y -loglevel error -framerate 30 -i "$TMP/f/%04d.jpg" -i "$TMP/sfx.wav" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
  -c:v libx264 -preset medium -crf 15 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a aac -b:a 160k -t "$DUR" -movflags +faststart "$OUT/video.mp4"
rm -rf "$TMP"; echo "완료: $OUT/video.mp4 (${DUR}초)"
