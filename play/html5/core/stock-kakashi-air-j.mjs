// Ordinary #642 Timeline_1: F81 airMove, F83 clipped #54, F85–88 tk,
// F89 setSkillAIR, F93 idle() -> fall() before the floor controller runs.
import {isOriginalKakashiAirJ} from "./original-stock-kakashi.mjs";
import {consumeKakashiAirStrikeGrant,hasStockAirStrikeGrant,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";

const clocks=new WeakMap(),contacted=new WeakSet();
const tk=Object.freeze({id:"tk",power:30,hitType:1,hitx:5,hity:4,hurtTime:500,hurtType:0,isBreakDef:false});
const actorOK=(a,c)=>c.mode===40&&c.stage===XIANSHI_STAGE&&a?.alive&&a.slot==="p2"&&a.id==="kakashi"&&
 (a.actorSymbol==null||a.actorSymbol===642);
export const isKakashiAirJ=(pack,s)=>isOriginalKakashiAirJ(pack)&&clocks.get(s)===pack;
export const hasKakashiAirUSkillGrant=(pack,s)=>isKakashiAirJ(pack,s)&&s.frame>=89&&s.frame<93;
export const consumeKakashiAirUSkillGrant=(pack,s)=>hasKakashiAirUSkillGrant(pack,s)&&clocks.delete(s);

function physics(s,a,c){
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 return stepStockJumpPhysics({...s,x:a.x,y:a.y},{stage:c.stage,camera,speedPlus:c.speedPlus??.5,actorSpeedPlus:c.speedPlus??.5});
}

export function stepKakashiAirJ(pack,a,input,c){
 if(!isOriginalKakashiAirJ(pack)||!actorOK(a,c))return null;
 let s;
 if(a.active==="kakashi-air-j"){
  const old=a.kakashiAirJ;
  if(!isKakashiAirJ(pack,old)||a.frame!==old.frame||a.facing!==old.facing)return null;
  if(c.worldRan===false)return a;
  clocks.delete(old);
  s=physics(old,a,c);
 }else{
  const m=a.move;
  if(c.worldRan===false||c.actionEnabled===false||input.attack!==true||a.active!=="move"||
     !hasStockAirStrikeGrant(m,"kakashi")||m.jumpState.frame!==a.frame||m.actor.facing!==a.facing||
     m.actor.y!==a.y||m.actor.inAir!==a.inAir||a.grounded===a.inAir||m.jumpState.airHitTimes!==1)return null;
  // F49 writes -16 while still on the floor. Test airborne status after the
  // next floor/velocity step, just before renderAirAction reads attackAIR.
  const k=physics(m.jumpState,a,c);
  if(!k.inAir||!consumeKakashiAirStrikeGrant(m))return null;
  s={...k,baseMove:m,phase:"air-j",frame:81,actionLabel:"跳砍",pose:"attack",actionState:10,
    jumpTimes:0,airHitTimes:0,jumpGranted:false,quickJumpGranted:false,dropGranted:false,
    horizontalAirGrant:true,landingGrant:false,controllerOnFloor:false,falling:false,jumping:false,
    isApplyG:true,vecX:0,vecY:0,dampingX:0,dampingY:0};
 }
 // renderAirAction polls movement after attackAIR even on the entry world.
 const axis=c.actionEnabled===false?0:Number(!!input.right)-Number(!!input.left);
 s.x+=axis*STOCK_JUMP_PROFILES.kakashi.speed*(c.speedPlus??.5);
 if(c.animation)s.frame++;
 if(s.frame===93){
  const {baseMove,...fall}=s;
  const move=resumeJumpFromAction(baseMove,fall,c.tick,{fromFrame:93,jumpTimes:0,deferLanding:true});
  return {...a,baseMove:null,...move.jumpState,...move.actor,move,active:"move",kakashiAirJ:null,
   actionLabel:"落",grounded:!move.jumpState.inAir,cachedBodyFrame:null};
 }
 s.soundFrame=c.animation&&s.frame===83?83:null;
 clocks.set(s,pack);
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
 return {...a,...s,actorSymbol:642,active:"kakashi-air-j",kakashiAirJ:Object.freeze(s),candidateJ:null,
  grounded:!s.inAir,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
}

export function sampleKakashiAirJ(pack,a,b,body,c){
 const s=a.kakashiAirJ;
 if(!actorOK(a,c)||!c.animation||c.worldRan===false||a.active!=="kakashi-air-j"||!isKakashiAirJ(pack,s)||
    a.frame!==s.frame||a.facing!==s.facing||a.cachedBodyFrame!==s.frame||contacted.has(s.baseMove)||
    b?.id!=="ichigo"||b.slot!=="p1"||b.actorSymbol!=null&&b.actorSymbol!==642||!b.alive||b.hp<=tk.power||
    !b.grounded||b.inAir||b.isTouchSide||b.active!=="move"||b.cachedBodyFrame!==b.frame||
    b.canBeHit===false||b.isAllowBeHit===false||b.hitGap||!body)return null;
 const marker=pack.attackArea(s.frame,a.x,a.y,a.facing);
 const box=r=>({left:r.x,right:r.x+r.width,top:r.y,bottom:r.y+r.height});
 const rect=marker&&stockSecondJIntersection(box(marker),box(body));
 return rect?{hitVO:tk,rect,kakashiAirJ:s.baseMove}:null;
}

// Mark only committed contacts, never a speculative overlap.
export function recordKakashiAirJHit(move){contacted.add(move);}
