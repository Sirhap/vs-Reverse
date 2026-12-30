import {isVerifiedOriginalNarutoGuardPack} from "./original-naruto-guard-pack.mjs";
import {isOriginalStockFireImpact} from "./original-stock-fire-impact.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalKarinChain,isOriginalKarinThrows} from "./original-stock-karin.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Main SWF EffectModel Type3 #651 and own target reaction; not a borrowed character.
export function createKarinGroundMedia(entry,{getSfxGain,rng=Math.random,slash,magicAudio}={}){
 if(entry?.id!=="karin"||!isOriginalKarinChain(entry.karinChain)||!isOriginalStockHeavyContact(entry.karinHeavy)||!isOriginalIchigoHurtVoice(entry.karinVoice)||!isOriginalLaunchImpactMedia(entry.karinLaunch))return null;
 const heavy=entry.karinHeavy,voice=entry.karinVoice,launch=entry.karinLaunch,dir=entry.karinDirections,type6=entry.karinType6,magic=entry.karinMagic,fire=entry.karinFire,guard=entry.karinGuard;
 if(guard&&!isVerifiedOriginalNarutoGuardPack(guard)||entry.karinAir&&!isOriginalAirDashClip(entry.karinAirDashFx))return null;
 if(entry.karinThrows&&(!isOriginalKarinThrows(entry.karinThrows)||!isOriginalNarutoThrow1Contact(entry.karinCatchFx)||!isOriginalTentenType6(type6)))return null;
 if((entry.karinProjectiles||entry.karinSuperBisha)&&!isOriginalStockFireImpact(fire))return null;
 if(dir&&(!isVerifiedOriginalFirstJFx(slash)||!isOriginalTentenType6(type6)||!magic||!magicAudio||!entry.dash?.dust||!entry.dash.audio))return null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===571){const cell=guard?.layout.contact[Math.max(1,e.age)-1];return cell?{image:guard.images.contact,cell}:null;}
  if(e.source===397)return entry.karinCatchFx.read(e.age);
  if(e.source===825)return fire.read(825,Math.max(0,e.age-1));
  if(e.source===365)return entry.karinAirDashFx?.read(e.age);
  if(e.source===386)return entry.dash.dust(e.age);
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===507)return type6.readImpact(e.age);
  if(e.source===519||e.source===690){const p=e.source===519?slash:magic,cell=p?.frames[Math.max(0,e.age-1)];return cell?{image:e.source===519?p.atlas:p.image,cell}:null;}
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const sound=createLocalRoundAudio({...voice.audio,...(guard?{14:guard.audio.contact}:{}),...(entry.karinThrows?{25:entry.karinCatchFx.audio}:{}),9:heavy.audio[9],16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],...(dir?{1:slash.audio.hit,4:magicAudio,6:launch.impact.audio,29:type6.voice,18:entry.dash.audio,...(fire?{15:fire.voice}:{})}:{})},[2,3,9,16,22,23,...(guard?[14]:[]),...(entry.karinThrows?[25]:[]),...(dir?[1,4,6,29,18,...(fire?[15]:[])]:[])],{getSfxGain});
 let last=null,lastDash=null,attached=null;return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,worldRan){
  track.advance(animation);
  const a=battle.p2,clock=a.karinGround;if(worldRan&&clock!==last&&clock?.dustCue){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});sound.play(18);track.cue(18);}last=clock;
  if(worldRan&&a.karinDash!==lastDash){lastDash=a.karinDash;for(const e of a.karinDash?.events??[])if(e.type==="dash-launch"){track.mark({source:e.airborne?365:386,x:e.x,y:e.y,facing:e.facing,age:0});sound.play(18);track.cue(18);}}
  if(worldRan&&clock?.shine)track.flash(.2);
  if(worldRan&&(a.karinAirShots??[]).some(q=>q.floorShake))track.startShake(1,200);
  const victim=battle.p1;if(attached){
   if(!attached.finished&&[0,23,24].includes(victim.actionState)){attached.finished=true;attached.next=13;}
   if(!attached.finished){attached.x=victim.x;attached.y=victim.y;}
   if(animation){if(!attached.finished&&attached.next===12)attached.next=1;if(attached.next>=23)attached=null;else{attached.display=attached.next;attached.next++;}}
  }
  for(const h of contacts)if(guard&&h.attacker==="p1"&&h.target==="p2"&&h.effectType===2&&["block","break"].includes(h.kind)){
   track.mark({source:571,...h.hitCenter,age:0,add:true,facing:h.facing});sound.play(14);track.cue(14);
   if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,add:true,facing:battle.p2.facing});sound.play(6);track.cue(6);track.startShakeX(6,400);}
  }
  for(const h of contacts)if(entry.karinThrows&&h.attacker==="p2"&&h.kind==="hit"&&h.hitType===11&&["sh1","sh2"].includes(h.id)){
   track.mark({source:397,...h.hitCenter,age:0});sound.play(25);track.cue(25);
  }
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&["k3","k4","kj1","kj21","kj2","zh2","zh1","zh11","zh3","tz","sh12","sh22","bs","sbs","cbs1","cbs2","cbs"].includes(h.id)&&((h.hitType===3)||dir&&[1,4,5,6].includes(h.hitType)||fire&&h.hitType===7)){
   const [source,cue]={1:[519,1],3:[651,9],4:[690,4],5:[679,6],6:[507,29],7:[825,15]}[h.hitType];
   track.mark({source,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(cue);track.cue(cue);
   if(h.hitType===7){attached={display:0,next:0,finished:false,x:victim.x,y:victim.y};}
   if([3,5,6,7].includes(h.hitType)){track.flash(.2);track.startShake(6,400);}
   if([3,6].includes(h.hitType)&&!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
  if(worldRan)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(23))sound.play(23);}
   else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);}
  }
 },draw(ctx){track.draw(ctx);if(attached){const q=fire.read(73,attached.display),c=q?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);ctx.drawImage(q.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);}finally{ctx.restore();}}}},
 drawReaction(ctx,a){ctx.save();try{if(a.slot==="p1"&&attached&&!attached.finished)ctx.filter="brightness(0)";return drawFirstFormLaunch(ctx,a,launch);}finally{ctx.restore();}},shine:track.shine,shiftY:track.shiftY,witness:()=>({...track.witness(),attached:attached?{...attached}:null}),dispose:sound.destroy});
}
