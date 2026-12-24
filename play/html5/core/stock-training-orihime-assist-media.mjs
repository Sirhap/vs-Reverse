import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {isTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingOrihimeAssistMedia({orihime,garra},{getSfxGain}={}){
 if(!isTrainingOrihimeAssistResources(orihime))return null;
 return createMedia(orihime,garra,{getSfxGain});
}
export function createArcadeOrihimeAssistMedia(orihime,{getSfxGain}={}){
 if(!isOriginalArcadeOrihime(orihime))return null;
 return createMedia(orihime,orihime.common,{getSfxGain});
}
function createMedia(orihime,garra,{getSfxGain}){
 const common=getOriginalGarraAudioBuffers(garra.audio);if(!common)return null;
 const audio=createLocalRoundAudio({8:common[8],10:common[10],a28:orihime.actor.sound(28),a31:orihime.actor.sound(31)},[8,10,"a28","a31"],{getSfxGain});
 return {
  unlock:e=>{if(e?.isTrusted)audio.unlock();},
  consume:r=>{for(const e of r?.events??[])if(e.type==="portal"||e.type==="bisha")audio.play(e.sound);else if(e.type==="sound")audio.play("a"+e.frame);},
  draw(ctx,{actor,effects}){
   if(actor)orihime.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
  },
  dispose:()=>audio.destroy(),
 };
}
