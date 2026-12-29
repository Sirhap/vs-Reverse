import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/original-stock-kenpachi.mjs",url).href);
 const proof=await p.evaluate(async root=>{
  const {loadOriginalArcadeSecondFighter}=await import(root+"original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(root+"stock-training-candidate-lane.mjs"),{createLocalStockActor}=await import(root+"local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import(root+"xianshi-stage.mjs"),{createKenpachiBishaPlayback}=await import(root+"stock-kenpachi-bisha-media.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true});if(!e)throw Error("signed real Kenpachi package missing");const h=createTrainingCandidateHooks(e),media=createKenpachiBishaPlayback(e);if(!media)throw Error("signed face/cue media missing");media.dispose();const out=[];
  for(const kind of ["near","far"])for(const d of [-1,1]){
   let p1={...createLocalStockActor("ichigo",{slot:"p1",x:500+d*(kind==="near"?48:260),y:570,facing:-d}),qi:0},p2={...createLocalStockActor("kenpachi",{slot:"p2",x:500,y:570,facing:d}),qi:300},world=0,outer=0,freeze=0,cut=0,cast=false,hits=[],frames=[],events=[];const camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
   for(let i=0;i<1300;i++){
    outer++;if(freeze>1){freeze--;continue;}
    const s=advanceTrainingSasukeCutIn(e,{p1,p2,outerTick:outer,camera},{animation:outer%2===0});if(s){p2=s.p2;cut++;continue;}
    world++;const c={mode:40,stage,camera,animation:world%2===0,actionEnabled:true,tick:world,outerTick:outer};const input=!cast?{super:true,down:true}:{};
    p1=h.stepActor(p1,p2,{},c);p2=h.stepActor(p2,p1,input,c);cast||=p2.active==="kenpachi-bisha";({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    if(p2.kenpachiBisha)frames.push([p2.frame,p2.x,p2.y,p2.qi]);for(const k of p1.zhao3Events??[])events.push(k.type);
    for(const h of pair.contacts)hits.push([h.id,h.sourceFrame,h.hpBefore,h.hpAfter,h.hurtVelocity.x,h.hurtVelocity.y,freeze]);
    if(cast&&p1.pose==="idle"&&p2.pose==="idle"&&!p1.inAir&&!p2.inAir)break;
   }
   out.push({kind,d,cast,cut,q:[p2.qi,p1.qi],hits,frames,events,validFloor:p1.y===stage.playerBottom||stage.floors.some(f=>Math.abs(f.y-p1.y)<1e-8&&p1.x>=f.xFrom&&p1.x<=f.xTo),end:[p2.pose,p1.pose,p2.y,p1.y]});
  }e.dispose();return out;
 },new URL("core/",url).href);console.log(JSON.stringify(proof.map(({kind,d,cast,cut,q,hits,end,events})=>({kind,d,cast,cut,q,hits,end,events}))));for(const r of proof){assert(r.cast);assert.equal(r.cut,88);assert.deepEqual(r.end.slice(0,3),["idle","idle",570]);assert(r.validFloor,"resolved actual authored platform");assert.equal(r.q[0],0);if(r.kind==="far")assert.equal(r.hits.length,0);else{assert.equal(r.hits[0][0],"cbs1");assert(r.frames.some(q=>q[0]===830));assert.deepEqual([...new Set(r.hits.map(v=>v[0]))],["cbs1","cbs2","cbs3","cbs4","cbs5","cbs"]);assert.equal(r.hits.at(-1)[3],510);}}
}finally{await b.close();}
