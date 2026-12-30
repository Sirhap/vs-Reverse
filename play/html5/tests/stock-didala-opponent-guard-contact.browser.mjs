import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),base=new URL(process.env.BVN_PREVIEW_URL),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-didala-opponent-guard.mjs",base).href);
 const out=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),F=await import("./stock-didala-first-j.mjs"),B=await import("./stock-didala-bisha-super.mjs"),G=await import("./stock-guard.mjs"),R=await import("./stock-sasuke-type9-guard.mjs"),W=await import("./stock-second-j.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"didala",seat:2,training:true});if(!R.isTrainingIchigoGuardEntry(e))throw Error("Missing signed guard media");
  const out=[];
  function guard(x,facing,energy){
   const v={id:"ichigo",actorSymbol:642,slot:"p1",alive:true,grounded:true,pose:"idle",frame:1,x,y:570,facing,qi:0,hp:1000,energy,vecX:0,vecY:0};
   let q=G.createStockGuard(v,{profile:G.ICHIGO_GUARD_PROFILE,freshIdle:true});q=G.pollStockGuard(q,{down:true});for(let i=0;i<4;i++)q=G.stepStockGuardAnimation(q,{down:true});return {...v,...q,active:"guard",cachedBodyFrame:q.frame,isAllowBeHit:true};
  }
  function body(v){const r=W.stockSecondJWorldRect(G.readStockGuardBody(v.frame,v.guardProfile),v);return r&&{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top};}
  for(const facing of [-1,1]){
   const a={id:"didala",slot:"p2",actorSymbol:524,alive:true,grounded:true,inAir:false,active:"move",pose:"idle",actionLabel:"站立",actionState:0,frame:1,x:500,y:570,facing,qi:300,vecX:0,vecY:0};
   for(const frame of [127,778,808]){
    const j=frame===127,pack=j?e.firstJ:e.didalaBishaSuper;let s=j?F.enterDidalaFirstJ(a,{attack:true},{alive:true,grounded:true}):B.enterDidalaBishaSuper(pack,a,{super:true,down:true});while(s.frame<frame)s=j?F.stepDidalaFirstJ(s,{animation:true,chainPack:e.didalaChain}):B.stepDidalaBishaSuper(pack,s,{animation:true,worldRan:!s.casterOnly});
    const owner={...a,...s,active:j?"candidate-j":"didala-bisha-super",...(j?{candidateJ:s,cachedBodyFrame:frame}:{didalaBishaSuper:s})};
    let victim,sample;
    for(let d=10;d<=230&&!sample;d+=5){
     victim=guard(owner.x+facing*d,-facing,100);const t=body(victim);
     if(j){const m=pack.attackArea(frame,owner.x,owner.y,facing),rect=m&&t&&W.stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});if(rect)sample={hitVO:F.readDidalaFirstJHitVO(pack,s),rect};}
     else sample=B.sampleDidalaBishaSuper(pack,owner,victim,t);
    }
    if(!sample)throw Error("Missing source marker "+frame);
    const a1=R.resolveTrainingIchigoGuard(e,sample,owner,victim),a2=frame===808?R.resolveTrainingIchigoGuard(e,sample,owner,{...victim,energy:27}):null;
    const reject=(sample,owner,victim,entry=e)=>R.resolveTrainingIchigoGuard(entry,sample,owner,victim)===null;
    const rejects=reject({...sample,hitVO:{...sample.hitVO}},owner,victim)&&reject({...sample,rect:{...sample.rect,x:sample.rect.x+1}},owner,victim)&&reject({...sample,detachedSymbol:198},owner,victim)&&reject(sample,{...owner,actorSymbol:525},victim)&&reject(sample,{...owner,alive:false},victim)&&reject(sample,{...owner,...(j?{candidateJ:{...s}}:{didalaBishaSuper:{...s}})},victim)&&reject(sample,owner,{...victim,facing})&&reject(sample,owner,victim,{...e,ichigoGuard:{...e.ichigoGuard}});
    out.push({facing,frame,rejects,contact:[a1.contact.kind,a1.contact.effectType,a1.contact.hpAfter,a1.contact.energyAfter,a1.contact.holdAnimation,a1.contact.hitGap],low:a2&&[a2.contact.kind,a2.contact.hpAfter,a2.contact.energyAfter,a2.contact.holdAnimation,a2.contact.hitGap,a2.actor.frame]});
   }
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(out));for(const x of out){assert(x.rejects);if(x.frame===127)assert.deepEqual(x.contact,["block",2,999,96,5,4]);else if(x.frame===778)assert.deepEqual(x.contact,["block",7,994,76,10,4]);else {assert.deepEqual(x.contact,["block",7,993,72,10,8]);assert.deepEqual(x.low,["break",979,0,42,10,777]);}}
}finally{await browser.close();}
