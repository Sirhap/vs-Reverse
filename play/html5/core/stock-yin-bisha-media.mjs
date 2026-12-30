// Source Yin's linked faces and actor cues use the signed common Bisha
// strip/flash. The root actor's nested screen layer remains in its own pack.
import {isOriginalYinBisha} from "./original-stock-yin.mjs";
import {isYinBisha,yinBishaPack} from "./stock-yin-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {isOriginalStockSuperBishaFlash} from "./original-stock-super-bisha-flash.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

export function createYinBishaMedia(entry,{getSfxGain}={}){
 const packs=entry?.yinBisha,cutIn=entry?.yinBishaCutIn,fx=entry?.yinBishaFx,superFlash=entry?.yinSuperFlash,b8=getOriginalKonAudioBuffers(entry?.yinBishaAudio)?.[8];
 if(!packs||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx)||!b8||packs["super-bisha"]&&!isOriginalStockSuperBishaFlash(superFlash))return null;
 const painters={},buffers={8:b8};if(superFlash)buffers[4]=superFlash.audio;
 for(const [g,p] of Object.entries(packs)){
  if(!isOriginalYinBisha(p,g)||!(painters[g]=createStockBishaCutInPainter(cutIn,p)))return null;
  for(const f of p.frames)for(const id of p.cueIds(f))buffers[id]=p.sound(id);
 }
 const audio=createLocalRoundAudio(buffers,Object.keys(buffers).map(Number),{getSfxGain}),track=createStockHitEffectTrack(()=>null);
 let cut=null,flash=null,last=null,current=null;const cues=[];
 const play=id=>{cues.push(id);audio.play(id);};
 return Object.freeze({
  unlock:audio.unlock,hidden:()=>cut!=null,drawBack:ctx=>cut?painters[current].draw(ctx,cut):false,
  advance(animation,actor,target,camera,priorCamera=camera){
   track.advance(animation);if(cut)cut=advanceStockBishaCutIn(cut);
   if(flash&&animation){++flash.age;if(flash.super?!superFlash.sample(flash.age):flash.age>=16)flash=null;}
   const s=actor.yinBisha,p=yinBishaPack(entry,s?.group);
   if(actor.active!=="yin-bisha"||!isYinBisha(p,s)){cut=null;flash=null;last=null;return;}
   if(last?.frame===s.frame&&last.group===s.group)return;last=s;
   if(s.cutInStart){current=s.group;const superMove=current==="super-bisha";cut=startStockBishaCutIn(actor.x,target.x,superMove?priorCamera.zoom:camera.zoom);flash={x:actor.x,y:actor.y-50,age:0,super:superMove};play(superMove?4:8);}
   if(s.cutInEnd)cut=null;
   if(s.shine)track.flash(.3);
   if(s.soundFrame!==null)for(const id of p.cueIds(s.soundFrame))play(id);
  },
  draw(ctx){
   if(!flash)return;
   const r=flash.super?superFlash.sample(flash.age):readOriginalKonEffectFrame(fx,"flash",flash.age),c=r?.cell;if(!c)return;
   ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);}finally{ctx.restore();}
  },
  shine:ctx=>track.shine(ctx,0),witness:()=>({cut:cut?.frame??null,cutY:cut?.y??null,flash:flash?.age??null,group:current,shine:track.witness().shine,cues:[...cues]}),
  dispose(){audio.destroy();track.reset();cut=null;flash=null;last=null;current=null;}
 });
}
