import {isTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createTrainingKimimaroAssistMedia({kimimaro},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingKimimaroAssistResources(kimimaro))return null;
 const g=kimimaro,sound=createLocalRoundAudio(g.sounds,[8,10,18,27,14,6],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  if(m.source===679)return g.breakFx.read(m.age);
  const s=m.source===519?g.impact.frames:g.guard.layout.contact,c=s[Math.max(0,m.age-1)];
  return c?{image:m.source===519?g.impact.atlas:g.guard.images.contact,cell:c}:null;
 },{spliceOnExpiry:true});
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);
   for(const e of r?.events??[])if(e.sound)sound.play(e.sound);
   if(!worldRan)return;
   for(const c of r?.contacts??[]){
    if(c.kind==="hit"){track.mark({source:519,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(27);}
    else{
     // Original Naruto's defenseType=1 maps Type1 katana to #571 fist guard.
     track.mark({source:571,...c.hitCenter,age:0,rotation:0,add:true,facing:c.facing});cue(14);
     if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,add:true,facing:-c.facing});cue(6);track.startShakeX(6,400);}
    }
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=g.frame(e.type==="portal"?"naruto-portal":e.type==="dash"?"dash":"flash",e.age),c=f?.cell;if(!c)continue;
    const w=c.sw??c.width,h=c.sh??c.height;
    ctx.save();try{ctx.translate(e.x,e.y);if(e.type==="dash")ctx.scale(e.direct,1);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,w,h,c.x,c.y,w,h);}finally{ctx.restore();}
   }track.draw(ctx);
  },
  shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose(){sound.destroy();},
 };
}
