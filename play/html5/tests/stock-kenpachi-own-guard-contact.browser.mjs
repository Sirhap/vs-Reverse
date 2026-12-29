import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks,drawTrainingCandidateActor}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const {readStockFirstJHitVO,readStockFirstJFrame}=await import("./stock-first-j.mjs"),{stockSecondJWorldRect,stockSecondJIntersection}=await import("./stock-second-j.mjs"),{hasKenpachiGuardGrant,resolveKenpachiGuard}=await import("./stock-kenpachi-guard.mjs"),{enterKenpachiGround}=await import("./stock-kenpachi-ground.mjs"),{enterKenpachiVariant}=await import("./stock-kenpachi-u-variants.mjs");
  const entry=await loadOriginalArcadeSecondFighter({id:"kenpachi",seat:2,training:true}),hooks=createTrainingCandidateHooks(entry),cv=document.createElement("canvas"),ctx=cv.getContext("2d");cv.width=1000;cv.height=600;
  const mk=(id,x,facing,slot)=>({...createLocalStockActor(id,{slot,x,y:570,facing}),hpMax:1000,qi:0,fzqi:100,energy:100,energyMax:100}),out=[];
  for(const face of [-1,1])for(const [type,cost,range] of [["front",8,29],["break",7.99,29],["rear",100,29],["whiff",100,180]]){
   let p1=mk("ichigo",500+range*face,-face,"p1"),p2=mk("kenpachi",500,type==="rear"?-face:face,"p2"),freeze=0,tick=0,ink=0,neg=false,granted=false;
   const hits=[],frames=[],first=[];
   for(let wall=1;wall<=235;wall++){
    if(freeze>0&&--freeze>0)continue;tick++;
    const c={mode:40,stage,tick,outerTick:wall,actionEnabled:true,animation:wall%2===0,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
    const a=hooks.stepActor(p1,p2,{attack:tick===21},c),s=hooks.stepActor(p2,a,{down:tick<65&&!hits.length},c),pair=hooks.pushBodies(a,s);
    if(!hits.length)pair.p2={...pair.p2,energy:cost,energyCooldown:24};
    if(s.active==="guard"&&s.frame===1039){
     if(drawTrainingCandidateActor(entry,ctx,s))ink++;
     if(hasKenpachiGuardGrant(entry,s)&&s.defenseActive&&!granted){
      const bad=[{...s,kenpachiGuardGrant:{...s.kenpachiGuardGrant}},{...s,slot:"p1"},{...s,actorSymbol:541},{...s,frame:1043}];if(!enterKenpachiGround(entry.kenpachiGround,s,{down:true,attack:true})||!enterKenpachiVariant(entry.kenpachiGround,s,{down:true,skill:true})||bad.some(v=>enterKenpachiGround(entry.kenpachiGround,v,{down:true,attack:true})||enterKenpachiVariant(entry.kenpachiGround,v,{down:true,skill:true}))||enterKenpachiGround(entry.kenpachiGround,s,{skill:true}))throw Error("ground grant forgery");granted=true;
     }
    }
    if(c.animation&&!hits.length&&type==="front"&&pair.p2.active==="guard"&&pair.p1.cachedBodyFrame===pair.p1.frame){
     const m=readStockFirstJFrame("ichigo",pair.p1.frame)?.attack,v=pair.p2,body=entry.kenpachiGuard.bodyArea(v.frame,v.x,v.y,v.facing),r=m&&body&&stockSecondJIntersection(stockSecondJWorldRect(m,pair.p1),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
     if(r){const h={hitVO:readStockFirstJHitVO("ichigo"),rect:r};if(!resolveKenpachiGuard(entry,h,pair.p1,v)||resolveKenpachiGuard(entry,{...h,hitVO:{...h.hitVO}},pair.p1,v)||resolveKenpachiGuard(entry,{...h,rect:{...r,x:r.x+1}},pair.p1,v)||resolveKenpachiGuard(entry,h,pair.p1,{...v,x:v.x+999}))throw Error("foreign hit geometry");neg=true;}
    }
    const r=hooks.resolveContacts(pair.p1,pair.p2,c);p1=r.p1;p2=r.p2;frames.push(p2.frame);
    if(r.contacts.length){freeze=r.freeze;hits.push(...r.contacts.map(v=>[v.id,v.kind,v.sourceFrame,v.hpAfter,v.chip??0,v.extraChip??0]));first.push([p2.hp,p2.energy,p2.qi,r.freeze]);}
   }
   out.push({face,type,hits,first,end:p2.frame,frames:[...new Set(frames)],ink,granted,neg,opacity:ctx.getImageData(0,0,1000,600).data.some((x,i)=>i%4===3&&x>0)});ctx.clearRect(0,0,1000,600);
  }
  entry.dispose();return out;
 });
 for(const r of rows){console.log(JSON.stringify(r));assert(r.granted&&r.ink>0&&r.opacity);assert.equal(r.end,1);if(r.type==="whiff"){assert.equal(r.hits.length,0);assert(r.frames.includes(1043));continue;}
  const br=r.type==="break",rear=r.type==="rear";assert.equal(r.hits.length,1);assert.deepEqual(r.hits[0],["k1",br?"break":rear?"hit":"block",131,br?994:rear?960:998,rear?0:2,br?4:0]);if(!rear)assert.deepEqual(r.first[0],[br?994:998,0,3.2,br?30:3]);if(r.type==="front")assert(r.neg&&r.frames.includes(1043));else assert(r.frames.includes(1060)&&r.frames.includes(1067));}
}finally{await b.close();}
