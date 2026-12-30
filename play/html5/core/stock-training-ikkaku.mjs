import {resolveStagePosition} from "./xianshi-stage.mjs";
import {ikkakuGuard,isIkkakuGuard,clearIkkakuGuard} from "./stock-ikkaku-defense.mjs";
import {enterIkkakuSuperBisha,stepIkkakuSuperBisha,isIkkakuSuperBisha,sampleIkkakuSuperBisha} from "./stock-ikkaku-super-bisha.mjs";
import {enterIkkakuUpperBisha,stepIkkakuUpperBisha,isIkkakuUpperBisha,sampleIkkakuUpperBisha} from "./stock-ikkaku-upper-bisha.mjs";
import {enterIkkakuGroundBisha,stepIkkakuGroundBisha,isIkkakuGroundBisha,sampleIkkakuGroundBisha} from "./stock-ikkaku-ground-bisha.mjs";
import {pollIkkakuThrow,isIkkakuThrow,sampleIkkakuThrow} from "./stock-ikkaku-throws.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
// One training lane for the signed #437 ground clips. The host settles the hit.
import {enterIkkakuFirstJ,stepIkkakuFirstJ,readIkkakuFirstJHitVO,readIkkakuChainHitVO} from "./stock-ikkaku-first-j.mjs";
import {stepIkkakuAirDash,isIkkakuAirDashReceipt,stepIkkakuGroundDash,isIkkakuGroundDashReceipt,hasIkkakuGroundDashBishaGrant,cancelIkkakuGroundDash} from "./stock-ground-dash.mjs";
import {tickIkkakuAir,isIkkakuAir,sampleIkkakuAir} from "./stock-ikkaku-air.mjs";
import {tickIkkakuDirection,ikkakuDirectionPack,isIkkakuDirection,sampleIkkakuDirection} from "./stock-ikkaku-direction.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";

export const id="ikkaku",symbol=437,hurtFrame=859,idleFrames=20;
export {enterIkkakuFirstJ as enterJ,stepIkkakuFirstJ as stepJ,readIkkakuFirstJHitVO as readHitVO};
const directions=(entry,mode)=>mode===40&&!!entry.ikkakuDirectionJ;
const chainArt=(entry,a)=>a.actionLabel==="砍1"?entry.firstJ:entry.ikkakuChain;
const chainOptions=(entry,input,mode,actor,enabled)=>mode===40&&actor.slot==="p2"&&entry.ikkakuChain
 ? {input:enabled===false?{}:input,chainPack:entry.ikkakuChain}:{input:{},chainPack:null};

