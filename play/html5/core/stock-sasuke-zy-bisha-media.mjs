import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createSasukeZyBishaPlayback(entry,{getSfxGain}={}){
 const p=entry?.zyGroundBisha,q=entry?.zyUpperBisha,z=entry?.zySuperBisha,g=createStockBishaCutInPainter(entry?.zyBishaCutIn,p),u=createStockBishaCutInPainter(entry?.zyBishaCutIn,q),w=z&&createStockBishaCutInPainter(entry?.zyBishaCutIn,z);
 const hit=getOriginalKonAudioBuffers(entry?.zyBishaAudio);if(!g||!u||!hit?.[8])return null;
 const sounds={...(w?{4:entry.zySuperFlash.audio,701:z.sound(701),711:z.sound(711),864:z.voice("kirin")}:{}),8:hit[8],...Object.fromEntries([519,534,551,553].map(f=>[f,p.sound(f)])),...Object.fromEntries([629,630].map(f=>[f,q.sound(f)]))},audio=createLocalRoundAudio(sounds,Object.keys(sounds).map(Number),{getSfxGain});
 const quality=stockQualityProfile(loadStockQuality());let cut=null,painter=null,last=null,ink=0,color=0,cues=[],flash=null,kirinStamp=null;
 return Object.freeze({unlock:audio.unlock,dispose:audio.destroy,hidden:()=>!!cut,
  advance(animation,a,b,camera){
   if(cut)cut=advanceStockBishaCutIn(cut);if(flash&&animation&&++flash.age>=16)flash=null;ink=Math.max(0,ink-stockShineLoss(quality,animation));const s=a.zySuperBisha??a.zyBisha;
   for(const child of a.zyKirin??[])if(child.cue&&child!==kirinStamp){kirinStamp=child;audio.play(864);cues.push(864);}
   if(!s){cut=null;last=null;return;}if(last===s.frame)return;last=s.frame;
   if(s.bishaEvent==="start"){painter=s===a.zySuperBisha?w:s.kind==="ground"?g:u;if(s===a.zySuperBisha)flash={age:0,x:a.x,y:a.y-50};cut=startStockBishaCutIn(a.x,b.x,camera.zoom);}
   if(s.bishaEvent==="end")cut=null;
   for(const f of s.cues){audio.play(f);cues.push(f);}if(s.shine!=null&&s.shine!==false){ink=20;color=s.shine===true?0xffffff:s.shine;}
  },
  drawBack:ctx=>cut&&painter.draw(ctx,cut),drawShots(ctx,a){if(flash){const r=entry.zySuperFlash.sample(flash.age),c=r?.cell;if(c){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}}}for(const child of a.zyKirin??[])z.drawBullet(ctx,child.frame,child.x,child.y,child.facing);},drawFlash(ctx){if(!ink)return;ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=ink/100;ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}finally{ctx.restore();}},
  read:()=>({face:cut?.frame??null,cues:[...cues],ink,color})
 });
}
