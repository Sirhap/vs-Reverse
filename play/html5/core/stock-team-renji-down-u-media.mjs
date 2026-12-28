import {loadStockQuality,stockQualityProfile,stockShineLoss} from "./stock-effect-quality.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isOriginalRenjiDownU,isOriginalRenjiGroundU,isOriginalRenjiDirectionJ} from "./original-stock-renji.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
export function createStockTeamRenjiDownUMedia(renji,sasuke,audio,record){
 const source=renji?.renjiDownU,impact=renji?.renjiUImpact;
 if(!isOriginalRenjiDownU(source)||!isOriginalRenjiGroundU(renji.renjiU)||!isOriginalRenjiDirectionJ(renji.renjiDirection)||!isOriginalTentenType6(impact)||!sasuke?.actor)return null;
 const {impact:heavy,floor}=renji.renjiMedia;
 const track=createStockHitEffectTrack(e=>e.source===679?heavy.read(e.age):e.source===507?impact.readImpact(e.age):floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 let voiceUntil=0,shotFrame=null,flashes=[];const quality=stockQualityProfile(loadStockQuality());
 return Object.freeze({step(animation,next,previous){
   track.advance(animation);
   const loss=stockShineLoss(quality,animation);
   if(loss)flashes=flashes.map(f=>({...f,alpha:f.alpha-loss})).filter(f=>f.alpha>5);
   const j=next.p1.renjiDirectionJ;
   if(next.tick!==previous.tick&&next.animation&&next.p1.frame!==previous.p1.frame&&j){
    if(j.soundFrame!=null){const clip=renji.renjiDirection.sound(j.soundFrame);audio.play(clip);record("team-renji-up-j-source",{frame:j.soundFrame,samples:clip.length});}
    for(const color of j.shines??[]){flashes.push({color,alpha:color===16777215?30:20});record("team-renji-up-j-shine",{frame:next.p1.frame,color});}
    if(j.shake)track.startShake(2*Math.max(j.shake.x,j.shake.y),0);
   }
   const s=next.p1.renjiDownU;
   if(next.tick!==previous.tick&&next.animation&&s?.soundFrame!=null&&next.p1.frame!==previous.p1.frame){
    const clip=source.sound(s.soundFrame);audio.play(clip);record("team-renji-down-u-source",{frame:s.soundFrame,samples:clip.length,round:next.clock.snapshot().round});
   }
   const u=next.p1.renjiGroundU;
   if(next.tick!==previous.tick&&next.animation&&u?.soundFrame!=null&&next.p1.frame!==previous.p1.frame){
    const clip=renji.renjiU.sound(u.soundFrame);audio.play(clip);record("team-renji-ground-u-source",{frame:u.soundFrame,samples:clip.length,round:next.clock.snapshot().round});
   }
   if(next.tick!==previous.tick)for(const e of next.p2.renjiDownJFloor??[]){
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);audio.play(floor.audio[e.soundId]);record("team-renji-down-j-floor",{source:e.symbol,samples:floor.audio[e.soundId].length});
   }
   for(const h of next.contacts)if(h.attacker==="p1"&&h.id==="kj1"&&h.hitType===5&&h.kind==="hit"){
    track.mark({source:679,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();track.startShake(6,400);audio.play(heavy.audio);
    const voice=sasuke.actor.voice("hurtFly");audio.play(voice);record("team-renji-down-j-impact",{source:679,samples:heavy.audio.length,voice:voice.length});
   }
   for(const h of next.contacts)if(h.attacker==="p1"&&(h.detachedSymbol===283||h.id==="zh1")&&h.hitType===6&&h.kind==="hit"){
    track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();track.startShake(6,400);
    audio.play(impact.voice);
    if(h.detachedSymbol===283&&performance.now()>=voiceUntil&&Math.random()<=.5){const clip=sasuke.actor.voice("hurt");audio.play(clip);voiceUntil=performance.now()+1000*clip.duration;}
    record("team-renji-down-u-impact",{source:507,samples:impact.voice.length,round:next.clock.snapshot().round,frame:h.sourceFrame});
   }
   const live=next.p1.renjiDownUShots?.[0];
   if(live&&shotFrame==null)record("team-renji-down-u-spawn",{symbol:283,frame:live.frame,x:live.x,y:live.y,round:next.clock.snapshot().round});
   if(!live&&shotFrame!=null)record("team-renji-down-u-remove",{symbol:283,lastFrame:shotFrame,round:next.clock.snapshot().round});
   shotFrame=live?.frame??null;
  },
  draw(ctx,b){for(const s of b.p1.renjiDownUShots??[])source.drawDetached(ctx,s.frame,s.x,s.y,s.facing);track.draw(ctx);},shine(ctx){track.shine(ctx,0);ctx.save();try{ctx.globalCompositeOperation="lighter";for(const f of flashes){ctx.globalAlpha=f.alpha/100;ctx.fillStyle="#"+f.color.toString(16).padStart(6,"0");ctx.fillRect(0,0,800,600);}}finally{ctx.restore();}},shiftY:track.shiftY,read:()=>({...track.witness(),flashes:flashes.map(f=>({...f}))}),dispose(){flashes=[];track.reset();}});
}
