import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isTrainingShishioAssistResources} from "./original-training-shishio-assist-resources.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingShishioAssistMedia({shishio},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingShishioAssistResources(shishio))return null;
 const g=shishio,sound=createLocalRoundAudio({...g.sounds,a15:g.actor.sounds(37)[0].buffer,a22:g.actor.sounds(81)[0].buffer},[8,20,18,25,27,6,14,15,1,16,22,26,"a15","a22"],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  if(m.source===802)return g.fireGuard.read(m.age);
  if(m.source===825)return g.fire.read(825,Math.max(0,m.age-1));
  if(m.source===679)return g.breakFx.read(m.age);
  if(m.source===397)return g.catchHit.read(m.age);
  if(m.source===571){const c=g.guard.layout.contact[Math.max(0,m.age-1)];return c?{image:g.guard.images.contact,cell:c}:null;}
  if(m.source===519){const c=g.light.frames[Math.max(0,m.age-1)];return c?{image:g.light.atlas,cell:c}:null;}
  return g.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age);
 },{spliceOnExpiry:true});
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
   for(const e of r?.events??[]){if(e.type==="portal"||e.type==="bisha"||e.type==="dash")sound.play(e.sound);else if(e.type==="sound"||e.type==="attacker-sound")sound.play("a"+e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan||!battle||!previous)return;
   for(const h of r?.contacts??[]){
    const flame=h.hitType===7;
    if(h.kind==="hit"){
     if(flame){if(!sound.isPlaying(1))cue(1);track.mark({source:825,...h.hitCenter,age:0,rotation:0,add:true});cue(15);flash(16777063,.2);track.startShake(6,400);fire={x:battle.p2.x,y:battle.p2.y,display:0,next:0,finished:false};}
     else if(h.hitType===11){track.mark({source:397,...h.hitCenter,age:0,rotation:0,add:false});cue(25);}
     else {track.mark({source:519,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(27);}
    }else{
     track.mark({source:flame?802:571,...h.hitCenter,age:0,rotation:0,add:true,facing:h.facing});cue(flame?26:14);
     if(flame){flash(16777063,.2);track.startShake(6,400);}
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
   const media=[1046,1061].includes(a.frame)?shishio.extra:shishio.hurt,c=media.find(a.frame,a.childFrame??0);
   if(!c)throw Error("Missing original Shishio strike Naruto fly frame "+a.frame);
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);if(fire&&!fire.finished)ctx.filter="brightness(0)";ctx.drawImage(media.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },
  draw(ctx,{actor,stamps,effects}){
   for(const st of stamps){ctx.save();try{ctx.globalAlpha=st.alpha;g.actor.drawActor(ctx,st.frame,st.x,st.y,st.direct,true);}finally{ctx.restore();}}
   if(actor)shishio.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="dash"?g.dash.read(e.age):g.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);if(e.type==="dash")ctx.scale(e.direct,1);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.sw??c.width,c.sh??c.height);}finally{ctx.restore();}
   }track.draw(ctx);
   if(fire){const f=shishio.fire.read(73,fire.display),c=f?.cell;if(c){ctx.save();try{ctx.translate(fire.x,fire.y);ctx.globalCompositeOperation="lighter";
    ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}}
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,shiftX:track.shiftX,witness:()=>Object.freeze({...track.witness(),fire:fire?Object.freeze({...fire}):null}),dispose:()=>sound.destroy(),
 };
}
