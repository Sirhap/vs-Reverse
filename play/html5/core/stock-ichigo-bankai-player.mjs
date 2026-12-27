import {loadOriginalIchigoXuhuaHalfMotion,loadOriginalIchigoXuhuaHalfFirstJ,loadOriginalIchigoXuhuaHalfEncounter,isOriginalIchigoXuhuaHalfMotion,isOriginalIchigoXuhuaHalfFirstJ,isOriginalIchigoXuhuaHalfEncounter} from "./original-stock-ichigo-xuhua-half.mjs";
import {loadOriginalStockIchigoHalfTransform,isOriginalStockIchigoHalfTransform} from "./original-stock-ichigo-half-transform.mjs";
import {isIchigoDownTransform,pollIchigoDownTransform,stepIchigoDownTransform} from "./stock-ichigo-down-transform.mjs";
import {enterIchigoXuhuaHalfFirstJ,stepIchigoXuhuaHalfFirstJ,readIchigoXuhuaHalfFirstJHitVO} from "./stock-ichigo-xuhua-half-first-j.mjs";
import {enterIchigoWanjieSecondJ,stepIchigoWanjieSecondJ,isIchigoWanjieSecondJ,readIchigoWanjieSecondJHitVO} from "./stock-ichigo-wanjie-second-j.mjs";
// Source-owned P1 form transfer. A P2 Arcade seat or TEAM receipt cannot create this fighter.
import {loadOriginalIchigoWanjieSecondJ,loadOriginalIchigoWanjieMotion,loadOriginalIchigoWanjieFirstJ,loadOriginalIchigoWanjieEncounter,isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieFirstJ,isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {loadOriginalStockIchigoBankaiTransform,isOriginalStockIchigoBankaiTransform} from "./original-stock-ichigo-bankai-transform.mjs";
import {isIchigoNeutralBankai,stepIchigoNeutralBankai,pollIchigoNeutralBankai} from "./stock-ichigo-neutral-bankai.mjs";
import {enterIchigoWanjieFirstJ,stepIchigoWanjieFirstJ,readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
import {makeLocalStockStep,neutralActor,createLocalStockActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition} from "./stock-walk.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {intersectStockBodies,resolveStockTransformedBankaiBodyPush} from "./stock-body-push.mjs";
import {XIANSHI_STAGE,resolveStagePosition} from "./xianshi-stage.mjs";
import {readIchigoProjectileTargetBody} from "./stock-ichigo-up-u.mjs";
const F=Object.freeze,owned=new WeakSet(),move=makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:[]}}),hits=new WeakSet();
export const isBankaiTrainingHit=h=>hits.has(h);
const bankai=F({id:"ichigo_wanjie",actor:1168,jFrame:145,hurt:826,loadCut:loadOriginalStockIchigoBankaiTransform,cut:isOriginalStockIchigoBankaiTransform,
 load:[loadOriginalIchigoWanjieMotion,loadOriginalIchigoWanjieFirstJ,loadOriginalIchigoWanjieEncounter],check:[isOriginalIchigoWanjieMotion,isOriginalIchigoWanjieFirstJ,isOriginalIchigoWanjieEncounter],
 action:isIchigoNeutralBankai,poll:pollIchigoNeutralBankai,step:stepIchigoNeutralBankai,first:enterIchigoWanjieFirstJ,stepJ:stepIchigoWanjieFirstJ,read:readIchigoWanjieFirstJHitVO});
const half=F({id:"ichigo_xuhua_half",actor:1855,jFrame:148,hurt:964,loadCut:loadOriginalStockIchigoHalfTransform,cut:isOriginalStockIchigoHalfTransform,
 load:[loadOriginalIchigoXuhuaHalfMotion,loadOriginalIchigoXuhuaHalfFirstJ,loadOriginalIchigoXuhuaHalfEncounter],check:[isOriginalIchigoXuhuaHalfMotion,isOriginalIchigoXuhuaHalfFirstJ,isOriginalIchigoXuhuaHalfEncounter],
 action:isIchigoDownTransform,poll:pollIchigoDownTransform,step:stepIchigoDownTransform,first:enterIchigoXuhuaHalfFirstJ,stepJ:stepIchigoXuhuaHalfFirstJ,read:readIchigoXuhuaHalfFirstJHitVO});
