import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createUlquiorraNeutralBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.ulquiorraNeutralBisha,upper=entry?.ulquiorraUpperBisha;if(!pack)return null;
 const painter=createStockBishaCutInPainter(entry.ulquiorraCutIn,pack),upperPainter=upper?createStockBishaCutInPainter(entry.ulquiorraCutIn,upper):null;if(!painter||upper&&!upperPainter)return null;
 const audio=createLocalRoundAudio({8:getOriginalKonAudioBuffers(entry.ulquiorraBishaAudio)[8],477:pack.sound(477),498:pack.sound(498),...(upper?{558:upper.sound(558)}:{})},[8,477,498,...(upper?[558]:[])],{getSfxGain});
 let cut=null,last=null,red=0,dark=0,current=painter,previous=null,shadowRows=[],counter=0,captures=0,retained=false;const starts=[],quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&current.draw(ctx,cut),
 advance(animation,a,b,camera){
  if(cut)cut=advanceStockBishaCutIn(cut);const loss=stockShineLoss(quality,animation);red=Math.max(0,red-loss);dark=Math.max(0,dark-loss);
  if(animation&&retained){if(previous?.ulquiorraUpperBisha?.shadow&&counter++>1){counter=0;shadowRows.push({frame:previous.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,alpha:.8});captures++;}for(let i=0;i<shadowRows.length;i++){shadowRows[i].alpha-=.1;if(shadowRows[i].alpha<=0)shadowRows.splice(i,1);}if(!previous?.ulquiorraUpperBisha?.shadow&&!shadowRows.length)retained=false;}
  const s=a.ulquiorraUpperBisha??a.ulquiorraNeutralBisha;if(a.ulquiorraUpperBisha?.shadow&&!previous?.ulquiorraUpperBisha?.shadow){if(!retained)counter=0;retained=true;}previous=a;
  if(!s){cut=null;last=null;return;}if(s.frame===last)return;last=s.frame;
  if(s.frame===476||s.frame===536){current=s.frame===536?upperPainter:painter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);starts.push(8);audio.play(8);}if(s.frame===499||s.frame===555)cut=null;for(const cue of s.cues){starts.push(cue);audio.play(cue);}if(s.shine===0xff0000)red=20;if(s.shine===0)dark=16;
 },
 drawShadows(ctx){for(const a of [...shadowRows].reverse()){ctx.save();try{ctx.globalAlpha*=a.alpha;upper.draw(ctx,a.frame,a.x,a.y,a.facing);}finally{ctx.restore();}}},
 drawFlash(ctx){for(const [alpha,color,blend] of [[red,"#f00","lighter"],[dark,"#000","darken"]])if(alpha){ctx.save();try{ctx.globalCompositeOperation=blend;ctx.globalAlpha=alpha/100;ctx.fillStyle=color;ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 read:()=>({face:cut?.frame??null,starts:[...starts],red,dark,shadowCaptures:captures,shadowFrames:shadowRows.map(r=>r.frame)})});
}
