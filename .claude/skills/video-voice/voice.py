"""자막 영상에 한국어 AI 음성을 넣습니다. 말이 끝나면 바로 다음 장면으로 넘어가도록 화면의 시간도 함께 줄입니다.
원래 영상과 제작 파일은 바꾸지 않습니다.

사용법: <setup.sh가 알려 준 python> voice.py <영상 폴더> [--speech-only] [--no-music]
대본: <영상 폴더>/src/voice.json
  voice 목소리(F1~F5, M1~M5) / pace 말 빠르기(1.5 기준, 그 이상은 받아쓰기 일치를 보고 정함) / lines 말할 문장(자막 순서와 개수가 같아야 함)
        또는 {"원래 자막": "말할 문장"}. 적지 않은 자막은 원래 문장을 그대로 읽습니다(시험 결과처럼 나중에 바뀌는 자막이 있는 영상용)
  read  {"연면적": "연 면적"}처럼 덜 또렷한 낱말의 읽는 방법. 자막 표기는 바뀌지 않습니다.
  scene_gap, tail 장면 사이와 마지막 여운(초). 적지 않으면 기본값
  sfx   효과음 [[원래 영상의 시각, 종류], ...] (content.js에 효과음 목록이 없는 영상만)
"""
import argparse, difflib, hashlib, json, os, re, shutil, subprocess, sys, tempfile, wave

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # 허용된 huggingface.co의 일반 내려받기 사용
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__)); SR = 48000; FPS = 30
GAP, SCENE_GAP, TAIL = .1, .18, .6; HOLD = 1.2    # 문장 사이, 장면 사이, 마지막 여운, 아직 빈 장면(초)
# 음성 모델의 사용 조건: 기계가 만든 음성임을 분명히 밝혀야 합니다. 화면 표시를 아래처럼 바꿉니다.
NOTES = [('AI로 만든 그림', '그림·음성 AI 제작'), ('화면의 그림은 AI로 만들었습니다.', '그림과 음성은 AI로 만들었습니다.')]


def content(src):
    js = ("global.window={};const M=require(process.argv[1]),C=M.caps?M:window.CONTENT;console.log(JSON.stringify({d:C.duration,sfx:C.sfx||null,"
          "cuts:(C.scenes||C.heads||[]).map(s=>s.at??s.from),caps:[...C.caps,C.lastVoice].filter(Boolean).map(c=>({from:c.from,text:c.text,pending:!!c.pending})),"
          "empty:(C.scenes||[]).filter(s=>s.pending&&!s.caps.length).map(s=>({from:s.at,text:'',pending:true,empty:true}))}))")
    return json.loads(subprocess.run(['node', '-e', js, os.path.join(src, 'content.js')], capture_output=True, text=True, check=True).stdout)


def spoken(t): return re.sub(r'\s+', ' ', re.sub(r'[‘’“”\'"「」]', '', t)).strip()
def plain(t): return re.sub(r'[^0-9A-Za-z가-힣]', '', t)
def same(a, b): return difflib.SequenceMatcher(None, plain(a), plain(re.sub(r'(?<=\d)\s*m\b', '미터', b))).ratio()
def resample(x, a, b): return x if a == b else np.interp(np.arange(int(len(x) * b / a)) * a / b, np.arange(len(x)), x)


def trim(x, sr):
    on = np.flatnonzero(np.abs(x) > .01)
    return x[max(0, on[0] - int(.02 * sr)):on[-1] + int(.05 * sr)] if len(on) else x


