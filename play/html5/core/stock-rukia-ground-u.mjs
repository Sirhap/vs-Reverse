import {stockRukiaGroundUGuardWallRecoil} from "./stock-rukia-ground-u-contact.mjs";
// Canonical #499 neutral ground U 招1, authored stationary motion only.
// Diagnostic entries retain their target proofs. The live floor entry needs
// only a real walk owner. No contact resolver, projectile or directional skill.
import {readStockRukiaWalkBody} from "./stock-rukia-walk.mjs";
import {STOCK_RUKIA_J1,isStockRukiaJ1FromSpawn,stepStockRukiaJ1} from "./stock-rukia-j1.mjs";
import {STOCK_RUKIA_J3,isStockRukiaJ3FromSpawn,stepStockRukiaJ3} from "./stock-rukia-j3.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isStockNarutoAirUHeavyDownState} from "./stock-naruto-air-u-heavy-down.mjs";

const marker=(scale,x)=>Object.freeze({x:(x-11)/20,y:-669/20,width:1319*scale/65536/20,height:810*17284/65536/20});
export const STOCK_RUKIA_GROUND_U=Object.freeze({
  actorSymbol:499,entry:337,last:367,idleCallback:368,end:349,actionLabel:"招1",
  qiFrame:338,qiGain:5,shineFrame:341,shineColor:0x2ab3fb,shineAlpha:.2,
  swing1:Object.freeze({frame:339,soundId:77}),
  swing2:Object.freeze({frame:341,soundId:82,inPoint44100:2800}),
  marker:Object.freeze({341:marker(71971,541),342:marker(103958,548),343:marker(148775,556),
    344:marker(179240,563),345:marker(238180,574)}),
});
const U=STOCK_RUKIA_GROUND_U,owners=new WeakSet(),receipts=new WeakMap();
const targetBirth=Object.freeze({fighterId:"naruto",actorSymbol:737,frame:1,
  x:XIANSHI_STAGE.p2pos.x,y:XIANSHI_STAGE.playerBottom,facing:-1});
const fixedNaruto=stockSecondJWorldRect(readStockFirstJFrame("naruto",1).body,targetBirth);
const unsupported=["left","right","up","down","jump","attack","dash","super","assist"];
const ev=(type,data={})=>Object.freeze({type,...data});
export const isStockRukiaGroundUState=s=>owners.has(s);
export const isStockRukiaGroundUReceipt=r=>receipts.has(r);
export const isStockRukiaPracticeGroundUMotion=(a,r)=>a?.proof==="practice-floor"&&receipts.get(r)===a;

function far(actor){
  return Object.values(U.marker).every(rect=>!stockSecondJIntersection(stockSecondJWorldRect(rect,actor),fixedNaruto));
}
function cleanSpawnChain(actor,firstOverlapFrame){
  return Object.entries(U.marker).every(([frame,rect])=>
    Boolean(stockSecondJIntersection(stockSecondJWorldRect(rect,actor),fixedNaruto))===(Number(frame)>=firstOverlapFrame));
}
function finish(s,events){
  const state=Object.freeze(s);owners.add(state);
  const receipt=Object.freeze({type:"stock-rukia-ground-u-motion",tick:s.tick,sourceFrame:s.frame,
    phase:s.phase,proof:s.proof,targetBirth:s.targetBirth,
    x:s.x,y:s.y,facing:s.facing,vecX:0,vecY:0,actionState:s.actionState,qi:s.qi,
    ...(s.grantFrame!==undefined?{grantFrame:s.grantFrame,chainEntrySpend:s.chainEntrySpend}:{}),
    ...(s.chainOrigin?{chainOrigin:s.chainOrigin}:{}),...(s.linkOrigin?{linkOrigin:s.linkOrigin}:{}),events:Object.freeze(events)});
  receipts.set(receipt,state);
  return Object.freeze({state,receipt});
}

/** Intentionally settled idle only; mixed J+U is not a neutral U shortcut.
 * Native renderFloorAction consumes an admitted J before checking zhao1. */
