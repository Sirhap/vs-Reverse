import {loadOriginalIchigoDownU,isOriginalIchigoDownU} from "./original-stock-ichigo-down-u.mjs";
import {loadOriginalGroundDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalTentenType6,isOriginalTentenType6} from "./original-tenten-type6.mjs";
import {loadOriginalHeavyGuard} from "./original-heavy-guard.mjs";
import {loadOriginalNarutoHurtVoice} from "./original-ground-ko-fx.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {tintStockGroundDashShadowPixels} from "./stock-ground-dash-shadow-paint.mjs";
const owned=new WeakSet();export const isOriginalIchigoDownUCombat=p=>owned.has(p);
export async function loadOriginalIchigoDownUCombat(){
 const [a,d,h,g,v]=await Promise.all([loadOriginalIchigoDownU(),loadOriginalGroundDashClip(),loadOriginalTentenType6(),loadOriginalHeavyGuard(),loadOriginalNarutoHurtVoice()]);
 if(!isOriginalIchigoDownU(a)||!d||!isOriginalTentenType6(h)||!g||!v){for(const p of [a,d,h,g])p?.dispose();return null;}
 const p=Object.freeze({a,d,h,g,v,dispose(){if(owned.delete(p))for(const q of [a,d,h,g])q.dispose();}});owned.add(p);return p;
}
function shadowTrack(a){
 const stamps=[];let active=false,counter=0,captured=0;
 function advance(animation,previous){
  if(!animation)return;
  if(active&&counter++>1){counter=0;
   if(previous.active==="ichigo-down-u"&&previous.downUShadow){
    const canvas=new OffscreenCanvas(400,350),ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.imageSmoothingEnabled=false;
    if(a.draw(ctx,{frame:previous.frame,x:200,y:200,facing:previous.facing})){
     const data=ctx.getImageData(0,0,400,350);data.data.set(tintStockGroundDashShadowPixels(data.data,[-200,-200,-200]));ctx.putImageData(data,0,0);
     stamps.push({canvas,x:(previous.renderX??previous.x)-200,y:(previous.renderY??previous.y)-200,alpha:.8,frame:previous.frame});captured++;
    }
   }
  }
  // Original ShadowEffectView increments its list index even after removal.
  for(let i=0;i<stamps.length;i++)if((stamps[i].alpha-=.1)<=0)stamps.splice(i,1);
 }
 return {advance,consume(actor){const now=actor.active==="ichigo-down-u"&&actor.downUShadow;if(now&&!active&&!stamps.length)counter=0;active=now;},
  draw(ctx){for(const s of [...stamps].reverse()){ctx.save();try{ctx.globalAlpha=s.alpha;ctx.globalCompositeOperation="source-over";ctx.drawImage(s.canvas,s.x,s.y);}finally{ctx.restore();}}},witness:()=>({active,captured,frames:stamps.map(s=>s.frame)})};
}
export function createIchigoDownUMedia(pack,{getSfxGain,breakFrame,breakAudio,random=Math.random}={}){
 if(!isOriginalIchigoDownUCombat(pack)||!breakFrame||!breakAudio||typeof OffscreenCanvas!=="function")return null;
 const {a,d,h,g,v}=pack,shadow=shadowTrack(a),track=createStockHitEffectTrack(e=>e.source===386?d.read(e.age):e.source===507?h.readImpact(e.age):e.source===663?g.readGuard(e.age):breakFrame(e.age),{spliceOnExpiry:true});
 const sound=createLocalRoundAudio({290:a.audio,...d.audio,29:h.voice,1:v,...g.audio,6:breakAudio},[290,18,29,1,26,6],{getSfxGain});const play=id=>{sound.play(id);track.cue(id);};
 return {unlock:sound.unlock,dispose:sound.destroy,drawActor:(ctx,actor)=>actor.active==="ichigo-down-u"&&a.draw(ctx,actor),drawShadow:shadow.draw,
  step(animation,receipt,battle,previous){track.advance(animation);shadow.advance(animation,previous.p1);if(receipt.worldRan){
   if(battle.p1.downULaunch){track.mark({source:386,x:battle.p1.renderX??battle.p1.x,y:battle.p1.renderY??battle.p1.y,age:0,facing:battle.p1.facing,add:false});play(18);}
   if(battle.p1.downUCue===290)play(290);shadow.consume(battle.p1);
  }
   for(const c of receipt.contacts??[])if(c.attacker==="p1"&&c.id==="zh2"){
    if(c.kind==="hit"){if(!sound.isPlaying(1)&&random()<=.5)play(1);track.mark({source:507,...c.hitCenter,age:0,rotation:Math.trunc(random()*360),add:true});play(29);track.flash();track.startShake(6,400);}
    else{track.mark({source:663,...c.hitCenter,age:0,rotation:0,facing:c.effectFacing,add:true});play(26);track.flash(.1);track.startShake(6,400);
     if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,facing:battle.p2.facing,add:true});play(6);track.startShakeX(6,400);}}
   }
  },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftX:track.shiftX,shiftY:track.shiftY,witness:()=>({...track.witness(),shadow:shadow.witness()})};
}
