import json,soundfile as sf,os
L=json.load(open("lines.json"));T=json.load(open("timeline.json"));o=[]
for i,(s,l) in enumerate(L):
    d=sf.info(f"vo/{i:02d}.wav").duration;o.append(dict(i=i,s=s,text=l,t=T["starts"][i],d=round(d,3)))
for a,b in zip(o,o[1:]): assert a["t"]+a["d"]<b["t"]-.15,(a,b)
marks={f[:-5]:json.load(open("clips/"+f)) for f in os.listdir("clips") if f.endswith(".json")}
open("data.js","w").write("window.VO="+json.dumps(o,ensure_ascii=False)+";window.MK="+json.dumps(marks)+";window.TOTAL="+str(T["total"]))
f=lambda x:"%02d:%02d:%02d,%03d"%(x//3600,x//60%60,x%60,round(x%1*1000)%1000)
open("AP-Desk-explainer.srt","w").write("\n".join(f"{n+1}\n{f(a['t'])} --> {f(min(a['t']+a['d']+.35,o[n+1]['t']-.05 if n+1<len(o) else 1e9))}\n{a['text']}\n" for n,a in enumerate(o)))
