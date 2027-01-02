#!/usr/bin/env python3
"""내 목소리로 대본을 읽어 주는 도구. 본인 목소리이거나 본인에게 허락받은 목소리만 등록한다.
  .venv/bin/python myvoice.py register 녹음.m4a          목소리 등록
  .venv/bin/python myvoice.py speak 대본.md              음성(mp3)과 자막(srt) 만들기
  .venv/bin/python myvoice.py speak 대본.md --redo 3,7   마음에 안 드는 문장만 다시 만들기
  .venv/bin/python myvoice.py speak 대본.md --video 화면.mp4   영상에 바로 입히기"""
import argparse, difflib, hashlib, json, os, re, subprocess, sys, time
from pathlib import Path
import numpy as np, soundfile as sf
import script
os.environ.update(HF_HUB_OFFLINE="1", TRANSFORMERS_OFFLINE="1")   # 내려받은 모델만 쓴다. 목소리를 밖으로 보내지 않는다
ROOT = Path(__file__).resolve().parent; VOICE = ROOT / "voice"; MODELS = ROOT / "models"; SR = 24000
NUM = dict(한=1, 두=2, 세=3, 네=4, 다섯=5, 여섯=6, 일곱=7, 여덟=8, 아홉=9, 열=10, 백=100, 이백=200, 삼백=300)
def norm(s):
    """비교용 글자: '열 건'과 '10건', '엑셀'과 'Excel'처럼 적는 법만 다른 말을 같게 본다."""
    s = re.sub(r"(?<![가-힣])(" + "|".join(sorted(NUM, key=len, reverse=True)) + r")\s?(?=(개|건|명|가지|장|번|줄|시|달|쪽|단계|문장)(?![가-힣]*습니다))", lambda m: str(NUM[m[1]]), s.replace("%", "퍼센트").replace("Excel", "엑셀"))
    return re.sub(r"[^가-힣0-9a-zA-Z]", "", s).lower()
