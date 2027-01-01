#!/usr/bin/env python3
"""녹음 파일 → 보이스박스에 '내 목소리' 등록.
  .venv/bin/python voice.py 녹음.m4a [--name 내목소리]
2분쯤 자유롭게 말한 파일에서 가장 깨끗한 15~25초를 골라 쓴다. 본인 목소리이거나 본인에게 허락받은 목소리만 등록한다.
녹음과 목소리 정보는 voice/ 와 보이스박스 안에만 저장되고 저장소(GitHub)에는 올라가지 않는다."""
import argparse, json, subprocess, sys, time, uuid, urllib.request, urllib.error
from pathlib import Path
import numpy as np, soundfile as sf
ROOT = Path(__file__).resolve().parent; U = "http://127.0.0.1:17493"; SR = 24000
p = argparse.ArgumentParser(); p.add_argument("audio"); p.add_argument("--name", default="내목소리"); p.add_argument("--whisper", default="small"); a = p.parse_args()

def post(path, fields=None, file=None, js=None):
    if js is not None: body, ct = json.dumps(js).encode(), "application/json"
    else:
        b = uuid.uuid4().hex; body = b"".join(f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items())
        body += f'--{b}\r\nContent-Disposition: form-data; name="file"; filename="a.wav"\r\nContent-Type: audio/wav\r\n\r\n'.encode() + Path(file).read_bytes() + f"\r\n--{b}--\r\n".encode(); ct = f"multipart/form-data; boundary={b}"
    r = urllib.request.urlopen(urllib.request.Request(U + path, body, {"content-type": ct}), timeout=1800); return r.status, r.read()

V = ROOT / "voice"; V.mkdir(exist_ok=True); full = V / "clean.wav"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", a.audio, "-vn", "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70,afftdn=nf=-28,loudnorm=I=-18:TP=-2", "-ar", str(SR), str(full)], check=True)
w, _ = sf.read(full, dtype="float32"); dur = len(w) / SR
if dur < 8: sys.exit(f"녹음이 {dur:.0f}초로 너무 짧습니다. 30초 이상(권장 2분) 녹음해 주세요.")
# 0.05초 단위 크기 → 말/쉼 구분 → 쉼에서 시작하고 끝나는 15~25초 구간 가운데 잡음이 가장 적은 곳
h = SR // 20; e = np.array([np.sqrt(np.mean(w[i:i + h] ** 2)) for i in range(0, len(w) - h, h)]) + 1e-6; db = 20 * np.log10(e); noise, loud = np.percentile(db, 8), np.percentile(db, 80); th = max(noise + 8, loud - 26)
q = db < th; cuts = [0]; i = 0
while i < len(q):
    if q[i]:
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i >= 5: cuts.append((i + j) // 2)
        i = j
    else: i += 1
cuts.append(len(q) - 1); best = None
lo, hi = (15, 25) if dur > 18 else (dur * .6, 29)
for x in cuts:
    for y in cuts:
        if lo <= (y - x) / 20 <= hi:
            s = db[x:y]; sp = (s > th).mean(); clip = (np.abs(w[x * h:y * h]) > .97).mean(); sc = sp * 20 + (np.percentile(s, 80) - np.percentile(s, 5)) * .5 - np.std(s[s > th]) - clip * 5000
            if best is None or sc > best[0]: best = (sc, x, y)
if best is None: n = int(min(len(w), 20 * SR)); best = (0, 0, n // h)
ref = V / "ref.wav"; seg = w[best[1] * h: best[2] * h]; sf.write(ref, seg, SR)
print(f"녹음 {dur:.0f}초 중 {best[1] / 20:.1f}~{best[2] / 20:.1f}초 구간 사용 · 소음 여유 {loud - noise:.0f}dB" + ("  ※ 주변 소음이 커서 조용한 곳에서 다시 녹음하면 더 좋아집니다" if loud - noise < 25 else ""))
for _ in range(240):   # 처음에는 받아쓰기 모델을 내려받는 시간이 필요하다
    try: st, r = post("/transcribe", dict(language="ko", model=a.whisper), ref)
    except urllib.error.HTTPError as x: sys.exit(f"받아쓰기 실패: {x.read().decode()[:300]}")
    if st == 200: break
    time.sleep(5)
text = json.loads(r)["text"].strip(); (V / "ref.txt").write_text(text); print("받아쓴 내용:", text)
for o in json.load(urllib.request.urlopen(U + "/profiles")):
    if o["name"] == a.name: urllib.request.urlopen(urllib.request.Request(f"{U}/profiles/{o['id']}", method="DELETE"))
pid = json.loads(post("/profiles", js=dict(name=a.name, language="ko", default_engine="qwen"))[1])["id"]
post(f"/profiles/{pid}/samples", dict(reference_text=text), ref); print(f"'{a.name}' 등록 완료 → make.py --voice {a.name}")
