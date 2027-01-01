// Role adapter. Source clocks own the actor/attacker, the shared host owns
// physics cadence, contact resolution, shared damage, freezes and rendering.
import {ownsAirBisha} from "./stock-training-byakuya-air-bisha.mjs";
import {isByakuyaAirDashBrake} from "./stock-ground-dash.mjs";
import {createStockJump,stepStockJumpPhysics} from "./stock-jump.mjs";
import {createStockWalk} from "./stock-walk.mjs";
import {createJumpPreviewState,resumeJumpFromAction} from "./jump-preview-state.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {isOriginalByakuyaMotion,isOriginalByakuyaReactions,isOriginalByakuyaAir} from "./original-stock-byakuya.mjs";
import {isByakuyaAir,enterByakuyaAir,stepByakuyaAir,fireByakuyaAirAttacker,stepByakuyaAirAttacker,sampleByakuyaAirAttacker} from "./stock-byakuya-air.mjs";
export const ownsAir=(e,a)=>a?.active==="byakuya-air"&&isByakuyaAir(e.byakuyaAir,a.byakuyaAir);
export function advanceByakuyaAirActor(e,a,input,c){
 if(c.mode!==40||!isOriginalByakuyaAir(e.byakuyaAir)||a.id!=="byakuya"||a.slot!=="p2")return;
 const p=e.byakuyaAir,ctx={...c,groundUPack:e.byakuyaGroundU,x:a.x,y:a.y};
 const s=ownsAir(e,a)?stepByakuyaAir(p,a.byakuyaAir,input,ctx):enterByakuyaAir(p,{...a,actorSymbol:640},input,ctx);
 if(!s)return;
 const gap=Math.max(0,(a.hitGap??0)-Number(c.animation)),common={...a,byakuyaGroundU:null,byakuyaDirectionJ:null,candidateJ:null,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap};
 if(s.phase==="return"){const m=s.move;return {...common,...m.jumpState,...m.actor,move:m,active:"move",actionLabel:"落",byakuyaAir:null,grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
 return {...common,...s,active:"byakuya-air",byakuyaAir:s,grounded:!s.inAir,cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
}
export function advanceShots(e,old,n,c,target){
 if(c.mode!==40||old.slot!=="p2"||!isOriginalByakuyaAir(e.byakuyaAir))return n;
 const p=e.byakuyaAir,list=[...(old.byakuyaAttackers??[])],birth=fireByakuyaAirAttacker(p,n.byakuyaAir,{...n,actorSymbol:640},target);
 if(birth)list.push(birth);
 // Original GameState may splice a finished object from the live vector.
 for(let i=0;i<list.length;i++){const q=stepByakuyaAirAttacker(p,list[i],c);if(q)list[i]=q;else list.splice(i,1);}
 return {...n,byakuyaAttackers:Object.freeze(list)};
}
export const hasDetachedContacts=(e,a,w)=>w.mode===40&&isOriginalByakuyaAir(e.byakuyaAir)&&!!a.byakuyaAttackers?.length;
export function projectileContact(e,owner,target,w,body){
 if(!hasDetachedContacts(e,owner,w))return;
 for(const q of owner.byakuyaAttackers){const hit=sampleByakuyaAirAttacker(e.byakuyaAir,q,target,body(target),w);
  if(hit)return {state:{},hit,facing:q.facing,symbol:640,gain:Math.min(300-owner.qi,hit.ownerQiGain)};
 }
}
export function drawByakuyaAirChildren(p,ctx,list){
 for(const q of list){ctx.save();try{ctx.translate(q.x,q.y);ctx.scale(1,q.scaleY);p.drawChildLocal(ctx,q.symbol,q.frame,0,0,q.facing);}finally{ctx.restore();}}
}

// FighterMcCtrler.doHurt / hurtResume. The host owns damage, hit velocity,
// hitstop and the held duration. Preserve only the unspent action budgets.
const hurts=new WeakMap();
function airSource(e,a){
 if(!isOriginalByakuyaAir(e.byakuyaAir)||!isOriginalByakuyaMotion(e.movement)||!isOriginalByakuyaReactions(e.reactions)||
    a.id!=="byakuya"||a.slot!=="p2"||a.actorSymbol!=null&&a.actorSymbol!==640||!a.inAir)return;
 if(ownsAir(e,a)&&a.byakuyaAir.frame===a.frame)return a.byakuyaAir;
 if(ownsAirBisha(e,a)&&a.byakuyaAirBisha.frame===a.frame&&a.byakuyaAirBisha.bodyWarm&&!a.byakuyaAirBisha.casterOnly)return a.byakuyaAirBisha;
 if(a.active==="candidate-hurt"&&hurts.get(a.byakuyaAirHurt)===e)return a.byakuyaAirHurt;
 const jump=a.move?.jumpState;
 if(isByakuyaAirDashBrake(e.dash,a))return jump;
 if(a.active==="move"&&a.move?.actor?.id==="byakuya"&&jump?.fighter==="byakuya"&&jump.inAir&&jump.frame===a.frame)return jump;
}
export function sampleAirCounter(e,a,b,body){
 if(a.slot!=="p1"||a.id!=="ichigo"||a.active!=="attack"||a.actionLabel!=="砍1"||!airSource(e,b))return;
 if(!a.alive||!b.alive||b.hp<=40||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame||
    b.hitGap||b.canBeHit===false||b.isAllowBeHit===false)return null;
 const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
 const rect=mark&&target&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),
  {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
 return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
}
export function airHurtState(e,a,h){
 if(h.kind!=="hit"||h.attacker!=="p1"||h.target!=="p2"||h.hitVO!==readStockFirstJHitVO("ichigo")||h.hpAfter<=0)return;
 const src=airSource(e,a);if(!src)return;
 const receipt=Object.freeze({jumpTimes:src.jumpTimes,airHitTimes:src.airHitTimes});
 hurts.set(receipt,e);
 // Cancel the actor, leaving any children already in the world alone.
 return {byakuyaAirHurt:receipt,byakuyaAir:null,byakuyaAirBisha:null,...(isByakuyaAirDashBrake(e.dash,a)?{airDash:false,isCross:false,isDashing:false,byakuyaDash:null}:{}),grounded:false,isApplyG:true,gravityEnabled:true,
  canBeHit:false,isAllowBeHit:false,dampingX:.1,dampingY:.5};
}
export function stepAirHurt(e,a,c,hurtFrame){
 const src=a.byakuyaAirHurt;
 if(a.active!=="candidate-hurt"||hurts.get(src)!==e||!isOriginalByakuyaAir(e.byakuyaAir))return;
 if(c.worldRan===false)return a;
 const camera=c.camera?.targetRect?{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}:c.camera;
 const phys=stepStockJumpPhysics(createStockJump("byakuya",{...src,x:a.x,y:a.y,facing:a.facing,
  inAir:a.inAir,platformContact:a.platformContact,vecX:a.vecX,vecY:a.vecY,dampingX:a.dampingX,dampingY:a.dampingY,gravity:a.gravity??0}),
  {stage:c.stage,camera,speedPlus:c.speedPlus??.5});
 const age=a.hurtAge+Number(c.animation),gap=Math.max(0,4-age),frame=hurtFrame+Math.min(7,age);
 const next={...a,x:phys.x,y:phys.y,vecX:phys.vecX,vecY:phys.vecY,gravity:phys.gravity,inAir:phys.inAir,
  platformContact:phys.platformContact,isTouchBottom:phys.isTouchBottom,isTouchSide:phys.isTouchSide,
  grounded:!phys.inAir,hurtAge:age,frame,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame};
 if(age<=a.hurtHold)return next;
 const walk=createStockWalk("byakuya",phys),start=createJumpPreviewState(walk);
 const resumed={...next,active:"move",actionState:0,byakuyaAirHurt:null,byakuyaHurtResume:src,
  canBeHit:false,isAllowBeHit:false,justDefenseFrames:6};
 if(!phys.inAir)return {...resumed,...walk,move:start,actionLabel:"站立",cachedBodyFrame:1,idleFrame:3};
 const move=resumeJumpFromAction(start,phys,c.tick,{fromFrame:frame,jumpTimes:src.jumpTimes,event:"byakuya-air-hurt-end"});
 return {...resumed,...move.actor,move,actionLabel:"落",cachedBodyFrame:null};
}
export function prepareHurtResume(e,a,c){
 if(c.animation&&hurts.get(a.byakuyaHurtResume)===e)
  return {...a,byakuyaHurtResume:null,canBeHit:true,isAllowBeHit:true};
}
