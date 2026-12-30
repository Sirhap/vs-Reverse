import {isOriginalItachiChain} from './original-stock-itachi.mjs';
import {isOriginalStockHeavyContact} from './original-stock-heavy-hit.mjs';
import {isOriginalTentenType6} from './original-tenten-type6.mjs';
import {isOriginalIchigoHurtVoice} from './original-stock-ichigo-hurt-voice.mjs';
import {isVerifiedOriginalNarutoJ1Fx} from './original-naruto-j1-fx.mjs';
import {createStockHitEffectTrack} from './stock-hit-effect-track.mjs';
import {createLocalRoundAudio} from './local-round-audio.mjs';
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
export function createItachiChainMedia(entry,fist,{getSfxGain,rng=Math.random}={}){
 const {itachiLaunch:launch,itachiType6:sword,itachiHeavy:heavy,itachiVoice:voice}=entry??{};
 if(entry?.id!=='itachi'||!isOriginalLaunchImpactMedia(launch)||!isOriginalItachiChain(entry.itachiChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalTentenType6(sword)||!isOriginalIchigoHurtVoice(voice)||!isVerifiedOriginalNarutoJ1Fx(fist))return null;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  if(e.source===507)return sword.readImpact(e.age);
  const g=e.source===651?heavy:fist,cell=g.frames[Math.max(0,e.age-1)];return cell?{image:g.image??g.atlas,cell}:null;
 });
 const audio=createLocalRoundAudio({16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2],3:fist.audio.hit,9:heavy.audio[9],29:sword.voice,102:voice.audio[2],103:voice.audio[3]},[3,9,16,22,23,29,102,103],{getSfxGain});
 const play=n=>{audio.play(n);track.cue(n);};
 return Object.freeze({unlock:audio.unlock,drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),step(animation,contacts,battle,prior,worldRan){
  track.advance(animation);
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){
   if(event.type==="victim-voice"&&!audio.isPlaying(23))play(23);
   if(event.type==="normal-floor"||event.type==="low-floor"){
    track.mark({source:event.symbol,x:event.x,y:event.y,age:0});track.startShake(event.shakeY,500);play(event.soundId);
   }
  }
  for(const h of contacts)if(h.attacker==='p2'&&h.kind==='hit'){
   const e=h.id==='k2'&&h.hitType===2?[662,3]:h.id==='k3'&&h.hitType===3?[651,9]:(h.id==='k4'||h.id==='zh1'&&h.detachedSymbol===61)&&h.hitType===6?[507,29]:null;
   if(!e)continue;
   track.mark({source:e[0],...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(e[1]);
   if(h.hitType!==2){track.flash(.2);track.startShake(6,400);}
   if(h.detachedSymbol!==61&&h.hitType!==2&&!audio.isPlaying(102)&&!audio.isPlaying(103)&&rng()<=.5)play(100+voice.order[Math.floor(rng()*voice.order.length)]);
  }
 },draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:audio.destroy});
}
