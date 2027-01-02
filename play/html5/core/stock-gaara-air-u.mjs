// Original ordinary #500 F96–113 "跳招"; direct or one F87 J chain.
import {isOriginalGaaraAir} from "./original-stock-gaara.mjs";
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {hasGaaraAirUSkillGrant,consumeGaaraAirUSkillGrant,sampleGaaraAirOrdinaryTarget,isGaaraAirJComboVictim} from "./stock-gaara-air-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
const states=new WeakMap(),F=Object.freeze,hit=F({id:"tz",power:100,hitType:5,hitx:2,hity:6,hurtTime:0,hurtType:1,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isGaaraAirU=(p,s)=>isOriginalGaaraAir(p)&&states.get(s)===p;
export function retireGaaraAirU(p,s){return isGaaraAirU(p,s)&&states.delete(s);}
export const readGaaraAirUHitVO=(p,s)=>isGaaraAirU(p,s)&&p.attackId(s.frame)==="tz"?hit:null;
const valid=(a,c)=>c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="gaara"&&a.actorSymbol===500;
function physics(s,a,c){
 return stepStockJumpPhysics({...s,x:a.x,y:a.y},{stage:c.stage,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});
}
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null,qiDelta:0};
 if(c.animation){
  if(frame===97)n.qiDelta=5;
  if(frame===98||frame===99)n.soundFrame=frame;
  if(frame===105)n.actionState=40; // endAct clears action grants, not gravity.
 }
 if(frame===113)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:113,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function enterGaaraAirU(p,a,input,c){
 if(!isOriginalGaaraAir(p)||!valid(a,c)||c.worldRan===false||c.actionEnabled===false||!input.skill)return null;
 const link=a.active==="gaara-air-j"&&a.frame===a.gaaraAirJ?.frame&&hasGaaraAirUSkillGrant(p,a.gaaraAirJ);
 const free=a.active==="move"&&!input.attack&&a.inAir&&!a.grounded&&hasStockAirStrikeGrant(a.move,"gaara")&&a.frame===a.move.jumpState.frame;
 if(!link&&!free)return null;
 const previous=link?a.gaaraAirJ:a.move.jumpState,k=physics(previous,a,c);
 if(!link&&!k.inAir)return null;
 if(link&&!consumeGaaraAirUSkillGrant(p,previous))return null;
 // doAction clears velocity and air actions; authored F96 adds vertical -2
 // and positive .05 damping, no moving horizontally.
 const s={...k,baseMove:link?previous.baseMove:a.move,phase:"air-u",frame:96,from:link?"跳砍":"jump",actionLabel:"跳招",pose:"attack",actionState:11,
  jumpTimes:0,airHitTimes:0,jumpGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:-2,dampingX:0,dampingY:.05,skillGrant:false,soundFrame:null,qiDelta:0};
 return c.animation?advance(p,s,c):own(p,s);
}
export function stepGaaraAirU(p,a,c){
 const s=a.gaaraAirU;if(!isGaaraAirU(p,s)||!valid(a,c)||a.active!=="gaara-air-u"||a.frame!==s.frame)return null;
 if(c.worldRan===false)return s;
 states.delete(s);return advance(p,physics(s,a,c),c);
}
export function sampleGaaraAirU(p,a,b,c){
 if(a.active!=="gaara-air-u"||a.frame!==a.gaaraAirU?.frame)return null;
 const s=a.gaaraAirU,combo=s.from==="跳砍"&&isGaaraAirJComboVictim(p,s.baseMove,b);
 const h=sampleGaaraAirOrdinaryTarget(p,a,b,c,readGaaraAirUHitVO(p,s),combo);return h?{...h,gaaraAirU:true}:null;
}
