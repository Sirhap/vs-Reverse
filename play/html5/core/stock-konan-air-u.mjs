// Original #561 F122–150. Four authored paper-strike markers, ordered by root depth.
import {isOriginalKonanAirU} from "./original-stock-konan.mjs";
import {hasKonanAirUSkillGrant,retireKonanAirJ} from "./stock-konan-air-j.mjs";
import {hasStockAirStrikeGrant,consumeKonanAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const F=Object.freeze,states=new WeakMap(),own=(p,s)=>(states.set(s,p),F(s));
const hits=F(Object.fromEntries([["tz",-10,-5],["tz2",10,-5],["tz3",-10,5],["tz4",10,5]].map(([id,hitx,hity])=>[id,F({id,hitx,hity,power:80,hitType:6,hurtTime:0,hurtType:1,isBreakDef:false})])));
export const isKonanAirU=(p,s)=>isOriginalKonanAirU(p)&&states.get(s)===p;
export const retireKonanAirU=(p,s)=>isKonanAirU(p,s)&&states.delete(s);
const source=(a,c)=>c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="konan"&&a.actorSymbol===561;
function physics(s,a,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x:a.x,y:a.y},{stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}
function advance(p,s,c){
 const n={...s,frame:s.frame+Number(c.animation===true),soundFrame:null};
 if(c.animation&&(n.frame===124||n.frame===127))n.soundFrame=n.frame;
 if(c.animation&&n.frame===126){n.vecX=-n.facing;n.vecY=-2;n.dampingX=.05;n.dampingY=.05;}
 if(n.frame===151)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:151,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function enterKonanAirU(p,j,a,input,c){
 if(!isOriginalKonanAirU(p)||!source(a,c)||c.worldRan===false||c.actionEnabled===false||!input.skill)return null;
 const link=a.active==="konan-air-j"&&a.frame===a.konanAirJ?.frame&&a.facing===a.konanAirJ.facing&&hasKonanAirUSkillGrant(j,a.konanAirJ);
 const free=a.active==="move"&&!input.attack&&a.inAir&&!a.grounded&&hasStockAirStrikeGrant(a.move,"konan")&&a.frame===a.move.jumpState.frame&&a.facing===a.move.actor.facing;
 if(!link&&!free)return null;
 const prior=link?a.konanAirJ:a.move.jumpState,k=physics(prior,a,c);
 if(!link&&!k.inAir)return null;
 if(!(link?retireKonanAirJ(j,prior):consumeKonanAirStrikeGrant(a.move)))return null;
 const s={...k,baseMove:link?prior.baseMove:a.move,phase:"air-u",frame:122,from:link?"跳砍":"jump",actionLabel:"跳招",pose:"attack",actionState:11,
  jumpTimes:0,airHitTimes:0,jumpGranted:false,quickJumpGranted:false,dropGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false,soundFrame:null};
 return advance(p,s,c);
}
export function stepKonanAirU(p,a,c){
 const s=a.konanAirU;if(!isKonanAirU(p,s)||!source(a,c)||a.active!=="konan-air-u"||a.frame!==s.frame||a.facing!==s.facing)return null;
 if(c.worldRan===false)return s;
 retireKonanAirU(p,s);return advance(p,physics(s,a,c),c);
}
export function sampleKonanAirU(p,a,b,body,c){
 if(!source(a,c)||!c.animation||a.active!=="konan-air-u"||!isKonanAirU(p,a.konanAirU)||a.frame!==a.konanAirU.frame||a.cachedBodyFrame!==a.frame||!body||
  b?.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!=null&&b.actorSymbol!==642||!b.alive||b.cachedBodyFrame!==b.frame||b.canBeHit===false||b.isAllowBeHit===false||b.hitGap||b.hp<=80)return null;
 const box=q=>({left:q.x,top:q.y,right:q.x+q.width,bottom:q.y+q.height});
 // FighterMC scans display children; GameMainLogicCtrler takes first overlapping hit, not a union or four simultaneous hits.
 for(const {id,area} of p.attackAreas(a.frame,a.x,a.y,a.facing)){
  const rect=stockSecondJIntersection(box(area),box(body));if(rect)return {hitVO:hits[id],rect,konanAirU:true};
 }
 return null;
}
