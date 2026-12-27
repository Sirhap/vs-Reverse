import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
const out=await p.evaluate(async()=>{
 const {loadOriginalArcadeCandidateEntry}=await import("./original-arcade-candidate-entry.mjs"),{createTrainingCandidateHooks,advanceTrainingSasukeCutIn}=await import(location.href);
 const {createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{createBattleCamera}=await import("./game-camera.mjs");
 const e=await loadOriginalArcadeCandidateEntry({id:"sasuke",seat:2,combat:true,groundChain:true}),h=createTrainingCandidateHooks(e),rows=[];
 for(const dir of [-1,1]){let found=null;
  for(const dx of [30,40,50,60])for(const jAt of [8,10,12,14,16,18,20,22])if(!found){
    const mk=(id,x,d,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:d}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100});
    let a=mk("ichigo",500+dir*dx,-dir,"p1"),s=mk("sasuke",500,dir,"p2"),hold=0,world=0,camera={...createBattleCamera({stageWidth:1000,stageHeight:600,playerBottom:570}),zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};const trace=[];
    for(let wall=1;wall<220;wall++){
     if(hold>0&&--hold>0)continue;
     const c={stage,mode:40,tick:world+1,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera};
     const only=advanceTrainingSasukeCutIn(e,{p1:a,p2:s,camera,outerTick:wall-1},c);if(only){a=only.p1;s=only.p2;continue;}
     world++;
     const p1=h.stepActor(a,s,{attack:world===jAt},c),p2=h.stepActor(s,p1,world===18?{super:true,down:true}:{},c);
     const pair=h.pushBodies(p1,p2),r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
     if(r.contacts.length)hold=r.freeze;
     trace.push({frame:s.frame,p1Frame:a.frame,energy:s.energy,hp:s.hp,vec2X:s.vec2X??0,gap:s.hitGap,hit:s.isAllowBeHit,contacts:r.contacts.map(v=>[v.id,v.kind,v.sourceFrame,v.hpBefore,v.hpAfter])});
     if(trace.some(r=>r.contacts.some(c=>c[1]==="steel"))&&s.frame>=679){found={dir,dx,jAt,trace};break;}
    }
  }
  if(!found)throw Error("No source collision "+dir);
  const k=found.trace.findIndex(r=>r.contacts.some(c=>c[1]==="steel")),end=found.trace.find(r=>r.frame>=674);
  rows.push({dir,dx:found.dx,jAt:found.jAt,firstCast:found.trace.find(r=>r.frame===653||r.frame===654),hit:found.trace[k],next:found.trace.slice(k+1,k+10).map(r=>[r.frame,r.gap,r.hit,r.energy,r.vec2X]),end});
 }
 e.dispose();return rows;
});
console.log(JSON.stringify(out));for(const r of out){assert(r.hit.frame>=667&&r.hit.frame<=672);assert.equal(r.hit.hp,988);assert.equal(r.hit.energy,92);assert.equal(r.hit.vec2X,0);assert.equal(r.hit.gap,4);assert.equal(r.end.gap,0);assert.equal(r.end.hit,true);}
}finally{await b.close();}
