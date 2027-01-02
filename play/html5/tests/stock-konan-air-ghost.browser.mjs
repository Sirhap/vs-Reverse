import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert.equal(url.hostname,"127.0.0.1");
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
try{
 const page=await browser.newPage({serviceWorkers:"block"});await page.goto(new URL("core/stock-training-candidate-lane.mjs",url).href);
 const proof=await page.evaluate(async()=>{
  const {loadOriginalArcadeSecondFighter}=await import("./original-arcade-second-stage.mjs"),{createTrainingCandidateHooks}=await import(location.href),{createLocalStockActor}=await import("./local-duel-actors.mjs"),{XIANSHI_STAGE:stage}=await import("./xianshi-stage.mjs"),M=await import("./jump-preview-state.mjs"),J=await import("./stock-konan-air-j.mjs"),U=await import("./stock-konan-air-u.mjs"),D=await import("./stock-ground-dash.mjs"),G=await import("./stock-first-ghost-step.mjs");
  const e=await loadOriginalArcadeSecondFighter({id:"konan",seat:2,training:true}),h=createTrainingCandidateHooks(e),out=[],camera={zoom:1,targetRect:{x:0,y:0,width:1000,height:600}};
  const mod=await import("./stock-konan-air-ghost.mjs").catch(()=>({})),ghost=(...args)=>mod.stepKonanAirGhost?.(...args)??null,key=type=>({dash:true,[type]:true});
  function start(kind,face,twice=false,dist=290){
   const x=face===-1?640:350;let v={...createLocalStockActor("konan",{slot:"p2",x,y:570,facing:face}),hpMax:1000,qi:300,fzqi:100,energy:100,energyMax:100},owner={...createLocalStockActor("ichigo",{slot:"p1",x:x+face*dist,y:570,facing:-face}),hpMax:1000,qi:300,fzqi:100};let acted=false;
   for(let t=1;t<=150;t++){
    const c={mode:40,stage,camera,tick:t,outerTick:t,animation:t%2===0,actionEnabled:true},launch=!acted&&v.active==="move"&&v.inAir&&v.y<485&&!twice;
    const i={jump:t===1||twice&&v.inAir&&v.move?.jumpState?.jumpTimes===1&&v.move.jumpState.jumpGranted};
    if(launch&&kind!=="move"){i[kind==="j"?"attack":kind==="u"?"skill":"dash"]=true;acted=true;}
    owner=h.stepActor(owner,v,{},c);v=h.stepActor(v,owner,i,c);({p1:owner,p2:v}=h.pushBodies(owner,v,c));({p1:owner,p2:v}=h.resolveContacts(owner,v,c));
    if(kind==="move"&&v.active==="move"&&v.inAir&&v.y<485&&v.move.jumpState.jumpTimes===(twice?0:1)||kind==="j"&&v.active==="konan-air-j"&&v.frame===93||kind==="u"&&v.active==="konan-air-u"&&v.frame===124||kind==="dash"&&v.active==="dash"&&v.frame===31)return {v,owner,c};
   }
   throw Error("no authenticated source "+kind);
  }
  const opts=c=>({...c,canStart:true,world:c.tick,animation:false}),auth=(kind,v)=>kind==="move"?M.hasKonanAirMovementReceipt(v.move):kind==="j"?J.isKonanAirJ(e.konanAirJ,v.konanAirJ):kind==="u"?U.isKonanAirU(e.konanAirU,v.konanAirU):D.isKonanGroundDashReceipt(e.dash,v.konanDash),
   snap=g=>g&&[g.frame,g.vecY,g.ghostStep.dashCost,g.ghostStep.jumpTimes,g.qi,g.energy,g.energyOverLoad,g.ghostPhysics.airHitTimes,g.ghostStep.sound];
  for(const face of [-1,1])for(const kind of ["move","j","u","dash","double"])for(const type of ["up","down"]){
   const k=kind==="double"?"move":kind,{v,owner,c}=start(k,face,kind==="double"),o=opts(c),call=(a=v,i=key(type),ctx=o,entry=e)=>ghost(a,owner,i,ctx,entry);
   const fake={...v,move:{...v.move},konanAirJ:{...v.konanAirJ},konanAirU:{...v.konanAirU},konanDash:{...v.konanDash}};
   const neg=[fake,{...v,actorSymbol:539},{...v,id:"neji"},{...v,slot:"p1"},{...v,hitGap:1},{...v,alive:false},{...v,grounded:true},{...v,frame:1},{...v,qi:59},{...v,energy:79,energyOverLoad:true}].every(a=>call(a)===null)&&call(v,key(type),{...o,mode:22})===null&&call(v,key(type),{...o,canStart:false})===null&&call(v,key(type),{...o,actionEnabled:false})===null&&call(v,key(type),o,{...e})===null&&call(v,{dash:true})===null&&call(v,{dash:true,up:true,down:true})===null&&auth(k,v);
   const g=call();let n=g,replay=true;for(let i=1;i<=29&&G.isFirstGhostActive(n);i++){const old=n;n=ghost(n,owner,{}, {...o,world:c.tick+i,animation:i%2===0},e);if(!n)throw Error("clock stopped");if(i%2===0&&G.isFirstGhostActive(n))replay&&=ghost(old,owner,{}, {...o,world:c.tick+i+1},e)===null;}
   let landed=null;
   if(n){let a=owner,b=n;const startTick=n.move.evidence.tick+1;
    for(let i=0;i<200;i++){
     const ctx={...c,tick:startTick+i,outerTick:startTick+i,animation:(startTick+i)%2===0};
     const ready=b.frame===75&&M.hasJumpLandingAttack(b.move),old=ready?b.move:null,budgets=ready?[b.move.jumpState.jumpTimes,b.move.jumpState.airHitTimes]:null;
     a=h.stepActor(a,b,{},ctx);b=h.stepActor(b,a,{attack:ready},ctx);({p1:a,p2:b}=h.pushBodies(a,b,ctx));({p1:a,p2:b}=h.resolveContacts(a,b,ctx));
     if(ready){landed=[...budgets,b.active,b.candidateJ?.landingFrom,M.hasJumpLandingAttack(old)];break;}
    }
   }
   out.push({landed,face,kind,type,neg,source:[v.frame,v.y,v.energy,v.qi,v.move?.jumpState?.jumpTimes],entry:snap(g),retired:!!g&&!auth(k,v),replay,ghost:g&&[g.actorSymbol,g.facing,g.isCross,g.canBeHit,g.ghostChildFrame,g.konanDash,g.konanAirJ,g.konanAirU],end:n&&[n.active,n.frame,n.y,n.ghostStep?.steps,n.ghostStep?.endReason,n.move?.jumpState?.jumpTimes,n.move?.jumpState?.airHitTimes,n.canBeHit,n.isCross,n.isApplyG,n.qi],originY:g?.y});
  }
  for(const [qi,energy,overload] of [[59,100,false],[240,79,true],[240,20,false]]){
   const {v,owner,c}=start("move",-1),a={...v,qi,energy,energyOverLoad:overload},g=ghost(a,owner,key("up"),opts(c),e),n=h.stepActor(a,owner,key("up"),{...c,tick:c.tick+1,outerTick:c.tick+1,animation:false});out.push({fallback:true,qi,energy,overload,ghost:g&&snap(g),next:[n.active,n.energy,n.qi,n.energyOverLoad]});
  }
  // The original ghost-up decrements the jump budget below zero. Its
  // signed fall is still a normal hittable air state, not an exception.
  for(const face of [-1,1]){
   const {v,owner,c}=start("move",face,false,35),o=opts(c);let b=ghost(v,owner,key("up"),o,e),a=owner;
   if(!b){out.push({postGhost:true,face,hit:null,err:"missing original ghost"});continue;}
   for(let i=1;i<=29&&G.isFirstGhostActive(b);i++)b=ghost(b,a,{}, {...o,world:c.tick+i,animation:i%2===0},e);
   let pressed=false,hit=null,err=null;
   for(let i=1;i<=180;i++){
    const ctx={...c,tick:c.tick+30+i,outerTick:c.tick+30+i,animation:i%2===0};
    const attack=!pressed&&b.inAir&&b.y>=500;if(attack)pressed=true;
    a=h.stepActor(a,b,{attack},ctx);b=h.stepActor(b,a,{},ctx);({p1:a,p2:b}=h.pushBodies(a,b,ctx));
    try{const pair=h.resolveContacts(a,b,ctx);({p1:a,p2:b}=pair);if(pair.contacts.some(q=>q.attacker==="p1")){hit=[b.frame,b.hp,b.konanAirDashHurt?.jumpTimes,b.konanAirDashHurt?.airHitTimes];break;}}catch(ex){err=String(ex);break;}
   }
   out.push({postGhost:true,face,hit,err,pressed});
  }
  e.dispose();return out;
 });
 console.log(JSON.stringify(proof));
 for(const r of proof){
  if(r.postGhost){assert.equal(r.err,null);assert(r.pressed);assert.deepEqual(r.hit,[946,960,-1,1]);continue;}
  if(r.fallback){assert.equal(r.ghost,null);assert.deepEqual(r.next,["dash",Math.max(0,r.energy-30),r.qi,r.overload||r.energy<30]);continue;}
  assert(r.entry,"original signed Konan ghost missing");assert(r.neg&&r.retired&&r.replay);assert.deepEqual(r.landed,[2,1,"candidate-j",75,false]);
  const pay=r.type==="up"&&r.kind==="move"?30:0,jumps=(r.kind==="move"&&!pay?1:0)-Number(r.type==="up"),air=["move","double","dash"].includes(r.kind)?1:0;
  assert.deepEqual(r.entry,[r.type==="up"?58:68,r.type==="up"?-12:15,pay,jumps,r.source[3]-60,Math.max(0,r.source[2]-pay-80),r.source[2]-pay<80,air,"missing-source"]);
  assert.deepEqual(r.ghost,[561,r.face,true,false,0,null,null,null]);
  assert.equal(r.end[0],"move");assert.equal(r.end[1],68);assert(r.type==="up"?r.end[2]<r.originY:r.end[2]>r.originY);assert(r.type==="up"?r.end[3]===13:r.end[3]<=13);
  assert.deepEqual(r.end.slice(5),[jumps,air,true,false,true,r.entry[4]]);
 }
}finally{await browser.close();}
