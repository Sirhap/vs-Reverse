// Original ordinary #548 neutral U, layered art, source teleport and absent markers.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-ground-u.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeGroundU,isOriginalSasukeGroundU}=await import(location.href),pack=await loadOriginalSasukeGroundU();
  const {enterSasukeGroundU,stepSasukeGroundU,readSasukeGroundUGeometry,readSasukeGroundUHit,hasSasukeGroundUUpUGrant}=await import("./stock-sasuke-ground-u.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,grounded:true};
  const {enterSasukeFirstJ,stepSasukeFirstJ,hasSasukeJ2GroundUGrant}=await import("./stock-sasuke-first-j.mjs");
  const second=await(await import("./original-stock-sasuke-second-j.mjs")).loadOriginalSasukeSecondJ();
  if(!isOriginalSasukeGroundU(pack)||!second)throw Error("source packs");
  const walk=facing=>createStockWalk("sasuke",{x:facing===1?300:500,y:160,facing}),key={skill:true};
  const negative=[enterSasukeGroundU(pack,walk(1),{attack:true},opts),enterSasukeGroundU(pack,walk(1),{...key,up:true},opts),enterSasukeGroundU(pack,walk(1),key,{...opts,grounded:false}),enterSasukeGroundU({...pack},walk(1),key,opts)];
  let j=enterSasukeFirstJ(walk(1),{attack:true},opts),grant=[];
  for(let i=0;i<120&&j.pose!=="idle";i++){
   if(j.actionLabel==="砍2"){
    const live=hasSasukeJ2GroundUGrant(j);if(live)grant.push(j.frame);
    if(!!enterSasukeGroundU(pack,j,key,{...opts,j2:j})!==live||enterSasukeGroundU(pack,j,key,{...opts,j2:{...j}}))throw Error("J2 source grant");
   }
   j=stepSasukeFirstJ(j,{animation:i%2===1,input:{attack:true},chainPack:second});
  }
  const m=await fetch("../assets/stock-sasuke-ground-u/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=800;canvas.height=250;
  const results=[];
  for(const facing of [1,-1]){
   const target={x:400,y:140};let s=enterSasukeGroundU(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),noBody=[],blank=[],qi=[],teleport=[],motion=[],grants=[],layered=[];
   while(s.pose==="attack"){
    if(stepSasukeGroundU(pack,s,{animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);
     const g=readSasukeGroundUGeometry(pack,s);
     if(!g.body)noBody.push(s.frame);
     if(g.blank)blank.push(s.frame);
     if(s.teleported)teleport.push([s.frame,s.x,s.y,s.facing]);
     if(s.motion)motion.push([s.frame,s.motion]);if(s.brake)motion.push([s.frame,s.brake]);
     if(s.qiDelta)qi.push([s.frame,s.qiDelta]);if(hasSasukeGroundUUpUGrant(s))grants.push(s.frame);
     ctx.clearRect(0,0,800,250);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing))throw Error("source draw admission");
     const ink=ctx.getImageData(0,0,800,250).data.some((v,i)=>i%4===3&&v>0);
     if(ink===g.blank)throw Error("authored blank/cel disagreement "+s.frame);
     const expected=m.layers[s.frame],actual=[];
     const orig=ctx.drawImage.bind(ctx),samples=[];
     ctx.drawImage=(img,sx,sy,sw,sh,dx,dy,w,h)=>{actual.push([sx,sy,sw,sh,dx,dy,w,h]);samples.push([img,sx,sy,sw,sh]);};
     pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
     if(actual.length!==expected.length)throw Error("missing source depth");
     if(expected.length===2)layered.push(s.frame);
     for(let i=0;i<expected.length;i++){
      const layer=expected[i],cell=m.cells[layer.id];
      const args=[...cell.crop,(-11+layer.x+cell.left)/20,(-454+65582/65536*(layer.y+cell.top))/20,cell.width,cell.height];
      if(actual[i].some((v,k)=>Math.abs(v-args[k])>1e-9))throw Error("source transform mismatch");
      if(cels.has(layer.id))continue;
      ctx.clearRect(0,0,800,250);orig(...samples[i],0,0,cell.crop[2],cell.crop[3]);
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.add(layer.id);
     }
     if(s.soundId){const bf=pack.sound(s.soundId);events.push([s.frame,s.soundId,bf.sampleRate,bf.numberOfChannels,bf.length]);}
     if(g.attack){const h=readSasukeGroundUHit(pack,s,g.attack);if(readSasukeGroundUHit(pack,{...s},g.attack))throw Error("forged strike");hits.push([s.frame,h.hitVO,g.attack]);}
    }
    // The timeline does not invent physics: supply the actual host position,
    // including air status at the original idle/fall boundary.
    const physical={...s,inAir:facing===-1&&s.frame>=378};
    s=stepSasukeGroundU(pack,s,{animation:++tick%2===0,physical,target});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,noBody,blank,layered,qi,teleport,motion,grants,end:[s.frame,s.pose,s.inAir]});
  }
  let without=enterSasukeGroundU(pack,walk(1),key,opts);
  while(without.frame<366)without=stepSasukeGroundU(pack,without,{animation:true});
  const missingTarget=[without.teleported,without.x,without.frame];
  pack.dispose();second.dispose();return {negative,grant:[...new Set(grant)],missingTarget,results,disposed:!isOriginalSasukeGroundU(pack)&&!pack.draw(ctx,360,0,0,1)&&!pack.sound(53)};
 });
 assert(proof.disposed);assert.deepEqual(proof.negative,[null,null,null,null]);assert.deepEqual(proof.grant,[203,204,205,206,207,208,209]);assert.deepEqual(proof.missingTarget,[false,300,366]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:29},(_,i)=>360+i));assert.equal(r.shapes,12);assert.deepEqual(r.noBody,[363,364,365,366,367,368,369]);assert.deepEqual(r.blank,[366,367,368]);assert.deepEqual(r.layered,[370,371,372,373,374]);
  assert.deepEqual(r.qi,[[361,5]]);assert.deepEqual(r.teleport,[[366,400-30*r.facing,140,r.facing]]);
  assert.deepEqual(r.motion,[[378,{x:5.6*r.facing,y:-5.6}],[384,{x:.4,y:.4}]]);assert.deepEqual(r.grants,[384,385,386,387,388]);
  assert.deepEqual(r.events,[[366,155,44100,2,19584],[372,53,44100,1,8064],[376,50,44100,2,11520],[377,53,44100,1,8064]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hity,h[1].hurtType]),[373,374,375].map(f=>[f,"zh1",40,3,-3,0]).concat([380,381,382].map(f=>[f,"zh12",70,5,-5,1])));
  assert.deepEqual(r.end,r.facing===1?[1,"idle",false]:[67,"handoff",true]);
 }
 for(const file of ["stock-sasuke-ground-u/manifest.json","stock-sasuke-ground-u/ground-u.png","stock-sasuke-up-j/sound-155.wav","stock-sasuke-first-j/sound-50.wav","stock-sasuke-first-j/sound-53.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-ground-u.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeGroundU()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
