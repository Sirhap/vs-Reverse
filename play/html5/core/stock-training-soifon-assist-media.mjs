import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingSoifonAssistMedia({soifon},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingSoifonAssistResources(soifon))return null;
 const common=soifon.portal.sounds;
 const sound=createLocalRoundAudio({8:common[8],20:common[20],...Object.fromEntries([...soifon.actor.sounds(23),...soifon.actor.sounds(47)].map(c=>[c.id,c.buffer])),72:soifon.actor.bulletSound(6),15:soifon.fire.voice,
  6:soifon.hitAudio,...soifon.floor.audio},[8,20,9,34,72,6,15,1,16,22,26],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===802?soifon.fireGuard.read(m.age):m.source===825?soifon.fire.read(825,Math.max(0,m.age-1)):m.source===679?soifon.readImpact(m.age):
  soifon.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age),{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let fire=null,shines=[];
 const flash=(color,alpha)=>shines.push({color,alpha:Math.round(alpha*100)});
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock:e=>{if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);
   const loss=stockShineLoss(profile,animation);
   if(loss)shines=shines.map(e=>({...e,alpha:e.alpha-loss})).filter(e=>e.alpha>5);
   if(fire&&battle){
    const a=battle.p2;
    if(!fire.finished&&[0,23,24].includes(a.actionState)){fire.finished=true;fire.next=13;}
    if(!fire.finished){fire.x=a.x;fire.y=a.y;}
    if(animation){if(!fire.finished&&fire.next===12)fire.next=1;if(fire.next>=23)fire=null;else{fire.display=fire.next++;}}
   }
   for(const e of r?.events??[]){if(e.type==="portal"||e.type==="bisha")sound.play(e.sound);else if(e.type==="sound"||e.type==="bullet-sound")sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan||!battle||!previous)return;
   for(const h of r?.contacts??[]){
    if(h.kind==="hit"){
     if(!sound.isPlaying(1))cue(1);
     track.mark({source:825,...h.hitCenter,age:0,rotation:0,add:true});cue(15);flash(16777063,.2);track.startShake(6,400);
     fire={x:battle.p2.x,y:battle.p2.y,display:0,next:0,finished:false};
    }else{
     track.mark({source:802,...h.hitCenter,age:0,rotation:0,add:true,facing:h.facing});cue(26);flash(16777063,.2);track.startShake(6,400);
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
   const media=[1046,1061].includes(a.frame)?soifon.extra:soifon.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Soifon strike Naruto fly frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);if(fire&&!fire.finished)ctx.filter="brightness(0)";ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },
  draw(ctx,{actor,bullets,effects}){
   if(actor)soifon.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const b of bullets)soifon.actor.drawBullet(ctx,b.frame,b.x,b.y,b.direct,b.childAge);
   for(const e of effects){
    const f=soifon.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }track.draw(ctx);
   if(fire){const f=soifon.fire.read(73,fire.display),c=f?.cell;if(c){ctx.save();try{ctx.translate(fire.x,fire.y);ctx.globalCompositeOperation="lighter";
    ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}}
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,shiftX:track.shiftX,witness:()=>Object.freeze({...track.witness(),fire:fire?Object.freeze({...fire}):null}),dispose:()=>sound.destroy(),
 };
}
