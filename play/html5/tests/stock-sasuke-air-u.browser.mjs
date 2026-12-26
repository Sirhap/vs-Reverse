// Original source dive loop and real floor callback, not a fixed air timer.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-air-u.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeAirU,isOriginalSasukeAirU}=await import(location.href),pack=await loadOriginalSasukeAirU();
  const {enterSasukeAirU,stepSasukeAirU,readSasukeAirUGeometry,readSasukeAirUHit,hasSasukeAirUGroundJGrant}=await import("./stock-sasuke-air-u.mjs");
  const {enterSasukeAirJ,stepSasukeAirJ}=await import("./stock-sasuke-air-j.mjs"),jp=await(await import("./original-stock-sasuke-air-j.mjs")).loadOriginalSasukeAirJ();
  if(!isOriginalSasukeAirU(pack)||!jp)throw Error("source pack");
  const seed=facing=>({id:"sasuke",actorSymbol:548,active:"move",move:{jumpState:{phase:"midair"}},x:400,y:120,facing}),opts={alive:true,airborne:true,airHitTimes:1},key={skill:true};
  const negative=[enterSasukeAirU(pack,seed(1),{attack:true},opts),enterSasukeAirU(pack,seed(1),{skill:true,attack:true},opts),enterSasukeAirU(pack,seed(1),key,{...opts,airborne:false}),
   enterSasukeAirU({...pack},seed(1),key,opts),enterSasukeAirU(pack,seed(1),key,{...opts,airHitTimes:0}),enterSasukeAirU(pack,{...seed(1),move:{jumpState:{phase:"windup"}}},key,opts)];
  let j=enterSasukeAirJ(jp,seed(1),{attack:true},opts),chain=[];
  while(j.pose==="air-j"){
   if(enterSasukeAirU(pack,j,key,{...opts,airHitTimes:0,j}))chain.push(j.frame);
   if(enterSasukeAirU(pack,j,key,{...opts,airHitTimes:0,j:{...j}}))throw Error("forged air grant");
   j=stepSasukeAirJ(jp,j,{}, {animation:true});
  }
  const m=await fetch("../assets/stock-sasuke-air-u/manifest.json").then(r=>r.json()),cv=document.createElement("canvas"),ctx=cv.getContext("2d");
  cv.width=800;cv.height=300;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeAirU(pack,seed(facing),key,opts),loops=0;
   const events=[],hits=[],frames=[],cells=new Set(),shadows=[],grant=[],landings=[],motion=[];
   while(s.pose==="air-u"){
    if(stepSasukeAirU(pack,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    frames.push(s.frame);if(s.looped)loops++;if(s.shadow)shadows.push(s.frame);if(s.enteredFloor)landings.push([s.frame,s.shake,s.airHitTimes,s.jumpTimes]);
    if(s.motion)motion.push([s.frame,s.motion]);
    if(hasSasukeAirUGroundJGrant(s))grant.push(s.frame);
    if(hasSasukeAirUGroundJGrant({...s}))throw Error("forged landing J grant");
    ctx.clearRect(0,0,800,300);
    if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,300).data.some((v,i)=>i%4===3&&v>0))throw Error("empty pose");
    const id=m.shapes[s.frame-112],cell=m.cells[id];
    if(!cells.has(id)){
     const orig=ctx.drawImage.bind(ctx);ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,300);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
     pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
     const rgba=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data;
     const alpha=rgba.filter((_,i)=>i%4===3),pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
     if(pin!==cell.alpha)throw Error("alpha");
     ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,300);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
     pack.draw(ctx,s.frame,0,0,1,{shadow:true});delete ctx.drawImage;
     const tint=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data;
     for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]!==tint[i+3]||rgba[i+3]&&[28,99,207].some((v,k)=>tint[i+k]!==Math.min(255,rgba[i+k]+v)))throw Error("shadow");
     cells.add(id);
    }
    if(s.soundId){const a=pack.sound(s.soundId);events.push([s.frame,s.soundId,a.sampleRate,a.numberOfChannels,a.length]);}
    const g=readSasukeAirUGeometry(pack,s);
    if(g.attack){const h=readSasukeAirUHit(pack,s,g.attack);if(!h||readSasukeAirUHit(pack,{...s},g.attack))throw Error("source geometry");hits.push([s.frame,h.hitVO,g.attack]);}
    const floor=s.phase==="dive"&&loops===1&&s.frame===120;
    // Explicit floor supplied by the host after one complete source loop;
    // F125 alone must never produce landing.
    s=stepSasukeAirU(pack,s,{animation:!floor||facing===-1,physical:{...s,inAir:s.phase==="dive"&&!floor}});
   }
   results.push({facing,events,hits,frames,shadows,grant,landings,motion,loops,cells:cells.size,end:s.frame});
  }
  pack.dispose();jp.dispose();return {negative,chain,results,disposed:!isOriginalSasukeAirU(pack)&&!pack.draw(ctx,112,0,0,1)&&!pack.sound(62)};
 });
 assert(proof.disposed);assert.deepEqual(proof.negative,Array(6).fill(null));assert.deepEqual(proof.chain,[93,94,95,96]);
 for(const r of proof.results){
  assert.equal(r.loops,1);assert.equal(r.end,1);assert.equal(r.cells,8);assert(!r.frames.includes(125));
  assert.deepEqual(r.events,[[113,62,44100,2,31104],[115,65,11025,2,8064],[115,65,11025,2,8064],[127,70,11025,2,9216]]);
  assert.deepEqual(r.motion,[[113,{x:0,y:12}]]);assert.deepEqual(r.landings,[[r.facing===1?126:127,{x:0,y:3},1,2]]);
  assert.deepEqual(r.grant,[133,134,135,136,137,138,139]);
  assert(r.shadows.every(f=>f>=113&&f<=124));assert(r.hits.every(h=>h[1].id==="tz"&&h[1].power===50&&h[1].hitx===1&&h[1].hity===10&&h[1].hurtTime===600&&h[1].hurtType===0&&h[1].hitType===1));
  const a=r.hits.find(h=>h[0]===114)[2],z=r.hits.find(h=>h[0]===127)[2];
  assert(Math.abs(a.right-a.left-(23*1319+51375*810)/65536/20)<1e-9);
  assert(Math.abs(z.right-z.left-(17*1319+89778*810)/65536/20)<1e-9);
 }
 for(const file of ["stock-sasuke-air-u/manifest.json","stock-sasuke-air-u/air-u.png","stock-sasuke-up-u/sound-62.wav","stock-sasuke-air-u/sound-65.wav","stock-sasuke-air-u/sound-70.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered"}));await q.goto(new URL("core/original-stock-sasuke-air-u.mjs",root).href);
  assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeAirU()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
