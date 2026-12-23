import {paintStockSaiCel} from "./original-stock-sai-assist.mjs";
import {isTrainingSaiResources} from "./original-training-sai-resources.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingSaiMedia(resources,{getSfxGain,narutoFx}){
 return createSaiMedia(resources.sai,resources.garra,{getSfxGain,hitSound:narutoFx.audio.hit});
}
// Both teams use the same Sai actor and common Naruto portal / bisha effects.
export function createSaiMedia(pack,common,{getSfxGain,hitSound=null}={}){
 if(!isTrainingSaiResources(pack))return null;
 const src=getOriginalGarraAudioBuffers(common.audio);
 if(!src)return null;
 const sound=createLocalRoundAudio({8:src[8],10:src[10],30:pack.voice,3:hitSound},hitSound?[8,10,30,3]:[8,10,30],{getSfxGain});
 function draw(ctx,s){
  for(const [kind,actor] of [["actor",s.actor],["ink",s.ink]])if(actor?.active)
   paintStockSaiCel(ctx,pack.media,kind,actor.frame,actor.x,actor.y,actor.direct);
  for(const e of s.effects){
   if(e.kind==="grant"||e.kind==="sustain"){pack.speed.draw(ctx,e.kind,e.age,e.x,e.y,e.direct);continue;}
   const frame=e.kind==="hit"?{cell:pack.hit.frames[Math.max(0,e.age-1)],image:pack.hit.image,blendMode:"add"}:
    e.kind==="portal"?readOriginalGarraEffectFrame(common.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(common.common,"flash",e.age);
   if(!frame?.cell)continue;
   const c=frame.cell;ctx.save();try{ctx.translate(e.x,e.y);if(e.rotation)ctx.rotate(e.rotation*Math.PI/180);
    ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=frame.blendMode==="add"?"lighter":"source-over";ctx.drawImage(frame.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);
   }finally{ctx.restore();}
  }
 }
 return {draw,unlock:e=>{if(e.isTrusted)sound.unlock();},consume:e=>{for(const event of e?.events??[])if(event.sound)sound.play(event.sound);if(e?.contact)sound.play(3);},
  drawShine(ctx,s){if(s.shine>0){ctx.save();ctx.globalAlpha=s.shine;ctx.globalCompositeOperation="darken";ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);ctx.restore();}},
  dispose:()=>sound.destroy()};
}
