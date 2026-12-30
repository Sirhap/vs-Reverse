import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL);
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-yin.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),Y=await import("./stock-training-yin.mjs"),
   G=await import("./stock-guard.mjs"),R=await import("./stock-sasuke-type9-guard.mjs"),B=await import("./stock-yin-bisha.mjs"),W=await import("./stock-second-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"yin",seat:2,training:true});
  if(!R.isTrainingIchigoGuardEntry(e)||!Y.isYinIchigoGuardEntry(e))throw Error("Missing signed opponent guard resources");
  const result=[];
  function body(v){
   const r=W.stockSecondJWorldRect(G.readStockGuardBody(v.frame,v.guardProfile),v);
   return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};
  }
  for(const facing of [-1,1]){
   const a={id:"yin",slot:"p2",actorSymbol:435,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,x:500,y:570,facing,qi:300,vecX:0,vecY:0,vec2X:0,vec2Y:0};
   const p=e.yinBisha["super-bisha"];let s=B.enterYinBisha(e,a,{super:true,down:true},{group:"super-bisha"});
   for(const f of [823,885]){
    while(s.frame<f)s=B.stepYinBisha(p,s,{animation:true,worldRan:!s.casterOnly});
    const owner={...a,...s,active:"yin-bisha",yinBisha:s,cachedBodyFrame:f};
    let victim,sample;
    for(let gap=10;gap<=180&&!sample;gap+=5){
     const v={id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,pose:"idle",frame:1,x:owner.x+facing*gap,y:570,facing:-facing,qi:0,hp:1000,energy:100,vecX:0,vecY:0};
     let guard=G.createStockGuard(v,{profile:G.ICHIGO_GUARD_PROFILE,freshIdle:true});
     guard=G.pollStockGuard(guard,{down:true});
     for(let i=0;i<4;i++)guard=G.stepStockGuardAnimation(guard,{down:true});
     victim={...v,...guard,active:"guard",cachedBodyFrame:guard.frame,isAllowBeHit:true};
     sample=Y.ground.contact(e,owner,victim,40,body);
    }
    if(!sample)throw Error("No overlapping original source at "+f);
    const accept=R.resolveTrainingIchigoGuard(e,sample,owner,victim);
    const implicit=R.resolveTrainingIchigoGuard(e,sample,{...owner,actorSymbol:undefined},victim);if(implicit?.contact.hitVO!==accept?.contact.hitVO)throw Error("Signed ordinary root without explicit symbol should still defend");
    const forged=[{...sample,hitVO:{...sample.hitVO}},{...sample,rect:{...sample.rect,x:sample.rect.x+1}},{...sample,detachedSymbol:61}];
    const rejects=forged.every(x=>R.resolveTrainingIchigoGuard(e,x,owner,victim)===null)&&
     R.resolveTrainingIchigoGuard(e,sample,{...owner,yinBisha:{...s}},victim)===null&&
     R.resolveTrainingIchigoGuard(e,sample,{...owner,cachedBodyFrame:f-1},victim)===null&&
     R.resolveTrainingIchigoGuard(e,sample,{...owner,actorSymbol:437},victim)===null&&
     R.resolveTrainingIchigoGuard(e,sample,{...owner,alive:false},victim)===null&&
     R.resolveTrainingIchigoGuard(e,sample,owner,{...victim,facing})===null&&
     R.resolveTrainingIchigoGuard({...e,ichigoGuard:{...e.ichigoGuard}},sample,owner,victim)===null;
    const low=f===885?R.resolveTrainingIchigoGuard(e,sample,owner,{...victim,energy:89}):null;
    const q=accept.contact;result.push({facing,frame:f,guard:victim.frame,hp:q.hpAfter,cost:q.energyCost,energy:q.energyAfter,hold:q.holdAnimation,
     kind:q.kind,type:q.effectType,rejects,low:low?[low.contact.kind,low.contact.hpAfter,low.contact.energyAfter,low.contact.holdAnimation,low.contact.hitGap,low.actor.frame]:null});
   }
  }
  e.dispose();return result;
 });
 console.log(JSON.stringify(out));
 for(const q of out){assert(q.rejects);assert.equal(q.guard,756);if(q.frame===823)assert.deepEqual([q.kind,q.type,q.hp,q.cost,q.energy,q.hold],["block",4,999,4,96,6]);
  else assert.deepEqual([q.kind,q.type,q.hp,q.cost,q.energy,q.hold,q.low],["block",5,985,90,10,10,["break",955,0,42,10,777]]);}
}finally{await browser.close();}
