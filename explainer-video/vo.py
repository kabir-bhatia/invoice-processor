import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from kokoro_onnx.tokenizer import Tokenizer
T="/tmp/claude-0/s/935719944169/scratchpad/tts/";w=int(sys.argv[1]);k=Kokoro(T+"kokoro-v1.0.onnx",T+"voices-v1.0.bin");tk=Tokenizer()
for i,(s,l) in enumerate(json.load(open("lines.json"))):
    if i%3!=w: continue
    p=tk.phonemize(l,"en-us")
    p=p.replace("ˈæp dˈɛsk","ˌeɪpˈiː dˈɛsk")
    if len(sys.argv)>2 and str(i) not in sys.argv[2:]: continue
    a,sr=k.create(p,voice="af_heart",speed=.9,is_phonemes=True)
    nz=np.where(np.abs(a)>.004)[0];a=a[max(0,nz[0]-int(.03*sr)):nz[-1]+int(.12*sr)]
    sf.write(f"vo/{i:02d}.wav",a,sr)
    if "AP" in l or "PDF" in l: print(l,"|",p)
