import {isOriginalTenten} from "./original-stock-tenten.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingTentenMedia({tenten,garra},{getSfxGain}){
 if(!isOriginalTenten(tenten))return null;
 const src=getOriginalGarraAudioBuffers(garra.audio);
 if(!src)return null;
 const sound=createLocalRoundAudio({8:src[8],10:src[10],18:tenten.sound(18),40:tenten.sound(40),78:tenten.sound(78)},[8,10,18,40,78],{getSfxGain});
 if(!sound)return null;
 return {
  unlock:e=>{if(e.isTrusted)sound.unlock();},
  consume:r=>{for(const e of r?.events??[])if(e.type==="portal"||e.type==="bisha")sound.play(e.sound);else if(e.type==="sound")sound.play(e.frame===18?18:e.frame===78?78:40);},
  draw(ctx,{actor,bullets,effects}){
   if(actor)tenten.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const b of bullets)tenten.drawBullet(ctx,b.kind,b.frame,b.x,b.y,b.direct);
   for(const e of effects){
    const frame=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age);
    const c=frame?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=frame.blendMode==="add"?"lighter":"source-over";ctx.drawImage(frame.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
  },
  dispose:()=>sound.destroy(),
 };
}
