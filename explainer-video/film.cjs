// Films the real app one frame at a time: page clock, CSS animations and cursor all advance 1/30s per frame.
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),http=require("http");
const root=__dirname+"/../plan/app",T={".html":"text/html",".js":"text/javascript",".css":"text/css",".svg":"image/svg+xml",".woff2":"font/woff2"};
const only=process.argv.slice(2);
const srv=http.createServer((q,r)=>{let f=path.join(root,q.url.split("?")[0]);if(!fs.existsSync(f)||fs.statSync(f).isDirectory())f=root+"/index.html";r.writeHead(200,{"content-type":T[path.extname(f)]||"application/octet-stream"});fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
const U="http://localhost:"+srv.address().port,b=await chromium.launch();
const ease=k=>k<.5?4*k**3:1-(-2*k+2)**3/2;
async function clip(name,{phone,dpr=2,start="/"},fn){ if(only.length&&!only.includes(name))return;
 const dir=__dirname+"/clips/"+name;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 const c=await b.newContext(phone?{viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800},deviceScaleFactor:dpr});
 const pg=await c.newPage();pg.setDefaultTimeout(15000);await pg.clock.install({time:new Date("2026-11-16T10:12:00")});
 await pg.addInitScript(ph=>{
  window.__cam=0;const docImg=new Image();
  navigator.mediaDevices.getUserMedia=async()=>{const k=document.createElement("canvas");k.width=1080;k.height=1700;const x=k.getContext("2d");
   window.__draw=()=>{const g=x.createLinearGradient(0,0,1080,1700);g.addColorStop(0,"#7d5434");g.addColorStop(1,"#4c301b");x.fillStyle=g;x.fillRect(0,0,1080,1700);
     x.globalAlpha=.10;x.strokeStyle="#2a1709";for(let i=0;i<34;i++){x.lineWidth=2+(i*7)%5;x.beginPath();x.moveTo(0,i*54+10);x.bezierCurveTo(360,i*54+(i*37)%40-20,720,i*54+(i*53)%44-10,1080,i*54+14);x.stroke()}x.globalAlpha=1;
     // a coffee mug: what the camera sees before the invoice is in frame
     const o=window.__cam*-1500;x.save();x.translate(540,820+o);x.fillStyle="rgba(0,0,0,.28)";x.beginPath();x.ellipse(26,34,262,258,0,0,7);x.fill();x.lineWidth=54;x.strokeStyle="#b8492f";x.beginPath();x.ellipse(268,30,92,78,0,0,7);x.stroke();x.fillStyle="#c9553a";x.beginPath();x.arc(0,0,250,0,7);x.fill();x.fillStyle="#a63f28";x.beginPath();x.arc(0,0,216,0,7);x.fill();x.fillStyle="#3a1d0e";x.beginPath();x.arc(0,6,202,0,7);x.fill();x.restore();
     if(docImg.width&&window.__cam>0){const q=1-window.__cam;x.save();x.translate(540,850+q*1700);x.rotate(.03+q*.12);x.shadowColor="rgba(0,0,0,.5)";x.shadowBlur=50;x.shadowOffsetY=20;x.drawImage(docImg,-455,-590,910,1174);x.restore()}};
   window.__draw();return k.captureStream()};
  addEventListener("DOMContentLoaded",()=>{docImg.src=window.__doc||"";const d=document.createElement("div");d.id="__cur";d.style.cssText="position:fixed;left:0;top:0;z-index:99999;pointer-events:none;will-change:transform";
   d.innerHTML=ph?'<div style="width:44px;height:44px;margin:-22px;border-radius:50%;background:rgba(60,110,200,.38);border:2px solid rgba(255,255,255,.85);box-sizing:border-box;box-shadow:0 2px 10px rgba(0,0,0,.3)"></div>':'<svg width="26" height="26" viewBox="0 0 24 24" style="display:block;margin:-3px 0 0 -4px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))"><path d="M4 2.5v16.2l4.3-4 2.7 6.3 3-1.3-2.7-6.1h6z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
   d.style.opacity=0;document.body.appendChild(d)});
  window.__tick=(x,y,s,o)=>{for(const a of document.getAnimations()){if(a.__done)continue;if(a.__t===undefined){a.pause();a.__t=0}else a.__t+=1000/30;const e=a.effect.getComputedTiming().endTime;if(a.__t>=e){a.__done=1;a.finish()}else a.currentTime=a.__t}
   const d=document.getElementById("__cur");if(d){d.style.transform=`translate(${x}px,${y}px) scale(${s})`;d.style.opacity=o}window.__draw&&window.__draw()};
 },!!phone);
 if(phone)await pg.addInitScript(d=>{window.__doc=d},fs.readFileSync(__dirname+"/../plan/doc_s4.txt","utf8"));
 let n=0,x=phone?195:900,y=phone?900:620,vis=phone?0:1,press=0;const marks={};
 const real=ms=>new Promise(r=>setTimeout(r,ms));
 const settle=async()=>{for(let i=0;i<12;i++){await pg.clock.runFor(60);await real(25)}};
 await pg.goto(U+start);await settle();await pg.clock.pauseAt(new Date("2026-11-16T10:13:00"));
 const frame=async(cam)=>{await pg.clock.runFor(n%3?33:34);await real(cam?28:4);await pg.evaluate(a=>window.__tick(...a),[x,y,1-.2*press,vis]);if(cam)await real(20);await pg.screenshot({path:`${dir}/${String(n).padStart(4,"0")}.jpg`,type:"jpeg",quality:90});n++};
 const A={pg,mark:k=>{marks[k]=n},real,
  hold:async(s,cam)=>{for(let i=0;i<Math.round(s*30);i++)await frame(cam)},
  anim:async(s,f,cam)=>{const N=Math.round(s*30);for(let i=1;i<=N;i++){await f(ease(i/N));await frame(cam)}},
  to:async(l,s=.7,dx=0,dy=0,cam)=>{const r=await l.boundingBox();const tx=r.x+r.width/2+dx,ty=r.y+r.height/2+dy,sx=x,sy=y;if(phone){x=tx;y=ty;return}await A.anim(s,async k=>{x=sx+(tx-sx)*k;y=sy+(ty-sy)*k;await pg.mouse.move(x,y)},cam)},
  click:async(l,cam)=>{if(phone)for(let i=1;i<=4;i++){vis=i/4;press=i/4;await frame(cam)}else for(let i=1;i<=3;i++){press=i/3;await frame(cam)}
    await l.click({noWaitAfter:true});for(let i=3;i>=0;i--){press=i/4;if(phone)vis=i/4;await frame(cam)}},
  until:async(l,max=16,cam)=>{for(let i=0;i<max*30;i++){if(await l.isVisible())return;await frame(cam)}throw Error("until "+name)}};
 const t0=Date.now();
 try{await fn(A)}catch(e){console.log("FAIL",name,n,e.message.split("\n")[0])}
 marks.n=n;fs.writeFileSync(dir+".json",JSON.stringify(marks));console.log(name,JSON.stringify(marks),((Date.now()-t0)/1000).toFixed(0)+"s");await c.close()}
const B=(pg,n)=>pg.getByRole("button",{name:n,exact:true}).first(),D=pg=>pg.getByText("Rules v3").first();
const sample=async(A,title)=>{const{pg}=A;await A.hold(.3);await A.to(B(pg,"Try a sample"),.7);A.mark("open");await A.click(B(pg,"Try a sample"));await A.hold(.45);const l=pg.locator("li button",{hasText:title});await A.to(l,.6,-60);A.mark("run");await A.click(l);await A.until(pg.getByText("Checking this invoice"));A.mark("checks");await A.until(D(pg));A.mark("verdict")};
const jobs=[
 ()=>clip("phone",{phone:1},async A=>{const{pg}=A;await A.hold(1.2);const s=pg.getByLabel("Scan an invoice");await A.to(s);A.mark("scan");await A.click(s);await A.real(500);await A.hold(1.2,1);const sh=pg.getByLabel("Take photo");await A.to(sh);A.mark("shot1");await A.click(sh,1);await A.until(pg.getByText("No invoice in view"),4,1);A.mark("reject");await A.hold(1.8);const rt=B(pg,"Retake");await A.to(rt);A.mark("retake");await A.click(rt,1);await A.real(400);await A.hold(.3,1);await A.anim(1.0,k=>pg.evaluate(k=>{window.__cam=k},k),1);await A.hold(.5,1);await A.to(sh);A.mark("shot2");await A.click(sh,1);await A.until(pg.getByText("Page looks clear"),4,1);A.mark("clear");await A.hold(1.0);const u=B(pg,"Use photo");await A.to(u);A.mark("use");await A.click(u);await A.until(pg.getByText("Checking this invoice"));A.mark("checks");await A.until(B(pg,"Approve"));A.mark("verdict");await A.hold(1.5)}),
 ()=>clip("clean",{},async A=>{await sample(A,"Clean invoice");await A.hold(1.5);A.mark("approve");const a=B(A.pg,"Approve");await A.to(a,.7);await A.click(a);await A.hold(2)}),
 ()=>clip("fraud",{},async A=>{await sample(A,"Perfect match, new bank");await A.hold(3);const{pg}=A;const a=B(pg,"Ask vendor");await A.to(a,.8);A.mark("ask");await A.click(a);await A.hold(2.6);const s=B(pg,"Send");await A.to(s,.8);A.mark("send");await A.click(s);await A.hold(2.5)}),
 ()=>clip("evidence",{dpr:3,start:"/?tab=ready"},async A=>{const{pg}=A;await A.hold(.1);const r=pg.getByText("Kaveri").first();await A.to(r,.3);await A.click(r);await A.hold(.8);await pg.locator("li button",{hasText:"Invoice no."}).scrollIntoViewIfNeeded();await pg.evaluate(()=>scrollTo(0,520));await A.hold(.3);A.mark("start");for(const f of["PO","GSTIN","Total"]){const l=pg.locator("li button").filter({has:pg.locator("span",{hasText:new RegExp("^"+f+"$")})}).first();await A.to(l,.55);A.mark(f);await A.click(l);await A.hold(f=="Total"?1.6:.75)}}),
 ()=>clip("missing",{dpr:3},async A=>{const{pg}=A;await A.hold(.1);await pg.goto(U+"/?tab=done");for(let i=0;i<8;i++){await pg.clock.runFor(60);await A.real(25)}const r=pg.getByText("Metro Office").first();await A.to(r,.2);await A.click(r);await A.hold(.8);await pg.evaluate(()=>scrollTo(0,300));A.mark("start");const l=pg.locator("li button",{hasText:"Not found"}).first();await A.to(l,.6);A.mark("PO");await A.click(l);await A.hold(2)}),
 ()=>clip("rules",{start:"/settings/rules"},async A=>{await A.hold(.4);const{pg}=A;const i=pg.locator("input").first();await A.to(i,.8);await A.hold(2.5)}),
 ()=>clip("dup",{},async A=>sample(A,"INV1023 vs").then(()=>A.hold(1.5))),
 ()=>clip("receipt",{},async A=>sample(A,"Billed 100, received 60").then(()=>A.hold(1.5))),
 ()=>clip("inject",{},async A=>sample(A,"Hidden").then(()=>A.hold(1.5)))];
let i=0;await Promise.all([0,1,2,3].map(async()=>{while(i<jobs.length)await jobs[i++]()}));await b.close();srv.close()});
