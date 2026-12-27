import {startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {readOriginalKonEffectFrame,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createArcadeNarutoBishaPresentation(action,cutIn,kon,play,upper=null,superPack=null,transform=null,four=null){
 const painter=createStockBishaCutInPainter(cutIn,action),upPainter=upper&&createStockBishaCutInPainter(cutIn,upper),audio=getOriginalKonAudioBuffers(kon?.audio);
 const wankaiPainter=transform&&createStockBishaCutInPainter(cutIn,transform);
 const fourPainter=four&&createStockBishaCutInPainter(cutIn,four);
 if(four&&!fourPainter||transform&&!wankaiPainter||!painter||upper&&!upPainter||!audio?.[8]||!isVerifiedOriginalKonEffects(kon?.effects))return null;
 const quality=stockQualityProfile(loadStockQuality());
 let wankaiFace=false,shake=false,shakeDir=1,offsetY=0,upperFace=false,face=null,fx=null,shine=null,superFx=null;
 return Object.freeze({
  hidden:()=>!!face,
  shiftY:()=>offsetY,
  advance(animation){if(animation&&shake){offsetY=3*shakeDir;shakeDir*=-1;}if(face)face=advanceStockBishaCutIn(face);if(fx&&animation&&++fx.age>=16)fx=null;if(superFx&&animation&&!superPack.effects.sample(841,++superFx.age))superFx=null;
   if(shine){shine.alpha-=stockShineLoss(quality,animation);if(shine.alpha<=5)shine=null;}},
  consume(a,target,cam){
   if(a.active==="naruto-sw-down-u"){if(a.formCue===410)shine={color:"#f81020",alpha:20};return;}
   if(a.active==="naruto-wankai"||a.active==="naruto-four-tail-wankai"){
    const second=a.active==="naruto-four-tail-wankai";
    const s=a.bishaState,c=s.cue;
    if(c==="start"){wankaiFace=second?4:3;face=startStockBishaCutIn(a.x,target.x,cam.zoom);superFx={age:0,x:a.x,y:a.y-50};play(superPack.superAudio);}
    if(c==="shine"){shine={color:"#ffff00",alpha:20};shake=true;}
    if(c==="swap"||c==="shake")shake=true;
    if(c==="end-shake"){shake=false;offsetY=0;}
    if(c==="end"){face=null;wankaiFace=false;}
    if(c){if(second){for(const snd of four.sounds(s.actorSymbol,s.frame))play(snd);}else{const snd=transform.sound(s.actorSymbol,s.frame);if(snd)play(snd);}}return;
   }
   if(a.active==="naruto-down-bisha"){const n=a.bishaState.cue;
    if(n===843){upperFace=false;face=startStockBishaCutIn(a.x,target.x,cam.zoom);superFx={age:0,x:a.x,y:a.y-50};play(superPack.superAudio);}
    if(n===911)face=null;if(n===963||n===991)shine={color:n===963?"#049ff7":"#ffffff",alpha:20};
    const snd=superPack.sound(737,n);if(snd)play(snd);return;
   }const n=a.bishaState?.cueFrame;
   if(n===615||n===719){upperFace=n===719;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}
   if(n===638||n===788)face=null;
   if(n===653||n===680||n===791)shine={color:n===653?"#049ff7":"#ffffff",alpha:n===653?20:30};
   if(n)for(const s of a.active==="naruto-upper-bisha"?upper.sounds(737,n):action.sounds(n))play(s);
  },
  drawBack:ctx=>face?(wankaiFace===4?fourPainter:wankaiFace?wankaiPainter:upperFace?upPainter:painter).draw(ctx,face):false,
  drawFlash(ctx){if(superFx){const r=superPack.effects.sample(841,superFx.age),c=r?.cell;if(c){ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,superFx.x+c.x,superFx.y+c.y,c.sw,c.sh);ctx.restore();}}if(!fx)return;const r=readOriginalKonEffectFrame(kon.effects,"flash",fx.age),c=r?.cell;if(!c)return;ctx.save();ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,fx.x+c.x,fx.y+c.y,c.sw,c.sh);ctx.restore();},
  drawShine(ctx){if(!shine)return;ctx.save();ctx.globalAlpha=shine.alpha/100;ctx.fillStyle=shine.color;ctx.fillRect(0,0,800,600);ctx.restore();},
  read:()=>({face:face?.frame??null,flash:fx?.age??null,shine:shine&&{...shine}})
 });
}
