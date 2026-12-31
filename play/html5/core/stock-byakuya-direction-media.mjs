// Effects on their native independent EffectCtrl animation pulse; actor sounds and
// authored shine/dust are consumed once from each signed world-frame callback.
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalByakuyaDirectionJ} from "./original-stock-byakuya.mjs";
import {isByakuyaDirectionJ} from "./stock-byakuya-direction-j.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function withByakuyaDirectionMedia(entry,heavy,{getSfxGain}={}){
 const pack=entry.byakuyaDirectionJ,impact=entry.byakuyaType5,dash=entry.dash;
 if(!heavy||!isOriginalByakuyaDirectionJ(pack)||!isOriginalStockGuardBreakEffects(impact)||!dash?.dust||!dash.audio)return null;
 const track=createStockHitEffectTrack(e=>e.source===679?impact.read(e.age):dash.dust(e.age)),quality=stockQualityProfile(loadStockQuality());
 const fs=[194,195,238,245],audio=createLocalRoundAudio({6:impact.audio,18:dash.audio,...Object.fromEntries(fs.map(f=>[f,pack.sound(f)]))},[6,18,...fs],{getSfxGain});
 const cache=new Map(),shadows=[];let counter=0,captures=0,shine=0;
 const owns=a=>a?.active==="byakuya-direction-j"&&isByakuyaDirectionJ(pack,a.byakuyaDirectionJ);
 function shadowBitmap(frame){
  if(cache.has(frame))return cache.get(frame);
  const c=new OffscreenCanvas(512,512),ctx=c.getContext("2d",{willReadFrequently:true});
  if(!pack.draw(ctx,frame,256,256,1))throw Error("Missing signed directional cel");
  const img=ctx.getImageData(0,0,512,512);img.data.set(tintStockGroundDashShadowPixels(img.data,[0,150,150]));ctx.putImageData(img,0,0);cache.set(frame,c);return c;
 }
 const type5=h=>h.attacker==="p2"&&h.kind==="hit"&&h.id==="kj2"&&h.hitType===5;
 function play(f){audio.play(f);track.cue(f);}
 return Object.freeze({...heavy,handlesImpact:type5,unlock(){heavy.unlock();audio.unlock();},step(animation,contacts,battle,prior,worldRan){
  heavy.step(animation,contacts);track.advance(animation);shine=Math.max(0,shine-stockShineLoss(quality,animation));
  const a=battle.p2,prev=prior.p2,s=a.byakuyaDirectionJ;
  if(animation){
   if(owns(prev)&&prev.byakuyaDirectionJ.shadow){
    if(counter++>1){counter=0;captures++;shadows.push({image:shadowBitmap(prev.frame),x:prev.renderX??prev.x,y:prev.renderY??prev.y,facing:prev.facing,alpha:.8});}
   }else if(!shadows.length)counter=0;
   for(let i=0;i<shadows.length;i++)if((shadows[i].alpha-=.1)<=0)shadows.splice(i,1);
  }
  for(const h of contacts)if(type5(h)){heavy.playHurtVoice();track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash(.2);track.startShake(6,400);play(6);}
  if(!worldRan||!owns(a)||s===prev.byakuyaDirectionJ)return;
  if(s.soundFrame)play(s.soundFrame);
  if(s.dustCue){track.mark({source:386,x:a.x,y:a.y,facing:a.facing,age:0});play(18);}
  if(s.shine===0x7dd1ec)shine=20;
 },drawShadows(ctx){for(const r of [...shadows].reverse()){ctx.save();try{ctx.globalAlpha*=r.alpha;ctx.translate(r.x,r.y);ctx.scale(r.facing,1);ctx.drawImage(r.image,-256,-256);}finally{ctx.restore();}}},
 draw(ctx){heavy.draw(ctx);track.draw(ctx);},shiftY:()=>heavy.shiftY()+track.shiftY(),
 shine(ctx){heavy.shine(ctx);track.shine(ctx);if(shine>5){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;ctx.fillStyle="#7dd1ec";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}},
 witness(){const base=heavy.witness(),dir=track.witness();return {...base,effects:[...base.effects,...dir.effects],cues:[...base.cues,...dir.cues],direction:{captures,shadows:shadows.length,shine}};},
 dispose(){heavy.dispose();audio.destroy();cache.clear();shadows.length=0;}});
}
