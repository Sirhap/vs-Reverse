// #561 aerial I: F750/752 cut-in, F770 direct goto F888. The shared
// F888–914 tail stops its root at F895 until an actual floor callback.
import {isOriginalKonanAirBisha} from "./original-stock-konan.mjs";
import {hasKonanAirUSkillGrant,retireKonanAirJ} from "./stock-konan-air-j.mjs";
import {hasStockAirStrikeGrant,consumeKonanAirStrikeGrant} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-contact-geometry.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,owners=new WeakMap(),own=(p,s)=>(owners.set(s,p),F(s));
const HIT=F({id:"cbs",power:250,hitType:5,hitx:10,hity:10,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true});
const pack=e=>isOriginalKonanAirBisha(e?.konanAirBisha)?e.konanAirBisha:null;
export const ownsKonanDiveBisha=(e,a)=>a?.id==="konan"&&a.slot==="p2"&&a.actorSymbol===561&&a.active==="konan-bisha"&&a.konanBisha?.kind==="air"&&a.frame===a.konanBisha.frame&&owners.get(a.konanBisha)===pack(e)&&!!pack(e);
export const retireKonanDiveBisha=(e,a)=>ownsKonanDiveBisha(e,a)&&owners.delete(a.konanBisha);
const source=(e,a,c)=>pack(e)&&c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="konan"&&(a.actorSymbol??561)===561;
function physics(s,a,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x:a.x,y:a.y}, {stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}
function startTail(s){return {...s,frame:888,phase:"dive",actionLabel:"超必杀2",vecX:15*s.facing,vecY:25,dampingX:0,dampingY:0,floorGrant:true,childTick:0,tailEvent:"dive"};}
function land(s){return {...s,frame:897,phase:"floor",actionLabel:"超必杀3",isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,jumpTimes:2,airHitTimes:1,controllerOnFloor:true,floorGrant:false,tailEvent:"floor"};}
function advanceTail(s,c){
 // FighterMcCtrler.stop() stops root animation, NOT the authored velocity.
 // The nested #469 clip advances independently while the root is stopped.
 if(s.floorGrant&&!s.inAir)return land(s);
 if(!c.animation)return s;
 if(s.phase==="dive")return {...s,frame:Math.min(895,s.frame+1),childTick:s.childTick+1,tailEvent:s.frame===894?"stop":null};
 const frame=s.frame+1;
 return {...s,frame,actionState:frame>=904?40:12,tailEvent:null};
}
function advance(p,s,c){
 let n={...s,tailEvent:null};
 if(n.phase==="dive"||n.phase==="floor")return own(p,advanceTail(n,c));
 if(!c.animation)return own(p,n);
 n.frame++;
 if(n.frame===752)n.casterOnly=true;
 if(n.frame===767)n.casterOnly=false;
 if(n.frame===770)n=startTail(n);
 return own(p,n);
}
function actor(a,s,qi=a.qi){
 const {x,y,vecX,vecY,dampingX,dampingY,vec2X,vec2Y,damping2X,damping2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact,isApplyG,jumpTimes,airHitTimes}=s;
 return {...a,x,y,vecX,vecY,dampingX,dampingY,vec2X,vec2Y,damping2X,damping2Y,gravity,inAir,isTouchBottom,isTouchSide,platformContact,isApplyG,gravityEnabled:isApplyG,jumpTimes,airHitTimes,
  active:"konan-bisha",actorSymbol:561,actionState:s.actionState,actionLabel:s.actionLabel,pose:"bisha",frame:s.frame,konanBisha:s,qi,grounded:!inAir,
  cachedBodyFrame:s.frame>=888&&s.frame<914?s.frame:null,konanAirJ:null,konanAirU:null,konanDash:null,candidateJ:null,isDashing:false,isCross:false,canBeHit:true,isAllowBeHit:true};
}
export function enterKonanAirBisha(e,a,input,c){
 if(!source(e,a,c)||!input.super||input.skill||c.worldRan===false||c.actionEnabled===false||a.hitGap||!Number.isFinite(a.qi)||a.qi<100)return null;
 const link=a.active==="konan-air-j"&&a.frame===a.konanAirJ?.frame&&a.facing===a.konanAirJ.facing&&hasKonanAirUSkillGrant(e.konanAirJ,a.konanAirJ);
 const free=a.active==="move"&&!input.attack&&a.inAir&&!a.grounded&&hasStockAirStrikeGrant(a.move,"konan")&&a.frame===a.move.jumpState.frame&&a.facing===a.move.actor.facing;
 if(!link&&!free)return null;
 const prior=link?a.konanAirJ:a.move.jumpState,k=physics(prior,a,c);
 if(!link&&!k.inAir||!(link?retireKonanAirJ(e.konanAirJ,prior):consumeKonanAirStrikeGrant(a.move)))return null;
 const s={...k,kind:"air",frame:750,phase:"air-bisha",from:link?"跳砍":"jump",actionLabel:"空中必杀",actionState:12,casterOnly:false,birthTick:c.tick,
  airHitTimes:0,vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,controllerOnFloor:false,jumping:false,falling:false,jumpGranted:false,quickJumpGranted:false,
  horizontalAirGrant:false,landingGrant:false,dropGranted:false,floorGrant:false,childTick:0};
 return actor(a,advance(pack(e),s,c),a.qi-100);
}
export function stepKonanDiveBisha(e,a,c){
 if(!ownsKonanDiveBisha(e,a))return null;
 const p=pack(e),s=a.konanBisha;
 if(c.paused||!s.casterOnly&&c.worldRan===false)return a;
 if(!s.casterOnly&&!source(e,a,c))return null;
 const n=s.casterOnly?s:physics(s,a,c);owners.delete(s);
 return actor(a,advance(p,n,c));
}
const edges=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
export function sampleKonanDiveBisha(e,a,b,body,c){
 if(!ownsKonanDiveBisha(e,a)||!c.animation||!a.alive||a.konanBisha.casterOnly||a.cachedBodyFrame!==a.frame||!body||
  b?.id!=="ichigo"||b.slot!=="p1"||!b.alive||b.hp<=HIT.power||b.hitGap||b.canBeHit===false||b.isAllowBeHit===false||b.cachedBodyFrame!==b.frame)return null;
 const m=pack(e).attackArea(a.frame,a.x,a.y,a.facing),rect=m&&stockSecondJIntersection(edges(m),edges(body));
 return rect?{hitVO:HIT,rect,konanDiveBisha:true}:null;
}
