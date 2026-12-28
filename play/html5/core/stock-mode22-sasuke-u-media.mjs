import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createMode22SasukeUMedia(entry,{getSfxGain,steelFist,slashFx}={}){
 if(!isOriginalMode22SasukePlayerEntry(entry)||!isVerifiedOriginalNarutoJ1Fx(steelFist)||!isVerifiedOriginalFirstJFx(slashFx))return null;
 const floor=entry.mode22UFloor,heavy=entry.mode22UImpact;
 const audio=createLocalRoundAudio({...floor.audio,...heavy.audio,...Object.fromEntries([155,53,50].map(id=>[id,entry.mode22U.sound(id)])),62:entry.mode22UpU.sound(62),115:entry.mode22DownU.sound(115),118:entry.mode22DownU.sound(118),31:entry.mode22SteelAudio.audio,sj115:entry.mode22DownJ.sound(115),sj118:entry.mode22DownJ.sound(118),...Object.fromEntries([50,53,115,118,155].map(id=>["wj"+id,entry.mode22UpJ.sound(id)])),27:slashFx.audio.hit},[1,9,16,22,155,53,50,62,115,118,31,"sj115","sj118","wj50","wj53","wj115","wj118","wj155",27],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===519?slashFx.frames[Math.max(0,m.age-1)]&&{image:slashFx.atlas,cell:slashFx.frames[Math.max(0,m.age-1)]}:m.source===662?steelFist.frames[Math.max(0,m.age-1)]&&{image:steelFist.atlas,cell:steelFist.frames[Math.max(0,m.age-1)]}:m.source===651?heavy.frames[Math.max(0,m.age-1)]&&{image:heavy.image,cell:heavy.frames[Math.max(0,m.age-1)],blendMode:"add"}:floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age));
 const play=id=>{audio.play(id);track.cue(id);};
 const shock=createSasukeShockMedia(entry.mode22Shock,{playHurtVoice(){const allowed=!audio.isPlaying(1)&&Math.random()<=.5;if(allowed)play(1);return allowed;},playFlyVoice(){if(!audio.isPlaying(1))play(1);}},["zh2","kj1","kj2"],{getSfxGain,attackerSeat:"p1",fly:["kj1","kj2"]});
 if(!shock)return null;
 const quality=stockQualityProfile(loadStockQuality());let cyan=0,shadows=[],active=false,retained=false,counter=0;const isShadow=a=>a.active==="sasuke-up-u"&&a.mode22UpU?.shadow===true||a.active==="sasuke-down-j"&&a.mode22DownJ?.shadow===true;
 return Object.freeze({unlock:()=>{audio.unlock();shock.unlock();},advance(animation,battle,previous){
  track.advance(animation);cyan=Math.max(0,cyan-stockShineLoss(quality,animation));shock.step(animation,battle.tick!==previous.tick?battle.contacts:[],battle);
  if(animation){if(active&&counter++>1){counter=0;if(isShadow(previous.p1)){const a=previous.p1;shadows.push({action:a.active,frame:a.frame,x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8});}}for(let i=0;i<shadows.length;i++){shadows[i].alpha-=.1;if(shadows[i].alpha<=0)shadows.splice(i,1);}if(!active&&!shadows.length)retained=false;}
  if(battle.tick===previous.tick)return;
  if(!isShadow(previous.p1)&&isShadow(battle.p1)){if(!retained)counter=0;active=retained=true;}
  if(isShadow(previous.p1)&&!isShadow(battle.p1))active=false;
  for(const id of battle.p1.mode22UpU?.soundIds??[])play(id);for(const id of battle.p1.mode22DownU?.soundIds??[])play(id);if(battle.p1.mode22DownU?.shine)cyan=20;
  const wj=battle.p1.mode22UpJ;for(const id of wj?.soundIds??[])play("wj"+id);if(wj?.shine)cyan=20;
  for(const h of battle.contacts)if(h.sourceAction==="up-j"&&h.id==="kj21"){if(!audio.isPlaying(1)&&Math.random()<=.5)play(1);play(27);track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});}
  const sj=battle.p1.mode22DownJ;if(sj?.soundId)play("sj"+sj.soundId);if(sj?.shine)cyan=20;
  for(const h of battle.contacts)if(h.kind==="steel"&&h.target==="p1"){track.mark({source:662,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();play(31);}
  const u=battle.p1.mode22GroundU;if(u?.soundId)play(u.soundId);
  for(const h of battle.contacts)if(h.sourceAction==="ground-u"&&["zh12","zh3","zh31"].includes(h.id)){
   if(!audio.isPlaying(1)&&(h.hitVO.hurtType===1||Math.random()<=.5))play(1);play(9);track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();track.startShake(6,400);
  }
  const a=battle.p2;
  if(a.groundUFly!==previous.p2.groundUFly&&isStockNarutoGroundUFlyState(a.groundUFly))for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
   const cue=e.effects[0];track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});play(cue.soundId);
  }
 },drawReaction(ctx,a){
  if(a.timeline!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
  const m=[1046,1061].includes(a.frame)?entry.mode22UExtra:entry.mode22UHurt,c=m.find(a.frame,a.childFrame??0);
  if(!c)throw Error("Missing original Naruto U reaction "+a.frame);
  ctx.save();try{ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.drawImage(m.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
  return true;
 },drawShadows(ctx){for(const a of [...shadows].reverse()){ctx.save();try{ctx.globalAlpha*=a.alpha;(a.action==="sasuke-down-j"?entry.mode22DownJ:entry.mode22UpU).draw(ctx,a.frame,a.x,a.y,a.facing,{shadow:true});}finally{ctx.restore();}}},draw(ctx){track.draw(ctx);shock.draw(ctx);},tintedImage:image=>image?shock.tintedImage({slot:"p2"},image):image,shiftY:()=>track.shiftY()+shock.shiftY(),shine:ctx=>{track.shine(ctx,0);shock.shine(ctx);if(cyan){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=cyan/100;ctx.fillStyle="#09e3e3";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},witness:()=>({...track.witness(),shock:shock.witness(),cyan:cyan/100}),dispose:()=>{audio.destroy();shock.dispose();}});
}
