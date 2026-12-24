import {isOriginalSuigetsu} from "./original-stock-suigetsu.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingSuigetsuMedia({suigetsu,garra},{getSfxGain}){
 if(!isOriginalSuigetsu(suigetsu))return null;
 const src=getOriginalGarraAudioBuffers(garra.audio);if(!src)return null;
 const heavy=suigetsu.heavy,track=createStockHitEffectTrack(m=>heavy.readImpact(m.age));
 const sound=createLocalRoundAudio({8:src[8],10:src[10],15:suigetsu.sound(44),29:heavy.voice,1:heavy.floor.audio[1]},[8,10,15,29,1],{getSfxGain});
 let voiceDecision=null;
 return {
  unlock:e=>{if(e.isTrusted)sound.unlock();},
  consume(report,{animation,worldRan}){
   track.advance(animation);
   for(const e of report?.events??[])if(["portal","bisha","sound"].includes(e.type))sound.play(e.sound);
   if(!worldRan)return;
   for(const h of report?.contacts??[])if(h.hitType===6){
    if(!sound.isPlaying(1)){const roll=Math.random();voiceDecision=Object.freeze({roll,played:roll<=.5});
     if(voiceDecision.played){sound.play(1);track.cue(1);}
    }else voiceDecision=Object.freeze({roll:null,played:false,busy:true});
    track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
    sound.play(29);track.cue(29);track.flash();track.startShake(6,400);
   }
  },
  shiftY:track.shiftY,shine:ctx=>track.shine(ctx,0),witness:()=>Object.freeze({...track.witness(),voiceDecision}),
  draw(ctx,{actor,effects}){
   if(actor)suigetsu.draw(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age);
    const c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  dispose:()=>sound.destroy(),
 };
}
