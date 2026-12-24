import {isOriginalArcadeTsunate} from "./original-arcade-tsunate-resources.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {paintNarutoZhao3} from "./local-naruto-zhao3.mjs";
export function createArcadeTsunatePresentation(pack,{groundU,getSfxGain}={}){
 if(!isOriginalArcadeTsunate(pack)||!isOriginalArcadeGroundU(groundU))return null;
 const common=getOriginalGarraAudioBuffers(pack.common.audio),src=[6,35,42,44],actorAudio=Object.fromEntries(src.map(f=>["actor"+f,pack.actor.sound(f)]));
 const audio=createLocalRoundAudio({10:common[10],2:pack.fly.audio[2],6:groundU.audio[6],16:groundU.audio[16],22:groundU.audio[22],485:pack.fly.audio[485],495:pack.fly.audio[495],...actorAudio},
  [10,2,6,16,22,485,495,...Object.keys(actorAudio)],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===679?groundU.readImpact(m.age):groundU.readFloor(m.source,m.age),{spliceOnExpiry:true});
 return Object.freeze({
  unlock:e=>{if(e?.isTrusted)audio.unlock();},
  consume(r){
   for(const e of r.events)if(e.type==="portal")audio.play(e.sound);else if(e.type==="sound")audio.play("actor"+e.frame);
   for(const h of r.contacts)if(h.hitType===5){
    if(!audio.isPlaying(2))audio.play(2);
    track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});audio.play(6);track.flash();track.startShake(6,400);
   }
  },
  advanceVictim(v,{animation,worldRan=true}={}){
   track.advance(animation);if(!worldRan||v?.active!=="zhao3-fly"||v.tsunateAssistHurtId!=="atm1")return;
   for(const e of v.zhao3Events??[]){
    if(e.type==="breakfall-sound")audio.play(e.soundId);
    if(e.type==="normal-floor"||e.type==="low-floor"){audio.play(e.soundId);track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY??0,400);}
   }
  },
  drawVictim:(ctx,v)=>paintNarutoZhao3(ctx,v,null,pack.fly),
  draw(ctx,{actor,effects}){
   if(actor)pack.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=readOriginalGarraEffectFrame(pack.common.effects,"naruto-portal",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,dispose:()=>audio.destroy(),
 });
}
