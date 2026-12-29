import assert from "node:assert/strict";import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);assert(["127.0.0.1","localhost"].includes(url.hostname));
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await b.newPage({serviceWorkers:"block"});await p.goto(new URL("core/stock-uryuu-bisha.mjs",url).href);
 const rows=await p.evaluate(async()=>{
  const m=await import("./original-stock-uryuu.mjs"),clock=await import("./stock-uryuu-bisha.mjs"),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs");
  const pack=await m.loadOriginalUryuuBisha("super"),entry={uryuuSuperBisha:pack},input={super:true,down:true},out=[];
  for(const d of [-1,1]){
   const target={id:"ichigo",slot:"p1",alive:true,x:500+100*d,y:570},actor={...createLocalStockActor("uryuu",{slot:"p2",x:500,y:570,facing:d}),actorSymbol:387,qi:300};
   let s=clock.enterUryuuBisha(entry,actor,target,input,{stage});if(s?.qi!==0||s.frame!==697||s.actionState!==13)throw Error("super entry");
   const denied=[{qi:299},{pose:"walk"},{slot:"p1"},{actorSymbol:386},{inAir:true,grounded:false},{active:"candidate-j",frame:230,candidateJ:{actionLabel:"砍32",frame:230}},{active:"dash",frame:31,uryuuDash:{frame:31}}];
   if(denied.some(e=>clock.enterUryuuBisha(entry,{...actor,...e},target,input,{stage})))throw Error("false source grant");
   let first=0,second=0;const hits=[],voices=[];
   while(s.phase==="bisha"){
    const frame=s.frame;if(s.casterOnly){if(s.focusOne)first++;else second++;}
    if(s.soundFrame)voices.push(frame);
    if(frame===753&&(s.x!==target.x||s.y!==target.y||s.facing!==d))throw Error("moveToTarget(0,0,false)");
    const r=pack.attackArea(frame,s.x,s.y,d);if(r){
     const h=clock.sampleUryuuBisha(pack,s,{...s,frame},r);if(!h||clock.sampleUryuuBisha(pack,s,s,{...r,x:r.x+r.width}))throw Error("source geometry or empty edge");
     if(!hits.find(v=>v.id===h.hitVO.id))hits.push(h.hitVO);
    }
    if(clock.stepUryuuBisha(pack,s,target,{stage,paused:true,animation:true})!==s)throw Error("pause");
    s=clock.stepUryuuBisha(pack,s,target,{stage,worldRan:!s.casterOnly,animation:true});
   }
   out.push({d,denied:denied.length,faces:[first,second],hits,voices,end:[s.frame,s.actionState,s.phase]});
  }
  return out;
 });
 for(const r of rows){assert.deepEqual(r.faces,[66,59]);assert.equal(r.denied,7);assert.deepEqual(r.voices,[703,729,753,768,786,818,861]);assert.deepEqual(r.end,[1,0,"idle"]);
 assert.deepEqual(r.hits.map(h=>[h.id,h.power,h.hitType,h.hitx,h.hity,h.hurtTime,h.hurtType,h.isBreakDef]),[["cbs1",130,5,0,0,1000,0,false],["cbs2",60,4,0,-3,1000,0,true],["cbs",60,5,10,-15,0,1,true]]);}
 console.log(JSON.stringify(rows));
}finally{await b.close();}
