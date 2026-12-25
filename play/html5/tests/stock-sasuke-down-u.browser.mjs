// Independent original ordinary Sasuke S+U #548 source clock and two simultaneous source voices.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-down-u.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeDownU,isOriginalSasukeDownU}=await import(location.href),pack=await loadOriginalSasukeDownU();
  const {enterSasukeDownU,stepSasukeDownU,readSasukeDownUGeometry,readSasukeDownUHit}=await import("./stock-sasuke-down-u.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,grounded:true},key={skill:true,down:true};
  if(!isOriginalSasukeDownU(pack))throw Error("source pack");
  const walk=facing=>createStockWalk("sasuke",{x:400,y:160,facing});
  const negative=[enterSasukeDownU(pack,walk(1),{skill:true},opts),enterSasukeDownU(pack,walk(1),{...key,up:true},opts),enterSasukeDownU(pack,walk(1),key,{...opts,grounded:false}),enterSasukeDownU({...pack},walk(1),key,opts),enterSasukeDownU(pack,{...walk(1),pose:"walk",frame:10,vecX:8},key,opts)];
  const m=await fetch("../assets/stock-sasuke-down-u/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=800;canvas.height=240;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeDownU(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),motion=[],qi=[];
   while(s.pose==="attack"){
    if(stepSasukeDownU(pack,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);motion.push([s.frame,s.vecX,s.dampingX,s.shine]);
     ctx.clearRect(0,0,800,240);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,240).data.some((v,i)=>i%4===3&&v>0))throw Error("empty S+U pose "+s.frame);
     const id=m.shapes[s.frame-416],cell=m.cells[id];
     if(!cels.has(id)){
      const orig=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,240);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.add(id);
     }
     for(const id of s.soundIds){const bf=pack.sound(id);events.push([s.frame,id,bf.sampleRate,bf.numberOfChannels,bf.length]);}
     if(s.qiDelta)qi.push([s.frame,s.qiDelta]);
     const g=readSasukeDownUGeometry(pack,s)?.attack;
     if(g){const h=readSasukeDownUHit(pack,s,g);if(readSasukeDownUHit(pack,{...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
    }
    s=stepSasukeDownU(pack,s,{animation:++tick%2===0});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,qi,idle:s.frame});
  }
  pack.dispose();return {negative,results,disposed:!isOriginalSasukeDownU(pack)&&!pack.draw(ctx,416,0,0,1)&&!pack.sound(115)};
 });
 assert(proof.disposed);assert.deepEqual(proof.negative,[null,null,null,null,null]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:26},(_,i)=>416+i));assert.equal(r.idle,1);assert.equal(r.shapes,8);
  assert.deepEqual(r.events,[[428,115,44100,2,23040],[428,118,22050,2,8261]]);
  assert.deepEqual(r.qi,[[417,10]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hity,h[1].hurtTime,h[1].hurtType,h[1].hitType,h[1].isBreakDef]),[432,433].map(f=>[f,"zh2",70,7,-7,500,0,9,true]));
  assert.deepEqual(r.motion.find(v=>v[0]===428),[428,16*r.facing,1.6,null]);assert.equal(r.motion.find(v=>v[0]===432)[3],648163);
  assert(r.motion.filter(v=>v[0]<428).every(v=>v[1]===0));
 }
 for(const file of ["stock-sasuke-down-u/manifest.json","stock-sasuke-down-u/down-u.png","stock-sasuke-up-j/sound-115.wav","stock-sasuke-third-j/sound-118.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-down-u.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeDownU()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
