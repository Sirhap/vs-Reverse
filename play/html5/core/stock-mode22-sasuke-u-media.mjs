import {isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockNarutoGroundUFlyState} from "./stock-naruto-ground-u-fly.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
export function createMode22SasukeUMedia(entry,{getSfxGain}={}){
 if(!isOriginalMode22SasukePlayerEntry(entry))return null;
 const floor=entry.mode22UFloor,heavy=entry.mode22UImpact;
 const audio=createLocalRoundAudio({...floor.audio,...heavy.audio,...Object.fromEntries([155,53,50].map(id=>[id,entry.mode22U.sound(id)]))},[1,9,16,22,155,53,50],{getSfxGain});
 const track=createStockHitEffectTrack(m=>m.source===651?heavy.frames[Math.max(0,m.age-1)]&&{image:heavy.image,cell:heavy.frames[Math.max(0,m.age-1)],blendMode:"add"}:floor.readFloor(m.source===543?"normal-floor":"low-floor",m.age));
 const play=id=>{audio.play(id);track.cue(id);};
 return Object.freeze({unlock:()=>audio.unlock(),advance(animation,battle,previous){
  track.advance(animation);if(battle.tick===previous.tick)return;
  const u=battle.p1.mode22GroundU;if(u?.soundId)play(u.soundId);
  for(const h of battle.contacts)if(h.sourceAction==="ground-u"&&h.id==="zh12"){
   if(!audio.isPlaying(1))play(1);play(9);track.mark({source:651,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});track.flash();track.startShake(6,400);
  }
  const a=battle.p2;
  if(a.groundUFly!==previous.p2.groundUFly&&isStockNarutoGroundUFlyState(a.groundUFly))for(const e of a.groundUFlyEvents??[])if(e.type==="normal-floor"||e.type==="low-floor"){
   const cue=e.effects[0];track.mark({source:cue.symbol,x:e.x,y:e.y,age:0,rotation:0,add:false});play(cue.soundId);
  }
 },drawReaction(ctx,a){
  if(a.timeline!=="ground-u-fly"||!isStockNarutoGroundUFlyState(a.groundUFly)||a.frame===1)return false;
  const m=[1046,1061].includes(a.frame)?entry.mode22UExtra:entry.mode22UHurt,c=m.find(a.frame,a.childFrame??0);
  if(!c)throw Error("Missing original Naruto U reaction "+a.frame);
  ctx.save();try{ctx.translate(a.x,a.y);ctx.scale(a.facing,1);ctx.drawImage(m.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.width,c.height);}finally{ctx.restore();}
  return true;
 },draw:track.draw,shiftY:track.shiftY,shine:ctx=>track.shine(ctx,0),witness:track.witness,dispose:()=>audio.destroy()});
}
