import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createIchigoThrowMedia(pack,{getSfxGain,random=Math.random,throw2=null,narutoThrow1=null}={}){
  const audio=createLocalRoundAudio({...pack.audio,...throw2?.audio},throw2?[25,84,319,9,1,146,29,101]:[25,84,319,9,1],{getSfxGain}),
    track=createStockHitEffectTrack(e=>e.source===507?throw2?.readImpact(e.age):pack.impact(e.source,e.age),{spliceOnExpiry:true});
  const voice=narutoThrow1?.hurtVoice,narutoAudio=narutoThrow1?createLocalRoundAudio({84:narutoThrow1.sounds(525)[0],115:narutoThrow1.sounds(525)[1],...voice.audio},[84,115,...voice.order],{getSfxGain}):null;
  function play(id){track.cue(id);audio.play(id);}
  return {unlock(){audio.unlock();narutoAudio?.unlock();},dispose(){audio.destroy();narutoAudio?.destroy();},
    drawActor(ctx,a){
      if(a.active==="naruto-throw1"&&narutoThrow1){
        if(!narutoThrow1.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing))throw Error("Missing source Naruto throw frame "+a.frame);
        return true;
      }
      if(a.active!=="ichigo-throw")return false;
      const src=a.actionLabel==="摔2"?throw2:pack,c=src?.find(a.frame);if(!c)throw Error("Missing source Ichigo throw frame "+a.frame);
      ctx.save();try{ctx.translate(a.renderX??a.x,a.renderY??a.y);ctx.scale(a.facing,1);
        ctx.drawImage(src.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
      return true;
    },step(animation,battle,prior){
      track.advance(animation);if(battle.tick===prior.tick)return;
      if([84,146].includes(battle.p1.throwCue)){play(battle.p1.throwCue);play(319);}
      if(narutoAudio&&battle.p2.active==="naruto-throw1"&&battle.p2.narutoThrow1?.cueFrames.includes(525)){
        for(const id of [84,115]){track.cue(id);narutoAudio.play(id);}
      }
      for(const c of battle.contacts)if(c.type==="stock-ichigo-throw-hit"||c.type==="stock-naruto-throw1-hit"){
        const heavy=c.hitType===3||c.hitType===6;
        if(c.hitType===6&&!audio.isPlaying(101)&&!audio.isPlaying(1))play(101);
        if(c.hitType===3){
          if(c.type==="stock-naruto-throw1-hit"){
            if(narutoAudio&&!voice.order.some(id=>narutoAudio.isPlaying(id))&&random()<=.5)narutoAudio.play(voice.order[Math.floor(random()*voice.order.length)]);
          }else if(!audio.isPlaying(1)&&!audio.isPlaying(101)&&random()<=.5)play(1);
        }
        track.mark({source:c.effect.symbolId,...c.hitCenter,age:0,rotation:heavy?Math.trunc(random()*360):0,add:heavy});
        play(c.effect.soundId);
        if(heavy){track.flash();track.startShake(6,400);}
      }
    },draw:track.draw,shine:ctx=>track.shine(ctx,0),shiftY:track.shiftY,witness:track.witness};
}
