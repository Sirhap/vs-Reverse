import {isTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingTsunateAssistMedia({tsunate,garra},{getSfxGain}={}){
 if(!isTrainingTsunateAssistResources(tsunate))return null;
 const common=getOriginalGarraAudioBuffers(garra.audio);if(!common)return null;
 const srcFrames=[6,35,42,44],audioFrames=Object.fromEntries(srcFrames.map(f=>["actor"+f,tsunate.actor.sound(f)]));
 const sound=createLocalRoundAudio({10:common[10],6:tsunate.hitAudio,...audioFrames,...tsunate.floor.audio},[10,6,1,16,22,...Object.keys(audioFrames)],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===679?tsunate.readImpact(m.age):tsunate.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 return {
  unlock:e=>{if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);
   for(const e of r?.events??[]){if(e.type==="portal")sound.play(e.sound);else if(e.type==="sound")sound.play("actor"+e.frame);}
   if(!worldRan||!battle||!previous)return;
   for(const h of r?.contacts??[])if(h.hitType===5){
    if(!sound.isPlaying(1)){sound.play(1);track.cue(1);}
    track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
    sound.play(6);track.cue(6);track.flash();track.startShake(6,400);
   }
   const a=battle.p2;
   if(a.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(a.groundUFly))return;
   for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
    const cue=e.effects[0];track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});sound.play(cue.soundId);track.cue(cue.soundId);track.startShake(2*e.shakeY,500);
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
   const media=[1046,1061].includes(a.frame)?tsunate.extra:tsunate.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Tsunate strike Naruto fly frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
   return true;
  },
  draw(ctx,{actor,effects}){
   if(actor)tsunate.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
   track.draw(ctx);
  },
  shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness,dispose:()=>sound.destroy(),
 };
}
