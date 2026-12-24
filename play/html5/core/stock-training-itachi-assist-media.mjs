import {isTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingItachiAssistMedia({itachi,garra},{ichigoFx,narutoFx,getSfxGain}={}){
 if(!isTrainingItachiAssistResources(itachi)||!isVerifiedOriginalFirstJFx(ichigoFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx))return null;
 const common=getOriginalGarraAudioBuffers(garra.audio);
 if(!common)return null;
 const sound=createLocalRoundAudio({8:common[8],10:common[10],34:itachi.actor.sound(92),43:itachi.actor.sound(127),3:narutoFx.audio.hit,27:ichigoFx.audio.hit},[8,10,34,43,3,27],{getSfxGain});
 return {
  unlock:e=>{if(e.isTrusted)sound.unlock();},
  consume:r=>{for(const e of r?.events??[])if(e.sound)sound.play(e.sound);},
  draw(ctx,{actor,effects}){
   if(actor)itachi.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="hit1"?{image:ichigoFx.atlas,cell:ichigoFx.frames[Math.max(0,e.age-1)],blendMode:"add"}:
     e.type==="hit4"?{image:itachi.magic.image,cell:itachi.magic.frames[Math.max(0,e.age-1)],blendMode:"add"}:
     e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):
     e.type==="bisha"?readOriginalKonEffectFrame(garra.common,"flash",e.age):null;
    if(!f?.cell)continue;
    const c=f.cell,w=c.sw??c.width,h=c.sh??c.height;
    ctx.save();try{ctx.translate(e.x,e.y);if(e.rotation)ctx.rotate(e.rotation*Math.PI/180);
     ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,w,h,c.x,c.y,w,h);
    }finally{ctx.restore();}
   }
  },
  drawShines(ctx,{effects}){for(const e of effects)if(e.type==="shine"){
   ctx.save();try{ctx.fillStyle="#000";ctx.globalAlpha=Math.max(0,(16-4*Math.floor(e.age/3))/100);ctx.globalCompositeOperation="darken";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
  }},
  dispose:()=>sound.destroy()
 };
}
