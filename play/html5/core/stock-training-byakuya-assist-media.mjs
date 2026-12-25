import {isTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingByakuyaAssistMedia({byakuya},{getSfxGain}={}){
 if(!isTrainingByakuyaAssistResources(byakuya))return null;
 const g=byakuya,sound=createLocalRoundAudio({...g.sounds,a4:g.actor.sounds(19)[0].buffer,a9:g.actor.childSounds(1)[0].buffer},[8,20,25,26,6,"a4","a9"],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===397?g.catchHit.read(m.age):m.source===679?g.breakFx.read(m.age):g.guard.readGuard(m.age),{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shines=[];
 const flash=(color,alpha)=>shines.push({color,alpha:Math.round(alpha*100)});
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);
   if(loss)shines=shines.map(e=>({...e,alpha:e.alpha-loss})).filter(e=>e.alpha>5);
   for(const e of r?.events??[]){if(e.type==="sound"||e.type==="attacker-sound")sound.play("a"+e.sound);else if(e.sound)sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan)return;
   for(const c of r?.contacts??[]){
    if(c.kind==="hit"){track.mark({source:397,...c.hitCenter,age:0,add:false});cue(25);}
    else{track.mark({source:663,...c.hitCenter,age:0,add:true,facing:c.facing});cue(26);flash(16777215,.15);track.startShake(6,400);if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,add:true,facing:-c.facing});cue(6);track.startShakeX(6,400);}}
   }
  },
  draw(ctx,{actor,child,effects}){
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   if(child)g.actor.drawAttacker(ctx,child.frame,child.x,child.y,child.direct);
   for(const e of effects){const f=g.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shines){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftX:track.shiftX,shiftY:track.shiftY,witness:track.witness,dispose(){sound.destroy();},
 };
}
