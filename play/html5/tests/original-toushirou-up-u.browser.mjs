import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [pack,down,wrong]=await Promise.all([M.loadOriginalToushirouUpU(),M.loadOriginalToushirouDownU(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouUpU(pack)||[down,wrong,{...pack}].some(M.isOriginalToushirouUpU))throw Error("wrong source brand");
  const canvas=new OffscreenCanvas(360,300),ctx=canvas.getContext("2d",{willReadFrequently:true});
  let draws=0;const hits=[],rects=[],pcm=[];
  for(let f=432;f<=458;f++){
   for(const face of [1,-1])for(const shadow of [false,true]){
    ctx.clearRect(0,0,360,300);if(!pack.draw(ctx,f,180,220,face,0,shadow))throw Error("missing "+f);
    const pixels=ctx.getImageData(0,0,360,300).data;let count=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){
     count++;if(shadow&&(pixels[i+1]<100||pixels[i+2]!==255))throw Error("wrong source blue afterimage");
    }
    if(!count)throw Error("blank source");draws++;
   }
   const a=pack.attackArea(f,0,0,1),z=pack.attackArea(f,0,0,-1);
   if(!pack.bodyArea(f,0,0,1)||Boolean(a)!==Boolean(z))throw Error("body/marker");
   if(a){
    if(Math.abs(a.x+a.width+z.x)>1e-8||Math.abs(a.width-z.width)>1e-8||a.height!==z.height||a.y!==z.y)throw Error("raw mirror");
    hits.push(f);rects.push([a.x,a.y,a.width,a.height]);
   }
  }
  for(const f of [436,437]){
   const a=pack.sound(f),c=new OfflineAudioContext(a.numberOfChannels,a.length,a.sampleRate),n=c.createBufferSource();
   n.buffer=a;n.connect(c.destination);n.start();const o=await c.startRendering();
   if(!Array.from({length:o.numberOfChannels},(_,i)=>o.getChannelData(i)).every(q=>q.some(v=>Math.abs(v)>.005)))throw Error("silent channel");
   pcm.push([o.length,o.sampleRate,o.numberOfChannels]);
  }
  const shorter=pack.sound(437).getChannelData(0),longer=down.sound(395).getChannelData(0);
  const clipped=shorter.length===16222&&longer.length===16231&&shorter.every((v,i)=>v===longer[i]);
  const blank=[431,459].every(f=>!pack.draw(ctx,f,180,220,1)&&!pack.bodyArea(f,0,0,1)&&!pack.attackArea(f,0,0,1));
  pack.dispose();down.dispose();wrong.dispose();
  return {draws,hits,rects,pcm,clipped,blank,disposed:!M.isOriginalToushirouUpU(pack)};
 });
 assert.equal(result.draws,108);assert.deepEqual(result.hits,Array.from({length:16},(_,i)=>440+i));
 const near=(a,b)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<1e-8));
 near(result.rects[0],[8.4,-56.47316284179688,45.41609878540039,54.33824624796398]);
 near(result.rects.at(-1),[1,-20.447894287109374,31.358854675292967,68.47087785601616]);
 assert.equal(new Set(result.rects.map(x=>x.join())).size,7);
 assert.deepEqual(result.pcm,[[13248,22050,2],[16222,11025,1]]);assert(result.clipped&&result.blank&&result.disposed);
 for(const f of ["stock-toushirou-up-u/manifest.json","stock-toushirou-up-u/actor.png","stock-toushirou-up-u/shadow.png","stock-toushirou-up-u/sound-276.wav","stock-toushirou-down-u/sound-62.wav"]){
  let missing=0;const route="**/assets/"+f;await p.route(route,r=>{missing++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouUpU()))&&missing===1,f);await p.unroute(route);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log(JSON.stringify({...result,missing:5}));
}finally{await b.close();}
