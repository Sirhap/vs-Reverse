// P2 original genjutsu movie. The actual AI assist draw, owner, opposing
// body and signed fifth LoadingState must all agree. No forced hit/AI draw.
import {isStockArcadeWinnerFifthStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeItachiAssist} from "./original-arcade-itachi-assist-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {ITACHI_ASSIST_HITS} from "./stock-itachi-assist-contact.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody,stockGuardRearHit} from "./stock-guard.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {applyLocalStockHurt} from "./local-duel-actors.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim} from "./stock-naruto-zhao3-victim.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState} from "./jump-preview-state.mjs";
const F=Object.freeze,empty=F([]),S=()=>F({actor:null,effects:empty});
const sameFloor=(a,stage)=>a.grounded&&(a.y===stage.playerBottom||a.platformContact&&stage.floors.includes(a.platformContact)&&a.platformContact.y===a.y);
function body(v){
 if(v.cachedBodyFrame!==v.frame||!v.alive||v.hitGap>0||v.isAllowBeHit===false||v.canBeHit===false)return null;
 if(v.active==="guard")return readStockGuardBody(v.frame,v.guardProfile);
 if(v.active==="itachi-assist-hurt"&&v.frame===777)return readIchigoNarutoJ1TargetBody(778);
 if(v.active==="hurt"||v.active==="itachi-assist-hurt")return readIchigoNarutoJ1TargetBody(v.frame);
 if(v.active==="move"&&["idle","walk"].includes(v.pose))return readStockFirstJFrame("ichigo",1)?.body;
 return null;
}
export function stepItachiAssistVictim(a,{animation,camera,stage,speedPlus=.5,dashJump=false}={}){
 if(a.active==="zhao3-fly")return stepNarutoZhao3Victim(a,{animation,camera,stage,speedPlus,dashJump});
 let v=stepStockJumpPhysics(a,{stage,camera:camera?.targetRect?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:camera,speedPlus});
 v.grounded=!v.inAir;
 if(!animation)return v;
 const age=a.hurtAge+1,gap=Math.max(0,a.hitGap-1);
 if(age<=a.hurtHold)return {...v,frame:777+Math.min(7,age),cachedBodyFrame:777+Math.min(7,age),hurtAge:age,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
 if(v.inAir)return {...v,hurtAge:age,canBeHit:false,isAllowBeHit:false};
 const idle=createStockWalk(a.id,{x:v.x,y:v.y,facing:v.facing});
 return {...v,...idle,move:createJumpPreviewState(idle),active:"move",pose:"idle",actionState:0,actionLabel:"站立",frame:1,idleFrame:2,child:2,
  grounded:true,inAir:false,itachiAssistHurtId:null,itachiAssistResume:true,currentHurtDamage:0,hitGap:0,canBeHit:false,isAllowBeHit:false,cachedBodyFrame:null};
}
export function createArcadeItachiAssistHost({resources,receipts}={}){
 const m=resources?.mission,pack=resources?.enemyItachi,map=resources?.map;
 const live=()=>isStockArcadeWinnerFifthStage(m)&&m.index===4&&m.attackRate===1&&m.hpRate===1&&m.map==="yuzhibocun"&&m.p1.fighter==="ichigo"&&m.p2.fighter==="itachi"&&m.p2.assister==="itachi"&&
  isOriginalArcadeSecondFighter(resources?.p2?.stageTwo,"itachi")&&isOriginalArcadeItachiAssist(pack)&&isVerifiedOriginalMode40YuzhibocunPack(map)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live())return null;
 const stage=map.stage,media=pack.actor;let state=S(),decision=null,retired=false,opened=false;
 const p1=a=>a?.slot==="p1"&&a.id==="ichigo",p2=a=>a?.slot==="p2"&&a.id==="itachi";
 function check(){if(retired||!live())throw Error("Retired fifth-stage Itachi assist");}
 return F({
  sample(target,roll){check();if(!p1(target))throw TypeError("Expected real P1");return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
  beginWall({paused=false,effectAnimation=false,controlsEnabled=false}={}){
   check();if(opened)throw Error("Previous Itachi assist wall incomplete");opened=true;
   let actor=state.actor?{...state.actor}:null,effects=[...state.effects],ended=false;
   const events=[],contacts=[];
   const emit=(type,a,extra={})=>{const e=F({type,x:a.x,y:a.y,direct:a.direct,...extra});events.push(e);return e;};
   const fx=(type,a,extra)=>effects.push(F({...emit(type,a,extra),age:0}));
   function animate(target){
    let f=++actor.frame;
    if(f===59&&target?.active==="itachi-assist-hurt"&&target.itachiAssistHurtId==="atm1"){
     emit("just-hit",actor,{frame:59,id:"atm1",next:92});actor.frame=f=92;actor.x=target.renderX??target.x;
     emit("move-target",actor,{frame:f,targetX:actor.x});
    }
    if(media.sound(f))emit("sound",actor,{frame:f,sound:f===92?34:43});
    if(f===24){actor.cinematic=true;fx("bisha",actor,{symbol:842,sound:8,y:actor.y-50});}
    if(f===47){actor.cinematic=false;emit("restore",actor,{frame:f});}
    if(f===125)emit("end-bisha",actor,{frame:f,alreadyRestored:true});
    if([42,128,144,160,176].includes(f))fx("shine",actor,{frame:f,color:0});
    if(f===61||f===181){actor.isAttacking=false;emit("end-act",actor,{frame:f});}
    if(f===76||f===198){fx("portal",actor,{symbol:776,sound:10});emit("retire",actor,{frame:f,parked:1});actor=null;}
   }
   if(!paused)effects=effects.map(e=>F({...e,age:e.age+(e.type==="shine"||effectAnimation?1:0)})).filter(e=>e.age<({portal:11,bisha:16,shine:9,hit1:8,hit4:10}[e.type]??0));
   if(!paused&&effectAnimation&&actor?.cinematic)animate(null);
   const pauseWorld=actor?.cinematic===true;
   const valid=()=>{check();if(ended)throw Error("Closed Itachi assist wall");};
   const owner=a=>{valid();if(!p2(a)||paused||pauseWorld)throw TypeError("Expected running P2");};
   return F({pauseWorld,speedPlus:.5,cameraTween:null,
    beforeOwner(a){
     owner(a);
     if(controlsEnabled&&decision?.assist&&!actor&&a.fzqi>=100&&a.alive&&sameFloor(a,stage)&&[0,20].includes(a.actionState)){
      actor={kind:"itachi-assist",x:a.x-30*a.facing,y:a.y,direct:a.facing,frame:2,cinematic:false,isAttacking:true,
       vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:4,isFighter:false,isApplyG:true,inAir:false,platformContact:null};
      fx("portal",actor,{symbol:776,sound:10});emit("call",actor,{frame:2,fzqiBefore:a.fzqi,fzqiAfter:0});return {...a,fzqi:0};
     }return a;
    },
    afterOwner(a,animation){owner(a);return {...a,fzqi:Math.min(100,a.fzqi+(animation?.2:0))};},
    beforeContacts(pair,world){
     owner(pair.p2);if(!p1(pair.p1))throw TypeError("Wrong target");
     if(actor&&!actor.cinematic){
      actor=stepStockJumpPhysics(actor,{stage,camera:world.camera?.targetRect?{zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect}:undefined,speedPlus:.5});
      if(world.animation)animate(pair.p1);
     }return {suppressContacts:actor?.cinematic===true};
    },
    afterContacts(pair,world){
     valid();const v=pair.p1,a=pair.p2;
     if(!p1(v)||!p2(a)||paused)throw TypeError("Wrong fifth stage seats");
     if(pair.contacts.length)return pair.contacts.some(h=>h.target==="p1"||h.target==="ichigo")&&v.itachiAssistHurtId?{...pair,p1:{...v,itachiAssistHurtId:null}}:pair;
     if(!world.animation||!actor||!actor.isAttacking||actor.cinematic||!sameFloor(v,stage)||v.y!==stage.playerBottom||v.inAir)return pair;
     const mark=media.hit(actor.frame),vo=ITACHI_ASSIST_HITS[mark?.id],rect=vo&&stockSecondJIntersection(stockSecondJWorldRect(mark,{x:actor.x,y:actor.y,facing:actor.direct}),stockSecondJWorldRect(body(v),v));
     if(!rect)return pair;
     if(v.active==="guard"&&v.defenseActive&&!stockGuardRearHit(v,{x:actor.x,facing:actor.direct})){emit("unsupported-contact",actor,{reason:"front-guard",frame:actor.frame});return pair;}
     if(v.hp<=vo.power){emit("unsupported-contact",actor,{reason:"lethal-contact",frame:actor.frame});return pair;}
     const c=F({kind:"hit",attacker:"itachi-assist",target:"p1",id:vo.id,hitVO:vo,hitType:vo.hitType,sourceFrame:actor.frame,
      hpBefore:v.hp,hpAfter:v.hp-vo.power,rawDamage:vo.power,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),
      hurtVelocity:F({x:vo.hitx*actor.direct,y:0}),ownerQiDelta:vo.power*.15,targetQiDelta:vo.power*.08,freeze:3});
     let hurt=vo.hurtType===1?beginNarutoZhao3Victim(v,c):{...applyLocalStockHurt(v,c),active:"itachi-assist-hurt",canBeHit:false,isAllowBeHit:false,
       strike:null,hurt:null,defending:false,defenseActive:false,isDefensing:false,vec2X:0,vec2Y:0,dampingX:.1,dampingY:.5,damping2X:0,damping2Y:0,isApplyG:true,isFighter:true};
     hurt={...hurt,itachiAssistHurtId:c.id,qi:Math.min(300,v.qi+c.targetQiDelta)};
     contacts.push(c);fx(c.hitType===4?"hit4":"hit1",{...c.hitCenter,direct:actor.direct},{frame:c.sourceFrame,symbol:c.hitType===4?690:519,sound:c.hitType===4?3:27,rotation:Math.floor(Math.random()*360)});
     return {...pair,p1:hurt,p2:{...a,qi:Math.min(300,a.qi+c.ownerQiDelta)},freeze:3,contacts:F([c])};
    },
    finish(){valid();ended=true;opened=false;state=F({actor:actor?F(actor):null,effects:F(effects)});return F({...state,events:F(events),contacts:F(contacts)});},
   });
  },
  read:()=>F({state,decision}),dispose(){retired=true;opened=false;state=S();decision=null;},
 });
}
