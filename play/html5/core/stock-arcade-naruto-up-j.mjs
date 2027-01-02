import {beginStockNarutoUpJCloneVictim,ownsStockNarutoZhao3Victim,isStockNarutoOrdinaryHurtAirRecovery} from "./stock-naruto-zhao3-victim.mjs";
import {stockHitEffectFreezeFrames} from "./stock-hit-effect-freeze.mjs";
// Original first-form #737 砍技2 and independently rendered FighterAttacker clones.
// A clone has no body marker; it is neither a bullet nor a fighter target.
import {isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {stockHitWallRecoil} from "./stock-guard.mjs";
import {neutralActor,applyLocalStockHurt} from "./local-duel-actors.mjs";
import {stepSteelStamina} from "./stock-naruto-zhao3-counter.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoSecondJFrame} from "./stock-second-j.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
const f=Object.freeze,owners=new WeakMap(),spawned=new WeakSet();
const seal=(p,v)=>{v=f(v);owners.set(v,p);return v;};
export const isArcadeNarutoClone=(p,v)=>isOriginalNarutoUpJ(p)&&owners.get(v)===p;
export function canEnterNarutoUpJ(a,input,enabled){
 return !!(enabled&&a.alive&&a.grounded&&!a.inAir&&input.up&&input.attack&&!input.down&&!input.jump&&!input.left&&!input.right&&!input.super&&!input.assist&&
  (a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose)||a.active==="naruto-j-chain"&&a.actionLabel==="砍2"&&a.actionGrants?.skill2==="砍技2"&&a.frame>=154&&a.frame<=162));
}
export function advanceNarutoUpJ(pack,a,{enter=false,animation=false}={}){
 if(!isOriginalNarutoUpJ(pack))throw Error("Signed Naruto W+J source required");
 let v={...a,upJCue:null,upJSpawn:false};
 if(enter)v={...v,active:"naruto-up-j",pose:"naruto-up-j",frame:290,actionState:11,actionLabel:"砍技2",actionGrants:f({}),vecX:0,vecY:0,dampingX:0,dampingY:0};
 if(!animation)return v;
 const frame=v.frame+1;
 if(frame===328)return {...v,active:"move",pose:"idle",frame:1,actionState:0,actionLabel:"站立",vecX:0,vecY:0,dampingX:0,dampingY:0};
 const event={294:{vecX:4*v.facing,dampingX:0},303:{dampingX:.8},308:{upJSpawn:true},313:{upJSpawn:true}};
 return {...v,...event[frame],frame,upJCue:pack.sounds(737,frame).length?frame:null};
}
export function spawnNarutoClone(pack,a,mission){
 if(!isArcadeNarutoPlayer(a,mission))return null;
 return spawnSignedClone(pack,a);
}
function spawnSignedClone(pack,a){
 if(!isOriginalNarutoUpJ(pack)||a.active!=="naruto-up-j"||!a.upJSpawn||spawned.has(a))return null;
 const pos=pack.spawn(a.frame,a.x,a.y,a.facing);if(!pos)return null;
 spawned.add(a);
 return seal(pack,{...pos,facing:pos.d,vecX:0,vecY:0,vec2X:0,vec2Y:0,dampingX:0,dampingY:0,damping2X:0,damping2Y:0,gravity:0,isApplyG:true,isFighter:false,allowCrossMapXY:false,allowCrossMapBottom:false,isAttacking:false});
}
export function advanceNarutoClone(pack,a,{animation=false,stage,speedPlus=.5}={}){
 if(!isArcadeNarutoClone(pack,a)||!stage)return null;
 let v=stepStockJumpPhysics(a,{stage,speedPlus});
 if(!animation)return seal(pack,{...v,cue:null});
 const frame=v.frame+1,first=v.symbol===236;
 // Source removes on totalFrames-1 irrespective of endAct. 236 has 36
 // frames, 249 has 42. The visible smoke lasts through F34/F39.
 if(frame===(first?35:41))return null;
 if(frame===2)v={...v,vecX:15*v.facing};
 if(frame===(first?7:15))v={...v,dampingX:first?2:4};
 return seal(pack,{...v,frame,cue:pack.sounds(v.symbol,frame).length?frame:null});
}
export function sampleNarutoClone(pack,a,body){
 if(!isArcadeNarutoClone(pack,a)||!body)return null;
 const hit=pack.frame(a.symbol,a.frame)?.hit,rect=hit&&stockSecondJIntersection(stockSecondJWorldRect(hit.rect,a),body);
 return rect?f({hitVO:hit.vo,contact:rect}):null;
}

