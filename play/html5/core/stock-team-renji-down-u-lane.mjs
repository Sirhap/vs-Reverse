import {advanceArcadeGroundUFly} from "./stock-arcade-ground-u-fly.mjs";
import {enterRenjiDirectionJ,stepRenjiDirectionJ} from "./stock-renji-direction-j.mjs";
import {enterRenjiGroundU,stepRenjiGroundU} from "./stock-renji-ground-u.mjs";
// Exact Mode12 P1 Renji attack and P2 Sasuke receiver. The detached source
// keeps the captured target X and independently expires at F36.
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isOriginalRenjiDownU,isOriginalRenjiGroundU,isOriginalRenjiDirectionJ} from "./original-stock-renji.mjs";
import {isOriginalSasukeEncounter} from "./original-stock-sasuke-encounter.mjs";
import {enterRenjiDownU,stepRenjiDownU,stepRenjiDownUAttackers,sampleStockTeamRenjiDownUAttacker} from "./stock-renji-down-u.mjs";
import {beginStockSasukeRenjiDownUHurt,beginStockSasukeRenjiUpJHurt,ownsStockSasukeRenjiHurt,stepSasukeXzJ4Hurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {neutralActor} from "./local-duel-actors.mjs";
const f=Object.freeze,heavyTokens=new WeakSet();
export const ownsStockTeamRenjiDownJFly=a=>a?.id==="sasuke"&&heavyTokens.has(a.renjiDownJFly);
function beginDownJFly(a,h){
 const v=h?.hitVO,x=h?.hurtVelocity?.x;
 if(a?.id!=="sasuke"||a.slot!=="p2"||!a.alive||!a.grounded||a.inAir||h.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||
 ![217,218,219,220].includes(h.sourceFrame)||v.id!=="kj1"||v.power!==150||v.hitType!==5||v.hurtType!==1||v.hity!==-2||v.hurtTime!==0||
 Math.abs(x)!==8||h.hurtVelocity.y!==-8||a.hp!==h.hpBefore||h.hpAfter!==a.hp-150||h.hpAfter<=0)return null;
 const token=f({});heavyTokens.add(token);
 return {...a,renjiDownJFly:token,renjiDownJFloor:[],candidateJ:null,hp:h.hpAfter,facing:-Math.sign(x),pose:"ground-u-fly",active:"ground-u-fly",
 actionState:22,actionLabel:"被打",frame:798,child:0,flyPhase:"beaten",flyLeft:15,downLeft:0,flyAge:0,frameCallbacks:0,
 cachedBodyFrame:null,hitGap:4,isAllowBeHit:false,canBeHit:false,yMin:a.y,vecX:x,vecY:-8,vec2X:0,vec2Y:0,dampingX:0,dampingY:.5,damping2X:0,damping2Y:0,gravity:4,isApplyG:true};
}
function stepHeavy(a,w){
 const floor=[];const n=advanceArcadeGroundUFly(a,w,w.stage,(symbol,s,soundId)=>floor.push(f({symbol,x:s.x,y:s.y,soundId,shakeY:symbol===543?Math.max(.5,Math.min(3,-s.vecY)):1})));
 return n.flyPhase?{...n,renjiDownJFloor:floor}:{...neutralActor(n,w.animation),renjiDownJFly:null,renjiDownJFloor:floor,canBeHit:true};
}
export function createStockTeamRenjiDownULane(resources,ownerMember,targetMember){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(ownerMember)||!resources.teams[1].includes(targetMember)||
    ownerMember.id!=="renji"||targetMember.id!=="sasuke")return null;
 const entry=ownerMember.pack.stageTwo,opponent=targetMember.pack.candidate,pack=entry?.renjiDownU;
 if(!isOriginalRenjiDownU(pack)||!isOriginalRenjiGroundU(entry.renjiU)||!isOriginalRenjiDirectionJ(entry.renjiDirection)||!isOriginalSasukeEncounter(opponent?.actor))return null;
 function step(a,input,w){
  if(a.active==="renji-direction-j"||["move","candidate-j"].includes(a.active)&&(input.up!==input.down)&&(input.up||input.down)&&!input.skill&&!a.move.jumpState){
   const prior=a.active==="renji-direction-j"?a.renjiDirectionJ:null;
   const j=prior??enterRenjiDirectionJ(entry.renjiDirection,a,input,{alive:a.alive,grounded:a.grounded,enabled:w.actionEnabled!==false,chain:a.candidateJ});
   if(j){
    const n=stepRenjiDirectionJ(entry.renjiDirection,j,{animation:w.animation,constrainedX:a.x+(prior?0:(a.vecX??0)*.5)});
    const actor={...a,...n,qi:Math.min(300,(a.qi??0)+n.qiDelta),candidateJ:null,renjiDirectionJ:n,renjiDirectionChain:prior?a.renjiDirectionChain===true:a.active==="candidate-j",cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?{...neutralActor(actor,w.animation),renjiDirectionJ:null,renjiDirectionChain:false}:{...actor,active:"renji-direction-j"};
   }
  }
  if(a.active==="renji-ground-u"||[ "move","candidate-j"].includes(a.active)&&!input.down&&!input.attack&&!a.move.jumpState){
   const prior=a.active==="renji-ground-u"?a.renjiGroundU:null;
   const u=prior??enterRenjiGroundU(entry.renjiU,a,input,{alive:a.alive,grounded:a.grounded,enabled:w.actionEnabled!==false,chain:a.candidateJ});
   if(u){
    const n=stepRenjiGroundU(entry.renjiU,u,{animation:w.animation,constrainedX:a.x+(prior?0:(a.vecX??0)*.5),input:{}});
    const actor={...a,...n,qi:Math.min(300,(a.qi??0)+n.qiDelta),candidateJ:null,renjiGroundU:n,cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?{...neutralActor(actor,w.animation),renjiGroundU:null}:{...actor,active:"renji-ground-u"};
   }
  }
  const prior=a.active==="renji-down-u"?a.renjiDownU:null;
  const s=prior??(["move","candidate-j"].includes(a.active)&&enterRenjiDownU(pack,a,input,{alive:a.alive,grounded:a.grounded,enabled:w.actionEnabled!==false,chain:a.candidateJ}));
  if(!s)return null;
  const n=stepRenjiDownU(pack,s,{animation:w.animation,constrainedX:a.x+(prior?0:(a.vecX??0)*.5)}),actor={...a,...n,qi:Math.min(300,(a.qi??0)+n.qiDelta),candidateJ:null,
    renjiDownU:n,cachedBodyFrame:w.animation?n.frame:a.cachedBodyFrame};
  return n.pose==="idle"?{...neutralActor(actor,w.animation),renjiDownU:null}: {...actor,active:"renji-down-u"};
 }
 function after(a,n,b,w){
  return {...n,renjiDownUShots:stepRenjiDownUAttackers(pack,a,n,b,{animation:w.animation,stage:w.stage,camera:{zoom:w.camera.zoom,autoZoomMin:1,screenRect:w.camera.targetRect}})};
 }
 const body=b=>b.cachedBodyFrame===b.frame?(b.active==="hurt"||ownsStockTeamRenjiDownJFly(b)?opponent.actor:opponent.movement).bodyArea(b.frame,b.x,b.y,b.facing):null;
 function sample(a,b,w,bodyOf){
  for(const shot of a.renjiDownUShots??[]){
   const hit=sampleStockTeamRenjiDownUAttacker(pack,shot,b,bodyOf(b),{animation:w.animation,resources,ownerMember,targetMember});
   if(!hit)continue;
   const vo=hit.hitVO,r=f(hit.rect);
   return f({id:vo.id,kind:b.hp<=vo.power?"ko":"hit",attacker:"p1",target:"p2",sourceFrame:hit.sourceFrame,detachedSymbol:283,
     sourceDistance:Math.abs(a.x-b.x),targetFrame:b.frame,targetActionLabel:b.actionLabel,hitVO:vo,hitType:vo.hitType,hpBefore:b.hp,hpAfter:Math.max(0,b.hp-vo.power),rawDamage:vo.power,
     hitRect:r,hitCenter:f({x:r.x+r.width/2,y:r.y+r.height/2}),hurtVelocity:f({x:vo.hitx*shot.facing,y:b.inAir?-13:-16})});
  }
  return null;
 }
 return f({step,after,sample,body,receive:(a,hit)=>hit.id==="kj1"?beginDownJFly(a,hit):hit.id==="kj2"?beginStockSasukeRenjiUpJHurt(opponent.actor,a,hit):beginStockSasukeRenjiDownUHurt(opponent.actor,a,hit),
   ownsHurt:a=>ownsStockSasukeRenjiHurt(a)||ownsStockTeamRenjiDownJFly(a),stepHurt:(a,w)=>ownsStockTeamRenjiDownJFly(a)?stepHeavy(a,w):stepSasukeXzJ4Hurt(a,w)});
}
