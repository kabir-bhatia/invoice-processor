// Original score + effects for the explainer, 120 BPM. D minor, resolving to F major.
const fs=require("fs"),SR=48000,D=129,N=SR*D,TAU=2*Math.PI;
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

const C={Dm:[62,65,69,72],Bb:[58,62,65,69],F:[57,60,65,67],C:[60,64,67,74],Gm:[58,62,67,69],Am:[57,60,64,67]},R={Dm:38,Bb:34,F:41,C:36,Gm:43,Am:33};
const prog=(t)=>t<48?["F","C","Dm","Bb"][Math.floor((t-14)/2+40)%4]:t<69?["Dm","Bb","F","C"][Math.floor((t-48)/4)%4]:["Dm","Bb","F","C"][Math.floor((t-69)/2)%4];
const boom=(at,g=.4)=>{low(at,g);kick(at,g)};
const click=(at,g=.12)=>{add(at,.05,t=>Math.sin(TAU*1900*t)*Math.exp(-t*140),g,0,.15);add(at+.07,.05,t=>Math.sin(TAU*1300*t)*Math.exp(-t*160),g*.6,0,.15)};
const riser=(a,b,g=.05)=>{let x=0;add(a,b-a,t=>{const e=(t/(b-a))**2.4;x+=(.02+.3*e)*(rnd()-x);return x*e},g*3,0,.4);add(a,b-a,t=>{const k=t/(b-a);return Math.sin(TAU*(110*t+110*t*k*k/3))*k*k},g*.5,0,.5)};
const good=(at,g=.09)=>{pluck(at,77,g,-.15,.6);pluck(at+.09,84,g*.8,.15,.6)};
const swell=(at,m,g=.07)=>pluck(at,m,g,0,.8);
// 1. the flood: a lonely line over a drone, papers rushing past
pad(0,7.6,[38,50,57],.05);[[1.5,74],[2.5,69],[3.5,72],[4.5,65],[5.5,74],[6.5,69]].forEach(([t,m],i)=>pluck(t,m,.075,i%2?.3:-.3,.8));
for(let i=0;i<9;i++)air(.4+i*.85,1,.035+.004*i);riser(6.2,9,.075);
// 2. ignition
boom(9,.55);[53,60,65,69,72,77].forEach((m,i)=>pluck(9,m,.09,(i-2.5)*.15,.8));pad(9,5,[53,60,65,69],.045);[[10,81],[10.5,84],[11.5,79],[12.5,77]].forEach(([t,m])=>swell(t,m,.05));air(13.3,1.2,.09);
// groove: level 1 = pulse, 2 = beat, 3 = full
const groove=(a,b,L)=>{for(let t=a;t<b-.01;t+=.5){const bt=Math.round((t-a)*2)%4,c=prog(t),ch=C[c];if((t-a)%2<.01)pad(t,2,ch,.03);
  if(L>1||bt===0)kick(t,L>1?.36:.28);if(L>1&&bt%2===1)clap(t,.05);if(L>1)hat(t+.25,.028);if(L>2){hat(t+.125,.011,-.2);hat(t+.375,.011,.2)}
  if(bt!==3||L>1)bass(t,R[c],.42,bt?.14:.2);pluck(t,ch[(bt*2)%4]+12,.036,-.35);pluck(t+.25,ch[(bt*2+1)%4]+12,.028,.35)}};
