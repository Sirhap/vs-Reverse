// Independent original ordinary Sasuke W+U #548 source clock and two simultaneous source voices.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-up-u.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeUpU,isOriginalSasukeUpU}=await import(location.href),pack=await loadOriginalSasukeUpU();
  const {enterSasukeUpU,stepSasukeUpU,readSasukeUpUGeometry,readSasukeUpUHit}=await import("./stock-sasuke-up-u.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,grounded:true},key={skill:true,up:true};
  if(!isOriginalSasukeUpU(pack))throw Error("source pack");
  const walk=facing=>createStockWalk("sasuke",{x:400,y:160,facing});
  const negative=[enterSasukeUpU(pack,walk(1),{skill:true},opts),enterSasukeUpU(pack,walk(1),{...key,down:true},opts),enterSasukeUpU(pack,walk(1),key,{...opts,grounded:false}),enterSasukeUpU({...pack},walk(1),key,opts),enterSasukeUpU(pack,{...walk(1),pose:"attack",frame:383,actionLabel:"招1"},key,opts)];
  const gp=await(await import("./original-stock-sasuke-ground-u.mjs")).loadOriginalSasukeGroundU();
  const {enterSasukeGroundU,stepSasukeGroundU}=await import("./stock-sasuke-ground-u.mjs");
  let g=enterSasukeGroundU(gp,walk(1),{skill:true},opts),grant=[];
  while(g.pose==="attack"){
   const grantOpts={alive:true,grounded:false,groundU:g};
   if(enterSasukeUpU(pack,g,key,grantOpts))grant.push(g.frame);
   if(enterSasukeUpU(pack,g,key,{...grantOpts,groundU:{...g}}))throw Error("forged grant");
   g=stepSasukeGroundU(gp,g,{animation:true,physical:{...g,inAir:g.frame>=378}});
  }
  const walking=!!enterSasukeUpU(pack,{...walk(1),pose:"walk",frame:10,vecX:8},key,opts);
  gp.dispose();
  const m=await fetch("../assets/stock-sasuke-up-u/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=800;canvas.height=240;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeUpU(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),motion=[],qi=[];
   while(s.pose==="attack"){
    if(stepSasukeUpU(pack,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);motion.push([s.frame,s.motion,s.brake,s.shadow]);
     ctx.clearRect(0,0,800,240);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,240).data.some((v,i)=>i%4===3&&v>0))throw Error("empty W+U pose "+s.frame);
     const id=m.shapes[s.frame-454],cell=m.cells[id];
     if(!cels.has(id)){
      const orig=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,240);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");
      const base=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data;
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,240);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1,{shadow:true});delete ctx.drawImage;
      const tint=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data;
      for(let i=0;i<base.length;i+=4){if(base[i+3]!==tint[i+3]||base[i+3]&&[28,99,207].some((v,k)=>tint[i+k]!==Math.min(255,base[i+k]+v)))throw Error("source shadow pixels");}
      cels.add(id);
     }
     for(const id of s.soundIds){const bf=pack.sound(id);events.push([s.frame,id,bf.sampleRate,bf.numberOfChannels,bf.length]);}
     if(s.qiDelta)qi.push([s.frame,s.qiDelta]);
     const g=readSasukeUpUGeometry(pack,s)?.attack;
     if(g){const h=readSasukeUpUHit(pack,s,g);if(readSasukeUpUHit(pack,{...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
    }
    s=stepSasukeUpU(pack,s,{animation:++tick%2===0,physical:{...s,inAir:facing===-1&&s.frame>=456}});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,qi,end:[s.frame,s.pose]});
  }
  pack.dispose();return {negative,grant,walking,results,disposed:!isOriginalSasukeUpU(pack)&&!pack.draw(ctx,454,0,0,1)&&!pack.sound(62)};
 });
 assert(proof.disposed);assert(proof.walking);assert.deepEqual(proof.grant,[384,385,386,387,388]);assert.deepEqual(proof.negative,[null,null,null,null,null]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:23},(_,i)=>454+i));assert.deepEqual(r.end,r.facing===1?[1,"idle"]:[67,"handoff"]);assert.equal(r.shapes,11);
  assert.deepEqual(r.events,[[460,155,44100,2,19584],[460,53,44100,1,8064],[468,62,44100,2,31104],[468,53,44100,1,8064]]);
  assert.deepEqual(r.qi,[[455,5]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hity,h[1].hurtTime,h[1].hurtType,h[1].hitType,h[1].isBreakDef]),[460,461].map(f=>[f,"zh3",50,7,-7,700,0,3,false]).concat([468,469].map(f=>[f,"zh31",60,10,-5,0,1,3,false])));
  assert.deepEqual(r.motion.filter(v=>v[1]||v[2]),[[456,{x:13.6*r.facing,y:-8},null,true],[465,null,{x:.4,y:.4},true]]);
  assert.deepEqual(r.motion.filter(v=>v[3]).map(v=>v[0]),Array.from({length:17},(_,i)=>456+i));
 }
 for(const file of ["stock-sasuke-up-u/manifest.json","stock-sasuke-up-u/up-u.png","stock-sasuke-up-j/sound-155.wav","stock-sasuke-first-j/sound-53.wav","stock-sasuke-up-u/sound-62.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-up-u.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeUpU()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
