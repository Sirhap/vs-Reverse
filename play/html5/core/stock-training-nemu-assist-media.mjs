import {isTrainingNemuAssistResources} from "./original-training-nemu-assist-resources.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
export function createTrainingNemuAssistMedia({nemu},{getSfxGain,rng=Math.random}={}){
 if(!isTrainingNemuAssistResources(nemu))return null;
 const g=nemu,sound=createLocalRoundAudio({...g.sounds,a14:g.actor.sounds(33)[0].buffer,a17:g.actor.sounds(51)[0].buffer,a36:g.actor.sounds(84)[0].buffer,a37:g.actor.sounds(84)[1].buffer},[8,20,3,6,9,14,26,1,"a14","a17","a36","a37"],{getSfxGain});
 const track=createStockHitEffectTrack(m=>{
  if(m.source===679)return g.breakFx.read(m.age);
  if(m.source===554)return g.guard3.sample(m.age);
  if(m.source===571){const c=g.guard.layout.contact[Math.max(0,m.age-1)];return c?{image:g.guard.images.contact,cell:c}:null;}
  if(m.source===651){const c=g.heavy.frames[Math.max(0,m.age-1)];return c?{image:g.heavy.image,cell:c}:null;}
  const c=g.light.frames[Math.max(0,m.age-1)];return c?{image:g.light.atlas,cell:c}:null;
 },{spliceOnExpiry:true});
 const profile=stockQualityProfile(loadStockQuality());let shine=[];
 const flash=(color,alpha)=>{if(shine.length>3)shine.shift();shine.push({color,alpha:Math.round(alpha*100)});};
 const cue=id=>{sound.play(id);track.cue(id);};
 return{
  unlock(e){if(e?.isTrusted)sound.unlock();},
  consume(r,{animation=false,worldRan=false}={}){
   track.advance(animation);const loss=stockShineLoss(profile,animation);if(loss)for(let i=0;i<shine.length;i++){shine[i].alpha-=loss;if(shine[i].alpha<=5)shine.splice(i--,1);}
   for(const e of r?.events??[]){if(e.type==="sound")sound.play("a"+e.sound);else if(e.sound)sound.play(e.sound);else if(e.type==="shine")flash(e.color,e.alpha);}
   if(!worldRan)return;
   for(const c of r?.contacts??[]){
    const heavy=c.hitType===3;
    if(c.kind==="hit"){track.mark({source:heavy?651:662,...c.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});cue(heavy?9:3);if(heavy){flash(16777215,.2);track.startShake(6,400);}}
    else{track.mark({source:heavy?554:571,...c.hitCenter,age:0,rotation:0,add:true,facing:c.facing});cue(heavy?26:14);if(heavy){flash(16777215,.1);track.startShake(6,400);}if(c.kind==="break"){track.mark({source:679,...c.hitCenter,age:0,rotation:0,add:true,facing:-c.facing});cue(6);track.startShakeX(6,400);}}
   }
  },
  draw(ctx,{actor,effects,stamps}){
   for(const s of stamps){ctx.save();try{ctx.globalAlpha=s.alpha;g.actor.drawActor(ctx,s.frame,s.x,s.y,s.direct,true);}finally{ctx.restore();}}
   if(actor)g.actor.drawActor(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){const f=g.portal.frame(e.type==="portal"?"portal":"flash",e.age),c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}}
   track.draw(ctx);
  },
  shine(ctx){ctx.save();try{ctx.globalCompositeOperation="lighter";for(const e of shine){ctx.globalAlpha=e.alpha/100;ctx.fillStyle="#"+e.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},
  shiftY:track.shiftY,shiftX:track.shiftX,witness:track.witness,dispose(){sound.destroy();},
 };
}
