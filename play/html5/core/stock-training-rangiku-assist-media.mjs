import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingRangikuAssistMedia({rangiku},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingRangikuAssistResources(rangiku))return null;
 const sound=createLocalRoundAudio({...rangiku.sounds,...Object.fromEntries([...rangiku.actor.sounds(37),...rangiku.actor.sounds(45)].map(c=>[c.id,c.buffer]))},[8,20,3,6,14,15,31],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===678?rangiku.guard.read(m.age):m.source===679?rangiku.breakFx.read(m.age):rangiku.readImpact(m.age),{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shines=[];
 const flash=(color,alpha)=>{if(shines.length>3)shines.shift();shines.push({color,alpha:Math.round(alpha*100)});};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);
   if(loss)for(let i=0;i<shines.length;i++){shines[i].alpha-=loss;if(shines[i].alpha<=5)shines.splice(i--,1);}
   for(const e of r?.events??[]){if(e.sound)sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan)return;
   for(const c of r?.contacts??[]){
    if(c.kind==="hit"){
     track.mark({source:690,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});sound.play(3);track.cue(3);
    }else{
     track.mark({source:678,...c.hitCenter,age:0,rotation:0,add:true,facing:c.facing});sound.play(14);track.cue(14);
     if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,add:true,facing:-c.facing});sound.play(6);track.cue(6);track.startShakeX(6,400);}
    }
   }
  },
  draw(ctx,{actor,attackers,effects}){
   if(actor)rangiku.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const b of attackers)rangiku.actor.drawAttacker(ctx,b.frame,b.x,b.y,b.direct);
   for(const e of effects){const f=rangiku.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose(){sound.destroy();},
 };
}
