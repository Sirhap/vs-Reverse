import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
export function readItachiAssistTimelineAudio({actor,common,light,magicAudio}){
 const c=getOriginalGarraAudioBuffers(common.audio);
 return c?{8:c[8],10:c[10],34:actor.sound(92),43:actor.sound(127),3:magicAudio.audio.hit,27:light.audio.hit}:null;
}
export function drawItachiAssistTimeline(ctx,{actor,effects},{media,magic,common,light}){
 if(actor)media.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
 for(const e of effects){
  const f=e.type==="hit1"?{image:light.atlas,cell:light.frames[Math.max(0,e.age-1)],blendMode:"add"}:
   e.type==="hit4"?{image:magic.image,cell:magic.frames[Math.max(0,e.age-1)],blendMode:"add"}:
   e.type==="portal"?readOriginalGarraEffectFrame(common.effects,"naruto-portal",e.age):
   e.type==="bisha"?readOriginalKonEffectFrame(common.common,"flash",e.age):null;
  if(!f?.cell)continue;
  const c=f.cell,w=c.sw??c.width,h=c.sh??c.height;
  ctx.save();try{ctx.translate(e.x,e.y);if(e.rotation)ctx.rotate(e.rotation*Math.PI/180);
   ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
   ctx.drawImage(f.image,c.sx,c.sy,w,h,c.x,c.y,w,h);
  }finally{ctx.restore();}
 }
}
export function drawItachiAssistShines(ctx,{effects}){
 for(const e of effects)if(e.type==="shine"){
  ctx.save();try{ctx.fillStyle="#000";ctx.globalAlpha=Math.max(0,(16-4*Math.floor(e.age/3))/100);ctx.globalCompositeOperation="darken";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
 }
}
