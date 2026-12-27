import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const root=new URL("core/",url).href,p=await browser.newPage();await p.goto(new URL("core/",url).href);
 const proof=await p.evaluate(async root=>{
  const a=await import(root+"original-stock-renji.mjs"),r=await import(root+"stock-renji-ground-bisha.mjs");
  const firstJ=await a.loadOriginalRenjiFirstJ(),j23=await a.loadOriginalRenjiJ23({firstJ}),uPack=await a.loadOriginalRenjiGroundU({j23}),pack=await a.loadOriginalRenjiGroundBisha();
  const j=await import(root+"stock-renji-first-j.mjs"),u=await import(root+"stock-renji-ground-u.mjs");
  let actor={id:"renji",actorSymbol:696,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",frame:1,x:500,y:570,facing:-1,vecX:0,vecY:0,qi:100};
  const start=(a=actor,input={super:true},q=pack)=>r.enterRenjiGroundBisha(q,a,input);
  const deny=[start({...actor,qi:99.999}),start({...actor,inAir:true}),start({...actor,grounded:false}),start({...actor,alive:false}),start(actor,{super:true,up:true}),start(actor,{super:true,down:true}),start(actor,{super:false}),start(actor,{super:true},{}),start({...actor,active:"candidate-j",candidateJ:{frame:185}})];
  let state=start(),events=[],hits=[],paused=[];
  for(let w=1;state.phase!=="idle";w++){
   const old=state;
   if(w===6){const held=r.stepRenjiGroundBisha(pack,state,{worldRan:false,paused:true,animation:true,constrainedX:400});paused.push(held===state);}
   state=r.stepRenjiGroundBisha(pack,state,{worldRan:!state.casterOnly,animation:w%2===0,constrainedX:state.x});
   if(state.cutInStart||state.cutInEnd||state.cueFrame)events.push([w,state.frame,state.cutInStart,state.cutInEnd,state.cueFrame]);
   const hit=r.readRenjiGroundBishaHit(pack,state);if(w%2===0&&hit)hits.push([state.frame,hit.id,hit.power,hit.hitx,hit.hurtType]);
   if(old.casterOnly&&state.x!==old.x)throw Error("caster-only movement");
  }
  let chain=j.enterRenjiFirstJ(actor,{attack:true},{alive:true,grounded:true});
  while(chain.frame!==185)chain=j.stepRenjiFirstJ(chain,{animation:true,input:{attack:true},chainPack:j23});
  const grant=start({...actor,...chain,active:"candidate-j",candidateJ:chain});
  let up=u.enterRenjiGroundU(uPack,actor,{up:true,skill:true},{alive:true,grounded:true});
  while(up.frame!==401)up=u.stepRenjiGroundU(uPack,up,{animation:true});
  const upGrant=start({...actor,...up,active:"renji-ground-u",renjiGroundU:up});
  while(up.frame!==411)up=u.stepRenjiGroundU(uPack,up,{animation:true});
  const late=start({...actor,...up,active:"renji-ground-u",renjiGroundU:up});
  const walk=start({...actor,pose:"walk",frame:14,vecX:-8});
  return {start:start(),deny:deny.every(x=>x===null),events,hits,paused,grant,upGrant,late,walk,end:state};
 },root);
 assert(proof.deny);assert.deepEqual(proof.events,[[4,477,true,false,null],[12,481,false,false,481],[72,511,false,true,null]]);
 assert.deepEqual(proof.hits,[...Array.from({length:17},(_,i)=>[514+i,"bs",50,10,0]),...Array.from({length:10},(_,i)=>[545+i,"bs2",100,-5,1])]);
 assert.deepEqual(proof.paused,[true]);assert.equal(proof.start.qiDelta,-100);assert.equal(proof.end.frame,1);assert.equal(proof.end.qiDelta,0);
 assert.equal(proof.grant.from,"j3");assert.equal(proof.upGrant.from,"up-u");assert.equal(proof.late,null);assert.equal(proof.walk.x,496);
 console.log(JSON.stringify(proof));
}finally{await browser.close();}
