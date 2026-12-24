import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {isTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingOrihimeAssistMedia({orihime},{getSfxGain}={}){
 if(!isTrainingOrihimeAssistResources(orihime))return null;
 return createMedia(orihime,{getSfxGain});
}
export function createArcadeOrihimeAssistMedia(orihime,{getSfxGain}={}){
 if(!isOriginalArcadeOrihime(orihime))return null;
 return createMedia(orihime,{getSfxGain});
}
function createMedia(orihime,{getSfxGain}){
 const common=orihime.portal.sounds;
 const audio=createLocalRoundAudio({8:common[8],20:common[20],a28:orihime.actor.sound(28),a31:orihime.actor.sound(31)},[8,20,"a28","a31"],{getSfxGain});
 return {
  unlock:e=>{if(e?.isTrusted)audio.unlock();},
  consume:r=>{for(const e of r?.events??[])if(e.type==="portal"||e.type==="bisha")audio.play(e.sound);else if(e.type==="sound")audio.play("a"+e.frame);},
  draw(ctx,{actor,effects}){
   if(actor)orihime.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=orihime.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
  },
  dispose:()=>audio.destroy(),
 };
}