// 3-4. phone
groove(15,21,1);[14.8,16.2,18.2].forEach((t,i)=>swell(t,[77,81,84][i],.06));
click(19.25);air(20.6,.9,.05);groove(21,28,1);click(21.95,.18);[58,57].forEach(m=>pluck(22.25,m,.09,0,.4));click(24.8);click(27.72,.18);good(28.05);click(28.8);boom(29,.28);groove(29,33,2);riser(31.8,34,.05);
// 5. nine checks
boom(34,.4);groove(34,44,2);for(let i=0;i<8;i++)pluck(36.8+i*.93,[74,77,79,81,82,84,86,88][i],.05,.3,.5);riser(43,44.9,.05);
boom(44.7,.45);[53,60,65,69,77].forEach((m,i)=>pluck(44.7,m,.085,(i-2)*.2,.8));good(44.95);pad(44.7,3,[53,60,65,69],.04);
// 6. reading: space
pad(47.8,4,C.Dm,.036);bass(47.8,38,2,.16);boom(50.1,.3);air(51.1,1,.05);
[[52,"Bb"],[56,"F"],[60,"C"]].forEach(([t,c])=>{pad(t,4,C[c],.034);for(let i=0;i<8;i++){pluck(t+i*.5,C[c][(i*3)%4]+12,.034,i%2?.35:-.35);if(i%4===0){kick(t+i*.5,.22);bass(t+i*.5,R[c],.9,.15)}}});
click(52.1);click(53.7);click(55.25);click(57.25);pluck(57.3,65,.05);air(56.3,.8,.05);air(61,.9,.06);boom(62.4,.25);pad(64,5,C.Dm,.034);[65,65.85,66.75].forEach((t,i)=>{kick(t,.3);good(t,.055+.012*i)});riser(67.5,70,.06);
// 7. caught, caught, caught
groove(70,82,3);[71.45,75.6,79.75].forEach(t=>{boom(t,.3);click(t,.2);good(t,.1)});[53,60,65,69,77].forEach((m,i)=>pluck(82,m,.08,(i-2)*.2,.8));boom(82,.35);air(82.7,.9,.09);
// 8. silence, one held note
add(85.1,3.6,t=>Math.min(1,t/1.6)*Math.min(1,(3.6-t)/1)*Math.sin(TAU*hz(77)*t),.012,0,.9);boom(86.4,.3);
// 9. innocent, then not
pad(88.6,7.6,C.F,.032);for(let i=0;i<14;i++)pluck(89+i*.5,[77,81,84,81][i%4],.036,i%2?.3:-.3,.7);[91.2,92.6,94].forEach((t,i)=>{pluck(t,[81,84,89][i],.09,.1,.6);kick(t,.2)});
boom(96.5,.62);[38,39,50].forEach(m=>pad(96.5,4.6,[m],.06));pluck(96.5,51,.12);[97.5,98.5,99.5,100.5].forEach(t=>{kick(t,.3);kick(t+.18,.18)});riser(99.4,101.5,.07);
boom(101.5,.62);[46,50,53,58].forEach(m=>pluck(101.5,m,.1,0,.7));pad(101.5,4,[46,53,58,62],.036);[103,104].forEach(t=>kick(t,.3));boom(104.8,.38);pad(105,5,[43,50,58,62],.036);[106,107,108].forEach(t=>{kick(t,.3);kick(t+.18,.16);swell(t,[69,70,74][t-106],.05)});air(108.8,1.2,.06);
// 10. the message
[[110,"Bb"],[112,"F"],[114,"C"]].forEach(([t,c])=>{pad(t,2,C[c],.034);for(let i=0;i<4;i++){pluck(t+i*.5,C[c][i]+12,.04,i%2?.3:-.3);if(i%2===0){kick(t+i*.5,.24);bass(t+i*.5,R[c],.9,.16)}}});click(110.35);click(113.95);air(114,.8,.08);good(114.4,.07);
// 11. the press
pad(116,4,C.C,.03);riser(117.4,119.9,.08);for(let i=0;i<8;i++)kick(116+i*.5,.14+.02*i);
click(119.95,.22);boom(120,.62);[41,53,60,65,69,72,77,81].forEach((m,i)=>pluck(120,m,.085,(i-3.5)*.12,.9));good(120.1,.1);pad(120,2.2,C.F,.045);
// 12. home
boom(122,.4);pad(122,6.5,[41,53,60,65,69],.04);bass(122,41,3,.18);[[122.8,72],[123.3,77],[124.4,79],[125.4,81],[126.5,84],[126.5,89]].forEach(([t,m])=>swell(t,m,.075));
// stereo room
const room=(x,ds)=>{const o=new Float32Array(N);for(const d of ds){const b=new Float32Array(d);let p=0,lp=0;for(let i=0;i<N;i++){const y=b[p];lp+=.45*(y-lp);b[p]=x[i]+lp*.8;p=(p+1)%d;o[i]+=y/ds.length}}
 for(const d of [557,241]){const b=new Float32Array(d);let p=0;for(let i=0;i<N;i++){const y=b[p]-.6*o[i];b[p]=o[i]+.6*y;p=(p+1)%d;o[i]=y}}return o};
const w=[room(wet[0],[1693,1877,2053,2251]),room(wet[1],[1733,1907,2099,2311])];
const buf=Buffer.alloc(44+N*4);buf.write("RIFF",0);buf.writeUInt32LE(36+N*4,4);buf.write("WAVEfmt ",8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(2,22);buf.writeUInt32LE(SR,24);buf.writeUInt32LE(SR*4,28);buf.writeUInt16LE(4,32);buf.writeUInt16LE(16,34);buf.write("data",36);buf.writeUInt32LE(N*4,40);
for(let i=0;i<N;i++){const t=i/SR,f=Math.min(1,(D-t)/1.8);for(let c=0;c<2;c++){const v=Math.tanh((dry[c][i]+w[c][i]*.9)*1.15)*.85*f;buf.writeInt16LE(Math.round(v*32000),44+i*4+c*2)}}
fs.writeFileSync(__dirname+"/score.wav",buf);
