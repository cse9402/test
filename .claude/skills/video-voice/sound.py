"""효과음과 배경음악을 직접 합성합니다(외부 음원 없음). 사용법: sound.py <입력.json> <효과음.wav> <배경음악.wav>"""
import json, sys, wave
import numpy as np
d = json.load(open(sys.argv[1])); SR = 48000; rng = np.random.default_rng(7); N = int(SR * d['duration'])
def put(mix, t, x, g):
    i = int(t * SR); n = min(len(x), len(mix) - i)
    if n > 0: mix[i:i + n] += x[:n] * g
def env(n, k, a=.003): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-k * t)
def noise(n, w): return np.convolve(rng.standard_normal(n), np.ones(w) / w, 'same')
def tone(f0, f1, s, k): n = int(s * SR); t = np.arange(n) / SR; f = f1 + (f0 - f1) * np.exp(-t * 40); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, k)
def slide(s=.35): n = int(s * SR); return noise(n, 24) * np.sin(np.pi * np.arange(n) / n) ** 2
def save(path, mix):
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -.9, .9) * 32767).astype('<i2').tobytes())
fx = np.zeros(N)
for t, k in d['events']:
    if k == 'pop': put(fx, t, tone(420, 760, .16, 32), .22)
    elif k == 'low': put(fx, t, tone(240, 120, .28, 20), .28)
    elif k == 'slide': put(fx, t, slide(), .3)
    elif k == 'ok': put(fx, t, tone(660, 660, .3, 12), .12); put(fx, t + .1, tone(880, 880, .5, 9), .12)
    elif k == 'type':
        for i in range(8): n = int(.035 * SR); put(fx, t + i * .08 + rng.uniform(-.01, .01), noise(n, 5) * env(n, 160), rng.uniform(.16, .24))
    else: raise SystemExit('알 수 없는 효과음: ' + k)
save(sys.argv[2], fx)
# 배경음악: 마림바 느낌의 짧은 음과 약한 박자. 말소리를 가리지 않게 낮은 소리로만 씁니다.
beat = 60 / 116; bg = np.zeros(N); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pluck(m, s=.5): n = int(s * SR); t = np.arange(n) / SR; f = hz(m); return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-30 * t)) * env(n, 9)
CH = [(60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)]; PAT = [0, None, 1, 2, None, 1, 2, None]; bar = 0
while bar * 4 * beat < d['duration']:
    c = CH[bar % 4]; t0 = bar * 4 * beat; put(bg, t0, pluck(c[0] - 12, .9), .5); put(bg, t0 + 2.5 * beat, pluck(c[0] - 12, .5), .35)
    for i, p in enumerate(PAT):
        if p is not None: put(bg, t0 + i * beat / 2, pluck(c[p] + 12), .32)
    for b in range(4):
        put(bg, t0 + b * beat, tone(120, 55, .18, 24), .45 if b % 2 == 0 else .2); n = int(.05 * SR); x = np.diff(rng.standard_normal(n + 1)); put(bg, t0 + (b + .5) * beat, x * env(n, 90), .05)
    bar += 1
f = np.minimum(1, np.minimum(np.arange(N) / (.2 * SR), (N - np.arange(N)) / (.8 * SR))); save(sys.argv[3], bg * f * .5)
