import {isByakuyaAirBisha} from "./stock-byakuya-air-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
// Effects on their native independent EffectCtrl animation pulse; actor sounds and
// authored shine/dust are consumed once from each signed world-frame callback.
import {isByakuyaAirDashReceipt} from "./stock-ground-dash.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isByakuyaAir} from "./stock-byakuya-air.mjs";
import {drawByakuyaAirChildren} from "./stock-training-byakuya-air.mjs";
import {isByakuyaGroundU} from "./stock-byakuya-ground-u.mjs";
import {isOriginalByakuyaAir,isOriginalByakuyaGroundU,isOriginalByakuyaDirectionJ} from "./original-stock-byakuya.mjs";
import {isByakuyaDirectionJ} from "./stock-byakuya-direction-j.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function withByakuyaDirectionMedia(entry,heavy,{getSfxGain,magicAudio}={}){
 const pack=entry.byakuyaDirectionJ,launch=entry.byakuyaLaunch,impact=launch?.impact,floor=launch?.floor,dash=entry.dash;
 if(!heavy||!isOriginalByakuyaDirectionJ(pack)||!isOriginalLaunchImpactMedia(launch)||!dash?.dust||!dash.audio)return null;
 const spell=entry.byakuyaGroundU,magic=entry.byakuyaMagic,air=entry.byakuyaAir;
 if(!isOriginalByakuyaAir(air)||!isOriginalByakuyaGroundU(spell)||!magic||!magicAudio)return null;
 const bisha=entry.byakuyaAirBisha,cutPainter=createStockBishaCutInPainter(entry.byakuyaCutIn,bisha),bishaAudio=getOriginalKonAudioBuffers(entry.byakuyaBishaAudio)?.[8];
 if(!cutPainter||!bishaAudio)return null;
 let cut=null,bishaClock=null,bishaChildren=[];
 const track=createStockHitEffectTrack(e=>e.source===842?readOriginalKonEffectFrame(entry.byakuyaBishaFx,"flash",e.age):[543,261].includes(e.source)?floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age):e.source===690?(magic.frames[Math.max(0,e.age-1)]?{image:magic.image,cell:magic.frames[Math.max(0,e.age-1)]}:null):e.source===679?impact.read(e.age):e.source===365?entry.byakuyaAirDashClip?.read(e.age):dash.dust(e.age)),quality=stockQualityProfile(loadStockQuality());
 const fs=[194,195,238,245],audio=createLocalRoundAudio({8:bishaAudio,480:bisha.sound(480),510:bisha.sound(510),521:bisha.sound(521),88:air.sound(88),110:air.sound(110),3:magicAudio,...Object.fromEntries([295,296,340,348,387,388].map(f=>[f,spell.sound(f)])),16:floor.audio[16],22:floor.audio[22],6:impact.audio,18:dash.audio,...Object.fromEntries(fs.map(f=>[f,pack.sound(f)]))},[8,480,510,521,88,110,3,16,22,295,296,340,348,387,388,6,18,...fs],{getSfxGain,segments:{521:bisha.soundSegment(521)}});
 const cache=new Map(),shadows=[];let airClock=null,airChildren=[],counter=0,captures=0,shine=0,shineColor="#7dd1ec";
 const owns=a=>a?.active==="byakuya-direction-j"&&isByakuyaDirectionJ(pack,a.byakuyaDirectionJ);
 function shadowBitmap(frame,spellShadow=false){
  if(cache.has(frame))return cache.get(frame);
  const c=new OffscreenCanvas(512,512),ctx=c.getContext("2d",{willReadFrequently:true});
  if(!(spellShadow?spell:pack).draw(ctx,frame,256,256,1))throw Error("Missing signed directional cel");
  const img=ctx.getImageData(0,0,512,512);img.data.set(tintStockGroundDashShadowPixels(img.data,spellShadow?[200,0,200]:[0,150,150]));ctx.putImageData(img,0,0);cache.set(frame,c);return c;
 }
 const type5=h=>h.attacker==="p2"&&h.kind==="hit"&&["kj2","zh2"].includes(h.id)&&h.hitType===5;
 const type4=h=>h.attacker==="p2"&&h.kind==="hit"&&h.id==="zh1"&&h.hitType===4;
 function play(f){audio.play(f);track.cue(f);}
 return Object.freeze({...heavy,hidden:()=>cut!==null,drawBack:ctx=>cut&&cutPainter.draw(ctx,cut),handlesImpact:h=>type5(h)||type4(h),unlock(){heavy.unlock();audio.unlock();},step(animation,contacts,battle,prior,worldRan){
  heavy.step(animation,contacts);track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
  const a=battle.p2,prev=prior.p2,s=a.byakuyaDirectionJ;
  if(cut)cut=advanceStockBishaCutIn(cut);
  bishaClock=a.active==="byakuya-air-bisha"&&isByakuyaAirBisha(bisha,a.byakuyaAirBisha)?a.byakuyaAirBisha:null;
  bishaChildren=a.byakuyaBishaChildren??[];
  if(bishaClock&&bishaClock!==prev.byakuyaAirBisha)for(const e of bishaClock.events){
   if(e.type==="sound")play(e.frame);
   if(e.type==="bisha-start"){cut=startStockBishaCutIn(a.x,battle.p1.x,battle.camera.zoom);track.mark({source:842,x:a.x,y:a.y-50,age:0,add:true});play(8);}
   if(e.type==="bisha-end")cut=null;
   if(e.type==="shine"){shine=20;shineColor="#e78ce7";}
  }
  if(!bishaClock)cut=null;
  if(worldRan&&a.byakuyaDash!==prev.byakuyaDash&&isByakuyaAirDashReceipt(dash,a.byakuyaDash))for(const e of a.byakuyaDash.events)if(e.type==="dash-launch"&&e.airborne){track.mark({source:365,x:e.x,y:e.y,facing:e.facing,age:0});play(18);}
  airClock=a.active==="byakuya-air"&&isByakuyaAir(air,a.byakuyaAir)?a.byakuyaAir:null;
  airChildren=a.byakuyaAttackers??[];if(worldRan&&airClock&&airClock!==prev.byakuyaAir&&airClock.soundFrame)play(airClock.soundFrame);
  if(animation){
   const spellShadow=prev.active==="byakuya-ground-u"&&isByakuyaGroundU(spell,prev.byakuyaGroundU)&&prev.byakuyaGroundU.shadow;
   if(spellShadow||owns(prev)&&prev.byakuyaDirectionJ.shadow){
    if(counter++>1){counter=0;captures++;shadows.push({image:shadowBitmap(prev.frame,spellShadow),x:prev.renderX??prev.x,y:prev.renderY??prev.y,facing:prev.facing,alpha:.8});}
   }else if(!shadows.length)counter=0;
   for(let i=0;i<shadows.length;i++)if((shadows[i].alpha-=.1)<=0)shadows.splice(i,1);
  }
  for(const h of contacts)if(type5(h)){if(h.id==="kj2")heavy.playHurtVoice();track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash(.2);track.startShake(6,400);play(6);}
  for(const h of contacts)if(type4(h)){track.mark({source:690,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});play(3);}
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){if(event.type==="victim-voice")heavy.playFlyVoice();if(event.type==="normal-floor"||event.type==="low-floor"){track.mark({source:event.symbol,x:event.x,y:event.y,age:0});track.startShake(event.shakeY,500);play(event.soundId);}}
  if(worldRan&&a.active==="byakuya-ground-u"&&a.byakuyaGroundU!==prev.byakuyaGroundU&&isByakuyaGroundU(spell,a.byakuyaGroundU)){
   for(const f of a.byakuyaGroundU.soundFrames)play(f);if(a.byakuyaGroundU.shine){shine=20;shineColor=a.byakuyaGroundU.shine===0xe78ce7?"#e78ce7":"#7dd1ec";}
  }
  if(!worldRan||!owns(a)||s===prev.byakuyaDirectionJ)return;
  if(s.soundFrame)play(s.soundFrame);
  if(s.dustCue){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});play(18);}
  if(s.shine===0x7dd1ec){shine=20;shineColor="#7dd1ec";}
 },drawShadows(ctx){for(const r of [...shadows].reverse()){ctx.save();try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.image,-256,-256);}finally{ctx.restore();}}},
 drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),draw(ctx){drawByakuyaAirChildren(air,ctx,airChildren);drawByakuyaAirChildren(bisha,ctx,bishaChildren);heavy.draw(ctx);track.draw(ctx);},shiftY:()=>heavy.shiftY()+track.shiftY(),
 shine(ctx){heavy.shine(ctx);track.shine(ctx);if(shine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle=shineColor;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 witness(){const base=heavy.witness(),dir=track.witness();return {...base,effects:[...base.effects,...dir.effects],cues:[...base.cues,...dir.cues],direction:{captures,shadows:shadows.length,shine},airClock:airClock&&{frame:airClock.frame,phase:airClock.phase,spent:airClock.airHitTimes,skillGrant:airClock.skillGrant},bishaClock:bishaClock&&{frame:bishaClock.frame,casterOnly:bishaClock.casterOnly,bodyWarm:bishaClock.bodyWarm,spent:bishaClock.airHitTimes,jumps:bishaClock.jumpTimes,events:bishaClock.events},bishaCut:cut?.frame??null,bishaChildren:bishaChildren.map(({symbol,frame,x,y,sourceFrame,scaleY})=>({symbol,frame,x,y,sourceFrame,scaleY})),children:airChildren.map(({symbol,frame,x,y,sourceFrame,scaleY})=>({symbol,frame,x,y,sourceFrame,scaleY}))};},
 dispose(){heavy.dispose();audio.destroy();cache.clear();shadows.length=0;}});
}
