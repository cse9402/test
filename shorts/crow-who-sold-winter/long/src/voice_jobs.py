# 10편의 목소리 작업표 만들기: python voice_jobs.py <영상 폴더> <기존 음성 폴더> <결과 폴더> > jobs.json
import json,os,sys
L=os.path.dirname(os.path.abspath(__file__)); V,O,R=sys.argv[1:4]
print(json.dumps([dict(name=e['id'],title=e['title'],desc=e['desc']+' '+e['note'],style=e['id'],script=f'{L}/script.json',timing=f"{L}/timing-{e['voice']}.json",voices=f"{O}/{e['voice']}",
    video=f"{V}/{e['id']}.mp4",web=f"{V}/web/{e['id']}.mp4",score=f"{{python}} {L}/audio.py {e['id']} {{timing}} {{voices}} {{out}}",out=f"{R}/{e['id']}") for e in json.load(open(L+'/episodes.json'))],ensure_ascii=False,indent=1))
