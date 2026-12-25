import {isTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingJiraiyaAssistMedia({jiraiya},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingJiraiyaAssistResources(jiraiya))return null;
 const g=jiraiya,sound=createLocalRoundAudio({...g.sounds,a41:g.actor.sound(41)},[8,10,3,6,14,18,26,"a41",1,16,22],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===690?g.frame("hit4",m.age):m.source===678?g.guard.read(m.age):m.source===663?g.floor.readGuard(m.age):m.source===679?g.readImpact(m.age):g.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true,stackShine:true});
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);
   for(const e of r?.events??[]){if(e.sound)sound.play(e.sound);else if(e.type==="sound")sound.play("a"+e.frame);else if(e.type==="shine")track.flash(e.alpha);}
   if(!worldRan||!battle||!previous)return;
   for(const c of r?.contacts??[]){
    const heavy=c.hitType===5;
    if(c.kind==="hit"){
     track.mark({source:heavy?679:690,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(heavy?6:3);
     if(heavy){cue(1);track.flash();track.startShake(6,400);}
    }else{
     track.mark({source:heavy?663:678,...c.hitCenter,age:0,rotation:0,add:true,facing:c.facing});cue(heavy?26:14);
     if(heavy){track.flash(.15);track.startShake(6,400);}
     if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,add:true,facing:-c.facing});cue(6);track.startShakeX(6,400);}
    }
   }
   const a=battle.p2;if(a.groundUFly===previous.p2.groundUFly||!isStockNarutoGroundUFlyState(a.groundUFly))return;
   for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
    const f=e.effects[0];track.mark({source:f.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});cue(f.soundId);track.startShake(2*e.shakeY,500);
   }
  },
  drawReaction(ctx,a){
   if(a.active!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
   const m=[1046,1061].includes(a.frame)?g.extra:g.hurt,c=m.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Jiraiya Type5 victim frame");
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(m.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },
  draw(ctx,{actor,effects}){
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=g.frame(e.type==="portal"?"naruto-portal":e.type==="dash"?"dash":"flash",e.age),c=f?.cell;if(!c)continue;
    const w=c.sw??c.width,h=c.sh??c.height;
    ctx.save();try{ctx.translate(e.x,e.y);if(e.type==="dash")ctx.scale(e.direct,1);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,w,h,c.x,c.y,w,h);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose(){sound.destroy();},
 };
}
