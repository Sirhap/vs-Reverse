// Role-local ownership, shared original EffectCtrl and #642 fly/floor media.
import {loadOriginalStockHeavyContact,isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {loadOriginalStockGuardBreakEffects,isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {loadOriginalIchigoZhao3Hurt,isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {loadOriginalGroundKoArt,isVerifiedOriginalGroundKoArt} from "./original-ground-ko-art.mjs";
import {loadOriginalNarutoAirUFloor,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
const owned=new WeakMap();
const roles=Object.freeze({gaara:Object.freeze({type:5,source:679,cue:6,victim:"gaaraAirUVictim"}),neji:Object.freeze({type:3,source:651,cue:9,victim:"nejiAirUVictim"})});
export const isOriginalGaaraAirUImpact=p=>owned.get(p)==="gaara";
export const isOriginalNejiAirUImpact=p=>owned.get(p)==="neji";
export const loadGaaraAirUImpact=opts=>loadImpact("gaara",opts);
export const loadNejiAirUImpact=opts=>loadImpact("neji",opts);
async function loadImpact(role,{signal}={}){
 const type=roles[role].type;
 const [impact,fly,ko,heavyFloor]=await Promise.all([type===5?loadOriginalStockGuardBreakEffects({signal}):loadOriginalStockHeavyContact({signal}),loadOriginalIchigoZhao3Hurt({signal}),loadOriginalGroundKoArt(),loadOriginalNarutoAirUFloor({signal})]);
 const close=()=>{impact?.dispose();fly?.dispose();heavyFloor?.dispose();for(const im of Object.values(ko?.images??{}))im.close();};
 if(signal?.aborted||!(type===5?isOriginalStockGuardBreakEffects(impact):isOriginalStockHeavyContact(impact))||!isVerifiedOriginalIchigoZhao3Hurt(fly)||!isVerifiedOriginalGroundKoArt(ko)||!isOriginalNarutoAirUFloor(heavyFloor)){close();return null;}
 const p=Object.freeze({impact,fly,ko,heavyFloor,dispose(){if(owned.delete(p))close();}});owned.set(p,role);return p;
}
export const createGaaraAirUMedia=(entry,options)=>createAirUMedia("gaara",entry,options);
export const createNejiAirUMedia=(entry,options)=>createAirUMedia("neji",entry,options);
function createAirUMedia(role,entry,{getSfxGain,random=Math.random}={}){
 const p=role==="gaara"?entry?.gaaraAirUImpact:entry?.nejiAirUImpact;if(entry?.id!==role||owned.get(p)!==role)return null;
 const {type,source,cue,victim}=roles[role];
 const track=createStockHitEffectTrack(e=>{
  if(e.source!==source)return readOriginalRukiaAirUFloorEffectFrame(p.heavyFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age);
  if(type===5)return p.impact.read(e.age);
  const cell=p.impact.frames[Math.max(0,e.age-1)];return cell?{image:p.impact.image,cell}:null;
 });
 const sound=createLocalRoundAudio({[cue]:type===5?p.impact.audio:p.impact.audio[cue],19:p.heavyFloor.audio,23:p.fly.audio[2]},[cue,19,23],{getSfxGain});
 const play=id=>{sound.play(id);track.cue(id);};
 return Object.freeze({unlock:()=>sound.unlock(),step(animation,receipt,battle){
  track.advance(animation);
  for(const h of receipt.contacts??[])if(h.id==="tz"&&h.hitType===type&&h.kind==="hit"&&h.attacker==="p2"&&h.target==="p1"){
   track.mark({source,...h.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});track.flash(.2);
   // EffectModel Type3 and Type5 both specify shake.pow, but the actual EffectCtrl reads
   // only x/y/time. Retiming the existing oscillators is correct, adding
   // a new six-pixel oscillator is not.
   track.startShake(0,400);play(cue);
  }
  if(receipt.worldRan&&battle.p1[victim])for(const e of battle.p1.zhao3Events??[]){
   if(e.type==="victim-voice"){if(!sound.isPlaying(23))play(23);}
   else if(e.type==="heavy-floor"){track.mark({source:280,x:e.x,y:e.y,age:0});track.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});track.startShake(e.shakeY*2,500);play(19);}
  }
 },drawReaction:(ctx,a)=>a[victim]===true&&drawFirstFormLaunch(ctx,a,p),draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:()=>sound.destroy()});
}
