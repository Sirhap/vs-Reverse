// Signed P2 Rukia vs P1 Ichigo, or signed P1 Rukia vs CPU Naruto on Xianshi.
// Retain the selected #499 or #952 controller; neither is a reskin or a transformed #499.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isOriginalRukiaTrainingResource} from "./original-rukia-training-resources.mjs";
import {isOriginalRukiaTeamIntro} from "./original-stock-rukia-team-intro.mjs";
import {createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {STOCK_RUKIA_J1,enterStockRukiaJ1,stepStockRukiaJ1,isStockRukiaActiveJ1} from "./stock-rukia-j1.mjs";
import {createStockRukiaSelectedShikai,stepStockRukiaShikaiHost,acceptStockRukiaShikaiJ1Return} from "./stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiJ1,stepStockRukiaShikaiJ1,isStockRukiaShikaiJ1} from "./stock-rukia-shikai-j1.mjs";
import {STOCK_RUKIA_SHIKAI_J1_PROFILE} from "./stock-rukia-shikai-j1-hit.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {STOCK_NARUTO_J_RUKIA_HURT,stockNarutoJRukiaStandingBody as standing} from "./stock-naruto-j-rukia-hurt-source.mjs";
import {intersectStockBodies,resolveStockBodyPush} from "./stock-body-push.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
const f=Object.freeze;
export const ownsStockTeamRukia=m=>!!m&&isOriginalRukiaTrainingResource(m.pack?.rukia,m.id)&&isOriginalRukiaTeamIntro(m.pack?.rukiaIntro,m.id);
export function stockTeamRukiaBirth(member,pos){
 if(!ownsStockTeamRukia(member)||![1,2].includes(member.seat)||pos.slot!=="p"+member.seat)return null;
 return {...pos,id:member.id,frame:1,pose:"idle",active:"move",actionState:0,actionLabel:"站立",alive:true,grounded:true,inAir:false,
  vecX:0,vecY:0,energy:100,idleChildFrame:2,hitGap:0,cachedBodyFrame:null};
}
const place=(r,a)=>r&&({x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y,width:r.width,height:r.height});
const receiving=a=>a.alive&&a.grounded&&!a.inAir&&(a.hitGap??0)===0&&a.canBeHit!==false;
const target=a=>receiving(a)&&a.cachedBodyFrame===a.frame&&a.active==="move"&&["idle","walk"].includes(a.pose);
const baseBox=a=>a.cachedBodyFrame===a.frame?place((readStockFirstJFrame(a.id,a.frame)??(a.pose==="walk"?readStockFirstJFrame(a.id,1):null))?.body,a):null;
export function createTeamRukiaLane(resources,one,two,baseStep,initial){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||resources.teams[0][0]!==one||resources.teams[1][0]!==two||!(one.id==="ichigo"&&ownsStockTeamRukia(two)||ownsStockTeamRukia(one)&&two.id==="naruto")||
    typeof initial?.p1.teamActorIdentity!=="symbol"||typeof initial?.p2.teamActorIdentity!=="symbol"||initial.p1.teamActorIdentity===initial.p2.teamActorIdentity)return null;
 const onLeft=ownsStockTeamRukia(one),r=onLeft?one:two,base=onLeft?two:one;
 const p=r.pack.rukia,sh=r.id==="rukia_shijie",profile=sh?STOCK_RUKIA_SHIKAI_J1_PROFILE:STOCK_RUKIA_J1,hurt=sh?950:854;
 const start=(x,y,facing)=>sh?createStockRukiaSelectedShikai({x,y,facing,portrait:p.portrait,definition:p.shikai}).state:createStockRukiaWalk({x,y,facing,idleChildFrame:2});
 const owns=(member,a)=>a.id===member.id&&a.slot==="p"+member.seat&&a.teamActorKey===member.cacheKey&&a.teamActorIdentity===initial[a.slot].teamActorIdentity;
 let lethal=false;
 function stepActor(a,other,input,ctx){
  if(owns(base,a))return baseStep(a,other,input,ctx);
  if(!owns(r,a))throw Error("Mismatched team Rukia");
  const {animation,stage,camera}=ctx,fixed=resolveStagePosition({...a,isFighter:true},{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect},speedPlus:.5});
  if(a.active==="rukia-hurt"){
   const x=fixed.x+a.vecX*.5,vecX=Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1),age=a.hurtAge+Number(animation);
   if(age<13){const frame=hurt+Math.min(7,age);return {...a,x,vecX,frame,hurtAge:age,hitGap:Math.max(0,4-age),cachedBodyFrame:animation?frame:a.cachedBodyFrame};}
   return {...a,x,vecX:0,frame:1,active:"move",actionState:0,actionLabel:"站立",pose:"idle",hitGap:0,canBeHit:false,rukiaState:start(x,a.y,a.facing),idleChildFrame:2,cachedBodyFrame:null};
  }
  const previous=a.rukiaState??start(fixed.x,fixed.y,a.facing);
  const opts={constrainedX:fixed.x,animation,actionEnabled:ctx.actionEnabled,targetX:other.x,...input},can=ctx.actionEnabled&&input.attack===true;
  let s=null,footstep=false,swing=false;
  if(sh){
   const res=a.active==="candidate-j"?stepStockRukiaShikaiJ1(previous,opts):can?pollStockRukiaShikaiJ1(previous,input,opts):null;
   const step=res??stepStockRukiaShikaiHost(previous,opts);s=step.state;
   footstep=step.receipt.events.some(e=>e.type==="shikai-step");swing=step.receipt.events.some(e=>e.type==="swing");
   if(s.phase==="return")s=acceptStockRukiaShikaiJ1Return(s).state;
  }else{
   const inJ=a.active==="candidate-j"?previous:can&&enterStockRukiaJ1(previous,input,{grounded:true,alive:true});
   if(inJ){s=stepStockRukiaJ1(inJ,{animation,constrainedX:fixed.x});swing=s.swingSoundId===72;
     if(s.pose==="idle")s=start(s.x,fixed.y,s.facing);}
   else{const step=stepStockRukiaWalk(previous,{...opts,animate:animation});s=step.state;footstep=!!step.receipt.footstepFrame;}
  }
  const attack=s.pose==="attack",frame=s.frame;
  return {...a,rukiaState:s,x:s.x,y:s.y,isTouchSide:fixed.isTouchSide,vecX:s.vecX,facing:s.facing,frame,pose:s.pose,actionState:attack?s.actionState:0,
   actionLabel:attack?"砍1":s.pose==="walk"?"走":"站立",idleChildFrame:s.idleChildFrame,active:attack?"candidate-j":"move",
   canBeHit:animation||a.canBeHit!==false,cachedBodyFrame:animation?frame:a.cachedBodyFrame,rukiaSwing:swing,rukiaFootstep:footstep};
 }
 const body=b=>b.cachedBodyFrame===b.frame?place(b.active==="rukia-hurt"?STOCK_NARUTO_J_RUKIA_HURT.hurt.body:standing,b):null;
 function pushBodies(a,b){
  if(!owns(one,a)||!owns(two,b))return {p1:a,p2:b};
  const props=(v,id,sym,heavy,box)=>({...v,fighterId:id,actorSymbol:sym,heavy,body:box,destroyed:false,isTouchSide:!!v.isTouchSide,isCross:false,speedPlus:.5});
  const prop=v=>v.id===r.id?props(v,"rukia",sh?952:499,sh?2:1,body(v)):props(v,base.id,base.id==="ichigo"?642:737,3,baseBox(v));
  const push=resolveStockBodyPush(prop(a),prop(b),{renderHit:true,gameSpeedPlus:.5});
  return push?{p1:{...a,x:push.xA},p2:{...b,x:push.xB}}:{p1:a,p2:b};
 }
 function resolveContacts(a,b,w){
  const out={p1:a,p2:b,contacts:[],freeze:0};lethal=false;
  if(!ownsStockTeamReadyReceipt(resources,resources.receipt)||!owns(one,a)||!owns(two,b)||!w.animation||w.mode!==12)return out;
  const rk=onLeft?a:b,other=onLeft?b:a;
  const slash=rk.active==="candidate-j"&&(sh?isStockRukiaShikaiJ1(rk.rukiaState)&&rk.rukiaState.attackActive:isStockRukiaActiveJ1(rk.rukiaState));
  const fromBase=[other,rk,readStockFirstJHitVO(other.id),other.active==="attack"&&other.actionLabel==="砍1"&&target(rk)&&intersectStockBodies(place(readStockFirstJFrame(other.id,other.frame)?.attack,other),body(rk))];
  const fromRukia=[rk,other,profile.hitVO,slash&&target(other)&&intersectStockBodies(place(profile.attack,rk),baseBox(other))];
  const hits=onLeft?[fromRukia,fromBase]:[fromBase,fromRukia];
  for(const [owner,v,vo,rect] of hits){
   if(!rect)continue;if(v.hp<=vo.power){lethal=true;return out;}
   const hit=f({kind:"hit",id:"k1",attacker:owner.slot,target:v.slot,sourceFrame:owner.frame,hitType:vo.hitType,hitVO:vo,rawDamage:vo.power,hpBefore:v.hp,hpAfter:v.hp-vo.power,hitRect:rect,
    hitCenter:{x:rect.x+rect.width/2,y:rect.y+rect.height/2},hurtVelocity:{x:vo.hitx*owner.facing,y:0}});
   out[v.slot]={...applyLocalStockHurt(v,hit),qi:Math.min(300,v.qi+vo.power*.08),...(v===rk?{active:"rukia-hurt",frame:hurt,rukiaSwing:false,rukiaFootstep:false}: {})};
   out[owner.slot]={...owner,qi:Math.min(300,owner.qi+vo.power*.17)};out.contacts.push(hit);out.freeze=3;
  }
  return out;
 }
 return f({stepActor,pushBodies,resolveContacts,lethalBoundary:()=>lethal});
}
export function stockTeamRukiaPose(member,a){
 if(!ownsStockTeamRukia(member)||member.id!==a.id)return null;
 const r=member.pack.rukia,sh=a.id==="rukia_shijie";
 const [pack,cell]=a.pose==="attack"?(sh?[r.shikaiJ1,r.shikaiJ1.find(952,a.frame)]:[r.attack,r.attack.find("attack",a.frame)]):
  a.pose==="hurt"?(sh?[r.shikaiHurt,r.shikaiHurt.find(a.frame)]:[r.hurt,r.hurt.find("hurt",a.frame)]):
  a.pose==="walk"?(sh?[r.shikaiWalk,r.shikaiWalk.find(a.frame)]:[r.walk,r.walk.find("walk",a.frame)]):
  a.pose==="idle"?(sh?[r.wankai,r.wankai.find(952,1,a.idleChildFrame??2)]:[r.walk,r.walk.find("stand",a.idleChildFrame??2)]):[];
 return cell?{image:pack.image,cell}:null;
}
