import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"}),errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():r.abort());
 await page.goto(new URL("core/original-stock-temari.mjs",url).href);
 const result=await page.evaluate(async()=>{
  const T=await import("./original-stock-temari.mjs"),M=await import("./original-stock-juggo.mjs");
  const [p,j1,juggo]=await Promise.all([T.loadOriginalTemariChain(),T.loadOriginalTemariFirstJ(),M.loadOriginalJuggoFirstJ()]);
  if(!T.isOriginalTemariChain(p)||!T.isOriginalTemariFirstJ(j1)||!M.isOriginalJuggoFirstJ(juggo)||T.isOriginalTemariChain(juggo)||T.isOriginalTemariChain(j1)||T.isOriginalTemariChain({...p}))throw Error("source identity");
  const canvas=document.createElement("canvas");canvas.width=canvas.height=320;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),frames=[],audio={};
  for(const [first,last] of [[205,228],[238,263]])for(let f=first;f<=last;f++)for(const face of [-1,1]){
   ctx.clearRect(0,0,320,320);if(!p.draw(ctx,f,160,220,face))throw Error("missing frame "+f);
   const data=ctx.getImageData(0,0,320,320).data;let pixels=0;for(let i=3;i<data.length;i+=4)pixels+=Number(data[i]>0);
   frames.push([f,face,pixels,p.bodyArea(f,160,220,face),p.attackArea(f,160,220,face)]);
   const b=p.sound(f);if(!b||face!==1)continue;
   const out=new OfflineAudioContext(1,b.length,b.sampleRate),node=out.createBufferSource();node.buffer=b;node.connect(out.destination);node.start();
   audio[f]=[b.sampleRate,b.length,b.numberOfChannels,(await out.startRendering()).getChannelData(0).some(v=>Math.abs(v)>.005)];
  }
  const old=j1.sound(180).getChannelData(0),shared=[208,243].every(f=>{const b=p.sound(f).getChannelData(0);return b.length===old.length&&b.every((v,i)=>v===old[i]);});
  const blank=[178,204,229,237,264,1000].every(f=>!p.draw(ctx,f,160,220,1)&&!p.bodyArea(f,160,220,1)&&!p.attackArea(f,160,220,1));
  p.dispose();j1.dispose();juggo.dispose();return {frames,audio,shared,blank,retired:!T.isOriginalTemariChain(p)};
 });
 const expected=(m,face)=>{const x=(-51+m[2])/20,y=(-464+m[3])/20,w=m[0]*1319/65536/20,h=m[1]*810/65536/20;return [160+(face===1?x:-x-w),220+y,w,h];};
 const check=(rect,m,face)=>assert(Object.values(rect).every((v,i)=>Math.abs(v-expected(m,face)[i])<1e-7));
 const hits=[209,210,245,246,247];
 assert.equal(result.frames.length,100);
 for(const [f,face,pixels,body,attack] of result.frames){
  assert(pixels>0);check(body,[21528,80700,-196,-517],face);
  if(hits.includes(f))check(attack,f<=210?[50626,41644,-348,-283]:[57963,44558,38,-272],face);else assert.equal(attack,null);
 }
 assert.deepEqual(result.audio,{208:[44100,8064,1,true],240:[11025,2548,1,true],243:[44100,8064,1,true]});
 assert(result.blank&&result.shared&&result.retired);
 const missing=["stock-temari-chain/manifest.json","stock-temari-chain/actor.png","stock-temari-chain/sound-113.wav","stock-temari-j1/sound-59.wav"];
 for(const path of missing){const r="**/assets/"+path;let blocked=0;await page.route(r,x=>{blocked++;return x.abort();});
  assert(await page.evaluate(async()=>!(await(await import("./original-stock-temari.mjs")).loadOriginalTemariChain()))&&blocked>0,path);await page.unroute(r);}
 assert.deepEqual(errors,[]);
 const pixels=result.frames.map(v=>v[2]);console.log(JSON.stringify({frames:50,draws:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],hits,audio:result.audio,shared:result.shared,missing:missing.length}));
}finally{await browser.close();}
