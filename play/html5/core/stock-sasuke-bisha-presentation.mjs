// Normal #548, shared source effect #842/#8 + #926 popup behind actors.
// No second BGM and no synthetic map, HUD, or projectile layer.
import {isSasukeGroundBishaClock} from "./stock-sasuke-ground-bisha.mjs";
import {isOriginalSasukeGroundBisha} from "./original-stock-sasuke-ground-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {readOriginalKonEffectFrame,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeBishaPresentation(source,cutIn,shared,play){
 const painter=isOriginalSasukeGroundBisha(source)&&createStockBishaCutInPainter(cutIn,source),voice=getOriginalKonAudioBuffers(shared?.audio)?.[8];
 if(!painter||!voice||!isVerifiedOriginalKonEffects(shared.effects)||typeof play!=="function")return null;
 const quality=stockQualityProfile(loadStockQuality());
 let face=null,flash=null,shine=0,last=null;
 return Object.freeze({hidden:()=>!!face,read:()=>({face,flash:flash&&{...flash},shine}),
  advance(animation){if(face)face=advanceStockBishaCutIn(face);if(flash&&animation&&++flash.age>=16)flash=null;shine=Math.max(0,shine-stockShineLoss(quality,animation));},
  consume(s,targetX,zoom){
   if(!isSasukeGroundBishaClock(source,s)||s===last)return false;last=s;
   if(s.casterOnly&&s.cues.includes(8)){
    face=startStockBishaCutIn(s.x,targetX,zoom);flash={age:0,x:s.x,y:s.y-50};play(voice);
   }
   if(!s.casterOnly&&face)face=null;
   for(const id of s.cues){if(id===285)play(source.soundAt(575));if(id===288)play(source.soundAt(578));}
   if(s.shine===648163)shine=20;
   return true;
  },
  drawBack:ctx=>face?painter.draw(ctx,face):false,
  drawFlash(ctx){if(!flash)return false;const r=readOriginalKonEffectFrame(shared.effects,"flash",flash.age),c=r?.cell;if(!c)return false;
   ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}return true;},
  drawShine(ctx){if(!shine)return false;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#09e3e3";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}return true;}
 });
}
