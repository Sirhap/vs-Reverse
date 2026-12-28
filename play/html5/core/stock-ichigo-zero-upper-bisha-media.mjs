import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
// Same original BlackBackView/#926 stage child and PCM8 as other signed Bisha actions.
import {isOriginalIchigoZeroUpperBisha,isOriginalIchigoZeroGroundBisha} from "./original-stock-ichigo-zero.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createZeroUpperBishaPlayback(entry,{getSfxGain}={}){
 const pack=entry?.zeroUpperBisha;if(!isOriginalIchigoZeroUpperBisha(pack))return null;
 const ground=entry.zeroGroundBisha,gp=isOriginalIchigoZeroGroundBisha(ground)?createStockBishaCutInPainter(entry.zeroCutIn,ground):null;
 const painter=createStockBishaCutInPainter(entry.zeroCutIn,pack),shared=getOriginalKonAudioBuffers(entry.zeroBishaAudio);if(!painter||!shared?.[8])return null;
 const gc=[437,1437,469,473],wk=entry.zeroWanKai,wc=[846,852,1130,1132,2132],audio=createLocalRoundAudio({8:shared[8],515:pack.sound(515),...(gp?Object.fromEntries(gc.map(f=>[f,ground.sound(f)])):{}),...(wk?{4:entry.zeroTransformFlash.audio,178:entry.zeroNeixu.firstJ.sound(178),203:entry.zeroNeixu.neixuChain.sound(203),221:entry.zeroNeixu.neixuChain.sound(221),222:entry.zeroNeixu.neixuChain.sound(222),...Object.fromEntries(wc.map(f=>[f,wk.sound(f)]))}:{})},[8,515,...(gp?gc:[]),...(wk?[4,178,203,221,222,...wc]:[])],{getSfxGain});
 let cut=null,last=null,cutPainter=painter,wankaiHidden=false,wankaiKey=null,shake=0,red=0,flash=null,neixuJLast=null;const cues=[],transformCues=[],quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>cut!==null||wankaiHidden,drawBack:ctx=>{if(wankaiHidden){ctx.fillStyle="#000";ctx.fillRect(0,0,800,600);}else if(cut)cutPainter.draw(ctx,cut);},shiftY:()=>shake,
  drawTransformFlash(ctx){if(flash){const r=entry.zeroTransformFlash.sample(flash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}},
  drawTransformShine(ctx){if(red){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=red/100;ctx.fillStyle="#f00";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
  advance(animation,a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);
   if(flash&&animation&&++flash.age>=16)flash=null;red=Math.max(0,red-stockShineLoss(quality,animation));
   const w=a.zeroWanKai,j=a.zeroNeixuJ;wankaiHidden=!!w?.casterOnly;
   if(w){if(animation&&w.shake)shake=shake===w.shake?-w.shake:w.shake;else if(!w.shake)shake=0;
    const key=w.actorSymbol+":"+w.frame;if(key!==wankaiKey){wankaiKey=key;if(w.shine)red=20;for(const id of w.cues){transformCues.push(id);if(id===4)flash={age:0,x:a.x,y:a.y-50};audio.play(id);}}
   }else{shake=0;wankaiKey=null;if(j?.soundFrame!=null&&neixuJLast!==j.frame){transformCues.push(j.soundFrame);audio.play(j.soundFrame);}neixuJLast=j?.frame??null;}
   const isGround=!!a.zeroGroundBisha,q=isGround?a.zeroGroundBisha:a.zeroUpperBisha;if(!q){cut=null;last=null;return;}
   if(q.frame===last)return;last=q.frame;
   if(q.frame===(isGround?415:500)){cutPainter=isGround?gp:painter;cut=startStockBishaCutIn(a.x,b.x,camera.zoom);cues.push(8);audio.play(8);}
   if(q.frame===(isGround?431:514))cut=null;
   for(const cue of q.cues){cues.push(cue);audio.play(cue);}
  },read:()=>({face:cut?.frame??null,cues:[...cues],wankaiHidden,shake,red,flash:flash?.age??null,transformCues:[...transformCues]})});
}
