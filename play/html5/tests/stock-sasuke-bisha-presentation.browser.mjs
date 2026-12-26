import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert(["localhost","127.0.0.1"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-bisha-presentation.mjs",root).href);
 const rows=await p.evaluate(async()=>{
  const {createSasukeBishaPresentation:create}=await import(location.href),{loadOriginalSasukeGroundBisha}=await import("./original-stock-sasuke-ground-bisha.mjs"),
   {loadOriginalStockBishaCutIn}=await import("./original-stock-bisha-cut-in.mjs"),{loadOriginalKonAudio}=await import("./original-kon-audio.mjs"),{loadOriginalKonEffects}=await import("./original-kon-effects.mjs"),
   {enterSasukeGroundBisha:enter,stepSasukeGroundBisha:step}=await import("./stock-sasuke-ground-bisha.mjs");
  const [src,cutIn,audio,effects]=await Promise.all([loadOriginalSasukeGroundBisha(),loadOriginalStockBishaCutIn(),loadOriginalKonAudio(),loadOriginalKonEffects()]);
  for(const [s,c,shared] of [[{},cutIn,{audio,effects}],[src,{}, {audio,effects}],[src,cutIn,{audio:{},effects}],[src,cutIn,{audio,effects:{}}]])if(create(s,c,shared,()=>{}))throw Error("foreign runtime");
  const out=[];
  for(const dir of [-1,1]){
   const ctx=new OffscreenCanvas(800,600).getContext("2d",{willReadFrequently:true}),clips=[],pcm=new OfflineAudioContext(1,44100,22050),starts=[];
   const view=create(src,cutIn,{audio,effects},buffer=>{const source=pcm.createBufferSource();source.buffer=buffer;source.connect(pcm.destination);source.start(clips.length*.15);clips.push(buffer.length);});
   const raw=ctx.drawImage.bind(ctx),stamps=[];
   ctx.drawImage=function(img,...args){stamps.push({w:img.width,h:img.height,blend:this.globalCompositeOperation,x:this.getTransform().a,face:img===src.face});return raw(img,...args);};
   let s=enter(src,{id:"sasuke",actorSymbol:548,active:"move",pose:"idle",actionState:0,x:400,y:570,qi:100,facing:dir,alive:true,grounded:true,inAir:false},{super:true});
   const slots=[],world=[];let walls=0,colors=0,flashes=0;
   while(s.pose==="bisha"&&walls<180){
    const previous=s,anim=++walls%2===1;view.advance(anim);const rect=src.area(s.frame,s.x+s.vecX*.5,s.y,dir,"bs10atm");
    s=step(src,s,{animation:anim,worldRan:!s.casterOnly,targetBody:s.frame===559?rect:null});
    if(!view.consume(s,400+dir*100,1)||view.consume(s,400,1)||view.consume({...s},400,1))throw Error("receipt replay");
    if(view.hidden()){
     if(!s.casterOnly)throw Error("back persists on resumed world");ctx.clearRect(0,0,800,600);
     const d=view.read();slots.push(d.face.slot);world.push(s.frame);if(!view.drawBack(ctx))throw Error("no cut-in");
     if(ctx.getImageData(2,2,1,1).data[3]!==255)throw Error("backdrop not painted");
    }
    if(view.drawFlash(ctx))flashes++;
    if(s.shine&&view.drawShine(ctx))colors++;
   }
   const recorded=await pcm.startRendering();const active=recorded.getChannelData(0).filter(x=>Math.abs(x)>.001).length;
   out.push({dir,slots:[...new Set(slots)],actualWalls:slots.length,span:[world[0],world.at(-1)],clips,active,faces:stamps.filter(o=>o.w===169&&o.h===120).length,
    mirrors:[...new Set(stamps.filter(o=>o.w===169&&o.h===120).map(o=>Math.sign(o.x)))],flashes,additive:stamps.filter(o=>o.blend==="lighter").length,colors});
  }
  src.dispose();cutIn.dispose();audio.dispose();effects.dispose();return out;
 });
 for(const w of rows){assert.deepEqual(w.slots,[w.dir===1?1:2]);assert.equal(w.actualWalls,34);assert.deepEqual(w.span,[541,557]);assert.deepEqual(w.clips,[13248,6696,11291]);
  assert(w.faces>=30&&w.flashes>12&&w.additive>12&&w.active>1500);assert.deepEqual(w.mirrors,[w.dir]);assert.equal(w.colors,1);}
 console.log(JSON.stringify(rows));
}finally{await b.close();}
