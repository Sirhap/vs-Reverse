import {isOriginalKenpachiGround} from "./original-stock-kenpachi.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Original Type7 fire, Type5 magic heavy and steel-hit sword use distinct
// EffectModel entries. Fire's attached #73 clip tracks the victim until idle/down.
export function createKenpachiHeavyGroundMedia(entry,slash,j3,{getSfxGain,narutoFx}={}){
 const packs=entry?.kenpachiGround,launch=entry?.kenpachiLaunch,fire=entry?.kenpachiFire;
 if(!isOriginalStockShockImpact(entry?.kenpachiShock)||!isOriginalKenpachiGround(packs?.["down-u-21"],"down-u-21")||!isOriginalKenpachiGround(packs?.["up-u"],"up-u")||!isOriginalKenpachiGround(packs?.["down-j"],"down-j")||!isOriginalKenpachiGround(packs?.u,"u")||!isOriginalLaunchImpactMedia(launch)||!isOriginalStockFireImpact(fire)||!isVerifiedOriginalFirstJFx(slash)||!j3)return null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===397)return entry.kenpachiCatchFx.read(e.age);
  if(e.source===651){const cell=entry.kenpachiHeavy.frames[Math.max(0,e.age-1)];return cell?{image:entry.kenpachiHeavy.image,cell}:null;}
  if(e.source===690){const cell=entry.kenpachiMagic?.frames[Math.max(0,e.age-1)];return cell?{image:entry.kenpachiMagic.image,cell}:null;}
  if(e.source===603)return entry.kenpachiSlashGuard?.read(e.age);
  if(e.source===825)return fire.read(825,Math.max(0,e.age-1));
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===519){const c=slash.frames[Math.max(0,e.age-1)];return c?{image:slash.atlas,cell:c}:null;}
  return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
 });
 const sound=createLocalRoundAudio({...(entry.kenpachiThrow1?{9:entry.kenpachiHeavy.audio[9],25:entry.kenpachiCatchFx.audio}:{}),...(entry.kenpachiAirU?{3:narutoFx.audio.hit}:{}),...(entry.kenpachiSlashGuard?{2:entry.kenpachiSlashGuard.audio}:{}),15:fire.voice,6:launch.impact.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],31:launch.steel.audio},[...(entry.kenpachiSlashGuard?[2]:[]),15,6,16,22,23,31,...(entry.kenpachiThrow1?[9,25]:[]),...(entry.kenpachiAirU?[3]:[])],{getSfxGain});
 const shock=createSasukeShockMedia(entry.kenpachiShock,j3,["zh2","zh3"],{getSfxGain,fly:true});if(!shock)return null;
 const quality=stockQualityProfile(loadStockQuality());let attached=null,flashes=[],lastShine=null;
 const flash=(color,alpha=.2)=>flashes.push({color,alpha:Math.round(alpha*100)});
 function drawCell(ctx,q,x,y,facing=1){
  const c=q.cell;ctx.save();try{ctx.translate(x,y);ctx.scale(facing,1);ctx.drawImage(q.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}
 }
 return Object.freeze({unlock(){sound.unlock();shock.unlock();},step(animation,receipt,battle){
  shock.step(animation,receipt.contacts??[],battle);
  track.advance(animation);const loss=stockShineLoss(quality,animation);
  if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
  const v=battle.p1,s=battle.p2.kenpachiBisha??battle.p2.kenpachiAir??battle.p2.kenpachiGround??battle.p2.kenpachiVariant;
  if(receipt.worldRan&&s&&s!==lastShine&&s.shine!==null){lastShine=s;flash(s.shine,s.shine===0?.16:.2);}
  if(attached){
   if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
   if(!attached.finished){attached.x=v.x;attached.y=v.y;}
   if(animation){if(!attached.finished&&attached.next===12)attached.next=1;if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
  }
  for(const h of receipt.contacts??[]){
   if(entry.kenpachiSlashGuard&&h.id==="k1"&&h.target==="p2"&&["block","break"].includes(h.kind)){
    track.mark({source:603,...h.hitCenter,age:0,facing:h.facing,add:true});sound.play(2);track.cue(2);
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:battle.p2.facing,add:true});track.startShakeX(6,400);sound.play(6);track.cue(6);}continue;
   }
   if(h.kind==="steel"&&h.target==="p2"&&h.hitType===1){
    track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(31);track.cue(31);flash(0xffffff);continue;
   }
   if(h.kind!=="hit"||h.attacker!=="p2")continue;
   if(["kj1","cbs"].includes(h.id)&&h.hitType===7){
    track.mark({source:825,...h.hitCenter,age:0,add:true});sound.play(15);track.cue(15);track.startShake(6,400);flash(16777063);
    attached={display:0,next:0,finished:false,x:v.x,y:v.y};
   }else if(["sh1","sh2"].includes(h.id)&&h.hitType===11){track.mark({source:397,...h.hitCenter,age:0});sound.play(25);track.cue(25);
   }else if(h.id==="sh12"&&h.hitType===3){track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(9);track.cue(9);track.startShake(6,400);flash(0xffffff);j3.playHurtVoice();
   }else if(h.id==="tz1"&&h.hitType===4){track.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(3);track.cue(3);
   }else if((h.energyBurst||["zh1","tz","sh23","bs","sbs"].includes(h.id))&&h.hitType===5){
    track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(6);track.cue(6);track.startShake(6,400);flash(0xffffff);
   }
  }
  if(receipt.worldRan)for(const e of v.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!(receipt.contacts??[]).some(h=>h.attacker==="p2"&&h.hitType===9)&&!sound.isPlaying(23))sound.play(23);}
   else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);}
  }
 },draw(ctx){track.draw(ctx);shock.draw(ctx);if(attached){const q=fire.read(73,attached.display);if(q){ctx.save();try{ctx.globalCompositeOperation="lighter";drawCell(ctx,q,attached.x,attached.y);}finally{ctx.restore();}}}},
 drawReaction(ctx,a){if(a.slot!=="p1")return false;ctx.save();try{if(attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch,(actor,image)=>shock.tintedImage(actor,image));}finally{ctx.restore();}},
 shine(ctx){shock.shine(ctx);for(const {color,alpha} of flashes){ctx.save();try{ctx.globalCompositeOperation=color>0x7fffff?"lighter":"darken";ctx.globalAlpha=alpha/100;ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 shiftY:()=>track.shiftY()+shock.shiftY(),witness:()=>({...track.witness(),shock:shock.witness(),flashes,attached:attached?{...attached,tinted:!attached.finished}:null}),dispose(){sound.destroy();shock.dispose();}});
}
