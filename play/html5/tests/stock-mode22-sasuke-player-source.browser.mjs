import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 if(process.env.BVN_MODE22_SASUKE_MISSING)await p.route("**/"+process.env.BVN_MODE22_SASUKE_MISSING,r=>r.abort());
 await p.goto(new URL("core/original-arcade-candidate-entry.mjs",url).href);
 const out=await p.evaluate(async missing=>{
  const api=await import(location.href),args={mode:22,seat:1,id:"sasuke"};
  const wrong=await Promise.all([[1,40,"sasuke"],[2,22,"sasuke"],[1,22,"sasuke_zy"],[1,22,"sasuke_xz"],[1,21,"sasuke"]].map(([seat,mode,id])=>api.loadOriginalMode22SasukePlayerEntry({seat,mode,id})));
  if(wrong.some(Boolean))throw Error("unsupported seat or fighter admitted");
  const stop=new AbortController();stop.abort();
  if(await api.loadOriginalMode22SasukePlayerEntry({...args,signal:stop.signal}))throw Error("aborted load admitted");
  const a=await api.loadOriginalMode22SasukePlayerEntry(args);
  if(missing)return {rejected:a===null};
  const enemy=await api.loadOriginalArcadeCandidateEntry({seat:2,id:"sasuke",combat:true});
  if(!a||!enemy||!api.isOriginalMode22SasukePlayerEntry(a)||api.isOriginalArcadeCandidateEntry(a)||api.isOriginalMode22SasukePlayerEntry(enemy)||api.isOriginalMode22SasukePlayerEntry({...a}))throw Error("wrong source role");
  if(a.actor===enemy.actor||a.face("bar")===enemy.face("bar"))throw Error("seat media shared");
  const canvas=document.createElement("canvas");canvas.width=800;canvas.height=600;const ctx=canvas.getContext("2d"),draw=[];
  for(const d of [-1,1])for(const f of [1,889,912,949,798,805]){
   ctx.clearRect(0,0,800,600);
   if(!a.draw(ctx,{frame:f,child:1,x:400,y:570,facing:d})||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("original missing pixels "+f);
   draw.push([d,f]);
  }
  for(const d of [-1,1])if(!a.firstJ.draw(ctx,167,400,570,d))throw Error("missing first J");
  const guard=[];for(const d of [-1,1])for(const f of [780,781,782,783,786]){
   ctx.clearRect(0,0,800,600);
   if(!a.ownGuard.draw(ctx,f,400,570,d)||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("guard source pixels "+f);
   guard.push([d,f]);
  }
  const guardPcm=[a.mode22GuardContact.audio.contact,a.mode22GuardBreak.audio].map(v=>[v.length,v.sampleRate,v.numberOfChannels]);
  if(JSON.stringify(guardPcm)!==JSON.stringify([[13824,22050,1],[9216,11025,1]]))throw Error("guard PCM mismatch "+JSON.stringify(guardPcm));
  const pcm=[a.sound(889),a.firstJ.sound(50),a.firstJ.sound(53),a.actor.voice("hurt")].filter(Boolean).map(s=>[s.length,s.sampleRate,s.numberOfChannels]);
  if(pcm.length<3)throw Error("missing original PCM");
  const groundU=[];for(const d of [-1,1])for(const f of [360,362,366,367,368,370,373,378,380]){
   ctx.clearRect(0,0,800,600);if(!a.mode22U.draw(ctx,f,400,570,d))throw Error("ground U source frame "+f);
   const pixels=ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v);
   if(pixels===[366,367,368].includes(f))throw Error("ground U original blank contract "+f);
   groundU.push([d,f,pixels]);
  }
  const upper=[];for(const d of [-1,1])for(const f of [454,456,460,468,473,476]){
   ctx.clearRect(0,0,800,600);if(!a.mode22UpU.draw(ctx,f,400,570,d)||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("W+U pixels "+f);
   upper.push([d,f]);
  }
  const down=[];for(const d of [-1,1])for(const f of [416,417,428,432,433,441]){
   ctx.clearRect(0,0,800,600);if(!a.mode22DownU.draw(ctx,f,400,570,d)||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("S+U pixels "+f);
   down.push([d,f]);
  }
  const upJ=[];for(const d of [-1,1])for(const f of [306,309,312,320,329,340,341,355]){
   ctx.clearRect(0,0,800,600);if(!a.mode22UpJ.draw(ctx,f,400,570,d)||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("W+J pixels "+f);
   upJ.push([d,f]);
  }
  const upJPcm=[50,53,115,118,155].map(id=>a.mode22UpJ.sound(id).length);
  if(upJPcm.join()!=="11520,8064,23040,8261,19584")throw Error("W+J PCM");
  const downJ=[];for(const d of [-1,1])for(const f of [269,274,277,279,282,287,289,299]){
   ctx.clearRect(0,0,800,600);if(!a.mode22DownJ.draw(ctx,f,400,570,d,{glow:f>=277&&f<287})||!ctx.getImageData(0,0,800,600).data.some((v,i)=>i%4===3&&v))throw Error("S+J pixels "+f);
   downJ.push([d,f]);
  }
  const downJPcm=[a.mode22DownJ.sound(115),a.mode22DownJ.sound(118),a.mode22SteelAudio.audio].map(s=>[s.length,s.sampleRate,s.numberOfChannels]);
  if(downJPcm[0].join()!=="20700,44100,2"||downJPcm[1].join()!=="8261,22050,2"||!downJPcm[2][0])throw Error("S+J PCM");
  if(a.mode22Shock.voice.length!==17792)throw Error("Type9 PCM");
  const face=a.face("bar");const result={draw,guard,guardPcm,pcm,groundU,upper,down,upJ,upJPcm,downJ,downJPcm,face:[face.width,face.height],intro:[a.start,a.idle]};
  a.dispose();enemy.dispose();if(api.isOriginalMode22SasukePlayerEntry(a))throw Error("disposed source brand");
  return result;
 },process.env.BVN_MODE22_SASUKE_MISSING||null);
 if(process.env.BVN_MODE22_SASUKE_MISSING)assert.deepEqual(out,{rejected:true});
 else {assert.equal(out.draw.length,12);assert.equal(out.guard.length,10);assert.equal(out.groundU.length,18);assert.equal(out.upper.length,12);assert.equal(out.down.length,12);assert.equal(out.downJ.length,16);assert.equal(out.upJ.length,16);assert.deepEqual(out.intro,[889,950]);assert.deepEqual(out.face,[102,64]);}
 console.log(JSON.stringify(out));
}finally{await b.close();}
