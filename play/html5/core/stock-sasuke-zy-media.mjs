// Signed #966 source contacts: native Type3 K3, Type5 down J pull and
// Type9 upward J with its original attached lightning and real fly recovery.
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalSasukeZyChain,isOriginalSasukeZyDownJ,isOriginalSasukeZyUpJ} from "./original-stock-sasuke-zy.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isSasukeZyGuardEntry} from "./stock-sasuke-zy-guard-sample.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {findOriginalIchigoZhao3HurtCell} from "./original-ichigo-zhao3-hurt.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeZyJ3Media(entry,{getSfxGain,rng=Math.random,slash}={}){
 if(entry?.id!=="sasuke_zy"||!isOriginalSasukeZyChain(entry.zyChain)||!isOriginalStockHeavyContact(entry.zyHeavy)||!isOriginalIchigoHurtVoice(entry.zyVoice))return null;
 const heavy=entry.zyHeavy,voice=entry.zyVoice,launch=entry.zyLaunch,down=isOriginalSasukeZyDownJ(entry.zyDownJ)&&isOriginalLaunchImpactMedia(launch),
   up=isOriginalSasukeZyUpJ(entry.zyUpJ)&&isOriginalStockShockImpact(entry.zyShock)&&isOriginalTentenType6(entry.zySteelFx)&&isOriginalLaunchImpactMedia(launch);
 const guard=isSasukeZyGuardEntry(entry)?entry.zyGuard:null,bullet=!!entry.zyGroundU&&!!slash;
 const sound=createLocalRoundAudio({...voice.audio,...(entry.zyCatchFx?{25:entry.zyCatchFx.audio}:{}),9:heavy.audio[9],...(bullet?{1:slash.audio.hit}:{}),...(entry.zyUpU?{29:entry.zySteelFx.voice,"heavy-slash-guard":entry.zyHeavySlashGuard.audio}:{}),...(guard?{14:guard.audio[14],26:guard.audio[26],"shock-guard":entry.zyShockGuard.audio,...(entry.zySlashGuard?{"slash-guard":entry.zySlashGuard.audio}:{})}:{}),...(down?{6:launch.impact.audio}:{}),...(up?{16:launch.floor.audio[16],22:launch.floor.audio[22],31:launch.steel.audio}:{})},[2,3,9,...(entry.zyCatchFx?[25]:[]),...(bullet?[1]:[]),...(entry.zyUpU?[29,"heavy-slash-guard"]:[]),...(guard?[14,26,"shock-guard",...(entry.zySlashGuard?["slash-guard"]:[])]:[]),...(down?[6]:[]),...(up?[16,22,31]:[])],{getSfxGain});
 const playHurtVoice=()=>{if(!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5){const id=voice.order[Math.floor(rng()*voice.order.length)];sound.play(id);return id;}return null;};
 const playFlyVoice=()=>{if(sound.isPlaying(2)||sound.isPlaying(3))return false;sound.play(2);return true;};
 const shock=up?createSasukeShockMedia(entry.zyShock,{playHurtVoice,playFlyVoice},["kj2","zh2","sh22"],{getSfxGain,fly:true}):null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===397)return entry.zyCatchFx.read(e.age);
  if(e.guardType===6)return entry.zyHeavySlashGuard.read(e.age);if(e.guardType===1)return entry.zySlashGuard.read(e.age);if(e.guardType===9)return entry.zyShockGuard.read(e.age);if(e.guardType)return guard.frame(e.guardType,e.age);
  if(e.source===519){const cell=slash.frames[Math.max(0,e.age-1)];return cell?{image:slash.atlas,cell}:null;}if(e.source===679)return launch.impact.read(e.age);
  if(e.source===507)return entry.zySteelFx.readImpact(e.age);
  if([543,261].includes(e.source))return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 let cyan=0;const quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({unlock(){sound.unlock();shock?.unlock();},step(animation,contacts,battle,prior){track.advance(animation);shock?.step(animation,contacts,battle);cyan=Math.max(0,cyan-stockShineLoss(quality,animation));
  if(down&&battle?.p2.zyDownJ!==prior?.p2.zyDownJ&&battle?.p2.zyDownJ?.shine===16777215)track.flash(.2);
  if(up&&battle?.p2.zyUpJ!==prior?.p2.zyUpJ&&battle?.p2.zyUpJ?.shine===9720574||battle?.p2.zyDownU!==prior?.p2.zyDownU&&battle?.p2.zyDownU?.shine===9720574)cyan=20;
  for(const h of contacts)if(guard&&(h.attacker==="p2"||h.attacker==="p1"&&h.target==="p2"&&h.id==="k1")&&["block","break"].includes(h.kind)){
   const type=h.attacker==="p1"?2:h.hitType,cue=type===6?"heavy-slash-guard":type===1?"slash-guard":type===2?14:type===9?"shock-guard":26;track.mark({source:{1:603,2:571,3:554,5:663,6:602,9:828}[type],guardType:type,...h.hitCenter,age:0,add:true,facing:h.facing});sound.play(cue);track.cue(cue);
   if(type!==1&&type!==2){track.flash(.15);track.startShake(6,400);}
   if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle[h.target].facing});sound.play(6);track.cue(6);track.startShakeX(6,400);}
  }else if(entry.zyUpU&&h.attacker==="p2"&&h.kind==="hit"&&h.detachedSymbol===764&&h.hitType===6){
   track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(29);track.cue(29);track.flash(.2);track.startShake(6,400);playHurtVoice();
  }else if(bullet&&h.attacker==="p2"&&h.kind==="hit"&&h.detachedSymbol===615&&h.hitType===1){
   track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(1);track.cue(1);
  }else if(entry.zyCatchFx&&h.attacker==="p2"&&h.kind==="hit"&&h.hitType===11&&["sh1","sh2"].includes(h.id)){track.mark({source:397,...h.hitCenter,age:0});sound.play(25);track.cue(25);
  }else if(h.attacker==="p2"&&h.kind==="hit"&&["k3","sh12"].includes(h.id)&&h.hitType===3){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(9);track.cue(9);track.flash(.2);track.startShake(6,400);playHurtVoice();
  }else if(down&&h.attacker==="p2"&&h.kind==="hit"&&h.id==="kj1"&&h.hitType===5){
   track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(6);track.cue(6);track.flash(.2);track.startShake(6,400);
  }else if(up&&h.kind==="steel"&&h.target==="p2"){
   track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(31);track.cue(31);track.flash();
  }
  if(up&&battle.p1!==prior?.p1)for(const e of battle.p1.zhao3Events??[]){
   if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
   track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);
  }
 },drawReaction(ctx,a){
  if(guard&&a.slot==="p1"&&a.active==="guard"){
   const c=findOriginalStockIchigoGuardCell(guard.actor,a.frame);if(!c)return false;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(guard.actor.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}return true;
  }
  if(!up||a.active!=="zhao3-fly"||a.slot!=="p1")return false;
  const f=findOriginalIchigoZhao3HurtCell(launch.fly,a.frame,a.childFrame),k=launch.ko.actor.ichigo.find(c=>c.frame===(a.frame>=805&&a.frame<814?805:a.frame>=814&&a.frame<823?814:a.frame)),cell=f??k,image=f?launch.fly.image:k?launch.ko.images.ichigo:null;
  if(!cell||!image)return false;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(shock.tintedImage(a,image),cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width??cell.sw,cell.height??cell.sh);}finally{ctx.restore();}return true;
 },draw(ctx){track.draw(ctx);shock?.draw(ctx);},shine(ctx){track.shine(ctx);shock?.shine(ctx);if(cyan){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=cyan/100;ctx.fillStyle="#9452fe";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftY:()=>track.shiftY()+(shock?.shiftY()??0),
 witness:()=>({...track.witness(),shock:shock?.witness(),cyan}),dispose(){sound.destroy();shock?.dispose();}});
}
