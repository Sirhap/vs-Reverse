// Original #387 ground and air cut-ins, source face bitmaps and native cues.
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createUryuuBishaPlayback(entry,{getSfxGain}={}){
 const ground=entry?.uryuuGroundBisha,air=entry?.uryuuAirBisha,gPainter=createStockBishaCutInPainter(entry?.uryuuCutIn,ground),aPainter=createStockBishaCutInPainter(entry?.uryuuCutIn,air);
 const superPack=entry.uryuuSuperBisha,superFlash=entry.uryuuSuperFlash,first=superPack&&createStockBishaCutInPainter(entry.uryuuCutIn,superPack,"first"),second=superPack&&createStockBishaCutInPainter(entry.uryuuCutIn,superPack,"second");
 if(!gPainter||!aPainter||superPack&&(!first||!second||!superFlash))return null;
 const sounds={...(superPack?{4:superFlash.audio,...Object.fromEntries([703,729,753,768,786,818,861].map(f=>[f,superPack.sound(f)]))}:{}),8:getOriginalKonAudioBuffers(entry.uryuuBishaAudio)[8],533:ground.sound(533),552:ground.sound(552),607:air.sound(607),621:air.sound(621),634:air.sound(634)},player=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality()),starts=[];let cut=null,last=null,shine=0,painter=gPainter,flash=null;
 const cue=f=>{starts.push(f);player.play(f);};
 return Object.freeze({unlock:player.unlock,dispose:player.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&painter.draw(ctx,cut),
  advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);if(flash&&animation&&++flash.age>=16)flash=null;shine=Math.max(0,shine-stockShineLoss(quality,animation));const s=a.uryuuBisha;if(!s){last=null;cut=null;return;}if(s.frame===last)return;last=s.frame;
   if(s.kind==="super"&&(s.frame===700||s.frame===801)){const superStart=s.frame===700;painter=superStart?first:second;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cue(superStart?4:8);if(superStart)flash={age:0,x:a.x,y:a.y-50};}
   if(s.frame===526||s.frame===611){painter=s.kind==="air"?aPainter:gPainter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cue(8);}
   if([550,630,766,860].includes(s.frame))cut=null;if(s.soundFrame)cue(s.soundFrame);if(s.shine)shine=20;
  },drawSuperFlash(ctx){const r=flash&&superFlash.sample(flash.age),c=r?.cell;if(!c)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}},drawFlash(ctx){if(!shine)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},read:()=>({face:cut?.frame??null,starts:[...starts],shine})});
}
