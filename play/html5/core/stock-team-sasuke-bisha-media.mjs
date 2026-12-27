// Source #548 cut-ins, original Type9 contact/shock and original #472 voice,
// floor and actor frame. Media owns no fight/score state.
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {createSasukeBishaPresentation} from "./stock-sasuke-bisha-presentation.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
export function createStockTeamSasukeBishaMedia(entry,victim,audio,{getSfxGain,record}){
 const lee=victim?.id==="lee"&&isOriginalLeeEncounter(victim.reactions),renji=victim?.id==="renji"&&isOriginalRenjiReactions(victim.reactions);
 if(!lee&&!renji||!entry?.bisha)return null;
 const bisha=createSasukeBishaPresentation(entry.bisha,entry.bishaCutIn,{audio:entry.bishaAudio,effects:entry.bishaEffects,
   upper:entry.upBisha,upperFace:entry.bishaFace1},audio.play);
 const voice=()=>{const clip=victim.reactions.voice("hurtFly");audio.play(clip);record("team-"+victim.id+"-bisha-voice",{samples:clip.length});return true;};
 const shock=createSasukeShockMedia(entry.shock,{playFlyVoice:voice,playHurtVoice:voice},["bs","sbs","sbs2"],{getSfxGain,fly:true});
 const floor=entry.j3Impact?.floor,track=floor&&createStockHitEffectTrack(e=>floor.readFloor(e.source===543?"normal-floor":"low-floor",e.age));
 if(!bisha||!shock||!track)return null;
 let shade=[],oldShadow=false,counter=0;
 return Object.freeze({unlock:shock.unlock,hidden:bisha.hidden,drawBack:bisha.drawBack,
  step(animation,next,previous){
   bisha.advance(animation);track.advance(animation);shock.step(animation,next.contacts,next);
   const a=next.p2,s=a.sasukeBisha,old=previous.p2;
   if(s&&bisha.consume(s,next.p1.x,next.camera.zoom)){
    if(s.cues.length)record("team-sasuke-bisha-source",{frame:s.frame,cues:[...s.cues],qi:a.qi,round:next.clock.snapshot().round,clock:next.clock.snapshot().displayTime,casterOnly:s.casterOnly});
   }
   if(animation){
    if(oldShadow&&counter++>1){counter=0;shade.push({...old,alpha:.8});}
    shade=shade.map(v=>({...v,alpha:v.alpha-.1})).filter(v=>v.alpha>0);
   }
   oldShadow=s?.shadow===true;
   if(next.tick!==previous.tick)for(const e of next.p1.zhao3Events??[]){
    if(e.type!=="normal-floor"&&e.type!=="low-floor")continue;
    track.mark({source:e.symbol,x:e.x,y:e.y,age:0});track.startShake(e.shakeY,500);audio.play(floor.audio[e.soundId]);
    record("team-"+victim.id+"-bisha-floor",{frame:next.p1.frame,source:e.symbol,samples:floor.audio[e.soundId].length});
   }
  },
  drawVictim(g,a){
   if(a.active!=="zhao3-fly"||a.zhao3Victim?.[victim.id]!==true)return false;
   const args=[g,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,Math.max(0,(a.childFrame??1)-1)],tint={tint:im=>shock.tintedImage(a,im)};
   return lee?victim.reactions.draw(...args,tint):victim.reactions.draw(...args,false,tint);
  },
  drawShadows(g){for(const a of [...shade].reverse()){g.save();try{g.globalAlpha*=a.alpha;entry.bisha.draw(g,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{shadow:true});}finally{g.restore();}}},
  draw(g){bisha.drawFlash(g);track.draw(g);shock.draw(g);},shine(g){bisha.drawShine(g);shock.shine(g);},
  shiftY:()=>track.shiftY()+shock.shiftY(),read:()=>({bisha:bisha.read(),shock:shock.witness(),floor:track.witness()}),dispose:shock.dispose});
}