export const isBankaiPlayerPack=p=>owned.has(p)&&p.profile.cut(p.cut)&&p.profile.check.every((check,i)=>check([p.motion,p.j1,p.hurt][i]));
async function loadFormPlayer(profile,{signal}={}){
 const [motion,j1,hurt,j2]=await Promise.all([...profile.load.map(fn=>fn({signal})),profile===bankai?loadOriginalIchigoWanjieSecondJ({signal}):null]),cut=await profile.loadCut(motion,{signal});
 if(!motion||!j1||!hurt||!cut){for(const p of [cut,motion,j1,hurt,j2])p?.dispose();return null;}
 const p=F({profile,motion,j1,hurt,j2,cut,dispose(){if(owned.delete(p))for(const q of [cut,motion,j1,hurt,j2])q?.dispose();}});owned.add(p);return p;
}
export const loadBankaiPlayerPack=o=>loadFormPlayer(bankai,o),loadHalfPlayerPack=o=>loadFormPlayer(half,o);
export const taggedForm=(p,a)=>isBankaiPlayerPack(p)&&a?.slot==="p1"&&p.profile.action(a.bankai,p.cut);
const tagged=taggedForm;
export const bankaiFrozen=(p,a)=>tagged(p,a)&&a.bankai.casterOnly;
function sync(p,a,s){
 if(s.pose==="idle"){
  const init=createLocalStockActor(p.profile.id,a);
  return {...a,...init,bankai:s,actorSymbol:p.profile.actor,hp:a.hp,hpMax:a.hpMax,qi:a.qi,fzqi:a.fzqi,energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad,
   canBeHit:true,isAllowBeHit:true,attackEvent:null,vec2X:s.vec2X,vec2Y:0,renderX:a.renderX,renderY:a.renderY};
 }
 return {...a,bankai:s,actorSymbol:s.actor,active:"bankai-transform",pose:s.pose,x:s.x,y:s.y,vecX:0,vec2X:s.vec2X,actionState:50,actionLabel:s.outer===2?(p.profile===half?"万解S":"万解"):"开场",canBeHit:false,isAllowBeHit:false,frame:s.frame,cachedBodyFrame:null,attackEvent:s.events[0]?.type==="request"?(p.profile===half?1101:1001):null,actionGrants:null};
}
export function stepFrozenBankai(p,a,animation){return sync(p,a,p.profile.step(p.cut,a.bankai,{animation,worldRan:false}));}
const place=(r,a)=>r&&({x:a.x+(a.facing===1?r.x:-r.x-r.width),y:a.y+r.y,width:r.width,height:r.height});
function bankaiBody(p,a){if(a.cachedBodyFrame!==a.frame)return null;const r=a.active==="bankai-j2"?p.j2:a.active==="bankai-j"?p.j1:a.active==="bankai-hurt"?p.hurt:p.motion;return r.bodyArea(a.frame,a.x,a.y,a.facing);}
const props=(a,body,fighterId,actorSymbol)=>({...a,body,fighterId,actorSymbol,heavy:3,speedPlus:.5,isTouchSide:a.isTouchSide===true,isCross:a.isCross===true,destroyed:false});
function hit(a,b,vo,rect){
 const h=F({id:vo.id,kind:"hit",hitType:vo.hitType,hitVO:vo,attacker:a.slot,target:b.slot,sourceFrame:a.frame,rawDamage:vo.power,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-vo.power),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:vo.hitx*a.facing,y:0})});hits.add(h);return h;
}
function contact(p,a,b,c){
 if(!c.animation||!a.grounded||!b.grounded||a.inAir||b.inAir||!a.alive||!b.alive)return {p1:a,p2:b};
 const second=a.active==="bankai-j2",jab=second?readIchigoWanjieSecondJHitVO(p.j2,a.bankaiJ2):p.profile.read(p.j1,a.bankaiJ),marker=jab&&(second?p.j2:p.j1).attackArea(a.frame,a.x,a.y,a.facing),target=readIchigoProjectileTargetBody(b,{stableWall:true});
 const nMarker=b.active==="attack"&&[132,133].includes(b.frame)&&b.cachedBodyFrame===b.frame&&readStockFirstJFrame("naruto",b.frame)?.attack;
 const r1=(second||a.active==="bankai-j")&&a.cachedBodyFrame===a.frame&&(b.active==="move"||second&&b.active==="hurt")&&intersectStockBodies(marker,place(target,b));
 const r2=nMarker&&a.active==="move"&&a.canBeHit!==false&&(a.hitGap??0)===0&&intersectStockBodies(place(nMarker,b),bankaiBody(p,a));
 if(r1){const h=hit(a,b,jab,r1);return {p1:{...a,qi:Math.min(300,a.qi+.17*jab.power)},p2:{...applyLocalStockHurt(b,h),qi:Math.min(300,b.qi+.08*jab.power)},contacts:F([h]),freeze:3};}
 if(r2){const vo=readStockFirstJHitVO("naruto"),h=hit(b,a,vo,r2);return {p1:{...applyLocalStockHurt(a,h),active:"bankai-hurt",frame:p.profile.hurt,bankaiJ:null,qi:Math.min(300,a.qi+.08*vo.power)},p2:{...b,qi:Math.min(300,b.qi+.17*vo.power)},contacts:F([h]),freeze:3};}
 return {p1:a,p2:b};
}
function advancePlayer(p,a,b,input,c){
 const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),j=a.bankaiJ;
 if(a.active==="bankai-hurt"){const age=a.hurtAge+Number(c.animation),m=advanceStockWalkPosition({...a,...fixed});if(age>a.hurtHold)return neutralActor({...m,canBeHit:true},c.animation);
  const frame=p.profile.hurt+Math.min(age,7);return {...m,frame,hurtAge:age,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};}
 const j2=a.bankaiJ2??(j&&p.j2?enterIchigoWanjieSecondJ(p.j1,p.j2,j,input,{enabled:c.actionEnabled!==false,constrainedX:fixed.x}):null);
 if(j2&&isIchigoWanjieSecondJ(j2,p.j2)){
  const s=a.bankaiJ2?stepIchigoWanjieSecondJ(p.j2,j2,{animation:c.animation,constrainedX:fixed.x}):j2;
  return s.pose==="idle"?neutralActor({...a,...s,bankaiJ:null,bankaiJ2:null},c.animation):{...a,...s,active:"bankai-j2",bankaiJ:null,bankaiJ2:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:a.bankaiJ2?null:162};
 }
 const old=j??(a.active==="move"&&!a.move.jumpState&&c.actionEnabled!==false?p.profile.first(advanceStockWalkPosition({...a,...fixed}),input,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk"}):null);
 if(!old)return move(a,b,input,c);
 const s=p.profile.stepJ(old,{animation:c.animation,constrainedX:j?fixed.x:old.x});
 return s.pose==="idle"?neutralActor({...a,...s,bankaiJ:null},c.animation):{...a,...s,active:"bankai-j",bankaiJ:s,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame,attackEvent:!j?p.profile.jFrame:null};
}
export function wrapBankaiPlayerWorld(world,p,prior,{allowEntry=true}={}){
 if(!isBankaiPlayerPack(p)||prior.mode!==40||prior.stage!==XIANSHI_STAGE)return world;
 return {...world,pauseWorld:world.pauseWorld||bankaiFrozen(p,prior.p1),
  stepActor(a,b,input,c){
   if(a.slot!=="p1")return world.stepActor(a,b,input,c);
   if(tagged(p,a))return a.bankai.pose==="idle"?advancePlayer(p,a,b,input,c):sync(p,a,p.profile.step(p.cut,a.bankai,{animation:c.animation,constrainedX:a.x}));
   if(allowEntry){const q=p.profile.poll(p.cut,a,input,{enabled:c.actionEnabled!==false,animation:c.animation});if(q)return q.state?{...sync(p,a,q.state),qi:0}:world.stepActor(a,b,{},c);}
   return world.stepActor(a,b,input,c);
  },
  pushBodies(a,b,c){
   if(!tagged(p,a))return world.pushBodies(a,b,c);if(a.bankai.pose!=="idle")return {p1:a,p2:b};
   const A=props(a,bankaiBody(p,a),p.profile.id,p.profile.actor),B=props(b,place(readIchigoProjectileTargetBody(b,{stableWall:true}),b),"naruto",737);
   const r=resolveStockTransformedBankaiBodyPush(A,B,{renderHit:true,gameSpeedPlus:.5},p.cut,a.bankai);return r?{p1:{...a,x:r.xA},p2:{...b,x:r.xB}}:{p1:a,p2:b};
  },resolveContacts(a,b,c){return tagged(p,a)?a.bankai.pose==="idle"?contact(p,a,b,c):{p1:a,p2:b}:world.resolveContacts(a,b,c);}
 };
}
