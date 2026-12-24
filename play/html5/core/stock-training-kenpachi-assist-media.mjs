import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingKenpachiAssistMedia({kenpachi},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingKenpachiAssistResources(kenpachi))return null;
 const common=kenpachi.portal.sounds;
 const sound=createLocalRoundAudio({8:common[8],20:common[20],a22:kenpachi.actor.sound(22),a62:kenpachi.actor.sound(62),a68:kenpachi.actor.sound(68),
  6:kenpachi.hitAudio,...kenpachi.floor.audio},[8,20,"a22","a62","a68",6,1,16,22,26],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===663?kenpachi.floor.readGuard(m.age):m.source===679?kenpachi.readImpact(m.age):
  kenpachi.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock:e=>{if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);
   for(const e of r?.events??[]){if(e.type==="portal"||e.type==="bisha")sound.play(e.sound);else if(e.type==="sound")sound.play("a"+e.frame);}
   if(!worldRan||!battle||!previous)return;
   for(const h of r?.contacts??[]){
    if(h.kind==="hit"){
     if(!sound.isPlaying(1))cue(1);
     track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(6);track.flash();track.startShake(6,400);
    }else{
     track.mark({source:663,...h.hitCenter,age:0,rotation:0,add:true,facing:h.facing});cue(26);track.flash(.15);track.startShake(6,400);
     if(h.kind==="break"){track.mark({source:679,...h.hitCenter,age:0,rotation:0,add:true,facing:battle.p2.facing});cue(6);track.startShakeX(6,400);}
    }
   }
   const a=battle.p2;
   if(a.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(a.groundUFly))return;
   for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
    const f=e.effects[0];track.mark({source:f.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});cue(f.soundId);track.startShake(2*e.shakeY,500);
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
   const media=[1046,1061].includes(a.frame)?kenpachi.extra:kenpachi.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Kenpachi strike Naruto fly frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },
  draw(ctx,{actor,effects}){
   if(actor)kenpachi.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=kenpachi.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose:()=>sound.destroy(),
 };
}
