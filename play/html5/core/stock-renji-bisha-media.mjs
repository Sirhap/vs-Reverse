import {loadOriginalRenjiGroundBisha,isOriginalRenjiGroundBisha} from "./original-stock-renji.mjs";
import {loadOriginalRenjiBishaFace,isOriginalRenjiBishaFace} from "./original-stock-renji-bisha-faces.mjs";
import {loadOriginalStockBishaCutIn,isOriginalStockBishaCutIn,startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalKonEffects,isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {loadOriginalKonAudio,isVerifiedOriginalKonAudio,getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {stepRenjiGroundBisha} from "./stock-renji-ground-bisha.mjs";
const live=new WeakSet();
export async function loadRenjiBishaMedia({signal}={}){
 const [action,face,cutIn,fx,audio]=await Promise.all([loadOriginalRenjiGroundBisha({signal}),loadOriginalRenjiBishaFace({signal,name:"bsface1"}),loadOriginalStockBishaCutIn({signal}),loadOriginalKonEffects(),loadOriginalKonAudio()]);
 const close=()=>{for(const p of [action,face,cutIn,fx,audio])p?.dispose?.();};
 if(signal?.aborted||!isOriginalRenjiGroundBisha(action)||!isOriginalRenjiBishaFace(face)||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx)||!isVerifiedOriginalKonAudio(audio)){close();return null;}
 const pack=Object.freeze({action,face,cutIn,fx,audio,dispose(){if(live.delete(pack))close();}});live.add(pack);return pack;
}
export function stepRenjiCasterOnly(media,prior,{animation}={}){
 if(!live.has(media)||prior.p2.active!=="renji-ground-bisha"||!prior.p2.renjiBisha?.casterOnly)throw TypeError("Expected original caster-only world");
 const a=stepRenjiGroundBisha(media.action,prior.p2.renjiBisha,{worldRan:false,animation});
 return {...prior,outerTick:prior.outerTick+1,animation:false,contacts:Object.freeze([]),p2:{...prior.p2,...a,renjiBisha:a,renderX:a.x,renderY:a.y,cachedBodyFrame:a.frame}};
}
export function createRenjiBishaPlayback(media,{getSfxGain}={}){
 if(!live.has(media))return null;
 const painter=createStockBishaCutInPainter(media.cutIn,media.face),audio=createLocalRoundAudio({8:getOriginalKonAudioBuffers(media.audio)[8],481:media.action.sound(481)},[8,481],{getSfxGain});
 if(!painter){audio.destroy();return null;}
 let face=null,flash=null,lastFrame=null,starts=[];
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>face!==null,
  advance(animation,a,b,camera){
   if(face)face=advanceStockBishaCutIn(face);
   if(flash&&animation&&++flash.age>=16)flash=null;
   const s=a.active==="renji-ground-bisha"?a.renjiBisha:null;
   if(!s){face=null;lastFrame=null;return;}
   if(lastFrame===s.frame)return;lastFrame=s.frame;
   if(s.cutInStart){face=startStockBishaCutIn(a.x,b.x,camera.zoom);flash={age:0,x:a.x,y:a.y-50};starts.push(8);audio.play(8);}
   if(s.cutInEnd)face=null;
   if(s.cueFrame===481){starts.push(481);audio.play(481);}
  },
  drawBack:ctx=>face?painter.draw(ctx,face):false,
  drawFlash(ctx){if(!flash)return;const r=readOriginalKonEffectFrame(media.fx,"flash",flash.age),c=r?.cell;if(!c)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}},
  read:()=>({face:face?.frame??null,slot:face?.slot??null,flash:flash?.age??null,starts:[...starts]})
 });
}
