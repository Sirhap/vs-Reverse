// Ordinary F2/#640 air I only. The signed source clock is separate from
// world pause/slowdown, damage application and the presentation consumer.
import {isOriginalByakuyaAirBisha} from "./original-stock-byakuya.mjs";
import {hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,actors=new WeakMap(),children=new WeakMap(),issued=new WeakSet();
const own=(map,p,s)=>(map.set(s,p),F(s)),is=(map,p,s)=>isOriginalByakuyaAirBisha(p)&&map.get(s)===p;
const event=(type,frame,fields={})=>F({type,frame,...fields}),empty=F([]);
const hits=F({bsatm:F({id:"bs",power:30,hitType:1,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false,isBisha:true}),
 bs1atm:F({id:"bs1",power:80,hitType:6,hitx:10,hity:0,hurtTime:0,hurtType:1,isBreakDef:false,isBisha:true})});
export const STOCK_BYAKUYA_AIR_BISHA=F({actor:640,first:479,last:563,end:564,cost:100,detachedSymbol:416});
export const isByakuyaAirBisha=(p,s)=>is(actors,p,s);
export const isByakuyaAirBishaChild=(p,q)=>is(children,p,q);
const validTarget=b=>b?.slot==="p1"&&b.alive&&[b.x,b.y].every(Number.isFinite);
function physics(s,a,c){return stepStockJumpPhysics({...s,x:a.x,y:a.y,facing:a.facing},{stage:c.stage,speedPlus:c.speedPlus??.5,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});}
function advance(p,s,c,events=[]){
 const f=s.frame+Number(c.animation===true),n={...s,frame:f,fireFrame:null};
 if(c.animation){
  if(f===480){n.casterOnly=true;events.push(event("sound",f),event("bisha-start",f,{face:"bisha",super:false}));}
  if(f===510)events.push(event("sound",f));
  if(f===520){n.casterOnly=false;n.isApplyG=false;events.push(event("bisha-end",f),event("slow",f,{factor:1.5,durationMs:500,frames:30}));}
  if(f===521){n.fireFrame=f;events.push(event("sound",f),event("fire",f,{symbol:416}));}
  if(f===522)events.push(event("shine",f,{color:15174887,alpha:.2}));
  if(f===561){n.actionState=40;events.push(event("end-act",f));}
  if(f===564){
   const {baseMove,...k}=n;
   return F({phase:"return",fromFrame:f,qi:s.qi,move:resumeJumpFromAction(baseMove,k,c.tick,
    {fromFrame:f,jumpTimes:s.jumpTimes,deferLanding:true,event:"byakuya-air-bisha-end"}),events:F([...events,event("return",f)])});
  }
 }
 n.bodyWarm=!!p.bodyArea(f,n.x,n.y,n.facing);
 return own(actors,p,{...n,events:F(events)});
}
export function enterByakuyaAirBisha(p,a,input,c){
 // renderAirAction polls AIR J/U before I; doAirBisha requires the air
 // strike budget and 100 Qi. Unlike air J/U it does NOT consume jumpTimes.
 if(!isOriginalByakuyaAirBisha(p)||c?.mode!==40||c.worldRan===false||c.paused||c.actionEnabled===false||
  a?.id!=="byakuya"||a.actorSymbol!==640||a.slot!=="p2"||!a.alive||!a.inAir||a.grounded||
  a.active!=="move"||!hasStockAirStrikeGrant(a.move,"byakuya")||a.move.jumpState.frame!==a.frame||
  input?.super!==true||input.attack||input.skill||!Number.isFinite(a.qi)||a.qi<100||a.qi>300)return null;
 const k=physics(a.move.jumpState,a,c);if(!k.inAir)return null;
 const qi=a.qi-100;
 return advance(p,{...k,baseMove:a.move,phase:"air-bisha",frame:479,actionLabel:"空中必杀",pose:"attack",actionState:12,
  qi,controllerOnFloor:false,falling:false,jumping:false,horizontalAirGrant:false,landingGrant:false,
  vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:true,airHitTimes:0,casterOnly:false},c,
  [event("request",479,{grantFrame:a.frame,qiBefore:a.qi,qiAfter:qi})]);
}
export function stepByakuyaAirBisha(p,s,c){
 if(!is(actors,p,s))return null;
 if(c.paused||c.worldRan===false&&!s.casterOnly||s.casterOnly&&!c.animation)return s;
 // EffectCtrl.justRenderAnimate progresses only the caster between F480
 // and F520. No actor/child world movement occurs during that cinematic.
 const k=s.casterOnly?s:physics(s,{x:c.x??s.x,y:c.y??s.y,facing:s.facing},c);
 return advance(p,k,c);
}
export function fireByakuyaAirBisha(p,s,a,b){
 if(!is(actors,p,s)||s.fireFrame!==521||s.frame!==521||issued.has(s)||!validTarget(b)||
  a?.id!=="byakuya"||a.actorSymbol!==640||a.slot!=="p2"||!a.alive||a.frame!==s.frame||a.facing!==s.facing||
  ![a.x,a.y].every(Number.isFinite))return null;
 const m=p.mount(521);if(m?.symbol!==416)return null;
 // FighterAttacker.init existing mount y plus FighterMC outer position;
 // followTarget offsets are both zero, so the first render follows the
 // actual current opponent and retains the owner's facing at birth.
 issued.add(s);return own(children,p,{owner:"p2",symbol:416,sourceFrame:521,frame:1,
  x:a.x-1.5,y:a.y-27.4,facing:a.facing,scaleY:m.matrix[3]/65536});
}
export function stepByakuyaAirBishaChild(p,q,b,c){
 if(!is(children,p,q))return null;
 if(c.worldRan===false||c.paused)return q;
 const f=q.frame+Number(c.animation===true);
 if(f===39)return null; // FighterAttacker removes at totalFrames - 1.
 // renderFollowTarget runs every world callback, even without animation.
 return own(children,p,{...q,frame:f,...(validTarget(b)?{x:b.x,y:b.y}:{})});
}
export function sampleByakuyaAirBishaChild(p,q,b,body,c){
 if(!is(children,p,q)||c.worldRan===false||!c.animation||c.paused||!validTarget(b)||b.canBeHit===false||
  b.isAllowBeHit===false||b.hitGap||b.cachedBodyFrame!==b.frame||!body)return null;
 const hitVO=hits[p.childLabel(416,q.frame)],r=hitVO&&p.childArea(416,q.frame,q.x,q.y,q.facing),rect=r&&intersectStockBodies(r,body);
 return rect?F({hitVO,rect,sourceFrame:521,childFrame:q.frame,detachedSymbol:416,ownerQiGain:hitVO.power*.13}):null;
}
