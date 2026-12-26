import sherpa_onnx,soundfile as sf,sys,json,glob
d="sherpa-onnx-whisper-base.en/base.en-"
r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+"encoder.int8.onnx",decoder=d+"decoder.int8.onnx",tokens=d+"tokens.txt",num_threads=4)
L=json.load(open("lines.json"));tot=0
for i,(s,l) in enumerate(L):
    a,sr=sf.read(f"vo/{i:02d}.wav",dtype="float32");st=r.create_stream();st.accept_waveform(sr,a);r.decode_stream(st);tot+=len(a)/sr
    print(i,s,round(len(a)/sr,2),"|",st.result.text.strip(),"" if st.result.text.strip().lower().strip(".")==l.lower().strip(".") else "   <<< "+l)
print(tot)