def faster(x, sr, k):
    """음높이는 그대로 두고 빠르게 합니다. 음성 도구의 속도를 1.4 이상으로 올리면 말을 빼먹기 때문입니다."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr), '-ac', '1', '-i', '-', '-af', f'atempo={k}', '-f', 'f32le', '-'], input=x.astype('<f4').tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, '<f4')


def stamp(t):
    ms = round(t * 1000); return '%02d:%02d:%02d,%03d' % (ms // 3600000, ms // 60000 % 60, ms // 1000 % 60, ms % 1000)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('project'); ap.add_argument('--speech-only', action='store_true'); ap.add_argument('--no-music', action='store_true')
    a = ap.parse_args(); project = os.path.abspath(a.project); src = os.path.join(project, 'src'); C = content(src)
    conf = os.path.join(src, 'voice.json'); V = json.load(open(conf, encoding='utf-8')) if os.path.exists(conf) else {}
    caps = C['caps']; lines = V.get('lines') or {}; pace = V.get('pace', 1.5); scene_gap = V.get('scene_gap', SCENE_GAP); tail = V.get('tail', TAIL)
    if isinstance(lines, dict): lines = [lines.get(c['text'], c['text']) for c in caps]
    if len(lines) != len(caps):
        sys.exit(f'voice.json의 문장은 {len(lines)}개인데 자막은 {len(caps)}개입니다.')
    for c, l in zip(caps, lines): c['say'] = l
    caps = sorted(caps + C['empty'], key=lambda c: c['from'])

    from supertonic import TTS
    from faster_whisper import WhisperModel
    tts = TTS(auto_download=True); style = tts.get_voice_style(voice_name=V.get('voice', 'F1')); sr = tts.sample_rate
    asr = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); clips = []
    keep = os.path.expanduser('~/.cache/video-voice/clips'); os.makedirs(keep, exist_ok=True)   # 확인한 음성을 그대로 다시 씁니다.
    print('| 길이 | 일치 | 대본 | 받아쓰기 |\n|---|---|---|---|')
    for c in caps:
        if c['pending']:
            clips.append((np.zeros(int(sr * HOLD)), 1)); continue
        line = c['say']; best = None
        for o, n in V.get('read', {}).items(): line = line.replace(o, n)
        saved = os.path.join(keep, hashlib.sha1(f"{V.get('voice', 'F1')}|{pace}|{spoken(line)}".encode()).hexdigest() + '.npz')
        if os.path.exists(saved):
            z = np.load(saved); best = (z['x'], float(z['r']), str(z['heard'])); clips.append(best[:2])
            print(f'| {len(best[0]) / sr:.1f}초 | {best[1]:.0%} | {spoken(line)} | {best[2]} |', flush=True); continue
        for _ in range(3):   # 만들 때마다 조금씩 다르므로 가장 또렷한 것을 씁니다.
            wav, _d = tts.synthesize(spoken(line), voice_style=style, lang='ko', total_steps=10, speed=1.05)
            x = faster(trim(np.asarray(wav, 'f4').squeeze(), sr), sr, pace)
            heard = ' '.join(s.text.strip() for s in asr.transcribe(resample(x, sr, 16000).astype('f4'), language='ko', beam_size=5)[0])
            r = max(same(spoken(line), heard), same(spoken(c['say']), heard))
            if not best or r > best[1]: best = (x, r, heard)
            if r >= .96: break
        clips.append(best[:2]); np.savez(saved, x=best[0], r=best[1], heard=best[2]); print(f'| {len(best[0]) / sr:.1f}초 | {best[1]:.0%} | {spoken(line)} | {best[2]} |', flush=True)

    # 새 시간표: 문장이 끝나면 바로 다음 문장. 원래 시각과 새 시각을 짝지어 화면도 같은 비율로 빨라집니다.
    starts = [c['from'] for c in caps]; ends = starts[1:] + [C['d']]; old, new, t = [0.0], [0.0], 0.05
    for i, (x, _) in enumerate(clips):
        cut = any(abs(k - ends[i]) < .45 for k in C['cuts']); last = i == len(clips) - 1
        if i: old.append(starts[i]); new.append(t)
        t += max(len(x) / sr + (tail if last else scene_gap if cut else GAP), (ends[i] - starts[i]) / 2.9)   # 화면이 2.9배보다 빨라지지 않게
    old.append(C['d']); new.append(t); total = round(t * FPS) / FPS; at = [.05] + new[1:-1]
    voice = np.zeros(int(SR * total) + SR)
    for (x, _), s in zip(clips, at):
        y = resample(x, sr, SR); i = int(s * SR); voice[i:i + len(y)] += y / (np.abs(y).max() or 1) * .8
    voice = voice[:int(SR * total)]; talk = sum(len(x) / sr for (x, _), c in zip(clips, caps) if not c['pending']); low = sum(r < .85 for _, r in clips)
    print(f"\n길이 {C['d']:.1f}초 → {total:.1f}초, 말하는 시간 비율 {talk / total:.0%}, 초당 {sum(len(plain(spoken(c['say']))) for c in caps if not c['pending']) / talk:.1f}글자, 일치 85% 미만 {low}개")
    if a.speech_only: return

    work = tempfile.mkdtemp(prefix='.voice-', dir=os.path.dirname(project))   # 글꼴의 상대 경로가 맞도록 옆 폴더에 둡니다.
    try:
        W = os.path.join(work, 'src'); shutil.copytree(src, W); changed = 0
        for name in ('content.js', 'scene.js'):
            p = os.path.join(W, name); s = open(p, encoding='utf-8').read()
            for o, n in NOTES: changed += s.count(o); s = s.replace(o, n)
            if name == 'content.js':
                new_caps = json.dumps([{'text': l, 'to': e} for l, e in ((c['say'], e) for c, e in zip(caps, ends) if not c.get('empty'))], ensure_ascii=False)
                s += '\n;(()=>{const C=window.CONTENT,L=[...C.caps,C.lastVoice].filter(Boolean);' + new_caps + '.forEach((x,i)=>Object.assign(L[i],x));})();\n'
            open(p, 'w', encoding='utf-8').write(s)
        if not changed: sys.exit('AI 표시 문구를 찾지 못했습니다. 음성도 AI로 만들었다는 표시가 있어야 합니다.')
        n = round(total * FPS); wide = '1920px;height:1080' in open(os.path.join(W, 'index.html'), encoding='utf-8').read().replace(' ', '') or C['d'] > 180
        times = os.path.join(work, 't.json'); json.dump({'w': 1920 if wide else 1080, 'h': 1080 if wide else 1920, 't': [float(np.interp(f / FPS, new, old)) for f in range(n)]}, open(times, 'w'))
        events = [[float(np.interp(s, old, new)), k] for s, k in (V.get('sfx') or C['sfx'] or [])]
        json.dump({'duration': total, 'events': events}, open(os.path.join(work, 's.json'), 'w'))
        fr = os.path.join(work, 'f'); ps = [subprocess.Popen(['node', os.path.join(HERE, 'shoot.js'), os.path.join(W, 'index.html'), times, fr, str(n * i // 4), str(n * (i + 1) // 4)]) for i in range(4)]
        subprocess.run([sys.executable, os.path.join(HERE, 'sound.py'), os.path.join(work, 's.json'), os.path.join(work, 'fx.wav'), os.path.join(work, 'bg.wav')], check=True)
        if any([p.wait() for p in ps]): sys.exit('화면을 찍지 못했습니다.')
        with wave.open(os.path.join(work, 'v.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((voice * 32767).astype('<i2').tobytes())
        ready = os.path.exists(os.path.join(project, 'out', 'video.mp4')); name = 'video-voice' if ready else 'preview-voice'; out = os.path.join(project, 'out', name + '.mp4')
        music = '0' if a.no_music else '1'
        mix = (f"[1:a]loudnorm=I=-16:TP=-2:LRA=7,aresample=48000,asplit=2[v][k];[3:a]loudnorm=I=-27:TP=-6,aresample=48000,volume={music}[m];"
               "[m][k]sidechaincompress=threshold=0.03:ratio=3:attack=20:release=250[b];[2:a]volume=0.7[e];[v][b][e]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.85[a]")
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(fr, '%05d.jpg'), '-i', os.path.join(work, 'v.wav'), '-i', os.path.join(work, 'fx.wav'), '-i', os.path.join(work, 'bg.wav'),
                        '-filter_complex', '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[p];' + mix, '-map', '[p]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16',
                        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-t', str(total), '-movflags', '+faststart', out], check=True)
        srt = ''.join(f"{i + 1}\n{stamp(s)} --> {stamp(e)}\n{l}\n\n" for i, (s, e, l) in enumerate((s, e, c['say']) for s, e, c in zip(at, at[1:] + [total], caps) if not c['pending']))
        open(os.path.join(project, 'out', name + '.srt'), 'w', encoding='utf-8').write(srt); print('완료:', out)
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
