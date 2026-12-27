import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);
assert(["127.0.0.1","localhost"].includes(root.hostname));const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-sasuke-type9-guard.mjs",root).href);
 const r=await p.evaluate(async()=>{
  const {resolveSasukeType9Guard:guard}=await import(location.href),{enterSasukeGroundBisha:enter,stepSasukeGroundBisha:step,sampleSasukeGroundBishaHit:hit}=await import("./stock-sasuke-ground-bisha.mjs");
  const [{loadOriginalSasukeGroundBisha:load},{loadOriginalStockIchigoGuard},{loadOriginalShockGuard},{loadOriginalStockGuardBreakEffects},G,{stockSecondJWorldRect:world}]=await Promise.all([import("./original-stock-sasuke-ground-bisha.mjs"),import("./original-stock-ichigo-guard.mjs"),import("./original-stock-shock-guard.mjs"),import("./original-stock-guard-break-effects.mjs"),import("./stock-guard.mjs"),import("./stock-second-j.mjs")]);
  const [bisha,ichigoGuard,shockGuard,guardBreak]=await Promise.all([load(),loadOriginalStockIchigoGuard(),loadOriginalShockGuard(),loadOriginalStockGuardBreakEffects()]),entry={id:"sasuke",bisha,ichigoGuard,shockGuard,guardBreak},out=[];
  for(const d of [-1,1]){
   let s=enter(bisha,{id:"sasuke",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",qi:100,x:400,y:570,facing:d},{super:true});
   for(let i=0;i<80&&s.frame!==577;i++){const ar=bisha.area(s.frame,s.x+s.vecX*.5,s.y,d,"bs10atm");s=step(bisha,s,{animation:true,worldRan:!s.casterOnly,targetBody:ar});}
   if(s.frame!==577)throw Error("no source contact branch");const own={...s,active:"sasuke-bisha",sasukeBisha:s},r=bisha.area(s.frame,s.x,s.y,d,"bsatm");
   for(const energy of [50,49]){
    const v={...G.createStockGuard({id:"ichigo",x:r.x+r.width/2,y:570,facing:-d,energy,qi:0},{profile:G.ICHIGO_GUARD_PROFILE}),slot:"p1",active:"guard",pose:"guard",frame:756,actionState:20,defenseActive:true,canBeHit:true};
    const g=world(G.readStockGuardBody(v.frame,v.guardProfile),v),t={x:g.left,y:g.top,width:g.right-g.left,height:g.bottom-g.top},sample=hit(bisha,s,t),q=guard(entry,sample,own,v);
    if(!q||guard(entry,sample,{...own,sasukeBisha:{...s}},v)||guard(entry,sample,own,{...v,facing:d})||guard(entry,sample,own,{...v,x:v.x+999}))throw Error("source boundary");
    out.push([d,energy,q.contact.kind,q.actor.hp,q.actor.energy,q.contact.vectorX]);
   }
  }
  const {loadOriginalSasukeUpBisha}=await import("./original-stock-sasuke-up-bisha.mjs"),U=await import("./stock-sasuke-up-bisha.mjs"),upBisha=await loadOriginalSasukeUpBisha();
  for(const d of [-1,1])for(const [frame,cost] of [[627,90],[629,50]]){
   let s=U.enterSasukeUpBisha(upBisha,{id:"sasuke",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",qi:100,x:400,y:570,facing:d},{super:true,up:true});
   while(s.frame<frame)s=U.stepSasukeUpBisha(upBisha,s,{animation:true,worldRan:!s.casterOnly});
   for(const energy of [cost,cost-.001]){
    const v={...G.createStockGuard({id:"ichigo",x:400+d*35,y:570,facing:-d,energy,qi:0},{profile:G.ICHIGO_GUARD_PROFILE}),slot:"p1",active:"guard",pose:"guard",frame:756,actionState:20,defenseActive:true,canBeHit:true},g=world(G.readStockGuardBody(v.frame,v.guardProfile),v);
    const h=U.sampleSasukeUpBisha(upBisha,s,{x:g.left,y:g.top,width:g.right-g.left,height:g.bottom-g.top}),owner={...s,active:"sasuke-bisha",sasukeBisha:s},q=guard({...entry,upBisha},h,owner,v);
    if(!q||q.contact.energyCost!==cost||q.contact.kind!==(energy<cost?"break":"block")||q.contact.hpAfter!==(energy<cost?962.5:987.5)||guard({...entry,upBisha},h,owner,{...v,facing:d})||guard({...entry,upBisha},h,{...owner,sasukeBisha:{...s}},v))throw Error("upper sign or guard threshold "+[d,frame,energy]);
   }
  }
  const S=await import("./stock-sasuke-super-branch.mjs");
  const [superEntry,superSuccess,superHuo]=await Promise.all([
   import("./original-stock-sasuke-super-entry.mjs").then(m=>m.loadOriginalSasukeSuperEntry()),
   import("./original-stock-sasuke-super-success.mjs").then(m=>m.loadOriginalSasukeSuperSuccess()),
   import("./original-stock-sasuke-super-huo.mjs").then(m=>m.loadOriginalSasukeSuperHuo())]);
  const e={...entry,superEntry,superSuccess,superHuo};
  for(const d of [-1,1]){
   let s=S.enterSasukeSuper(e,{id:"sasuke",alive:true,grounded:true,active:"move",actionState:0,pose:"idle",qi:300,x:400,y:570,facing:d},{super:true,down:true});
   while(s.frame<669)s=S.stepSasukeSuper(e,s,{animation:true,worldRan:!s.casterOnly});
   const ar=superEntry.area(s.frame,s.x,s.y,d,"cbs1atm");
   for(const energy of [90,89.999]){
    const v={...G.createStockGuard({id:"ichigo",x:ar.x+ar.width/2,y:570,facing:-d,energy,qi:0},{profile:G.ICHIGO_GUARD_PROFILE}),slot:"p1",active:"guard",pose:"guard",frame:756,actionState:20,defenseActive:true,canBeHit:true};
    const r=world(G.readStockGuardBody(v.frame,v.guardProfile),v),sample=S.sampleSasukeSuper(e,s,{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top},v.slot),owner={...s,active:"sasuke-super",sasukeSuper:s},q=guard(e,sample,owner,v);
    if(!q||q.contact.id!=="cbs1"||q.contact.kind!==(energy<90?"break":"block")||q.contact.hpAfter!==(energy<90?985:995)||q.contact.energyCost!==90||S.acceptSasukeSuperHit(e,s,sample,q.contact)||guard(e,sample,owner,{...v,facing:d})||guard(e,sample,{...owner,sasukeSuper:{...s}},v))throw Error("S+I must never branch through original block/break");
   }
  }
  return out;
 });
 assert.deepEqual(r,[[-1,50,"block",985,0,-15],[-1,49,"break",955,0,-10],[1,50,"block",985,0,15],[1,49,"break",955,0,10]]);console.log(JSON.stringify(r));
}finally{await b.close();}
