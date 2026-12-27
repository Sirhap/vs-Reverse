import {readStockRukiaGroundSkillGuard} from "./stock-rukia-ground-skill-guard.mjs";
import {isStockNarutoPracticeGuard} from "./stock-rukia-j1-guard.mjs";
import {isStockRukiaMode40UpUPair} from "./stock-rukia-naruto-practice.mjs";
// Original first-form Rukia #499 招3 on original Xianshi floor or raised tile.
import {XIANSHI_STAGE as stage,stageFloorHitTest} from "./xianshi-stage.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {downJClearOfCatch,ownsStockRukiaDownJGrant,ownsStockNarutoDownJHurt} from "./stock-rukia-down-j.mjs";
import {readNarutoSecondJTargetBody,stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {STOCK_RUKIA_AIR_U_HIT} from "./stock-rukia-air-u-hit-spec.mjs";

const freeze=Object.freeze,actions=new WeakSet(),contacts=new WeakMap(),wallOwners=new WeakMap();
const ev=(type,details)=>freeze({type,...details});
const own=s=>{freeze(s);actions.add(s);return s;};
const grounded=(x,y)=>y===stage.playerBottom||stage.floors.some(f=>f.y===y&&stageFloorHitTest(f,x,y,5));
const finish=(s,events)=>freeze({state:own(s),receipt:freeze({sourceFrame:s.frame,phase:s.phase,events:freeze(events)})});
const {effect}=STOCK_RUKIA_AIR_U_HIT;
const hitVO=freeze({id:"zh3",power:130,hitType:5,hitx:6,hity:-6,hurtTime:300,hurtType:1,isBreakDef:false,checkDirect:true});
// #499 outer (-11,-474); named zh3atm uses #5's identity shape #4.
const rect=(a,d,x,y)=>freeze({x:(x-11)/20,y:(y-474)/20,width:1319*a/65536/20,height:810*d/65536/20});
const markers=freeze({445:rect(43257,77859,458,-1349),446:rect(97372,157028,399,-2332),447:rect(122148,198119,389,-2842)});
function animate(s,log){
  const frame=++s.frame;s.bodyWarm=true;
  if(frame===441){
    const before=s.qi;s.qi=Math.min(300,before+5);log.push(ev("qi",{frame,before,gain:5,after:s.qi}));
  }
  if(frame===443||frame===445)log.push(ev("swing",{frame,soundId:frame===443?77:82}));
  if(frame===445)log.push(ev("up-u-shine",{frame,color:2679032,alpha:.2}));
  if(frame===470){
    Object.assign(s,{phase:"idle",pose:"idle",frame:1,actionState:0,actionLabel:"站立"});
    log.push(ev("idle",{frame:1,callbackFrame:470}));
  }
}

export function enterStockRukiaUpU(prior,held={},{
  enabled=true,preempted=false,qi=0,animation=false,constrainedX,speedPlus=.5,target,
}={}){
  if(!enabled||preempted||!prior||held.up!==true||held.skill!==true||held.super||held.assist||
    !grounded(constrainedX??prior.x,prior.y)||!Number.isFinite(qi)||qi<0||qi>300)return null;
  let from;
  if(ownsStockRukiaDownJGrant(prior))from="down-j";
  else{
    try{readStockRukiaWalkBody(prior);}catch{return null;}
    if(held.attack||!downJClearOfCatch(prior,held,target,constrainedX,speedPlus))return null;
    from=prior.pose==="walk"?"walk":"stand";
  }
  // BaseGameSprite spends the incoming primary and secondary channels first;
  // doAction's setVelocity clears primary only (wall recoil may still be owed).
  const vec2=prior.vec2X??0,spend=(prior.vecX+vec2)*speedPlus;
  const s={id:"rukia",fighterId:"rukia",actorSymbol:499,x:(constrainedX??prior.x)+spend,y:prior.y,facing:prior.facing,
    vecX:0,vecY:0,vec2X:Math.sign(vec2)*Math.max(0,Math.abs(vec2)-.9*speedPlus/.5),from,qi,
    phase:"up-u",pose:"up-u",actionLabel:"招3",actionState:11,bodyWarm:false,frame:440};
  const log=[ev("up-u-request",{frame:440,from,spend,...(from==="down-j"?{grantFrame:prior.frame}:{})})];
  if(animation)animate(s,log);return finish(s,log);
}
export function stepStockRukiaUpU(prior,{worldRan=true,animation=false,constrainedX,speedPlus=.5}={}){
  if(!actions.has(prior)||prior.phase!=="up-u")throw new TypeError("Expected owned up U");
  if(!worldRan)return freeze({state:prior,receipt:null});
  const s={...prior,x:(constrainedX??prior.x)+prior.vec2X*speedPlus,
    vec2X:Math.sign(prior.vec2X)*Math.max(0,Math.abs(prior.vec2X)-.9*speedPlus/.5)},log=[];
  if(animation)animate(s,log);
  return finish(s,log);
}
export const isStockRukiaUpUContact=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
export function resolveStockRukiaUpUContact({attacker:a,victim:v,animationTick,opposingPair,counterContact,allowBreak=false}={}){
  if(!actions.has(a)||a.phase!=="up-u"||!markers[a.frame]||animationTick!==true||opposingPair!==true||
    counterContact!==false||v?.fighterId!=="naruto"||v.actorSymbol!==737||v.alive!==true)return null;
  const guard=isStockNarutoPracticeGuard(v)?readStockRukiaGroundSkillGuard(a,v,{hitVO,mode40Pair:isStockRukiaMode40UpUPair,allowBreak}):null;
  if(isStockNarutoPracticeGuard(v)&&!guard)return null;
  if(!guard&&(v.allowLoseHP!==true||v.canBeHit!==true||v.hitGap!==0||v.cachedBodyFrame!==v.frame||v.defending!==false||
    v.steel!==false||v.hurtOverride!==false||v.flatDefense!==0||v.defenseRate!==1||
    v.hpMax!==1000||!Number.isFinite(v.hp)||v.hp<0||v.hp<=hitVO.power&&!isStockRukiaMode40UpUPair(a,v)||v.hp>v.hpMax))return null;
  const warmHurt=v.actionState===21&&v.actionLabel==="被打"&&v.frame>=1034&&v.frame<=1040;
  const air=v.inAir===true&&v.grounded===false;
  if(guard?!(v.grounded===true&&!v.inAir&&grounded(v.x,v.y)):
    air?!(warmHurt&&ownsStockNarutoDownJHurt(v)):!(v.grounded===true&&!v.inAir&&grounded(v.x,v.y)&&
    (v.frame===1&&v.actionState===0&&v.actionLabel==="站立"||warmHurt)))return null;
  const attackRect=stockSecondJWorldRect(markers[a.frame],a),bodyRect=stockSecondJWorldRect(guard?.body??readNarutoSecondJTargetBody(v.frame),v);
  const hitRect=stockSecondJIntersection(attackRect,bodyRect);if(!hitRect)return null;
  const snapshot=p=>freeze({x:p.x,y:p.y,facing:p.facing,frame:p.frame,inAir:p.inAir===true});
  const damage=guard?.meta.damage??hitVO.power;
  const c=freeze({type:"stock-rukia-up-u-contact",kind:guard?.meta.kind??"hit",sourceFrame:a.frame,victimFrame:v.frame,
    target:snapshot(v),attacker:snapshot(a),attackRect:freeze(attackRect),bodyRect:freeze(bodyRect),hitRect,
    hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hitVO,hitType:5,rawDamage:hitVO.power,hpLost:Math.min(v.hp,damage),hpBefore:v.hp,hpAfter:Math.max(0,v.hp-damage),ownerQiDelta:15,targetQiDelta:130*.08,
    hurtVelocity:freeze({x:6*a.facing,y:air?-9:-12}),effect:guard?.meta.guardFx??effect,...(guard?{...guard.meta,effectFacing:a.facing}:{})});
  contacts.set(c,v);
  if(v.isTouchSide===true&&Math.abs(v.x-a.x)<100)wallOwners.set(c,a);
  return c;
}
export function applyStockRukiaUpUWallRecoil(a,c){
  if(wallOwners.get(c)!==a)return a;
  wallOwners.delete(c);return own({...a,vec2X:-6*a.facing*1.4});
}

export function pushStockRukiaUpUBody(a,b,opts){
  if(!actions.has(a))return null;
  const push=readStockRukiaPush(a,b,opts);
  return push?freeze({p1:own({...a,x:push.xA}),push}):null;
}
