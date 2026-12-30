import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-juggo.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalJuggoChain,isOriginalJuggoChain,loadOriginalJuggoFirstJ,isOriginalJuggoFirstJ}=await import("./original-stock-juggo.mjs");
  const [pack,j1]=await Promise.all([loadOriginalJuggoChain(),loadOriginalJuggoFirstJ()]);
  if(!isOriginalJuggoChain(pack)||!isOriginalJuggoFirstJ(j1)||isOriginalJuggoChain(j1))throw Error("wrong source seal");
  const canvas=document.createElement("canvas");canvas.width=360;canvas.height=300;document.body.replaceChildren(canvas);
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),draw=ctx.drawImage;let count=0;
  ctx.drawImage=function(...a){count++;return draw.apply(this,a);};
  const frames={},hits=[],soundFrames=[];
  for(let f=138;f<=186;f++){
   const values=[];
   for(const face of [1,-1]){
    count=0;ctx.clearRect(0,0,360,300);if(!pack.draw(ctx,f,180,220,face))throw Error("missing native row "+f);
    const rgba=ctx.getImageData(0,0,360,300).data;let n=0,tint=0;
    for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]){n++;if(rgba[i+3]===255&&rgba[i]>=125&&rgba[i]<=184&&rgba[i+1]===100&&rgba[i+2]===100)tint++;}
    const body=pack.bodyArea(f,180,220,face),hit=pack.attackArea(f,180,220,face);
    if(!body||!n)throw Error("blank body or drawing "+f);
    values.push({n,tint,count,body,hit});
   }
   if(values[0].hit)hits.push(f);
   if(pack.sound(f))soundFrames.push(f);
   frames[f]=values;
  }
  const audio={};for(const f of soundFrames){
   const s=pack.sound(f),out=new OfflineAudioContext(1,s.length,s.sampleRate),src=out.createBufferSource();
   src.buffer=s;src.connect(out.destination);src.start();const pcm=(await out.startRendering()).getChannelData(0);
   audio[f]=[s.sampleRate,s.length,s.numberOfChannels,pcm.some(x=>Math.abs(x)>.005)];
  }
  const old=j1.sound(121).getChannelData(0),shared=pack.sound(140).getChannelData(0),same=old.length===shared.length&&old.every((v,i)=>v===shared[i]);
  const blank=[137,187,194,120].every(f=>!pack.draw(ctx,f,180,220,1)&&!pack.attackArea(f,180,220,1)&&!pack.bodyArea(f,180,220,1));
  pack.dispose();j1.dispose();
  return {frames,hits,soundFrames,audio,same,blank,retired:!isOriginalJuggoChain(pack)};
 });
 const near=(actual,expected)=>assert(Math.abs(actual-expected)<1e-7,`${actual} != ${expected}`);
 const expected=(m,face)=>{const scale=65582/65536,x=-13/20+m[2]/20,w=m[0]/65536*1319/20,y=-478/20+scale*m[3]/20,h=scale*m[1]/65536*810/20;return [180+(face===1?x:-x-w),220+y,w,h];};
 assert.deepEqual(result.hits,[140,141,167,168,169]);
 for(const [f,poses] of Object.entries(result.frames)){
  const overlay=+f>=167&&+f<=170,hit=+f===140||+f===141?[31796,25476,25,-246]:+f>=167&&+f<=169?[31874,135808,106,-1219]:null;
  for(const [i,row] of poses.entries()){
   assert(row.n>0&&row.count===(overlay?2:1));if(overlay)assert(row.tint>0,JSON.stringify({f,row}));
   Object.values(row.body).forEach((v,k)=>near(v,expected([22003,90467,-226,-658],i?-1:1)[k]));
   if(hit)Object.values(row.hit).forEach((v,k)=>near(v,expected(hit,i?-1:1)[k]));else assert.equal(row.hit,null);
  }
 }
 assert.deepEqual(result.soundFrames,[140,164,167]);assert.deepEqual(result.audio,{140:[44100,8064,1,true],164:[11025,5787,1,true],167:[11025,4130,1,true]});
 assert(result.same&&result.blank&&result.retired);
 const missing=["stock-juggo-chain/manifest.json","stock-juggo-chain/actor.png","stock-juggo-j1/sound-53.wav","stock-juggo-chain/sound-66.wav","stock-juggo-chain/sound-67.wav"];
 for(const path of missing){
  const r="**/assets/"+path;let blocked=0;await p.route(r,x=>{blocked++;return x.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-juggo.mjs")).loadOriginalJuggoChain()))&&blocked>0,path);await p.unroute(r);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const pixels=Object.values(result.frames).flatMap(a=>a.map(v=>v.n)),tints=[167,168,169,170].map(f=>result.frames[f].map(v=>v.tint));
 console.log(JSON.stringify({frames:Object.keys(result.frames).length,draws:pixels.length,pixels:[Math.min(...pixels),Math.max(...pixels)],hits:result.hits,tints,audio:result.audio,sharedPCM:result.same,missing:missing.length}));
}finally{await browser.close();}
