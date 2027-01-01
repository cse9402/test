#!/usr/bin/env python3
"""대본(JSON) → 완성 영상(MP4)·자막(SRT)·썸네일·업로드 문구.

  .venv/bin/python make.py scripts/01-*.json            임시 목소리로 제작
  .venv/bin/python make.py --voice 내목소리 scripts/*.json   보이스박스의 내 목소리로 제작
  .venv/bin/python make.py --shots scripts/01-*.json     장면 점검 이미지만
"""
import argparse, hashlib, json, math, re, subprocess, sys, time, urllib.request
from pathlib import Path
import numpy as np, soundfile as sf

ROOT = Path(__file__).resolve().parent; SR = 44100
OUT = ROOT / "out"; CACHE = ROOT / "out" / ".voice"
say = lambda s: re.sub(r"\[\[(.*?)\|(.*?)\]\]", r"\2", s)   # 읽는 말
cap = lambda s: re.sub(r"\[\[(.*?)\|(.*?)\]\]", r"\1", s)   # 화면 자막

# ── 목소리 ──
class Temp:
    key = "temp-F1-95"
    def __init__(s):
        from supertonic import TTS
        s.t = TTS(auto_download=True); s.st = s.t.get_voice_style(voice_name="F1")
    def __call__(s, text, f):
        w, _ = s.t.synthesize(text, voice_style=s.st, lang="ko", speed=0.95); s.t.save_audio(w, str(f))
class Voicebox:
    """보이스박스 서버(REST)에 등록된 내 목소리 프로필을 사용한다."""
    def __init__(s, name, url="http://127.0.0.1:17493", size="1.7B"):
        s.u, s.size = url, size; P = [p for p in s.get("/profiles") if p["name"] == name]
        if not P: sys.exit(f"'{name}' 목소리가 없습니다. 먼저 voice.py로 녹음 파일을 등록하세요.")
        s.id = P[0]["id"]; s.key = f"vb-{s.id}-{size}"
    def get(s, p): return json.load(urllib.request.urlopen(s.u + p, timeout=60))
    def __call__(s, text, f):
        q = urllib.request.Request(s.u + "/generate/stream", json.dumps(dict(profile_id=s.id, text=text, language="ko", engine="qwen", model_size=s.size, seed=7)).encode(), {"content-type": "application/json"})
        Path(f).write_bytes(urllib.request.urlopen(q, timeout=1800).read())

def speak(v, text):
    CACHE.mkdir(parents=True, exist_ok=True); f = CACHE / (hashlib.sha1((v.key + text).encode()).hexdigest()[:20] + ".wav")
    if not f.exists():
        tmp = f.with_suffix(".tmp.wav"); v(text, tmp); tmp.rename(f)
    w, sr = sf.read(f, dtype="float32")
    if w.ndim > 1: w = w.mean(1)
    if sr != SR: w = np.interp(np.arange(0, len(w), sr / SR), np.arange(len(w)), w).astype("float32")
    e = np.abs(w) > .012; i = np.flatnonzero(e)                       # 앞뒤 무음 제거
    if len(i): w = w[max(0, i[0] - 900): i[-1] + 2600]
    r = np.sqrt(np.mean(w[np.abs(w) > .01] ** 2) + 1e-9); return w * min(.11 / r, 4)

def chunks(s, n=23):
    """자막을 한 줄 길이로 나눈다(쉼표·문장부호 우선)."""
    o = [""]
    for w in s.split():
        if o[-1] and (len(o[-1]) + 1 + len(w) > n or (re.search(r"[,.?!]['’”]?$", o[-1]) and len(o[-1]) >= 9)): o.append(w)
        else: o[-1] = (o[-1] + " " + w).strip()
    if len(o) > 1 and len(o[-1]) < 8 and len(o[-2]) + len(o[-1]) < n + 6: o[-2:] = [o[-2] + " " + o[-1]]
    return o

def timeline(sc, v):
    t, scenes, caps, clips = 0.0, [], [], []
    for i, s in enumerate(sc["scenes"]):
        st = t; L = []; t += .55 if s["s"] == "title" else (.12 if i == 0 else .1)
        for k, line in enumerate(s["say"]):
            if k: t += .34
            w = speak(v, say(line)); d = len(w) / SR; L.append(round(t - st, 3)); clips.append((t, w))
            C = chunks(cap(line)); W = [len(c.replace(" ", "")) + 1.2 for c in C]; a = t
            for c, q in zip(C, W): b = a + d * q / sum(W); caps.append(dict(a=round(a, 3), b=round(b, 3), text=c)); a = b
            t += d
        t += s.get("hold", {"title": .8, "key": .8, "end": 2.0}.get(s["s"], .5))
        scenes.append({**{k: x for k, x in s.items() if k != "say"}, "i": i, "start": round(st, 3), "dur": round(t - st, 3), "L": L})
    for a, b in zip(caps, caps[1:]): a["b"] = b["a"] if b["a"] - a["b"] < .5 else a["b"]   # 짧은 쉼에서는 자막 유지
    return dict(theme=sc["theme"], scenes=scenes, caps=caps, dur=round(t, 3)), clips

