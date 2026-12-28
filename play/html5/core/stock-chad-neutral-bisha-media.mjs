import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createChadNeutralBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.chadNeutralBisha;if(!pack)return null;
 const painter=createStockBishaCutInPainter(entry.chadBishaCutIn,pack),upper=entry.chadUpperBisha,upperPainter=upper?createStockBishaCutInPainter(entry.chadBishaCutIn,upper):null;if(!painter)return null;
 const superMove=entry.chadSuperBisha,superPainter=superMove?createStockBishaCutInPainter(entry.chadBishaCutIn,superMove):null;
 const audio=createLocalRoundAudio({...(superMove?{4:entry.chadSuperFlash.audio,742:superMove.sound(742),770:superMove.sound(770)}:{}),8:getOriginalKonAudioBuffers(entry.chadBishaAudio)[8],572:pack.sound(572),578:pack.sound(578),...(upper?{643:upper.sound(643),649:upper.sound(649),653:upper.sound(653),657:upper.sound(657)}:{})},[8,572,578,...(superMove?[4,742,770]:[]),...(upper?[643,649,653,657]:[])],{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let currentPainter=painter,cut=null,last=null,starts=[],blue=0,white=0,flash=null;
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,
 advance(animation,a,b,camera){if(cut)cut=advanceStockBishaCutIn(cut);if(flash&&animation&&++flash.age>=16)flash=null;const loss=stockShineLoss(quality,animation);blue=Math.max(0,blue-loss);white=Math.max(0,white-loss);const s=a.chadSuperBisha??a.chadUpperBisha??a.chadNeutralBisha;if(!s){cut=null;last=null;return;}if(last===s.frame)return;last=s.frame;
  if(s.frame===726){currentPainter=superPainter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);flash={age:0,x:a.x,y:a.y-50};starts.push(4);audio.play(4);}
  if(s.frame===562||s.frame===630){currentPainter=s.frame===630?upperPainter:painter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);starts.push(8);audio.play(8);}
  if(s.frame===575||s.frame===646||s.frame===741)cut=null;
  for(const cue of s.cues){starts.push(cue);audio.play(cue);}
  if(s.shine){blue=20;if(s.shine.length>1)white=30;}
 },
 drawBack:ctx=>cut&&currentPainter.draw(ctx,cut),drawShots(ctx,a){if(flash){const r=entry.chadSuperFlash.sample(flash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}for(const s of a.chadBishaShots??[])if(s.phase!=="done")pack.drawProjectile(ctx,s.frame,s.x,s.y,s.facing);},
 drawFlash(ctx){if(!blue&&!white)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=blue/100;ctx.fillStyle="#1bc0fc";ctx.fillRect(0,0,800,600);ctx.globalAlpha=white/100;ctx.fillStyle="#fff";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
 read:()=>({face:cut?.frame??null,starts:[...starts],flash:flash?.age??null,blue,white})
 });
}
