// Same original BlackBackView/#926 stage child and PCM8 as other signed Bisha actions.
import {isOriginalIchigoZeroUpperBisha} from "./original-stock-ichigo-zero.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createZeroUpperBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.zeroUpperBisha;if(!isOriginalIchigoZeroUpperBisha(pack))return null;
 const painter=createStockBishaCutInPainter(entry.zeroCutIn,pack),shared=getOriginalKonAudioBuffers(entry.zeroBishaAudio);if(!painter||!shared?.[8])return null;
 const audio=createLocalRoundAudio({8:shared[8],515:pack.sound(515)},[8,515],{getSfxGain});
 let cut=null,last=null;const cues=[];
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&painter.draw(ctx,cut),
  advance(animation,a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);
   const q=a.zeroUpperBisha;if(!q){cut=null;last=null;return;}
   if(q.frame===last)return;last=q.frame;
   if(q.frame===500){cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cues.push(8);audio.play(8);}
   if(q.frame===514)cut=null;
   for(const cue of q.cues){cues.push(cue);audio.play(cue);}
  },read:()=>({face:cut?.frame??null,cues:[...cues]})});
}
