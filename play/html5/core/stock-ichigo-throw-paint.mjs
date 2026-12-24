import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createIchigoThrowMedia(pack,{getSfxGain,random=Math.random}={}){
  const audio=createLocalRoundAudio(pack.audio,[25,84,319,9,1],{getSfxGain}),track=createStockHitEffectTrack(e=>pack.impact(e.source,e.age),{spliceOnExpiry:true});
  function play(id){track.cue(id);audio.play(id);}
  return {unlock:audio.unlock,dispose:audio.destroy,
    drawActor(ctx,a){
      if(a.active!=="ichigo-throw")return false;
      const c=pack.find(a.frame);if(!c)throw Error("Missing source Ichigo throw frame "+a.frame);
      ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);
        ctx.drawImage(pack.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
      return true;
    },step(animation,battle,prior){
      track.advance(animation);if(battle.tick===prior.tick)return;
      if(battle.p1.throwCue===true){play(84);play(319);}
      for(const c of battle.contacts)if(c.type==="stock-ichigo-throw-hit"){
        const heavy=c.hitType===3;
        if(heavy&&!audio.isPlaying(1)&&random()<=.5)play(1);
        track.mark({source:c.effect.symbolId,...c.hitCenter,age:0,rotation:heavy?Math.trunc(random()*360):0,add:heavy});
        play(c.effect.soundId);
        if(heavy){track.flash();track.startShake(6,400);}
      }
    },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness};
}
