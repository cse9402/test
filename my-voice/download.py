"""음성 모델 내려받기: 제작사가 Hugging Face에 올린 파일을 받고, 지문(SHA-256)이 원본과 같은지 대조한다."""
import hashlib, json, sys, time, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
M = Path(__file__).resolve().parent / "models"; H = "https://huggingface.co"
get = lambda u, **h: urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "my-voice", **h}), timeout=60)
def one(repo, f):
    p = M / repo.split("/")[1] / f["path"]; p.parent.mkdir(parents=True, exist_ok=True); t = p.with_name(p.name + ".받는중"); err = None
    if p.exists() and p.stat().st_size == f["size"]: return
    for k in range(6):   # 끊기면 받은 곳부터 이어 받는다
        n = t.stat().st_size if t.exists() else 0
        try:
            if n < f["size"]:
                with get(f"{H}/{repo}/resolve/main/{urllib.parse.quote(f['path'])}", **({"Range": f"bytes={n}-"} if n else {})) as r, open(t, "ab" if n and r.status == 206 else "wb") as o:
                    while b := r.read(1 << 20): o.write(b)
            if t.stat().st_size == f["size"]: break
        except OSError as e: err = e; time.sleep(2 ** k)
    else: raise SystemExit(f"받지 못했습니다: {f['path']} ({err})")
    if f.get("lfs"):
        h = hashlib.sha256()
        with open(t, "rb") as i:
            while b := i.read(1 << 22): h.update(b)
        if h.hexdigest() != f["lfs"]["oid"]: t.unlink(); raise SystemExit(f"원본과 다른 파일이라 지웠습니다: {f['path']}")
        print(f"받음 {repo} {f['path']} {f['size'] / 1e6:.0f}MB, 원본과 같음", flush=True)
    t.rename(p)
if __name__ == "__main__":
    R = ["openai/whisper-small", f"Qwen/Qwen3-TTS-12Hz-{sys.argv[1] if len(sys.argv) > 1 else '1.7B'}-Base"]
    F = [(r, f) for r in R for f in json.load(get(f"{H}/api/models/{r}/tree/main?recursive=true")) if f["type"] == "file" and f["path"].endswith((".json", ".txt", ".safetensors"))]
    with ThreadPoolExecutor(4) as x: list(x.map(lambda a: one(*a), F))
    print("모델 준비 완료")
