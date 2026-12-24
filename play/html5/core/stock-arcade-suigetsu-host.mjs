// Authenticated fourth-stage reverse owner. The caller must use the
// source AI updateAssist roll already drawn, never an extra lottery.
import {isStockArcadeWinnerFourthStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeSuigetsu} from "./original-arcade-suigetsu-resources.mjs";
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {newSuigetsu,beginSuigetsuWall,stepSuigetsuVictim} from "./stock-suigetsu-clock.mjs";
import {readArcadeSaiDecision} from "./stock-arcade-sai-assist.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {readOriginalKonEffectFrame} from "./original-kon-effects.mjs";
import {getOriginalGarraAudioBuffers} from "./original-garra-audio.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {createFirstJFx} from "./first-j-fx-playback.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
const F=Object.freeze;
export {stepSuigetsuVictim};
export function createArcadeSuigetsuHost({resources,receipts,clock}={}){
 const m=resources?.mission,pack=resources?.enemySuigetsu,map=resources?.map;
 const live=()=>isStockArcadeWinnerFourthStage(m)&&m.index===3&&m.map==="pubu"&&m.p1.fighter==="ichigo"&&
   m.p2.assister==="suigetsu"&&isOriginalArcadeSecondFighter(resources?.p2?.stageTwo,m.p2.fighter)&&
   isOriginalArcadeSuigetsu(pack)&&isVerifiedOriginalMode40PubuPack(map)&&ownsStockBattleLoadingReceipts(resources,receipts);
 if(!live()||typeof clock?.setAnimateFps!=="function")return null;
 let state=newSuigetsu(),decision=null,opened=false,retired=false;
 const isP1=t=>t?.slot==="p1"&&t.id==="ichigo",isP2=a=>a?.slot==="p2"&&a.id===m.p2.fighter;
 function check(){if(retired||!live())throw Error("Retired fourth-stage Suigetsu owner");}
 return F({
  sample(target,roll){check();if(!isP1(target))throw TypeError("Expected P1 Ichigo");return decision=readArcadeSaiDecision(m.aiLevel,target.actionState,roll);},
  beginWall({paused=false,effectAnimation=false,controlsEnabled=false}={}){
   check();if(opened)throw Error("Previous Suigetsu wall incomplete");opened=true;
   const lane=beginSuigetsuWall(state,{input:{assist:controlsEnabled===true&&decision?.assist===true},
      paused,effectAnimation,media:pack.media,stage:map.stage,clock,seat:2});
   let ended=false;
   const valid=()=>{check();if(ended)throw Error("Closed Suigetsu wall");};
   const owner=a=>{valid();if(!isP2(a)||paused||lane.pauseWorld)throw TypeError("Expected running P2");};
   return F({pauseWorld:lane.pauseWorld,speedPlus:lane.speedPlus,cameraTween:lane.cameraTween,
    beforeOwner(a){owner(a);return lane.beforeActor(a);},
    afterOwner(a,animation){owner(a);return lane.afterActor(a,animation);},
    beforeContacts(p,context){owner(p.p2);if(!isP1(p.p1))throw TypeError("Wrong target");return lane.beforeContacts(p,context);},
    afterContacts(p,context){valid();if(!isP1(p.p1)||!isP2(p.p2)||paused)throw TypeError("Wrong seats");return lane.afterContacts(p,{...context,mode:20});},
    finish(){valid();ended=true;opened=false;const r=lane.finish();state=r.state;return r.evidence;},
   });
  },
  read:()=>F({state,decision}),
  dispose(){if(state.slow>0)clock.setAnimateFps(30);retired=true;opened=false;state=newSuigetsu();decision=null;},
 });
}
export function createArcadeSuigetsuPresentation(pack,{getSfxGain,isPlayerVoiceBusy=()=>false,rng=Math.random}={}){
 if(!isOriginalArcadeSuigetsu(pack))return null;
 const {media,common,light,voice}=pack,src=getOriginalGarraAudioBuffers(common.audio);
 const bus=createLocalRoundAudio({8:src[8],10:src[10],15:media.sound(44),29:media.heavy.voice,
  hit:light.audio.hit,...voice.audio},[8,10,15,29,"hit",2,3],{getSfxGain});
 const heavy=createStockHitEffectTrack(m=>media.heavy.readImpact(m.age)),first=createFirstJFx({frames:light.frames,atlas:light.atlas,play:k=>bus.play(k),random:rng});
 let voiceDecision=null;
 return F({
  unlock:e=>{if(e?.isTrusted)bus.unlock();},
  consume(report,{animation=false,worldRan=true}={}){
   heavy.advance(animation);first.advance({animation,contact:report.contacts.find(h=>h.hitType===1)});
   for(const e of report.events)if(["portal","bisha","sound"].includes(e.type))bus.play(e.sound);
   if(!worldRan)return;
   for(const h of report.contacts)if(h.hitType===6){
    // FighterVoiceCtrler checks busy BEFORE the probability draw, then
    // KyoRandom picks [snd_hurt2,snd_hurt1] by a second original draw.
    if(isPlayerVoiceBusy()||voice.order.some(id=>bus.isPlaying(id)))voiceDecision=F({busy:true});
    else{
     const gate=rng();let choice=null,id=null;
     if(gate<=.5){choice=rng();id=voice.order[Math.floor(choice*2)];bus.play(id);}
     voiceDecision=F({gate,choice,id});
    }
    heavy.mark({source:507,...h.hitCenter,age:0,rotation:Math.trunc(rng()*360),add:true});
    bus.play(29);heavy.cue(29);heavy.flash();heavy.startShake(6,400);
   }
  },
  draw(ctx,{actor,effects}){
   if(actor)media.draw(ctx,actor.frame,actor.x,actor.y,actor.direct);
   for(const e of effects){
    const f=e.type==="portal"?readOriginalGarraEffectFrame(common.effects,"naruto-portal",e.age):readOriginalKonEffectFrame(common.common,"flash",e.age);
    const c=f?.cell;if(!c)continue;
    ctx.save();try{ctx.translate(e.x,e.y);ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation=f.blendMode==="add"?"lighter":"source-over";
     ctx.drawImage(f.image,c.sx,c.sy,c.sw,c.sh,c.x,c.y,c.sw,c.sh);}finally{ctx.restore();}
   }first.draw(ctx);heavy.draw(ctx);
  },
  shiftY:heavy.shiftY,drawShines:ctx=>heavy.shine(ctx,0),witness:()=>F({light:first.witness(),heavy:heavy.witness(),voiceDecision}),
  dispose:()=>bus.destroy(),
 });
}
