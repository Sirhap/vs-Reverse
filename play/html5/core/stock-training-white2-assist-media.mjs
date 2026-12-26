import {isTrainingWhite2AssistResources} from "./original-training-white2-assist-resources.mjs";
import {isStockNarutoAirUHeavyDownState} from "./stock-naruto-air-u-heavy-down.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingWhite2AssistMedia({white2:g},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingWhite2AssistResources(g))return null;
 const cues={...g.sounds,...Object.fromEntries([35,77,79].map(f=>["a"+f,g.actor.sound(f)]))};
 const sound=createLocalRoundAudio(cues,[1,6,8,14,19,20,26,27,"a35","a77","a79"],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  switch(m.source){
   case 519:return {image:g.light.atlas,cell:g.light.frames[Math.max(0,m.age-1)]};
   case 571:return {image:g.guard.images.contact,cell:g.guard.layout.contact[Math.max(0,m.age-1)]};
   case 679:return g.burst.read(m.age);case 663:return g.guard5.readGuard(m.age);
   default:return g.frame(m.source===280?"heavy-floor":"floor-smoke",m.age);
  }
 },{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shines=[];
 const flash=(color,alpha)=>{if(shines.length>3)shines.shift();shines.push({color,alpha:Math.round(100*alpha)});};
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock:e=>{if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,worldRan=false,battle,previous}={}){
   track.advance(r?.effectAnimation??animation);const loss=stockShineLoss(profile,animation);if(loss)for(let i=0;i<shines.length;i++)if((shines[i].alpha-=loss)<=5)shines.splice(i,1);
   for(const e of r?.events??[]){if(e.sound)sound.play(e.sound);else if(e.type==="actor-sound")sound.play("a"+e.frame);else if(e.type==="shine")flash(e.color,.2);}
   if(!worldRan||!battle||!previous)return;
   for(const c of r?.contacts??[]){
    const hit=c.kind==="hit",heavy=c.hitType===5,id=hit?(heavy?679:519):(heavy?663:571);
    track.mark({source:id,...c.hitCenter,age:0,add:true,facing:hit?1:c.facing,rotation:hit?Math.trunc(rng()*360):0});
    cue(hit?(heavy?6:27):(heavy?26:14));if(heavy){flash(0xffffff,hit?.2:.15);track.startShake(6,400);if(hit&&!sound.isPlaying(1))cue(1);}
    if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,add:true,facing:-c.facing});cue(6);track.startShakeX(6,400);}
   }
   const v=battle.p2;if(v.white2Heavy===previous.p2.white2Heavy||!isStockNarutoAirUHeavyDownState(v.white2Heavy))return;
   for(const e of v.white2HeavyEvents??[])if(e.type==="heavy-floor"){
    for(const f of e.effects)track.mark({source:f.symbol,x:e.x,y:e.y,age:0,blendMode:f.blendMode,add:false});
    cue(19);track.startShake(2*e.shakeY,500);
   }
  },
  drawReaction(ctx,a){if(a.active!=="white2-heavy-down"||!isStockNarutoAirUHeavyDownState(a.white2Heavy)||a.frame===1)return false;
   const art=a.frame===1046?g.extra:g.hurt,c=art.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing White2 heavy-down target frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(art.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;},
  draw(ctx,{actor,effects}){
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){const f=g.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;const w=c.sw??c.width,h=c.sh??c.height;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,w,h,c.x,c.y,w,h);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.globalAlpha=e.alpha/100;ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness,dispose(){sound.destroy();},
 };
}
