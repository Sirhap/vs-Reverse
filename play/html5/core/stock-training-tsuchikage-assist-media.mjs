import {isTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingTsuchikageAssistMedia({tsuchikage},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingTsuchikageAssistResources(tsuchikage))return null;
 const g=tsuchikage,sound=createLocalRoundAudio({...g.sounds,...Object.fromEntries([...g.actor.sounds(32),...g.actor.sounds(50)].map(c=>[c.id,c.buffer]))},[8,10,3,6,9,14,18,19,27,42,26,1,16,22],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  if(m.source===679)return g.breakFx.read(m.age);
  if(m.source===554)return g.guard3.sample(m.age);
  if(m.source===571){const c=g.guard.layout.contact[Math.max(0,m.age-1)];return c?{image:g.guard.images.contact,cell:c}:null;}
  if(m.source===651){const c=g.heavy.frames[Math.max(0,m.age-1)];return c?{image:g.heavy.image,cell:c}:null;}
  if(m.source===519||m.source===662){const p=m.source===519?g.light1:g.light2,c=p.frames[Math.max(0,m.age-1)];return c?{image:p.atlas,cell:c}:null;}
  return g.floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age);
 },{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shine=[];
 const flash=(color,alpha)=>{if(shine.length>3)shine.shift();shine.push({color,alpha:Math.round(alpha*100)});};
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,battle=null,previous=null,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);if(loss)for(let i=0;i<shine.length;i++){shine[i].alpha-=loss;if(shine[i].alpha<=5)shine.splice(i--,1);}
   for(const e of r?.events??[]){if(e.sound)sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan||!battle||!previous)return;
   for(const c of r?.contacts??[]){
    const heavy=c.hitType===3;
    if(c.kind==="hit"){
     track.mark({source:heavy?651:c.hitType===1?519:662,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(heavy?9:c.hitType===1?27:3);
     if(heavy){cue(1);flash(16777215,.2);track.startShake(6,400);}
    }else{
     track.mark({source:heavy?554:571,...c.hitCenter,age:0,rotation:0,add:true,facing:c.facing});cue(heavy?26:14);
     if(heavy){flash(16777215,.1);track.startShake(6,400);}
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
   if(!c)throw Error("Missing original Tsuchikage Type3 victim frame");
   ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);ctx.drawImage(m.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}return true;
  },
  draw(ctx,{actor,effects}){
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=g.frame(e.type==="portal"?"naruto-portal":e.type==="grant"||e.type==="sustain"?e.type:"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);if(e.type==="sustain")ctx.scale(e.direct,1);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shine){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose(){sound.destroy();},
 };
}
