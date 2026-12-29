import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(url.hostname));
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-didala.mjs",url).href);
 const evidence=await p.evaluate(async()=>{
  const m=await import("./original-stock-didala.mjs"),pack=await m.loadOriginalDidalaChain();
  if(!m.isOriginalDidalaChain(pack)||m.isOriginalDidalaFirstJ(pack))throw Error("source signature");
  const q=new OffscreenCanvas(200,200).getContext("2d"),paint=[],rects=[];
  const frames=[...[...Array(18)].map((_,i)=>141+i),...[...Array(20)].map((_,i)=>160+i),...[...Array(28)].map((_,i)=>182+i)];
  for(const f of frames){
   for(const face of [-1,1]){
    q.clearRect(0,0,200,200);if(!pack.draw(q,f,100,150,face))throw Error("source frame "+f);
    const rgba=q.getImageData(0,0,200,200).data;let ink=0;for(let i=3;i<rgba.length;i+=4)if(rgba[i])ink++;
    if(!ink||!pack.bodyArea(f,0,0,face))throw Error("missing actual body "+f);paint.push([f,face,ink]);
    const hit=pack.attackArea(f,0,0,face);if(hit)rects.push([f,face,hit]);
   }
  }
  const pcm=[];for(const f of [145,162,163,184,186]){
   const audio=pack.sound(f),o=new OfflineAudioContext(audio.numberOfChannels,audio.length,audio.sampleRate),node=o.createBufferSource();node.buffer=audio;node.connect(o.destination);node.start();
   const out=await o.startRendering();pcm.push([f,out.sampleRate,out.length,out.numberOfChannels,out.getChannelData(0).some(v=>Math.abs(v)>.005)]);
  }
  pack.dispose();return {paint,rects,pcm,disposed:!m.isOriginalDidalaChain(pack)&&!pack.bodyArea(145,0,0,1)};
 });
 assert.equal(evidence.paint.length,132);assert.equal(evidence.rects.length,18);assert(evidence.disposed);
 assert.deepEqual([...new Set(evidence.rects.map(r=>r[0]))],[145,146,147,164,165,166,186,187,188]);
 for(let i=0;i<evidence.rects.length;i+=2){const a=evidence.rects[i][2],b=evidence.rects[i+1][2];assert(Math.abs(a.x+b.x+b.width)<1e-9&&a.y===b.y&&a.width===b.width&&a.height===b.height);}
 assert.deepEqual(evidence.pcm,[[145,44100,8064,1,true],[162,11025,4156,1,true],[163,11025,4130,1,true],[184,11025,4791,1,true],[186,11025,4130,1,true]]);
 for(const path of ["stock-didala-chain/actor.png","stock-didala-chain/sound-101.wav","stock-didala-j1/sound-46.wav"]){const glob="**/assets/"+path;await p.route(glob,r=>r.abort());assert(await p.evaluate(async()=>!(await(await import("./original-stock-didala.mjs")).loadOriginalDidalaChain())));await p.unroute(glob);}
 console.log(JSON.stringify({paint:evidence.paint.length,markers:evidence.rects.length,pcm:evidence.pcm,missing:3,disposed:evidence.disposed}));
}finally{await browser.close();}
