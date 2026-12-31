import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(url.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),outside=[];await p.route("**/*",r=>new URL(r.request().url()).origin===url.origin?r.continue():(outside.push(r.request().url()),r.abort()));
 await p.goto(new URL("core/original-stock-byakuya.mjs",url).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-byakuya.mjs"),[d,j,c]=await Promise.all([M.loadOriginalByakuyaDirectionJ(),M.loadOriginalByakuyaFirstJ(),M.loadOriginalByakuyaChain()]);
  if(!M.isOriginalByakuyaDirectionJ(d)||M.isOriginalByakuyaDirectionJ({...d})||M.isOriginalByakuyaDirectionJ(c))throw Error("signed direction set");
  const ctx=new OffscreenCanvas(420,360).getContext("2d",{willReadFrequently:true}),frames=[...Array.from({length:26},(_,i)=>191+i),...Array.from({length:34},(_,i)=>235+i)];
  const boxes=[],visible=[],audio=[];
  for(const face of [-1,1])for(const f of frames){
   ctx.clearRect(0,0,420,360);if(!d.draw(ctx,f,210,260,face))throw Error("missing original cel "+f);
   let n=0;const pixels=ctx.getImageData(0,0,420,360).data;for(let i=3;i<pixels.length;i+=4)n+=Number(pixels[i]>0);
   visible.push([face,f,n,!!d.bodyArea(f,500,570,face)]);const r=d.attackArea(f,500,570,face),label=d.attackLabel(f);if(Boolean(r)!==Boolean(label))throw Error("marker");
   if(r)boxes.push([face,f,label,r.x,r.y,r.width,r.height]);
  }
  for(const f of frames.filter(f=>d.sound(f))){
   const src=d.sound(f),ac=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),node=ac.createBufferSource();node.buffer=src;node.connect(ac.destination);node.start();
   const o=await ac.startRendering(),share=f===195?j.sound(135):f===245?c.sound(171):null;
   const audible=Array.from({length:o.numberOfChannels},(_,i)=>o.getChannelData(i).some(v=>Math.abs(v)>.005)).every(Boolean),identical=!share||Array.from({length:o.numberOfChannels},(_,i)=>o.getChannelData(i).every((v,k)=>v===share.getChannelData(i)[k])).every(Boolean);
   audio.push([f,o.length,o.sampleRate,o.numberOfChannels,audible,identical]);
  }
  const rejected=[190,217,234,269,1054].every(f=>!d.draw(ctx,f,210,260,1)&&d.attackArea(f,500,570,-1)===null);d.dispose();j.dispose();c.dispose();return {visible,boxes,audio,rejected,disposed:!M.isOriginalByakuyaDirectionJ(d)&&!d.sound(194)};
 });
 assert(result.rejected&&result.disposed);assert.equal(result.visible.length,120);assert(result.visible.every(r=>r[2]>0&&r[3]));
 assert.deepEqual(result.audio,[[194,19584,44100,1,true,true],[195,8064,44100,1,true,true],[238,14976,44100,1,true,true],[245,8261,22050,2,true,true]]);
 assert.equal(result.boxes.length,12);
 for(const face of [-1,1]){
  const hits=result.boxes.filter(b=>b[0]===face);assert.deepEqual(hits.map(h=>[h[1],h[2]]),[[196,"kj1atm"],[197,"kj1atm"],[240,"kj21atm"],[241,"kj21atm"],[247,"kj2atm"],[248,"kj2atm"]]);
  for(const [,f,,x,y,w,h] of hits){const [a,d,tx,ty]=f<200?[121211,73780,-1207,-543]:f<245?[86083,119367,-763,-994]:[93564,251888,-312,-2567];const width=1319*a/(20*65536),height=810*d/(20*65536),left=500+face*(tx-30)/20-(face<0?width:0),top=570+(ty-505)/20;assert([x-left,y-top,w-width,h-height].every(v=>Math.abs(v)<1e-7));}
 }
 for(const path of ["direction-j/manifest.json","direction-j/actor.png","direction-j/sound-159.wav","direction-j/sound-184.wav","j1/sound-124.wav","chain/sound-146.wav"]){
  const pat="**/stock-byakuya-"+path;let denied=0;await p.route(pat,r=>{denied++;return r.abort();});assert(await p.evaluate(async()=>!(await(await import("./original-stock-byakuya.mjs")).loadOriginalByakuyaDirectionJ())));assert(denied);await p.unroute(pat);
 }
 assert.deepEqual(outside,[]);console.log(JSON.stringify({draws:result.visible.length,markers:result.boxes.length,pcm:result.audio,coldRefusals:6}));
}finally{await b.close();}
