import {drawItachiAssistTimeline,drawItachiAssistShines,readItachiAssistTimelineAudio} from "./stock-itachi-assist-paint.mjs";
import {isTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingItachiAssistMedia({itachi,garra},{ichigoFx,narutoFx,getSfxGain}={}){
 if(!isTrainingItachiAssistResources(itachi)||!isVerifiedOriginalFirstJFx(ichigoFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx))return null;
 const common=readItachiAssistTimelineAudio({actor:itachi.actor,common:garra,light:ichigoFx,magicAudio:narutoFx});
 if(!common)return null;
 const track=createStockHitEffectTrack(m=>itachi.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({...common,...itachi.floor.audio},[8,10,34,43,3,27,1,16,22],{getSfxGain});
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
  draw(ctx,state){drawItachiAssistTimeline(ctx,state,{media:itachi.actor,magic:itachi.magic,common:garra,light:ichigoFx});track.draw(ctx);},
  drawShines:drawItachiAssistShines,
  dispose:()=>sound.destroy()
 };
}