function stepAir(entry,a,input,c,clear){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 const n=tickIkkakuAir(entry,{...a,actorSymbol:symbol},input,{...c,camera,enabled:c.actionEnabled!==false});
 if(!n)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const actor={...a,...n,active:"ikkaku-air",candidateJ:null,ikkakuDirection:null,ikkakuAir:n,
  ikkakuAirSpent:true,grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,
  hitGap:gap,isAllowBeHit:!gap,canBeHit:!gap};
 if(n.phase==="idle")return clear({...actor,ikkakuAirSpent:false});
 if(n.phase!=="fall")return actor;
 const walk=createJumpPreviewState(createStockWalk(id,n)),move=resumeJumpFromAction(walk,n,c.tick,
  {fromFrame:102,jumpTimes:n.jumpTimes,deferLanding:true});
 return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,
  grounded:!n.inAir,cachedBodyFrame:c.animation?move.actor.frame:null,ikkakuAir:null};
}
function stepDashHurt(a,c,clear){
 if(a.active!=="candidate-hurt"||a.ikkakuDashReceipt?.phase!=="hurt"||!isIkkakuAirDashReceipt(a.ikkakuDashReceipt))return;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 const n=stepStockJumpPhysics(createStockJump(id,a),{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age);
 const actor={...a,...n,hurtAge:age,grounded:!n.inAir,frame:hurtFrame+Math.min(7,age),hitGap:gap,
  canBeHit:gap===0,isAllowBeHit:gap===0};
 if(age>a.hurtHold){
  if(!n.inAir)return clear({...actor,ikkakuAirSpent:false,ikkakuDashReceipt:null});
  const walk=createJumpPreviewState(createStockWalk(id,n)),move=resumeJumpFromAction(walk,n,c.tick,
   {fromFrame:actor.frame,jumpTimes:0,deferLanding:true});
  return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,
   grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,ikkakuDashReceipt:null};
 }
 return {...actor,cachedBodyFrame:c.animation?actor.frame:a.cachedBodyFrame};
}
function stepGround(entry,a,target,input,c,x,clear,base){
 if(a.ikkakuDefenseResume&&c.animation)a={...a,ikkakuDefenseResume:false,canBeHit:true,isAllowBeHit:true};
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const g=ikkakuGuard.step(entry,a,input,c,fixed,clear);
 if(g?.grant==="roof-drop"){
  const walk={...createStockWalk(id,a),actionState:a.actionState};
  return base({...a,...clearIkkakuGuard(a),active:"move",move:createJumpPreviewState(walk)},target,input,{...c,ikkakuAirJump:true});
 }
 if(g&&!g.grant)return g;
 const hurt=stepDashHurt(a,c,clear);if(hurt)return hurt;
 const dash=stepIkkakuGroundDash(entry,a,target,input,c)??stepIkkakuAirDash(entry,a,target,input,c);if(dash)return dash;
 const air=stepAir(entry,a,input,c,clear);if(air)return air;
 const n=tickIkkakuDirection(entry,{...a,x,actorSymbol:symbol},input,c);
 if(!n)return undefined;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const actor={...a,...clearIkkakuGuard(a),...n,active:"ikkaku-direction",candidateJ:null,ikkakuDirection:n,
  qi:Math.min(300,a.qi+n.qiDelta),grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,
  hitGap:gap,isAllowBeHit:!gap,canBeHit:!gap};
 if(n.phase==="idle")return clear(actor);
 if(n.phase!=="fall")return actor;
 const walk=createJumpPreviewState(createStockWalk(id,n));
 const move=resumeJumpFromAction(walk,n,c.tick,{fromFrame:497,jumpTimes:n.jumpTimes});
 return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,
  grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,ikkakuDirection:null};
}
const groundBisha={key:"ikkakuGroundBisha",owns:isIkkakuGroundBisha,enter:enterIkkakuGroundBisha,step:stepIkkakuGroundBisha,sample:sampleIkkakuGroundBisha},
 upperBisha={key:"ikkakuUpperBisha",owns:isIkkakuUpperBisha,enter:enterIkkakuUpperBisha,step:stepIkkakuUpperBisha,sample:sampleIkkakuUpperBisha},
 superBisha={key:"ikkakuSuperBisha",owns:isIkkakuSuperBisha,enter:enterIkkakuSuperBisha,step:stepIkkakuSuperBisha,sample:sampleIkkakuSuperBisha};
