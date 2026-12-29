import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});
 await p.goto(new URL("core/original-stock-sasuke-zy.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalSasukeZyThrows:load,isOriginalSasukeZyThrows:is}=await import(location.href),pack=await load();
  if(!is(pack)||is({...pack}))throw Error("expected owned original #966");
  const ctx=new OffscreenCanvas(450,270).getContext("2d",{willReadFrequently:true}),frames=[],audio=[];
  for(const [lo,hi] of [[456,470],[480,493]])for(let f=lo;f<=hi;f++){
   const boxes=[];
   for(const d of [-1,1]){
    ctx.clearRect(0,0,450,270);if(!pack.draw(ctx,f,225,210,d))throw Error("original draw "+f);
    if(!ctx.getImageData(0,0,450,270).data.some((v,i)=>i%4===3&&v>0))throw Error("blank "+f);
    const r=pack.attackArea(f,225,210,d);boxes.push(r);if(!pack.bodyArea(f,225,210,d))throw Error("missing body "+f);
   }
   if(boxes[0]&&(Math.abs(boxes[0].x+boxes[1].x+boxes[0].width-450)>1e-8||Math.abs(boxes[0].width-boxes[1].width)>1e-8))throw Error("marker not mirrored");
   frames.push([f,Boolean(boxes[0])]);
   if(pack.sound(f)){const a=pack.sound(f),c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),src=c.createBufferSource();src.buffer=a;src.connect(c.destination);src.start();const pcm=await c.startRendering();if(!pcm.getChannelData(0).some(v=>Math.abs(v)>.01))throw Error("silent");audio.push([f,pcm.length,pcm.sampleRate,pcm.numberOfChannels]);}
  }
  pack.dispose();return {painted:frames.length*2,markers:frames.filter(x=>x[1]).map(x=>x[0]),audio,disposed:!is(pack)};
 });
 assert.deepEqual(out.markers,[457,458,463,464,481,482,487,488,489,490,491]);assert.equal(out.painted,58);assert(out.disposed);
 assert.deepEqual(out.audio.map(x=>x.slice(0,2)),[[461,17280],[462,8261],[485,17280],[487,17792]]);
 for(const target of ["stock-sasuke-zy-throws/manifest.json","stock-sasuke-zy-throws/actor.png","stock-sasuke-zy-chain/sound-115.wav","stock-sasuke-super-success/118.wav","stock-sasuke-zy-motion/sound-684.wav"]){
  const pat="**/assets/"+target;let n=0;await p.route(pat,r=>{n++;return r.abort()});
  assert(await p.evaluate(async()=>!(await(await import(location.href)).loadOriginalSasukeZyThrows())));assert(n>0);await p.unroute(pat);
 }console.log(JSON.stringify(out));
}finally{await b.close();}