function enter(walk,held,proof,{
  enabled=true,grounded=true,preempted=false,qi=0,animation=false,
}={}){
  if(!enabled||!grounded||preempted||held.skill!==true||unsupported.some(key=>held[key])||
     walk?.pose!=="idle"||walk.frame!==1||walk.vecX!==0||walk.y!==XIANSHI_STAGE.playerBottom||
     !Number.isFinite(qi)||qi<0||qi>300)return null;
  try{readStockRukiaWalkBody(walk);}catch{return null;}
  if(proof==="far"){
    if(!far(walk))return null;
  }else if(proof==="from-spawn"&&(walk.x!==XIANSHI_STAGE.p1pos.x||walk.facing!==1||!Number.isInteger(walk.idleFacingTicks)||
           walk.idleFacingTicks<=0||walk.idleFacingTicks>5))return null;
  let s={id:"rukia",fighterId:"rukia",actorSymbol:499,phase:"ground-u",pose:"ground-u",
    frame:U.entry,actionLabel:U.actionLabel,actionState:11,proof,...(proof!=="practice-floor"?{targetBirth}:{}),x:walk.x,y:walk.y,facing:walk.facing,
    vecX:0,vecY:0,qi,tick:walk.tick+1};
  const events=[ev("ground-u-request",{frame:U.entry})];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

export function enterStockRukiaGroundU(walk,held={},options={}){
  return enter(walk,held,"far",options);
}

/** Independently owned floor motion for the live two-seat match. No birth
 * target, assumed overlap frame, or positional proof from a diagnostic. */
export function enterStockRukiaPracticeGroundU(walk,held={},options={}){
  return enter(walk,held,"practice-floor",options);
}

/** Fixed from-spawn motion provenance, not an assertion of impact. A cold
 * new idle does not become a warmed genuine original idle by copying props. */
export function enterStockRukiaGroundUFromSpawn(walk,held={},options={}){
  return enter(walk,held,"from-spawn",options);
}

/** Exact live post-Air-J→Air-U practice stance. The target must still be
 * the owned completed heavy reaction, not a copied ready-made opponent. */
export function enterStockRukiaGroundUAfterAirLinks(walk,held={},{
  enabled=true,grounded=true,preempted=false,qi=0,animation=false,target,tick=0,
}={}){
  if(!enabled||!grounded||preempted||held.skill!==true||unsupported.some(key=>held[key])||
     !Number.isFinite(qi)||qi<0||qi>300||!Number.isSafeInteger(tick)||tick<0||
     walk?.pose!=="idle"||walk.frame!==1||walk.vecX!==0||walk.x!==546.35||
     walk.y!==XIANSHI_STAGE.playerBottom||walk.facing!==1||
     !isStockNarutoAirUHeavyDownState(target)||target.phase!=="idle"||target.justHurtResume||
     target.x!==659.35||target.y!==walk.y||target.facing!==-1||target.hp!==840||
     target.inAir||!target.alive||!target.canBeHit||target.hitGap!==0||target.cachedBodyFrame!==1||
     target.vecX!==0||target.vecY!==0)return null;
  try{readStockRukiaWalkBody(walk);}catch{return null;}
  const targetBirth=Object.freeze({fighterId:"naruto",actorSymbol:737,frame:1,x:target.x,y:target.y,facing:target.facing});
  const body=stockSecondJWorldRect(readStockFirstJFrame("naruto",1).body,targetBirth);
  const firstOverlapFrame=Number(Object.keys(U.marker).find(frame=>
    stockSecondJIntersection(stockSecondJWorldRect(U.marker[frame],walk),body)));
  if(firstOverlapFrame!==342)return null;
  const linkOrigin=Object.freeze({target,attackerX:walk.x,targetX:target.x,targetY:target.y,targetFacing:target.facing,
    targetHp:target.hp,firstOverlapFrame});
  let s={id:"rukia",fighterId:"rukia",actorSymbol:499,phase:"ground-u",pose:"ground-u",frame:U.entry,
    actionLabel:U.actionLabel,actionState:11,proof:"after-air-links",targetBirth,linkOrigin,x:walk.x,y:walk.y,
    facing:walk.facing,vecX:0,vecY:0,dampingX:0,qi,tick:tick+1};
  const events=[ev("ground-u-request",{frame:U.entry})];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

/** Floor action dispatch reads the previously committed J1/J3 grant, after
 * spending the old vector. J has priority over U on this same world. */
function enterAfterJ(prior,held,proof,{
  enabled=true,grounded=true,preempted=false,qi=0,animation=false,constrainedX,tick=0,
}={}){
  const live=proof==="practice-floor",spawnChain=proof==="from-spawn-j3"||proof==="from-spawn-j1";
  const third=live?prior?.actionLabel===STOCK_RUKIA_J3.label:proof==="from-spawn-j3";
  const {grant,end}=third?{grant:STOCK_RUKIA_J3.grantZhao1,end:STOCK_RUKIA_J3.end}:STOCK_RUKIA_J1;
  if(!enabled||!grounded||preempted||held.skill!==true||unsupported.some(key=>held[key])||
     !Number.isFinite(qi)||qi<0||qi>300||!Number.isSafeInteger(tick)||tick<0||
     prior?.grounded!==true||prior.alive!==true||prior.y!==XIANSHI_STAGE.playerBottom||
     prior.frame<grant||prior.frame>=end||
     prior.actionGrants?.zhao1!==U.actionLabel)return null;
  const hasOrigin=third?isStockRukiaJ3FromSpawn:isStockRukiaJ1FromSpawn;
  if(spawnChain&&(!hasOrigin(prior)||(constrainedX!==undefined&&constrainedX!==prior.x)))return null;
  let spent;
  try{spent=(third?stepStockRukiaJ3:stepStockRukiaJ1)(prior,{constrainedX});}catch{return null;}
  const firstOverlapFrame=third?344:345;
  if(!live&&!(spawnChain?cleanSpawnChain(spent,firstOverlapFrame):far(spent)))return null;
  const grantFrame=prior.frame,chainEntrySpend=spent.x-(constrainedX??prior.x);
  const chainOrigin=spawnChain?Object.freeze({birthX:XIANSHI_STAGE.p1pos.x,birthY:XIANSHI_STAGE.playerBottom,
    birthFacing:1,grantFrame,priorX:prior.x,postSpendX:spent.x,chainEntrySpend,...(third?{firstOverlapFrame}:{})}):null;
  let s={id:"rukia",fighterId:"rukia",actorSymbol:499,phase:"ground-u",pose:"ground-u",
    frame:U.entry,actionLabel:U.actionLabel,actionState:11,proof,...(live?{}:{targetBirth}),
    x:spent.x,y:spent.y,facing:spent.facing,vecX:0,vecY:0,dampingX:0,qi,tick:tick+1,
    grantFrame,chainEntrySpend,...(chainOrigin?{chainOrigin}:{})};
  const events=[ev("ground-u-request",{frame:U.entry,grantFrame,priorFrame:grantFrame,chainEntrySpend,...(live?{fromChain:third?"j3":"j1"}:{})})];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

/** Poll the committed source grant, then spend the outgoing action's old
 * vector once. J wins if an attack grant exists; J3 has no such grant. */
export function enterStockRukiaPracticeGroundUFromJ(prior,held={},options={}){
  if(held.attack&&prior?.actionGrants?.attack)return null;
  return enterAfterJ(prior,{...held,attack:false},"practice-floor",options);
}

export function enterStockRukiaGroundUFromJ1(j1,held={},options={}){
  return enterAfterJ(j1,held,"far-j1",options);
}

export function enterStockRukiaGroundUFromSpawnJ1(j1,held={},options={}){
  return enterAfterJ(j1,held,"from-spawn-j1",options);
}

export function enterStockRukiaGroundUFromSpawnJ3(j3,held={},options={}){
  return enterAfterJ(j3,held,"from-spawn-j3",options);
}

function animate(s,events){
  const frame=++s.frame;
  if(frame===U.qiFrame){
    const before=s.qi;s.qi=Math.min(300,before+U.qiGain);
    events.push(ev("qi",{frame,gain:U.qiGain,before,after:s.qi}));
  }
  if(frame===U.swing1.frame)events.push(ev("swing",U.swing1));
  if(frame===U.shineFrame)events.push(ev("swing",U.swing2),
    ev("ground-u-shine",{frame,color:U.shineColor,alpha:U.shineAlpha}));
  if(frame===U.end)s.actionState=40;
  if(frame===U.idleCallback){
    s={...s,frame:1,phase:"idle",pose:"idle",actionState:0,actionLabel:"站立"};
    events.push(ev("idle",{frame:1,callbackFrame:U.idleCallback}));
  }
  return s;
}

export function stepStockRukiaGroundU(prior,{animation=false,worldRan=true,constrainedX}={}){
  if(!owners.has(prior)||prior.phase!=="ground-u")throw new TypeError("Expected owned active Rukia ground U");
  if(!worldRan)return Object.freeze({state:prior,receipt:null});
  const secondary=prior.vec2X??0;
  let s={...prior,tick:prior.tick+1,...(secondary?{x:(constrainedX??prior.x)+secondary*.5,vec2X:Math.sign(secondary)*Math.max(0,Math.abs(secondary)-.9)}:{})};
  const events=[];
  if(animation)s=animate(s,events);
  return finish(s,events);
}

export function applyStockRukiaGroundUGuardWallRecoil(a,v,c){
 const vec2X=stockRukiaGroundUGuardWallRecoil(a,v,c);
 if(vec2X===null)return a;const state=Object.freeze({...a,vec2X});owners.add(state);return state;
}
