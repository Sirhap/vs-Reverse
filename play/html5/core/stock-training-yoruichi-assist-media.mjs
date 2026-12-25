import {isTrainingYoruichiAssistResources} from "./original-training-yoruichi-assist-resources.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingYoruichiAssistMedia({yoruichi},{getSfxGain}={}){
 if(!isTrainingYoruichiAssistResources(yoruichi))return null;
 const sound=createLocalRoundAudio({20:yoruichi.portal.sounds[20],1:yoruichi.actor.sound(2)},[20,1],{getSfxGain});
 const profile=stockQualityProfile(loadStockQuality());let shine=0;
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false}={}){
   const loss=stockShineLoss(profile,animation);if(loss)shine=shine-loss>5?shine-loss:0;
   for(const e of r?.events??[])if(e.sound)sound.play(e.sound);else if(e.type==="shine")shine=Math.round(e.alpha*100);
  },
  draw(ctx,{actor,effects}){
   if(actor)yoruichi.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    if(e.kind!=="portal"){yoruichi.speed.draw(ctx,e.kind,e.age,e.x,e.y,e.direct);continue;}
    const f=yoruichi.portal.frame("portal",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation="source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
  },
  shine(ctx){if(shine){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#ffff00";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
  witness:()=>({shine}),dispose:()=>sound.destroy(),
 };
}
