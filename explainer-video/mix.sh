set -e
node score.cjs
../tts/venv/bin/python - <<'P'
import json,soundfile as sf,numpy as np
L=json.load(open("lines.json"));T=json.load(open("timeline.json"));o=np.zeros(24000*T["total"],np.float32)
for i,t in enumerate(T["starts"]):
    a,_=sf.read(f"vo/{i:02d}.wav",dtype="float32");a=a/np.sqrt((a[np.abs(a)>.02]**2).mean())*.13;s=int(t*24000);o[s:s+len(a)]+=a
sf.write("voice.wav",o,24000)
P
ffmpeg -v error -y -i voice.wav -af "aresample=48000,highpass=f=75,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3800:t=q:w=1.2:g=2,acompressor=threshold=.12:ratio=2.5:attack=8:release=140:makeup=1.6,alimiter=limit=.85,aformat=channel_layouts=stereo" v48.wav
ffmpeg -v error -y -i score.wav -i v48.wav -filter_complex "[1]asplit[v][k];[0]volume=.8,equalizer=f=2600:t=q:w=.8:g=-2.5[m];[m][k]sidechaincompress=threshold=.03:ratio=4:attack=60:release=450[d];[d][v]amix=inputs=2:normalize=0,apad,atrim=0:129" pre.wav
I=$(ffmpeg -hide_banner -i pre.wav -af ebur128 -f null - 2>&1 | grep "I:" | tail -1 | grep -o '\-[0-9.]*')
G=$(python3 -c "print(-14.3-($I))"); ffmpeg -v error -y -i pre.wav -af "volume=${G}dB,alimiter=limit=.84:attack=3:release=60:level=false" -ar 48000 mix.wav
echo pre $I gain $G; ffmpeg -hide_banner -i mix.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|LRA:|Peak:" | tail -3
