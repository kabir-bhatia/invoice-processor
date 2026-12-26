// Original score + effects, 120 BPM, D minor -> F major. One grid, from frame 0.
const fs=require("fs"),SR=48000,D=22,N=SR*D,TAU=2*Math.PI;
const bus=()=>[new Float32Array(N),new Float32Array(N)];const dry=bus(),wet=bus();
let seed=7;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647)*2-1;
const hz=m=>440*2**((m-69)/12);
function add(at,len,fn,g,pan=0,send=.2){const s=Math.round(at*SR),n=Math.min(N-s,Math.round(len*SR));const l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);
 for(let i=0;i<n;i++){const v=fn(i/SR)*g,k=s+i;dry[0][k]+=v*l;dry[1][k]+=v*r;wet[0][k]+=v*l*send;wet[1][k]+=v*r*send;}}
const pluck=(at,m,g=.12,pan=0,send=.45)=>{const f=hz(m);add(at,1.4,t=>Math.min(1,t/.004)*(Math.sin(TAU*f*t+1.6*Math.exp(-t*14)*Math.sin(TAU*f*2*t))*Math.exp(-t*4.5)),g,pan,send)};
const pad=(at,len,ms,g=.035)=>ms.forEach((m,i)=>[-.06,.06].forEach((dt,j)=>{const f=hz(m+dt);add(at,len+.5,t=>{const e=Math.min(1,t/.35)*Math.min(1,Math.max(0,(len+.5-t)/.5));return e*(Math.sin(TAU*f*t)+.35*Math.sin(TAU*2*f*t)+.12*Math.sin(TAU*3*f*t))},g,(j?1:-1)*(.3+.12*i),.5)}));
const bass=(at,m,len,g=.2)=>{const f=hz(m);add(at,len,t=>Math.min(1,t/.008)*Math.min(1,(len-t)/.05)*(Math.sin(TAU*f*t)+.3*Math.sin(TAU*2*f*t)*Math.exp(-t*5))*Math.exp(-t*1.1),g,0,.02)};
const kick=(at,g=.5)=>add(at,.35,t=>Math.min(1,t/.002)*Math.sin(TAU*(48*t+7.5*(1-Math.exp(-t*28))/ 2.2))*Math.exp(-t*11),g,0,.02);
const hat=(at,g=.03,pan=.25)=>{let p=0;add(at,.07,t=>{const x=rnd(),y=x-p;p=x;return y*Math.exp(-t*70)},g,pan,.12)};
const clap=(at,g=.07)=>{let a=0,b=0;add(at,.22,t=>{const x=rnd();a+=.35*(x-a);b+=.06*(a-b);return (a-b)*Math.min(1,t/.002)*Math.exp(-t*22)},g*2,0,.5)};
const air=(at,len,g=.08)=>{let a=0;add(at,len,t=>{const e=Math.sin(Math.PI*t/len)**2;a+=(.02+.12*e)*(rnd()-a);return a*e},g*2,0,.4)};
const low=(at,g=.3)=>add(at,1.8,t=>Math.min(1,t/.01)*Math.sin(TAU*(36.7*t+3*(1-Math.exp(-t*9))/3))*Math.exp(-t*2.4),g,0,.25);
// chords per 2s bar
const C={Dm:[62,65,69,72],Bb:[58,62,65,69],F:[57,60,65,67],C:[60,64,67,74],Gm:[58,62,67,69]},R={Dm:38,Bb:34,F:41,C:36,Gm:43};
const bars=["Dm","Bb","F","C","Dm","Bb","Dm","Bb","C","Bb","F"];
bars.forEach((c,b)=>{pad(b*2,2,C[c],b===6?.03:.036)});
// hook: ticks rise, then the floor drops
[[.5,74],[1,77],[1.5,81]].forEach(([t,m])=>{pluck(t,m,.13,.3);kick(t-.5<.01?0:t-.5,.22)});
low(2,.34);pluck(2,70,.1,-.2);pluck(2,69,.07,.2);[2.5,3,3.5].forEach(t=>kick(t,.2));air(3.35,.75);
// groove
const groove=(a,b,full)=>{for(let t=a;t<b-.01;t+=.5){const bt=Math.round(t*2)%4,c=bars[Math.floor(t/2)];
  if(full||bt%2===0)kick(t,.42);if(bt%2===1)clap(t);hat(t+.25,.035);if(full){hat(t,.016,-.25);hat(t+.125,.012,-.2);hat(t+.375,.012,.2)}
  bass(t,R[c],bt===3?.24:.42);if(bt===3)bass(t+.25,R[c]+7,.22,.15);
  const ch=C[c];pluck(t,ch[(bt*2)%4]+12,.045,-.35);pluck(t+.25,ch[(bt*2+1)%4]+12,.035,.35)}};
groove(4,7.5,false);
pluck(7.5,81,.09,.1);pluck(7.5,86,.05,.1);air(7.55,.7,.06);
groove(8,10.99,true);
// the nine checks, on their own frames; the fifth one fails
[8.5,9,9.25,9.5,null,10.25,10.5,10.75].forEach((t,i)=>t&&pluck(t,[74,77,79,81,0,77,79,81][i],.075,.25));
low(10,.26);pluck(10,58,.12,0);pluck(10,57,.08,0);
// verdict: drums drop out
kick(11,.5);low(11,.42);[50,57,62,65].forEach((m,i)=>pluck(11,m,.1,(i-1.5)*.2,.7));
[12,13].forEach(t=>{kick(t,.24);bass(t,34+(t<12?4:0),.9,.16)});[12.5,13,13.5].forEach((t,i)=>pluck(t,[69,74,77][i],.05,.2));air(13.4,.8,.07);
groove(14,17.5,true);[[14.5,77],[15,79],[15.5,81]].forEach(([t,m])=>pluck(t,m,.1,.15));air(17.45,.8,.08);
// outro: three lines, home on "You approve."
kick(18,.45);bass(18,34,.9);pluck(18.5,70,.08);kick(19,.4);bass(19,36,.9);pluck(19,72,.11);pluck(19.5,76,.07);
kick(20,.5);low(20,.2);bass(20,41,1.8,.24);[65,69,72,77].forEach((m,i)=>pluck(20,m,.1,(i-1.5)*.2,.7));
pluck(20.5,84,.1,.2,.6);pluck(20.5,89,.05,.2,.6);pluck(21,81,.05,-.2,.6);
// stereo room
const room=(x,ds)=>{const o=new Float32Array(N);for(const d of ds){const b=new Float32Array(d);let p=0,lp=0;for(let i=0;i<N;i++){const y=b[p];lp+=.45*(y-lp);b[p]=x[i]+lp*.8;p=(p+1)%d;o[i]+=y/ds.length}}
 for(const d of [557,241]){const b=new Float32Array(d);let p=0;for(let i=0;i<N;i++){const y=b[p]-.6*o[i];b[p]=o[i]+.6*y;p=(p+1)%d;o[i]=y}}return o};
const w=[room(wet[0],[1693,1877,2053,2251]),room(wet[1],[1733,1907,2099,2311])];
const buf=Buffer.alloc(44+N*4);buf.write("RIFF",0);buf.writeUInt32LE(36+N*4,4);buf.write("WAVEfmt ",8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write("data",36);buf.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const t=i/SR,f=Math.min(1,(D-t)/.9);for(let c=0;c<2;c++){const v=Math.tanh((dry[c][i]+w[c][i]*.9)*1.15)*.85*f;buf.writeInt16LE(Math.round(v*32000),44+i*4+c*2)}}
fs.writeFileSync(__dirname+"/score.wav",buf);
