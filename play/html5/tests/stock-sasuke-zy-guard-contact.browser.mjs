// Threshold tests inject only stamina into a genuine source-backed warmed guard.
import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),root=new URL(process.env.BVN_PREVIEW_URL);assert.equal(root.hostname,"127.0.0.1");
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",root).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),{isSasukeZyGuardEntry,isOwnedSasukeZyGuardSample}=await import("./stock-sasuke-zy-guard-sample.mjs"),{readSasukeZyDownUHitVO}=await import("./stock-sasuke-zy-down-u.mjs"),{stockSecondJIntersection,stockSecondJWorldRect}=await import("./stock-second-j.mjs"),{readStockGuardBody}=await import("./stock-guard.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"sasuke_zy",seat:2,training:true}),h=createTrainingCandidateHooks(e);if(!isSasukeZyGuardEntry(e)||!h)throw Error("native guard pack");
  const rows=[];
  for(const d of [-1,1])for(const energy of [90,89.999]){
   const mk=(id,x,dir,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing:dir}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100});
   let a=mk("ichigo",500+d*29,-d,"p1"),s=mk("sasuke_zy",500,d,"p2"),hold=0,world=0,first=null,checked=false;
   const hits=[],frames=[];
   for(let wall=1;wall<300;wall++){
    if(hold>0&&--hold>0)continue;world++;
    const c={stage,mode:40,tick:world,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const p1=h.stepActor(a,s,{down:hits.length===0},c),p2=h.stepActor(s,p1,{down:world===21,skill:world===21},c),pair=h.pushBodies(p1,p2);
    if(!hits.length)pair.p1={...pair.p1,energy,energyCooldown:24};
    if(c.animation&&!hits.length&&pair.p1.active==="guard"&&pair.p2.active==="zy-down-u"){
     const q=pair.p2,v=pair.p1,vo=readSasukeZyDownUHitVO(e.zyDownU,q.zyDownU),m=e.zyDownU.attackArea(q.frame,q.x,q.y,q.facing),target=stockSecondJWorldRect(readStockGuardBody(v.frame,v.guardProfile),v);
     const rect=m&&target&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},target);
     if(vo&&rect){const sample={hitVO:vo,rect};if(!isOwnedSasukeZyGuardSample(e,sample,q,v)||isOwnedSasukeZyGuardSample(e,{...sample,hitVO:{...vo}},q,v)||isOwnedSasukeZyGuardSample(e,{...sample,rect:{...rect,x:rect.x+1}},q,v)||isOwnedSasukeZyGuardSample(e,sample,{...q,zyDownU:{...q.zyDownU}},v)||isOwnedSasukeZyGuardSample(e,sample,q,{...v,x:v.x+900}))throw Error("source re-sample boundary");checked=true;}
    }
    const r=h.resolveContacts(pair.p1,pair.p2,c);a=r.p1;s=r.p2;
    if(r.contacts.length){hits.push(...r.contacts);hold=r.freeze;first??={hp:a.hp,stamina:a.energy,active:a.active};}
    frames.push(a.frame);
   }
   rows.push({d,energy,checked,hits:hits.map(v=>[v.id,v.kind,v.hpAfter,v.energyCost,v.energyAfter,v.holdAnimation]),first,end:a.frame,frames:[...new Set(frames)]});
  }
  e.dispose();return rows;
 });for(const r of out){assert(r.checked);assert.equal(r.end,1);const br=r.energy<90;assert.deepEqual(r.hits,[["zh2",br?"break":"block",br?976:992,90,0,br?42:10]]);assert.equal(r.first.stamina,0);if(br)assert(r.frames.includes(777)&&r.frames.includes(784));}
 console.log(JSON.stringify(out));
}finally{await b.close();}
