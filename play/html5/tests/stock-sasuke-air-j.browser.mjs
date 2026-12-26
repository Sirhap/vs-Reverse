// Independent original ordinary Sasuke airborne J #548 source clock and clipped sound.
import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname)&&!root.search);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-sasuke-air-j.mjs",root).href);
 const proof=await p.evaluate(async()=>{
  const {loadOriginalSasukeAirJ,isOriginalSasukeAirJ}=await import(location.href),pack=await loadOriginalSasukeAirJ();
  const {enterSasukeAirJ,stepSasukeAirJ,readSasukeAirJGeometry,readSasukeAirJHit,hasSasukeAirJAirUGrant}=await import("./stock-sasuke-air-j.mjs");
  const {createStockWalk}=await import("./stock-walk.mjs"),opts={alive:true,airborne:true,airHitTimes:1},key={attack:true};
  if(!isOriginalSasukeAirJ(pack))throw Error("source pack");
  const walk=facing=>({...createStockWalk("sasuke",{x:400,y:160,facing}),active:"move",move:{jumpState:{phase:"midair"}}});
  const negative=[enterSasukeAirJ(pack,walk(1),{skill:true},opts),enterSasukeAirJ(pack,walk(1),{...key,attack:false,skill:true},opts),enterSasukeAirJ(pack,walk(1),key,{...opts,airborne:false}),enterSasukeAirJ({...pack},walk(1),key,opts),enterSasukeAirJ(pack,walk(1),key,{...opts,airHitTimes:0}),enterSasukeAirJ(pack,{...walk(1),move:{jumpState:{phase:"windup"}}},key,opts)];
  const priority=!!enterSasukeAirJ(pack,walk(1),{attack:true,skill:true,dash:true,super:true},opts);
  const m=await fetch("../assets/stock-sasuke-air-j/manifest.json").then(r=>r.json()),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=800;canvas.height=240;
  const results=[];
  for(const facing of [1,-1]){
   let s=enterSasukeAirJ(pack,walk(facing),key,opts),tick=0;
   const events=[],hits=[],frames=[],cels=new Set(),motion=[],qi=[];
   while(s.pose==="air-j"){
    if(stepSasukeAirJ(pack,s,{}, {animation:true,worldRan:false})!==s)throw Error("frozen world advanced");
    if(tick%2===0){
     frames.push(s.frame);motion.push([s.frame,s.x,s.y,s.isApplyG,s.airHitTimes,s.jumpTimes,s.airSkill]);
     if(hasSasukeAirJAirUGrant(s)!==s.airSkill||hasSasukeAirJAirUGrant({...s}))throw Error("source air U grant");
     ctx.clearRect(0,0,800,240);
     if(!pack.draw(ctx,s.frame,s.x,s.y,s.facing)||!ctx.getImageData(0,0,800,240).data.some((v,i)=>i%4===3&&v>0))throw Error("empty air J pose "+s.frame);
     const id=m.shapes[s.frame-85],cell=m.cells[id];
     if(!cels.has(id)){
      const orig=ctx.drawImage.bind(ctx);
      ctx.drawImage=(img,sx,sy,sw,sh)=>{ctx.resetTransform();ctx.clearRect(0,0,800,240);return orig(img,sx,sy,sw,sh,0,0,sw,sh);};
      pack.draw(ctx,s.frame,0,0,1);delete ctx.drawImage;
      const alpha=ctx.getImageData(0,0,cell.crop[2],cell.crop[3]).data.filter((_,i)=>i%4===3);
      const pin=[...new Uint8Array(await crypto.subtle.digest("SHA-256",alpha))].map(x=>x.toString(16).padStart(2,"0")).join("");
      if(pin!==cell.alpha)throw Error("source alpha mismatch");cels.add(id);
     }
     if(s.soundId){const bf=pack.sound(s.soundId);events.push([s.frame,s.soundId,bf.sampleRate,bf.numberOfChannels,bf.length]);}

     const g=readSasukeAirJGeometry(pack,s)?.attack;
     if(g){const h=readSasukeAirJHit(pack,s,g);if(readSasukeAirJHit(pack,{...s},g))throw Error("forged strike");hits.push([s.frame,h.hitVO,g]);}
    }
    s=stepSasukeAirJ(pack,s,{right:true},{animation:++tick%2===0,physical:{...s,y:s.y+1,vecY:2,inAir:facing===1||s.frame<95,controllerOnFloor:false}});
   }
   results.push({facing,events,hits,frames,shapes:cels.size,motion,qi,end:[s.frame,s.pose,s.inAir]});
  }
  pack.dispose();return {negative,priority,results,disposed:!isOriginalSasukeAirJ(pack)&&!pack.draw(ctx,85,0,0,1)&&!pack.sound(50)};
 });
 assert(proof.disposed&&proof.priority);assert.deepEqual(proof.negative,[null,null,null,null,null,null]);
 for(const r of proof.results){
  assert.deepEqual(r.frames,Array.from({length:12},(_,i)=>85+i));assert.deepEqual(r.end,[67,"handoff",r.facing===1]);assert.equal(r.shapes,5);
  assert.deepEqual(r.events,[[86,50,44100,2,11520],[87,53,44100,1,5286]]);
  assert.deepEqual(r.hits.map(h=>[h[0],h[1].id,h[1].power,h[1].hitx,h[1].hity,h[1].hurtTime,h[1].hurtType,h[1].hitType,h[1].isBreakDef]),[89,90,91,92].map(f=>[f,"tk",40,3,3,500,0,2,false]));
  assert(r.motion.every(v=>v[3]===true&&v[4]===0&&v[5]===0));
  assert.deepEqual(r.motion.filter(v=>v[6]).map(v=>v[0]),[93,94,95,96]);assert(r.motion[2][1]>r.motion[0][1]&&r.motion[2][2]>r.motion[0][2]);
  const widths=r.hits.map(h=>h[2].right-h[2].left),heights=r.hits.map(h=>h[2].bottom-h[2].top);
  for(let i=0;i<4;i++){const [a,d]=i<2?[63578,47533]:[42876,88754];assert(Math.abs(widths[i]-a*1319/65536/20)<1e-9&&Math.abs(heights[i]-65582*d*810/65536**2/20)<1e-9);}
 }
 for(const file of ["stock-sasuke-air-j/manifest.json","stock-sasuke-air-j/air-j.png","stock-sasuke-first-j/sound-50.wav","stock-sasuke-air-j/sound-53.wav"]){
  const q=await b.newPage({serviceWorkers:"block"});await q.route("**/"+file,r=>r.fulfill({contentType:file.endsWith("png")?"image/png":file.endsWith("wav")?"audio/wav":"application/json",body:"tampered bytes"}));
  await q.goto(new URL("core/original-stock-sasuke-air-j.mjs",root).href);assert.equal(await q.evaluate(async()=>(await import(location.href)).loadOriginalSasukeAirJ()),null);await q.close();
 }
 console.log(JSON.stringify(proof));
}finally{await b.close();}
