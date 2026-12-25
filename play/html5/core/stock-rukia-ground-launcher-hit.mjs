import {readStockRukiaGroundSkillGuard} from "./stock-rukia-ground-skill-guard.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
// Shared #737 ordinary hurt (hurtType 0) from the two canonical 60-power
// Rukia ground launchers. Each move owns its own contact and target receipts.
import {isStockRukiaPushForTarget} from "./stock-rukia-body-pair.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {XIANSHI_STAGE as stage} from "./xianshi-stage.mjs";
import {stepStockJumpPhysics,STOCK_JUMP_FRAMES as F} from "./stock-jump.mjs";
const freeze=Object.freeze,events=(type,data)=>freeze({type,...data});
const stand=readStockFirstJFrame("naruto",1).body,hurt=readStockGuardBody(1018);
function finish(set,data,log){
  const state=freeze(data);set.add(state);
  return freeze({state,receipt:freeze({sourceFrame:state.frame,phase:state.phase,events:freeze(log)})});
}
export function makeStockRukiaGroundLauncher({type,isActive,sealOwner,attack,hitVO,effect,heavy,allowAirRepeat=false,mode40Pair=()=>false}){
  const contacts=new WeakMap(),recoils=new WeakMap();
  const matches=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
  const reaction=makeStockNarutoLaunchedHurt({matches:(c,v)=>matches(c,v)&&c.kind==="hit",hurtTime:hitVO.hurtTime,heavy});
  function resolve({attacker:a,victim:v,animationTick,opposingPair,counterContact,allowBreak=false}={}){
    if(!isActive(a)||animationTick!==true||opposingPair!==true||counterContact!==false||
      v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true)return null;
    const ground=v.grounded===true&&v.y===stage.playerBottom&&v.inAir!==true;
    const repeat=allowAirRepeat&&reaction.ownsVictim(v)&&v.phase==="hurt"&&v.inAir===true&&v.grounded===false;
    if(!(ground||repeat))return null;
    const guard=isStockNarutoPracticeGuard(v)?readStockRukiaGroundSkillGuard(a,v,{hitVO,mode40Pair,allowBreak}):null;
    if(isStockNarutoPracticeGuard(v)&&!guard)return null;
    if(!guard&&(v.cachedBodyFrame!==v.frame||v.hitGap!==0||v.canBeHit!==true||
      v.allowLoseHP!==true||v.steel!==false||v.defending!==false||v.hurtOverride!==false||
      v.defenseRate!==1||v.flatDefense!==0||v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp<=hitVO.power&&!mode40Pair(a,v)||v.hp>v.hpMax))return null;
    const body=guard?.body??(v.frame===1&&v.actionState===0&&v.actionLabel==="站立"?stand:
      Number.isInteger(v.frame)&&v.frame>=1034&&v.frame<=1040&&v.actionState===21&&v.actionLabel==="被打"?hurt:null);
    const attackRect=stockSecondJWorldRect(attack,a),bodyRect=stockSecondJWorldRect(body,v),hitRect=stockSecondJIntersection(attackRect,bodyRect);
    if(!hitRect)return null;
    const damage=guard?.meta.damage??hitVO.power;
    const c=freeze({type,kind:guard?.meta.kind??"hit",sourceFrame:a.frame,victimFrame:v.frame,
      target:freeze({x:v.x,y:v.y,facing:v.facing,frame:v.frame}),attacker:freeze({x:a.x,y:a.y,facing:a.facing,frame:a.frame}),
      attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
      hitVO,hitType:hitVO.hitType,rawDamage:hitVO.power,hpBefore:v.hp,hpAfter:Math.max(0,v.hp-damage),hpLost:Math.min(v.hp,damage),ownerQiDelta:hitVO.power*.17,targetQiDelta:hitVO.power*.08,
      hurtVelocity:freeze({x:hitVO.hitx*a.facing,y:hitVO.hity-(v.inAir?(hitVO.hity<=0?3:0):hitVO.hity<0?6:0)}),effect:guard?.meta.guardFx??effect,
      ...(guard?{...guard.meta,effectFacing:a.facing}:{} )});
    contacts.set(c,v);
    // FighterMcCtrler.beHit kicks the owner back on the secondary channel only
    // when the victim's actual stage/camera wall flag was set this world.
    if(v.isTouchSide===true&&Math.abs(v.x-a.x)<100)recoils.set(c,a);
    return c;
  }
  function wallRecoil(a,c){
    if(recoils.get(c)!==a)return a;
    recoils.delete(c);
    return sealOwner({...a,vec2X:-hitVO.hitx*a.facing*1.4,damping2X:.9},a);
  }
  // This factory is bound by source moves during ESM cycles; the built-in
  // is available before this module's convenience aliases initialize.
  return Object.freeze({resolve,wallRecoil,...reaction,isContact:matches});
}
// Each signed move binds its own receipts; #737 reaction physics is shared.
export function makeStockNarutoLaunchedHurt({matches,hurtTime,heavy}){
  const received=new WeakSet(),victims=new WeakSet(),resumeAge=Math.round(hurtTime/1000*30)+3+1;
  function begin(v,c){
    if(!v||!matches(c,v)||received.has(c))return null;
    received.add(c);
    return finish(victims,{...v,id:"naruto",hp:c.hpAfter,phase:"hurt",pose:"hurt",frame:1033,childFrame:null,
      actionState:21,actionLabel:"被打",hurtAge:0,hitGap:4,canBeHit:false,cachedBodyFrame:null,
      defending:false,defenseActive:false,defenseHiting:false,isDefensing:false,steel:false,hurtOverride:false,
      vecX:c.hurtVelocity.x,vecY:c.hurtVelocity.y,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,
      grounded:!v.inAir,inAir:v.inAir===true,isFighter:true,isAlive:true,isApplyG:true,
      gravity:v.gravity??4,isTouchBottom:v.isTouchBottom??true,platformContact:v.platformContact??null},
    heavy?[events("hurt-voice",{frame:1033,voiceType:0,probability:.5,soundId:1})]:[]);
  }
  function resume(s,log){
    const fromHurt=s.phase==="hurt";
    Object.assign(s,{phase:"idle",pose:"idle",frame:1,childFrame:null,actionState:0,actionLabel:"站立",
      vecX:0,vecY:0,canBeHit:!fromHurt,cachedBodyFrame:null,idleFacingTicks:1});
    log.push(events("idle",{frame:1}));
  }
  function step(prior,{worldRan=true,animation=false,camera,speedPlus=.5}={}){
    if(!victims.has(prior)||prior.phase==="idle")throw new TypeError("Expected signed Naruto ordinary launched hurt");
    if(!worldRan)return freeze({state:prior,receipt:null});
    const s=stepStockJumpPhysics(prior,{camera,speedPlus}),log=[];s.grounded=!s.inAir;
    if(s.phase==="fall"&&!s.inAir){
      Object.assign(s,{phase:"landing",pose:"landing",frame:F.land,actionLabel:"落地",vecX:0,vecY:0,childFrame:null});
      log.push(events("land",{frame:F.land,effectId:196,soundId:17,x:s.x,y:s.y}));
    }
    if(animation){
      if(s.phase==="hurt"){
        s.hurtAge++;s.frame=1033+Math.min(7,s.hurtAge);s.cachedBodyFrame=s.frame;
        s.hitGap=Math.max(0,4-s.hurtAge);s.canBeHit=s.hitGap===0;
        if(s.hurtAge===resumeAge){
          if(s.inAir){
            Object.assign(s,{phase:"fall",pose:"fall",frame:F.fall,actionLabel:"落",actionState:0,childFrame:2,
              cachedBodyFrame:null,canBeHit:false,vecX:0});
            log.push(events("hurt-fall",{frame:F.fall}));
          }else resume(s,log);
        }
      }else if(s.phase==="fall"){s.childFrame=s.childFrame%4+1;s.canBeHit=true;s.cachedBodyFrame=s.frame;}
      else if(s.phase==="landing"){s.canBeHit=true;if(++s.frame===F.landIdleCallback)resume(s,log);else s.cachedBodyFrame=s.frame;}
    }
    return finish(victims,s,log);
  }
  // Only the owner can carry a live reaction through body-push without
  // forging it. The caller derives new X from the source two-body split.
  function withBodyPush(v,push){
    if(!isStockRukiaPushForTarget(push,v))return null;
    const s=freeze({...v,x:push.xB});if(victims.has(v))victims.add(s);return s;
  }
  return Object.freeze({begin,step,withBodyPush,ownsVictim:v=>victims.has(v)});
}
