// Draw the original NARUTO portal (#776) and common bisha flash (#842). Never draw Kon's portal.
import {isOriginalTenten} from "./original-stock-tenten.mjs";
import {loadOriginalGarraEffects,readOriginalGarraEffectFrame,isVerifiedOriginalGarraEffects} from "./original-garra-effects.mjs";
import {loadOriginalGarraAudio,getOriginalGarraAudioBuffers,isVerifiedOriginalGarraAudio} from "./original-garra-audio.mjs";
import {loadOriginalKonEffects,readOriginalKonEffectFrame,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// Borrows the selected character pack; common packs are private and disposed here.
export async function loadArcadeTentenPresentation(media,{signal,getSfxGain}={}){
 if(!isOriginalTenten(media)||signal?.aborted)return null;
 const [portal,sounds,flash]=await Promise.all([loadOriginalGarraEffects(),loadOriginalGarraAudio(),loadOriginalKonEffects()]);
 const close=()=>{portal?.dispose?.();sounds?.dispose?.();flash?.dispose?.();};
 if(signal?.aborted||!isOriginalTenten(media)||!isVerifiedOriginalGarraEffects(portal)||!isVerifiedOriginalGarraAudio(sounds)||!isVerifiedOriginalKonEffects(flash)){close();return null;}
 const audio=getOriginalGarraAudioBuffers(sounds),bus=createLocalRoundAudio({8:audio[8],10:audio[10],18:media.sound(18),40:media.sound(40),78:media.sound(78)},[8,10,18,40,78],{getSfxGain});
 let live=true,fx=[];
 const frame=e=>e.type==="portal"?readOriginalGarraEffectFrame(portal,"naruto-portal",e.age):readOriginalKonEffectFrame(flash,"flash",e.age);
 return Object.freeze({
  unlock(e){if(live&&e?.isTrusted)bus.unlock();},
  consume(report,{effectAnimation=false,paused=false}={}){
   if(!live||!isOriginalTenten(media))return;
   if(effectAnimation&&!paused){for(const e of fx)e.age++;fx=fx.filter(e=>frame(e));}
   for(const e of report.events){
    if(e.type==="portal"||e.type==="bisha"){fx.push({type:e.type,x:e.x,y:e.y,age:0});bus.play(e.sound);}
    else if(e.type==="sound")bus.play(e.frame===18?18:e.frame===78?78:40);
   }
  },
  draw(ctx,state){
   if(!live||!isOriginalTenten(media))return false;
   const a=state.actor;if(a)media.drawActor(ctx,a.frame,a.x,a.y,a.direct);
   for(const b of state.bullets)media.drawBullet(ctx,b.kind,b.frame,b.x,b.y,b.direct);
   for(const e of fx){const clip=frame(e),c=clip?.cell;if(!c)continue;
    ctx.save();ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=clip.blendMode==="add"?"lighter":"source-over";
    ctx.drawImage(clip.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);ctx.restore();
   }return true;
  },
  dispose(){if(live){live=false;fx=[];bus.destroy();close();}}
 });
}
