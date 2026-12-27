import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(root.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const result=await p.evaluate(async()=>{
  const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href);
  const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const {createBattleCamera}=await import("./game-camera.mjs");
  const {createStockTrainingRestoreState,stepStockTrainingRestore}=await import("./stock-training-restore.mjs");
  const entry=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true}),h=createTrainingCandidateHooks(entry);
  if(!h)throw Error("original candidate unavailable");
  const result=[];
  for(const dir of [-1,1])for(const act of ["normal","upper","super","guard","empty"]){
   const mk=(id,x,d,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:d}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100});
   let a={...mk("ichigo",500+dir*(act==="empty"?300:60),-dir,"p1"),hp:act==="guard"?1:act==="super"?50:100},s=mk("sasuke",500,dir,"p2"),hold=0,world=0,used=false,restore=createStockTrainingRestoreState({p1:a,p2:s});
   let first=0,later=0;const hits=[],frames=[],camera=createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570});
   for(let wall=1;wall<700;wall++){
    if(hold>0&&--hold>0)continue;
    const c={stage,mode:40,tick:world+1,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera};
    const cinematic=advanceTrainingSasukeCutIn(entry,{p1:a,p2:s,camera,outerTick:wall-1},c);
    if(cinematic){a=cinematic.p1;s=cinematic.p2;continue;}
    world++;
    const p1=h.stepActor(a,s,{down:act==="guard"&&!hits.length},c);
    const launch=!used&&wall>=40;
    const p2=h.stepActor(s,p1,launch?{super:true,up:act==="upper",down:["super","guard","empty"].includes(act)}:{},c);
    if(launch&&["sasuke-super","sasuke-bisha"].includes(p2.active))used=true;
    const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
    if(r.contacts.length){hits.push(...r.contacts);hold=r.freeze;}
    frames.push(a.frame);
    if(!a.alive||a.hp<0||s.hp<0||r.ko)throw Error("training cannot die");
    // This is a low-health injection fixture, not a complete real-game KO.
    // Begin the original recovery tail at the first authentic collision.
    if(!hits.length){restore=createStockTrainingRestoreState({p1:a,p2:s});continue;}
    restore=stepStockTrainingRestore(restore.state,{p1:a,p2:s},{worldRan:true});
    if(a.hp===0)first++;
    if(restore.receipt.seats.p1.hp===1000&&a.hp===0){later=wall;a={...a,hp:1000};break;}
   }
   result.push({dir,act,zero:first,restore:later,hp:a.hp,hits:hits.map(v=>[v.id,v.kind,v.sourceFrame,v.hpBefore,v.hpAfter,v.detachedSymbol??null]),alive:a.alive,end:[a.frame,s.frame],down:frames.includes(814),bounced:frames.includes(805)});
  }
  entry.dispose();return result;
 });
 console.log(JSON.stringify(result));
 for(const r of result){assert(r.alive);if(r.act==="empty"){assert.equal(r.hits.length,0);continue;}assert(r.hits.length&&r.zero&&r.restore,JSON.stringify(r));assert.equal(r.hp,1000);
  if(r.act==="super"){assert.equal(r.hits[0][0],"cbs1");assert.equal(r.hits[0][4],0);assert(r.hits.some(h=>h[5]===401&&h[3]===0&&h[4]===0));assert(r.down&&!r.bounced);}
  if(r.act==="guard"){assert.equal(r.hits.length,1);assert.equal(r.hits[0][1],"block");}
 }
}finally{await browser.close();}