const bishaRole=(entry,s)=>[groundBisha,upperBisha,superBisha].find(r=>r.owns(entry[r.key],s));
const superCast=(entry,a,_target,input,c,x,clear)=>castBisha(superBisha,entry,a,input,c,x,clear);
const neutralCast=(entry,a,input,c,x,clear)=>castBisha(groundBisha,entry,a,input,c,x,clear);
const upperCast=(entry,a,input,c,x,clear)=>castBisha(upperBisha,entry,a,input,c,x,clear);
function castBisha(role,entry,a,input,c,x,clear){
 const p=entry[role.key];if(!p||c.mode!==40||a.slot!=="p2")return undefined;
 const prior=a.active==="ikkaku-bisha"&&role.owns(p,a.ikkakuBisha)?a.ikkakuBisha:null,
  entered=prior??role.enter(entry,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:hasIkkakuGroundDashBishaGrant(a)?x+(a.vecX??0)*(c.speedPlus??.5):x});
 if(!entered)return undefined;
 const n=prior?role.step(p,entered,{animation:c.animation,constrainedX:x,speedPlus:c.speedPlus??.5}):entered,
  gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 const stopped=prior?null:cancelIkkakuGroundDash(a);
 const actor={...a,...clearIkkakuGuard(a),...n,...(stopped?{ikkakuDashReceipt:stopped}:{}),qi:prior?a.qi:n.qi,active:"ikkaku-bisha",ikkakuBisha:n,candidateJ:null,ikkakuDirection:null,ikkakuAir:null,ikkakuThrow:null,
  vec2X:0,damping2X:0,isCross:false,isDashing:false,isApplyG:true,gravityEnabled:true,steelBody:false,
  hitGap:gap,isAllowBeHit:!gap,canBeHit:!gap,cachedBodyFrame:n.bodyWarm?n.frame:null};
 return n.pose==="idle"?clear({...actor,ikkakuBisha:null}):actor;
}
function neutralCasterOnly(entry,battle,animation){
 const a=battle.p2,s=a.ikkakuBisha,role=bishaRole(entry,s);
 if(!s?.casterOnly||!role||a.active!=="ikkaku-bisha")return null;
 const n=role.step(entry[role.key],s,{animation,worldRan:false,constrainedX:a.x});
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:Object.freeze([]),
  p2:{...a,...n,qi:a.qi,ikkakuBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
}
function pollThrow(entry,a,b,input,c,bodyOf,x,clear){
 if(!entry.ikkakuThrows||c.mode!==40||a.slot!=="p2")return {actor:a};
 const {actor,next}=pollIkkakuThrow(entry,a,b,input,c,bodyOf,x);
 if(!next)return {actor};
 if(next.phase==="idle")return {actor,next:clear({...actor,...next,ikkakuThrow:null})};
 return {actor,next:{...actor,...next,candidateJ:null,ikkakuThrow:next,active:"ikkaku-throw",cachedBodyFrame:next.bodyWarm?next.frame:null}};
}
function throwContact(entry,a,b,c,bodyOf){
 if(!entry.ikkakuThrows||c.mode!==40||a.active!=="ikkaku-throw")return undefined;
 return sampleIkkakuThrow(entry,a,b,bodyOf(b),c);
}
function stepThrowVictim(entry,a,c){
 if(!entry.ikkakuThrows||c.mode!==40||a.slot!=="p1")return {actor:a};
 if(a.ikkakuThrowHold!=null){
  const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"ikkakuThrowHold",resumeKey:"ikkakuThrowResume"});
  return {actor:a,next:a.ikkakuCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n};
 }
 return {actor:a.ikkakuThrowResume&&c.animation?{...a,ikkakuThrowResume:false,ikkakuCatchStopped:false,canBeHit:true,isAllowBeHit:true}:a};
}
function beginThrowHold(victim,hit,captured){
 return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"ikkakuThrowHold"}),ikkakuCatchStopped:captured};
}
function art(entry,a){
 if(isIkkakuGuard(a))return entry.reactions;
 if(a.active==="ikkaku-bisha"&&a.frame===a.ikkakuBisha?.frame){const role=bishaRole(entry,a.ikkakuBisha);if(role)return entry[role.key];}
 if(a.active==="ikkaku-throw"&&a.ikkakuThrow?.frame===a.frame&&isIkkakuThrow(entry.ikkakuThrows,a.ikkakuThrow))return entry.ikkakuThrows;
 if(a.active==="ikkaku-air"&&a.frame===a.ikkakuAir?.frame&&isIkkakuAir(entry.ikkakuAir,a.ikkakuAir))return entry.ikkakuAir;
 if(a.active==="ikkaku-direction"&&a.frame===a.ikkakuDirection?.frame&&isIkkakuDirection(entry,a.ikkakuDirection))
  return ikkakuDirectionPack(entry,a.ikkakuDirection.group);
}
const dashActor=a=>a.active==="dash"&&a.ikkakuDashReceipt?.frame===a.frame&&(a.airDash?isIkkakuAirDashReceipt(a.ikkakuDashReceipt):isIkkakuGroundDashReceipt(a.ikkakuDashReceipt));
const draw=(entry,ctx,a,x,y)=>dashActor(a)?entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing}):art(entry,a)?.draw(ctx,a.frame,x,y,a.facing);
const body=(entry,a)=>dashActor(a)?entry.dash.body(a):art(entry,a)?.bodyArea(a.frame,a.x,a.y,a.facing);
const box=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function contact(entry,a,b,mode,bodyOf){
 if(mode!==40||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return;
 if(a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&(art(entry,b)||dashActor(b))){
  const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(entry,b);
  const rect=mark&&target&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),box(target));
  return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.ikkakuDirection?.steelBody===true&&!b.energyOverLoad}:null;
 }
 if(a.id!==id||b.id!=="ichigo"||b.hp<0)return;
 if(a.active==="ikkaku-bisha"){const role=bishaRole(entry,a.ikkakuBisha);return role?role.sample(entry[role.key],a.ikkakuBisha,a,bodyOf(b),{animation:true}):null;}
 if(a.active==="ikkaku-air")return sampleIkkakuAir(entry.ikkakuAir,a.ikkakuAir,a,bodyOf(b),{animation:true});
 if(a.active==="ikkaku-throw")return null;
 if(art(entry,a))return sampleIkkakuDirection(entry,a.ikkakuDirection,a,bodyOf(b),{animation:true});
 if(!entry.ikkakuChain||a.active!=="candidate-j"||!b.grounded)return;
 const pack=chainArt(entry,a),hitVO=(a.actionLabel==="砍1"?readIkkakuFirstJHitVO:readIkkakuChainHitVO)(pack,a.candidateJ);
 const mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=bodyOf(b);
 const rect=mark&&target&&stockSecondJIntersection(box(mark),box(target));
 return hitVO&&rect?{hitVO,rect}:null;
}
function audio(entry){
 const steps=getOriginalStockFootstepBuffers(entry.steps);
 const buffers={155:entry.firstJ.sound(155),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")};
 const cues=new Set([155]);
 for(const [pack,frames] of [[entry.ikkakuChain,[175,194,198]],
  [entry.ikkakuDirectionJ,[237,250,273,303,...Array.from({length:12},(_,i)=>305+i*3)]],
  [entry.ikkakuDirectionU,[367,410,420,480,482]],[entry.ikkakuAir,[93,112,120,129]]]){
  if(pack)for(const f of frames){buffers[f]=pack.sound(f);cues.add(f);}
 }
 return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>cues.has(f)?[f]:[],
  move:a=>a.pose==="walk"&&[12,18].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
}
// Native guard/dash kernels already render their energy callback; only
// actual new receipts/guard frames suppress the host's generic second tick.
const ownsEnergyTick=(a,n)=>n.active==="ikkaku-guard"||a.active==="ikkaku-guard"&&n.active==="move"&&n.move?.evidence?.event!=="drop"||
 n.ikkakuDashReceipt!==a.ikkakuDashReceipt&&(isIkkakuAirDashReceipt(n.ikkakuDashReceipt)||isIkkakuGroundDashReceipt(n.ikkakuDashReceipt)&&!["cancel","hurt"].includes(n.ikkakuDashReceipt.phase));
export const ground=Object.freeze({ownsEnergyTick,directions,chainArt,chainOptions,stepGround,draw,body,contact,audio,neutralCast,upperCast,superCast,neutralCasterOnly,
 guardSample:(entry,a,b,world)=>world.mode===40&&a.id==="ichigo"&&isIkkakuGuard(b)?ikkakuGuard.sample(entry,a,b):undefined,
 guardResolve:(entry,h,owner,victim)=>isIkkakuGuard(victim)?ikkakuGuard.resolve(entry,h,owner,victim):null,clearDefense:clearIkkakuGuard,
 advanceShots:(entry,old,next)=>next,projectileContact:()=>undefined,pollThrow,throwContact,stepThrowVictim,beginThrowHold});
