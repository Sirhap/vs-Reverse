import {isOriginalShikamaru} from "./original-stock-shikamaru.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingShikamaruMedia({shikamaru,garra},{getSfxGain}){
  if(!isOriginalShikamaru(shikamaru))return null;
  const common=getOriginalGarraAudioBuffers(garra.audio);
  if(!common)return null;
  const sound=createLocalRoundAudio({8:common[8],10:common[10],21:shikamaru.sound(30),24:shikamaru.sound(38),
    44:shikamaru.sound(84),25:shikamaru.hitSound()},[8,10,21,24,44,25],{getSfxGain});
  return {
    unlock:e=>{if(e.isTrusted)sound.unlock();},
    consume:r=>{for(const e of r?.events??[]){
      if(["portal","bisha","hit"].includes(e.type))sound.play(e.sound);
      else if(e.type==="sound")sound.play(({30:21,38:24,84:44})[e.frame]);
    }},
    draw(ctx,{actor,child,effects}){
      if(actor)shikamaru.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
      if(child)shikamaru.drawAttacker(ctx,child.frame,child.x,child.y,child.direct);
      for(const e of effects){
        const frame=e.type==="hit"?shikamaru.readImpact(e.age):e.type==="bisha"?readOriginalKonEffectFrame(garra.common,"flash",e.age):
          e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):null;
        const c=frame?.cell;if(!c)continue;
        ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;
          ctx.globalCompositeOperation=frame.blendMode==="add"?"lighter":"source-over";
          ctx.drawImage(frame.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.sw??c.width,c.sh??c.height);
        }finally{ctx.restore();}
      }
    },
    drawShines(ctx,state){for(const e of state.effects)if(e.type==="shine"){
      ctx.save();try{ctx.fillStyle="#906038";ctx.globalAlpha=(20-4*Math.floor(e.age/3))/100;ctx.globalCompositeOperation="lighter";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
    }},
    dispose:()=>sound.destroy(),
  };
}
