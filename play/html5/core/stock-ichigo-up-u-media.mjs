import {loadOriginalIchigoUpU,isOriginalIchigoUpU} from "./original-stock-ichigo-up-u.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {isVerifiedOriginalStockIchigoGroundU} from "./original-stock-ichigo-ground-u.mjs";
import {isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {STOCK_ICHIGO_UP_U_PROJECTILE,isIchigoUpUProjectile} from "./stock-ichigo-up-u.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const owned=new WeakSet();export const isOriginalIchigoUpUCombat=p=>owned.has(p);
export async function loadOriginalIchigoUpUCombat(){const [a,g]=await Promise.all([loadOriginalIchigoUpU(),loadOriginalHeavyGuard()]);if(!isOriginalIchigoUpU(a)||!g){a?.dispose();g?.dispose();return null;}
 const p=Object.freeze({a,g,dispose(){if(owned.delete(p)){a.dispose();g.dispose();}}});owned.add(p);return p;}
export function createIchigoUpUMedia(pack,{ground,impactFrame,impactAudio,getSfxGain,random=Math.random}={}){
 if(!isOriginalIchigoUpUCombat(pack)||!isVerifiedOriginalStockIchigoGroundU(ground?.action)||!isVerifiedOriginalIchigoGroundUFloorMedia(ground?.floor)||!impactFrame||!impactAudio)return null;
 const {a,g}=pack,track=createStockHitEffectTrack(e=>e.source===663?g.readGuard(e.age):impactFrame(e.age),{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({...a.audio,...g.audio,1:ground.floor.audio[1],6:impactAudio},[84,87,1,6,26],{getSfxGain});const play=id=>{sound.play(id);track.cue(id);};let shine=0;
 return {unlock:sound.unlock,dispose:sound.destroy,drawActor:(ctx,v)=>v.active==="ichigo-up-u"&&a.draw(ctx,v),
  drawProjectiles(ctx,shots=[]){for(const s of shots){if(!isIchigoUpUProjectile(s))continue;const c=ground.action.projectileFrame(s.frame);if(!c)throw Error("Missing original #107 W+U cell");ctx.save();try{ctx.translate(s.x,s.y);ctx.scale(s.facing,1);ctx.rotate(STOCK_ICHIGO_UP_U_PROJECTILE.rotation*Math.PI/180);ctx.scale(STOCK_ICHIGO_UP_U_PROJECTILE.scale,-STOCK_ICHIGO_UP_U_PROJECTILE.scale);ctx.drawImage(ground.action.projectileImage,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}},
  step(animation,receipt,battle){track.advance(animation);if(receipt.worldRan&&[84,87].includes(battle.p1.upUCue))play(battle.p1.upUCue);
   shine=receipt.worldRan&&battle.p1.upUShine?20:Math.max(0,shine-2);
   for(const c of receipt.contacts??[])if(c.id==="zh3"&&c.attacker==="p1"&&c.sourceAction==="up-u"){
    if(c.kind==="hit"){if(!sound.isPlaying(1))play(1);track.mark({source:679,...c.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});play(6);track.flash();track.startShake(6,400);}
    else{track.mark({source:663,...c.hitCenter,age:0,rotation:0,facing:c.effectFacing,add:true});play(26);track.flash(.15);track.startShake(6,400);if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,facing:battle.p2.facing,add:true});play(6);track.startShakeX(6,400);}}
   }
  },draw:track.draw,shine(ctx){track.shine(ctx,0);if(shine<=5)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#93f6f6";ctx.globalAlpha=shine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness};
}
