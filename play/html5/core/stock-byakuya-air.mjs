// Ordinary outer F2/#640 only. Separate authored air roots, and the two
// FighterAttackers which stay in the world after their actor has moved on.
import {isOriginalByakuyaAir} from "./original-stock-byakuya.mjs";
import {hasByakuyaGroundUGrant} from "./stock-byakuya-ground-u.mjs";
import {hasStockAirStrikeGrant,createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const F=Object.freeze,casts=new WeakMap(),children=new WeakMap(),issued=new WeakSet();
const owned=(map,p,s)=>(map.set(s,p),F(s)),is=(map,p,s)=>isOriginalByakuyaAir(p)&&map.get(s)===p;
export const isByakuyaAir=(p,s)=>is(casts,p,s);
const attacks=F({tkatm:F({id:"tk",power:30,hitType:1,hitx:0,hity:0,hurtTime:700,hurtType:0,isBreakDef:false}),
 tzatm:F({id:"tz",power:70,hitType:6,hitx:5,hity:5,hurtTime:0,hurtType:1,isBreakDef:false})});
function physics(s,a,c){return stepStockJumpPhysics({...s,x:a.x,y:a.y,facing:a.facing},{stage:c.stage,speedPlus:c.speedPlus??.5,
 camera:c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera});}
function start(s,skill,baseMove){return {...s,baseMove,phase:skill?"air-u":"air-j",frame:skill?101:85,actionLabel:skill?"跳招":"跳砍",pose:"attack",
 actionState:skill?11:10,controllerOnFloor:false,falling:false,jumping:false,horizontalAirGrant:false,landingGrant:false,
 vecX:0,vecY:0,dampingX:0,dampingY:0,isApplyG:!skill,jumpTimes:0,airHitTimes:skill?0:s.airHitTimes-1,skillGrant:false};}
function advance(p,s,c){
 const frame=s.frame+Number(c.animation===true),n={...s,frame,fireFrame:null,soundFrame:null};
 if(c.animation){
  if(frame===90)Object.assign(n,{vecX:-4*n.facing,vecY:-4,dampingX:.2,dampingY:.2});
  if(frame===90||frame===110)n.fireFrame=frame;
  if(frame===88||frame===110)n.soundFrame=frame;
  if(frame===96)n.skillGrant=true;
  if(frame===100||frame===130){const {baseMove,...k}=n;return F({phase:"return",fromFrame:frame,
   move:resumeJumpFromAction(baseMove,k,c.tick,{fromFrame:frame,jumpTimes:0,deferLanding:true})});}
 }
 return owned(casts,p,n);
}
export function enterByakuyaAir(p,a,input,c){
 if(!isOriginalByakuyaAir(p)||!a?.alive||a.slot!=="p2"||a.id!=="byakuya"||a.actorSymbol!==640||c?.worldRan===false||c?.actionEnabled===false||
    (!input?.attack&&!input?.skill))return null;
 const skill=!input.attack,source=a.byakuyaGroundU;
 let k,baseMove;
 if(a.active==="move"&&hasStockAirStrikeGrant(a.move,"byakuya")&&a.move.jumpState.frame===a.frame){k=a.move.jumpState;baseMove=a.move;}
 else if(a.active==="byakuya-ground-u"&&source?.frame===a.frame&&hasByakuyaGroundUGrant(c.groundUPack,source,skill?"air-u":"air-j")){
  k=source;baseMove=a.move??createJumpPreviewState(createStockWalk("byakuya",k));
 }else return null;
 const next=physics(k,a,c);if(!next.inAir)return null;
 return advance(p,start(next,skill,baseMove),c);
}
export function stepByakuyaAir(p,s,input,c){
 if(!is(casts,p,s))return null;if(c.worldRan===false)return s;
 let n=physics(s,{x:c.x??s.x,y:c.y??s.y,facing:s.facing},c);
 // setSkillAIR at F96 is a grant of the active J; doAirSkill may use it
 // even though the ordinary jump's one air-hit token was already spent.
 if(c.actionEnabled!==false&&s.skillGrant&&input?.skill)n=start(n,true,s.baseMove);
 return advance(p,n,c);
}
export function fireByakuyaAirAttacker(p,s,a,target){
 if(!is(casts,p,s)||s.fireFrame!==s.frame||![90,110].includes(s.frame)||issued.has(s)||a?.id!=="byakuya"||a.actorSymbol!==640||
    a.slot!=="p2"||!a.alive||a.frame!==s.frame||a.facing!==s.facing||target?.slot!=="p1"||!target.alive||
    ![a.x,a.y,target.x,target.y].every(Number.isFinite))return null;
 const m=p.mount(s.frame);if(!m)return null;
 const j=m.symbol===63,dy=target.y-30-a.y,lo=j?-30:0,hi=j?200:250;
 issued.add(s);return owned(children,p,{owner:"p2",symbol:m.symbol,sourceFrame:s.frame,frame:1,x:a.x+a.facing*Math.max(0,Math.min(j?100:150,(target.x-a.x)*a.facing)),
  y:target.y+(dy<lo?lo:dy>hi?hi:-30),facing:a.facing,scaleY:m.matrix[3]/65536});
}
export function stepByakuyaAirAttacker(p,q,c){
 if(!is(children,p,q))return null;if(c.worldRan===false||c.paused||!c.animation)return q;
 const frame=q.frame+1;return frame===(q.symbol===63?11:14)?null:owned(children,p,{...q,frame});
}
export function sampleByakuyaAirAttacker(p,q,a,body,c){
 if(!is(children,p,q)||c.worldRan===false||!c.animation||!a?.alive||a.slot!=="p1"||a.canBeHit===false||a.isAllowBeHit===false||a.hitGap||a.cachedBodyFrame!==a.frame||!body)return null;
 const hitVO=attacks[p.childLabel(q.symbol,q.frame)],r=hitVO&&p.childArea(q.symbol,q.frame,q.x,q.y,q.facing),rect=r&&intersectStockBodies(r,body);
 return rect?F({hitVO,rect,sourceFrame:q.sourceFrame,childFrame:q.frame,detachedSymbol:q.symbol,ownerQiGain:hitVO.power*.13}):null;
}
