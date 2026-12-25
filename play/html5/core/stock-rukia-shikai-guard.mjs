// Real #952 F926 guard with the generic original guard timing. A warm pose
// alone grants no contact; incoming #737 first attack must be signed.
import {isStockRukiaShikaiHost} from "./stock-rukia-shikai-host.mjs";
import {isStockRukiaMode40ShikaiGuardPair} from "./stock-rukia-naruto-practice.mjs";
import {isStockRukiaPushForOwner} from "./stock-rukia-body-pair.mjs";
import {ownsStockGuardNarutoJ1} from "./stock-rukia-guard.mjs";
import {createStockGuard,pollStockGuard,stepStockGuardAnimation,applyStockGuardContact,RUKIA_SHIKAI_GUARD_PROFILE as G,stockGuardRearHit,STOCK_NARUTO_LIGHT_GUARD_FX as guardFx} from "./stock-guard.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {STOCK_NARUTO_J_RUKIA_HURT as N} from "./stock-naruto-j-rukia-hurt-source.mjs";
import {XIANSHI_STAGE as stage,constrainStagePosition} from "./xianshi-stage.mjs";
import {admitsStockRukiaJumpFloor} from "./stock-rukia-jump.mjs";
const f=Object.freeze,owned=new WeakSet(),contacts=new WeakMap(),used=new WeakSet();
const seal=s=>{owned.add(s);return f(s);},ev=(type,more={})=>f({type,...more});
const decay=(v,d)=>Math.sign(v)*Math.max(0,Math.abs(v)-d);
export const isStockRukiaShikaiGuard=s=>owned.has(s)&&["guard","guard-recovery"].includes(s.pose);
// FighterMcCtrler.setDefenseAction grants skill1, zhao2, bishaSUPER and jumpDown.
// A guard-shaped object or active block hit-stop cannot spend these grants.
// Recovery clears isDefensing, not the action grants; idle or a new action clears them.
export const ownsStockRukiaShikaiGuardGrant=s=>isStockRukiaShikaiGuard(s)&&!s.defenseHiting;
export const isStockRukiaShikaiGuardReturn=s=>owned.has(s)&&s.pose==="idle";
export function readStockRukiaShikaiGuardBody(s){
 if(!isStockRukiaShikaiGuard(s)||!s.bodyWarm)return null;
 const r=stockSecondJWorldRect(G.body,s);return f({x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top});
}
export function enterStockRukiaShikaiGuard(a,{hp,energy,qi,energyCooldown,energyOverLoad}={}){
 if(!isStockRukiaShikaiHost(a)||!["idle","walk"].includes(a.phase)||a.casterOnly||!admitsStockRukiaJumpFloor(a.x,a.y,true)||![hp,energy,qi].every(Number.isFinite))return null;
 const base=createStockGuard({...a,hp,energy,qi,energyCooldown,energyOverLoad},{energy,profile:G});
 return seal({...a,...base,vec2X:a.vec2X??0,guardCache:a.guardCache??0,justDefenseFrames:a.guardGrace??0,phase:"guard"});
}
export function stepStockRukiaShikaiGuard(a,held={}, {animation=false,enabled=true,camera,speedPlus=.5,hp=a.hp}={}){
 if(!owned.has(a))throw TypeError("Expected signed transformed guard");
 const x=constrainStagePosition(stage,{...a,isFighter:true},camera).x+(a.vecX+a.vec2X)*speedPlus;
 let s={...a,x,hp,vecX:decay(a.vecX,(a.dampingX??0)*speedPlus/.5),vec2X:decay(a.vec2X,.9*speedPlus/.5)},events=[];
 const before=s.pose,wasActive=s.defenseActive;
 s=pollStockGuard(s,held,{enabled});
 if(s.pose==="guard"&&before!=="guard")events.push(ev("shikai-guard-enter",{frame:s.frame}));
 const oldFrame=s.frame;
 if(animation){
  s=stepStockGuardAnimation(s,held,{enabled});
  const cacheFrame=s.pose===before||s.pose==="guard"?s.frame:oldFrame;
  const k=cacheFrame===932?4:cacheFrame-926;if(k>=0&&k<=4)s.guardCache|=1<<k;
 }
 const index=s.frame===932?4:s.frame-926;
 s.bodyWarm=s.pose!=="idle"&&(index>=0&&index<=4&&!!(s.guardCache&(1<<index)));
 if(!wasActive&&s.defenseActive)events.push(ev("shikai-guard-active",{frame:s.frame}));
 if(s.pose==="guard-recovery"&&before!=="guard-recovery")events.push(ev("shikai-guard-recovery",{frame:s.frame}));
 if(s.pose==="idle")events.push(ev("shikai-guard-idle",{frame:1,callbackFrame:932}));
 s.phase=s.pose;s.allowBeHit=s.canBeHit;
 return f({state:seal(s),events:f(events)});
}
export function pushStockRukiaShikaiGuard(s,push){return isStockRukiaShikaiGuard(s)&&isStockRukiaPushForOwner(push,s)?seal({...s,x:push.xA}):null;}
export const isStockRukiaShikaiGuardContact=(c,v)=>contacts.has(c)&&(v===undefined||contacts.get(c)===v);
export function resolveStockRukiaShikaiGuardContact(a,v,{animation=false}={}){
 if(!ownsStockGuardNarutoJ1(a)||!animation||!a.j1Active||![132,133].includes(a.frame)||!isStockRukiaShikaiGuard(v)||!v.bodyWarm||!v.canBeHit||v.hitGap!==0||v.hp<0||v.energy<0)return null;
 const attackRect=f(stockSecondJWorldRect(readStockFirstJFrame("naruto",a.frame).attack,a)),bodyRect=f(stockSecondJWorldRect(G.body,v)),hitRect=stockSecondJIntersection(attackRect,bodyRect);
 if(!hitRect)return null;
 const block=v.defenseActive&&!stockGuardRearHit(v,a),broken=block&&v.energy<4,kind=broken?"break":block?"block":"hit",damage=broken?3:block?1:20;
 if(v.hp<=damage&&!isStockRukiaMode40ShikaiGuardPair(a,v))return null;
 const c=f({kind,sourceActor:737,targetActor:952,sourceFrame:a.frame,targetFrame:v.frame,victimFrame:v.frame,hitVO:N.hitVO,hitType:2,rawDamage:20,
  attackRect,bodyRect,hitRect,hitCenter:f({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hpBefore:v.hp,hpAfter:Math.max(0,v.hp-damage),hpLost:Math.min(v.hp,damage),
  attackerQiGain:3.4,victimQiGain:1.6,effect:block?guardFx:N.effect,effectFacing:a.facing,attackerSeat:2,targetSeat:1,
  ...(block?{guardFx,chip:1,energyBefore:v.energy,energyCost:4,energyAfter:Math.max(0,v.energy-4),holdAnimation:broken?42:5,hitGap:4,vectorX:(broken?5:2)*a.facing,dampingX:broken?.1:1,
    ...(broken?{extraChip:2,breakFx:f({effectClass:"XG_mfdjx",symbolId:679,soundClass:"snd_mfdjx",soundId:6,blendMode:"add",freezeMs:500,shakeX:6,shakeMs:400,facing:v.facing})}:{} )}:{}),
  hurtVelocity:f({x:(broken?5:2)*a.facing,y:0})});
 contacts.set(c,v);return c;
}
export function applyStockRukiaShikaiGuardContact(v,c){
 if(!isStockRukiaShikaiGuardContact(c,v)||used.has(c)||c.kind!=="block")return null;
 used.add(c);const s=applyStockGuardContact(v,c);return s?seal({...s,allowBeHit:s.canBeHit}):null;
}
