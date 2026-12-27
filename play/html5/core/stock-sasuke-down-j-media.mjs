import {createSasukeSuperMedia} from "./stock-sasuke-super-media.mjs";
import {createSasukeCurseMedia} from "./stock-sasuke-curse-media.mjs";
// Original S+J #548 actor, shared Type9 shock, and #642 flying reaction sheets.
import {isSasukeType9GuardEntry} from "./stock-sasuke-type9-guard.mjs";
import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isOriginalSasukeAirU} from "./original-stock-sasuke-air-u.mjs";
import {isOriginalSasukeAirJ} from "./original-stock-sasuke-air-j.mjs";
import {isOriginalSasukeDownU} from "./original-stock-sasuke-down-u.mjs";
import {isOriginalSasukeUpU} from "./original-stock-sasuke-up-u.mjs";
import {isOriginalSasukeGroundU} from "./original-stock-sasuke-ground-u.mjs";
import {isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {isOriginalSasukeUpJ} from "./original-stock-sasuke-up-j.mjs";
import {isOriginalSasukeDownJ} from "./original-stock-sasuke-down-j.mjs";
import {isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {findOriginalIchigoZhao3HurtCell,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {createSasukeAirDashMedia} from "./stock-sasuke-air-dash-media.mjs";
import {createSasukeBishaPresentation} from "./stock-sasuke-bisha-presentation.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
export function createSasukeDownJMedia(entry,heavy,{getSfxGain,slashFx}={}){
 if(!isOriginalSasukeDownJ(entry?.downJ)||!isVerifiedOriginalIchigoZhao3Hurt(entry.downJFly)||!isVerifiedOriginalGroundKoArt(entry.downJKo)||!isOriginalRukiaSteelHitAudio(entry.steelAudio))return null;
 const upJ=isOriginalSasukeUpJ(entry.upJ)?entry.upJ:null;
 const groundU=isOriginalSasukeGroundU(entry.groundU)?entry.groundU:null;
 const downU=isOriginalSasukeDownU(entry.downU)?entry.downU:null;
 const upU=isOriginalSasukeUpU(entry.upU)?entry.upU:null;
 if(upJ&&!slashFx||(groundU||upU)&&!isVerifiedOriginalStockHeavyHit(entry.groundUImpact))return null;
 const shock=createSasukeShockMedia(entry.shock,heavy,[...(upJ?["kj1","kj2"]:["kj1"]),...(downU?["zh2"]:[]),...(entry.throw2?["sh22"]:[]),...(entry.bisha?["bs","sbs2","sbs","cbs1"]:[])],{getSfxGain,fly:["kj1","kj2","sh22","bs","sbs2","sbs"]});
 if(!shock)return null;
 const guard=isSasukeType9GuardEntry(entry),floor=entry.j3Impact.floor,track=createStockHitEffectTrack(e=>e.source===603?entry.slashGuard?.read(e.age):e.source===828?entry.shockGuard.read(e.age):e.source===679?entry.guardBreak.read(e.age):e.source===507?entry.j3Impact.readImpact(e.age):e.source===651?entry.groundUImpact.frames[Math.max(0,e.age-1)]?{image:entry.groundUImpact.image,cell:entry.groundUImpact.frames[Math.max(0,e.age-1)]}:null:e.source===519?slashFx.frames[Math.max(0,e.age-1)]?{image:slashFx.atlas,cell:slashFx.frames[Math.max(0,e.age-1)]}:null:floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const throwAudio=entry.throw1?{"throw-118":entry.throw1.soundAt(492)}:{};
 const upAudio=upJ?Object.fromEntries([50,53,115,118,155].map(id=>["up-"+id,upJ.sound(id)])):{};
 const uAudio=groundU?Object.fromEntries([50,53,155].map(id=>["u-"+id,groundU.sound(id)])):{};
 const airJ=isOriginalSasukeAirJ(entry.airJ)?entry.airJ:null,airAudio=airJ?{"air-j-50":airJ.sound(50),"air-j-53":airJ.sound(53)}:{};
 const airU=isOriginalSasukeAirU(entry.airU)?entry.airU:null,airUAudio=airU?Object.fromEntries([62,65,70].map(id=>["air-u-"+id,airU.sound(id)])):{};
 const upUAudio=upU?Object.fromEntries([53,62,155].map(id=>["up-u-"+id,upU.sound(id)])):{};
 const downAudio=downU?{"down-u-115":downU.sound(115),"down-u-118":downU.sound(118)}:{};
 const throw2Audio=entry.throw2?{"throw2-115":entry.throw2.soundAt(512),"throw2-118":entry.throw2.soundAt(514)}:{};
 const guardAudio=guard?{26:entry.shockGuard.audio,6:entry.guardBreak.audio,...(entry.slashGuard?{"slash-guard":entry.slashGuard.audio}:{})}:{};
 const sound=createLocalRoundAudio({115:entry.downJ.sound(115),118:entry.downJ.sound(118),16:floor.audio[16],22:floor.audio[22],31:entry.steelAudio.audio,...throw2Audio,...throwAudio,...upAudio,...uAudio,...downAudio,...upUAudio,...guardAudio,...airAudio,...airUAudio,...(groundU?{"u-heavy":entry.groundUImpact.audio[9]}:{}),...(upJ?{"up-hit":slashFx.audio.hit}:{})},[115,118,16,22,31,...Object.keys(throw2Audio),...Object.keys(throwAudio),...Object.keys(upAudio),...Object.keys(uAudio),...Object.keys(downAudio),...Object.keys(upUAudio),...(guard?[26,6,...(entry.slashGuard?["slash-guard"]:[])]:[]),...Object.keys(airAudio),...Object.keys(airUAudio),...(groundU?["u-heavy"]:[]),...(upJ?["up-hit"]:[])],{getSfxGain});
 const bishaClips=entry.bisha?new Map([[8,getOriginalKonAudioBuffers(entry.bishaAudio)[8]],[285,entry.bisha.soundAt(575)],[288,entry.bisha.soundAt(578)],...(entry.upBisha?[[118,entry.upBisha.soundAt(625)],[312,entry.upBisha.soundAt(626)]]:[])]):null;
 const bishaAudio=bishaClips?createLocalRoundAudio(Object.fromEntries(bishaClips),[...bishaClips.keys()],{getSfxGain}):null;
 const bisha=entry.bisha?createSasukeBishaPresentation(entry.bisha,entry.bishaCutIn,{audio:entry.bishaAudio,effects:entry.bishaEffects,upper:entry.upBisha,upperFace:entry.bishaFace1},buffer=>{for(const [id,clip] of bishaClips)if(buffer===clip){bishaAudio.play(id);break;}}):null;
 const superView=createSasukeSuperMedia(entry,heavy,getSfxGain);
 const curse=createSasukeCurseMedia(entry,getSfxGain);
 if(entry.superEntry&&!superView||entry.bisha&&!bisha||entry.wankai&&!curse)return null;
 const airDash=entry.airDashFx?createSasukeAirDashMedia(entry,getSfxGain):null;
 const quality=stockQualityProfile(loadStockQuality()),play=id=>{sound.play(id);track.cue(id);};
 let shade=[],active=false,retained=false,counter=0,serial=0,cyan=0,guardShine=0;
 const isShadow=a=>a?.active==="sasuke-super"&&a.sasukeSuper?.shadow||a?.active==="sasuke-bisha"&&a.sasukeBisha?.shadow||a?.active==="sasuke-throw2"&&a.sasukeThrow?.shadow===true||a?.active==="sasuke-down-j"&&a.sasukeDownJ?.shadow===true||a?.active==="sasuke-up-u"&&a.sasukeUpU?.shadow===true||a?.active==="sasuke-air-u"&&a.sasukeAirU?.shadow===true;
 return Object.freeze({
  unlock(){superView?.unlock();curse?.unlock();bishaAudio?.unlock();airDash?.unlock();sound.unlock();shock.unlock();},
  advance(animation,previous){superView?.advance(animation);curse?.advance(animation);bisha?.advance(animation);airDash?.advance(animation,previous);
   if(!animation)return;
   if(active&&counter++>1){counter=0;if(isShadow(previous))shade.push({id:++serial,action:previous.active,frame:previous.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,alpha:.8});}
   for(let i=0;i<shade.length;i++){shade[i].alpha-=.1;if(shade[i].alpha<=0)shade.splice(i,1);}
   if(!active&&!shade.length)retained=false;
  },
  step(animation,receipt,battle,previous){
   track.advance(animation);shock.step(animation,receipt.contacts,battle);cyan=Math.max(0,cyan-stockShineLoss(quality,animation));guardShine=Math.max(0,guardShine-stockShineLoss(quality,animation));
   const old=previous.p2,a=battle.p2;superView?.consume(battle,receipt,animation);curse?.consume(a.sasukeTransform,battle.p1.x,battle.camera.zoom);if(a.sasukeBisha)bisha?.consume(a.sasukeBisha,battle.p1.x,battle.camera.zoom);if(receipt.worldRan)airDash?.consume(a.sasukeDash);
   if(!isShadow(old)&&isShadow(a)){if(!retained)counter=0;active=retained=true;}
   if(isShadow(old)&&!isShadow(a))active=false;
   if(receipt.worldRan&&a.active==="sasuke-throw2"&&a.sasukeThrow.soundId)play("throw2-"+a.sasukeThrow.soundId);
   if(receipt.worldRan&&a.active==="sasuke-throw1"&&a.sasukeThrow.soundId)play("throw-118");
   if(receipt.worldRan&&a.active==="sasuke-down-j"){
    if(a.sasukeDownJ.soundId)play(a.sasukeDownJ.soundId);
    if(a.sasukeDownJ.shine)cyan=20;
   }
   if(receipt.worldRan&&a.active==="sasuke-air-u"){
    if(a.sasukeAirU.soundId)play("air-u-"+a.sasukeAirU.soundId);
    if(a.sasukeAirU.enteredFloor)track.startShake(3,500);
   }
   if(receipt.worldRan&&a.active==="sasuke-air-j"&&a.sasukeAirJ.soundId)play("air-j-"+a.sasukeAirJ.soundId);
   if(receipt.worldRan&&a.active==="sasuke-down-u"){
    for(const id of a.sasukeDownU.soundIds)play("down-u-"+id);
    if(a.sasukeDownU.shine)cyan=20;
   }
   if(receipt.worldRan&&a.active==="sasuke-up-u")for(const id of a.sasukeUpU.soundIds)play("up-u-"+id);
   if(receipt.worldRan&&a.active==="sasuke-up-j"){
    for(const id of a.sasukeUpJ.soundIds)play("up-"+id);
    if(a.sasukeUpJ.shine)cyan=20;
   }
   if(receipt.worldRan&&a.active==="sasuke-ground-u"&&a.sasukeGroundU.soundId)play("u-"+a.sasukeGroundU.soundId);
   if(receipt.worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);
   }
   for(const h of receipt.contacts)if(entry.slashGuard&&h.attacker==="p1"&&h.target==="p2"&&h.id==="k1"&&["block","break"].includes(h.kind)){
    track.mark({source:603,...h.hitCenter,age:0,facing:h.facing,add:true});play("slash-guard");
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:battle.p2.facing,add:true});track.startShakeX(6,400);play(6);}
   }else if(guard&&h.attacker==="p2"&&["zh2","bs","sbs2","sbs","cbs1"].includes(h.id)&&["block","break"].includes(h.kind)){
    track.mark({source:828,...h.hitCenter,age:0,facing:h.facing,add:true});track.startShake(6,400);play(26);guardShine=20;
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:battle.p1.facing,add:true});track.startShakeX(6,400);play(6);}
   }else if(h.attacker==="p2"&&["kj21","tz","cbs2"].includes(h.id)&&h.hitType===1&&h.kind==="hit"){
    track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play("up-hit");
   }else if(h.attacker==="p2"&&["zh12","zh3","zh31"].includes(h.id)&&h.hitType===3){
    if(h.id==="zh3")heavy.playHurtVoice();else heavy.playFlyVoice();track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();track.startShake(6,400);play("u-heavy");
   }else if(h.kind==="steel"&&h.target==="p2"){
    track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();play(31);
   }
  },
  drawShadows(ctx){airDash?.drawShadows(ctx);for(const a of [...shade].reverse()){ctx.save();try{ctx.globalAlpha*=a.alpha;(a.action==="sasuke-super"?entry.superSuccess:a.action==="sasuke-bisha"?entry.bisha:a.action==="sasuke-throw2"?entry.throw2:a.action==="sasuke-air-u"?airU:a.action==="sasuke-up-u"?upU:entry.downJ).draw(ctx,a.frame,a.x,a.y,a.facing,{shadow:true});}finally{ctx.restore();}}},
  drawActor(ctx,a){if(a.slot!=="p2")return false;if(a.active==="sasuke-ground-u")return groundU?.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing)??false;if(a.active==="sasuke-down-u")return downU?.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing)??false;if(a.active==="sasuke-up-u")return upU?.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing)??false;if(a.active==="sasuke-up-j")return upJ?.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing)??false;return a.active==="sasuke-down-j"&&entry.downJ.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{glow:a.steelBody});},
  drawReaction(ctx,a){
   if(a.slot!=="p1")return false;
   if(guard&&a.active==="guard"){
    const c=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!c)return false;
    ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}return true;
   }
   if(a.active!=="zhao3-fly")return false;
   const fly=findOriginalIchigoZhao3HurtCell(entry.downJFly,a.frame,a.childFrame),row=entry.downJKo.actor.ichigo.find(c=>c.frame===a.frame);
   const frame=fly?{image:entry.downJFly.image,cell:fly}:row?{image:entry.downJKo.images.ichigo,cell:row}:null;
   if(!frame)return false;
   const c=frame.cell;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);if(superView?.black(a))ctx.filter="brightness(0)";ctx.drawImage(shock.tintedImage(a,frame.image),c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}
   return true;
  },
  bishaHidden:()=>superView?.hidden()===true||bisha?.hidden()===true||curse?.hidden()===true,drawBishaBack:ctx=>superView?.back(ctx)||curse?.back(ctx)||bisha?.drawBack(ctx),tintedImage:shock.tintedImage,draw(ctx){superView?.draw(ctx);curse?.draw(ctx);bisha?.drawFlash(ctx);airDash?.draw(ctx);track.draw(ctx);shock.draw(ctx);},
  shine(ctx){superView?.shine(ctx);curse?.shine(ctx);bisha?.drawShine(ctx);track.shine(ctx,0);shock.shine(ctx);if(guardShine){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=guardShine/100;ctx.fillStyle="#8288d2";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}if(cyan){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=cyan/100;ctx.fillStyle="#09e3e3";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
  shiftX:track.shiftX,shiftY:()=>track.shiftY()+shock.shiftY()+(curse?.shiftY()??0)+(superView?.shiftY()??0),
  witness:()=>({...track.witness(),super:superView?.read(),shock:shock.witness(),airDash:airDash?.witness(),bisha:bisha?.read(),cyan:cyan/100,guardShine:guardShine/100,shadow:shade.map(v=>({...v})),shadowActive:active}),
  dispose(){superView?.dispose();curse?.dispose();bishaAudio?.destroy();airDash?.dispose();sound.destroy();shock.dispose();shade=[];}
 });
}