digits = lambda s: re.findall(r"\d+", norm(s))
like = lambda a, b: difflib.SequenceMatcher(None, norm(a), norm(b), autojunk=False).ratio()
def ff(*a): subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, a)], check=True)
def length(f): return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)], capture_output=True, text=True, check=True).stdout)
def db(w, h=SR // 20): return 20 * np.log10(np.array([np.sqrt(np.mean(w[i:i + h] ** 2)) for i in range(0, max(1, len(w) - h), h)]) + 1e-6)

class Ear:
    """받아쓰기: 녹음 내용을 알아내고, 만든 음성이 대본과 같은지 확인한다."""
    def __init__(s):
        from transformers import WhisperForConditionalGeneration as M, WhisperProcessor as P
        s.p = P.from_pretrained(MODELS / "whisper-small"); s.m = M.from_pretrained(MODELS / "whisper-small").eval()
    def hear(s, w):
        import torch, torchaudio
        x = torchaudio.functional.resample(torch.tensor(w, dtype=torch.float32), SR, 16000).numpy()
        with torch.inference_mode(): i = s.m.generate(s.p(x, sampling_rate=16000, return_tensors="pt").input_features, language="ko", task="transcribe", max_new_tokens=220)
        return s.p.batch_decode(i, skip_special_tokens=True)[0].strip()

class Mouth:
    """등록한 목소리로 말하기 (Qwen3-TTS)."""
    def __init__(s, voice, size):
        import torch; from qwen_tts import Qwen3TTSModel
        gpu = torch.cuda.is_available(); s.torch = torch; c = Path("/proc/cpuinfo"); light = gpu or (c.exists() and re.search("amx_bf16|avx512_bf16", c.read_text()))   # 지원하는 CPU에서는 가벼운 숫자 형식으로 더 빨리 만든다
        s.m = Qwen3TTSModel.from_pretrained(str(MODELS / f"Qwen3-TTS-12Hz-{size}-Base"), device_map="cuda:0" if gpu else "cpu", dtype=torch.bfloat16 if light else torch.float32)
        w, sr = sf.read(voice / "ref.wav", dtype="float32"); s.v = s.m.create_voice_clone_prompt(ref_audio=(w, sr), ref_text=(voice / "ref.txt").read_text().strip())
    def say(s, texts, seed):
        """여러 문장을 한꺼번에 만든다. 하나씩 만드는 것보다 빠르다."""
        s.torch.manual_seed(seed); W, sr = s.m.generate_voice_clone(text=texts, language=["Korean"] * len(texts), voice_clone_prompt=s.v, max_new_tokens=int(60 + max(map(len, texts)) * 5))
        assert sr == SR; return [np.asarray(w, np.float32) for w in W]

def register(a):
    V = VOICE / a.name; V.mkdir(parents=True, exist_ok=True); full = V / "clean.wav"
    ff("-i", a.audio, "-vn", "-ac", 1, "-ar", SR, full); d = db(sf.read(full, dtype="float32")[0]); room = np.percentile(d, 80) - np.percentile(d, 8)   # 주변 소음은 다듬기 전 녹음에서 잰다
    ff("-i", a.audio, "-vn", "-ac", 1, "-ar", SR, "-af", "highpass=f=70,afftdn=nf=-28,loudnorm=I=-18:TP=-2", "-ar", SR, full)
    w, _ = sf.read(full, dtype="float32"); d = db(w); loud, noise = np.percentile(d, 80), np.percentile(d, 8); th = max(noise + 8, loud - 26); on = np.where(d > th)[0]
    if len(on) < 100: sys.exit(f"말소리가 {len(on) / 20:.0f}초뿐입니다. 15초 이상 녹음해 주세요.")
    h = SR // 20; w = w[max(0, on[0] * h - h * 3):(on[-1] + 1) * h + h * 5]; d = db(w); ear = Ear()
    passage = " ".join((ROOT / "녹음문장.txt").read_text().split()); text = None
    if len(w) / SR <= 40 and like(ear.hear(w[:SR * 30]), passage) > .85: text = passage; x = w
    else:   # 자유롭게 말한 녹음: 쉬는 곳에서 시작하고 끝나는 10~22초 가운데 가장 고른 구간을 쓴다
        q = d < th; cut = [0] + [i for i in range(4, len(q) - 4) if q[i - 3:i + 4].all() and not q[i - 4:i + 5].all()] + [len(d)]; best = None
        for i in cut:
            for j in cut:
                if 200 <= j - i <= 440:
                    s = d[i:j]; v = s[s > th]; c = (s > th).mean() * 20 - np.std(v) - (np.abs(w[i * h:j * h]) > .97).mean() * 5000
                    if best is None or c > best[0]: best = (c, i, j)
        x = w[best[1] * h:best[2] * h] if best else w[:20 * SR]; text = ear.hear(x)
    sf.write(V / "ref.wav", np.concatenate([x, np.zeros(SR // 2, np.float32)]), SR); (V / "ref.txt").write_text(text)
    print(f"'{a.name}' 등록 완료. {len(x) / SR:.0f}초를 사용했습니다.\n받아쓴 내용: {text}\n이 내용이 실제로 한 말과 다르면 {V / 'ref.txt'} 를 고치세요. 음질이 좋아집니다.")
    if room < 25: print("주변 소음이 큰 편입니다. 조용한 방에서 다시 녹음하면 더 좋아집니다.")

def trim(w):
    d = db(w, 240); on = np.where(d > max(-45, d.max() - 38))[0]
    if not len(on): return w
    y = w[max(0, on[0] * 240 - 480):(on[-1] + 1) * 240 + 1920].copy(); f = 240; y[:f] *= np.linspace(0, 1, f); y[-f * 4:] *= np.linspace(1, 0, f * 4)
    v = np.abs(y) > .02; return y / max(1e-4, np.sqrt(np.mean(y[v] ** 2))) * .11 if v.any() else y

def speak(a):
    V = VOICE / a.name
    if not (V / "ref.wav").exists(): sys.exit(f"'{a.name}' 목소리가 없습니다. 먼저 register로 녹음 파일을 등록하세요.")
    skip = []; R = script.read(Path(a.script).read_text(), skip)
    if not R: sys.exit("읽을 문장을 찾지 못했습니다.")
    D = [l.split("=", 1) for l in (ROOT / "발음.txt").read_text().splitlines() if "=" in l and not l.startswith("#")]
    for r in R:
        for k, v in D: r["say"] = re.sub(rf"(?<![A-Za-z가-힣]){re.escape(k)}(?![A-Za-z])", v.strip(), r["say"])
    if a.limit: R = R[:a.limit]
    out = Path(a.out) if a.out else ROOT / "out" / Path(a.script).stem; C = out / "문장"; C.mkdir(parents=True, exist_ok=True)
    K = json.loads((C / "기록.json").read_text()) if (C / "기록.json").exists() else {}; redo = {int(x) for x in a.redo.split(",") if x} if a.redo else set()
    me = hashlib.sha1((V / "ref.wav").read_bytes() + (V / "ref.txt").read_bytes() + a.size.encode()).hexdigest()[:8]; mouth = ear = None; t0 = time.time(); made = 0
    todo = {}
    for n, r in enumerate(R, 1):
        r["key"] = hashlib.sha1((me + r["say"]).encode()).hexdigest()[:12]
        if n in redo or r["key"] not in K or not (C / f"{r['key']}.wav").exists(): todo.setdefault(r["key"], (n, r))
    todo = list(todo.values()); G = []
    for i in range(0, len(todo), 24): w = sorted(todo[i:i + 24], key=lambda x: len(x[1]["say"])); G += [w[j:j + 6] for j in range(0, len(w), 6)]   # 길이가 비슷한 문장끼리 묶는다
    for g in G:
        if mouth is None: mouth, ear = Mouth(V, a.size), Ear()
        best = {}; left = g; base = max(K.get(r["key"], {}).get("take", 0) for _, r in g)
        for i in range(3):   # 대본과 다르게 들리면 두 번까지 다시 만든다
            for (n, r), w in zip(left, mouth.say([r["say"] for _, r in left], 1000 + base + i)):
                w = trim(w); h = ear.hear(w); pace = len(norm(r["say"])) / (len(w) / SR); q = max(like(h, r["say"]), like(h, r["text"])) - (.3 if not 2.5 < pace < 11 else 0)
                if digits(h) not in (digits(r["text"]), digits(r["say"])): q = min(q, .85)   # 숫자가 다르게 들리면 반드시 다시 만든다
                if n not in best or q > best[n][0]: best[n] = (q, w, h)
            left = [x for x in left if best[x[0]][0] < .9]
            if not left: break
        for n, r in g: q, w, h = best[n]; sf.write(C / f"{r['key']}.wav", w, SR); K[r["key"]] = dict(take=base + 3, score=round(q, 2), heard=h); made += 1
        (C / "기록.json").write_text(json.dumps(K, ensure_ascii=False, indent=0)); e = (time.time() - t0) / 60; print(f"{made}/{len(todo)} 문장 완성, {e:.0f}분 지남, {e / made * (len(todo) - made):.0f}분쯤 남음", flush=True)
    t = 0.0; Y = []; late = []
    for n, r in enumerate(R, 1):
        w, _ = sf.read(C / f"{r['key']}.wav", dtype="float32")
        if a.speed != 1:
            p = out / ".속도.wav"; ff("-i", C / f"{r['key']}.wav", "-af", f"atempo={a.speed}", "-ar", SR, p); w, _ = sf.read(p, dtype="float32"); p.unlink()
        if r["at"] is not None and a.video:
            if t > r["at"] + .5: late.append(f"{r['at'] // 60}:{r['at'] % 60:02d} 구간이 {t - r['at']:.0f}초 늦게 시작합니다.")
            t = max(t, r["at"])
        elif r["at"] is not None and n > 1: t += .8 / a.speed
        r["start"], r["end"] = t, t + len(w) / SR; Y.append(w); t = r["end"] + r["gap"] / a.speed
    y = np.zeros(int((t + .5) * SR), np.float32)
    for r, w in zip(R, Y): i = int(r["start"] * SR); y[i:i + len(w)] += w
    raw = out / ".전체.wav"; sf.write(raw, y, SR); ff("-i", raw, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", 48000, "-b:a", "192k", out / "해설.mp3"); raw.unlink()
    (out / "자막.srt").write_text(srt(R)); bad = [f"{n}번 {r['text']}\n   들린 말: {K[r['key']]['heard']}" for n, r in enumerate(R, 1) if K[r["key"]]["score"] < .9]
    (out / "확인.txt").write_text("\n".join([f"문장 {len(R)}개, 길이 {int(t // 60)}분 {int(t % 60)}초", "", "[직접 들어 볼 문장]", *(bad or ["없음"]), "", "[시각이 밀린 구간]", *(late or ["없음"]), "", "[대본에 있지만 읽지 않은 줄]", *(skip or ["없음"]), "", "[문장 번호]", *(f"{n}. {int(r['start'] // 60)}:{int(r['start'] % 60):02d} {r['text']}" for n, r in enumerate(R, 1))]))
    if a.video: dub(a, out, t)
    print(f"완성: {out}\n새로 만든 문장 {made}개, 길이 {int(t // 60)}분 {int(t % 60)}초, 직접 들어 볼 문장 {len(bad)}개, 읽지 않은 줄 {len(skip)}개"); [print(x) for x in late]

def srt(R, most=34):
    f = lambda t: f"{int(t // 3600):02d}:{int(t // 60 % 60):02d}:{int(t % 60):02d},{int(t % 1 * 1000):03d}"; out = []
    for r in R:
        c = [""]
        for w in r["text"].split():
            if c[-1] and len(c[-1]) + 1 + len(w) > most: c.append(w)
            else: c[-1] = (c[-1] + " " + w).strip()
        if len(c) > 1 and len(c[-1]) < 8: p = (c[-2] + " " + c[-1]).split(); k = len(p) // 2 + 1; c[-2:] = [" ".join(p[:k]), " ".join(p[k:])]
        t = r["start"]; n = sum(map(len, c))
        for x in c: e = t + (r["end"] - r["start"]) * len(x) / n; out.append(f"{len(out) + 1}\n{f(t)} --> {f(e)}\n{x}\n"); t = e
    return "\n".join(out)

def dub(a, out, t):
    """영상에 해설을 입힌다. 해설이 더 길면 마지막 화면을 멈춰 둔다."""
    more = max(0, t + .3 - length(a.video)); has = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", a.video], capture_output=True, text=True).stdout.strip()
    au = f"[0:a]volume={a.keep}[b];[1:a]apad[n];[b][n]amix=inputs=2:duration=longest:normalize=0[a]" if a.keep and has else "[1:a]apad[a]"
    v = ["-filter_complex", f"[0:v]tpad=stop_mode=clone:stop_duration={more:.2f}[v];{au}", "-map", "[v]", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", "-pix_fmt", "yuv420p"] if more else ["-filter_complex", au, "-map", "0:v", "-c:v", "copy"]
    ff("-i", a.video, "-i", out / "해설.mp3", *v, "-map", "[a]", "-c:a", "aac", "-b:a", "192k", "-t", f"{length(a.video) + more:.2f}", "-movflags", "+faststart", out / "영상.mp4")
    if more: print(f"해설이 영상보다 {more:.0f}초 길어 마지막 화면을 멈춰 두었습니다.")

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); s = p.add_subparsers(dest="do", required=True)
    r = s.add_parser("register"); r.add_argument("audio"); r.add_argument("--name", default="내목소리")
    k = s.add_parser("speak"); k.add_argument("script"); k.add_argument("--name", default="내목소리"); k.add_argument("--redo"); k.add_argument("--limit", type=int, help="앞에서부터 이만큼만 시험 제작")
    k.add_argument("--speed", type=float, default=1.0); k.add_argument("--video"); k.add_argument("--keep", type=float, default=0, help="영상의 원래 소리 크기(0~1)"); k.add_argument("--out"); k.add_argument("--size", default=os.environ.get("SIZE", "1.7B"), choices=["0.6B", "1.7B"])
    a = p.parse_args(); register(a) if a.do == "register" else speak(a)
