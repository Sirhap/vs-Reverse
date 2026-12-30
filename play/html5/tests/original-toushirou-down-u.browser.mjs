import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(base.hostname));
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),[pack,direction,u]=await Promise.all([M.loadOriginalToushirouDownU(),M.loadOriginalToushirouDirection(),M.loadOriginalToushirouU()]);
  if(!M.isOriginalToushirouDownU(pack)||M.isOriginalToushirouDownU(direction)||M.isOriginalToushirouDownU(u)||M.isOriginalToushirouDownU({...pack}))throw Error("original identity");
  const canvas=document.createElement("canvas");canvas.width=320;canvas.height=280;document.body.replaceChildren(canvas);const ctx=canvas.getContext("2d",{willReadFrequently:true});
  const hits=[],rects=[],pixels=[];let layered=0;
  for(let f=375;f<=416;f++){
   for(const facing of [1,-1]){
    ctx.clearRect(0,0,320,280);if(!pack.draw(ctx,f,160,220,facing))throw Error("missing pose");
    const count=ctx.getImageData(0,0,320,280).data.filter((x,i)=>i%4===3&&x>0).length;
    if(!count)throw Error("blank "+f);pixels.push(count);if(f>=395&&f<=406)layered++;
   }
   const a=pack.attackArea(f,0,0,1),z=pack.attackArea(f,0,0,-1),body=pack.bodyArea(f,0,0,1);
   if(!body)throw Error("missing original body");
   if(a){hits.push(f);rects.push([a.x,a.y,a.width,a.height]);if(!z||Math.abs(a.x+a.width+z.x)>1e-8||Math.abs(a.width-z.width)>1e-8||a.height!==z.height||a.y!==z.y)throw Error("mirror");}
   else if(z)throw Error("extra mirror marker");
  }
  const pcm=[];
  for(const f of [376,395]){
   const src=pack.sound(f),c=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=c.createBufferSource();n.buffer=src;n.connect(c.destination);n.start();const o=await c.startRendering();
   pcm.push([o.length,o.sampleRate,o.numberOfChannels,o.getChannelData(0).some(x=>Math.abs(x)>.005)]);
  }
  const a=pack.sound(376).getChannelData(0),same=direction.sound(283).getChannelData(0);const reuse=a.length===same.length&&a.every((v,i)=>v===same[i]);
  const blank=[374,417].every(f=>!pack.draw(ctx,f,160,220,1)&&!pack.bodyArea(f,0,0,1)&&!pack.attackArea(f,0,0,1));
  const silent=[375,377,394,396,416].every(f=>pack.sound(f)===null);
  pack.dispose();direction.dispose();u.dispose();
  return {hits,rects,pixels:[pixels.length,Math.min(...pixels),Math.max(...pixels)],layered,pcm,reuse,blank,silent,disposed:!M.isOriginalToushirouDownU(pack)};
 });
 assert.deepEqual(result.hits,[397,398,399]);const expected=[-26.7,-48.2674072265625,96.02278137207031,98.48007058398798];
 for(const r of result.rects)r.forEach((v,i)=>assert(Math.abs(v-expected[i])<1e-8,JSON.stringify({v,expected})));
 assert.equal(result.pixels[0],84);assert(result.pixels[1]>0&&result.layered===24&&result.reuse&&result.blank&&result.silent&&result.disposed);
 assert.deepEqual(result.pcm,[[6765,11025,1,true],[16231,11025,1,true]]);
 for(const f of ["stock-toushirou-down-u/manifest.json","stock-toushirou-down-u/actor.png","stock-toushirou-down-u/sound-62.wav","stock-toushirou-direction/sound-190.wav"]){
  let missing=0;const pattern="**/assets/"+f;await p.route(pattern,r=>{missing++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouDownU()))&&missing===1);await p.unroute(pattern);
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log(JSON.stringify({...result,missing:4}));
}finally{await b.close();}
