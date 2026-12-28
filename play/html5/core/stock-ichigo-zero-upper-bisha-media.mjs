// Same original BlackBackView/#926 stage child and PCM8 as other signed Bisha actions.
import {isOriginalIchigoZeroUpperBisha,isOriginalIchigoZeroGroundBisha} from "./original-stock-ichigo-zero.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createZeroUpperBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.zeroUpperBisha;if(!isOriginalIchigoZeroUpperBisha(pack))return null;
 const ground=entry.zeroGroundBisha,gp=isOriginalIchigoZeroGroundBisha(ground)?createStockBishaCutInPainter(entry.zeroCutIn,ground):null;
 const painter=createStockBishaCutInPainter(entry.zeroCutIn,pack),shared=getOriginalKonAudioBuffers(entry.zeroBishaAudio);if(!painter||!shared?.[8])return null;
 const gc=[437,1437,469,473],audio=createLocalRoundAudio({8:shared[8],515:pack.sound(515),...(gp?Object.fromEntries(gc.map(f=>[f,ground.sound(f)])):{})},[8,515,...(gp?gc:[])],{getSfxGain});
 let cut=null,last=null,cutPainter=painter;const cues=[];
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null,drawBack:ctx=>cut&&cutPainter.draw(ctx,cut),
  advance(animation,a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);
   const isGround=!!a.zeroGroundBisha,q=isGround?a.zeroGroundBisha:a.zeroUpperBisha;if(!q){cut=null;last=null;return;}
   if(q.frame===last)return;last=q.frame;
   if(q.frame===(isGround?415:500)){cutPainter=isGround?gp:painter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cues.push(8);audio.play(8);}
   if(q.frame===(isGround?431:514))cut=null;
   for(const cue of q.cues){cues.push(cue);audio.play(cue);}
  },read:()=>({face:cut?.frame??null,cues:[...cues]})});
}
