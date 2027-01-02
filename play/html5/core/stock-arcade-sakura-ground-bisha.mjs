// Original #629 ordinary I: source checker is non-damaging and may only
// branch on a real opposing body. The damaging branch is a separate gate.
import {isOriginalSakuraGroundBisha} from "./original-stock-sakura-ground-bisha.mjs";
import {stockSecondJIntersection} from "./stock-second-j.mjs";
import {stockHitWallRecoil,stockGuardRearHit} from "./stock-guard.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
const f=Object.freeze,owned=new WeakMap(),own=(p,s)=>{owned.set(s,p);return f(s);};
const damp=(n,d)=>Math.sign(n)*Math.max(0,Math.abs(n)-d);
export const ownsSakuraGroundBisha=(p,s)=>isOriginalSakuraGroundBisha(p)&&owned.get(s)===p;
export function beginSakuraGroundBisha(pack,a,command,{enabled=false,animation=false,x=a?.x,speedPlus=.5}={}){
 if(!enabled||!isOriginalSakuraGroundBisha(pack)||command?.action!=="bisha"||a?.id!=="sakura"||a.actorSymbol!==629||a.slot!=="p2"||!a.alive||a.inAir||!a.grounded||!a.isTouchBottom||
  a.active!=="move"||a.actionState!==0||a.cachedBodyFrame!==a.frame||!(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=23)||
  ![a.x,a.y,a.qi,x,speedPlus].every(Number.isFinite)||a.qi<100||speedPlus<=0||![1,-1].includes(a.facing))return null;
 return own(pack,{frame:animation?557:556,pose:"bisha",actionState:12,actionLabel:"必杀",x:x+((a.vecX??0)+(a.vec2X??0))*speedPlus,y:a.y,
  facing:a.facing,qi:a.qi-100,casterOnly:false,checker:false,branch:false,vecX:0,vecY:0,dampingX:0,dampingY:0,vec2X:damp(a.vec2X??0,(a.damping2X??.9)*speedPlus/.5),
  damping2X:a.damping2X??0,bodyWarm:animation,events:f([])});
}
export function stepSakuraGroundBisha(pack,s,{worldRan=true,animation=false,paused=false,x=s?.x,speedPlus=.5,targetBody=null,vec2X=s?.vec2X,damping2X=s?.damping2X}={}){
 if(!ownsSakuraGroundBisha(pack,s)||s.frame<556||s.frame>=632)return null;
 if(paused||!worldRan&&!s.casterOnly)return s;
 if(![x,speedPlus,vec2X,damping2X].every(Number.isFinite)||speedPlus<=0)return null;
 const n={...s,bodyWarm:s.bodyWarm,events:[],branch:false};
 if(!s.casterOnly){
  n.x=x+(s.vecX+vec2X)*speedPlus;n.vecX=damp(s.vecX,s.dampingX*speedPlus/.5);n.vec2X=damp(vec2X,damping2X*speedPlus/.5);n.damping2X=damping2X;
  if(s.checker&&targetBody&&stockSecondJIntersection(pack.marker(n,"checker"),targetBody)){
   // FighterMcCtrler.doAction stops primary velocity, clears old grant,
   // and jumps to the original 必杀2. No HP debit on this scanner.
   Object.assign(n,{frame:603,actionLabel:"必杀2",vecX:0,dampingX:0,checker:false,branch:true,bodyWarm:false});
   n.events.push("checker","shine-white");
   return own(pack,{...n,events:f(n.events)});
  }
 }
 if(animation){
  const frame=++n.frame;n.bodyWarm=true;
  if(frame===560){n.casterOnly=true;n.events.push("cinema-start");}
  if(frame===583){n.casterOnly=false;n.events.push("cinema-end");}
  if(frame===588){n.checker=true;n.vecX=18*n.facing;n.dampingX=.6;n.events.push("cue-58");}
  if(frame===593){n.checker=false;n.actionState=40;}
  if(frame===605)n.events.push("shine-pink");
  if(frame===615)n.events.push("cue-250");
  if(frame===616){n.vecX=-12*n.facing;n.dampingX=.6;}
  if(frame===600||frame===632){Object.assign(n,{frame:1,pose:"idle",actionState:0,actionLabel:"站立",vecX:0,dampingX:0,checker:false,bodyWarm:false});}
 }
 n.events=f(n.events);return own(pack,n);
}

const BS1=f({id:"bs1",power:30,hitType:4,hitx:0,hity:0,hurtTime:500,hurtType:0,isBreakDef:false});
const BS=f({id:"bs",power:200,hitType:5,hitx:10,hity:-4,hurtTime:0,hurtType:1,isBreakDef:true});
export function readSakuraBishaHit(pack,s,{animation=false,targetBody=null}={}){
 if(!ownsSakuraGroundBisha(pack,s)||!s.bodyWarm||s.casterOnly||!animation||!targetBody||s.actionLabel!=="必杀2")return null;
 const hitVO=s.frame>=603&&s.frame<=615?BS1:s.frame>=616&&s.frame<=619?BS:null;
 if(!hitVO)return null;
 const rect=stockSecondJIntersection(pack.marker(s,hitVO.id),targetBody);
 return rect?f({hitVO,rect,frame:s.frame}):null;
}
// Source state/damage arithmetic, not a permission to apply unsupported
// guard/steel/death paths. The host owns exact actor and sampled geometry.
export function readSakuraBishaContactOutcome(owner,victim,vo,{hpLocked=false}={}){
 // The separately signed corpse lane has no HP debit but the same source
 // HitVO arithmetic. No general contact admission is conferred here.
 if(![BS1,BS].includes(vo)||!Number.isFinite(victim.hp)||!Number.isFinite(victim.energy)||victim.energy<0||![1,-1].includes(owner.facing)||
    (hpLocked?(victim.alive!==false||victim.hp!==0||victim.allowLoseHP!==false||victim.active!=="zhao3-hurt"||victim.actionState!==21):(!victim.alive||victim.hp<=0)))return null;
 const recoil=stockHitWallRecoil(owner,victim,vo),victimQi=vo.power*.08;
 const guarded=victim.active==="guard"&&victim.defenseActive===true&&!stockGuardRearHit(victim,owner);
 if(guarded){
  const chip=vo.power*.05,energyCost=vo.isBreakDef?90:Math.min(50,Math.trunc(vo.power/5)),broken=victim.energy<energyCost;
  const extraChip=broken?vo.power*.1:0;
  return f({kind:broken?"break":"block",chip,extraChip,energyCost,hpAfter:Math.max(0,victim.hp-chip-extraChip),firstChipFatal:victim.hp<=chip,
   energyAfter:Math.max(0,victim.energy-energyCost),hold:broken?42:vo.hurtType?10:6,gap:broken&&vo.hurtType?10:!broken&&vo.hurtType?8:4,
   freeze:broken?30:stockHitEffectFreezeFrames(vo.hitType),victimQi,ownerQi:0,recoil});
 }
 const y=vo.hity-(victim.inAir&&vo.hity<=0?3:!victim.inAir&&vo.hity<0?6:0);
 return f({kind:"hit",hpAfter:Math.max(0,victim.hp-vo.power),victimQi,ownerQi:0,freeze:stockHitEffectFreezeFrames(vo.hitType),recoil,
  hurtVelocity:f({x:vo.hitx*owner.facing,y}),gap:4,hold:vo.hurtType?15:18});
}
