import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalChadDownJ,isOriginalChadUpJ} from "./original-stock-chad.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createChadDownJMedia(entry,{getSfxGain}={}){
 if(entry?.id!=="chad"||!isOriginalChadDownJ(entry.chadDownJ)||!isOriginalChadUpJ(entry.chadUpJ)||!isOriginalStockGuardBreakEffects(entry.chadType5)||!entry.dash?.dust||!entry.dash.audio)return null;
 const g=entry.chadDownJ,u=entry.chadUpJ,impact=entry.chadType5,sound=createLocalRoundAudio({6:impact.audio,405:u.sound(405),4051:u.sound(4051),18:entry.dash.audio,269:g.sound(269),270:g.sound(270)},[6,18,269,270,405,4051],{getSfxGain});
 const dust=createStockHitEffectTrack(m=>entry.dash.dust(m.age));const fx=createStockHitEffectTrack(m=>impact.read(m.age));let stamps=[],count=0,seen=null;
 return {
  unlock:()=>sound.unlock(),
  step(animation,receipt,battle){
   const a=battle.p2,up=a.active==="chad-up-j",src=up?a.chadUpJ:a.active==="chad-down-j"?a.chadDownJ:null;
   fx.advance(animation);for(const h of receipt.contacts)if(h.attacker==="p2"&&h.id==="kj2"&&h.hitType===5&&h.kind==="hit"){fx.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});fx.flash(.2);fx.startShake(6,400);sound.play(6);fx.cue(6);}
   if(animation){
    dust.advance(true);
    stamps=stamps.map(s=>({...s,alpha:s.alpha-.1})).filter(s=>s.alpha>0);
    if(src?.shadow){if(++count>=3){count=0;stamps.push({up,frame:a.frame,x:a.x,y:a.y,facing:a.facing,alpha:.8});}}else count=0;
   }
   if(!receipt.worldRan||!src||src===seen)return;seen=src;
   if(src.event==="dash-shadow"){sound.play(18);dust.cue(18);dust.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0,add:false});}
   if(src.soundFrame){sound.play(src.soundFrame);if(src.soundFrame===405)sound.play(4051);dust.cue(src.soundFrame);}
  },
  draw(ctx){for(const s of stamps){ctx.save();ctx.globalAlpha*=s.alpha;(s.up?u:g).draw(ctx,s.frame,s.x,s.y,s.facing,0,true);ctx.restore();}dust.draw(ctx);},
  drawImpact:fx.draw,shine:fx.shine,shiftY:fx.shiftY,impactWitness:fx.witness,
  witness:()=>({stamps:stamps.map(s=>({...s})),...dust.witness()}),
  dispose(){stamps=[];seen=null;sound.destroy();}
 };
}
