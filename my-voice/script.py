"""대본 읽기: 읽을 문장, 시작 시각, 자막과 발음을 나눈다. 음성 모델이 없어도 쓸 수 있다."""
import re
T = r"(\d{1,2}(?::\d{2}){1,2})"
sec = lambda s: sum(int(x) * 60 ** i for i, x in enumerate(reversed(s.split(":"))))
def plain(s):
    """화면에 보일 글자: 굵은 글씨·링크 표시를 지운다."""
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s.replace("\\~", "~")); return re.sub(r"[*`_#>]+", "", s).strip()
shown = lambda s: re.sub(r"\[\[([^|\]]+)\|[^\]]+\]\]", r"\1", s)
spoken = lambda s: re.sub(r"[‘’“”\"']", "", re.sub(r"\[\[[^|\]]+\|([^\]]+)\]\]", r"\1", s))
def split(p, most=90):
    """문단을 문장으로 나누고, 아주 짧은 문장은 다음 문장과 붙여 억양이 끊기지 않게 한다."""
    out = []
    for s in re.findall(r".+?[.?!]+[’”\"')]*(?=\s|$)|.+$", p):
        s = s.strip()
        if out and len(out[-1]) < 14 and len(out[-1]) + len(s) < most: out[-1] += " " + s
        elif s: out.append(s)
    return out
def read(text):
    """돌려주는 값: [{at: 구간 시작 초 또는 None, text, say, gap}]
    - '## 0:30~2:00 제목'처럼 시각이 있는 제목이 하나라도 있으면 그 구간의 문단만 읽는다(촬영 지시·부록 제외).
    - '[0:30]'만 적은 줄도 시작 시각으로 쓴다. '화면:'으로 시작하는 문단, 표, 목록, 코드 상자는 읽지 않는다."""
    lines = text.splitlines(); timed = any(re.match(r"#+\s*" + T, l) for l in lines); on = not timed; at = None; code = False; R = []
    for l in lines + [""]:
        l = l.strip()
        if l.startswith("```"): code = not code; continue
        if code or not l: continue
        h = re.match(r"#+\s*(.*)", l)
        if h:
            m = re.match(T, h[1]); on = bool(m) if timed else True; at = sec(m[1]) if m else at if not timed else None; continue
        m = re.fullmatch(r"\[" + T + r"\]", l)
        if m: at = sec(m[1]); continue
        p = plain(l)
        if not on or re.match(r"화면\s*:", p) or re.match(r"([-|+]|\d+[.)]\s|\*\s)", l): continue
        S = split(p)
        for i, s in enumerate(S): R.append(dict(at=at, text=shown(s), say=spoken(s), gap=.28 if i < len(S) - 1 else .65)); at = None
    return R
