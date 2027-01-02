import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const url=new URL(process.env.BVN_PREVIEW_URL);
assert(!url.search&&!url.hash&&["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sakura-bisha-face1.mjs",url).href);
 const real=await p.evaluate(async()=>{
  const F=await import("./original-stock-sakura-bisha-face1.mjs"),C=await import("./original-stock-bisha-cut-in.mjs"),E=await import("./original-kon-effects.mjs"),A=await import("./original-kon-audio.mjs");
  const f=await F.loadOriginalSakuraBishaFace1(),c=await C.loadOriginalStockBishaCutIn(),e=await E.loadOriginalKonEffects(),a=await A.loadOriginalKonAudio();
  if(!F.isOriginalSakuraBishaFace1(f)||!C.isOriginalStockBishaCutIn(c)||!E.isVerifiedOriginalKonEffects(e)||!A.isVerifiedOriginalKonAudio(a))throw Error("missing signed source");
  const cv=new OffscreenCanvas(169,120),ctx=cv.getContext("2d");ctx.drawImage(f.face,0,0);
  const src=ctx.getImageData(0,0,169,120).data;
  const rgba=Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256",src)),v=>v.toString(16).padStart(2,"0")).join("");
  const checked=await fetch(new URL("../assets/stock-sakura-bisha-face1/face.png",location.href)),original=await createImageBitmap(await checked.blob()),independent=new OffscreenCanvas(169,120),ic=independent.getContext("2d");ic.drawImage(original,0,0);const exact=ic.getImageData(0,0,169,120).data.every((v,i)=>v===src[i]);original.close();
  const painter=C.createStockBishaCutInPainter(c,f),canvas=new OffscreenCanvas(800,600),out=canvas.getContext("2d");
  const count=()=>{const v=out.getImageData(0,0,800,600).data;let nonblack=0;for(let i=0;i<v.length;i+=4)if(v[i]||v[i+1]||v[i+2])nonblack++;return nonblack;};
  const rows=[];for(const [x,target] of [[100,300],[300,100]]){
   let s=C.startStockBishaCutIn(x,target,1);for(let n=0;n<4;n++)s=C.advanceStockBishaCutIn(s);
   if(!painter.draw(out,s))throw Error("face draw failed");rows.push([s.slot,s.frame,count()]);
   while(s.frame<71)s=C.advanceStockBishaCutIn(s);if(!painter.draw(out,s))throw Error("terminal black failed");rows.push([s.slot,s.frame,count()]);
  }
  const fake=C.createStockBishaCutInPainter(c,{face:f.face});
  const flash=Array.from({length:16},(_,i)=>!!E.readOriginalKonEffectFrame(e,"flash",i)?.cell);
  const audio=A.getOriginalKonAudioBuffers(a)[8];const raw=await fetch(new URL("../assets/kon-audio/kon-bisha.wav",location.href)),pcm=await new OfflineAudioContext(1,1,11025).decodeAudioData(await raw.arrayBuffer());
  const equal=audio.getChannelData(0).every((v,i)=>v===pcm.getChannelData(0)[i]);const dims=[f.face.width,f.face.height];
  f.dispose();const retired=!F.isOriginalSakuraBishaFace1(f)&&f.face===null&&!painter.draw(out,C.startStockBishaCutIn(1,2,1));c.dispose();e.dispose();a.dispose();
  return {dims,rgba,exact,rows,fake:fake===null,retired,flash,audio:[audio.length,audio.sampleRate,audio.numberOfChannels,equal]};
 });
 await p.route("**/stock-sakura-bisha-face1/face.png",r=>r.fulfill({status:200,contentType:"image/png",body:Buffer.from("not original")}));
 const bad=await p.evaluate(async()=>{const F=await import("./original-stock-sakura-bisha-face1.mjs");return await F.loadOriginalSakuraBishaFace1()===null;});
 console.log(JSON.stringify({real,bad}));assert.deepEqual(real.dims,[169,120]);assert(real.exact);assert(real.rows[0][0]===1&&real.rows[0][1]===6&&real.rows[0][2]>1000);assert(real.rows[2][0]===2&&real.rows[2][1]===6&&real.rows[2][2]>1000);assert.equal(real.rows[1][2],0);assert.equal(real.rows[3][2],0);assert(real.fake&&real.retired&&bad);assert.deepEqual(real.audio,[13248,11025,1,true]);assert.deepEqual(real.flash,[true,true,true,true,true,true,true,true,true,true,true,true,false,false,false,false]);
}finally{await b.close();}
