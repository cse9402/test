#!/bin/bash
# fin.sh <스타일>: 조각을 잇고 소리를 합쳐 업로드용(1080p)과 웹용(720p)을 만든다
S=${WORK:?작업 폴더를 WORK로 지정}
ls part??.mp4 | sed "s/.*/file '&'/" > list.txt; C="-colorspace bt709 -color_primaries bt709 -color_trc bt709"
I=$(ffmpeg -hide_banner -nostats -i $S/long/mix/$s.wav -af ebur128 -f null - 2>&1 | awk '/I:/{i=$2}END{print i}'); G=$(python3 -c "print(round(-14-($I),2))")
ffmpeg -v error -y -i $S/long/mix/$s.wav -af "volume=${G}dB,aresample=192000,alimiter=limit=0.82:attack=2:release=60:level=disabled,aresample=48000" -c:a aac -b:a 192k $O/$s.m4a
ffmpeg -v error -y -f concat -i list.txt -i $O/$s.m4a -map 0:v -map 1:a -vf "${VF}fps=24" -c:v libx264 -preset fast -crf ${2:-21} -maxrate 5M -bufsize 12M -pix_fmt yuv420p $C -c:a copy -movflags +faststart $O/$s.mp4
ffmpeg -v error -y -i $O/$s.mp4 -vf scale=720:-2:flags=lanczos -c:v libx264 -preset fast -crf 25 -maxrate 1100k -bufsize 4M -pix_fmt yuv420p $C -c:a aac -b:a 112k -movflags +faststart $O/web/$s.mp4
ls -la $O/$s.mp4 $O/web/$s.mp4 | awk '{printf "%s %.1fMB\n",$9,$5/1e6}'
