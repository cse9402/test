"""영상의 자막을 한국어 음성으로 읽어 음성판 영상을 만듭니다. 원래 영상과 제작 파일은 바꾸지 않습니다.

사용법: <setup.sh가 알려 준 python> voice.py <영상 폴더> [--voice F1] [--speech-only]
  --voice       목소리: F1~F5, M1~M5
  --speech-only 음성만 만들어 길이와 발음을 확인합니다(영상은 만들지 않음).
"""
import argparse, difflib, json, os, re, shutil, subprocess, sys, tempfile, wave

os.environ.setdefault('HF_HUB_DISABLE_XET', '1')  # 허용된 huggingface.co의 일반 내려받기 사용
import numpy as np

SR = 48000
# 음성 모델의 사용 조건: 기계가 만든 음성임을 분명히 밝혀야 합니다. 화면 표시를 아래처럼 바꿉니다.
NOTES = [('AI로 만든 그림', '그림·음성 AI 제작'), ('화면의 그림은 AI로 만들었습니다.', '그림과 음성은 AI로 만들었습니다.')]


def captions(src):
    js = "global.window={};const M=require(process.argv[1]),C=M.caps?M:window.CONTENT;console.log(JSON.stringify({d:C.duration,caps:[...C.caps,C.lastVoice].filter(Boolean).map(c=>({from:c.from,to:c.to,text:c.text,pending:!!c.pending}))}))"
    return json.loads(subprocess.run(['node', '-e', js, os.path.join(src, 'content.js')], capture_output=True, text=True, check=True).stdout)


def spoken(text):
    return re.sub(r'\s+', ' ', re.sub(r'[‘’“”\'"「」]', '', text)).strip()


def plain(text):
    return re.sub(r'[^0-9A-Za-z가-힣]', '', text)


def resample(x, a, b):
    return x if a == b else np.interp(np.arange(int(len(x) * b / a)) * a / b, np.arange(len(x)), x)


def trim(x, sr):
    on = np.flatnonzero(np.abs(x) > 0.01)
    return x[max(0, on[0] - int(.03 * sr)):on[-1] + int(.08 * sr)] if len(on) else x


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project'); ap.add_argument('--voice', default='F1'); ap.add_argument('--speech-only', action='store_true')
    a = ap.parse_args()
    project = os.path.abspath(a.project); src = os.path.join(project, 'src'); data = captions(src)
    caps = [c for c in data['caps'] if not c['pending']]

    from supertonic import TTS
    tts = TTS(auto_download=True); style = tts.get_voice_style(voice_name=a.voice); sr = tts.sample_rate
    track = np.zeros(int(SR * data['d'])); clips = []; late = []
    for i, c in enumerate(caps):
        room = (caps[i + 1]['from'] if i + 1 < len(caps) else data['d']) - c['from'] - .1
        for speed in (1.0, 1.08, 1.16, 1.24):
            wav, _ = tts.synthesize(spoken(c['text']), voice_style=style, lang='ko', total_steps=10, speed=speed)
            x = trim(np.asarray(wav, dtype='f4').squeeze(), sr); sec = len(x) / sr
            if sec <= room:
                break
        else:
            late.append((c['text'], sec, room))
        clips.append((c, x, sec, speed))
        y = resample(x, sr, SR); at = int(c['from'] * SR); n = min(len(y), len(track) - at); track[at:at + n] += y[:n]

    from faster_whisper import WhisperModel
    asr = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); check = []
    for c, x, sec, speed in clips:
        heard = ' '.join(s.text.strip() for s in asr.transcribe(resample(x, sr, 16000).astype('f4'), language='ko', beam_size=5)[0])
        check.append((difflib.SequenceMatcher(None, plain(spoken(c['text'])), plain(heard)).ratio(), c, heard, sec, speed))
    print('| 시각 | 길이 | 빠르기 | 일치 | 대본 | 받아쓰기 |\n|---|---|---|---|---|---|')
    for r, c, heard, sec, speed in check:
        print(f"| {c['from']:.1f} | {sec:.1f}초 | {speed} | {r:.0%} | {spoken(c['text'])} | {heard} |")
    low = [c for r, c, *_ in check if r < .9]
    print(f'\n문장 {len(check)}개, 일치 90% 미만 {len(low)}개, 시간 초과 {len(late)}개')
    for t, sec, room in late:
        print(f'시간 초과: {spoken(t)} ({sec:.1f}초, 자리 {room:.1f}초)')
    if late:
        sys.exit('자막 시간을 늘린 뒤 다시 실행하십시오. 영상은 만들지 않았습니다.')
    if a.speech_only:
        return

    # 표시 문구를 바꾼 복사본에서 화면을 다시 찍습니다. 글꼴 등의 상대 경로가 맞도록 옆 폴더에 둡니다.
    work = tempfile.mkdtemp(prefix='.voice-', dir=os.path.dirname(project))
    try:
        shutil.copytree(src, os.path.join(work, 'src')); changed = 0
        for name in ('content.js', 'scene.js'):
            p = os.path.join(work, 'src', name); s = open(p, encoding='utf-8').read()
            for old, new in NOTES:
                changed += s.count(old); s = s.replace(old, new)
            open(p, 'w', encoding='utf-8').write(s)
        if not changed:
            sys.exit('AI 표시 문구를 찾지 못했습니다. 음성도 AI로 만들었다는 표시가 있어야 합니다.')
        subprocess.run(['bash', os.path.join(work, 'src', 'build.sh')], check=True, env={**os.environ, 'OUT': os.path.join(work, 'out'), 'PYTHON': sys.executable})
        base = next(os.path.join(work, 'out', n) for n in ('video.mp4', 'preview.mp4') if os.path.exists(os.path.join(work, 'out', n)))
        peak = np.abs(track).max() or 1; voice = os.path.join(work, 'voice.wav')
        with wave.open(voice, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((track / peak * .8 * 32767).astype('<i2').tobytes())
        out = os.path.join(project, 'out', 'video-voice.mp4' if base.endswith('video.mp4') else 'preview-voice.mp4')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', base, '-i', voice, '-filter_complex',
                        '[1:a]loudnorm=I=-16:TP=-2:LRA=7,aresample=48000[v];[0:a]volume=0.8[e];[v][e]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9[a]',
                        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', str(data['d']), '-movflags', '+faststart', out], check=True)
        print('완료:', out)
    finally:
        shutil.rmtree(work, ignore_errors=True)


if __name__ == '__main__':
    main()
