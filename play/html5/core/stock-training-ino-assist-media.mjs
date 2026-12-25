import {isTrainingInoAssistResources} from "./original-training-ino-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingInoAssistMedia({ino},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingInoAssistResources(ino))return null;
 const sound=createLocalRoundAudio({...ino.sounds,...Object.fromEntries(ino.actor.sounds(38).map(c=>[c.id,c.buffer]))},[8,10,6,49,50],{getSfxGain});
 const voice=createLocalRoundAudio({1:ino.sounds[1]},[1],{getSfxGain:()=>{const v=getSfxGain?.();return (Number.isFinite(v)&&v>=0&&v<=1?v:.7)*.5;}});
 const track=createStockHitEffectTrack(m=>ino.frame("hit-type5",m.age),{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shines=[];
 const flash=(color,alpha)=>{if(shines.length>3)shines.shift();shines.push({color,alpha:Math.round(alpha*100)});};
 return{
  unlock(e){if(e?.isTrusted){sound.unlock();voice.unlock();}},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);
   if(loss)for(let i=0;i<shines.length;i++){shines[i].alpha-=loss;if(shines[i].alpha<=5)shines.splice(i--,1);}
   for(const e of r?.events??[]){if(e.sound)sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan)return;
   for(const c of r?.contacts??[]){
    track.mark({source:679,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
    sound.play(6);track.cue(6);if(!voice.isPlaying(1))voice.play(1);flash(16777215,.2);track.startShake(6,400);
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)ino.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){const f=ino.frame(e.type==="portal"?"naruto-portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,witness:track.witness,dispose(){sound.destroy();voice.destroy();},
 };
}
