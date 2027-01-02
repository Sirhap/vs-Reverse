// #539 original F94–105, either one direct air action or F85 J SkillAIR.
import {isOriginalNejiAir} from "./original-stock-neji.mjs";
import {hasStockAirStrikeGrant,consumeNejiAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {hasNejiAirUSkillGrant,consumeNejiAirUSkillGrant,sampleNejiAirTarget,isNejiAirJComboVictim,nejiAirActionPhysics,isNejiAirActor} from "./stock-neji-air-j.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
const states=new WeakMap(),F=Object.freeze,hit=F({id:"tz",power:110,hitType:3,hitx:3,hity:12,hurtTime:0,hurtType:1,isBreakDef:false});
const own=(p,s)=>(states.set(s,p),F(s));
export const isNejiAirU=(p,s)=>isOriginalNejiAir(p)&&states.get(s)===p;
export const retireNejiAirU=(p,s)=>isNejiAirU(p,s)&&states.delete(s);
export const readNejiAirUHitVO=(p,s)=>isNejiAirU(p,s)&&p.attackId(s.frame)==="tz"?hit:null;
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,soundFrame:null,qiDelta:0};
 if(c.animation){
  if(frame===95)n.qiDelta=5;
  if(frame===98){const speed=STOCK_JUMP_PROFILES.neji.speed;n.vecX=.5*speed*s.facing;n.vecY=-speed;n.dampingX=.05*speed;n.dampingY=.1*speed;}
  if(frame===99||frame===100)n.soundFrame=frame;
 }
 if(frame===106)return F({phase:"return",move:resumeJumpFromAction(s.baseMove,n,c.tick,{fromFrame:106,jumpTimes:0,deferLanding:true})});
 return own(p,n);
}
export function enterNejiAirU(p,a,input,c){
 if(!isOriginalNejiAir(p)||!isNejiAirActor(a,c)||c.worldRan===false||c.actionEnabled===false||!input.skill)return null;
 const link=a.active==="neji-air-j"&&a.frame===a.nejiAirJ?.frame&&hasNejiAirUSkillGrant(p,a.nejiAirJ);
 const free=a.active==="move"&&!input.attack&&a.inAir&&!a.grounded&&hasStockAirStrikeGrant(a.move,"neji")&&a.frame===a.move.jumpState.frame&&a.facing===a.move.actor.facing;
 if(!link&&!free)return null;
 const previous=link?a.nejiAirJ:a.move.jumpState,k=nejiAirActionPhysics(previous,a.x,a.y,c);
 if(link?!consumeNejiAirUSkillGrant(p,previous):!k.inAir||!consumeNejiAirStrikeGrant(a.move))return null;
 const s={...k,baseMove:link?previous.baseMove:a.move,phase:"air-u",frame:94,from:link?"跳砍":"jump",actionLabel:"跳招",pose:"attack",actionState:11,
  jumpTimes:0,airHitTimes:0,jumpGranted:false,horizontalAirGrant:false,landingGrant:false,controllerOnFloor:false,
  falling:false,jumping:false,isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0,skillGrant:false,soundFrame:null,qiDelta:0};
 return c.animation?advance(p,s,c):own(p,s);
}
export function stepNejiAirU(p,a,c){
 const s=a.nejiAirU;if(!isNejiAirU(p,s)||!isNejiAirActor(a,c)||a.active!=="neji-air-u"||a.frame!==s.frame)return null;
 if(c.worldRan===false)return s;
 states.delete(s);return advance(p,nejiAirActionPhysics(s,a.x,a.y,c),c);
}
export function sampleNejiAirU(p,a,b,c){
 if(a.active!=="neji-air-u"||a.frame!==a.nejiAirU?.frame)return null;
 const s=a.nejiAirU,combo=s?.from==="跳砍"&&isNejiAirJComboVictim(p,s.baseMove,b);
 const h=sampleNejiAirTarget(p,a,b,c,readNejiAirUHitVO(p,s),combo);return h?{...h,nejiAirU:true}:null;
}
