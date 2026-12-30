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
  const [j,chain,other]=await Promise.all([M.loadOriginalToushirouDirection(),M.loadOriginalToushirouJ23(),W.loadOriginalToushirouWanjieFirstJ()]);
  if(!M.isOriginalToushirouDirection(j)||[chain,other,{...j}].some(M.isOriginalToushirouDirection))throw Error("wrong source brand");
  const canvas=document.createElement("canvas");canvas.width=340;canvas.height=280;
  const ctx=canvas.getContext("2d",{willReadFrequently:true}),hits=[],layers=[],pcm=[];
  let draws=0;
  const paint=ctx.drawImage.bind(ctx);
  ctx.drawImage=(...args)=>{layers.push(ctx.globalAlpha);paint(...args);};
  for(let f=214;f<=303;f++){
   const valid=f>=215&&f<=247||f>=249&&f<=277||f>=282&&f<=302;
   for(const face of [1,-1]){
    layers.length=0;ctx.clearRect(0,0,340,280);
    if(j.draw(ctx,f,170,200,face)!==valid||!!j.bodyArea(f,0,0,face)!==valid)throw Error("source gap "+f);
    if(!valid)continue;
    if(layers.join()!==(f>=221&&f<=238?"1,"+205/256:"1")||!ctx.getImageData(0,0,340,280).data.some(v=>v))throw Error("layer "+f);
    draws++;
   }
   for(const method of ["attackArea","bodyArea"]){
    const a=j[method](f,0,0,1),b=j[method](f,0,0,-1);
    if(!a&&!b)continue;
    if(!a||!b||Math.abs(a.x+a.width+b.x)>1e-8||a.y!==b.y||a.height!==b.height)throw Error("mirror "+f);
    if(method==="attackArea")hits.push(f);
   }
  }
  for(const [f,l,r] of [[219],[220,15999,16307],[250],[255,20307,20615],[283],[288,20369,20665]]){
   const src=j.sound(f),c=new OfflineAudioContext(src.numberOfChannels,src.length,src.sampleRate),n=c.createBufferSource();
   n.buffer=src;n.connect(c.destination);n.start();
   const out=await c.startRendering(),a=out.getChannelData(0);
   if(!a.some(v=>Math.abs(v)>.005)||out.sampleRate!==11025)throw Error("silent "+f);
   if(l&&!a.every((v,i)=>Math.abs(v*r/l-out.getChannelData(1)[i])<1e-6))throw Error("envelope "+f);
   if(f===219&&!a.every((v,i)=>v===j.sound(250).getChannelData(0)[i+500]))throw Error("InPoint");
   if(f===255&&!a.every((v,i)=>Math.abs(v*20369/l-chain.sound(195).getChannelData(0)[i])<1e-6))throw Error("shared PCM");
   pcm.push([out.length,out.numberOfChannels]);
  }
  j.dispose();chain.dispose();other.dispose();
  if(M.isOriginalToushirouDirection(j)||j.draw(ctx,222,0,0,1)||j.sound(219))throw Error("retired");
  return {hits,draws,pcm};
 });
 assert.equal(result.draws,166);
 assert.deepEqual(result.hits,[...Array.from({length:15},(_,i)=>222+i),260,261,265,266,286,287,292,293,294,295,296]);
 assert.deepEqual(result.pcm,[[4007,1],[8116,2],[4507,1],[4130,2],[6765,1],[16029,2]]);
 for(const f of ["manifest.json","actor.png","sound-144-in2000.wav","sound-145.wav","sound-144.wav","sound-190.wav","sound-191.wav","../stock-toushirou-j23/sound-129.wav"]){
  const target=new URL("assets/stock-toushirou-direction/"+f,base).href;
  let blocked=0;await p.route(target,r=>{blocked++;return r.abort();});
  assert(await p.evaluate(async()=>!(await(await import("./original-stock-toushirou.mjs")).loadOriginalToushirouDirection()))&&blocked===1,f);
  await p.unroute(target);
 }
 assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 console.log(JSON.stringify({...result,missing:8}));
}finally{await b.close();}
