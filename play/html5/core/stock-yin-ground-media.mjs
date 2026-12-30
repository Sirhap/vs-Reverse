import {isOriginalYinChain} from "./original-stock-yin.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
// Type2 remains the shared ordinary first-J painter. Gin's k3/k4 are the
// genuine Type1 slash and k5 the Type6 heavy slash + heavy target reaction.
export function createYinGroundMedia(entry,slash,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="yin"||!isOriginalYinChain(entry.yinChain)||!isOriginalTentenType6(entry.yinType6)||!isOriginalLaunchImpactMedia(entry.yinLaunch)||!isVerifiedOriginalFirstJFx(slash))return null;
 const {yinLaunch:launch,yinType6:heavy}=entry;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===519){const cell=slash.frames[Math.max(0,e.age-1)];return cell?{image:slash.atlas,cell}:null;}
  if(e.source===507)return heavy.readImpact(e.age);
  return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
 });
 const sound=createLocalRoundAudio({1:slash.audio.hit,29:heavy.voice,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[1,29,16,22,23],{getSfxGain});
 const play=n=>{sound.play(n);track.cue(n);};
 return Object.freeze({unlock:sound.unlock,step(animation,contacts,battle,worldRan){
   track.advance(animation);
   for(const h of contacts)if(h.attacker==="p2"&&h.kind==="hit"){
    const type=h.hitType;
    if(type===1&&["k3","k4"].includes(h.id)){track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(1);}
    if(type===6&&h.id==="k5"){track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});play(29);track.flash();track.startShake(6,400);}
   }
   if(worldRan)for(const e of battle.p1.zhao3Events??[]){
    if(e.type==="victim-voice"){if(!sound.isPlaying(23))play(23);}
    else if(e.type==="normal-floor"||e.type==="low-floor"){track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);play(e.soundId);}
   }
  },draw:track.draw,drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),
  shiftY:track.shiftY,shine:track.shine,witness:track.witness,dispose:sound.destroy});
}
