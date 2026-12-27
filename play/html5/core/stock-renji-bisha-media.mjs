import {stepRenjiSuperBisha} from "./stock-renji-super-bisha.mjs";
import {loadOriginalStockSuperBishaFlash,isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {stepRenjiUpperBisha,readRenjiUpperBladeTicks} from "./stock-renji-upper-bisha.mjs";
import {loadOriginalRenjiGroundBisha,isOriginalRenjiGroundBisha,loadOriginalRenjiUpperBisha,isOriginalRenjiUpperBisha,loadOriginalRenjiSuperBisha,isOriginalRenjiSuperBisha} from "./original-stock-renji.mjs";
import {loadOriginalRenjiBishaFace,isOriginalRenjiBishaFace} from "./original-stock-renji-bisha-faces.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio,getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stepRenjiGroundBisha} from "./stock-renji-ground-bisha.mjs";
const live=new WeakSet();
export async function loadRenjiBishaMedia({signal}={}){
 const [action,face,cutIn,fx,audio]=await Promise.all([loadOriginalRenjiGroundBisha({signal}),loadOriginalRenjiBishaFace({signal,name:"bsface1"}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonEffects(),loadOriginalKonAudio()]);
 const [superAction,superFace,superFlash,upper,upperFace]=await Promise.all([loadOriginalRenjiSuperBisha({signal}),loadOriginalRenjiBishaFace({signal,name:"bsface3"}),loadOriginalStockSuperBishaFlash({signal}),loadOriginalRenjiUpperBisha({signal,groundBisha:action}),loadOriginalRenjiBishaFace({signal,name:"bsface2"})]);
 const close=()=>{for(const p of [superAction,superFace,superFlash,upper,upperFace,action,face,cutIn,fx,audio])p?.dispose?.();};
 if(signal?.aborted||!isOriginalRenjiSuperBisha(superAction)||!isOriginalRenjiBishaFace(superFace)||!isOriginalStockSuperBishaFlash(superFlash)||!isOriginalRenjiUpperBisha(upper)||!isOriginalRenjiBishaFace(upperFace)||!isOriginalRenjiGroundBisha(action)||!isOriginalRenjiBishaFace(face)||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx)||!isVerifiedOriginalKonAudio(audio)){close();return null;}
 const pack=Object.freeze({action,face,upper,upperFace,superAction,superFace,superFlash,cutIn,fx,audio,dispose(){if(live.delete(pack))close();}});live.add(pack);return pack;
}
export function stepRenjiCasterOnly(media,prior,{animation}={}){
 if(!live.has(media)||!["renji-ground-bisha","renji-upper-bisha","renji-super-bisha"].includes(prior.p2.active)||!prior.p2.renjiBisha?.casterOnly)throw TypeError("Expected original caster-only world");
 const upper=prior.p2.active==="renji-upper-bisha",superMove=prior.p2.active==="renji-super-bisha",step=superMove?stepRenjiSuperBisha:upper?stepRenjiUpperBisha:stepRenjiGroundBisha;
 const a=step(superMove?media.superAction:upper?media.upper:media.action,prior.p2.renjiBisha,{worldRan:false,animation});
 return {...prior,outerTick:prior.outerTick+1,animation:false,contacts:Object.freeze([]),p2:{...prior.p2,...a,renjiBisha:a,renderX:a.x,renderY:a.y,cachedBodyFrame:a.bodyWarm===false?null:a.frame}};
}
export function createRenjiBishaPlayback(media,{getSfxGain}={}){
 if(!live.has(media))return null;
 const painter=createStockBishaCutInPainter(media.cutIn,media.face),upperPainter=createStockBishaCutInPainter(media.cutIn,media.upperFace),superPainter=createStockBishaCutInPainter(media.cutIn,media.superFace),audio=createLocalRoundAudio({4:media.superFlash.audio,810:media.superAction.sound(810),953:media.superAction.sound(953),8:getOriginalKonAudioBuffers(media.audio)[8],481:media.action.sound(481),613:media.upper.sound(613)},[4,8,481,613,810,953],{getSfxGain});
 if(!painter||!upperPainter||!superPainter){audio.destroy();return null;}
 let currentPainter=painter,face=null,flash=null,lastFrame=null,shakeY=0,starts=[];
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>face!==null,
  advance(animation,a,b,camera){
   if(face)face=advanceStockBishaCutIn(face);
   if(flash&&animation&&++flash.age>=16)flash=null;
   const s=["renji-ground-bisha","renji-upper-bisha","renji-super-bisha"].includes(a.active)?a.renjiBisha:null;
   if(!s){face=null;lastFrame=null;shakeY=0;return;}
   if(!s.shakeHold)shakeY=0;else if(animation)shakeY=shakeY===3?-3:3;
   if(lastFrame===s.frame)return;lastFrame=s.frame;
   if(s.cutInStart){const superMove=a.active==="renji-super-bisha",cue=superMove?4:8;currentPainter=superMove?superPainter:a.active==="renji-upper-bisha"?upperPainter:painter;face=startStockBishaCutIn(a.x,b.x,camera.zoom);flash={superMove,age:0,x:a.x,y:a.y-50};starts.push(cue);audio.play(cue);}
   if(s.cutInEnd)face=null;
   if([481,613,810,953].includes(s.cueFrame)){starts.push(s.cueFrame);audio.play(s.cueFrame);}
  },
  shiftY:()=>shakeY,
  drawBack:ctx=>face?currentPainter.draw(ctx,face):false,
  drawShots(ctx,actor,outerTick){for(const s of actor.renjiUpperBishaShots??[])media.upper.drawDetached(ctx,s.frame,s.renderX,s.renderY,s.facing,readRenjiUpperBladeTicks(s,outerTick));},
  drawFlash(ctx){if(!flash)return;const r=flash.superMove?media.superFlash.sample(flash.age):readOriginalKonEffectFrame(media.fx,"flash",flash.age),c=r?.cell;if(!c)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}},
  read:()=>({face:face?.frame??null,slot:face?.slot??null,flash:flash?.age??null,starts:[...starts]})
 });
}
