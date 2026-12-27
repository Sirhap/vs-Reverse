import {isOriginalChadDownJ} from "./original-stock-chad.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createChadDownJMedia(entry,{getSfxGain}={}){
 if(entry?.id!=="chad"||!isOriginalChadDownJ(entry.chadDownJ)||!entry.dash?.dust||!entry.dash.audio)return null;
 const g=entry.chadDownJ,sound=createLocalRoundAudio({18:entry.dash.audio,269:g.sound(269),270:g.sound(270)},[18,269,270],{getSfxGain});
 const dust=createStockHitEffectTrack(m=>entry.dash.dust(m.age));let stamps=[],count=0,seen=null;
 return {
  unlock:()=>sound.unlock(),
  step(animation,receipt,battle){
   const a=battle.p2,src=a.active==="chad-down-j"?a.chadDownJ:null;
   if(animation){
    dust.advance(true);
    stamps=stamps.map(s=>({...s,alpha:s.alpha-.1})).filter(s=>s.alpha>0);
    if(src?.shadow){if(++count>=3){count=0;stamps.push({frame:a.frame,x:a.x,y:a.y,facing:a.facing,alpha:.8});}}else count=0;
   }
   if(!receipt.worldRan||!src||src===seen)return;seen=src;
   if(src.event==="dash-shadow"){sound.play(18);dust.cue(18);dust.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0,add:false});}
   if(src.soundFrame){sound.play(src.soundFrame);dust.cue(src.soundFrame);}
  },
  draw(ctx){for(const s of stamps){ctx.save();ctx.globalAlpha*=s.alpha;g.draw(ctx,s.frame,s.x,s.y,s.facing,0,true);ctx.restore();}dust.draw(ctx);},
  witness:()=>({stamps:stamps.map(s=>({...s})),...dust.witness()}),
  dispose(){stamps=[];seen=null;sound.destroy();}
 };
}
