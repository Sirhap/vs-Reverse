// Original Kenshin #618 F156, F158 speed12*0.5 and damping0.6, F164 grants J2/W+I.
// Existing walk pays before entry; new F158 movement pays on the next world.
import {hasJumpLandingAttack} from "./jump-preview-state.mjs";
import {STOCK_WALK_SPEED_PLUS} from "./stock-walk.mjs";
import {isOriginalKenshinFirstJ,isOriginalKenshinChain,isOriginalKenshinDownJ,isOriginalKenshinUpJ,isOriginalKenshinGroundU,isOriginalKenshinDownU} from "./original-stock-kenshin.mjs";
import {hasKenshinDefenseGrant} from "./stock-kenshin-defense.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
const F=Object.freeze,live=new WeakSet(),own=s=>{live.add(s);return F(s);};
const hit=F({id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const k2=F({id:"k2",power:30,hitType:1,hitx:3,hity:0,hurtTime:400,hurtType:0,isBreakDef:false});
const k3=F({id:"k3",power:60,hitType:6,hitx:8,hity:-8,hurtTime:600,hurtType:0,isBreakDef:false});
const kj1=F({id:"kj1",power:50,hitType:1,hitx:-1,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const kj21=F({id:"kj21",power:100,hitType:6,hitx:2,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const kj2=F({id:"kj2",power:80,hitType:3,hitx:1,hity:0,hurtTime:500,hurtType:0,isBreakDef:true});
const zh1=F({id:"zh1",power:40,hitType:4,hitx:10,hity:0,hurtTime:300,hurtType:0,isBreakDef:false});
const zh2=F({id:"zh2",power:15,hitType:1,hitx:3,hity:0,hurtTime:600,hurtType:0,isBreakDef:false});
const duClocks=new WeakMap(),duClock=(s,pack)=>{duClocks.set(s,pack);return own(s);};
export const isKenshinDownUClock=(s,pack)=>isOriginalKenshinDownU(pack)&&duClocks.get(s)===pack;
const uClocks=new WeakMap(),uClock=(s,pack)=>{uClocks.set(s,pack);return own(s);};
export const isKenshinGroundUClock=(s,pack)=>isOriginalKenshinGroundU(pack)&&uClocks.get(s)===pack;
const upClocks=new WeakMap(),upClock=(s,pack)=>{upClocks.set(s,pack);return own(s);};
export const isKenshinUpJClock=(s,pack)=>isOriginalKenshinUpJ(pack)&&upClocks.get(s)===pack;
const downClocks=new WeakMap(),downClock=(s,pack)=>{downClocks.set(s,pack);return own(s);};
export const isKenshinDownJClock=(s,pack)=>isOriginalKenshinDownJ(pack)&&downClocks.get(s)===pack;
const chainClocks=new WeakMap(),chain=(s,pack)=>{chainClocks.set(s,pack);return own(s);};
// A live signed root, not merely a numeric attack-state or arbitrary label,
 // authorizes floor ghost cancellation while the original controller permits it.
export const ownsKenshinGroundAction=(e,a)=>{
 const s=a?.candidateJ;
 return a?.active==="candidate-j"&&a.frame===s?.frame&&a.actionLabel===s.actionLabel&&(
  s.actionLabel==="砍1"&&isOriginalKenshinFirstJ(e?.firstJ)&&live.has(s)||
  isOriginalKenshinChain(e?.kenshinChain)&&chainClocks.get(s)===e.kenshinChain||
  isKenshinDownJClock(s,e?.kenshinDownJ)||isKenshinUpJClock(s,e?.kenshinUpJ)||
  isKenshinGroundUClock(s,e?.kenshinGroundU)||isKenshinDownUClock(s,e?.kenshinDownU));
};
export const hasKenshinEarlyWankaiGrant=(s,pack)=>isOriginalKenshinFirstJ(pack)&&live.has(s)&&s.actionLabel==="砍1"&&[156,157].includes(s.frame);
export const hasKenshinUpperBishaGrant=(s,pack)=>isOriginalKenshinFirstJ(pack)&&live.has(s)&&s.actionLabel==="砍1"&&s.frame>=164&&s.frame<168;
export const hasKenshinNeutralBishaGrant=(s,pack)=>isOriginalKenshinChain(pack)&&chainClocks.get(s)===pack&&s.actionLabel==="砍2"&&s.frame>=180&&s.frame<186;
export const hasKenshinJ3UpUGrant=(s,pack)=>isOriginalKenshinChain(pack)&&chainClocks.get(s)===pack&&s.actionLabel==="砍3"&&s.frame>=203&&s.frame<=210;
const neutral=i=>![ "up","down","guard","catch","jump","super","assist"].some(k=>i?.[k]);
const attack=i=>i?.attack===true&&neutral(i); // native ordinary J precedes neutral U and L
export function enterKenshinFirstJ(a,input,{alive,grounded,enabled=true,preempted=false,fromWalk=false,fromLanding=false,actorSnapshot,roleEntry,mode}={}){
 const move=actorSnapshot?.move;
 const landing=fromLanding&&hasJumpLandingAttack(move)&&move.actor.id==="kenshin"&&a?.pose==="jump"&&
  !a.inAir&&a.vecX===0&&a.frame===move.actor.frame&&a.facing===move.actor.facing&&a.x===move.actor.x&&a.y===move.actor.y;
 const fromGuard=mode===40&&hasKenshinDefenseGrant(roleEntry,actorSnapshot)&&a?.pose===actorSnapshot.pose&&a.frame===actorSnapshot.frame&&a.facing===actorSnapshot.facing;
 const lower=fromGuard||a?.pose==="idle"&&a.frame===1&&!a.vecX;
 // Source floor poll: upper J, lower J, upper U (earlier lane), lower U,
 // ordinary J, ordinary U. Only ordinary J vetoes K; horizontal keys do not.
 const up=mode===40&&!landing&&!fromGuard&&isOriginalKenshinUpJ(roleEntry?.kenshinUpJ)&&input.attack===true&&input.up&&!input.super;
 const dj=mode===40&&!landing&&!up&&isOriginalKenshinDownJ(roleEntry?.kenshinDownJ)&&input.attack===true&&input.down&&!input.super&&lower;
 const du=mode===40&&!landing&&!up&&!dj&&isOriginalKenshinDownU(roleEntry?.kenshinDownU)&&input.skill===true&&input.down&&(!input.up||fromGuard)&&!input.super&&lower;
 const u=mode===40&&!landing&&isOriginalKenshinGroundU(roleEntry?.kenshinGroundU)&&input.skill===true&&!attack(input)&&!input.up&&!input.down&&!input.super;
 const pressed=dj||du||u||up|| (landing?input?.attack===true&&!input.up&&!input.down&&!input.jump:attack(input));
 if(!enabled||preempted||alive!==true||grounded!==true||!pressed||a?.id!=="kenshin"||
   a.actorSymbol!=null&&a.actorSymbol!==618||![1,-1].includes(a.facing)||a.vecY!==0||![a.x,a.y].every(Number.isFinite)||
   !((dj||du)&&fromGuard||landing||a.pose==="idle"&&a.frame===1&&a.vecX===0||fromWalk&&a.pose==="walk"&&Number.isInteger(a.frame)&&a.frame>=10&&a.frame<=20&&a.vecX===12*a.facing))return null;
 const seed={id:"kenshin",actorSymbol:618,pose:"attack",actionLabel:dj?"砍技1":du?"招2":u?"招1":up?"砍技2":"砍1",actionState:dj||du||u||up?11:10,frame:dj?221:du?376:u?316:up?274:156,x:a.x,y:a.y,facing:a.facing,vecX:0,vecY:0,dampingX:0,soundFrame:null};
 return dj?downClock({...seed,shadow:false,checkArmed:false,qiDelta:0,earlyFrom:null,dashCue:false},roleEntry.kenshinDownJ):du?duClock(seed,roleEntry.kenshinDownU):u?uClock(seed,roleEntry.kenshinGroundU):up?upClock(seed,roleEntry.kenshinUpJ):own(seed);
}
const startJ3=(s,x,chainPack)=>chain({...s,x,frame:194,pose:"attack",actionLabel:"砍3",actionState:10,
 vecX:9.6*s.facing,dampingX:.96,soundFrame:null,shine:false,qiDelta:0,shadow:false,checkArmed:false,dashCue:false},chainPack);
const bounds=r=>({left:r.x,top:r.y,right:r.x+r.width,bottom:r.y+r.height});
function stepDownJ(s,x,vecX,{animation,input,chainPack,downPack,targetBody}){
 if(!isKenshinDownJClock(s,downPack))throw Error("Expected signed Kenshin down J clock");
 const marker=s.checkArmed&&downPack.checkerArea(s.frame,x,s.y,s.facing);
 // FighterMcCtrler.renderCheckTargetHit runs on world ticks, before
 // animation. This is a geometric action gate, never a HitVO.
 if(marker&&targetBody&&stockSecondJIntersection(bounds(marker),bounds(targetBody)))
  return downClock({...s,x,frame:234,actionLabel:"砍技12",vecX:9.6*s.facing,dampingX:.96,checkArmed:false,shadow:false,
    earlyFrom:s.frame,soundFrame:234,qiDelta:0,dashCue:false,shine:false},downPack);
 if(s.frame>=245&&s.frame<255&&isOriginalKenshinChain(chainPack)&&attack(input))return startJ3(s,x,chainPack);
 const frame=s.frame+Number(animation);
 if(frame===260)return F({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,
   checkArmed:false,shadow:false,dashCue:false,soundFrame:null,qiDelta:0,shine:false});
 const launch=animation&&frame===223,follow=animation&&frame===234;
 return downClock({...s,x,frame,actionLabel:frame>=234?"砍技12":"砍技1",actionState:frame>=255?40:11,
  vecX:launch?16.8*s.facing:follow?9.6*s.facing:vecX,dampingX:launch?0:follow?.96:s.dampingX,
  checkArmed:launch||s.checkArmed&&frame<=234,shadow:launch||s.shadow&&frame<235,dashCue:launch,
  qiDelta:animation&&frame===222?10:0,soundFrame:animation&&[222,223,234].includes(frame)?frame:null,
  shine:animation&&frame===235},downPack);
}
function stepUpJ(s,x,{animation,upPack}){
 if(!isKenshinUpJClock(s,upPack))throw Error("Expected signed Kenshin up J clock");
 const frame=s.frame+Number(animation);
 if(frame===309)return F({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,qiDelta:0,shine:false,shineColor:null});
 return upClock({...s,x,frame,actionState:frame>=300?40:11,qiDelta:animation&&frame===275?10:0,
  soundFrame:animation&&[287,289,298].includes(frame)?frame:null,shine:animation&&[289,290].includes(frame),shineColor:frame===289?0xffffff:5944782},upPack);
}
function stepGroundU(s,x,vecX,{animation,uPack}){
 if(!isKenshinGroundUClock(s,uPack))throw Error("Expected signed Kenshin ground U clock");
 const frame=s.frame+Number(animation);
 if(frame===356)return F({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,soundFrame:null,qiDelta:0});
 // Two source StartSound commands at F316. Entry may share the F317 animation tick.
 const launch=animation&&frame===317;
 return uClock({...s,x,frame,actionState:frame>=336?40:11,vecX:launch?4.8*s.facing:vecX,dampingX:launch?.48:s.dampingX,
  qiDelta:launch?5:0,soundFrame:s.cueFired?null:316,cueFired:true},uPack);
}
function stepDownU(s,x,{animation,downUPack}){
 if(!isKenshinDownUClock(s,downUPack))throw Error("Expected signed Kenshin down U clock");
 const frame=s.frame+Number(animation);
 if(frame===439)return F({...s,x,frame:1,pose:"idle",actionState:0,actionLabel:"站立",soundFrame:null,qiDelta:0});
 return duClock({...s,x,frame,actionState:frame>=425?40:11,qiDelta:animation&&frame===377?10:0,
  soundFrame:animation&&frame===386?386:null},downUPack);
}
export function stepKenshinFirstJ(s,{worldRan=true,animation=false,constrainedX=s.x,input={},chainPack=null,downPack=null,upPack=null,uPack=null,downUPack=null,targetBody=null}={}){
 if(!live.has(s))throw Error("Expected original Kenshin #618 first strike");
 if(!worldRan)return s;if(!Number.isFinite(constrainedX))throw Error("Invalid stage clamp");
 const j2=s.actionLabel==="砍2",j3=s.actionLabel==="砍3",later=j2||j3;
 if(later&&(!isOriginalKenshinChain(chainPack)||chainClocks.get(s)!==chainPack))throw Error("Expected original Kenshin chain clock");
 const x=constrainedX+s.vecX*STOCK_WALK_SPEED_PLUS,vecX=Math.sign(s.vecX)*Math.max(0,Math.abs(s.vecX)-s.dampingX);
 if(s.actionLabel==="招2")return stepDownU(s,x,{animation,downUPack});
 if(s.actionLabel==="招1")return stepGroundU(s,x,vecX,{animation,uPack});
 if(s.actionLabel==="砍技2")return stepUpJ(s,x,{animation,upPack});
 if(s.actionLabel==="砍技1"||s.actionLabel==="砍技12")return stepDownJ(s,x,vecX,{animation,input,chainPack,downPack,targetBody});
 if(j2&&s.frame>=180&&s.frame<186&&isOriginalKenshinDownJ(downPack)&&input.attack&&input.down&&!input.super)
  return downClock({...s,x,frame:221,actionLabel:"砍技1",actionState:11,vecX:0,dampingX:0,soundFrame:null,shine:false,
    shadow:false,checkArmed:false,dashCue:false,qiDelta:0,earlyFrom:null},downPack);
 const canFollow=!j3&&(j2?s.frame>=180&&s.frame<186:s.frame>=164&&s.frame<168);
 if(canFollow&&isOriginalKenshinChain(chainPack)&&attack(input))
  return j2?startJ3(s,x,chainPack):chain({...s,x,frame:174,pose:"attack",actionLabel:"砍2",actionState:10,
    vecX:0,dampingX:0,soundFrame:null,shine:false},chainPack);
 const frame=s.frame+Number(animation);
 if(frame===(j3?219:j2?192:171))return F({...s,x,frame:1,pose:"idle",actionLabel:"站立",actionState:0,vecX:0,vecY:0,dampingX:0,soundFrame:null,shine:false});
 const launch=animation&&frame===(j2?175:158)&&!j3,close=j3?211:j2?186:168;
 const n={...s,x,frame,actionState:frame>=close?40:10,vecX:launch?(j2?9.6:6)*s.facing:vecX,dampingX:launch?(j2?.96:.6):s.dampingX,
  soundFrame:animation&&[160,175,195,198].includes(frame)?frame:null,shine:animation&&frame===197};
 return later?chain(n,chainPack):own(n);
}
export function readKenshinFirstJHitVO(pack,s){
 if(!live.has(s))return null;
 if(isKenshinDownUClock(s,pack))return s.frame>=386&&s.frame<=424?zh2:null;
 if(isKenshinGroundUClock(s,pack))return s.frame>=324&&s.frame<=335?zh1:null;
 if(isKenshinUpJClock(s,pack))return [289,290].includes(s.frame)?kj21:[298,299].includes(s.frame)?kj2:null;
 if(isKenshinDownJClock(s,pack))return s.actionLabel==="砍技12"&&s.frame>=235&&s.frame<=244?kj1:null;
 if(isOriginalKenshinFirstJ(pack)&&s.actionLabel==="砍1")return hit;
 if(isOriginalKenshinChain(pack)&&chainClocks.get(s)===pack)return s.actionLabel==="砍2"?k2:s.actionLabel==="砍3"?k3:null;
 return null;
}
export function sampleKenshinFirstJContact(pack,s,target,{animationTick,opposingPair}={}){
 const symbol={ichigo:642,naruto:737}[target?.id];
 const hitVO=readKenshinFirstJHitVO(pack,s);
 if(!hitVO||animationTick!==true||opposingPair!==true||!symbol||target.actorSymbol!==symbol||!target.alive||
  !target.grounded||target.frame!==1||target.cachedBodyFrame!==1||target.actionState!==0||target.canBeHit===false||(target.hitGap??0)!==0)return null;
 const m=pack.attackArea(s.frame,s.x,s.y,s.facing),t=stockSecondJWorldRect(readStockFirstJFrame(target.id,1).body,target);
 const rect=m&&stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},t);
 return rect?F({frame:s.frame,rect,hitVO}):null;
}