// 木叶 Mode20: P2 has a separate mission-scoped action/request authority.
// Reuse only the already signed #737 motion and #236/#249 detached kernels.
const cpuOwners=new WeakMap(),cpuRequests=new WeakMap(),cpuLiftVictims=new WeakMap();
const validCpuScope=(m,map,pack)=>isStockArcadeNarutoFirstStage(m)&&m.attackRate===1&&m.hpRate===1&&isVerifiedOriginalMode40MuyecunPack(map)&&isOriginalNarutoUpJ(pack);
const warmFloor=(a,id,slot,map)=>a?.id===id&&a.slot===slot&&(a.actorSymbol==null||a.actorSymbol===(id==="naruto"?737:642))&&a.alive===true&&a.grounded===true&&!a.inAir&&a.y===map.stage.playerBottom&&
 [a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing)&&a.cachedBodyFrame===a.frame&&!a.isTouchSide&&a.active==="move"&&a.actionState===0&&["idle","walk"].includes(a.pose);
export function issueStockArcadeCpuNarutoUpJ(m,map,pack,a,target){
 if(!validCpuScope(m,map,pack)||!warmFloor(a,"naruto","p2",map)||!warmFloor(target,"ichigo","p1",map)||a.canBeHit===false||a.hitGap>0||!(a.hp>0)||!(target.hp>0))return null;
 const token=f({});cpuRequests.set(token,{m,map,pack,frame:a.frame,x:a.x,y:a.y,facing:a.facing});return token;
}
function ownCpu(a){
 const own=cpuOwners.get(a?.arcadeCpuUpJ);
 return own&&!own.cast?.retired&&a.id==="naruto"&&a.slot==="p2"&&a.actorSymbol===737&&a.alive&&a.active==="naruto-up-j"&&a.actionState===11&&a.actionLabel==="砍技2"&&a.frame===own.frame?own:null;
}
export function ownsStockArcadeCpuNarutoUpJ(a,m,map,pack){const t=ownCpu(a);return !!t&&t.m===m&&t.map===map&&t.pack===pack;}
export function readStockArcadeCpuNarutoUpJBody(a){const t=ownCpu(a);return t&&a.cachedBodyFrame===a.frame?t.pack.frame(737,a.frame)?.body??null:null;}
export function isStockArcadeCpuNarutoUpJRecovery(a,m,map,pack){
 const own=cpuLiftVictims.get(a?.arcadeCpuUpJVictim);
 return !!own&&own.m===m&&own.map===map&&own.pack===pack&&a.id==="ichigo"&&a.slot==="p1"&&a.alive===true&&isStockNarutoOrdinaryHurtAirRecovery(a);
}
export function retireStockArcadeCpuNarutoUpJVictim(a){
 if(!a?.arcadeCpuUpJVictim)return a;
 if(a.active==="zhao3-hurt"&&ownsStockNarutoZhao3Victim(a)||isStockNarutoOrdinaryHurtAirRecovery(a))return a;
 cpuLiftVictims.delete(a.arcadeCpuUpJVictim);
 return {...a,arcadeCpuUpJVictim:null};
}
const flatEdges=b=>b?{left:b.x,right:b.x+b.width,top:b.y,bottom:b.y+b.height}:null;
const qi=(a,n)=>({...a,qi:Math.min(300,(a.qi??0)+n)});
export function createStockArcadeCpuNarutoUpJ({mission:m,map,pack,worldBody,playSound=()=>{}}={}){
 if(!validCpuScope(m,map,pack)||typeof worldBody!=="function"||typeof playSound!=="function")return null;
 let clones=[],events=[],spawnId=0,ownerRecoil=new WeakMap(),mainLight=null,activeCast=null;
 const inScope=c=>c.mode===20&&c.arcadeMission===m&&c.stage===map.stage;
 const record=e=>{events.push(f(e));if(events.length>96)events.shift();};
 function cue(symbol,frame,c){if(!pack.sounds(symbol,frame).length)return;playSound(symbol,frame);record({kind:"cue",symbol,frame,tick:c.outerTick});}
 function advanceClones(c){
  clones=clones.flatMap(({sprite,id})=>{
   const v=advanceNarutoClone(pack,sprite,{animation:c.animation,stage:c.stage,speedPlus:c.speedPlus??.5});
   if(!v){record({kind:"remove",symbol:sprite.symbol,frame:sprite.frame+1,id,tick:c.outerTick});return [];}
   if(v.cue)cue(v.symbol,v.cue,c);
   return [{sprite:v,id}];
  });
 }
 function step(a,b,input,c){
  if(!inScope(c)||a.id!=="naruto"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==737)return null;
  const running=ownsStockArcadeCpuNarutoUpJ(a,m,map,pack),req=cpuRequests.get(input?.narutoUpJRequest);
  const start=!running&&c.actionEnabled!==false&&req?.m===m&&req.map===map&&req.pack===pack&&req.frame===a.frame&&req.x===a.x&&req.y===a.y&&req.facing===a.facing&&
    warmFloor(a,"naruto","p2",map)&&canEnterNarutoUpJ(a,input,true);
  if(!running&&!start){advanceClones(c);return null;}
  if(!a.grounded||a.inAir||a.y!==map.stage.playerBottom)return null;
  if(start){cpuRequests.delete(input.narutoUpJRequest);mainLight=null;activeCast={retired:false};}
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},speedPlus=c.speedPlus??.5;
  // The original FighterHitModel gives a detached hit the main fighter
  // as its HitVO owner. Both physical channels remain live for this cast.
  const moved=stepStockJumpPhysics({vec2X:0,vec2Y:0,damping2X:0,damping2Y:0,...a,isFighter:true},{stage:c.stage,camera,speedPlus});
  const v=advanceNarutoUpJ(pack,{...moved,actorSymbol:737,attackEvent:null,swingFrame:null},{enter:start,animation:c.animation});
  if(start)record({kind:"enter",symbol:737,frame:290,tick:c.outerTick});
  if(v.pose==="idle"){
    record({kind:"idle",symbol:737,frame:328,tick:c.outerTick});advanceClones(c);
    return stepSteelStamina(a,neutralActor({...v,arcadeCpuUpJ:null},c.animation),c.animation);
  }
  if(!pack.frame(737,v.frame))return null;
  const token=f({});cpuOwners.set(token,{m,map,pack,frame:v.frame,cast:activeCast});
  const n={...v,arcadeCpuUpJ:token,cachedBodyFrame:c.animation?v.frame:a.cachedBodyFrame};
  if(v.upJSpawn){const sprite=spawnSignedClone(pack,n);if(!sprite)return null;const id=++spawnId;clones.push({sprite,id});record({kind:"spawn",symbol:sprite.symbol,frame:1,ownerFrame:n.frame,id,x:sprite.x,y:sprite.y,facing:sprite.facing,tick:c.outerTick});}
  if(v.upJCue)cue(737,v.upJCue,c);
  advanceClones(c);
  return stepSteelStamina(a,n,c.animation);
 }
 function contact(pair,p1,p2,c){
  const active=ownsStockArcadeCpuNarutoUpJ(p2,m,map,pack);
  if(!inScope(c)||!c.animation||c.suppressContacts||!active&&!clones.length)return pair;
  const stop=(why,h=null,reverse=false)=>({p1,p2,contacts:[f({kind:"boundary",sourceAction:"naruto-up-j-"+why,attacker:reverse?"p1":"p2",target:reverse?"p2":"p1",
   sourceFrame:h?.source.frame??(reverse?p1.frame:p2.frame),...(h?{id:h.vo.id,hitVO:h.vo,hitType:h.vo.hitType,hitRect:h.rect,...(h.detached?{cloneSymbol:h.source.symbol,cloneId:h.id}:{})}:{})})]});
  const source=active&&p2.cachedBodyFrame===p2.frame?pack.frame(737,p2.frame)?.hit:null;
  const target=flatEdges(worldBody(p1)),canHit=p1.alive&&p1.canBeHit!==false&&p1.isAllowBeHit!==false&&!(p1.hitGap>0);
  const hits=[];
  if(canHit){
   if(!target&&(source||clones.some(({sprite})=>pack.frame(sprite.symbol,sprite.frame)?.hit)))return stop("target-body");
   if(source&&target){const r=stockSecondJIntersection(stockSecondJWorldRect(source.rect,p2),target);if(r)hits.push({source:p2,vo:source.vo,rect:r,detached:false});}
   for(const {sprite,id} of clones){const r=sampleNarutoClone(pack,sprite,target);if(r)hits.push({source:sprite,vo:r.hitVO,rect:r.contact,id,detached:true});}
  }
  let counter=null;
  if(active&&p2.alive&&p2.canBeHit!==false&&p2.isAllowBeHit!==false&&!(p2.hitGap>0)&&p1.active==="attack"&&p1.cachedBodyFrame===p1.frame){
    const row=p1.actionLabel==="砍1"?readStockFirstJFrame("ichigo",p1.frame):p1.actionLabel==="砍2"?readIchigoSecondJFrame(p1.frame):null;
    counter=row?.attack&&stockSecondJIntersection(stockSecondJWorldRect(row.attack,p1),stockSecondJWorldRect(readStockArcadeCpuNarutoUpJBody(p2),p2));
  }
  // Original F294 only writes movePercent(.5,0): no steel, no main
  // HitVO until F297, no clone until F308. The observed opposing J1
  // interrupts the still-private cast before any detached actor exists.
  const own=ownCpu(p2),counterVO=readStockFirstJHitVO("ichigo");
  if(counter&&active&&own?.cast===activeCast&&activeCast&&!hits.length&&!pair.contacts?.length&&!clones.length&&!source&&
     !c.timeoutHpLocked&&c.actionEnabled!==false&&c.konOwnerBuff?.finished!==false&&p1.id==="ichigo"&&p1.slot==="p1"&&
     (p1.actorSymbol==null||p1.actorSymbol===642)&&p1.alive&&p1.hp>0&&p1.actionState===10&&p1.actionLabel==="砍1"&&p1.frame===131&&p2.frame===294&&
     [p1,p2].every(a=>a.grounded===true&&!a.inAir&&!a.isTouchSide&&a.y===map.stage.playerBottom&&[1,-1].includes(a.facing)&&[a.x,a.y].every(Number.isFinite))&&
     p1.facing===-p2.facing&&p1.facing===Math.sign(p2.x-p1.x)&&(p1.powerRate==null||p1.powerRate===1)&&
     !p2.steel&&!p2.steelBody&&!p2.defending&&!p2.defenseActive&&!p2.hurtOverride&&p2.allowLoseHP!==false&&
     (p2.defenseRate==null||p2.defenseRate===1)&&(p2.flatDefense==null||p2.flatDefense===0)&&Number.isFinite(p2.hp)&&p2.hp>counterVO.power){
   const vo=counterVO,hit=f({kind:"hit",id:vo.id,sourceAction:"ichigo-j-vs-naruto-up-j",attacker:"p1",target:"p2",sourceFrame:p1.frame,
     hitVO:vo,hitType:vo.hitType,rawDamage:vo.power,hpBefore:p2.hp,hpAfter:p2.hp-vo.power,hpLost:vo.power,hitRect:counter,
     hitCenter:f({x:counter.x+counter.width/2,y:counter.y+counter.height/2}),hurtVelocity:f({x:vo.hitx*p1.facing,y:vo.hity})});
   const victim={...applyLocalStockHurt(p2,hit),arcadeCpuUpJ:null,upJSpawn:false,upJCue:null,actionGrants:f({}),attackEvent:null,swingFrame:null};
   activeCast.retired=true;mainLight=null;record({kind:"interrupted",symbol:737,frame:p2.frame,id:vo.id,tick:c.outerTick,hpAfter:hit.hpAfter});
   return {p1:c.trackQi?qi(p1,vo.power*.17):p1,p2:c.trackQi?qi(victim,vo.power*.08):victim,freeze:stockHitEffectFreezeFrames(vo.hitType),contacts:[hit]};
  }
  if(counter||hits.length>1||hits.length&&pair.contacts?.length)return stop(hits.length&&(counter||pair.contacts?.length||hits.length>1)?"reciprocal":"counter",hits[0],!hits.length&&counter);
  const h=hits[0];if(!h)return pair;
  const vo=h.vo,a=h.source;
  if(c.timeoutHpLocked)return stop("timeout",h);

  const heavy=h.detached&&vo.hitType===3&&vo.hurtType===0&&vo.power===40&&vo.isBreakDef===false;
  const horizontal=heavy&&a.symbol===236&&[14,15].includes(a.frame)&&vo.id==="kj24"&&vo.hitx===5&&vo.hity===0&&vo.hurtTime===400;
  const lift=heavy&&a.symbol===249&&[15,16,17].includes(a.frame)&&vo.id==="kj25"&&vo.hitx===4&&vo.hity===-7&&vo.hurtTime===500;
  // Narrow witnessed #236 F7 -> F14/15 ordinary grounded hurt at the true
  // map edge. FighterAttacker.getHitModel obtains the fighter's HitVO, so
  // FighterMcCtrler.beHit rebounds P2, never the detached sprite.
  const previous=events.findLast(e=>e.kind==="hit");
  const mainWall=p1.isTouchSide&&!p2.isTouchSide&&active&&!h.detached&&p2.cachedBodyFrame===p2.frame&&[303,304].includes(a.frame)&&
    vo.id==="kj22"&&vo.power===20&&vo.hitType===2&&vo.hitx===5&&vo.hity===0&&vo.hurtType===0&&vo.hurtTime===400&&vo.isBreakDef===false&&
    !!mainLight&&p1.arcadeCpuUpJMainLight===mainLight.token&&previous?.symbol===737&&previous.id==="kj2"&&previous.tick===mainLight.tick&&previous.frame===mainLight.frame&&previous.hpAfter===p1.hp&&
    p1.active==="hurt"&&p1.actionState===21&&p1.cachedBodyFrame===p1.frame&&p1.currentHurtDamage===10&&p1.hurtHold===9&&p1.hurtAge===a.frame-mainLight.frame&&
    p1.frame===777+Math.min(p1.hurtAge,7)&&!clones.length&&
    (p2.facing===-1?p1.x<=c.stage.left+10&&p1.x<p2.x:p1.x>=c.stage.right-10&&p1.x>p2.x);
  const warmWall=p1.isTouchSide&&!p2.isTouchSide&&active&&p2.cachedBodyFrame===p2.frame&&p2.facing===a.facing&&
    p1.active==="hurt"&&p1.actionState===21&&p1.cachedBodyFrame===p1.frame&&p1.hp===previous?.hpAfter&&previous?.symbol===236&&previous.tick<c.outerTick&&
    (p2.facing===-1?p1.x<=c.stage.left+10&&p1.x<p2.x:p1.x>=c.stage.right-10&&p1.x>p2.x);
  const wallFollow=warmWall&&horizontal&&[320,321].includes(p2.frame)&&p1.frame===784&&
    [7,8].includes(previous.frame)&&previous.id==="kj23"&&previous.cloneId===h.id;
  // The second signed clone in the same cast follows the witnessed #236
  // true-wall heavy contact, not an unrelated hurt or arbitrary wall launch.
  const wallLift=warmWall&&lift&&[326,327].includes(p2.frame)&&[783,784].includes(p1.frame)&&
    previous.wall===true&&[14,15].includes(previous.frame)&&previous.id==="kj24"&&previous.cloneId+1===h.id;
  const recoil=mainWall||wallFollow||wallLift?stockHitWallRecoil(p2,p1,vo):null;
  if((p1.isTouchSide||p2.isTouchSide)&&!recoil)return stop("wall",h);
  if(p1.defending||p1.active==="guard")return stop("guard",h);
  if(p1.hp<=vo.power)return stop("fatal",h);
  if(!p1.grounded||p1.inAir||p1.y!==map.stage.playerBottom)return stop("airborne",h);
  if(!horizontal&&!lift&&(vo.hitType!==2||vo.hurtType!==0||vo.hity!==0))return stop(vo.hity<0?"lift":"heavy",h);
  if(p1.id!=="ichigo"||p1.slot!=="p1"||p1.actorSymbol!=null&&p1.actorSymbol!==642||p1.cachedBodyFrame!==p1.frame||p1.steel||p1.hurtOverride||p1.defenseRate!==1&&p1.defenseRate!==undefined||
     p1.flatDefense!==0&&p1.flatDefense!==undefined||!["move","hurt"].includes(p1.active)||p1.active==="move"&&!["idle","walk"].includes(p1.pose))return stop("target-state",h);
  const r=h.rect,hit=f({kind:"hit",id:vo.id,sourceAction:"naruto-cpu-up-j",attacker:"p2",target:"p1",sourceFrame:a.frame,hitVO:vo,hitType:vo.hitType,rawDamage:vo.power,hpBefore:p1.hp,hpAfter:p1.hp-vo.power,hpLost:vo.power,
   hitRect:r,hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:f({x:vo.hitx*a.facing,y:lift?-13:0}),...(recoil?{wall:true,recoil:recoil.x,recoilDamping:recoil.dampingX}:{}),...(heavy?{effectClass:"XG_qdjx"}:{}),...(h.detached?{cloneSymbol:a.symbol,cloneId:h.id}:{})});
  const hurt=lift?beginStockNarutoUpJCloneVictim(p1,hit):applyLocalStockHurt(p1,hit);
  if(!hurt)return stop("lift-owner",h);
  const victim={...hurt,actionGrants:f({})};
  // Store one private receipt for the actual main-body light strike of this
  // cast, not a guessed warm frame or a broadly shared wall-hit flag.
  if(!h.detached&&active&&[297,298].includes(a.frame)&&vo.id==="kj2"&&vo.power===10&&vo.hitType===2&&vo.hitx===3&&vo.hity===0&&vo.hurtTime===200&&vo.hurtType===0&&vo.isBreakDef===false&&!p1.isTouchSide){
   const token=f({});mainLight={token,frame:a.frame,tick:c.outerTick};victim.arcadeCpuUpJMainLight=token;
  }else if(mainLight){
   mainLight=null;victim.arcadeCpuUpJMainLight=null;
  }
  if(lift){const token=f({});cpuLiftVictims.set(token,{m,map,pack});victim.arcadeCpuUpJVictim=token;}
  record({kind:"hit",symbol:h.detached?a.symbol:737,frame:a.frame,id:vo.id,tick:c.outerTick,hpAfter:hit.hpAfter,...(h.detached?{cloneId:h.id}:{}),...(recoil?{wall:true}:{})});
  const owner=recoil?{...p2,vec2X:recoil.x,vec2Y:0,damping2X:recoil.dampingX,damping2Y:0}:p2;
  if(wallLift){const token=f({});ownerRecoil.set(token,{tick:c.outerTick,direction:Math.sign(recoil.x)});owner.arcadeCpuUpJRecoil=token;}
  return {p1:c.trackQi?qi(victim,vo.power*.08):victim,p2:c.trackQi?qi(owner,vo.power*(h.detached ? .13 : .17)):owner,freeze:stockHitEffectFreezeFrames(vo.hitType),contacts:[hit]};
 }
 // idle() resets only the primary speed. On the following ordinary ground
 // controller callback, spend the signed launch's still-live second channel
 // before the ordinary controller handles its primary movement and input.
 // Other source controllers continue to own their own physics.
 function spendOrdinaryRecoil(a,c){
  const token=a?.arcadeCpuUpJRecoil,w=ownerRecoil.get(token);
  if(!inScope(c)||!w||c.outerTick<=w.tick||a.id!=="naruto"||a.slot!=="p2"||a.actorSymbol!==737||!a.alive||
     !a.grounded||a.inAir||a.y!==map.stage.playerBottom)return a;
  if(a.vec2X===0){ownerRecoil.delete(token);return {...a,arcadeCpuUpJRecoil:null};}
  if(!Number.isFinite(a.vec2X)||Math.sign(a.vec2X)!==w.direction||Math.abs(a.vec2X)>5.6+1e-9||Math.abs(a.damping2X-.9)>1e-9)return a;
  const speedPlus=c.speedPlus??.5,camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  const moved=stepStockJumpPhysics({...a,vecX:0,vecY:0,isFighter:true},{stage:c.stage,camera,speedPlus});
  w.tick=c.outerTick;
  if(moved.vec2X===0)ownerRecoil.delete(token);
  return {...a,x:moved.x,vec2X:moved.vec2X,arcadeCpuUpJRecoil:moved.vec2X===0?null:token};
 }
 return f({step,contact,spendOrdinaryRecoil,drawActor(ctx,a){return ownsStockArcadeCpuNarutoUpJ(a,m,map,pack)&&pack.draw(ctx,737,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);},
  drawClones(ctx){for(const {sprite:s} of clones)pack.draw(ctx,s.symbol,s.frame,s.x,s.y,s.facing);},
  clear(){if(activeCast)activeCast.retired=true;activeCast=null;clones=[];events=[];ownerRecoil=new WeakMap();mainLight=null;},read:()=>f({clones:clones.map(({id,sprite:s})=>f({id,symbol:s.symbol,frame:s.frame,x:s.x,y:s.y,facing:s.facing})),events:[...events]})});
}
