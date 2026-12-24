import {isTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingUryuuAssistMedia({uryuu,garra},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingUryuuAssistResources(uryuu))return null;
 const common=getOriginalGarraAudioBuffers(garra.audio);if(!common)return null;
 const audio=createLocalRoundAudio({8:common[8],10:common[10],a10:uryuu.actor.sound(10),a35:uryuu.actor.sound(35),a36:uryuu.actor.sound(36),6:uryuu.hitAudio,1:uryuu.hurtVoice},[8,10,"a10","a35","a36",6,1],{getSfxGain});
 const track=createStockHitEffectTrack(m=>uryuu.readImpact(m.age),{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shine=[],voiceDecision=null;
 const flash=(color,alpha,blend)=>{if(shine.length>3)shine.shift();shine.push({color,alpha:Math.round(alpha*100),blend});};
 return {
  unlock:e=>{if(e?.isTrusted)audio.unlock();},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);
   if(loss)for(let i=0;i<shine.length;i++){shine[i].alpha-=loss;if(shine[i].alpha<=5)shine.splice(i,1);}
   for(const e of r?.events??[]){
    if(e.type==="portal"||e.type==="bisha")audio.play(e.sound);else if(e.type==="sound")audio.play("a"+e.sound);
    else if(e.type==="shine")flash(e.color,e.alpha,e.blend);
   }
   if(!worldRan)return;
   for(const h of r?.contacts??[]){
    if(audio.isPlaying(1))voiceDecision=Object.freeze({busy:true,roll:null,played:false});
    else{const roll=rng();voiceDecision=Object.freeze({roll,played:roll<=.5});if(voiceDecision.played){audio.play(1);track.cue(1);}}
    track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
    audio.play(6);track.cue(6);flash(16777215,.2,"lighter");track.startShake(6,400);
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)uryuu.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){const f=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{for(const e of shine){ctx.globalCompositeOperation=e.blend;ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,witness:()=>Object.freeze({...track.witness(),shine:shine.map(e=>Object.freeze({...e})),voiceDecision}),dispose:()=>audio.destroy(),
 };
}
