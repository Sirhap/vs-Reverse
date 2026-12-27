import {isRenjiBlockContact} from "./stock-renji-guard.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
// Original Renji direction-J effects. Source Type5 #679 and steel Type1
// #519 use different PCM from the ordinary slash; first-form Ichigo flies.
import {isOriginalRenjiDirectionJ,isOriginalRenjiGroundU,isOriginalRenjiDownU} from "./original-stock-renji.mjs";
import {isOriginalRenjiDirectionMedia} from "./original-stock-renji-direction-media.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {findOriginalIchigoZhao3HurtCell} from "./original-ichigo-zhao3-hurt.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createRenjiDirectionJMedia(entry,slash,{getSfxGain}={}){
 if(!isOriginalRenjiDirectionJ(entry?.renjiDirection)||!isOriginalRenjiDirectionMedia(entry.renjiMedia)||!isVerifiedOriginalFirstJFx(slash))return null;
 const {impact,floor,fly,ko,steel}=entry.renjiMedia,source=entry.renjiDirection,events=[208,216,252,254],u=entry.renjiU;
 if(u&&(!isOriginalRenjiGroundU(u)||!isOriginalTentenType6(entry.renjiUImpact)||!isOriginalIchigoHurtVoice(entry.renjiUHurtVoice)))return null;
 const d=entry.renjiDownU,de=d?[333,336]:[];if(d&&(!u||!isOriginalRenjiDownU(d)))return null;
 const air=entry.renjiAir,ae=air?[87,101,107]:[];
 const ue=u?[297,299,381,383,391,397,405]:[];
 const th=entry.renjiThrow1,thCues=th?.cues(428),th2=entry.renjiThrow2;
 const track=createStockHitEffectTrack(e=>e.source===603?entry.renjiGuard.sample(e.age):e.source===397?entry.renjiCatchFx.read(e.age):e.source===651?entry.renjiThrowHit.frames[Math.max(0,e.age-1)]&&e.age<15?{image:entry.renjiThrowHit.image,cell:entry.renjiThrowHit.frames[Math.max(0,e.age-1)]}:null:[280,246].includes(e.source)?readOriginalRukiaAirUFloorEffectFrame(entry.renjiHeavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age):e.source===679?impact.read(e.age):e.source===507?entry.renjiUImpact?.readImpact(e.age):e.source===519?
   slash.frames[Math.max(0,e.age-1)]?{image:slash.atlas,cell:slash.frames[Math.max(0,e.age-1)]}:null:
   floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age),{spliceOnExpiry:true,stackShine:true});
 const sounds=createLocalRoundAudio({...(entry.renjiGuard?{603:entry.renjiGuard.audio}:{}),...Object.fromEntries(events.map(f=>[f,source.sound(f)])),...Object.fromEntries(ue.map(f=>[f,u.sound(f)])),...Object.fromEntries(de.map(f=>[f,d.sound(f)])),...Object.fromEntries(ae.map(f=>[f,air.sound(f)])),...(th2?{456:th2.cues(456)[0],457:th2.cues(457)[0]}:{}),...(th?{428:thCues[0],1428:thCues[1],25:entry.renjiCatchFx.audio,9:entry.renjiThrowHit.audio[9]}:{}),...(air?{19:entry.renjiHeavyFloor.audio}:{}),2:fly.audio[2],6:impact.audio,16:floor.audio[16],22:floor.audio[22],31:steel.audio,...(u?{3:entry.renjiUHurtVoice.audio[3],29:entry.renjiUImpact.voice}:{})},
   [...(entry.renjiGuard?[603]:[]),...events,...ue,...de,...ae,...(th2?[456,457]:[]),...(th?[428,1428,25,9]:[]),...(air?[19]:[]),2,6,16,22,31,...(u?[3,29]:[])],{getSfxGain});
 const profile=stockQualityProfile(loadStockQuality()),play=id=>{track.cue(id);sounds.play(id);};
 let flashes=[];
 const addFlash=(color,alpha)=>{if(flashes.length>3)flashes.shift();flashes.push({color,alpha});};
 return Object.freeze({
  unlock:sounds.unlock,
  step(animation,receipt,battle){
   track.advance(animation);const loss=stockShineLoss(profile,animation);
   if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
   const bisha=battle.p2.renjiBisha;
   if(animation&&bisha?.shines?.length)for(const color of bisha.shines)addFlash(color,color===16777215?30:20);
   if(receipt.worldRan){
    const s=battle.p2.renjiDirectionJ;
    if([456,457].includes(battle.p2.renjiThrow?.cueFrame))play(battle.p2.renjiThrow.cueFrame);
    if(battle.p2.renjiThrow?.cueFrame===428){play(428);play(1428);}
    if(s?.soundFrame)play(s.soundFrame);
    if(battle.p2.renjiAir?.soundFrame)play(battle.p2.renjiAir.soundFrame);
    if(battle.p2.renjiDownU?.soundFrame)play(battle.p2.renjiDownU.soundFrame);
    if(battle.p2.renjiGroundU?.soundFrame)play(battle.p2.renjiGroundU.soundFrame);
    if(battle.p2.renjiBisha?.shine!=null)addFlash(battle.p2.renjiBisha.shine,20);
    for(const color of s?.shines??[])addFlash(color,color===16777215?30:20);
    if(s?.shake)track.startShake(2*Math.max(s.shake.x,s.shake.y),0);
    for(const e of battle.p1.zhao3Events??[]){
     if(e.type==="victim-voice"){if(!sounds.isPlaying(2))play(2);continue;}
     if(e.type==="heavy-floor"){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(e.shakeY*2,0);play(19);continue;}
     if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
     track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);
    }
   }
   for(const h of receipt.contacts){
    if(isRenjiBlockContact(h)){
     track.mark({source:603,...h.hitCenter,facing:h.effectFacing,age:0,add:true});play(603);
     if(h.kind==="break"){track.mark({source:679,...h.hitCenter,facing:h.breakFacing,age:0,add:true});track.startShakeX(6,400);play(6);}
    }else if(th&&h.attacker==="p2"&&h.id==="sh2"&&h.hitType===11){
     track.mark({source:397,...h.hitCenter,age:0});play(25);
    }else if(th&&h.attacker==="p2"&&h.id==="sh12"&&h.hitType===3){
     track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(9);addFlash(16777215,20);track.startShake(6,400);
     if(h.hpAfter>0&&!sounds.isPlaying(2)&&!sounds.isPlaying(3)&&Math.random()<=.5)play(entry.renjiUHurtVoice.order[Math.floor(Math.random()*2)]);
    }else if(h.attacker==="p2"&&(["kj1","cbs2"].includes(h.id)||h.id===null&&entry.energyBurst)&&h.hitType===5){
     track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(6);addFlash(16777215,20);track.startShake(6,400);
    }else if(u&&h.attacker==="p2"&&(h.id==="zh1"||h.id==="tz"||h.id==="sh22"||h.id==="bs2"||h.id==="sbs"||h.detachedSymbol===283&&h.id==="zh2")&&h.hitType===6){
     track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
     play(29);addFlash(16777215,20);track.startShake(6,400);
     if(h.id!=="tz"&&h.id!=="sh22"&&h.id!=="bs2"&&h.id!=="sbs"&&h.hpAfter>0&&!sounds.isPlaying(2)&&!sounds.isPlaying(3)&&Math.random()<=.5)play(entry.renjiUHurtVoice.order[Math.floor(Math.random()*2)]);
    }else if(h.target==="p2"&&h.kind==="steel"){
     track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(31);addFlash(16777215,20);
    }
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="zhao3-fly"||a.slot!=="p1")return false;
   const f=findOriginalIchigoZhao3HurtCell(fly,a.frame,a.childFrame);
   const k=ko.actor.ichigo.find(c=>c.frame===(a.frame>=805&&a.frame<814?805:a.frame>=814&&a.frame<823?814:a.frame));
   const cell=f??k,image=f?fly.image:k?ko.images.ichigo:null;
   if(!cell||!image)return false;
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width??cell.sw,cell.height??cell.sh);}finally{ctx.restore();}
   return true;
  },
  draw:track.draw,shiftY:track.shiftY,shiftX:track.shiftX,
  shine(ctx){
   ctx.save();try{ctx.globalCompositeOperation="lighter";for(const f of flashes){ctx.globalAlpha=f.alpha/100;ctx.fillStyle="#"+f.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}
  },
  witness:()=>({...track.witness(),flashes:flashes.map(f=>({...f}))}),
  dispose:sounds.destroy
 });
}
