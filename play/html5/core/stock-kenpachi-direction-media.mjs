import {isKenpachiDashReceipt} from "./stock-ground-dash.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {isOriginalKenpachiGround} from "./original-stock-kenpachi.mjs";
import {isKenpachiVariant} from "./stock-kenpachi-u-variants.mjs";
import {isKenpachiSuper} from './stock-kenpachi-super.mjs';
import {isKenpachiGroundBishaClock} from './stock-kenpachi-ground-bisha.mjs';
import {isKenpachiAir} from "./stock-kenpachi-air.mjs";
import {isKenpachiGroundClock} from "./stock-kenpachi-ground.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
// The source signed actor display, not a separate dash pose, is captured every
// third EffectCtrl pulse before the current wall's FighterCtrl callback.
export function createKenpachiDirectionMedia(entry,{getSfxGain}={}){
 const packs=entry?.kenpachiGround,dash=entry?.dash;
 if(!isOriginalArcadeCandidateDash(dash,"kenpachi")||!isOriginalKenpachiGround(packs?.["up-j"],"up-j")||!isOriginalKenpachiGround(packs?.["up-j-22"],"up-j-22"))return null;
 const audio=createLocalRoundAudio({18:dash.audio},[18],{getSfxGain}),track=createStockHitEffectTrack(e=>e.source===365?entry.kenpachiAirDashFx?.read(e.age):dash.dust(e.age));
 const cache=new Map(),seen=new WeakSet();let active=false,retained=false,counter=0,rows=[],captures=0,dust=0;
 function capture(p,s){
  const key=s.group+":"+s.frame+":"+(s.childTick??0);if(cache.has(key))return cache.get(key);
  const canvas=new OffscreenCanvas(512,512),ctx=canvas.getContext("2d",{willReadFrequently:true});
  if(!p.draw(ctx,s.frame,256,256,1,s.childTick??0))throw Error("Missing signed Kenpachi shadow frame");
  const img=ctx.getImageData(0,0,512,512);
  img.data.set(tintStockGroundDashShadowPixels(img.data,[200,200,0]));ctx.putImageData(img,0,0);cache.set(key,canvas);return canvas;
 }
 return Object.freeze({
  unlock:audio.unlock,step(animation,battle,prior,worldRan){
   track.advance(animation);
   if(animation){
    const previous=prior?.p2,prev=previous?.kenpachiBisha??previous?.kenpachiAir??previous?.kenpachiGround??previous?.kenpachiVariant,p=prev?.group==="super-opening"?entry.kenpachiSuperOpen:prev?.group==="super-hit"?entry.kenpachiSuperHit:prev?.group==="air-u"?entry.kenpachiAirU:prev&&packs[prev.group];
    if(active&&counter++>1){counter=0;if(isKenpachiSuper(entry,prev)||isKenpachiAir(p,prev)||isKenpachiGroundClock(p,prev)||isKenpachiVariant(p,prev)){
     rows.push({image:capture(p,prev),frame:prev.frame,x:previous.renderX??previous.x,y:previous.renderY??previous.y,facing:previous.facing,alpha:.8});captures++;
    }}
    for(let i=0;i<rows.length;i++){rows[i].alpha-=.1;if(rows[i].alpha<=0)rows.splice(i,1);}
    if(!active&&!rows.length)retained=false;
   }
   const a=battle?.p2,s=a?.kenpachiBisha??a?.kenpachiAir??a?.kenpachiGround??a?.kenpachiVariant,p=s?.group==="super-opening"?entry.kenpachiSuperOpen:s?.group==="super-hit"?entry.kenpachiSuperHit:s?.group==="air-u"?entry.kenpachiAirU:s&&packs[s.group],owns=isKenpachiSuper(entry,s)||isKenpachiAir(p,s)||isKenpachiGroundClock(p,s)||isKenpachiVariant(p,s),shadow=owns&&s.shadow;
   if(shadow&&!active){if(!retained)counter=0;active=retained=true;}else if(!shadow)active=false;
   const bs=a?.kenpachiBisha,dustState=owns&&s.dustCue?s:bs?.dust&&isKenpachiGroundBishaClock(entry.kenpachiUpperBisha,bs)?bs:null;
   const r=a?.kenpachiDash;
   if(worldRan&&isKenpachiDashReceipt(r,entry)&&!seen.has(r)){seen.add(r);for(const v of r.events)if(v.type==="dash-effect"&&v.frame===24){track.mark({source:v.airborne?365:386,x:v.x,y:v.y,facing:v.facing,age:0});audio.play(18);track.cue(18);dust++;}}
   if(worldRan&&dustState&&!seen.has(dustState)){seen.add(dustState);track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});audio.play(18);track.cue(18);dust++;}
  },drawShadows(ctx){for(let i=rows.length-1;i>=0;i--){const r=rows[i];ctx.save();try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.image,-256,-256);}finally{ctx.restore();}}},
  draw:track.draw,witness:()=>({...track.witness(),active,captures,dust,shadow:rows.map(r=>({frame:r.frame,x:r.x,y:r.y,facing:r.facing,alpha:r.alpha,rgb:[200,200,0]}))}),
  dispose(){audio.destroy();cache.clear();rows=[];}
 });
}
