import {startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {isOriginalSasukeXzJ5} from "./original-stock-sasuke-xz.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {findOriginalIchigoZhao3HurtCell,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeXzJ5Media(entry,j4,{getSfxGain,narutoFx}={}){
 if(entry?.xzSuperBisha&&!isVerifiedOriginalNarutoJ1Fx(narutoFx))return null;
 if(!j4||!isOriginalSasukeXzJ5(entry?.j5)||!isOriginalStockFireImpact(entry.j5Fire)||
  (entry.xzGroundU||entry.xzUpU||entry.xzUpJ)&&!isVerifiedOriginalNarutoJ1Fx(narutoFx)||!isVerifiedOriginalIchigoZhao3Hurt(entry.j5Fly)||!isVerifiedOriginalGroundKoArt(entry.j5Ko))return null;
 const floor=entry.j4Impact.floor,firePack=entry.j5Fire,track=createStockHitEffectTrack(e=>e.source===690&&entry.xzSuperMagic?(entry.xzSuperMagic.frames[e.age-1]?{image:entry.xzSuperMagic.image,cell:entry.xzSuperMagic.frames[e.age-1]}:null):e.source===571&&entry.xzGuardFx?(entry.xzGuardFx.layout.contact[Math.max(1,e.age)-1]?{image:entry.xzGuardFx.images.contact,cell:entry.xzGuardFx.layout.contact[Math.max(1,e.age)-1]}:null):e.source===651?(entry.xzUpUHeavy?.frames[Math.max(0,e.age-1)]?{image:entry.xzUpUHeavy.image,cell:entry.xzUpUHeavy.frames[Math.max(0,e.age-1)]}:null):e.source===679?(entry.xzGuardBreak??entry.xzDownUType5)?.read(e.age):e.source===662?(narutoFx?.frames[Math.max(0,e.age-1)]?{image:narutoFx.atlas,cell:narutoFx.frames[Math.max(0,e.age-1)]}:null):e.source===825?
  e.age<22?firePack.read(825,Math.max(0,e.age-1)):null:[280,246].includes(e.source)?readOriginalRukiaAirUFloorEffectFrame(entry.xzHeavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age):floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 const superMove=entry.xzSuperBisha,superAudio=superMove?{4:entry.xzSuperFlash.audio,690:narutoFx.audio.hit,417:superMove.sound(1157),439:superMove.sound(1204),440:superMove.sound("1204:2"),448:superMove.sound(1219)}:{};
 const sound=createLocalRoundAudio({...superAudio,15:firePack.voice,16:floor.audio[16],22:floor.audio[22],...(entry.xzHeavyFloor?{19:entry.xzHeavyFloor.audio}:{}),...(entry.xzGroundU||entry.xzUpU||entry.xzUpJ?{3:narutoFx.audio.hit}:{}),...(entry.xzUpU?{9:entry.xzUpUHeavy.audio[9]}:{}),...(entry.xzDownU||entry.xzGuardBreak||superMove?{6:(entry.xzGuardBreak??entry.xzDownUType5).audio}:{}),...(entry.xzGuardFx?{14:entry.xzGuardFx.audio.contact}:{}),...(entry.xzAirBisha||entry.xzGroundBisha||entry.xzUpperBisha?{8:getOriginalKonAudioBuffers(entry.xzBishaAudio)[8]}:{}),...(entry.xzAirBisha?{278:entry.xzAirBisha.sound(1087),320:entry.xzAirBisha.sound(1089)}:{}),...(entry.xzGroundBisha?{303:entry.xzGroundBisha.sound(845),320:entry.xzGroundBisha.sound(865)}:{}),...(entry.xzUpperBisha?{330:entry.xzUpperBisha.sound(948),320:entry.xzUpperBisha.sound(980)}:{})},[...Object.keys(superAudio).map(Number),15,16,22,...(entry.xzDownU||entry.xzGuardBreak||superMove?[6]:[]),...(entry.xzGuardFx?[14]:[]),...(entry.xzGroundU||entry.xzUpU||entry.xzUpJ?[3]:[]),...(entry.xzUpU?[9]:[]),...(entry.xzHeavyFloor?[19]:[]),...(entry.xzAirBisha||entry.xzGroundBisha||entry.xzUpperBisha?[8,320]:[]),...(entry.xzAirBisha?[278]:[]),...(entry.xzGroundBisha?[303]:[]),...(entry.xzUpperBisha?[330]:[])],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality()),superFace=superMove?createStockBishaCutInPainter(entry.xzGroundBishaCutIn,superMove):null,groundFace=entry.xzGroundBisha?createStockBishaCutInPainter(entry.xzGroundBishaCutIn,entry.xzGroundBisha):null,upperFace=entry.xzUpperBisha?createStockBishaCutInPainter(entry.xzGroundBishaCutIn,entry.xzUpperBisha):null;
 let upShine=0,seenUp=null,downShine=0,seenDown=null,attached=null,shine=0,voicePlayed=null,blue=0,stamps=[],count=0,seen=null,lastBisha=null,black=false,bishaFlash=null,bishaShine=0,bishaColor=15663104,groundShine=0,groundCutIn=null,groundShots=[],upperShots=[],activeFace=null;
 const tinted=a=>a?.slot==="p1"&&!!attached&&!attached.finished;
 function drawCell(ctx,frame,x,y,d,black=false){
  const c=frame.cell;ctx.save();try{ctx.translate(x,y);ctx.scale(d,1);if(black)ctx.filter="brightness(0)";
   ctx.drawImage(frame.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);
  }finally{ctx.restore();}
 }
 return Object.freeze({unlock:()=>sound.unlock(),tinted,step(animation,receipt,battle){
  track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
  const v=battle.p1,a=battle.p2,src=a.active==="xz-air-u"?a.xzAirU:null,bs=a.active==="xz-super-bisha"?a.xzSuperBisha:a.active==="xz-air-bisha"?a.xzAirBisha:a.active==="xz-ground-bisha"?a.xzGroundBisha:a.active==="xz-upper-bisha"?a.xzUpperBisha:null;
  groundShots=battle.p2.xzGroundBishaShots??[];upperShots=battle.p2.xzUpperBishaShots??[];if(groundCutIn)groundCutIn=advanceStockBishaCutIn(groundCutIn);groundShine=Math.max(0,groundShine-stockShineLoss(quality,animation));
  bishaShine=Math.max(0,bishaShine-stockShineLoss(quality,animation));
  if(bishaFlash&&animation&&++bishaFlash.age>=16)bishaFlash=null;
  if(bs&&bs!==lastBisha){lastBisha=bs;black=bs.casterOnly;
   if(bs.bishaEvent==="start-no-face"||bs.bishaEvent==="start"||bs.bishaEvent==="start-super")bishaFlash={super:bs.bishaEvent==="start-super",age:0,x:a.x,y:a.y-50};
   if(bs.bishaEvent==="start"||bs.bishaEvent==="start-super"){groundCutIn=startStockBishaCutIn(a.x,v.x,battle.camera.zoom);activeFace=a.active==="xz-super-bisha"?superFace:a.active==="xz-upper-bisha"?upperFace:groundFace;}
   if(bs.bishaEvent==="end"){groundCutIn=null;activeFace=null;}
   for(const id of bs.cues){sound.play(id);track.cue(id);}
   if(bs.shine===0)groundShine=16;else if(bs.shine!=null){bishaColor=bs.shine;bishaShine=20;}
  }else if(!bs){black=false;groundCutIn=null;activeFace=null;lastBisha=null;}

  downShine=Math.max(0,downShine-stockShineLoss(quality,animation));
  const down=a.active==="xz-down-u"?a.xzDownU:null;
  if(receipt.worldRan&&down&&down!==seenDown){seenDown=down;if(down.shine!==null)downShine=20;}
  upShine=Math.max(0,upShine-stockShineLoss(quality,animation));
  const up=a.active==="xz-up-u"?a.xzUpU:null;if(receipt.worldRan&&up&&up!==seenUp){seenUp=up;if(up.shine!==null)upShine=20;}
  blue=Math.max(0,blue-stockShineLoss(quality,animation));
  if(animation){stamps=stamps.map(s=>({...s,alpha:s.alpha-.1})).filter(s=>s.alpha>0);
   if(src?.shadowActive){if(++count>=3){count=0;stamps.push({frame:a.frame,x:a.x,y:a.y,facing:a.facing,alpha:.8});}}else count=0;}
  if(receipt.worldRan&&src&&src!==seen){seen=src;if(src.shine!==null)blue=20;}

  if(attached){
   if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=13;}
   if(!attached.finished){attached.x=v.x;attached.y=v.y;}
   if(animation){if(!attached.finished&&attached.next===12)attached.next=1;
    if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
  }
  if(receipt.worldRan)for(const e of v.zhao3Events??[]){
   if(e.type==="victim-voice"){voicePlayed=j4.playFlyVoice();continue;}
   if(e.type==="heavy-floor"&&entry.xzHeavyFloor){track.mark({source:280,...e,age:0});track.mark({source:246,...e,age:0,blendMode:"lighten"});track.startShake(e.shakeY*2,0);sound.play(19);track.cue(19);continue;}
   if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
   track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);
  }
  for(const h of receipt.contacts)if(entry.xzGuardFx&&h.attacker==="p1"&&h.target==="p2"&&["block","break"].includes(h.kind)){
   track.mark({source:571,...h.hitCenter,age:0,facing:v.facing,add:true});sound.play(14);track.cue(14);if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,facing:a.facing,add:true});track.startShake(6,400);sound.play(6);track.cue(6);}
  }else if(superMove&&h.attacker==="p2"&&h.kind==="hit"&&h.hitType===4&&["cbs3","cbs"].includes(h.id)){
   track.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});sound.play(690);track.cue(690);
  }else if((superMove&&h.id==="cbs1"||entry.xzDownU)&&h.attacker==="p2"&&h.hitType===5&&h.kind==="hit"&&["zh2","zh21","zh22","cbs1"].includes(h.id)){
   track.mark({source:679,...h.hitCenter,age:0,rotation:Math.floor(Math.random()*360),add:true});track.flash(.2);track.startShake(6,400);sound.play(6);track.cue(6);if(h.id!=="zh22")j4.playHurtVoice();
  }else if(entry.xzUpU&&h.detachedSymbol===289&&h.kind==="hit"&&h.hitType===3){
   track.mark({source:651,...h.hitCenter,age:0,rotation:Math.floor(Math.random()*360),add:true});track.flash(.2);track.startShake(6,400);sound.play(9);track.cue(9);j4.playHurtVoice();
  }else if((entry.xzUpU&&h.detachedSymbol===289||entry.xzUpJ&&h.detachedSymbol===233&&h.id==="kj21")&&h.kind==="hit"&&h.hitType===2){
   track.mark({source:662,...h.hitCenter,age:0,rotation:Math.floor(Math.random()*360),add:true});sound.play(3);track.cue(3);j4.playHurtVoice();
  }else if(entry.xzGroundU&&h.detachedSymbol===253&&h.id==="zh11"&&h.hitType===2&&h.kind==="hit"){
   track.mark({source:662,...h.hitCenter,age:0,rotation:Math.floor(Math.random()*360),add:true});sound.play(3);track.cue(3);j4.playHurtVoice();
  }else if((h.detachedSymbol===166&&h.id==="k5"||entry.xzDownJEnd&&h.detachedSymbol===202&&h.id==="kj12"||entry.xzGroundBisha&&h.detachedSymbol===319&&h.id==="bs"||entry.xzUpperBisha&&h.detachedSymbol===382&&h.id==="sbs"||entry.xzUpJ&&h.detachedSymbol===233&&h.id==="kj2"||h.attacker==="p2"&&h.kind==="hit"&&(entry.xzAirU&&h.id==="tz"||entry.xzAirBisha&&h.id==="kbs"||superMove&&h.id==="cbs2"||entry.xzThrow2&&h.id==="sh22"||entry.xzGroundU&&h.detachedSymbol===253&&h.id==="zh1"))&&h.hitType===7){
   track.mark({source:825,...h.hitCenter,age:0,rotation:0,add:true});track.startShake(6,400);sound.play(15);track.cue(15);
   attached={display:0,next:0,finished:false,x:v.x,y:v.y};shine=20;
  }
 },drawReaction(ctx,a){
  if(a.active!=="zhao3-fly"||a.slot!=="p1")return false;
  const fly=findOriginalIchigoZhao3HurtCell(entry.j5Fly,a.frame,a.childFrame);
  const row=entry.j5Ko.actor.ichigo.find(c=>c.frame===a.frame);
  const frame=fly?{image:entry.j5Fly.image,cell:fly}:row?{image:entry.j5Ko.images.ichigo,cell:row}:null;
  if(!frame)return false;drawCell(ctx,frame,a.renderX??a.x,a.renderY??a.y,a.facing,tinted(a));return true;
 },hidden:()=>black,drawBack(ctx){if(groundCutIn&&activeFace)return activeFace.draw(ctx,groundCutIn);if(black){ctx.save();try{ctx.fillStyle="black";ctx.globalAlpha=1;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},draw(ctx,battle){
  for(const s of stamps){ctx.save();try{ctx.globalAlpha*=s.alpha;entry.xzAirU.draw(ctx,s.frame,s.x,s.y,s.facing,0);}finally{ctx.restore();}}
  for(const shot of battle.p2.xzUpJShots??[])if(!entry.xzUpJ.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #233");
  for(const shot of upperShots)if(!entry.xzUpperBisha.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #382");
  for(const shot of groundShots)if(!entry.xzGroundBisha.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #319");
  for(const shot of battle.p2.xzDownJEndShots??[])if(!entry.xzDownJEnd.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #202");
  for(const shot of battle.p2.xzUpUShots??[])if(!entry.xzUpU.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #289");
  for(const shot of battle.p2.xzGroundUShots??[])if(!entry.xzGroundU.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #253");
  for(const shot of battle.p2.xzShots??[])if(!entry.j5.drawDetached(ctx,shot.frame,shot.x,shot.y,shot.facing))throw Error("Missing detached source #166");
  if(bishaFlash){const r=bishaFlash.super?entry.xzSuperFlash.sample(bishaFlash.age):readOriginalKonEffectFrame(entry.xzBishaFx,"flash",bishaFlash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,bishaFlash.x+c.x,bishaFlash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}
  track.draw(ctx);if(attached){const f=firePack.read(73,attached.display);if(f){ctx.save();try{ctx.globalCompositeOperation="lighter";drawCell(ctx,f,attached.x,attached.y,1);}finally{ctx.restore();}}}
 },shine(ctx){
  track.shine(ctx);if(groundShine>5){ctx.save();try{ctx.globalCompositeOperation="darken";ctx.fillStyle="#000000";ctx.globalAlpha=groundShine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}if(downShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#6a538b";ctx.globalAlpha=downShine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}
if(upShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#"+(5422583).toString(16);ctx.globalAlpha=upShine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}
  if(bishaShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#"+bishaColor.toString(16).padStart(6,"0");ctx.globalAlpha=bishaShine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}if(blue>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#52bdf7";ctx.globalAlpha=blue/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}if(shine<=0)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.fillStyle="#ffff67";ctx.globalAlpha=shine/100;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
 },shiftY:track.shiftY,witness:()=>({...track.witness(),attached:attached?{...attached,tinted:!attached.finished}:null,shine:shine/100,blue:blue/100,stamps:stamps.length,black,bishaFlash:bishaFlash?.age??null,downShine:downShine/100,upShine:upShine/100,bishaShine:bishaShine/100,groundShine:groundShine/100,groundFace:groundCutIn?.frame??null,groundFaceSlot:groundCutIn?.slot??null,voicePlayed}),dispose:()=>sound.destroy()});
}
