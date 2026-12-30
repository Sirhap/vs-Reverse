import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright");
const base=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1"].includes(base.hostname)&&!base.search&&!base.hash);
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"}),external=[],errors=[];
 p.on("pageerror",e=>errors.push(e.message));
 await p.route("**/*",r=>{if(new URL(r.request().url()).origin===base.origin)return r.continue();external.push(r.request().url());return r.abort();});
 await p.goto(new URL("core/original-stock-toushirou.mjs",base).href);
 const result=await p.evaluate(async()=>{
  const M=await import("./original-stock-toushirou.mjs"),W=await import("./original-stock-toushirou-wanjie.mjs");
  const [u,d,other]=await Promise.all([M.loadOriginalToushirouU(),M.loadOriginalToushirouDirection(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouU(u)||[d,other,{...u}].some(M.isOriginalToushirouU))throw Error("wrong group");
  const canvas=new OffscreenCanvas(360,240),ctx=canvas.getContext("2d",{willReadFrequently:true}),hits=[],pcm=[];
  let draws=0;
  for(let f=315;f<=346;f++){
   for(const face of [1,-1])for(const shadow of [false,true]){
    ctx.clearRect(0,0,360,240);
    if(!u.draw(ctx,f,180,180,face,0,shadow))throw Error("missing "+f);
    const pixels=ctx.getImageData(0,0,360,240).data;
    let count=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]===255){
     count++;if(shadow&&(pixels[i+1]<100||pixels[i+2]!==255))throw Error("wrong shadow");
    }
    if(!count)throw Error("empty frame");draws++;
   }
   const a=u.attackArea(f,0,0,1),b=u.attackArea(f,0,0,-1);
   if(!u.bodyArea(f,0,0,1)||Boolean(a)!==Boolean(b))throw Error("body or mirror");
   if(a){
    const sx=[58175,105799,146026,166443,118814,105952,127272,108404][Math.min(7,(f-321)>>1)];
    if(Math.abs(a.x+a.width+b.x)>1e-7||Math.abs(a.width-1319*sx/65536/20)>1e-7)throw Error("marker");
    hits.push(f);
   }
  }
  for(const f of [317,320]){
   const src=u.sound(f),c=new OfflineAudioContext(1,src.length,src.sampleRate),n=c.createBufferSource();
   n.buffer=src;n.connect(c.destination);n.start();
   const out=await c.startRendering();
   if(!out.getChannelData(0).some(v=>Math.abs(v)>.005))throw Error("silent");
   pcm.push([out.length,out.sampleRate,src.numberOfChannels]);
  }
  for(const f of [314,347])if(u.draw(ctx,f,100,100,1)||u.bodyArea(f,0,0,1)||u.sound(f))throw Error("gap");
  u.dispose();d.dispose();other.dispose();if(M.isOriginalToushirouU(u)||u.draw(ctx,320,0,0,1))throw Error("disposed");
  return {draws,hits,pcm};
 });
 assert.equal(result.draws,128);assert.deepEqual(result.hits,Array.from({length:18},(_,i)=>321+i));
 assert.deepEqual(result.pcm,[[13894,11025,1],[11507,11025,1]]);
 for(const name of ["manifest.json","actor.png","shadow.png","sound-196.wav","sound-199.wav"]){
  const target="**/assets/stock-toushirou-u/"+name;let count=0;
  await p.route(target,r=>{count++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouU()))&&count===1,name);
  await p.unroute(target);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...result,missing:5}));
}finally{await b.close();}
