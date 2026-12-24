import {isOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {isTrainingObitoAssistResources} from "./original-training-obito-assist-resources.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingObitoAssistMedia({obito,garra},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingObitoAssistResources(obito))return null;
 return createObitoTimelineMedia({obito,garra,targetSlot:"p2",targetId:"naruto",voiceOrder:[1],voiceAudio:{1:obito.hurtVoice},getSfxGain,rng});
}
export function createArcadeObitoTimelineMedia(pack,{getSfxGain,rng=Math.random,isPlayerVoiceBusy=()=>false}={}){
 if(!isOriginalArcadeObito(pack))return null;
 return createObitoTimelineMedia({obito:pack,garra:pack.common,targetSlot:"p1",targetId:"ichigo",voiceOrder:pack.voice.order,voiceAudio:pack.voice.audio,getSfxGain,rng,isPlayerVoiceBusy});
}
function createObitoTimelineMedia({obito,garra,targetSlot,targetId,voiceOrder,voiceAudio,getSfxGain,rng,isPlayerVoiceBusy=()=>false}){
 const common=getOriginalGarraAudioBuffers(garra.audio);if(!common)return null;
 const audio=createLocalRoundAudio({8:common[8],10:common[10],a21:obito.actor.sound(21),a29:obito.actor.sound(29),a44:obito.actor.sound(44),15:obito.fire.voice,...voiceAudio},
  [8,10,"a21","a29","a44",15,...voiceOrder],{getSfxGain});
 const track=createStockHitEffectTrack(e=>e.age<22?obito.fire.read(825,Math.max(0,e.age-1)):null,{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let fire=null,shine=0,voiceDecision=null;
 return {
  unlock:e=>{if(e?.isTrusted)audio.unlock();},
  consume(r,{battle,worldRan=false,animation=false}={}){
   const pulse=r?.effectAnimation??animation;track.advance(pulse);shine=Math.max(0,shine-stockShineLoss(profile,animation));
   if(fire&&battle){
    const v=battle[targetSlot];
    if(!fire.finished&&[0,23,24].includes(v.actionState)){fire.finished=true;fire.next=13;}
    if(!fire.finished){fire.x=v.x;fire.y=v.y;}
    if(pulse){if(!fire.finished&&fire.next===12)fire.next=1;if(fire.next>=23)fire=null;else{fire.display=fire.next++;}}
   }
   for(const e of r?.events??[])if(e.type==="portal"||e.type==="bisha")audio.play(e.sound);else if(e.type==="sound")audio.play("a"+e.frame);
   if(!worldRan||!battle)return;
   for(const h of r?.contacts??[])if(h.hitType===7){
    // Busy test precedes the source 0.5 chance. One Naruto hurt sound
    // consumes no second draw; Ichigo's two sounds follow original order.
    if(isPlayerVoiceBusy()||voiceOrder.some(id=>audio.isPlaying(id)))voiceDecision=Object.freeze({busy:true,roll:null,played:false});
    else{const roll=rng(),played=roll<=.5;let id=null,choice=null;
     if(played){if(voiceOrder.length>1)choice=rng();id=voiceOrder[choice===null?0:Math.floor(choice*voiceOrder.length)];audio.play(id);track.cue(id);}
     voiceDecision=Object.freeze({roll,played,...(voiceOrder.length>1?{choice,id}:{})});
    }
    track.mark({source:825,...h.hitCenter,age:0,add:true});audio.play(15);track.cue(15);track.startShake(6,400);shine=20;
    fire={x:battle[targetSlot].x,y:battle[targetSlot].y,display:0,next:0,finished:false};
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)obito.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="portal"?readOriginalGarraEffectFrame(garra.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(garra.common,"flash",e.age),c=f?.cell;
    if(!c)continue;ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }
   track.draw(ctx);
   if(fire){const f=obito.fire.read(73,fire.display),c=f?.cell;if(c){ctx.save();try{ctx.translate(fire.x,fire.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation="lighter";
    ctx.drawImage(f.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{ctx.restore();}}}
  },
  tintActive:v=>!!fire&&!fire.finished&&v?.id===targetId&&v.slot===targetSlot,
  shine(ctx){if(shine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#ffff67";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
  shiftY:track.shiftY,witness:()=>Object.freeze({...track.witness(),fire:fire?Object.freeze({...fire}):null,shine,voiceDecision}),dispose:()=>audio.destroy(),
 };
}
