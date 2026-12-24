import {isOriginalTrainingTenten} from "./original-stock-tenten.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingTentenMedia({tenten,garra},{getSfxGain}){
 if(!isOriginalTrainingTenten(tenten))return null;
 const src=getOriginalGarraAudioBuffers(garra.audio);
 if(!src)return null;
 const heavy=tenten.heavy,track=createStockHitEffectTrack(m=>m.source===507?heavy.readImpact(m.age):heavy.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({8:src[8],10:src[10],18:tenten.sound(18),40:tenten.sound(40),78:tenten.sound(78),29:heavy.voice,...heavy.floor.audio},[8,10,18,40,78,29,1,16,22],{getSfxGain});
 if(!sound)return null;
 return {
  unlock:e=>{if(e.isTrusted)sound.unlock();},
  consume(r,{animation,battle,previous,worldRan}){
   track.advance(animation);
   for(const e of r?.events??[])if(e.type==="portal"||e.type==="bisha")sound.play(e.sound);else if(e.type==="sound")sound.play(e.frame===18?18:e.frame===78?78:40);
   if(!worldRan)return;
   for(const hit of r?.contacts??[])if(hit.hitType===6){
    if(!sound.isPlaying(1)){sound.play(1);track.cue(1);}
    track.mark({source:507,...hit.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
    sound.play(29);track.cue(29);track.flash();track.startShake(6,400);
   }
   const a=battle.p2;
   if(a.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(a.groundUFly))return;
   for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
    const cue=e.effects[0];track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});sound.play(cue.soundId);track.cue(cue.soundId);track.startShake(2*e.shakeY,500);
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
   const media=[1046,1061].includes(a.frame)?heavy.extra:heavy.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Tenten Naruto fly frame");
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
   return true;
  },
  shiftY:track.shiftY,shine:ctx=>track.shine(ctx,0),witness:track.witness,
  draw(ctx,{actor,bullets,effects}){
   if(actor)tenten.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const b of bullets)tenten.drawBullet(ctx,b.kind,b.frame,b.x,b.y,b.direct);
   for(const e of effects){
    const frame=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age);
    const c=frame?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=frame.blendMode==="add"?"lighter":"source-over";ctx.drawImage(frame.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
   track.draw(ctx);
  },
  dispose:()=>sound.destroy(),
 };
}
