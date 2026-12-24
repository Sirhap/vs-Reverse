// Sixth original CPU assist. Healing observes the actual owner's body, not
// the opponent or an unconditional buff. The owner HP callback is consumed
// before the ordinary strike resolver.
import {isStockArcadeWinnerSixthStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeTsunate} from "./original-arcade-tsunate-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {TSUNATE_HIT} from "./stock-tsunate-assist-contact.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
const F=Object.freeze,empty=F([]),newState=()=>F({actor:null,effects:empty});
export const stepTsunateAssistVictim=(a,context)=>stepNarutoZhao3Victim(a,context);
const candidates=["naruto_xianren","jiraiya","orochimaru"];
function edges(b){return b&&[b.x,b.y,b.width,b.height].every(Number.isFinite)?{left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height}:null;}
function originalOwnerBody(v,entry){
 if(v.cachedBodyFrame!==v.frame)return null;
 if(v.active==="guard"||v.pose==="ground-u-fly")return edges(entry.reactions.bodyArea(v.frame,v.x,v.y,v.facing));
 if(v.pose==="dash")return edges(entry.dash.body(v));
 if(v.hurt){const b=v.hurt.body();return b?edges({...b,x:b.x+v.x-v.hurt.read().x}):null;}
 if(v.strike){const b=v.strike.body(),dx=v.x-v.strike.read().x;return b?{left:b.left+dx,right:b.right+dx,top:b.top,bottom:b.bottom}:null;}
 return edges(entry.body(v));
}
function targetBody(v){
 if(!v.alive||v.cachedBodyFrame!==v.frame||v.hitGap>0||v.isAllowBeHit===false||v.canBeHit===false)return null;
 const b=v.active==="guard"?readStockGuardBody(v.frame,v.guardProfile):readIchigoNarutoJ1TargetBody(v.active==="ground-u"?1:v.frame);
 return stockSecondJWorldRect(b,v);
}
const mark=(m,a)=>stockSecondJWorldRect(m,{x:a.x,y:a.y,facing:a.direct});
export function createArcadeTsunateHost({resources,receipts}={}){
 const m=resources?.mission,pack=resources?.enemyTsunate,map=resources?.map,entry=resources?.p2?.stageTwo;
 const live=()=>isStockArcadeWinnerSixthStage(m)&&m.index===5&&m.map==="wenquan"&&m.attackRate===1&&m.hpRate===1&&m.p1.fighter==="ichigo"&&
  candidates.includes(m.p2.fighter)&&m.p2.assister==="tsunate"&&isOriginalArcadeSecondFighter(entry,m.p2.fighter)&&
  isOriginalArcadeTsunate(pack)&&isVerifiedOriginalMode40WenquanPack(map)&&isOriginalArcadeGroundU(resources.p1?.arcadeGroundU)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live())return null;
 const stage=map.stage,media=pack.actor;
 const p1=a=>a?.slot==="p1"&&a.id==="ichigo",p2=a=>a?.slot==="p2"&&a.id===entry.id;
 const grounded=a=>a.grounded&&(a.y===stage.playerBottom||a.platformContact&&stage.floors.includes(a.platformContact)&&a.platformContact.y===a.y);
 let state=newState(),decision=null,opened=false,retired=false;
 function check(){if(retired||!live())throw Error("Retired sixth-stage Tsunate");}
 return F({
  sample(target,roll){check();if(!p1(target))throw TypeError("Expected actual P1");return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
  beginWall({controlsEnabled=false,effectAnimation=false,paused=false}={}){
   check();if(opened)throw Error("Previous Tsunate wall not consumed");opened=true;
   let actor=state.actor?{...state.actor}:null,effects=[...state.effects],pending=null,healOwner=null,ended=false;
   const events=[],contacts=[],emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
   const portal=(a,finish=false)=>effects.push(F({...emit("portal",a,{symbol:776,sound:10,finish}),age:0}));
   const valid=()=>{check();if(ended)throw Error("Closed Tsunate wall");};
   const owner=a=>{valid();if(!p2(a)||paused)throw TypeError("Expected real running P2");};
   if(!paused&&effectAnimation)effects=effects.map(e=>F({...e,age:e.age+1})).filter(e=>e.age<11);
   return F({pauseWorld:false,speedPlus:.5,cameraTween:null,
    beforeOwner(a){
     owner(a);if(controlsEnabled&&decision?.assist&&!actor&&a.fzqi>=100&&a.alive&&grounded(a)&&[0,20].includes(a.actionState)){
      actor={kind:"tsunate",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,isAttacking:true,spent:false,vecX:0,vecY:0,vec2X:0,vec2Y:0,
       dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
      portal(actor);emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
     }return a;
    },
    afterOwner(a,animation){owner(a);return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
    beforeContacts(pair,world){
     owner(pair.p2);if(!p1(pair.p1))throw TypeError("Wrong sixth-stage target");
     if(!actor)return {};
     actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:world.speedPlus??.5});
     if(!world.animation)return {};
     const f=++actor.frame,v=pair.p2;
     if(media.sound(f))emit("sound",actor,{frame:f});
     if([7,10,13,16,19,22,25,28].includes(f)){
      const rect=stockSecondJIntersection(mark(media.heal(f),actor),originalOwnerBody(v,entry));
      if(rect&&v.alive&&Number.isFinite(v.hp)&&Number.isFinite(v.hpMax)&&v.hp>=0&&v.hp<=v.hpMax){
       pending=F({type:"heal",frame:f,owner:"p2",hpBefore:v.hp,hpAfter:Math.min(v.hpMax,v.hp+5),requested:5,hitRect:F(rect)});healOwner=v;
      }else emit("heal-miss",actor,{frame:f});
     }
     if(f===39){actor.x=(pair.p1.renderX??pair.p1.x)-50*actor.direct;emit("move-target",actor,{frame:f,targetX:pair.p1.renderX??pair.p1.x,offset:-50});}
     if(f===45){actor.vecX=10*actor.direct;actor.dampingX=1;emit("move",actor,{frame:f,rawVecX:actor.vecX,dampingX:1});}
     if(f===60){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
     if(f===78){portal(actor,true);emit("retire",actor,{frame:f,parked:1});actor=null;}
     return {};
    },
    applyOwnerHeal(a){
     owner(a);if(!pending)return a;if(a!==healOwner)throw TypeError("Expected actual heal owner sample");
     const h=pending;pending=null;healOwner=null;events.push(h);return {...a,hp:h.hpAfter};
    },
    afterContacts(pair,world){
     valid();if(pending)throw Error("Tsunate heal callback not applied");if(!p1(pair.p1)||!p2(pair.p2)||paused)throw TypeError("Wrong sixth-stage seats");
     const v=pair.p1,a=pair.p2;
     if(!world.animation||!actor||actor.spent||!actor.isAttacking||!grounded(v)||v.y!==stage.playerBottom||v.inAir)return pair;
     const rect=stockSecondJIntersection(mark(media.hit(actor.frame),actor),targetBody(v));if(!rect)return pair;
     if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:actor.x,facing:actor.direct})){emit("unsupported-contact",actor,{reason:"front-guard",frame:actor.frame});return pair;}
     if(pair.contacts.length||v.hp<=TSUNATE_HIT.power){emit("unsupported-contact",actor,{reason:pair.contacts.length?"concurrent-contact":"lethal-contact",frame:actor.frame});return pair;}
     const c=F({kind:"hit",attacker:"tsunate",target:"p1",id:"atm1",hitVO:TSUNATE_HIT,hitType:5,sourceFrame:actor.frame,
      hpBefore:v.hp,hpAfter:v.hp-50,rawDamage:50,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
      hurtVelocity:F({x:15*actor.direct,y:0}),ownerQiDelta:7.5,targetQiDelta:4,freeze:24});
     const hurt=beginNarutoZhao3Victim(v,c);
     actor.spent=true;contacts.push(c);emit("hit",actor,{frame:c.sourceFrame});
     return {...pair,p1:{...hurt,tsunateAssistHurtId:"atm1",qi:Math.min(300,v.qi+4)},p2:{...a,qi:Math.min(300,a.qi+7.5)},freeze:24,contacts:F([c])};
    },
    finish(){valid();if(pending)throw Error("Tsunate heal callback not applied");ended=true;opened=false;state=F({actor:actor?F(actor):null,effects:F(effects)});return F({...state,events:F(events),contacts:F(contacts)});},
   });
  },
  read:()=>F({state,decision}),dispose(){retired=true;opened=false;state=newState();decision=null;},
 });
}
