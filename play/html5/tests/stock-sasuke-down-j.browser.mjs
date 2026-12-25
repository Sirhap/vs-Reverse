// Independent original F2/#548 S+J source clock. Fight consumption is not asserted here.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-down-j.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeDownJ,isOriginalSasukeDownJ}=await import(location.href),pack=await loadOriginalSasukeDownJ();
  const {enterSasukeDownJ,stepSasukeDownJ,readSasukeDownJGeometry,readSasukeDownJHit}=await import("./stock-sasuke-down-j.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,grounded:true};
  const {enterSasukeFirstJ,stepSasukeFirstJ,hasSasukeJ3DownJGrant}=await import("./stock-sasuke-first-j.mjs");
  const second=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ(),third=await(await import("./original-stock-sasuke-third-j.mjs")).loadOriginalSasukeThirdJ();
  if(!isOriginalSasukeDownJ(pack)||!second||!third)throw Error("source packs");
  const walk=facing=>createStockWalk("sasuke",{x:400,y:140,facing}),key={attack:true,down:true};
  const negative=[enterSasukeDownJ(pack,walk(1),{attack:true},opts),enterSasukeDownJ(pack,walk(1),{...key,up:true},opts),enterSasukeDownJ(pack,walk(1),key,{...opts,grounded:false}),enterSasukeDownJ({...pack},walk(1),key,opts)];
  let j=enterSasukeFirstJ(walk(1),{attack:true},opts),grant=[];
  for(let i=0;i<150&&j.pose!=="idle";i++){
   if(j.actionLabel==="砍3"){
    const live=hasSasukeJ3DownJGrant(j);
    if(live)grant.push(j.frame);
    if(!!enterSasukeDownJ(pack,j,key,{...opts,j3:j})!==live||enterSasukeDownJ(pack,j,key,{...opts,j3:{...j}}))throw Error("J3 source grant");
   }
   j=stepSasukeFirstJ(j,{animation:i%2===1,input:{attack:true},chainPack:second,j3Pack:third});
  }
  const m=await fetch("../assets/stock-sasuke-down-j/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=800;canvas.height=180;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeDownJ(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),motion=[],summon=[];
   while(s.pose!=="idle"){
    const frozen=stepSasukeDownJ(pack,s,{animation:true,worldRan:false});
    if(frozen!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);motion.push([s.frame,s.vecX,s.dampingX,s.steelBody,s.shadow,s.glow,s.qiDelta,s.shine]);
     ctx.clearRect(0,0,800,180);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,180).data.some((v,i)=>i%4===3&&v>0))throw Error("empty S+J pose "+s.frame);
     const id=m.shapes[s.frame-269],cell=m.cells[id];
     if(!cels.has(id)){
      const orig=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,180);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.add(id);
     }
     if(s.soundId){const bf=pack.sound(s.soundId);events.push([s.frame,s.soundId,bf.sampleRate,bf.numberOfChannels,bf.length]);}
     if(s.qiDelta)summon.push([s.frame,s.qiDelta]);
     const g=readSasukeDownJGeometry(pack,s)?.attack;
     if(g){const h=readSasukeDownJHit(pack,s,g);if(readSasukeDownJHit(pack,{...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
    }
    s=stepSasukeDownJ(pack,s,{animation:++tick%2===0});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,summon,idle:s.frame});
  }
  const srcCell=m.cells[m.shapes[277-269]],orig=ctx.drawImage.bind(ctx);
  ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,180);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
  pack.draw(ctx,277,0,0,1);const plain=ctx.getImageData(0,0,srcCell.crop[2],srcCell.crop[3]).data;
  pack.draw(ctx,277,0,0,1,{shadow:true});const shadow=ctx.getImageData(0,0,srcCell.crop[2],srcCell.crop[3]).data;
  delete ctx.drawImage;let pixels=0;
  for(let i=0;i<plain.length;i+=4){
   if(plain[i+3]!==shadow[i+3])throw Error("Shadow alpha changed");
   if(!plain[i+3])continue;
   pixels++;for(const [j,offset] of [28,99,207].entries())if(shadow[i+j]!==Math.min(255,plain[i+j]+offset))throw Error("Source shadow offset mismatch");
  }
  pack.dispose();second.dispose();third.dispose();return {pixels,negative,grant:[...new Set(grant)],results,disposed:!isOriginalSasukeDownJ(pack)&&!pack.draw(ctx,269,0,0,1)&&!pack.sound(115)};
 });
 assert(proof.disposed);assert(proof.pixels>100);assert.deepEqual(proof.negative,[null,null,null,null]);assert.deepEqual(proof.grant,[233,234,235,236,237,238,239]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:31},(_,i)=>269+i));assert.equal(r.idle,1);assert.equal(r.shapes,10);
  assert.deepEqual(r.events,[[274,115,44100,2,20700],[278,118,22050,2,8261]]);
  assert.deepEqual(r.summon,[[270,10]]);assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hurtType,h[1].hitType]),[279,280,281,282].map(f=>[f,"kj1",110,6,1,9]));
  assert.deepEqual(r.motion.find(v=>v[0]===277),[277,20*r.facing,.8,true,true,true,0,null]);assert.equal(r.motion.find(v=>v[0]===279)[7],648163);
  assert.deepEqual(r.motion.filter(v=>v[3]).map(v=>v[0]),Array.from({length:10},(_,i)=>277+i));
  assert.deepEqual(r.motion.filter(v=>v[4]).map(v=>v[0]),Array.from({length:12},(_,i)=>277+i));
 }
 for(const file of ["stock-sasuke-down-j/manifest.json","stock-sasuke-down-j/down-j.png","stock-sasuke-down-j/sound-115.wav","stock-sasuke-third-j/sound-118.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-down-j.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeDownJ()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
