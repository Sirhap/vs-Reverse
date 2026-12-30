// Ordinary #425 neutral bisha presentation. The host still owns the cut-in
// clock and detached attack; only the signed face, flash and PCM are rendered here.
import {isOriginalKarinNeutralBisha} from "./original-stock-karin.mjs";
import {isKarinNeutralBishaClock} from "./stock-karin-neutral-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

export function createKarinBishaMedia(entry,{getSfxGain}={}){
 const p=entry?.karinNeutralBisha,cutIn=entry?.karinBishaCutIn,fx=entry?.karinBishaFx;
 if(!isOriginalKarinNeutralBisha(p)||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx))return null;
 const painter=createStockBishaCutInPainter(cutIn,p),b8=getOriginalKonAudioBuffers(entry.karinBishaAudio)?.[8],a=p.sound(583),b=p.sound(627);
 if(!painter||!b8||!a||!b)return null;
 const audio=createLocalRoundAudio({8:b8,583:a,627:b},[8,583,627],{getSfxGain}),track=createStockHitEffectTrack(()=>null);
 let cut=null,flash=null,last=null;const cues=[];
 const play=id=>{cues.push(id);audio.play(id);};
 return Object.freeze({
  unlock:audio.unlock,dispose(){audio.destroy();track.reset();cut=null;flash=null;last=null;},
  hidden:()=>cut!=null,drawBack:ctx=>cut?painter.draw(ctx,cut):false,
  advance(animation,actor,target,camera){
   track.advance(animation);if(cut)cut=advanceStockBishaCutIn(cut);
   if(flash&&animation&&++flash.age>=16)flash=null;
   const s=actor.karinNeutralBisha;
   if(!isKarinNeutralBishaClock(p,s)){cut=null;flash=null;last=null;return;}
   if(s.frame===last)return;last=s.frame;
   if(s.frame===580){cut=startStockBishaCutIn(actor.x,target.x,camera.zoom);flash={x:actor.x,y:actor.y-50,age:0};play(8);}
   if(s.frame===623)cut=null;
   if(s.shine===16777215)track.flash(.2);
   for(const f of s.cues)play(f);
  },
  drawFlash(ctx){
   if(!flash)return;
   const r=readOriginalKonEffectFrame(fx,"flash",flash.age),c=r?.cell;if(!c)return;
   ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
    ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);
   }finally{ctx.restore();}
  },
  draw(ctx,actor){for(const q of actor.karinNeutralShots??[])p.drawAttacker(ctx,q.frame,q.x,q.y,q.facing);},
  shine:ctx=>track.shine(ctx,0),witness:()=>({cut:cut?.frame??null,flash:flash?.age??null,cues:[...cues],shine:track.witness().shine})
 });
}
