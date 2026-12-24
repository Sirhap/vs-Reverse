// Original root movie: the invisible shadow scanner branches to the 'hit'
// label at F80. Its actual damage belongs only to the separate #43 child.
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {NARUTO_STOPPED_HURT_BODY,readNarutoSecondJTargetBody} from "./stock-second-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze;
export const SHIKAMARU_HIT=F({id:"atm1",power:10,hitType:11,hitx:0,hity:0,hurtTime:2000,hurtType:0,isBreakDef:true});
export const newShikamaru=()=>F({actor:null,child:null,effects:F([])});
function body(a){
  if(!a?.alive||a.cachedBodyFrame!==a.frame)return null;
  if(a.active==="guard")return readStockGuardBody(a.frame,a.guardProfile);
  if(a.active==="shikamaru-bind"&&a.id==="naruto"&&a.frame===1033)return NARUTO_STOPPED_HURT_BODY;
  // Original #642 SWF (8c5f...dcb2), F777 & F778 bdmn sprite16 both MATRIX(23976,0,0,67456,-166,-385).
  if(a.active==="shikamaru-bind"&&a.id==="ichigo"&&a.frame===777)return readIchigoNarutoJ1TargetBody(778);
  if(a.active==="hurt"||a.active==="shikamaru-bind")
    return a.id==="naruto"?readNarutoSecondJTargetBody(a.frame):a.id==="ichigo"?readIchigoNarutoJ1TargetBody(a.frame):null;
  if(a.active==="move"&&["idle","walk"].includes(a.pose))return readStockFirstJFrame(a.id,1)?.body??null;
  return null;
}
function intersection(mark,s,target){
  const b=body(target);
  return mark&&b?stockSecondJIntersection(stockSecondJWorldRect(mark,{x:s.x,y:s.y,facing:s.direct}),stockSecondJWorldRect(b,target)):null;
}
export function stepShikamaruVictim(a,{animation}){
  if(!animation)return a;
  const remaining=a.bindHold-1,hitGap=Math.max(0,a.hitGap-1);
  if(remaining>=0)return {...a,bindHold:remaining,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,cachedBodyFrame:a.frame};
  const idle=createStockWalk(a.id,{x:a.x,y:a.y,facing:a.facing});
  return {...a,...idle,move:createJumpPreviewState(idle),active:"move",pose:"idle",actionState:0,actionLabel:"站立",
    bindHold:null,child:3,canBeHit:true,isAllowBeHit:true,hitGap:0,cachedBodyFrame:1,idleFrame:3,justDefenseFrames:6,attackEvent:null};
}
function bindVictim(a,hit){
  const frame=a.id==="naruto"?1033:777;
  return {...a,hp:hit.hpAfter,active:"shikamaru-bind",actionState:21,actionLabel:"被打",pose:"hurt",frame,cachedBodyFrame:null,
    bindHold:63,hitGap:4,hurt:null,strike:null,canBeHit:false,isAllowBeHit:false,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,justDefenseFrames:0,
    vecX:0,vecY:0,dampingX:.1,dampingY:.5,qi:Math.min(300,(a.qi??0)+.8)};
}
/** One authenticated owner's world/effect transaction; target choice is the
 * actual opposing fighter, not an injected shadow-hit result. */
