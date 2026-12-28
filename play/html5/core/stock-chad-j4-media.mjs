import {isOriginalChadJ234} from "./original-stock-chad.mjs";
import {isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createChadJ4Media(entry,{getSfxGain,rng=Math.random}={}){
 if(entry?.id!=="chad"||!isOriginalChadJ234(entry.chadChain)||!isVerifiedOriginalStockHeavyHit(entry.chadHeavy)||!isOriginalIchigoHurtVoice(entry.chadVoice))return null;
 const g=entry.chadHeavy,player=createLocalRoundAudio({9:g.audio[9],...entry.chadVoice.audio},[9,2,3],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{const c=g.frames[Math.max(0,m.age-1)];return c?{image:g.image,cell:c}:null;});
 return {
  unlock:()=>player.unlock(),step(animation,contacts){
   track.advance(animation);
   for(const c of contacts)if(c.attacker==="p2"&&c.kind==="hit"){
    const heavy=["k4","kj1","zh2","tk","sh12","cbs"].includes(c.id)&&c.hitType===3;
    if(!heavy&&!(c.id==="kj2"&&c.hitType===5))continue;
    if(heavy){
    track.mark({source:651,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});track.flash(.2);track.startShake(6,400);player.play(9);
    }
    if(!player.isPlaying(3)&&!player.isPlaying(2)&&rng()<=.5){const order=entry.chadVoice.order;player.play(order[Math.floor(rng()*order.length)]);}
   }
  },
  draw:track.draw,shine:track.shine,shiftY:track.shiftY,witness:track.witness,dispose:()=>player.destroy(),
 };
}
