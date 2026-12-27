import {loadOriginalIchigoDownJ,isOriginalIchigoDownJ} from "./original-stock-ichigo-down-j.mjs";
import {loadOriginalStockHeavyHit,isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {loadOriginalRukiaSteelHitAudio,isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const owned=new WeakSet();export const isOriginalIchigoDownJCombat=p=>owned.has(p);
export async function loadOriginalIchigoDownJCombat(){
 const [a,h,g,s]=await Promise.all([loadOriginalIchigoDownJ(),loadOriginalStockHeavyHit(),loadOriginalHeavyGuard(),loadOriginalRukiaSteelHitAudio()]);
 if(!isOriginalIchigoDownJ(a)||!isVerifiedOriginalStockHeavyHit(h)||!g||!isOriginalRukiaSteelHitAudio(s)){for(const p of [a,h,g,s])p?.dispose();return null;}
 const p=Object.freeze({a,h,g,s,dispose(){if(owned.delete(p))for(const v of [a,h,g,s])v.dispose();}});owned.add(p);return p;
}
export function createIchigoDownJMedia(pack,{getSfxGain,narutoFx,breakFrame,breakAudio,random=Math.random}={}){
 if(!isOriginalIchigoDownJCombat(pack)||!narutoFx||!breakFrame||!breakAudio)return null;
 const {a,h,g,s}=pack,track=createStockHitEffectTrack(e=>e.source===651? h.frames[Math.max(0,e.age-1)]?{image:h.image,cell:h.frames[Math.max(0,e.age-1)]}:null:
   e.source===663?g.readGuard(e.age):e.source===679?breakFrame(e.age):e.source===662&&narutoFx.frames[Math.max(0,e.age-1)]?{image:narutoFx.atlas,cell:narutoFx.frames[Math.max(0,e.age-1)]}:null,{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({...a.audio,...h.audio,...g.audio,31:s.audio,6:breakAudio},[84,172,1,9,26,31,6],{getSfxGain});
 const play=id=>{sound.play(id);track.cue(id);};
 return {unlock:sound.unlock,dispose:sound.destroy,drawActor(ctx,v){if(v.active!=="ichigo-down-j")return false;ctx.save();try{if(v.steelBody){ctx.shadowColor="white";ctx.shadowBlur=10;}return a.draw(ctx,v);}finally{ctx.restore();}},
  step(animation,receipt,battle){track.advance(animation);
   if(receipt.worldRan){if([84,172].includes(battle.p1.downJCue))play(battle.p1.downJCue);if(battle.p1.downJShake)track.startShake(2,500);}
   for(const c of receipt.contacts??[]){if(c.id==="kj1"&&c.hitType===3&&c.attacker==="p1"){
     if(c.kind==="hit"){if(!sound.isPlaying(1))play(1);track.mark({source:651,...c.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});play(9);track.flash();track.startShake(6,400);}
     else{track.mark({source:663,...c.hitCenter,age:0,facing:c.effectFacing,rotation:0,add:true});play(26);track.flash(.1);track.startShake(6,400);
       if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,facing:battle.p2.facing,rotation:0,add:true});play(6);track.startShakeX(6,400);}}
    }else if(c.attacker==="p2"&&c.kind==="steel"){track.mark({source:662,...c.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});play(31);track.flash();}}
  },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness};
}
