import {isTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingItachiAssistMedia({itachi,garra},{ichigoFx,narutoFx,getSfxGain}={}){
 if(!isTrainingItachiAssistResources(itachi)||!isVerifiedOriginalFirstJFx(ichigoFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx))return null;
 const common=getOriginalGarraAudioBuffers(garra.audio);
 if(!common)return null;
 const track=createStockHitEffectTrack(m=>itachi.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({8:common[8],10:common[10],34:itachi.actor.sound(92),43:itachi.actor.sound(127),3:narutoFx.audio.hit,27:ichigoFx.audio.hit,...itachi.floor.audio},[8,10,34,43,3,27,1,16,22],{getSfxGain});
 return {
  unlock:e=>{if(e.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);
   for(const e of r?.events??[])if(e.sound)sound.play(e.sound);
   if(!worldRan||!battle||!previous)return;
   const a=battle.p2;
   if(a.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(a.groundUFly))return;
   for(const e of a.groundUFlyEvents??[]){
    if(e.type==="hurt-fly-voice"){sound.play(1);track.cue(1);}
    if(e.type==="normal-floor"||e.type==="low-floor"){
     const cue=e.effects[0];track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});sound.play(cue.soundId);track.cue(cue.soundId);track.startShake(2*e.shakeY,500);
    }
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
   const media=[1046,1061].includes(a.frame)?itachi.extra:itachi.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Itachi-assist Naruto fly frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
   return true;
  },
  shiftY:track.shiftY,witness:track.witness,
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
   }track.draw(ctx);
  },
  drawShines(ctx,{effects}){for(const e of effects)if(e.type==="shine"){
   ctx.save();try{ctx.fillStyle="#000";ctx.globalAlpha=Math.max(0,(16-4*Math.floor(e.age/3))/100);ctx.globalCompositeOperation="darken";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
  }},
  dispose:()=>sound.destroy()
 };
}