# ── 배경음악·효과음(직접 합성, 저작권 없음) ──
def mix(tl, clips, seed, f):
    n = int(tl["dur"] * SR) + SR // 2; v = np.zeros(n, "float32"); m = np.zeros(n, "float32"); rg = np.random.default_rng(seed)
    for t, w in clips: a = int(t * SR); w = w[: n - a]; v[a:a + len(w)] += w
    hz = lambda k: 220 * 2 ** (k / 12); CH = [[0, 3, 7, 10], [-4, 0, 3, 7], [3, 7, 10, 14], [-2, 2, 5, 9]] if seed % 2 else [[0, 4, 7, 11], [-3, 0, 4, 7], [5, 9, 12, 16], [-5, -1, 2, 7]]
    bar = 4.6; tt = np.arange(int(SR * (bar + 1.6))) / SR; env = np.minimum(1, tt / 1.3) * np.clip((bar + 1.6 - tt) / 1.6, 0, 1)
    for b in range(int(tl["dur"] / bar) + 1):
        c = CH[b % 4]; a = int(b * bar * SR); pad = sum(np.sin(2 * np.pi * hz(k - 12) * tt + j) + .35 * np.sin(4 * np.pi * hz(k - 12) * tt) for j, k in enumerate(c)) * env * .05
        m[a:a + len(pad)] += pad[: max(0, n - a)].astype("float32")
        for j in range(8):
            if rg.random() < .62:
                x = np.arange(int(SR * 1.5)) / SR; k = c[rg.integers(4)] + 12; p = np.sin(2 * np.pi * hz(k) * x) * np.exp(-x * 4.2) * .075; q = a + int(j * bar / 8 * SR); m[q:q + len(p)] += p[: max(0, n - q)].astype("float32")
    fx = np.zeros(n, "float32")
    for s in tl["scenes"]:
        a = int((s["start"] + .02) * SR)
        if s["s"] == "title": x = np.arange(int(.5 * SR)) / SR; w = np.convolve(rg.normal(size=len(x)), np.ones(40) / 40, "same") * np.sin(np.pi * x / .5) ** 2 * .22
        else: x = np.arange(int(.11 * SR)) / SR; w = np.sin(2 * np.pi * (420 + 2600 * x) * x) * np.exp(-x * 42) * .075
        fx[a:a + len(w)] += w[: max(0, n - a)].astype("float32")
    k = int(.25 * SR); e = np.convolve(np.abs(v)[::100], np.ones(k // 100) / (k // 100), "same"); duck = 1 - .45 * np.clip(np.interp(np.arange(n), np.arange(len(e)) * 100, e) / .05, 0, 1)
    fade = np.minimum(1, np.minimum(np.arange(n) / SR, np.arange(n)[::-1] / SR / 1.6)); y = v + m * duck * fade * .5 + fx; sf.write(f, np.clip(y, -.98, .98), SR)

ts = lambda x: f"{int(x // 3600):02}:{int(x // 60 % 60):02}:{int(x % 60):02},{int(x % 1 * 1000):03}"
def build(path, v, a):
    sc = json.loads(Path(path).read_text()); name = Path(path).stem; d = OUT / name; d.mkdir(parents=True, exist_ok=True); t0 = time.time()
    tl, clips = timeline(sc, v); tf = d / "timeline.json"; tf.write_text(json.dumps(tl, ensure_ascii=False))
    print(f"{name}: {tl['dur']:.0f}초, 장면 {len(tl['scenes'])}개, 음성 {time.time() - t0:.0f}초 걸림", flush=True)
    if a.shots: subprocess.run(["node", str(ROOT / "render.mjs"), str(tf), "-", "--shots", str(d / "shots")], check=True); return
    th = d / "thumb.json"; th.write_text(json.dumps(dict(theme=sc["theme"], caps=[], dur=1, scenes=[dict(s="thumb", i=0, start=0, dur=1, L=[0], zoom=0, **sc["thumb"])]), ensure_ascii=False))
    subprocess.run(["node", str(ROOT / "render.mjs"), str(th), str(OUT / f"{name}.jpg"), "--thumb"], check=True)
    mix(tl, clips, sum(map(ord, name)), d / "audio.wav")
    subprocess.run(["node", str(ROOT / "render.mjs"), str(tf), str(d / "silent.mp4")], check=True)
    mp4 = OUT / f"{name}.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(d / "silent.mp4"), "-i", str(d / "audio.wav"), "-c:v", "copy", "-af", "loudnorm=I=-15:TP=-1.5:LRA=9", "-ar", "48000", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", str(mp4)], check=True)
    (OUT / f"{name}.srt").write_text("\n".join(f"{i + 1}\n{ts(c['a'])} --> {ts(c['b'])}\n{c['text']}\n" for i, c in enumerate(tl["caps"])))
    ch = [(s["start"], s["text"].replace("\n", " ")) for s in tl["scenes"] if s["s"] == "title"]; ch = [(0, "시작")] + ch
    (OUT / f"{name}.txt").write_text(f"[제목]\n{sc['title']}\n\n[다른 제목 후보]\n" + "\n".join(sc.get("titles", [])) + f"\n\n[설명]\n{sc['desc']}\n\n[구간]\n" + "\n".join(f"{int(x // 60)}:{int(x % 60):02} {y}" for x, y in ch) + "\n\n[참고 연구]\n" + "\n".join("- " + s for s in sc["sources"]) + "\n\n본문 속 인물 이야기는 이해를 돕기 위한 가상의 예시입니다.\n이 영상의 내레이션은 AI 음성 합성으로 제작했습니다. 일반적인 심리 정보이며 진단이나 치료를 대신하지 않습니다.\n")
    print(f"  완성 {mp4.name} ({mp4.stat().st_size / 1e6:.1f}MB, 총 {time.time() - t0:.0f}초)", flush=True)

if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("scripts", nargs="+"); p.add_argument("--voice"); p.add_argument("--shots", action="store_true"); p.add_argument("--size", default="1.7B"); a = p.parse_args()
    v = Voicebox(a.voice, size=a.size) if a.voice else Temp()
    for s in a.scripts: build(s, v, a)
