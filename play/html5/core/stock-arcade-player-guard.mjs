// Candidate first-J vs the signed original Ichigo #642 ground guard.
// Normal positive-HP block only; startup/rear are genuine unblocked hits.
import {isVerifiedOriginalStockIchigoGuard,findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {ICHIGO_GUARD_PROFILE,createStockGuard,pollStockGuard,stepStockGuardAnimation,stockGuardRearHit,applyStockGuardContact} from "./stock-guard.mjs";
import {claimArcadeCandidateHit} from "./stock-arcade-candidate-strike.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
const decay=(x,d)=>Math.sign(x)*Math.max(0,Math.abs(x)-d);
export function createArcadePlayerGuard(resources,entry,play){
 const actor=resources.p1?.ichigoGuard,common=resources.p1?.guard;
 if(!isVerifiedOriginalStockIchigoGuard(actor)||!isVerifiedOriginalNarutoGuardPack(common))return null;
 const fx=createStockHitEffectTrack(m=>{
   const cell=common.layout.contact[Math.max(1,m.age)-1];return cell?{image:common.images.contact,cell}:null;
 });
 return Object.freeze({
   accepts(a,k,t){return a.active==="guard"||t.actionEnabled&&["idle","walk"].includes(a.pose)&&k.down&&!k.up&&!k.attack&&!k.skill&&!k.dash&&!k.jump&&!k.assist;},
   step(a,k,t){
     const seed=a.active==="guard"?a:{...a,...createStockGuard(a,{profile:ICHIGO_GUARD_PROFILE}),justDefenseFrames:a.justDefenseFrames??0};
     const base={...seed,x:seed.x+seed.vecX*.5,vecX:decay(seed.vecX,seed.dampingX??0)};
     const poll=pollStockGuard(base,k,{enabled:t.actionEnabled});
     const n=t.animation?stepStockGuardAnimation(poll,k,{enabled:t.actionEnabled}):poll;
     return {...n,active:n.pose==="idle"?"move":"guard",child:n.pose==="idle"?3:0,defending:n.defenseActive,
       isAllowBeHit:n.canBeHit,cachedBodyFrame:t.animation?n.frame:seed.cachedBodyFrame};
   },
   contact(v,owner,hit){
     if(!v.defenseActive||stockGuardRearHit(v,owner))return {unblocked:true};
     const vo=hit.hitVO,cost=Math.min(Math.trunc(vo.power/5),50),chip=vo.power*.05;
     if(v.hp<=chip||v.energy<cost)return {boundary:true};
     if(vo.hitType!==2||vo.hurtType!==0||!claimArcadeCandidateHit(hit,resources.mission,entry,v))return {boundary:true};
     const receipt=Object.freeze({kind:"block",hpBefore:v.hp,hpAfter:v.hp-chip,energyBefore:v.energy,energyAfter:v.energy-cost,
       victimQiGain:Math.min(20,vo.power*.08),hitVO:vo,hitGap:4,holdAnimation:5,vectorX:hit.pushX,dampingX:1});
     const blocked=applyStockGuardContact(v,receipt);
     if(!blocked)return {boundary:true};
     const rect=hit.rect,center={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
     fx.mark({source:571,...center,facing:owner.facing,age:0,add:true});play(common.audio.contact);
     return {actor:{...blocked,isAllowBeHit:false},receipt,center};
   },
   tick:fx.advance,drawFx:fx.draw,read:fx.witness,reset:fx.reset,
   draw(ctx,a,x,y){
     if(a.active!=="guard")return false;
     const c=findOriginalStockIchigoGuardCell(actor,a.frame);if(!c)throw Error("Missing native Ichigo guard pose");
     ctx.save();ctx.translate(x,y);ctx.scale(a.facing,1);ctx.drawImage(actor.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);ctx.restore();return true;
   },
 });
}
