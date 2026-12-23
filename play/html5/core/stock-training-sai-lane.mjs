// Source-matched P1 Sai -> first-form Naruto. No generic guard, lethal,
// steel, unverified victim geometry or contact discarded by hit-gap.
import {createSai,stepSai,createSaiInk,stepSaiInk,grantSaiSpeed,stepSaiSpeed} from "./stock-sai-assist-clock.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as J} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
const F=Object.freeze,empty=F([]),hitVO=F({id:"atm1",power:10,hitType:4,hitx:0,hity:-5,hurtTime:800,hurtType:0,isBreakDef:false});
export const newTrainingSai=()=>F({actor:null,ink:null,buff:null,effects:empty,shine:0});
export function saiContact(ink,frames,v,animation){
 if(!animation||!ink?.active||!ink.hitActive||v?.id!=="naruto"||!v.alive||v.hp<=10||v.hp>v.hpMax||v.cachedBodyFrame!==v.frame||
    v.hitGap>0||v.canBeHit===false||!(v.active==="move"&&v.grounded&&v.y===570&&["idle","walk"].includes(v.pose)||v.active==="sai-hurt"))return null;
 const m=frames[ink.frame-1]?.marker,b=readNarutoSecondJTargetBody(v.active==="move"?1:v.frame);
 if(!m||!b)return null;
 const a=stockSecondJWorldRect({x:m[0],y:m[1],width:m[2],height:m[3]},{...ink,facing:ink.direct}),body=stockSecondJWorldRect(b,v),h=stockSecondJIntersection(a,body);
 if(!h)return null;
 return F({kind:"hit",id:"atm1",attacker:"sai",target:"p2",sourceFrame:ink.frame,hitType:4,hitVO,hpBefore:v.hp,hpAfter:v.hp-10,
  freeze:3,hitRect:F(h),hitCenter:F({x:h.x+h.width/2,y:h.y+h.height/2}),hurtVelocity:F({x:0,y:v.inAir?-8:-11}),ownerQiDelta:1.5,targetQiDelta:.8});
}
function beginHurt(v,c){
 return {...v,hp:c.hpAfter,active:"sai-hurt",pose:"hurt",actionState:21,actionLabel:"被打",frame:1033,cachedBodyFrame:null,
  hurtAge:0,hitGap:4,canBeHit:false,vecX:0,vecY:c.hurtVelocity.y,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,
  gravity:v.gravity??4,inAir:v.inAir===true,isFighter:true,isAlive:true,isApplyG:true,platformContact:v.platformContact??null};
}
export function stepSaiVictim(v,{camera,animation,stage}){
 const a=stepStockJumpPhysics(v,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
 a.grounded=!a.inAir;
 if(animation){
  const age=a.hurtAge+1;Object.assign(a,{hurtAge:age,frame:1033+Math.min(age,7),cachedBodyFrame:1033+Math.min(age,7),hitGap:Math.max(0,4-age),canBeHit:age>=4});
  if(age===28){
   // After F5..20 ink hits, the stock 800ms hold normally returns on the ground.
   // Keep the ordinary airborne fall/landing controller when the outcome differs.
   if(a.inAir){Object.assign(a,{active:"sai-fall",pose:"jump",frame:J.fall,childFrame:2,actionLabel:"落",actionState:0,vecX:0,cachedBodyFrame:null,canBeHit:false});}
   else return idle(a);
  }
 }
 return a;
}
function idle(a){
 const standing=createStockWalk("naruto",{x:a.x,y:a.y,facing:a.facing});
 return {...a,...standing,inAir:false,gravity:4,active:"move",actionState:0,actionLabel:"站立",move:createJumpPreviewState(standing),idleFrame:2,cachedBodyFrame:null,hitGap:0,canBeHit:true,grounded:true};
}
export function stepSaiFall(v,{camera,animation,stage}){
 const a=stepStockJumpPhysics(v,{stage,camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}});
 if(v.active==="sai-fall"&&!a.inAir)Object.assign(a,{active:"sai-land",frame:J.land,childFrame:null,actionLabel:"落地",vecX:0,vecY:0});
 if(animation&&a.active==="sai-land"&&++a.frame>=J.landIdleCallback)return idle(a);
 if(animation&&a.active==="sai-fall")a.childFrame=a.childFrame%4+1;
 return {...a,grounded:!a.inAir};
}
export const beginTrainingSaiWall=(old,options)=>beginSaiWall(old,options,"p1",6);
// Same canonical Assister/ink clocks, applied to the P2 Naruto owner. No P1 hit/hurt reducer.
export const beginEnemyNarutoSaiWall=(old,options)=>beginSaiWall(old,options,"p2",8);
function beginSaiWall(old,{input={},paused=false,effectAnimation=false,frames,random=Math.random},ownerSeat,baseSpeed){
 let {actor,ink,buff,shine}=old,effects=[...old.effects],events=[],contact=null;
 const push=(kind,e)=>effects.push(F({kind,age:0,...e}));
 function take(n,owner){actor=n;for(const e of n.events){
  events.push(e);if(e.type==="portal"||e.type==="bisha")push(e.type,e);
  if(e.type==="speed"&&owner){buff=grantSaiSpeed(buff,ownerSeat,baseSpeed);
   effects=effects.filter(x=>x.kind!=="sustain");push("grant",{x:owner.x,y:owner.y});push("sustain",{x:owner.x,y:owner.y,direct:owner.facing});}
  if(e.type==="ink")ink=createSaiInk(e);if(e.type==="shine")shine=.16;
 }}
 if(!paused&&effectAnimation){
  effects=effects.map(e=>({...e,age:e.age+1})).filter(e=>e.age<({portal:11,bisha:16,grant:16,hit:10}[e.kind]??Infinity));
  shine=shine>.071?Math.round((shine-.02)*100)/100:0;
  if(actor?.cinematic)take(stepSai(actor,{source:"effect",animation:true}));
 }
 return {pauseWorld:actor?.cinematic===true,
  beforeActor(a){
   buff=stepSaiSpeed(buff,ownerSeat,true);if(buff?.remaining===0)effects=effects.filter(e=>e.kind!=="sustain");
   if(input.assist&&a.fzqi>=100&&!actor?.active&&a.alive&&a.grounded&&[0,20].includes(a.actionState)){
    take(createSai({ownerId:ownerSeat,x:a.x,y:a.y,direct:a.facing}));events.push({type:"call",frame:2});return {...a,fzqi:0};}
   return a;
  },
  speed:()=>buff?.value??baseSpeed,
  afterActor(a,animation){const prior=Math.min(100,a.fzqi);return {...a,fzqi:prior+(animation&&prior<100?.2:0)};},
  beforeContacts(pair,world){
   if(ink?.active)ink=stepSaiInk(ink,world.animation);
   if(actor?.active&&!actor.cinematic&&world.animation)take(stepSai(actor,{animation:true,target:ownerSeat==="p1"?pair.p2:pair.p1}),pair[ownerSeat]);
   return {suppressContacts:actor?.cinematic===true};
  },
  afterContacts(pair,world){
   if(ownerSeat!=="p1"||pair.contacts.length)return pair;
   const hit=saiContact(ink,frames,pair.p2,world.animation);if(!hit)return pair;contact=hit;
   const turn=Number(random());push("hit",{...hit.hitCenter,rotation:Math.floor(turn*360)});
   return {...pair,p1:{...pair.p1,qi:Math.min(300,pair.p1.qi+hit.ownerQiDelta)},p2:{...beginHurt(pair.p2,hit),qi:Math.min(300,pair.p2.qi+hit.targetQiDelta)},freeze:hit.freeze,contacts:F([hit])};
  },
  finish(owner){effects=effects.map(e=>F(e.kind==="sustain"?{...e,x:owner.x,y:owner.y}:e));
   const state=F({actor,ink,buff,shine,effects:F(effects)});return F({state,evidence:F({...state,events:F(events),contact})});}
 };
}
