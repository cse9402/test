import sherpa_onnx as so, numpy as np, soundfile as sf, sys, json
M=sys.argv[1]; out=sys.argv[2]; jobs=json.load(open(sys.argv[3]))
m=so.OfflineTtsSupertonicModelConfig(duration_predictor=f"{M}/duration_predictor.int8.onnx",text_encoder=f"{M}/text_encoder.int8.onnx",vector_estimator=f"{M}/vector_estimator.int8.onnx",vocoder=f"{M}/vocoder.int8.onnx",tts_json=f"{M}/tts.json",unicode_indexer=f"{M}/unicode_indexer.bin",voice_style=f"{M}/voice.bin")
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(supertonic=m,num_threads=4)))
print("speakers",t.num_speakers,"sr",t.sample_rate)
for j in jobs:
    g=so.GenerationConfig(); g.sid=j["sid"]; g.num_steps=16; g.speed=j.get("speed",1.0); g.extra={"lang":"ko"}
    a=t.generate(j["text"],g); x=np.array(a.samples,dtype=np.float32)
    sf.write(f"{out}/{j['name']}.wav",x,a.sample_rate)
    # median pitch by autocorrelation
    sr=a.sample_rate; f0=[]
    for i in range(0,len(x)-2048,1024):
        w=x[i:i+2048]; 
        if np.sqrt((w**2).mean())<0.03: continue
        w=w-w.mean(); ac=np.correlate(w,w,'full')[2047:]; lo,hi=int(sr/450),int(sr/65); k=lo+ac[lo:hi].argmax()
        if ac[k]>0.4*ac[0]: f0.append(sr/k)
    print(j["name"],round(len(x)/sr,2),"s f0",round(float(np.median(f0))) if f0 else None,"iqr",np.round(np.percentile(f0,[10,90])) if f0 else None)
