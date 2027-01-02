import {isOriginalSasukeXzAirJ,isOriginalSasukeXzDownJStart} from "./original-stock-sasuke-xz.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
// Source Type9 has hard-light impact, additive attached shock and exact RGB offsets (not an approximate CSS tint).
const tinted=new WeakMap();
function shockTint(image){
 if(tinted.has(image))return tinted.get(image);
 const cv=new OffscreenCanvas(image.width,image.height),ctx=cv.getContext("2d",{willReadFrequently:true});
 ctx.drawImage(image,0,0);const p=ctx.getImageData(0,0,cv.width,cv.height);
 for(let i=0;i<p.data.length;i+=4)if(p.data[i+3]){p.data[i]+=50;p.data[i+1]-=75;p.data[i+2]+=255;}
 ctx.putImageData(p,0,0);tinted.set(image,cv);return cv;
}
// Original shock_ing attachment clock and cached tint, shared by living
// Type9 and the separately authenticated lethal Type9 presentation.
export function createStockShockAttachment(source,victimSeat){
 if(!isOriginalStockShockImpact(source))return null;
 let attached=null;
 return Object.freeze({
  begin(v){attached={display:0,next:0,finished:false,x:v.x,y:v.y,facing:v.facing};},
  advance(animation,v){
   if(!attached)return;
   if(!attached.finished&&[0,23,24].includes(v.actionState)){attached.finished=true;attached.next=7;}
   if(!attached.finished){attached.x=v.x;attached.y=v.y;}
   if(animation){if(!attached.finished&&attached.next===6)attached.next=1;
    if(attached.next>=20)attached=null;else{attached.display=attached.next;attached.next++;}}
  },
  tint:(actor,image)=>actor.slot===victimSeat&&attached&&!attached.finished?shockTint(image):image,
  draw(ctx){
   if(!attached)return;const q=source.read(131,attached.display),c=q?.cell;if(!c)return;
   ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.translate(attached.x,attached.y);ctx.scale(attached.facing,1);
    ctx.drawImage(q.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);
   }finally{ctx.restore();}
  },
  witness:()=>attached?{...attached,tinted:!attached.finished}:null,
  reset(){attached=null;}
 });
}
export function createSasukeXzAirJMedia(entry,j4,{getSfxGain}={}){
 if(!j4||!(isOriginalSasukeXzAirJ(entry?.airJ)||isOriginalSasukeXzDownJStart(entry?.xzDownJStart))||!isOriginalStockShockImpact(entry.shock))return null;
 return createSasukeShockMedia(entry.shock,j4,["tk","kj11","sh12"],{getSfxGain});
}
export function createSasukeShockMedia(source,j4,strike,{getSfxGain,fly=false,attackerSeat="p2"}={}){
 if(!j4||!isOriginalStockShockImpact(source))return null;
 const track=createStockHitEffectTrack(e=>source.read(701,Math.max(0,e.age-1)));
 const sound=createLocalRoundAudio({11:source.voice},[11],{getSfxGain}),quality=stockQualityProfile(loadStockQuality());
 const victimSeat=attackerSeat==="p1"?"p2":"p1";
 const attachment=createStockShockAttachment(source,victimSeat);let shine=0,voiceDecision=null;
 return Object.freeze({unlock:()=>sound.unlock(),reset(){track.reset();attachment.reset();shine=0;voiceDecision=null;},tintedImage:attachment.tint,
  step(animation,contacts,battle){
   track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
   const v=battle[victimSeat];
   attachment.advance(animation,v);
   for(const h of contacts)if(h.attacker===attackerSeat&&(h.id===strike||Array.isArray(strike)&&strike.includes(h.id))&&h.hitType===9&&h.kind==="hit"){
    voiceDecision=(fly===true||Array.isArray(fly)&&fly.includes(h.id))?j4.playFlyVoice():j4.playHurtVoice();track.mark({source:701,...h.hitCenter,age:0,rotation:0,blendMode:"hard-light"});
    track.startShake(6,400);sound.play(11);track.cue(11);shine=20;
    attachment.begin(v);
   }
  },draw(ctx){
   track.draw(ctx);attachment.draw(ctx);
  },shine(ctx){if(!shine)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#8288d2";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
  shiftY:track.shiftY,witness:()=>({...track.witness(),shine:shine/100,attached:attachment.witness(),voiceDecision}),dispose:()=>sound.destroy()});
}
