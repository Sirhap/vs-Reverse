import {findOriginalStockIchigoGuardCell} from "./original-stock-ichigo-guard.mjs";
import {isDidalaIchigoGuardEntry} from "./stock-didala-opponent-guard.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalDidalaChain,isOriginalDidalaDirectionJ} from "./original-stock-didala.mjs";
import {isOriginalDidalaDirectionClock} from "./stock-didala-first-j.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
// Original distinct Type3 hit_qdj, Type6 sword heavy and Type1 slash, not visual substitutes.
export function createDidalaHeavyMedia(entry,{getSfxGain,random=Math.random,slash}={}){
 const launch=entry?.didalaLaunch,fire=entry?.didalaFire;
 if(!isOriginalLaunchImpactMedia(launch))return null;
 const heavy=entry?.didalaHeavy,voice=entry?.didalaVoice,direction=entry?.didalaDirectionJ,type6=entry?.didalaType6,guard=entry?.didalaGuard;
 if(!isOriginalDidalaChain(entry?.didalaChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalIchigoHurtVoice(voice)||!isOriginalDidalaDirectionJ(direction)||!isOriginalTentenType6(type6)||!isVerifiedOriginalFirstJFx(slash)||!isVerifiedOriginalNarutoGuardPack(guard))return null;
 const opponent=isDidalaIchigoGuardEntry(entry)?entry.didalaIchigoGuard:null;
 const track=createStockHitEffectTrack(e=>{
  if(e.guardType===1)return entry.didalaSlashGuard.read(e.age);
  if(e.guardType===6)return entry.didalaHeavySlashGuard.read(e.age);
  if(e.guardType===7)return entry.didalaFireGuard.read(e.age);
  if(e.guardType&&e.guardType!==2)return opponent.frame(e.guardType,e.age);
  if(e.guardType===2){const cell=guard.layout.contact[Math.max(1,e.age)-1];return cell?{image:guard.images.contact,cell}:null;}
  if(e.source===397)return entry.didalaCatchFx.read(e.age);
  if(e.source===825)return fire.read(825,Math.max(0,e.age-1));
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  if(e.source===507)return type6.readImpact(e.age);
  if(e.source===519){const cell=slash.frames[Math.max(0,e.age-1)];return cell?{image:slash.atlas,cell}:null;}
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const audio=createLocalRoundAudio({25:entry.didalaCatchFx.audio,15:fire.voice,62:entry.didalaGroundU.sound(1005),6:launch.impact.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],1:slash.audio.hit,9:heavy.audio[9],29:type6.voice,14:guard.audio.contact,...(opponent?{26:opponent.audio[26],"slash-guard":entry.didalaSlashGuard.audio,28:entry.didalaHeavySlashGuard.audio}:{}),...voice.audio},[1,2,3,6,9,14,15,62,16,22,23,25,29,...(opponent?[26,"slash-guard",28]:[])],{getSfxGain});
 let attached=null,fireShine=0;const quality=stockQualityProfile(loadStockQuality());
 let decision=null,active=false,counter=0,stamps=[],captures=0;const cache=new Map();
 function capture(s){if(cache.has(s.frame))return cache.get(s.frame);
  const cv=new OffscreenCanvas(768,512),g=cv.getContext("2d",{willReadFrequently:true});if(!direction.draw(g,s.frame,384,256,1))throw Error("Missing signed Didala shadow pose");
  const pixels=g.getImageData(0,0,768,512);pixels.data.set(tintStockGroundDashShadowPixels(pixels.data,[200,200,200]));g.putImageData(pixels,0,0);cache.set(s.frame,cv);return cv;
 }
 return Object.freeze({unlock:()=>audio.unlock(),step(animation,contacts,battle,prior,worldRan){
  track.advance(animation);fireShine=Math.max(0,fireShine-stockShineLoss(quality,animation));
  if(animation){
   const old=prior?.p2,s=old?.candidateJ;
   if(active&&counter++>1){counter=0;if(isOriginalDidalaDirectionClock(direction,s)){stamps.push({image:capture(s),frame:s.frame,x:old.renderX??old.x,y:old.renderY??old.y,facing:old.facing,alpha:.8});captures++;}}
   for(let i=0;i<stamps.length;i++){stamps[i].alpha-=.1;if(stamps[i].alpha<=0)stamps.splice(i,1);}
  }
  const s=battle?.p2?.candidateJ,shadow=isOriginalDidalaDirectionClock(direction,s)&&s.shadow;
  if(shadow&&!active){if(!stamps.length)counter=0;active=true;}else if(!shadow)active=false;
  if(worldRan)for(const q of battle.p2.didalaShots??[])if(q.playSound){audio.play(62);track.cue(62);}
  if(attached){
   const victim=battle.p1;
   if(!attached.finished&&[0,23,24].includes(victim.actionState)){attached.finished=true;attached.next=13;}
   if(!attached.finished){attached.x=victim.x;attached.y=victim.y;}
   if(animation){
    if(!attached.finished&&attached.next===12)attached.next=1;
    if(attached.next>=23)attached=null;
    else attached.display=attached.next++;
   }
  }
  if(worldRan)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"&&!audio.isPlaying(23))audio.play(23);
   if(e.type==="normal-floor"||e.type==="low-floor"){
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);
    audio.play(e.soundId);track.cue(e.soundId);
   }
  }
  for(const h of contacts){
   if(opponent&&h.attacker==="p2"&&h.target==="p1"&&["block","break"].includes(h.kind)){
    const type=h.effectType,source={1:603,2:571,3:554,4:678,5:663,6:602,7:802}[type],cue={1:2,2:14,3:26,4:14,5:26,6:28,7:26}[type];
    if(!source)continue;track.mark({source,guardType:type,...h.hitCenter,age:0,add:true,facing:h.facing});track.cue(cue);audio.play(type===1?"slash-guard":cue);
    if(type===7){fireShine=20;track.startShake(6,400);}else if([3,5,6].includes(type)){track.flash(type===5?.15:.1);track.startShake(6,400);}
    if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle.p1.facing});track.cue(6);audio.play(6);track.startShakeX(6,400);}
    continue;
   }
   if(h.attacker==="p1"&&h.target==="p2"&&h.id==="k1"&&h.effectType===2&&["block","break"].includes(h.kind)){
    track.mark({source:571,guardType:2,...h.hitCenter,age:0,add:true,facing:h.facing});track.cue(14);audio.play(14);
    if(h.kind==="break"){
     track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle.p2.facing});track.cue(6);audio.play(6);track.startShakeX(6,400);
    }
    continue;
   }
   if(h.attacker!=="p2"||h.kind!=="hit")continue;
   if(h.hitType===11&&["sh1","sh2"].includes(h.id)){
    track.mark({source:397,...h.hitCenter,age:0});audio.play(25);track.cue(25);
    continue;
   }
   if(h.hitType===7&&(h.id==="sh22"||[73,198,268].includes(h.detachedSymbol))){
    track.mark({source:825,...h.hitCenter,age:0,add:true});track.flash(.2);track.startShake(6,400);
    audio.play(15);track.cue(15);
    attached={display:0,next:0,finished:false,x:battle.p1.x,y:battle.p1.y};
    continue;
   }
   const e=h.hitType===5&&h.id==="zh2"?[679,6,true]:h.hitType===3&&["k3","k4","kj1","sh12"].includes(h.id)?[651,9,true]:h.hitType===6&&h.id==="kj2"?[507,29,true]:h.hitType===1&&h.id==="kj21"?[519,1,false]:null;
   if(!e)continue;
   track.mark({source:e[0],...h.hitCenter,age:0,rotation:Math.floor(random()*360),add:true});track.cue(e[1]);audio.play(e[1]);
   if(e[2]){track.flash(.2);track.startShake(6,400);}
   if(e[2]&&h.id!=="zh2"&&!audio.isPlaying(2)&&!audio.isPlaying(3)){const roll=random(),pick=roll<=.5?voice.order[Math.floor(random()*voice.order.length)]:null;decision={roll,voice:pick};if(pick){audio.play(pick);track.cue(pick);}}
  }
 },drawShadows(ctx){for(let i=stamps.length-1;i>=0;i--){const r=stamps[i];ctx.save();try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.image,-384,-256);}finally{ctx.restore();}}},
 drawReaction(ctx,a){
  if(opponent&&a.slot==="p1"&&a.id==="ichigo"&&a.active==="guard"){const cell=findOriginalStockIchigoGuardCell(entry.ichigoGuard,a.frame);if(!cell)return false;ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(entry.ichigoGuard.image,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.sw,cell.sh);}finally{ctx.restore();}return true;}
  ctx.save();
  try{if(attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}
  finally{ctx.restore();}
 },
 draw(ctx){
  track.draw(ctx);
  if(!attached)return;
  const q=fire.read(73,attached.display),c=q?.cell;
  if(!c)return;
  ctx.save();
  try{
   ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);
   ctx.drawImage(q.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);
  }finally{ctx.restore();}
 },shine(ctx){track.shine(ctx,0);if(fireShine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=fireShine/100;ctx.fillStyle="#ffff67";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},shiftX:track.shiftX,shiftY:track.shiftY,witness:()=>({...track.witness(),fireShine:fireShine/100,shakeX:track.shiftX(),voiceDecision:decision,shadowActive:active,shadowCaptures:captures,shadow:stamps.map(r=>({frame:r.frame,x:r.x,y:r.y,alpha:r.alpha,rgb:[200,200,200]}))}),dispose(){audio.destroy();cache.clear();stamps=[];}});
}
