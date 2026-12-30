// Ordinary #425 neutral/upper bisha presentation. The host still owns the cut-in
// clock and detached attack; only the signed face, flash and PCM are rendered here.
import {isOriginalKarinNeutralBisha,isOriginalKarinUpperBisha,isOriginalKarinSuperBisha} from "./original-stock-karin.mjs";
import {isKarinSuperBishaClock} from "./stock-karin-super-bisha.mjs";
import {isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {isKarinUpperBishaClock} from "./stock-karin-upper-bisha.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {isKarinNeutralBishaClock} from "./stock-karin-neutral-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

export function createKarinBishaMedia(entry,{getSfxGain}={}){
 const p=entry?.karinNeutralBisha,u=entry?.karinUpperBisha,z=entry?.karinSuperBisha,superFlash=entry?.karinSuperFlash,cutIn=entry?.karinBishaCutIn,fx=entry?.karinBishaFx;
 if(!isOriginalKarinNeutralBisha(p)||u&&!isOriginalKarinUpperBisha(u)||z&&(!isOriginalKarinSuperBisha(z)||!isOriginalStockSuperBishaFlash(superFlash))||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx))return null;
 const painter=createStockBishaCutInPainter(cutIn,p),upperPainter=u?createStockBishaCutInPainter(cutIn,u):null,superPainter=z?createStockBishaCutInPainter(cutIn,z):null,b8=getOriginalKonAudioBuffers(entry.karinBishaAudio)?.[8],a=p.sound(583),b=p.sound(627);
 const upperAudio=u?Object.fromEntries([675,721,732].map(f=>[f,u.sound(f)])):{};
 if(!painter||!b8||!a||!b||u&&(!upperPainter||Object.values(upperAudio).some(x=>!x)))return null;
 const superFrames=[814,866,897,8971,37724],superAudio=z?Object.fromEntries(superFrames.map(f=>[f,z.sound(f)])):{};
 if(z&&(!superPainter||!superFlash.audio||Object.values(superAudio).some(x=>!x)))return null;
 const audio=createLocalRoundAudio({8:b8,583:a,627:b,...upperAudio,...(z?{4:superFlash.audio,...superAudio}:{})},[8,583,627,...(u?[675,721,732]:[]),...(z?[4,...superFrames]:[])],{getSfxGain}),track=createStockHitEffectTrack(()=>null);
 const quality=stockQualityProfile(loadStockQuality());
 let cut=null,flash=null,last=null,cutPainter=null,colorShine=0;const cues=[],seenShots=new WeakSet();
 const play=id=>{cues.push(id);audio.play(id);};
 return Object.freeze({
  unlock:audio.unlock,dispose(){audio.destroy();track.reset();cut=null;flash=null;last=null;colorShine=0;},
  hidden:()=>cut!=null,drawBack:ctx=>cut?cutPainter.draw(ctx,cut):false,
  advance(animation,actor,target,camera){
   track.advance(animation);if(cut)cut=advanceStockBishaCutIn(cut);
   if(flash&&animation&&++flash.age>=16)flash=null;
   if(colorShine>0){colorShine-=stockShineLoss(quality,animation);if(colorShine<=5)colorShine=0;}
   for(const q of actor.karinSuperShots??[])if(q.cue&&!seenShots.has(q)){seenShots.add(q);play(q.cue);}
   const superCast=isKarinSuperBishaClock(z,actor.karinSuperBisha),upper=isKarinUpperBishaClock(u,actor.karinUpperBisha),
     s=superCast?actor.karinSuperBisha:upper?actor.karinUpperBisha:actor.karinNeutralBisha;
   if(!superCast&&!upper&&!isKarinNeutralBishaClock(p,s)){cut=null;flash=null;last=null;return;}
   if(s.frame===last)return;last=s.frame;
   if(s.frame===(superCast?806:upper?670:580)){cut=startStockBishaCutIn(actor.x,target.x,camera.zoom);cutPainter=superCast?superPainter:upper?upperPainter:painter;flash={x:actor.x,y:actor.y-50,age:0,superCast};play(superCast?4:8);}
   if(s.frame===(superCast?864:upper?718:623))cut=null;
   if(s.shine===16777215)track.flash(.2);
   if(upper&&s.shine===11401981)colorShine=20;
   for(const f of s.cues)play(f);
  },
  drawFlash(ctx){
   if(!flash)return;
   const r=flash.superCast?superFlash.sample(flash.age):readOriginalKonEffectFrame(fx,"flash",flash.age),c=r?.cell;if(!c)return;
   ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
    ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);
   }finally{ctx.restore();}
  },
  draw(ctx,actor){for(const q of actor.karinNeutralShots??[])p.drawAttacker(ctx,q.frame,q.x,q.y,q.facing);for(const q of actor.karinSuperShots??[])if(q.symbol===309)z.drawAttacker(ctx,q.frame,q.x,q.y,q.facing);else z.drawAttacker2(ctx,q.frame,q.x,q.y,q.facing,q.childTick);},
  shine(ctx){track.shine(ctx,0);if(colorShine>0){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=colorShine/100;ctx.fillStyle="#adfafd";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},witness:()=>({colorShine,cut:cut?.frame??null,flash:flash?.age??null,cues:[...cues],shine:track.witness().shine})
 });
}
