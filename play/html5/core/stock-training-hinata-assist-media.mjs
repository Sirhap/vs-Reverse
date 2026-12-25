import {isTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingHinataAssistMedia({hinata},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingHinataAssistResources(hinata))return null;
 const sound=createLocalRoundAudio({...hinata.sounds,...Object.fromEntries(hinata.actor.sounds(29).map(c=>[c.id,c.buffer]))},[8,10,3,22,23],{getSfxGain});
 const track=createStockHitEffectTrack(m=>hinata.frame("hit4",m.age),{spliceOnExpiry:true});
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
    track.mark({source:690,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
    sound.play(3);track.cue(3);
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)hinata.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){const f=hinata.frame(e.type==="portal"?"naruto-portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,witness:track.witness,dispose(){sound.destroy();},
 };
}
