import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await browser.newPage();await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const rows=await p.evaluate(async()=>{
 const {createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href),{loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
 const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true});if(!e?.zySuperBisha)throw Error("source admission");
 const h=createTrainingCandidateHooks(e),out=[];
 for(const face of [-1,1])for(const guarded of [false,true]){
  const cam=createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570});let p1={...createLocalStockActor("ichigo",{slot:"p1",x:500+120*face,y:570,facing:-face}),qi:0},p2={...createLocalStockActor("sasuke_zy",{slot:"p2",x:500,y:570,facing:face}),qi:300},world=0,freeze=0,cut=0,hs=[],born=null,removed=false,zoom=null;
  for(let wall=1;wall<920;wall++){
   if(p2.zySuperBisha?.casterOnly){const a=advanceTrainingSasukeCutIn(e,{p1,p2,camera:cam,outerTick:wall},{animation:wall%2===0});({p1,p2}=a);cut++;zoom=a.camera.zoom;continue;}
   if(freeze>1){freeze--;continue;}world++;
   const c={mode:40,stage:XIANSHI_STAGE,animation:world%2===0,actionEnabled:true,tick:world,outerTick:wall,camera:{...cam,zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   p1=h.stepActor(p1,p2,guarded&&world<350?{down:true}:{},c);p2=h.stepActor(p2,p1,world<3?{super:true,down:true}:{},c);
   if(!born&&p2.zyKirin?.length)born=[p2.frame,p2.zyKirin[0].frame,p2.zyKirin[0].x,p2.zyKirin[0].y,p1.x];if(born&&!p2.zyKirin?.length)removed=true;
   ({p1,p2}=h.pushBodies(p1,p2));const pair=h.resolveContacts(p1,p2,c);({p1,p2}=pair);freeze=pair.freeze;
   for(const x of pair.contacts)if(x.attacker==="p2")hs.push([x.id,x.sourceFrame,x.detachedSymbol,x.hitType,x.hpAfter,x.kind,x.hurtVelocity.x+0,x.hurtVelocity.y+0,p2.qi,p1.qi,freeze]);
   if(world>5&&removed&&p2.pose==="idle"&&p1.pose==="idle")break;
  }
  out.push({face,guarded,hs,cut,zoom,born,removed,end:[p1.pose,p2.pose],qi:p2.qi});
 }e.dispose();return out;
 });console.log(JSON.stringify(rows));for(const r of rows){assert.equal(r.cut,62);assert.equal(r.zoom,3.5);assert.deepEqual(r.born,[729,1,r.born[4],573.25,r.born[4]]);assert(r.removed);assert.deepEqual(r.end,["idle","idle"]);assert.equal(r.qi,65);if(!r.guarded)assert.deepEqual(r.hs,[["cbs1",10,883,9,800,"hit",0,0,26,16,24],["cbs",20,883,5,500,"hit",15*r.face,-16,65,36,24]]);else assert.deepEqual(r.hs,[["cbs1",10,883,9,990,"block",0,0,26,16,24],["cbs",20,883,5,945,"break",10*r.face,0,65,36,30]]);}
}finally{await browser.close();}
