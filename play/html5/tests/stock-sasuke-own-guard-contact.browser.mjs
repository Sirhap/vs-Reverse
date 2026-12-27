import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
const out=await p.evaluate(async()=>{
 const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
 const {resolveOwnSasukeGuard}=await import("./stock-sasuke-own-guard.mjs"),{readStockFirstJHitVO,readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect,stockSecondJIntersection}=await import("./stock-second-j.mjs");
 const e=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true}),h=createTrainingCandidateHooks(e),rows=[];
 for(const d of [-1,1])for(const energy of [8,7.999]){
  const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
  let a=mk("ichigo",500+d*29,-d,"p1"),s=mk("sasuke",500,d,"p2"),hold=0,world=0;const hits=[],frames=[];let first;
  for(let wall=1;wall<300;wall++){
   if(hold>0&&--hold>0)continue;world++;
   const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
   const p1=h.stepActor(a,s,{attack:world===21},c),p2=h.stepActor(s,p1,{down:hits.length===0},c);
   const pair=h.pushBodies(p1,p2);
   // Inject only the test's threshold energy into an already-authenticated actual guard.
   if(!hits.length){pair.p2={...pair.p2,energy,energyCooldown:24};}
   if(c.animation&&!hits.length&&pair.p2.active==="guard"&&pair.p1.cachedBodyFrame===pair.p1.frame&&pair.p2.cachedBodyFrame===pair.p2.frame){
    const m=readStockFirstJFrame("ichigo",pair.p1.frame)?.attack,body=e.ownGuard.body(pair.p2.frame),rect=m&&body&&stockSecondJIntersection(stockSecondJWorldRect(m,pair.p1),stockSecondJWorldRect(body,pair.p2));
    if(rect){const hitVO=readStockFirstJHitVO("ichigo"),sample={hitVO,rect};
      if(!resolveOwnSasukeGuard(e,sample,pair.p1,pair.p2)||resolveOwnSasukeGuard(e,{...sample,hitVO:{...hitVO}},pair.p1,pair.p2)||resolveOwnSasukeGuard(e,{...sample,rect:{...rect,x:rect.x+1}},pair.p1,pair.p2)||resolveOwnSasukeGuard(e,sample,{...pair.p1,frame:128},pair.p2)||resolveOwnSasukeGuard(e,sample,pair.p1,{...pair.p2,x:pair.p2.x+999}))throw Error("source guard sample integrity");
    }
   }
   const r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
   if(r.contacts.length){hits.push(...r.contacts);hold=r.freeze;first??={hp:s.hp,stamina:s.energy,guard:s.active};}
   frames.push(s.frame);
  }
  rows.push({dir:d,energy,hits:hits.map(v=>[v.id,v.kind,v.hpAfter]),first,frames:[...new Set(frames)],end:s.frame});
 }
 const {enterSasukeDownJ}=await import("./stock-sasuke-down-j.mjs"),{enterSasukeDownU}=await import("./stock-sasuke-down-u.mjs");
 for(const d of [-1,1]){
  const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
  let a=mk("ichigo",500+d*150,-d,"p1"),s=mk("sasuke",500,d,"p2");
  const c={stage,mode:40,tick:1,outerTick:1,actionEnabled:true,animation:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}},options={alive:true,grounded:true};
  for(let i=0;i<8;i++)s=h.stepActor(s,a,{down:true},{...c,tick:i+1,outerTick:i+1});
  for(const [fn,pack,key,frame] of [[enterSasukeDownJ,e.downJ,"attack",269],[enterSasukeDownU,e.downU,"skill",416]]){
   const input={down:true,[key]:true};
   if(fn(pack,s,input,options)?.frame!==frame||fn(pack,{...s,ownGuardGrant:{...s.ownGuardGrant}},input,options)||fn(pack,{...s,frame:786,pose:"guard-recovery"},input,options)||fn(pack,{...s,slot:"p1"},input,options)||fn(pack,{...s,actorSymbol:966},input,options)||fn(pack,s,{...input,up:true},options))throw Error("bad copied/recovery grant "+frame);
  }
 }
 e.dispose();return rows;
});
console.log(JSON.stringify(out));for(const r of out){assert.equal(r.end,1);const br=r.energy<8;assert.deepEqual(r.hits,[["k1",br?"break":"block",br?994:998]]);assert.equal(r.first.stamina,0);if(br)assert(r.frames.includes(798)&&r.frames.includes(805));else assert(r.frames.includes(786));}
}finally{await b.close();}
