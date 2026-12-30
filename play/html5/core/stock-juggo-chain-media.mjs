import {isOriginalJuggoChain,isOriginalJuggoDirectionJ} from "./original-stock-juggo.mjs";
import {isJuggoDirectionJ} from "./stock-juggo-direction-j.mjs";
import {isOriginalStockHeavyContact} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalLaunchImpactMedia} from "./original-stock-renji-direction-media.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {drawFirstFormLaunch} from "./stock-first-form-launch-draw.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const rgb=[100,40,0];
// Source direction shadows capture the actual root cel and nested child, not a dash actor.
function directionShadows(pack){
 const cache=new Map();let rows=[],count=0,captures=0;
 function capture(a,q){
  const child=q.frame>=195&&q.frame<209?q.frame-195:0,key=q.frame+":"+child;
  if(!cache.has(key)){
   const img=new OffscreenCanvas(512,512),ctx=img.getContext("2d",{willReadFrequently:true});
   if(!pack.draw(ctx,q.frame,256,256,1,child))throw Error("Missing original #505 shadow");
   const rgba=ctx.getImageData(0,0,512,512);rgba.data.set(tintStockGroundDashShadowPixels(rgba.data,rgb));ctx.putImageData(rgba,0,0);cache.set(key,img);
  }
  return {image:cache.get(key),x:a.renderX??a.x,y:a.renderY??a.y,facing:a.facing,alpha:.8};
 }
 return {advance(a){
   rows=rows.map(q=>({...q,alpha:q.alpha-.1})).filter(q=>q.alpha>0);
   const q=a?.juggoDirectionJ;
   if(a?.active==="juggo-direction-j"&&isJuggoDirectionJ(pack,q)&&q.shadow){if(++count===3){count=0;captures++;rows.push(capture(a,q));}}else count=0;
  },draw(ctx){for(const q of [...rows].reverse()){ctx.save();try{ctx.globalAlpha*=q.alpha;ctx.translate(q.x,q.y);ctx.scale(q.facing,1);ctx.drawImage(q.image,-256,-256);}finally{ctx.restore();}}},
  witness:()=>({captures,shadowCount:rows.length}),dispose(){cache.clear();rows=[];}};
}
// Ordinary heavy fist, directional capture/steel and real source victim floor.
export function createJuggoChainMedia(entry,{getSfxGain,rng=Math.random,slash}={}){
 const {juggoHeavy:heavy,juggoVoice:voice,juggoDirectionJ:direction,juggoLaunch:launch,juggoCatch:catchFx,dash}=entry??{};
 if(entry?.id!=="juggo"||!isOriginalJuggoChain(entry.juggoChain)||!isOriginalStockHeavyContact(heavy)||!isOriginalIchigoHurtVoice(voice)||
    !isOriginalJuggoDirectionJ(direction)||!isOriginalLaunchImpactMedia(launch)||!isOriginalNarutoThrow1Contact(catchFx)||!isVerifiedOriginalFirstJFx(slash)||!isOriginalArcadeCandidateDash(dash,"juggo"))return null;
 const shadows=directionShadows(direction);let seen=null,dustCues=0;
 const track=createStockHitEffectTrack(e=>{
  if(e.source===386)return dash.dust(e.age);
  if(e.source===397)return catchFx.read(e.age);
  if(e.source===543||e.source===261)return launch.floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age);
  const p=e.source===519?slash:heavy,cell=p.frames[Math.max(0,e.age-1)];return cell?{image:p.image??p.atlas,cell}:null;
 });
 const audio=createLocalRoundAudio({9:heavy.audio[9],...voice.audio,18:dash.audio,25:catchFx.audio,31:launch.steel.audio,16:launch.floor.audio[16],22:launch.floor.audio[22],23:launch.fly.audio[2]},[9,...voice.order,18,25,31,16,22,23],{getSfxGain});
 const play=id=>{audio.play(id);track.cue(id);},rotate=()=>Math.trunc(rng()*360);
 return Object.freeze({unlock:audio.unlock,step(animation,contacts,battle,prior,worldRan){
  track.advance(animation);if(animation)shadows.advance(prior.p2);
  const a=battle.p2,q=a.juggoDirectionJ;
  if(worldRan&&q!==seen&&isJuggoDirectionJ(direction,q)){seen=q;if(q.dustCue){dustCues++;track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});play(18);}}
  for(const h of contacts){
   if(h.attacker==="p2"&&h.kind==="hit"&&["k3","kj1"].includes(h.id)&&h.hitType===3){
    track.mark({source:651,...h.hitCenter,age:0,rotation:rotate(),add:true});play(9);track.flash(.2);track.startShake(6,400);
    if(!audio.isPlaying(2)&&!audio.isPlaying(3)&&rng()<=.5)play(voice.order[Math.floor(rng()*voice.order.length)]);
   }else if(h.attacker==="p2"&&h.kind==="hit"&&h.id==="kj2"&&h.hitType===11){
    track.mark({source:397,...h.hitCenter,age:0});play(25);
   }else if(h.attacker==="p1"&&h.target==="p2"&&h.kind==="steel"&&h.id==="k1"&&h.hitType===1){
    track.mark({source:519,...h.hitCenter,age:0,rotation:rotate(),add:true});play(31);track.flash(.2);
   }
  }
  if(worldRan)for(const event of battle.p1.zhao3Events??[]){
   if(event.type==="victim-voice"&&!audio.isPlaying(23))play(23);
   if(event.type==="normal-floor"||event.type==="low-floor"){track.mark({source:event.symbol,x:event.x,y:event.y,age:0});track.startShake(event.shakeY,500);play(event.soundId);}
  }
 },draw:track.draw,drawShadows:shadows.draw,drawReaction:(ctx,a)=>drawFirstFormLaunch(ctx,a,launch),shine:track.shine,shiftY:track.shiftY,
 witness:()=>({...track.witness(),...shadows.witness(),dustCues}),dispose(){audio.destroy();shadows.dispose();}});
}
