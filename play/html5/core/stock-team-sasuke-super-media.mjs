// Original #548 S+I media with the actual #472 or #696 victim, not the
// training lane's first-form Ichigo voice or picture. All cast effects use
// the shared signed super presentation and independent Type9/Type6 sources.
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {createSasukeSuperMedia} from "./stock-sasuke-super-media.mjs";
import {createSasukeShockMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {ownsStockLeeSuperHurt,ownsStockRenjiSuperHurt} from "./stock-sasuke-xz-j4-hurt.mjs";
export function createStockTeamSasukeSuperMedia(entry,victim,audio,{getSfxGain,record}={}){
 const lee=victim?.id==="lee"&&isOriginalLeeEncounter(victim.reactions),renji=victim?.id==="renji"&&isOriginalRenjiReactions(victim.reactions);
 if(!lee&&!renji||!entry?.superEntry)return null;
 const clip=victim.reactions.voice("hurtFly"),voices=createLocalRoundAudio({1:clip},[1],{getSfxGain});
 const voice=(rate)=>{if(voices.isPlaying(1)||Math.random()>rate)return false;
   voices.play(1);record("team-"+victim.id+"-super-voice",{samples:clip.length,rate});return true;};
 const heavy={playFlyVoice:()=>voice(1),playHurtVoice:()=>voice(.5)};
 const view=createSasukeSuperMedia(entry,heavy,getSfxGain),shock=createSasukeShockMedia(entry.shock,heavy,"cbs1",{getSfxGain});
 const type6=entry.j3Impact,track=type6&&createStockHitEffectTrack(e=>type6.readImpact(e.age));
 if(!view||!shock||!track){voices.destroy();view?.dispose();shock?.dispose();return null;}
 let shade=[],counter=0,last=null;
 return Object.freeze({
  unlock(){voices.unlock();view.unlock();shock.unlock();},
  hidden:view.hidden,drawBack:view.back,
  step(animation,next,previous){
   view.advance(animation);track.advance(animation);shock.step(animation,next.contacts,next);
   view.consume(next,{contacts:next.contacts,worldRan:next.tick!==previous.tick},animation);
   const a=next.p2,s=a.sasukeSuper,old=previous.p2;
   if(s&&s!==last&&(s.cues.length||s.casterOnly&&s.frame===654||s.frame===684||s.fire))
    record("team-sasuke-super-source",{frame:s.frame,cues:s.cues.map(b=>b.length),qi:a.qi,round:next.clock.snapshot().round,casterOnly:s.casterOnly,fire:s.fire?.frame??null});
   last=s??null;
   if(animation){
    if(old.sasukeSuper?.shadow&&counter++>1){counter=0;shade.push({...old,alpha:.8});}
    shade=shade.map(v=>({...v,alpha:v.alpha-.1})).filter(v=>v.alpha>0);
   }
   for(const h of next.contacts)if(h.id==="cbs3"&&h.attacker==="p2"){
    heavy.playHurtVoice();track.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(Math.random()*360),add:true});
    audio.play(type6.voice);track.flash();track.startShake(6,400);record("team-sasuke-super-type6",{samples:type6.voice.length,frame:h.sourceFrame});
   }
   if(next.tick!==previous.tick)for(const e of next.p1.zhao3Events??[])if(e.type==="heavy-floor")
    record("team-"+victim.id+"-super-floor",{source:e.symbol,samples:entry.superFloorAudio.length,frame:next.p1.frame});
  },
  drawVictim(g,a){
   const owns=lee?ownsStockLeeSuperHurt(a):ownsStockRenjiSuperHurt(a),fly=a.zhao3Victim?.[victim.id]===true&&a.zhao3Victim?.heavyY===20;
   if(!fly&&!owns)return false;
   const x=a.renderX??a.x,y=a.renderY??a.y,child=Math.max(0,(a.childFrame??1)-1),tint={tint:im=>shock.tintedImage(a,im)};
   g.save();try{if(view.black(a))g.filter="brightness(0)";if(owns&&a.active!=="hurt")return victim.movement.draw(g,a.frame,x,y,a.facing,child);
    return lee?victim.reactions.draw(g,a.frame,x,y,a.facing,child,tint):victim.reactions.draw(g,a.frame,x,y,a.facing,child,false,tint);
   }finally{g.restore();}
  },
  drawShadows(g){for(const a of [...shade].reverse()){g.save();try{g.globalAlpha*=a.alpha;entry.superSuccess.draw(g,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{shadow:true});}finally{g.restore();}}},
  draw(g){view.draw(g);track.draw(g);shock.draw(g);},shine(g){view.shine(g);track.shine(g,0);shock.shine(g);},
  shiftY:()=>view.shiftY()+track.shiftY()+shock.shiftY(),read:()=>({super:view.read(),shock:shock.witness(),type6:track.witness()}),
  dispose(){voices.destroy();view.dispose();shock.dispose();shade=[];}
 });
}
