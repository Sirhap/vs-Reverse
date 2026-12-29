import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await browser.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const guarded=process.env.BVN_ZY_BISHA_GUARD==="1";
 const results=await p.evaluate(async guarded=>{
  const {createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE}=await import("./xianshi-stage.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true});if(!e?.zyGroundBisha)throw Error("original admission");
  const h=createTrainingCandidateHooks(e),cam={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}},rows=[];
  for(const kind of ["ground","upper"])for(const facing of [-1,1])for(const gap of [20,90]){
   let p1={...createLocalStockActor("ichigo",{slot:"p1",x:500+gap*facing,y:570,facing:-facing}),qi:0},p2={...createLocalStockActor("sasuke_zy",{slot:"p2",x:500,y:570,facing}),qi:100},freeze=0,world=0,hs=[],cut=0;
   for(let wall=1;wall<940;wall++){
    if(p2.zyBisha?.casterOnly){({p1,p2}=advanceTrainingSasukeCutIn(e,{p1,p2,camera:cam,outerTick:wall},{animation:wall%2===0}));cut++;continue;}
    if(freeze>1){freeze--;continue;}world++;
    const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:wall,camera:cam};
    p1=h.stepActor(p1,p2,guarded&&world<350?{down:true}:{},c);p2=h.stepActor(p2,p1,world<3?{super:true,up:kind==="upper"}:{},c);
    ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
    for(const x of pair.contacts)if(x.attacker==="p2")hs.push([x.id,x.sourceFrame,x.hitType,x.hpAfter,p1.actionState,freeze,p1.qi,x.kind,x.hurtVelocity.x+0,x.hurtVelocity.y+0,x.energyCost??0]);
    if(world>5&&p2.pose==="idle"&&p1.pose==="idle")break;
   }
   rows.push({kind,facing,gap,cut,hs,qi:p2.qi,end:[p1.pose,p2.pose]});
  }e.dispose();return rows;
 },guarded);console.log(JSON.stringify(results));if(guarded){for(const x of results){const hits=x.hs.map(h=>[h[0],h[1],h[3],h[7],h[10]]);
 assert.deepEqual(hits,x.kind==="ground"?[["bs1",553,997,"block",12],...Array.from({length:7},(_,i)=>["bs",557+i*4,995.5-i*1.5,"block",6]),["bs2",585,985,"block",6]]:[["sbs",635,986,"block",50],["sbs",643,972,"block",50],["sbs",651,930,"break",50]]);}
}else {assert(results.every(x=>x.qi===0&&x.cut>20&&x.end.every(v=>v==="idle")));for(const x of results){const hit=x.hs.map(h=>h.slice(0,6));assert.deepEqual(hit,x.kind==="ground"?[["bs1",553,9,940,21,24],...Array.from({length:7},(_,i)=>["bs",557+i*4,4,910-i*30,21,3]),["bs2",585,4,700,22,3]]:[["sbs",635,7,720,22,24]]);assert(Math.abs(x.hs.at(-1)[6]-(x.kind==="ground"?24:20))<1e-9);assert.equal(x.cut,x.kind==="ground"?58:26);assert.equal(x.hs.at(-1)[8],10*x.facing);assert.equal(x.hs.at(-1)[9],x.kind==="upper"?-14:0);}}
}finally{await browser.close();}
