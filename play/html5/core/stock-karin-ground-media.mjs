import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalKarinChain} from "./original-stock-karin.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Main SWF EffectModel Type3 #651 and own target reaction; not a borrowed character.
export function createKarinGroundMedia(entry,{getSfxGain,rng=Math.random,slash,magicAudio}={}){
 if(entry?.id!=="karin"||!isOriginalKarinChain(entry.karinChain)||!isOriginalStockHeavyContact(entry.karinHeavy)||!isOriginalIchigoHurtVoice(entry.karinVoice)||!isOriginalLaunchImpactMedia(entry.karinLaunch))return null;
 const heavy=entry.karinHeavy,voice=entry.karinVoice,launch=entry.karinLaunch,dir=entry.karinDirections,type6=entry.karinType6,magic=entry.karinMagic;
 if(dir&&(!isVerifiedOriginalFirstJFx(slash)||!isOriginalTentenType6(type6)||!magic||!magicAudio||!entry.dash?.dust||!entry.dash.audio))return null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===386)return entry.dash.dust(e.age);
  if(e.source===679)return launch.impact.read(e.age);
  if(e.source===507)return type6.readImpact(e.age);
  if(e.source===519||e.source===690){const p=e.source===519?slash:magic,cell=p?.frames[Math.max(0,e.age-1)];return cell?{image:e.source===519?p.atlas:p.image,cell}:null;}
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const cell=heavy.frames[Math.max(0,e.age-1)];return cell?{image:heavy.image,cell}:null;
 });
 const sound=createLocalRoundAudio({...voice.audio,9:heavy.audio[9],16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],...(dir?{1:slash.audio.hit,4:magicAudio,6:launch.impact.audio,29:type6.voice,18:entry.dash.audio}:{})},[2,3,9,16,22,23,...(dir?[1,4,6,29,18]:[])],{getSfxGain});
 let last=null;return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,worldRan){
  track.advance(animation);
  const a=battle.p2,clock=a.karinGround;if(worldRan&&clock!==last&&clock?.dustCue){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});sound.play(18);track.cue(18);}last=clock;
  if(worldRan&&clock?.shine)track.flash(.2);
  for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"&&["k3","k4","kj1","kj21","kj2","zh2"].includes(h.id)&&((h.hitType===3)||dir&&[1,4,5,6].includes(h.hitType))){
   const [source,cue]={1:[519,1],3:[651,9],4:[690,4],5:[679,6],6:[507,29]}[h.hitType];
   track.mark({source,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(cue);track.cue(cue);
   if([3,5,6].includes(h.hitType)){track.flash(.2);track.startShake(6,400);}
   if([3,6].includes(h.hitType)&&!sound.isPlaying(2)&&!sound.isPlaying(3)&&rng()<=.5)sound.play(voice.order[Math.floor(rng()*voice.order.length)]);
  }
  if(worldRan)for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(23))sound.play(23);}
   else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);sound.play(e.soundId);track.cue(e.soundId);}
  }
 },draw:track.draw,drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:sound.destroy});
}
