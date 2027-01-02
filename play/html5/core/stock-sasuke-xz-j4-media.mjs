import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {startStockAttachedFire,stepStockAttachedFire,drawStockAttachedFire} from "./stock-attached-fire.mjs";
import {isOriginalKenshinChain} from "./original-stock-kenshin.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isOriginalKonanBisha,isOriginalKonanThrows,isOriginalKonanThirdJ,isOriginalKonanDownJ,isOriginalKonanUpJ,isOriginalKonanGroundU,isOriginalKonanDownU,isOriginalKonanUpU,isOriginalKonanAirU} from "./original-stock-konan.mjs";
import {withByakuyaDirectionMedia} from "./stock-byakuya-direction-media.mjs";
import {isOriginalByakuyaChain} from "./original-stock-byakuya.mjs";
import {isOriginalIkkakuChain} from "./original-stock-ikkaku.mjs";
import {isOriginalIchigoNeixuChain} from "./original-stock-ichigo-neixu.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isOriginalKenpachiChain} from "./original-stock-kenpachi.mjs";
import {isOriginalIchigoZeroChain,isOriginalIchigoZeroDirectionJ} from "./original-stock-ichigo-zero.mjs";
import {isOriginalSasukeXzJ4} from "./original-stock-sasuke-xz.mjs";
import {isOriginalSasukeThirdJ} from "./original-stock-sasuke-third-j.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Original shared Type6 #507/#29; victim #642's two ordinary hurt voices are not #737's.
export function createSasukeXzJ4Media(entry,{getSfxGain}={}){
 if(!isOriginalSasukeXzJ4(entry?.j4)||!isOriginalTentenType6(entry?.j4Impact))return null;
 return createHeavyMedia(entry.j4Impact,{2:entry.j4.sound(2),3:entry.j4.sound(3)},"k4",{getSfxGain,catchFx:entry.xzCatchFx});
}
export function createSasukeJ3Media(entry,{getSfxGain}={}){
 if(!isOriginalSasukeThirdJ(entry?.j3)||!isOriginalTentenType6(entry?.j3Impact)||!isOriginalIchigoHurtVoice(entry?.j3HurtVoice))return null;
 return createHeavyMedia(entry.j3Impact,entry.j3HurtVoice.audio,"k3",{getSfxGain,catchFx:entry.throwHit,superFinish:!!entry.superEntry});
}
export function createKenshinJ3Media(entry,{getSfxGain}={}){
 if(!isOriginalKenshinChain(entry?.kenshinChain)||!isOriginalTentenType6(entry?.kenshinType6)||!isOriginalIchigoHurtVoice(entry?.kenshinHurtVoice))return null;
 const heavy=createHeavyMedia(entry.kenshinType6,entry.kenshinHurtVoice.audio,["k3","kj21","zh3","sh12","sh22","bs1","sbs","cbs1"],{getSfxGain,catchFx:entry.kenshinCatchFx,flyVoiceOwned:true});
 return Object.freeze({...heavy,step(animation,contacts){heavy.step(animation,contacts.filter(c=>c.kind==="hit"));}});
}
export function createKonanJ3Media(entry,{getSfxGain,magicAudio}={}){
 if(entry?.id!=="konan")return null;
 const heavyReady=(isOriginalKonanBisha(entry.konanBisha)||isOriginalKonanThrows(entry.konanThrows)||isOriginalKonanThirdJ(entry.konanJ3)||isOriginalKonanDownJ(entry.konanDownJ)||isOriginalKonanGroundU(entry.konanGroundU)||isOriginalKonanDownU(entry.konanDownU)||isOriginalKonanUpU(entry.konanUpU)||isOriginalKonanAirU(entry.konanAirU))&&isOriginalTentenType6(entry.konanType6)&&isOriginalIchigoHurtVoice(entry.konanHurtVoice);
 const lightReady=isOriginalKonanUpJ(entry.konanUpJ)&&entry.konanMagic&&magicAudio;
 const uReady=(isOriginalKonanBisha(entry.konanBisha)||isOriginalKonanGroundU(entry.konanGroundU))&&isOriginalStockGuardBreakEffects(entry.konanType5),duReady=isOriginalKonanDownU(entry.konanDownU),uuReady=isOriginalKonanUpU(entry.konanUpU)&&entry.konanCatchFx&&entry.konanFire;
 const guardReady=isVerifiedOriginalNarutoGuardPack(entry.konanGuard)&&isOriginalStockGuardBreakEffects(entry.konanType5);
 if(!heavyReady&&!lightReady&&!guardReady)return null;
 const heavy=heavyReady?createHeavyMedia(entry.konanType6,entry.konanHurtVoice.audio,["k3","kj1","zh2","tz","tz2","tz3","tz4","sh12","sh22","sbs1"],{getSfxGain,catchFx:entry.konanThrows?entry.konanCatchFx:null,flyVoiceOwned:hit=>hit.detachedSymbol===397&&hit.id==="sbs1"}):null,launch=entry.konanLaunch;
 if(!launch&&!lightReady&&!uReady&&!duReady&&!uuReady&&!guardReady)return heavy;
 const floor=launch?createStockHitEffectTrack(e=>launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age),{spliceOnExpiry:true}):null;
 const magic=lightReady?createStockHitEffectTrack(e=>{const cell=entry.konanMagic.frames[Math.max(0,e.age-1)];return cell?{image:entry.konanMagic.image,cell}:null;}):null;
 const type5=uReady||guardReady?createStockHitEffectTrack(e=>entry.konanType5.read(e.age)):null;
 const guard=guardReady?createStockHitEffectTrack(e=>{const cell=entry.konanGuard.layout.contact[Math.max(1,e.age)-1];return cell?{image:entry.konanGuard.images.contact,cell}:null;}):null;
 const cast=duReady?createStockHitEffectTrack(()=>null):null;
 const upper=uuReady?createStockHitEffectTrack(e=>e.source===397?entry.konanCatchFx.read(e.age):entry.konanFire.read(825,Math.max(0,e.age-1))):null;
 const quality=stockQualityProfile(loadStockQuality());let fireShine=0,attachedFire=null;
 const buffers={...(uReady||guardReady?{6:entry.konanType5.audio}:{}),...(guardReady?{14:entry.konanGuard.audio.contact}:{}),...(launch?{16:launch.floor.audio[16],22:launch.floor.audio[22]}:{}),...(lightReady?{3:magicAudio}:{}),...(uuReady?{25:entry.konanCatchFx.audio,15:entry.konanFire.voice,293:entry.konanUpU.sound("child20")}:{})};
 const audio=createLocalRoundAudio(buffers,Object.keys(buffers).map(Number),{getSfxGain});
 let flyVoice=null;
 return Object.freeze({...heavy,unlock(){heavy?.unlock();audio.unlock();},
  step(animation,contacts,battle,prior,worldRan){
   heavy?.step(animation,contacts,battle,prior,worldRan);floor?.advance(animation);magic?.advance(animation);type5?.advance(animation);guard?.advance(animation);cast?.advance(animation);upper?.advance(animation);
   if(guard)for(const h of contacts)if(h.attacker==="p1"&&h.target==="p2"&&h.effectType===2&&["block","break"].includes(h.kind)){
    guard.mark({source:571,...h.hitCenter,age:0,add:true,facing:h.facing});guard.cue(14);audio.play(14);
    if(h.kind==="break"){type5.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle.p2.facing});type5.cue(6);audio.play(6);type5.startShakeX(6,400);}
   }
   if(upper){attachedFire=stepStockAttachedFire(attachedFire,animation,battle.p1);const loss=stockShineLoss(quality,animation);if(loss)fireShine=Math.max(0,fireShine-loss);
    if(worldRan)for(const child of battle.p2.konanUpUChildren??[])if(child.frame===20&&!(prior?.p2?.konanUpUChildren??[]).some(old=>old.id===child.id&&old.frame===20)){audio.play(293);upper.cue(293);}
    for(const h of contacts)if(h.kind==="hit"&&h.attacker==="p2"&&h.detachedSymbol===342){
     if(h.hitType===11){upper.mark({source:397,...h.hitCenter,age:0});audio.play(25);upper.cue(25);}
     if(h.hitType===7){upper.mark({source:825,...h.hitCenter,age:0,add:true});audio.play(15);upper.cue(15);upper.startShake(6,400);fireShine=20;attachedFire=startStockAttachedFire(battle.p1,h.hitCenter);}
    }
   }
   if(cast&&worldRan&&battle?.p2?.konanDownUChildren?.some(q=>!(prior?.p2?.konanDownUChildren??[]).some(old=>old.id===q.id)))cast.flash(.3);
   if(magic)for(const h of contacts)if(h.kind==="hit"&&h.attacker==="p2"&&h.id==="kj2"&&h.hitType===4){
    magic.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});audio.play(3);magic.cue(3);
   }
   if(type5)for(const h of contacts)if(h.kind==="hit"&&h.attacker==="p2"&&["zh1","bs","cbs"].includes(h.id)&&h.hitType===5){
    type5.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});type5.flash(.2);type5.startShake(6,400);audio.play(6);type5.cue(6);
   }
   if(floor&&worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type==="victim-voice")flyVoice=heavy.playFlyVoice();
    if(e.type==="normal-floor"||e.type==="low-floor"){
     floor.mark({source:e.symbol,x:e.x,y:e.y,age:0});floor.startShake(2*e.shakeY,500);
     audio.play(e.soundId);floor.cue(e.soundId);
    }
   }
  },
  draw(ctx){floor?.draw(ctx);heavy?.draw(ctx);magic?.draw(ctx);type5?.draw(ctx);guard?.draw(ctx);upper?.draw(ctx);if(upper)drawStockAttachedFire(ctx,entry.konanFire,attachedFire);},drawReaction(ctx,a){if(!launch)return false;ctx.save();try{if(attachedFire&&!attachedFire.finished&&a.slot==="p1")ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}finally{ctx.restore();}},
  shine:ctx=>{heavy?.shine(ctx);type5?.shine(ctx,0);cast?.shine(ctx,0);if(fireShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=fireShine/100;ctx.fillStyle="#ffff67";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftX:()=>type5?.shiftX()??0,shiftY:()=> (heavy?.shiftY()??0)+(floor?.shiftY()??0)+(type5?.shiftY()??0)+(upper?.shiftY()??0),witness:()=>({...heavy?.witness(),flyVoice,...(floor?{floor:floor.witness()}:{}),...(magic?{magic:magic.witness()}:{}),...(type5?{type5:type5.witness()}:{}),...(guard?{guard:guard.witness()}:{}),...(cast?{cast:cast.witness()}:{}),...(upper?{upU:upper.witness(),fireShine,attachedFire}:{} )}),
  dispose(){heavy?.dispose();audio.destroy();}
 });
}
export function createIkkakuJ3Media(entry,{getSfxGain}={}){
 if(entry?.id!=="ikkaku"||!isOriginalIkkakuChain(entry.ikkakuChain)||!isOriginalTentenType6(entry.ikkakuType6)||!isOriginalIchigoHurtVoice(entry.ikkakuHurtVoice))return null;
 return createHeavyMedia(entry.ikkakuType6,entry.ikkakuHurtVoice.audio,["k3","kj2","kj22","zh31","zh3","tk","sh22","cbs1"],{getSfxGain,catchFx:entry.ikkakuCatchFx});
}
export function createByakuyaJ3Media(entry,{getSfxGain,magicAudio}={}){
 if(entry?.id!=="byakuya"||!isOriginalByakuyaChain(entry.byakuyaChain)||!isOriginalTentenType6(entry.byakuyaImpact)||!isOriginalIchigoHurtVoice(entry.byakuyaVoice))return null;
 return withByakuyaDirectionMedia(entry,createHeavyMedia(entry.byakuyaImpact,entry.byakuyaVoice.audio,["k3","kj1","tz","bs1"],{getSfxGain}),{getSfxGain,magicAudio});
}
export function createKenpachiJ3Media(entry,{getSfxGain}={}){
 if(entry?.id!=="kenpachi"||!isOriginalKenpachiChain(entry.kenpachiChain)||!isOriginalTentenType6(entry.kenpachiType6)||!isOriginalIchigoHurtVoice(entry.kenpachiHurtVoice))return null;
 return createHeavyMedia(entry.kenpachiType6,entry.kenpachiHurtVoice.audio,["k3","kj2","kj21","tk","bs1","cbs1","cbs3"],{getSfxGain});
}
export function createNeixuJ3Media(entry,{getSfxGain}={}){
 if(!isOriginalIchigoNeixuChain(entry?.neixuChain)||!isOriginalTentenType6(entry?.neixuHeavy)||!isOriginalIchigoHurtVoice(entry?.neixuVoice))return null;
 return createHeavyMedia(entry.neixuHeavy,entry.neixuVoice.audio,["k3","kj1","zh1","tz","sh12"],{getSfxGain});
}
export function createZeroJ3Media(entry,{getSfxGain}={}){
 if(entry?.id!=="ichigo_zero"||!isOriginalIchigoZeroChain(entry.zeroChain)||!isOriginalTentenType6(entry.zeroHeavy)||!isOriginalIchigoHurtVoice(entry.zeroHurtVoice))return null;
 const heavy=createHeavyMedia(entry.zeroHeavy,entry.zeroHurtVoice.audio,["k3","kj1","kj2","zh1","tz","sh12"],{getSfxGain});
 const d=entry.zeroDirectionJ,dust=entry.zeroDirectionDust;
 if(!isOriginalIchigoZeroDirectionJ(d)||!dust)return heavy;
 const frames=[163,164,199,205],sound=createLocalRoundAudio({18:dust.audio[18],...Object.fromEntries(frames.map(f=>[f,d.sound(f)]))},[18,...frames],{getSfxGain});
 const effect=createStockHitEffectTrack(e=>dust.read(e.age)),profile=stockQualityProfile(loadStockQuality());
 let shine=0;const play=id=>{sound.play(id);effect.cue(id);};
 return Object.freeze({...heavy,unlock(){heavy.unlock();sound.unlock();},step(animation,contacts,battle,prior){
  heavy.step(animation,contacts);effect.advance(animation);const loss=stockShineLoss(profile,animation);if(loss)shine=Math.max(0,shine-loss);
  const a=battle?.p2,q=a?.zeroDirectionJ,gb=a?.zeroGroundBisha;
  if(gb?.dashCue&&gb!==prior?.p2.zeroGroundBisha){effect.mark({source:386,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,age:0});play(18);}
  if(q&&q!==prior?.p2.zeroDirectionJ){
   if(q.soundFrame)play(q.soundFrame);
   if(q.dashCue){effect.mark({source:386,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,age:0});play(18);}
   if(q.shine===9697014)shine=20;
  }
 },draw(ctx){effect.draw(ctx);heavy.draw(ctx);},shine(ctx){if(shine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#93f6f6";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}heavy.shine(ctx);},
 witness:()=>({...heavy.witness(),directionEffects:effect.witness(),directionShine:shine}),dispose(){heavy.dispose();sound.destroy();}});

}
function createHeavyMedia(impact,voice,strike,{getSfxGain,catchFx,superFinish=false,flyVoiceOwned=false}){
 const track=createStockHitEffectTrack(e=>e.source===397?catchFx.read(e.age):impact.readImpact(e.age));
 const sound=createLocalRoundAudio({...voice,29:impact.voice,...(catchFx?{25:catchFx.audio}:{})},[2,3,29,...(catchFx?[25]:[])],{getSfxGain});
 let voiceDecision=null;
 function playHurtVoice(){
  if(!sound.isPlaying(2)&&!sound.isPlaying(3)){
   const roll=Math.random(),voice=roll>.5?null:Math.random()<.5?3:2;
   voiceDecision={roll,voice};if(voice!==null){sound.play(voice);track.cue(voice);}
  }else voiceDecision={busy:true};
  return voiceDecision;
 }
 return Object.freeze({playHurtVoice,unlock:()=>sound.unlock(),step(animation,contacts){
  track.advance(animation);
  for(const hit of contacts)if(catchFx&&hit.attacker==="p2"&&(hit.id==="sh1"||hit.id==="sh2")&&hit.hitType===11){
   track.mark({source:397,...hit.hitCenter,age:0});sound.play(25);track.cue(25);
  }else if(hit.attacker==="p2"&&((Array.isArray(strike)?strike.includes(hit.id):hit.id===strike)||catchFx&&hit.id==="sh12"||superFinish&&hit.id==="cbs3")&&hit.hitType===6){
   // Source doHurt only rolls ordinary heavy voice for hurtType0; signed fly reactions own hurtType1 voice.
   const flyOwned=typeof flyVoiceOwned==="function"?flyVoiceOwned(hit):flyVoiceOwned;
   if(!flyOwned||hit.hitVO?.hurtType!==1)playHurtVoice();
   track.mark({source:507,...hit.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
   sound.play(29);track.cue(29);track.flash();track.startShake(6,400);
  }
 },playFlyVoice(){if(sound.isPlaying(2)||sound.isPlaying(3)||Math.random()>1)return false;sound.play(2);return true;},draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:()=>({...track.witness(),voiceDecision}),dispose:()=>sound.destroy()});
}
