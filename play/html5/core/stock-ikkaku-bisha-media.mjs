// Original Ikkaku #437 I/WI Bisha: authored face, cut-in flash and
// distinct F598 actor PCM + common ground dash #386.
import {isOriginalIkkakuGroundBisha,isOriginalIkkakuUpperBisha} from "./original-stock-ikkaku.mjs";
import {isIkkakuGroundBisha} from "./stock-ikkaku-ground-bisha.mjs";
import {isIkkakuUpperBisha} from "./stock-ikkaku-upper-bisha.mjs";
import {createStockBishaCutInPainter,startStockBishaCutIn,advanceStockBishaCutIn,isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {isVerifiedOriginalKonEffects,readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";

export function createIkkakuBishaMedia(entry,{getSfxGain}={}){
 const p=entry?.ikkakuGroundBisha,up=entry?.ikkakuUpperBisha,cutIn=entry?.ikkakuBishaCutIn,fx=entry?.ikkakuBishaFx,dash=entry?.ikkakuBishaDust;
 if(!isOriginalIkkakuGroundBisha(p)||!isOriginalIkkakuUpperBisha(up)||!isOriginalStockBishaCutIn(cutIn)||!isVerifiedOriginalKonEffects(fx)||!dash?.read(0))return null;
 const painter=createStockBishaCutInPainter(cutIn,p),upperPainter=createStockBishaCutInPainter(cutIn,up),b8=getOriginalKonAudioBuffers(entry.ikkakuBishaAudio)?.[8],a=p.sound(598),d18=dash.audio[18],u660=up.sound(660),u662=up.sound(662);
 if(!painter||!upperPainter||!b8||!a||!d18||!u660||!u662)return null;
 const audio=createLocalRoundAudio({8:b8,18:d18,598:a,660:u660,662:u662},[8,18,598,660,662],{getSfxGain}),track=createStockHitEffectTrack(()=>null);
 let cut=null,flash=null,dust=null,last=null,currentPainter=null;const cues=[];
 const play=id=>{cues.push(id);audio.play(id);};
 return Object.freeze({
  unlock:audio.unlock,dispose(){audio.destroy();track.reset();cut=null;flash=null;dust=null;last=null;},
  hidden:()=>cut!=null,drawBack:ctx=>cut?currentPainter.draw(ctx,cut):false,
  advance(animation,actor,target,camera){
   track.advance(animation);if(cut)cut=advanceStockBishaCutIn(cut);
   if(flash&&animation&&++flash.age>=16)flash=null;
   if(dust&&animation&&!dash.read(++dust.age))dust=null;
   const s=actor.ikkakuBisha,isUpper=isIkkakuUpperBisha(up,s);
   if((!isIkkakuGroundBisha(p,s)&&!isUpper)||actor.active!=="ikkaku-bisha"){cut=null;flash=null;last=null;return;}
   if(s.frame===last)return;last=s.frame;
   if(s.cutInStart){currentPainter=isUpper?upperPainter:painter;cut=startStockBishaCutIn(actor.x,target.x,camera.zoom);flash={x:actor.x,y:actor.y-50,age:0};play(8);}
   if(s.cutInEnd)cut=null;
   if(s.shine)track.flash(.2);
   if(s.dust){dust={x:actor.x,y:actor.y,facing:actor.facing,age:0};play(18);}
   if(s.soundFrame!==null)play(s.soundFrame);
  },
  draw(ctx){
   if(flash){const r=readOriginalKonEffectFrame(fx,"flash",flash.age),c=r?.cell;if(c){
    ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;
     ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,flash.x+c.x,flash.y+c.y,c.sw,c.sh);
    }finally{ctx.restore();}
   }}
   if(dust){const f=dash.read(dust.age),r=f?.cell;if(r){
    ctx.save();try{ctx.translate(dust.x,dust.y);ctx.scale(dust.facing,1);ctx.drawImage(f.image,r.sx,r.sy,r.width,r.height,r.x,r.y,r.width,r.height);}
    finally{ctx.restore();}
   }}
  },
  shine:ctx=>track.shine(ctx,0),witness:()=>({cut:cut?.frame??null,flash:flash?.age??null,dust:dust?{source:386,frame:dash.read(dust.age)?.frame}:null,cues:[...cues],shine:track.witness().shine})
 });
}
