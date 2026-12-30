// Kon's signed independent source clock is shared with the original local
// runtime. This host only admits the active P1 Naruto #1302 Arcade owner.
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts,verifyStockTeamAssistMedia} from "./stock-loading-fighter-executor.mjs";
import {isArcadeNarutoPlayer} from "./stock-arcade-naruto-player.mjs";
import {isOneTailGuard} from "./stock-arcade-naruto-four-tail-guard.mjs";
import {createStockKonAssist,advanceStockKonAssist,applyStockKonPowerBuff,stepStockKonPowerBuff} from "./stock-kon-assist-state.mjs";
import {findOriginalKonActorCell} from "./original-kon-actor.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {readOriginalKonOwnerBuffEffectFrame} from "./original-kon-owner-buff-effects.mjs";
import {createStockKonAudio} from "./stock-kon-audio.mjs";
const f=Object.freeze,owners=new WeakMap();
export const ownsArcadeOneTailKon=(s,resources,receipts)=>owners.get(s)?.resources===resources&&owners.get(s)?.receipts===receipts;
export function createArcadeOneTailKon(resources,receipts,{getSfxGain}={}){
 const m=resources?.mission,p=resources?.kon;if(!isStockArcadeBleachFirstStage(m)||!ownsStockBattleLoadingReceipts(resources,receipts)||!verifyStockTeamAssistMedia("kon",p))return null;
 const audio=createStockKonAudio(p.audio,{getSfxGain});let kon=null,buff=null,effects=[],ownerEffects=[],events=[];
 function consume(s,owner){
  kon=s;owners.set(s,{resources,receipts});
  for(const e of s.events){events.push(e);audio.playEvent(e);if(e.type==="kon-portal"||e.type==="kon-cinematic-start")effects.push({kind:e.type==="kon-portal"?"portal":"flash",x:e.x,y:e.y,age:0});if(e.type==="kon-owner-power"){
   buff=applyStockKonPowerBuff(buff,{ownerId:"p1",attackRate:owner.attackRate});
   ownerEffects.push({kind:"grant",x:owner.x,y:owner.y,direct:1,age:0},{kind:"sustain",x:owner.x,y:owner.y,direct:owner.facing,age:0});
  }}
 }
 function age(animation,owner){if(!animation)return;effects=effects.filter(e=>++e.age<p.effects.manifest.effects[e.kind].removeAtAnimateCallback);
  ownerEffects=ownerEffects.filter(e=>{e.age++;if(e.kind==="sustain"){if(buff?.finished)return false;e.x=owner.x;e.y=owner.y;e.direct=owner.facing;}return readOriginalKonOwnerBuffEffectFrame(p.buff,e.kind,e.age,{buffFinished:!!buff?.finished})!==null;});
 }
 function drawRect(c,row,e,flip){const q=row?.cell;if(!q)return;c.save();try{c.imageSmoothingEnabled=false;c.globalCompositeOperation=row.blendMode==="add"||flip?"lighter":"source-over";c.translate(e.x,e.y);if(flip)c.scale(e.direct,1);c.drawImage(row.image,q.sx,q.sy,q.sw,q.sh,q.x,q.y,q.sw,q.sh);}finally{c.restore();}}
 return f({
  poll(owner,keys,ctx){
   const ready=ctx.actionEnabled!==false&&isArcadeNarutoPlayer(owner,m)&&owner.actorSymbol===1302&&owner.alive&&owner.grounded&&!owner.inAir&&
    (owner.active==="naruto-yw-move"&&owner.actionState===0||isOneTailGuard(owner)&&!owner.defenseHiting);
   if(!ready||!keys.assist)return {keys,spend:false};
   const spend=owner.fzqi>=100&&!kon?.active;
   if(spend){consume(createStockKonAssist({ownerId:"p1",x:owner.x,y:owner.y,direct:owner.facing}),owner);events.push(f({type:"kon-summon",fzqiBefore:100,fzqiAfter:0,owner:"p1"}));}
   return {keys:{...keys,assist:false},spend};
  },
  worldStep(owner,ctx){
   age(ctx.animation,owner);buff=stepStockKonPowerBuff(buff,{ownerId:"p1",ownerRendered:true});
   if(kon?.active&&!kon.cinematic&&ctx.animation)consume(advanceStockKonAssist(kon,{source:"world",animation:true}),owner);
   return buff?.attackRate??owner.attackRate;
  },
  effectStep(animation,owner){age(animation,owner);if(kon?.active&&kon.cinematic&&animation)consume(advanceStockKonAssist(kon,{source:"effect",animation:true}),owner);},
  state:()=>kon,cinematic:()=>!!kon?.cinematic,read:()=>f({kon,buff,events:events.slice(-20)}),
  draw(c){if(kon?.visible){const q=findOriginalKonActorCell(p.actor,kon.frame);c.save();try{c.translate(kon.x,kon.y);c.scale(kon.direct,1);c.drawImage(p.actor.image,q.sx,q.sy,q.sw,q.sh,q.x,q.y,q.sw,q.sh);}finally{c.restore();}}
   for(const e of effects)drawRect(c,readOriginalKonEffectFrame(p.effects,e.kind,e.age),e,false);
   for(const e of ownerEffects)drawRect(c,readOriginalKonOwnerBuffEffectFrame(p.buff,e.kind,e.age,{buffFinished:!!buff?.finished}),e,true);
  },
  unlock:audio.unlock,destroy:audio.destroy
 });
}