export function beginShikamaruWall(old,{input={},paused=false,effectAnimation=false,media,stage,seat=1}){
  let actor=old.actor?{...old.actor}:null,child=old.child?{...old.child}:null,effects=[...old.effects];
  const events=[],contacts=[];
  const emit=(type,s,extra={})=>{const e=F({type,x:s.x,y:s.y,direct:s.direct,...extra});events.push(e);return e;};
  const fx=(type,s,extra)=>effects.push(F({...emit(type,s,extra),age:0}));
  function retire(frame){fx("portal",actor,{symbol:776,sound:10});emit("retire",actor,{frame,parked:1});actor=null;}
  function animateRoot(target){
    actor.frame++;
    const f=actor.frame;
    if(media.sound(f))emit("sound",actor,{frame:f});
    if(f===16){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
    if(f===38){actor.cinematic=false;emit("restore",actor,{frame:f});}
    if(f===44)fx("shine",actor,{frame:f,color:9461816});
    if(f===58){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
    if(f===75){retire(f);return;}
    if(f===81){
      child={x:target.x,y:actor.y-1,direct:actor.direct,frame:1,contactEligible:true};
      emit("detach",child,{frame:f,symbol:43,targetX:target.x,ownerSeat:seat});
    }
    if(f===149)retire(f);
  }
  if(!paused)effects=effects.map(e=>F({...e,age:e.age+(e.type==="shine"||effectAnimation?1:0)})).filter(e=>e.age<(e.type==="portal"?11:e.type==="shine"?12:e.type==="hit"?10:16));
  if(!paused&&effectAnimation){
    if(actor?.cinematic)animateRoot(null); // F16..38 do not place a child
  }
  const supported=a=>{
    if(a.y===stage.playerBottom)return true;
    const f=a.platformContact,x=a.x-30*a.facing;
    return !!(f&&stage.floors?.includes(f)&&a.y===f.y&&x>=f.xFrom&&x<=f.xTo);
  };
  const seats=pair=>seat===1?[pair.p1,pair.p2]:[pair.p2,pair.p1];
  return {
    pauseWorld:actor?.cinematic===true,
    beforeActor(a){
      if(input.assist&&a.fzqi>=100&&a.alive&&a.grounded&&[0,20].includes(a.actionState)){
        if(!supported(a)){emit("unsupported-spawn",{x:a.x-30*a.facing,y:a.y,direct:a.facing},{reason:"platform-edge"});return a;}
        actor={kind:"shikamaru",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true};
        fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});
        return {...a,fzqi:0};
      }
      return a;
    },
    afterActor(a,animation){return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
    beforeContacts(pair,world){
      const [,target]=seats(pair),point={...target,x:target.renderX??target.x,y:target.renderY??target.y};
      if(actor&&!actor.cinematic){
        const rect=intersection(media.check(actor.frame),actor,point);
        if(rect){emit("shadow-check",actor,{frame:actor.frame,hitRect:F(rect),targetX:point.x});actor.frame=80;}
        if(world.animation)animateRoot(point);
      }
      if(child&&!actor?.cinematic&&world.animation){
        child.frame++;
        if([2,3].includes(child.frame))child.x=point.x;
        if(child.frame===65){emit("child-retire",child,{frame:65});child=null;}
      }
      return {suppressContacts:actor?.cinematic===true};
    },
    afterContacts(pair,world){
      const [owner,target]=seats(pair);
      if(!world.animation||actor?.cinematic||!child?.contactEligible||target.hitGap>0||
         target.canBeHit===false||target.isAllowBeHit===false||!target.grounded)return pair;
      const rect=intersection(media.hit(child.frame),child,target);
      if(!rect)return pair;
      if(pair.contacts.length||world.mode!==40&&target.hp<=10){
        emit("unsupported-contact",child,{reason:pair.contacts.length?"concurrent-contact":"lethal-contact",frame:child.frame,hitRect:F(rect)});return pair;
      }
      child.contactEligible=false;
      const hit=F({kind:"hit",attacker:"shikamaru",target:target.slot,id:"atm1",hitVO:SHIKAMARU_HIT,hitType:11,sourceFrame:child.frame,
        hpBefore:target.hp,hpAfter:Math.max(0,target.hp-10),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:0,y:0}),freeze:24});
      contacts.push(hit);fx("hit",{x:hit.hitCenter.x,y:hit.hitCenter.y,direct:child.direct},{symbol:397,sound:25});
      return {...pair,[owner.slot]:{...owner,qi:Math.min(300,owner.qi+1.5)},[target.slot]:bindVictim(target,hit),freeze:24,contacts:F([hit])};
    },
    finish(){const state=F({actor:actor?F(actor):null,child:child?F(child):null,effects:F(effects)});
      return F({state,evidence:F({...state,events:F(events),contacts:F(contacts)})});}
  };
}
