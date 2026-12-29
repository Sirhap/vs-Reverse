// Both native #503 cinematic calls request the same signed 170×120 face.
// Distinct cues at one root frame create independent AudioBufferSources.
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createKenpachiBishaPlayback(entry,{getSfxGain}={}){
 const neutral=entry.kenpachiNeutralBisha,upper=entry.kenpachiUpperBisha,painters={"neutral-bisha":createStockBishaCutInPainter(entry.kenpachiCutIn,neutral),"upper-bisha":createStockBishaCutInPainter(entry.kenpachiCutIn,upper)};
 if(!isVerifiedOriginalKonEffects(entry.kenpachiBishaFx)||!painters["neutral-bisha"]||!painters["upper-bisha"])return null;
 const sounds={8:getOriginalKonAudioBuffers(entry.kenpachiBishaAudio)[8],608:neutral.sound(608),6081:neutral.sound(6081),727:upper.sound(727),7271:upper.sound(7271)},player=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 let cut=null,flash=null,last=null,painter=null;const starts=[];const cue=n=>{starts.push(n);player.play(n);};
 return Object.freeze({unlock:player.unlock,dispose:player.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&painter.draw(ctx,cut),
  advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);if(flash&&animation&&++flash.age>=16)flash=null;const s=a.kenpachiBisha;if(!s){last=null;cut=null;return;}if(last===s.frame)return;last=s.frame;
   if(s.cutInStart){painter=painters[s.group];flash={x:a.x,y:a.y-50,age:0};cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cue(8);}if(s.cutInEnd)cut=null;for(const id of s.cues)cue(id);
  },drawFlash(ctx){if(!flash)return;const r=readOriginalKonEffectFrame(entry.kenpachiBishaFx,"flash",flash.age),c=r?.cell;if(!c)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}},read:()=>({cut:cut?.frame??null,flash:flash?.age??null,starts:[...starts]})});
}
