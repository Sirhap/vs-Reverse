import {ownsArcadeSasukeBishaFatal,advanceArcadeSasukeBishaFatal} from "./stock-arcade-sasuke-bisha-host.mjs";
import {isOriginalStockShockImpact} from "./original-stock-shock-impact.mjs";
import {createStockShockAttachment} from "./stock-sasuke-xz-air-j-media.mjs";
import {isOriginalEnhancedKoBackground,readOriginalEnhancedKoBackgroundFrame} from "./original-stock-enhanced-ko-background.mjs";
import {stockQualityProfile,loadStockQuality,stockShineLoss} from "./stock-effect-quality.mjs";
import {ownsArcadeSakuraBishaFatal,advanceArcadeSakuraBishaFatal,claimArcadeSakuraBishaLocked} from "./stock-arcade-sakura-bisha-host.mjs";
import {ownsArcadeNarutoBishaEarlyFatal,advanceArcadeNarutoBishaEarlyFatal,claimArcadeNarutoBishaLocked} from "./stock-arcade-naruto-bisha-early-death.mjs";
import {ownsArcadeNarutoThrow2Fatal,advanceArcadeNarutoThrow2Fatal,claimArcadeNarutoThrow2Locked} from "./stock-arcade-naruto-throw2-death.mjs";
import {ownsNarutoUpperBishaFatal,advanceNarutoUpperBishaFatal,claimNarutoUpperBishaLocked} from "./stock-arcade-naruto-upper-bisha-death.mjs";
import {ownsNarutoDownBishaFatal,advanceNarutoDownBishaFatal,claimNarutoDownBishaLocked} from "./stock-arcade-naruto-down-bisha-death.mjs";
import {ownsArcadeNarutoThrow1Fatal,advanceArcadeNarutoThrow1Fatal,ownsArcadeNarutoAirJFatal,advanceArcadeNarutoAirJFatal} from "./stock-arcade-naruto-air-j-death.mjs";
import {ownsArcadeNarutoAirUFatal,advanceArcadeNarutoAirUFatal} from "./stock-arcade-naruto-air-u-death.mjs";
import {isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {readOriginalRukiaAirUFloorEffectFrame} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {ownsArcadeNarutoZhao3Fatal,advanceArcadeNarutoZhao3Fatal,claimArcadeNarutoZhao3Locked} from "./stock-arcade-naruto-zhao3-death.mjs";
import {ownsArcadeNarutoUpJFatal,advanceArcadeNarutoUpJFatal} from "./stock-arcade-naruto-up-j-death.mjs";
import {isOriginalNarutoDownJCombat} from "./original-naruto-down-j.mjs";
import {ownsArcadeNarutoType5Fatal,advanceArcadeNarutoType5Fatal} from "./stock-arcade-naruto-down-j-death.mjs";
import {ownsArcadeNarutoJ4Fatal,advanceArcadeNarutoJ4Fatal} from "./stock-arcade-naruto-j4-death.mjs";
import {isOriginalNarutoJ4Floor} from "./original-naruto-j-chain.mjs";
import {ownsArcadeGroundUFatal,advanceArcadeGroundUFatal} from "./stock-arcade-ground-u-death.mjs";
import {isRoundCandidate,isForestRoundCandidate} from "./stock-arcade-round-candidate.mjs";
import {createZhao3KoFx} from "./stock-zhao3-ko-fx.mjs";
import {ownsNarutoZhao3Death,ownsNarutoZhao3Fatal,advanceNarutoZhao3Death} from "./stock-naruto-zhao3-death.mjs";
import {beginStockNormalKoShow, releaseStockNormalKoDelay, advanceStockNormalKoUi} from "./stock-normal-ko-show.mjs";
import {advanceStockGroundJDeath,stepStockSakuraSkill2KoHurtWorld,refreshStockGroundJLockedNarutoHurt,ownsStockMode22SasukeGroundKo,ownsStockNormalJKo} from "./stock-normal-j-ko.mjs";
import {advanceStockGetsugaChipKo,ownsStockGetsugaChipKo} from "./stock-getsuga-chip-ko.mjs";
import {advanceStockGetsugaChipKoWorld} from "./stock-getsuga-chip-ko-post-world.mjs";
import {isIchigoGroundUFatalChip} from "./stock-ichigo-ground-u-guard.mjs";
import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {resolveXianshiStage,DEFAULT_STAGE_SPEED_PLUS} from "./xianshi-stage.mjs";
import {makeLocalStockStep} from "./local-duel-actors.mjs";

// A base reciprocal J1 winner is still alive and finishes its original hurt
// callbacks after KO thaw, with no action input or granted new attack.
const stepReciprocalHurt=makeLocalStockStep({capabilities:{p1:[],p2:[]}});

/** Narrow presentation owner. Reads only admitted lethal contact and original
 * actor/cue output; normal local play never touches this controller. */
const renderedVictims=new WeakMap();
export const ownsRenderedGroundKoVictim=(actor,death)=>renderedVictims.get(actor)===death;
export function createLocalKoRuntime({fx,cardArt,audio,mode22Resources=null,playMode22SasukeBuffer=null,advanceMode22Winner=null,candidateEntry=null,enhancedBackground=null,playCandidateBuffer=null,isCandidateVoiceBusy=()=>false,advanceCandidateWinner=null,afterCandidateGroundKoRender=null,afterSakuraSkill2KoWorld=null,afterSakuraBishaKoRender=null,afterArcadeNarutoZhao3KoRender=null,afterArcadeNarutoThrow2KoRender=null,afterNarutoUpperKoRender=null,afterNarutoDownKoRender=null,narutoJ4Floor=null,narutoDownJ=null,narutoAirUFloor=null,getsuga=null,arcadeGetsuga=null,schedule=(callback,ms)=>setTimeout(callback,ms),now=()=>performance.now(),random=Math.random}) {
  let postFreeze=0;
  const shockSource=candidateEntry?.arcadeSasukeUpJShock,shockAttachment=createStockShockAttachment(shockSource,"p1");
  const shockQuality=stockQualityProfile(loadStockQuality());
  let sasukeFatal=false,sakuraEarly=false,shockShine=0,backgroundAge=null,announcerUnavailable=false;
  const enhancedKo=()=>sasukeFatal||sakuraEarly;
  const combinedFatalTrack=()=>type5||sasukeFatal;
  const enhancedBackgroundReady=isOriginalEnhancedKoBackground(enhancedBackground)&&
    enhancedBackground===(candidateEntry?.id==="sakura"?candidateEntry.arcadeSakuraBishaBackground:candidateEntry?.arcadeSasukeBishaBackground);
  let ui=null, death=null, impactTick=null, resumed=0, shine=0, effects=[], frames=null;
  let cue=null, floorShake=0, shiftY=0, generation=0;
  let zhao=false,zhaoFx=null,stepWinner=null;
  let j4DeathVoiceCues=0,j4Fatal=false,downJFatal=false,upJFatal=false,zhao3Fatal=false,airUFatal=false,airJFatal=false,throw1Fatal=false,throw2Fatal=false,bishaEarly=false,superFatal=false,upperFatal=false,arcadeFly=false,sakuraFatal=false,type5=false,fxDivider=0,fallDivider=0,slowMotion=false,flyStarted=null;
  const flyMedia=getsuga??arcadeGetsuga;
  const type5Gate=typeof flyMedia?.contactMedia?.readImpact==="function"&&
    typeof flyMedia?.contactMedia?.readFloor==="function"&&typeof flyMedia?.audio?.play==="function";
  const fatalTrack=type5Gate?createStockHitEffectTrack(marker=>{
    const {source,age}=marker;
    if(source===679)return flyMedia.contactMedia.readImpact(age);
    if(source===701)return shockSource.read(701,Math.max(0,age-1));
    if(source===217){
      const key="ko-impact",layout=fx.layouts[key];
      const cell=layout.cells[layout.frameCells[Math.max(1,age)-1]];
      return cell?{cell,image:fx.images[key]}:null;
    }
    return flyMedia.contactMedia.readFloor(source===543?"normal-floor":"low-floor",age);
  },{spliceOnExpiry:true,stackShine:true}):null;
  const j4FloorFx=isOriginalNarutoJ4Floor(narutoJ4Floor)?createStockHitEffectTrack(e=>e.source===679?narutoDownJ?.impact.read(e.age):narutoJ4Floor.readFloor(e.source,e.age),{spliceOnExpiry:true}):null;
  const airUFloorFx=isOriginalNarutoAirUFloor(narutoAirUFloor)?createStockHitEffectTrack(e=>readOriginalRukiaAirUFloorEffectFrame(narutoAirUFloor.floor,e.source===280?"heavy-floor":"floor-smoke",e.age),{spliceOnExpiry:true}):null;
  const narutoFly=()=>j4Fatal||downJFatal||upJFatal||zhao3Fatal||airUFatal||airJFatal||throw1Fatal||throw2Fatal||bishaEarly||upperFatal||superFatal;
  function playNarutoDeathVoice(){
    if(isCandidateVoiceBusy())return;
    const voice=candidateEntry.id==="ichigo_zero"?candidateEntry.reactions.voice("die",{random}):(random(),candidateEntry.id==="uryuu"?candidateEntry.reactions.voices("die")[0]:candidateEntry.reactions.voice("die"));
    if(voice){playCandidateBuffer(voice,"die");j4DeathVoiceCues++;}
  }
  function markFatal(source,point,options={}){
    fatalTrack.mark({source,x:point.x,y:point.y,age:0,...options});
  }
  const emitFx=(key,at)=>effects.push({key,x:at.x,y:at.y,age:0});
  const playEvent=(e,state)=>{
    if(e.type==="sound")audio.play(e.soundId);
    else if(e.type==="unavailable-sound"&&enhancedKo()&&e.soundId===2217)announcerUnavailable=true;
    else if(e.type==="original-effect"){if(combinedFatalTrack())markFatal(217,e);else emitFx("ko-impact",e);}
    else if(e.type==="shine"){if(combinedFatalTrack())fatalTrack.flash(e.alpha);else shine=Math.round(e.alpha*100);}
    // EffectCtrl.shake takes an AS3 int duration. KO's 1.5ms truncates
    // to 1ms and retimes the already-fired Type5 vertical axis too.
    else if(e.type==="shake"&&combinedFatalTrack())fatalTrack.startShakeX(e.x,Math.trunc(e.decay));
    else if(e.type==="camera-focus-loser")cue={type:"camera-focus-winner",seat:e.seat};
    else if(e.type==="schedule-ko-card"){
      const scheduled=generation;
      schedule(()=>{
        if(scheduled!==generation||ui?.phase!=="delay")return;
        const next=releaseStockNormalKoDelay(ui);
        ui=next.state;
        next.events.forEach(event=>playEvent(event,state));
      },e.delayMs);
    }
  };
  return {
    unlock:audio.unlock,supportsGetsugaChipKo:!!getsuga&&type5Gate,
    attachNarutoZhao3(media,advanceWinner){
      if(!media||typeof advanceWinner!=="function")return null;
      zhaoFx=createZhao3KoFx({...media,koPack:fx,playKo:audio.play,ownsFatal:ownsNarutoZhao3Fatal,random});
      stepWinner=advanceWinner;
      return zhaoFx?.isReady??null;
    },
    begin(state,world){

      if(ui||!state.ko||state.phase!=="ko-result")return;
      if(state.ko.mode22Entry&&(!ownsStockMode22SasukeGroundKo(state.ko,mode22Resources)||typeof playMode22SasukeBuffer!=="function"||typeof advanceMode22Winner!=="function"))return;
      const candidateSeat=state.mode===12&&state.ko.teamCandidateSeat===1?1:2;
      if(state.ko.candidateEntry&&(!isRoundCandidate(candidateEntry,state[candidateSeat===1?"p1":"p2"]?.id)||state.ko.candidateEntry!==candidateEntry||
          state.ko.forestStage&&state.stage!==state.ko.forestStage||typeof playCandidateBuffer!=="function"||state.ko.mission!==state.arcadeMission))return;
      zhao=ownsNarutoZhao3Death(state.ko);
      if(zhao){
        const hit=state.contacts?.find(ownsNarutoZhao3Fatal);
        if(!zhaoFx?.begin(hit,state.p1))throw Error("Lost signed terminal KO presentation");
        fxDivider=world?.animation===false?1:0;
      }
      const fatal=ownsStockGetsugaChipKo(state.ko);
      arcadeFly=ownsArcadeGroundUFatal(state.ko,state.arcadeMission,candidateEntry);
      sakuraFatal=ownsArcadeSakuraBishaFatal(state.ko,state.arcadeMission,candidateEntry);
      sakuraEarly=sakuraFatal&&state.ko.early===true;
      sasukeFatal=ownsArcadeSasukeBishaFatal(state.ko,state.arcadeMission,candidateEntry);
      if(sasukeFatal){
        const hit=state.contacts?.find(h=>h===state.ko.hit);
        if(!type5Gate||!hit||!isOriginalStockShockImpact(shockSource)||!enhancedBackgroundReady||!isOriginalEnhancedKoBackground(enhancedBackground)||!shockAttachment||typeof advanceCandidateWinner!=="function")return;
        fxDivider=world?.animation===false?1:0;
        if(!audio.isPlaying?.(4)&&!isCandidateVoiceBusy()&&random()<=1)audio.play(4);
        markFatal(701,hit.hitCenter,{rotation:0,blendMode:"hard-light"});
        playCandidateBuffer(shockSource.voice);fatalTrack.cue(11);fatalTrack.startShake(6,400);shockShine=20;
        shockAttachment.begin(state.p1);backgroundAge=0;
      }
      j4Fatal=ownsArcadeNarutoJ4Fatal(state.ko,state.arcadeMission,candidateEntry);
      downJFatal=ownsArcadeNarutoType5Fatal(state.ko,state.arcadeMission,candidateEntry);
      upJFatal=ownsArcadeNarutoUpJFatal(state.ko,state.arcadeMission,candidateEntry);
      zhao3Fatal=ownsArcadeNarutoZhao3Fatal(state.ko,state.arcadeMission,candidateEntry);
      airUFatal=ownsArcadeNarutoAirUFatal(state.ko,state.arcadeMission,candidateEntry);
      airJFatal=ownsArcadeNarutoAirJFatal(state.ko,state.arcadeMission,candidateEntry);
      throw1Fatal=ownsArcadeNarutoThrow1Fatal(state.ko,state.arcadeMission,candidateEntry);
      superFatal=ownsNarutoDownBishaFatal(state.ko,state.arcadeMission,candidateEntry);
      upperFatal=ownsNarutoUpperBishaFatal(state.ko,state.arcadeMission,candidateEntry);
      bishaEarly=ownsArcadeNarutoBishaEarlyFatal(state.ko,state.arcadeMission,candidateEntry);
      throw2Fatal=ownsArcadeNarutoThrow2Fatal(state.ko,state.arcadeMission,candidateEntry);
      if(narutoFly()){if(!j4FloorFx)return;fxDivider=world?.animation===false?1:0;}
      if(airUFatal){if(!airUFloorFx)return;playNarutoDeathVoice();}
      if((superFatal||upperFatal||zhao3Fatal||throw2Fatal)&&!state.ko.first)playNarutoDeathVoice();
      if(downJFatal&&["naruto-one-tail-upper","naruto-one-tail-air-i"].includes(state.ko.move))playNarutoDeathVoice();
      else if(downJFatal){
        if(!isOriginalNarutoDownJCombat(narutoDownJ))return;
        playNarutoDeathVoice();
        const h=state.ko.hit;
        j4FloorFx.mark({source:679,x:h.hitRect.x+h.hitRect.width/2,y:h.hitRect.y+h.hitRect.height/2,age:0,rotation:Math.trunc(random()*360),add:true});
        j4FloorFx.flash(.2);j4FloorFx.startShake(6,400);j4FloorFx.cue(6);playCandidateBuffer(narutoDownJ.audio);
      }
      if(fatal||arcadeFly||sakuraFatal){
        const hit=arcadeFly||sakuraFatal?state.contacts?.find(h=>h===state.ko.hit):state.contacts?.find(isIchigoGroundUFatalChip);
        if(!type5Gate||!hit||sakuraEarly&&(!enhancedBackgroundReady||typeof afterSakuraBishaKoRender!=="function"||typeof advanceCandidateWinner!=="function"))return;
        type5=true;fxDivider=world?.animation===false?1:0;
        if(sakuraEarly){
          // Type4 hit sound/visual already paid by its signed host; no early
          // death voice, Type5 effect, or Type5 shake. Original state12 KO UI.
          backgroundAge=0;
        }else if(sakuraFatal){
          if(!audio.isPlaying?.(4)&&!isCandidateVoiceBusy()&&random()<=1)audio.play(4);
        }else if(arcadeFly){
          if(!isCandidateVoiceBusy()){
            const voice=["neji","gaara","orochimaru"].includes(candidateEntry.id)?candidateEntry.reactions.voice("die",{random}):
              (random(),isForestRoundCandidate(candidateEntry)?candidateEntry.reactions.voice("die"):candidateEntry.actor.voice?.("die"));
            if(voice)playCandidateBuffer(voice,"die");
          }
        }else if(!getsuga.audio.isPlaying?.(1)&&random()<=1)getsuga.audio.play(1);
        if(!sakuraEarly){
          markFatal(679,hit.hitCenter,{rotation:Math.trunc(random()*360),add:true});
          flyMedia.audio.play(6);fatalTrack.flash(.2);fatalTrack.startShake(6,400);
        }
      }
      death=state.ko; impactTick=state.outerTick;
      const seat=death.result.loser;
      const loser=seat===1?state.p1:state.p2;
      const initial=beginStockNormalKoShow({seat,x:loser.x,y:loser.y},{enhanced:enhancedKo()});
      ui=initial.state;
      initial.events.filter(e=>!zhao||!["original-effect","shine","shake","sound"].includes(e.type)).forEach(e=>playEvent(e,state));
    },
    cues(){
      const v=cue;cue=null;return v;
    },
    advance(state,world,camera=state.camera){
      if(!ui) return {state,cardCompleted:false,worldRan:false};
      if(shine>0)shine=Math.max(0,shine-2); // Medium source shine cadence.
      if(world.animation) {
        if(floorShake>0){shiftY=floorShake===3?2:floorShake===2?-1:0;floorShake--;}
        effects=effects.filter(e=>++e.age<=fx.layouts[e.key].frameCells.length);
      }
      // EffectCtrl animates before GameState: its divider changes the wall
      // after FightUI sets/restores slowdown, retaining the previous residue.
      if(combinedFatalTrack()||zhao||narutoFly()){
        const animate=fxDivider++>=(slowMotion?3:1);
        if(animate)fxDivider=0;
        if(zhao)zhaoFx.advance(animate);else if(airUFatal)airUFloorFx.advance(animate);else if(narutoFly())j4FloorFx.advance(animate);else fatalTrack.advance(animate);
        if(sasukeFatal){
          shockAttachment.advance(animate,state.p1);
          shockShine=Math.max(0,shockShine-stockShineLoss(shockQuality,animate));
        }
        if(enhancedKo()&&backgroundAge!==null&&animate&&++backgroundAge>60)backgroundAge=null;
      }
      const next=advanceStockNormalKoUi(ui,{animation:world.animation});
      ui=next.state;
      const cardCompleted=next.events.some(e=>e.type==="ko-card-complete");
      if(ui.wallsLocked||!death||world.pauseKoActors===true)return {state,cardCompleted,worldRan:false};
      if(postFreeze>0&&--postFreeze>0)return {state:{...state,freeze:postFreeze},cardCompleted,worldRan:false};

      const seat=death.result.loser, slot=seat===1?"p1":"p2";
      const old=state[slot];
      if(combinedFatalTrack()||zhao||narutoFly()){
        let cameraTween,winnerDelaySeconds;
        // GameUI.renderEnd sees the preceding actor pose, before its own
        // F190 animation can resume the world. Slow on the following wall.
        if(!cardCompleted&&death.actionState===22&&flyStarted===null){
          flyStarted=now();slowMotion=true;fallDivider=0;cameraTween=5;
        }else if(death.actionState===30&&slowMotion){
          winnerDelaySeconds=now()-flyStarted<2000?2:1;
          slowMotion=false;fallDivider=0;cameraTween=2;
        }
        const animationTick=fallDivider++>=(slowMotion?3:1);
        if(animationTick)fallDivider=0;
        const source={animationTick,speedPlus:slowMotion?.25:.5,
          camera:camera?{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}:undefined};
        const step=sasukeFatal?advanceArcadeSasukeBishaFatal(death,source):sakuraFatal?advanceArcadeSakuraBishaFatal(death,source):superFatal?advanceNarutoDownBishaFatal(death,source):upperFatal?advanceNarutoUpperBishaFatal(death,source):bishaEarly?advanceArcadeNarutoBishaEarlyFatal(death,source):throw2Fatal?advanceArcadeNarutoThrow2Fatal(death,source):throw1Fatal?advanceArcadeNarutoThrow1Fatal(death,source):airJFatal?advanceArcadeNarutoAirJFatal(death,source):airUFatal?advanceArcadeNarutoAirUFatal(death,source):zhao3Fatal?advanceArcadeNarutoZhao3Fatal(death,source):upJFatal?advanceArcadeNarutoUpJFatal(death,source):downJFatal?advanceArcadeNarutoType5Fatal(death,source):j4Fatal?advanceArcadeNarutoJ4Fatal(death,source):zhao?advanceNarutoZhao3Death(death,source):arcadeFly?advanceArcadeGroundUFatal(death,source):advanceStockGetsugaChipKo(death,source);
        const worldActors=sasukeFatal||sakuraFatal?{p2:advanceCandidateWinner(state.p2,state.p1,{animation:animationTick,speedPlus:source.speedPlus,camera,outerTick:state.outerTick,actionEnabled:false})}:zhao?{p2:stepWinner(state.p2,state.p1,{...source,camera,tick:state.tick+1})}:arcadeFly||narutoFly()?{p1:advanceCandidateWinner(state.p1,state.p2,{animation:animationTick,speedPlus:source.speedPlus,camera,outerTick:state.outerTick,actionEnabled:false})}:advanceStockGetsugaChipKoWorld(state,{...source,camera});
        death=step.state;
        for(const e of step.events)if((superFatal||upperFatal||bishaEarly||j4Fatal||upJFatal||zhao3Fatal||airJFatal||throw1Fatal)&&e.type==="death-voice"){playNarutoDeathVoice();}else if(zhao&&e.type==="death-voice")zhaoFx.deathVoice(death.actor);
        else if(sakuraEarly&&e.type==="death-voice"){
          if(!audio.isPlaying?.(4)&&!isCandidateVoiceBusy()&&random()<=1)audio.play(4);
        }
        else if(airUFatal&&e.type==="heavy-floor"){
          airUFloorFx.mark({source:280,x:e.x,y:e.y,age:0});airUFloorFx.mark({source:246,x:e.x,y:e.y,age:0,blendMode:"lighten"});airUFloorFx.startShake(e.shakeY,500);airUFloorFx.cue(19);playCandidateBuffer(narutoAirUFloor.audio);
        }
        else if(e.type==="floor-impact"){
          if(zhao){zhaoFx.floor(e);continue;}
          if(narutoFly()){j4FloorFx.mark({source:e.symbolId,x:e.x,y:e.y,age:0});j4FloorFx.cue(e.soundId);narutoJ4Floor.audio[e.soundId]&&playCandidateBuffer(narutoJ4Floor.audio[e.soundId]);j4FloorFx.startShake(e.shakeY,500);continue;}
          markFatal(e.symbolId,e);flyMedia.audio.play(e.soundId);
          fatalTrack.startShake(e.shakeY,500);
        }
        let lockedFreeze=0,lockedSakuraBishaHit=null;
        // After F190, continue the one authentic cast under the result's HP
        // lock. A later genuine marker cannot issue another KO.
        if(sakuraEarly&&animationTick&&worldActors.p2&&death.lockedFrame!==616){
          const c=afterSakuraBishaKoRender(worldActors.p2,death,state.outerTick);
          if(c){
            if(!ownsArcadeSakuraBishaFatal(c.death,death.mission,death.candidateEntry)||!claimArcadeSakuraBishaLocked(c.death,death,c.winner,c.hit))
              throw Error("Lost signed Sakura locked bisha contact");
            death=c.death;worldActors.p2=c.winner;lockedSakuraBishaHit=c.hit;postFreeze=lockedFreeze=c.freeze;
            if(c.hit.hitType===5){
              if(!audio.isPlaying?.(4)&&!isCandidateVoiceBusy()&&random()<=1)audio.play(4);
              markFatal(679,c.hit.hitCenter,{rotation:Math.trunc(random()*360),add:true});
              flyMedia.audio.play(6);fatalTrack.flash(.2);fatalTrack.startShake(6,400);
            }
          }
        }
        if(zhao3Fatal&&death.first&&animationTick&&afterArcadeNarutoZhao3KoRender){
          const winner=worldActors.p1,c=winner&&afterArcadeNarutoZhao3KoRender(winner,death,playNarutoDeathVoice);
          if(c){if(!claimArcadeNarutoZhao3Locked(c.death,death,winner,c.hit))throw Error("Lost signed Naruto up-U corpse contact");death=c.death;worldActors.p1=c.winner;postFreeze=24;lockedFreeze=24;}
        }
        if(superFatal&&death.first&&!death.lockedFinal&&animationTick&&afterNarutoDownKoRender){
          const winner=worldActors.p1,c=winner&&afterNarutoDownKoRender(winner,death,playNarutoDeathVoice);
          if(c){if(!claimNarutoDownBishaLocked(c.death,death,winner,c.hit))throw Error("Lost original #581 contact");death=c.death;worldActors.p1=c.winner;postFreeze=lockedFreeze=c.final?24:3;}
        }
        if(upperFatal&&death.first&&!death.lockedFinal&&animationTick&&afterNarutoUpperKoRender){
          const winner=worldActors.p1,c=winner&&afterNarutoUpperKoRender(winner,death,playNarutoDeathVoice);
          if(c){if(!claimNarutoUpperBishaLocked(c.death,death,winner,c.hit))throw Error("Lost #518 frozen-HP contact");death=c.death;worldActors.p1=c.winner;postFreeze=lockedFreeze=3;}
        }
        if((bishaEarly||throw2Fatal)&&death.first&&!death.lockedFinal&&animationTick&&afterArcadeNarutoThrow2KoRender){
          const winner=worldActors.p1,c=winner&&afterArcadeNarutoThrow2KoRender(winner,death,playNarutoDeathVoice);
          if(c){if(!(bishaEarly?claimArcadeNarutoBishaLocked:claimArcadeNarutoThrow2Locked)(c.death,death,winner,c.hit))throw Error("Lost signed repeated Naruto contact");death=c.death;worldActors.p1=c.winner;postFreeze=lockedFreeze=c.hit.hitVO.hitType===5?24:3;}
        }
        const actor={...old,...death.actor,koDeath:death};
        const freeze=lockedFreeze||(cardCompleted?state.freeze:Math.max(0,state.freeze-1));
        return {state:{...state,...worldActors,[slot]:actor,freeze,tick:state.tick+1,animation:animationTick,...(lockedSakuraBishaHit?{contacts:[lockedSakuraBishaHit]}:{})},
          cardCompleted,worldRan:true,cameraTween,winnerDelaySeconds};
      }
      const airborneMiddle=death.sakuraSkill2Middle===true&&death.phase==="beaten";
      const fixed=airborneMiddle?stepStockSakuraSkill2KoHurtWorld(death,old,{stage:state.stage,camera}):
        resolveXianshiStage({...old,isFighter:true},{stage:state.stage,...(death.forestStage&&camera?{camera:{zoom:camera.zoom,autoZoomMin:1,screenRect:camera.targetRect}}:{})});
      if(!fixed)throw Error("Lost signed Sakura middle KO actor");
      const x=airborneMiddle?fixed.x:fixed.x+fixed.vecX*DEFAULT_STAGE_SPEED_PLUS;
      const y=fixed.y;
      const damp=death.phase==="beaten"?.1:2;
      let vecX=airborneMiddle?fixed.vecX:Math.sign(fixed.vecX)*Math.max(0,Math.abs(fixed.vecX)-damp);
      const ownAnimation=(++resumed)%2===0;
      const nextDeath=advanceStockGroundJDeath(death,{animationTick:ownAnimation,grounded:!fixed.inAir});
      death=nextDeath.state;
      if(nextDeath.events.some(e=>e.type==="floor-impact")){
        emitFx("ko-floor-low",{x,y});audio.play(22);floorShake=3;
      }
      for(const e of nextDeath.events)if(e.type==="death-voice"){
        if(isForestRoundCandidate(candidateEntry,death.loserFighterId)){
          // Neji chooses between #5/#6 after the rate draw. Lee has one registration; Kakashi none.
          if(isCandidateVoiceBusy())continue;
          const buffer=["neji","gaara","orochimaru","ichigo_zero","ichigo_wanjie","ichigo_xuhua"].includes(candidateEntry.id)?candidateEntry.reactions.voice("die",{random}):
            (random(),candidateEntry.id==="uryuu"?candidateEntry.reactions.voices("die")[0]:candidateEntry.reactions.voice("die"));
          if(buffer)playCandidateBuffer(buffer,"die");continue;
        }
        random(); // FighterVoiceCtrler checks its one rate draw even if no array is registered.
        if(death.mode22Entry&&death.loserFighterId==="sasuke"){const buffer=death.mode22Entry.actor.voice("die");if(buffer)playMode22SasukeBuffer(buffer);}
        else if(death.candidateEntry&&death.loserFighterId===candidateEntry.id){
          const buffer=candidateEntry.actor.voice?.("die");if(buffer)playCandidateBuffer(buffer,"die");
        }else audio.play(e.soundId);
      }
      if(death.phase==="dead")vecX=0;
      let actor={...fixed,x,y,renderX:x,renderY:y,vecX,frame:death.frame,actionState:death.actionState,
        alive:false,pose:"ko-hurt",phase:death.phase,hitGap:Math.max(0,4-death.age),...(afterCandidateGroundKoRender?{canBeHit:death.age>=4,isAllowBeHit:death.age>=4}:{}),
        ...(death.sakuraSkill2Middle===true?{grounded:!fixed.inAir,cachedBodyFrame:death.phase==="beaten"?(ownAnimation?death.frame:old.cachedBodyFrame):null,
          canBeHit:death.age>=4,isAllowBeHit:death.age>=4}: {})};
      const winnerSlot=seat===1?"p2":"p1",advanceWinner=death.mode22Entry?advanceMode22Winner:(death.candidateEntry||death.mode===12&&(death.teamWinnerEntry||death.teamBaseWinner))?advanceCandidateWinner:null;
      let winner=advanceWinner?advanceWinner(state[winnerSlot],actor,{animation:ownAnimation,camera,tick:state.tick+resumed,outerTick:state.outerTick,actionEnabled:false}):null;
      const stillHurt=state[winnerSlot];
      if(death.reciprocalGroundJ===true&&ownsStockNormalJKo(death,state.mode)&&[21,22].includes(state.mode)&&
        stillHurt.alive===true&&stillHurt.id===death.winnerFighterId&&stillHurt.active==="hurt"){
        const advanced=stepReciprocalHurt(stillHurt,actor,{},{
          animation:ownAnimation,camera,tick:state.tick+resumed,outerTick:state.outerTick,stage:state.stage,mode:state.mode,actionEnabled:false
        });
        winner={...advanced,renderX:advanced.x,renderY:advanced.y};
      }
      let lockedSakuraContact=null;
      if(winner&&death.sakuraSkill2Middle===true&&afterSakuraSkill2KoWorld){
        const post=afterSakuraSkill2KoWorld(winner,actor,death,ownAnimation,state.outerTick);winner=post.winner;actor=post.victim;
        if(post.death){
          if(!ownsStockNormalJKo(post.death,state.mode,death.mission,candidateEntry)||post.death.result!==death.result||
            post.death.sakuraSkill2Cast!==death.sakuraSkill2Cast||post.death.sakuraSkill2LockedFinal!==true||death.sakuraSkill2LockedFinal===true||
            post.freeze!==24||!post.contact?.hpLocked)throw Error("Lost original Sakura locked F329 hit");
          death=post.death;postFreeze=post.freeze;lockedSakuraContact=post.contact;
        }
      }
      if(winner&&afterCandidateGroundKoRender&&ownAnimation){
        const victim=actor;renderedVictims.set(victim,death);
        const c=afterCandidateGroundKoRender(winner,actor,death);
        if(c){const refreshed=refreshStockGroundJLockedNarutoHurt(death,c.hit,winner,actor);
          if(!refreshed)throw Error("Invalid source locked ground contact");
          death=refreshed;winner=c.winner;actor={...actor,qi:c.victimQi,frame:death.frame,actionState:21,phase:death.phase,vecX:death.hurtVelocity.x,vecY:0,hitGap:4,canBeHit:false,isAllowBeHit:false};
          postFreeze=3;
        }
        renderedVictims.delete(victim);
      }
      return {state:{...state,...(winner?{[winnerSlot]:winner}:{}),[slot]:actor,...(afterCandidateGroundKoRender||death.sakuraSkill2LockedFinal===true?{freeze:postFreeze}:{}),
        ...(lockedSakuraContact?{contacts:[lockedSakuraContact]}:{})},cardCompleted,worldRan:true,actorAnimation:ownAnimation};
    },
    shiftX:()=>zhao?zhaoFx.shiftX():arcadeFly||sakuraFatal||sasukeFatal?fatalTrack.shiftX():0,
    shiftY:()=>zhao?zhaoFx.shiftY():combinedFatalTrack()?fatalTrack.shiftY():airUFatal?airUFloorFx.shiftY():narutoFly()?j4FloorFx.shiftY():shiftY,
    drawWorld(ctx){
      if(zhao){zhaoFx.drawWorld(ctx);return;}
      if(combinedFatalTrack()){fatalTrack.draw(ctx);if(sasukeFatal)shockAttachment.draw(ctx);return;}
      if(airUFatal)airUFloorFx.draw(ctx);else if(narutoFly())j4FloorFx.draw(ctx);
      for(const e of effects){
        const d=fx.layouts[e.key], step=Math.max(0,e.age-1);
        const cell=d.cells[d.frameCells[step]];
        ctx.drawImage(fx.images[e.key],cell.sx,cell.sy,cell.width,cell.height,
          e.x+cell.x,e.y+cell.y,cell.width,cell.height);
      }
    },
    drawShine(ctx){
      if(zhao){zhaoFx.drawShine(ctx);return;}
      if(combinedFatalTrack()){
        if(sasukeFatal&&shockShine>0){ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shockShine/100;ctx.fillStyle="#8288d2";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}}
        fatalTrack.shine(ctx,0);return;
      }
      if(downJFatal)j4FloorFx.shine(ctx);
      if(shine<=5)return;
      ctx.save();try{ctx.globalCompositeOperation="lighter";ctx.globalAlpha=shine/100;
        ctx.fillStyle="white";ctx.fillRect(0,0,800,600);}finally{ctx.restore();}
    },
    tintedImage:(a,image)=>sasukeFatal?shockAttachment.tint(a,image):image,
    backgroundVisible:()=>enhancedKo()&&backgroundAge!==null,
    drawBack(ctx){
      if(!enhancedKo()||backgroundAge===null)return false;
      const row=readOriginalEnhancedKoBackgroundFrame(enhancedBackground,Math.max(0,backgroundAge-1)%4),c=row?.cell;
      if(!c)return false;
      ctx.drawImage(row.image,c.sx,c.sy,c.sw??c.width,c.sh??c.height,c.x,c.y,c.width??c.sw,c.height??c.sh);return true;
    },
    drawCard(ctx){
      frames=null;
      if(!ui||ui.phase!=="card"||ui.blank)return null;
      const row=cardArt.card[ui.frame-145];
      if(!row||row.blank)throw new Error("Missing genuine KO card source row");
      const atlas=cardArt.images.card;
      ctx.drawImage(atlas,row.sx,row.sy,row.sw,row.sh,row.x,row.y,row.width,row.height);
      frames=Object.freeze({frame:ui.frame,atlasWidth:atlas.width,atlasHeight:atlas.height,
        sx:row.sx,sy:row.sy,sw:row.sw,sh:row.sh});
      return frames;
    },
    witness(){
      return ui?Object.freeze({phase:death?.phase??ui.phase,uiPhase:ui.phase,seat:death.result.loser,
        sourceFrame:ui.frame,actorFrame:death.frame,cause:"ko",impactTick,locked:ui.wallsLocked,
        ...(death.sakuraSkill2Middle===true?{source:"sakura-skill2-middle-fatal",lockedFinal:death.sakuraSkill2LockedFinal===true}:{}),
        ...(zhao?{source:death.sourceStage==="mid"?"naruto-zhao3-mid":"naruto-zhao3-terminal",slowMotion,zhaoFx:zhaoFx.witness(),actorChildFrame:death.actor.childFrame}:{}),
        ...(narutoFly()?{source:superFatal?(death.first?"naruto-down-bisha-early-fatal":"naruto-down-bisha-final-fatal"):upperFatal?(death.first?"naruto-upper-bisha-early-fatal":"naruto-upper-bisha-final-fatal"):bishaEarly?(death.oneTail?"naruto-one-tail-neutral-early-fatal":"naruto-ground-bisha-early-fatal"):throw2Fatal?(death.first?"naruto-throw2-early-fatal":"naruto-throw2-fatal"):throw1Fatal?"naruto-throw1-fatal":airJFatal?"naruto-air-j-fatal":airUFatal?"naruto-air-u-fatal":zhao3Fatal?(death.first?"naruto-up-u-first-fatal":"naruto-up-u-second-fatal"):upJFatal?"naruto-up-j-last-clone-fatal":downJFatal?(["naruto-one-tail-upper","naruto-one-tail-air-i","naruto-one-tail-maximum","naruto-one-tail-neutral-final"].includes(death.move)?death.move+"-fatal":death.move==="ground-bisha"?"naruto-ground-bisha-fatal":"naruto-down-j-fatal"):"naruto-j4-fatal",slowMotion,actorChildFrame:death.actor.child,deathVoiceCues:j4DeathVoiceCues,floorFx:airUFatal?airUFloorFx.witness():j4FloorFx.witness()}:{}),
        ...(sasukeFatal?{source:"sasuke-bisha-fatal",slowMotion,actorChildFrame:death.actor.childFrame,fatalFx:fatalTrack.witness(),
          shock:{shine:shockShine/100,attached:shockAttachment.witness()},enhancedBackground:backgroundAge===null?null:{symbolId:712,age:backgroundAge,frame:Math.max(0,backgroundAge-1)%4+1},
          announcer:{soundId:2217,status:"unavailable",scheduled:announcerUnavailable}}:{}),
        ...(type5?{source:sakuraEarly?"sakura-bisha-early-fatal":sakuraFatal?"sakura-bisha-fatal":arcadeFly?"arcade-getsuga-fatal":"getsuga-first-chip",slowMotion,actorChildFrame:arcadeFly?death.actor.child:death.actor.childFrame,...(arcadeFly||sakuraFatal?{fatalFx:fatalTrack.witness()}:{}),
          ...(sakuraEarly?{lockedFrame:death.lockedFrame??null,enhancedBackground:backgroundAge===null?null:{symbolId:712,age:backgroundAge,frame:Math.max(0,backgroundAge-1)%4+1},
            announcer:{soundId:2217,status:"unavailable",scheduled:announcerUnavailable}}:{})}:{}),
      }):null;
    },
    readPaint(){return frames;},
    reset(){generation++;postFreeze=0;ui=null;death=null;impactTick=null;resumed=0;shine=0;effects=[];frames=null;cue=null;floorShake=0;shiftY=0;
      sasukeFatal=false;sakuraEarly=false;shockShine=0;backgroundAge=null;announcerUnavailable=false;shockAttachment?.reset();
      zhao=false;zhaoFx?.reset();j4Fatal=false;downJFatal=false;upJFatal=false;zhao3Fatal=false;airUFatal=false;airJFatal=false;throw1Fatal=false;throw2Fatal=false;bishaEarly=false;superFatal=false,upperFatal=false;airUFloorFx?.reset();j4DeathVoiceCues=0;j4FloorFx?.reset();arcadeFly=false;sakuraFatal=false;type5=false;fxDivider=0;fallDivider=0;slowMotion=false;flyStarted=null;fatalTrack?.reset();},
  };
}
