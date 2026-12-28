import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {isOriginalRenjiDownU,isOriginalRenjiGroundU} from "./original-stock-renji.mjs";
import {isOriginalTentenType6} from "./original-tenten-type6.mjs";
export function createStockTeamRenjiDownUMedia(renji,sasuke,audio,record){
 const source=renji?.renjiDownU,impact=renji?.renjiUImpact;
 if(!isOriginalRenjiDownU(source)||!isOriginalRenjiGroundU(renji.renjiU)||!isOriginalTentenType6(impact)||!sasuke?.actor)return null;
 const track=createStockHitEffectTrack(e=>impact.readImpact(e.age));
 let voiceUntil=0,shotFrame=null;
 return Object.freeze({step(animation,next,previous){
   track.advance(animation);
   const s=next.p1.renjiDownU;
   if(next.tick!==previous.tick&&next.animation&&s?.soundFrame!=null&&next.p1.frame!==previous.p1.frame){
    const clip=source.sound(s.soundFrame);audio.play(clip);record("team-renji-down-u-source",{frame:s.soundFrame,samples:clip.length,round:next.clock.snapshot().round});
   }
   const u=next.p1.renjiGroundU;
   if(next.tick!==previous.tick&&next.animation&&u?.soundFrame!=null&&next.p1.frame!==previous.p1.frame){
    const clip=renji.renjiU.sound(u.soundFrame);audio.play(clip);record("team-renji-ground-u-source",{frame:u.soundFrame,samples:clip.length,round:next.clock.snapshot().round});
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
  draw(ctx,b){for(const s of b.p1.renjiDownUShots??[])source.drawDetached(ctx,s.frame,s.x,s.y,s.facing);track.draw(ctx);},shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,read:track.witness,dispose:track.reset});
}
