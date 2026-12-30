import {isOneTailUpperAction} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {startStockBishaCutIn,advanceStockBishaCutIn,createStockBishaCutInPainter} from "./original-stock-bisha-cut-in.mjs";
import {readOriginalKonEffectFrame,isVerifiedOriginalKonEffects} from "./original-kon-effects.mjs";
import {getOriginalKonAudioBuffers} from "./original-kon-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createArcadeNarutoBishaPresentation(action,cutIn,kon,play,upper=null,superPack=null,transform=null,four=null,wi=null,neutralI=null,si=null,oneI=null,oneWI=null,oneSI=null){
 const painter=createStockBishaCutInPainter(cutIn,action),upPainter=upper&&createStockBishaCutInPainter(cutIn,upper),audio=getOriginalKonAudioBuffers(kon?.audio);
 const wankaiPainter=transform&&createStockBishaCutInPainter(cutIn,transform);
 const oneSIPainter=oneSI&&createStockBishaCutInPainter(cutIn,oneSI);let oneSIFace=false;
 const oneWIPainter=oneWI&&createStockBishaCutInPainter(cutIn,oneWI);let oneWIFace=false;
 const oneIPainter=oneI&&createStockBishaCutInPainter(cutIn,oneI);let oneIFace=false;
 const siPainter=si&&createStockBishaCutInPainter(cutIn,si);
 const iPainter=neutralI&&createStockBishaCutInPainter(cutIn,neutralI);
 const wiPainter=wi&&createStockBishaCutInPainter(cutIn,wi);
 const fourPainter=four&&createStockBishaCutInPainter(cutIn,four);
 if(oneSI&&!oneSIPainter||oneWI&&!oneWIPainter||oneI&&!oneIPainter||si&&!siPainter||neutralI&&!iPainter||wi&&!wiPainter||four&&!fourPainter||transform&&!wankaiPainter||!painter||upper&&!upPainter||!audio?.[8]||!isVerifiedOriginalKonEffects(kon?.effects))return null;
 const quality=stockQualityProfile(loadStockQuality());
 let siShines=[],siFace=false,iShines=[],iFace=false,wiShines=[],wiFace=false,wankaiFace=false,shake=false,shakeDir=1,offsetY=0,upperFace=false,face=null,fx=null,shine=null,superFx=null;
 return Object.freeze({
  hidden:()=>!!face,
  shiftY:()=>offsetY,
  advance(animation){if(animation&&shake){offsetY=3*shakeDir;shakeDir*=-1;}if(face)face=advanceStockBishaCutIn(face);if(fx&&animation&&++fx.age>=16)fx=null;if(superFx&&animation&&!superPack.effects.sample(841,++superFx.age))superFx=null;
   if(shine){shine.alpha-=stockShineLoss(quality,animation);if(shine.alpha<=5)shine=null;}
   for(let i=0;i<siShines.length;i++){siShines[i].alpha-=stockShineLoss(quality,animation);if(siShines[i].alpha<=5)siShines.splice(i,1);}
   for(let i=0;i<iShines.length;i++){iShines[i].alpha-=stockShineLoss(quality,animation);if(iShines[i].alpha<=5)iShines.splice(i,1);}
   for(let i=0;i<wiShines.length;i++){wiShines[i].alpha-=stockShineLoss(quality,animation);if(wiShines[i].alpha<=5)wiShines.splice(i,1);}},
  consume(a,target,cam){
   if(a.active==="naruto-yw-si"){const n=a.bishaState.cueFrame;for(const snd of oneSI.sounds(n))play(snd);if(n===658){oneSIFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);superFx={age:0,x:a.x,y:a.y-50};play(superPack.superAudio);}if(n===706){face=null;oneSIFace=false;}if(n===662||n===710||n===711)siShines.push({color:n===711?"#650a0c":"#ffffff",alpha:n===711?16:30,blend:n===711?"darken":"lighter"});return;}
   if(isOneTailUpperAction(a)){const n=a.bishaState.cueFrame,snd=oneWI.sound(n);if(snd)play(snd);if(n===593){oneWIFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}if(n===609){face=null;oneWIFace=false;}if(n===618||n===619)wiShines.push({color:n===618?"#ffffff":"#600018",alpha:n===618?30:16,blend:n===618?"lighter":"darken"});return;}
   if(a.active==="naruto-yw-i"){const n=a.bishaState.cueFrame,snd=oneI.sound(n);if(snd)play(snd);if(n===496){oneIFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}if(n===523){face=null;oneIFace=false;}if(n===558||n===564)iShines.push({color:n===558?"#0098f8":"#ffffff",alpha:n===558?16:30,blend:n===558?"darken":"lighter"});return;}
   if(a.active==="naruto-sw-si"){const n=a.bishaState.cueFrame;for(const snd of si.sounds(n))play(snd);if(n===787){siFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}if(n===855){face=null;siFace=false;}if(n===859||n===860)siShines.push({color:n===859?"#ffffff":"#650a0c",alpha:n===859?30:16,blend:n===859?"lighter":"darken"});return;}
   if(a.active==="naruto-sw-i"){const n=a.bishaState.cueFrame;for(const snd of neutralI.sounds(n))play(snd);if(n===604){iFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}if(n===630){face=null;iFace=false;}if([631,637,643].includes(n))iShines.push({color:"#650a0c",alpha:16,blend:"darken"});return;}
   if(a.active==="naruto-sw-wi"){const n=a.bishaState.cueFrame;for(const snd of wi.sounds(n))play(snd);if(n===721){wiFace=true;face=startStockBishaCutIn(a.x,target.x,cam.zoom);fx={age:0,x:a.x,y:a.y-50};play(audio[8]);}if(n===742){face=null;wiFace=false;}if(n===747||n===748)wiShines.push({color:n===747?"#ffffff":"#600018",alpha:n===747?30:16,blend:n===747?"lighter":"darken"});return;}
   if(a.active==="naruto-yw-up-j"){if(a.formCue===263)shine={color:"#f81020",alpha:20};return;}
   if(a.active==="naruto-yw-up-u"){if(a.formCue===412)shine={color:"#eed630",alpha:20};return;}
   if(a.active==="naruto-yw-down-u"){if(a.formCue===373)shine={color:"#f81020",alpha:20};return;}
   if(a.active==="naruto-yw-u"){if(a.formCue===342)shine={color:"#f81020",alpha:20};return;}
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
  drawBack:ctx=>face?(oneSIFace?oneSIPainter:oneWIFace?oneWIPainter:oneIFace?oneIPainter:siFace?siPainter:iFace?iPainter:wiFace?wiPainter:wankaiFace===4?fourPainter:wankaiFace?wankaiPainter:upperFace?upPainter:painter).draw(ctx,face):false,
  drawFlash(ctx){if(superFx){const r=superPack.effects.sample(841,superFx.age),c=r?.cell;if(c){ctx.save();ctx.globalCompositeOperation="lighter";ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,superFx.x+c.x,superFx.y+c.y,c.sw,c.sh);ctx.restore();}}if(!fx)return;const r=readOriginalKonEffectFrame(kon.effects,"flash",fx.age),c=r?.cell;if(!c)return;ctx.save();ctx.globalCompositeOperation="lighter";ctx.imageSmoothingEnabled=false;ctx.drawImage(r.image,c.sx,c.sy,c.sw,c.sh,fx.x+c.x,fx.y+c.y,c.sw,c.sh);ctx.restore();},
  drawShine(ctx){if(!shine&&!wiShines.length&&!iShines.length&&!siShines.length)return;ctx.save();if(shine){ctx.globalAlpha=shine.alpha/100;ctx.fillStyle=shine.color;ctx.fillRect(0,0,800,600);}for(const layer of [...wiShines,...iShines,...siShines]){ctx.globalCompositeOperation=layer.blend;ctx.globalAlpha=layer.alpha/100;ctx.fillStyle=layer.color;ctx.fillRect(0,0,800,600);}ctx.restore();},
  read:()=>({face:face?.frame??null,flash:fx?.age??null,shine:siShines.length?{...siShines.at(-1)}:iShines.length?{...iShines.at(-1)}:wiShines.length?{...wiShines.at(-1)}:shine&&{...shine},wiShines:wiShines.map(v=>({...v})),iShines:iShines.map(v=>({...v})),siShines:siShines.map(v=>({...v}))})
 });
}
