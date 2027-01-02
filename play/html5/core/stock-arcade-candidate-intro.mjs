import {createStockHitEffectTrack} from "./stock-hit-effect-track.mjs";
import {ICHIGO_XUHUA_SOURCE} from "./original-stock-ichigo-xuhua.mjs";
import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {createArcadeBleachSecondGround} from "./stock-arcade-bleach-second-ground.mjs";
// A signed six-job handoff owns this opening; only the recovered village combat may start afterward.
import {createStockFighterOpticalAreas} from "./stock-fighter-optical-areas.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage,isStockArcadeOppositeWinnerSecondStage,isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {createArcadeBleachGround} from "./stock-arcade-bleach-ground.mjs";
import {createArcadeCandidateGround} from "./stock-arcade-candidate-ground.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import * as flow from "./stock-first-round-intro.mjs";
import {isStockArcadeCandidateFirstStage,isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {createBattleClock} from "./battle-clock.mjs";
import {readStockArcadeStageClockOrigin,completeStockArcadeStageBuild} from "./stock-arcade-stage-clock.mjs";
import {createBattleCamera,stepBattleCamera} from "./game-camera.mjs";
import {createStockSettlementCamera,stepStockSettlementCamera,applyStockSettlementCameraCue} from "./stock-settlement-stage.mjs";
import {resolveStagePosition} from "./xianshi-stage.mjs";
import {paintStagePlanes} from "./stage-paint.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalIntroActorRow,isVerifiedOriginalIntroActors} from "./original-intro-actors.mjs";
import {readOriginalIntroActorAudioFrame,isVerifiedOriginalIntroActorAudio} from "./original-intro-actor-audio.mjs";
import {getOriginalFightBgmBuffer} from "./original-stock-fight-bgm.mjs";
import {createLocalDuelHud} from "./local-duel-hud.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
export function mountStockArcadeCandidateIntro({resources,loadingReceipts,transfer,buildRequest,onBuilt,onArcadeStageBuilt,onArcadeRoundOpen,onArcadeCombatBoundary,onArcadeResult,koPack,resultPack,winnerArt,controls,effect1,effect2,createFx,
  canvas,ctx,audioContext,poses,takes,hud,opening,roundBuffers,drawTransition,getMusicGain,getSfxGain,fightTime,life}){
  const {mission,p2,map,bgm}=resources??{},bleach=isStockArcadeBleachFirstStage(mission),opposite=isStockArcadeOppositeWinnerSecondStage(mission)&&mission.p2.fighter==="renji",oppositeThird=isStockArcadeOppositeWinnerThirdStage(mission)&&mission.p2.fighter==="ichigo_wanjie",oppositeFourth=isStockArcadeOppositeWinnerFourthStage(mission),oppositeFifth=isStockArcadeOppositeWinnerFifthStage(mission),oppositeSixth=isStockArcadeOppositeWinnerSixthStage(mission),oppositeSeventh=isStockArcadeOppositeWinnerSeventhStage(mission),oppositeEighth=isStockArcadeOppositeWinnerEighthStage(mission),narutoRoute=bleach||opposite||oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth,rooftop=isStockArcadeWinnerThirdStage(mission),waterfall=isStockArcadeWinnerFourthStage(mission),uchiha=isStockArcadeWinnerFifthStage(mission),hotSprings=isStockArcadeWinnerSixthStage(mission),fiveKage=isStockArcadeWinnerSeventhStage(mission),madara=isStockArcadeWinnerEighthStage(mission),second=narutoRoute||isStockArcadeWinnerNextStage(mission)||rooftop||waterfall||uchiha||hotSprings||fiveKage||madara,c=second?p2?.stageTwo:p2?.candidate;
  if(!(second?isOriginalArcadeSecondFighter(c,mission.p2.fighter)&&map?.scene===(oppositeEighth?"shuangji":oppositeSeventh?"jingyantin":oppositeSixth?"shuangji":oppositeFifth?"shihunjietongdao":oppositeFourth?"zoulang":oppositeThird?"liuhunjie":opposite?"xianshi":bleach?"jianchang":madara?"senlin":fiveKage?"wuyingcun":hotSprings?"wenquan":uchiha?"yuzhibocun":waterfall?"pubu":rooftop?"louding":"senlin"):isStockArcadeCandidateFirstStage(mission)&&isOriginalArcadeCandidateEntry(c,mission.p2.fighter))||resources.mode!==20||
    !ownsStockBattleLoadingReceipts(resources,loadingReceipts)||transfer?.buildRequest!==buildRequest||transfer.enemyId!==c.id||
    !isVerifiedOriginalIntroActors(poses)||!isVerifiedOriginalIntroActorAudio(takes)||!audioContext?.createBufferSource||
    !opening||!roundBuffers||!map?.stage||bgm?.[1]?.id!==c.id||bgm?.[2]?.id!=="map")return false;
  if(!readStockArcadeStageClockOrigin(mission))return false;
  const stage=map.stage,cast=[{id:narutoRoute?"naruto":"ichigo",...stage.p1pos,facing:1,limit:12},{id:c.id,...stage.p2pos,facing:-1,limit:c.idleFrames}]
    .map((a,i)=>({...a,hp:1000*life*(i?mission.hpRate:1),hpMax:1000*life*(i?mission.hpRate:1),attackRate:i?mission.attackRate:1,frame:1,child:2,actionState:0,isFighter:true,vecX:0,vecY:0}));
  const start=stepBattleCamera({...createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,
    mapBottom:stage.bottom,playerBottom:stage.playerBottom}),tweenDivisor:1},...cast);
  let camera=createStockSettlementCamera({...start,tweenDivisor:5}),openingState=flow.createStockFirstRoundIntroController({candidate:c,mission});
  let transition=transfer,tick=0,showHud=false,finished=false,disposed=false,nowSeat=null,introEnd=null,chosen=null,hudProof=null,openingPaint=null;
  let clock=createBattleClock({fightTime});const drawHud=createLocalDuelHud(hud,{candidate:c,playerId:cast[0].id}),events=[],voices=new Set(),owner=new AbortController();
  let ground=null,input=null,touch=null,superButton=null,active=false,parked=false,priorTouchVisibility=null;
  const firstAreas=createStockFighterOpticalAreas();let enemyArea=null;
  const layers=map.layers.map(l=>({...l,image:map.images[l.assetId]}));
  let activeVoice=null;
  const introShake=oppositeFifth||oppositeSixth?createStockHitEffectTrack(()=>null):null;
  function candidateBuffer(buffer,role){const voice=role==="die"||role==="hurtFly"||role==="hurt";if(voice&&activeVoice)return;const n=audio(buffer);if(voice&&n){activeVoice=n;n.addEventListener("ended",()=>{if(activeVoice===n)activeVoice=null;},{once:true});}}
  function audio(buffer,isMusic=false){
    if(!buffer)return;
    const node=audioContext.createBufferSource(),g=audioContext.createGain();node.buffer=buffer;node.loop=isMusic;
    g.gain.value=isMusic?getMusicGain():getSfxGain();node.connect(g).connect(audioContext.destination);voices.add(node);
    node.onended=()=>{voices.delete(node);node.disconnect();g.disconnect();};node.start();return node;
  }
  function actorSound(a){
    const sounds=a.id===cast[0].id?readOriginalIntroActorAudioFrame(takes,a.id,a.frame).map(c=>c.buffer):second?c.sounds(a.frame):[c.sound(a.frame)].filter(Boolean);
    for(const s of sounds){audio(s);events.push({type:"intro-sound",id:a.id,frame:a.frame,samples:s.length});}
  }
  function apply(r){openingState=r.state;for(const e of r.events){
    if(e.type==="camera-focus-intro")camera=applyStockSettlementCameraCue(camera,{type:"camera-focus-winner",seat:e.seat});
    else if(e.type==="camera-resume-intro")camera=applyStockSettlementCameraCue(camera,{type:"start-next-round"});
    else if(e.type==="actor-intro"){const a=cast[e.seat-1];a.frame=e.startFrame;a.actionState=60;nowSeat=e.seat;introEnd=e.idleFrame;
      if(oppositeSixth&&a.id==="toushirou_wanjie"&&a.frame===1120){introShake.flash(.3);events.push({type:"intro-shine",id:a.id,frame:a.frame,alpha:.3});}
      actorSound(a);events.push({...e});}
    else if(e.type==="show-start")showHud=true;
    else if(e.type==="sound")audio(roundBuffers[e.soundId]);
  }}
  function paint(){
    const shown=ground?[ground.state().p1,ground.state().p2]:cast;const areas=second?firstAreas(shown):[];if(second){enemyArea=(ground?ground.opponentArea():c.body(cast[1]))??enemyArea;areas[1]=enemyArea;}
    ctx.clearRect(0,0,800,600);ctx.save();ctx.translate(ground?.shakeX()??0,ground?.shakeY()??introShake?.shiftY()??0);if(ground?.cinematic?.())ground.drawBack(ctx);paintStagePlanes(ctx,{mapVisible:!ground?.cinematic?.(),camera:ground?.camera()??camera.camera,layers,mapBottom:stage.bottom,actorAreas:areas,drawActors(world){
      if(ground){ground.draw(world);return;}
      for(const a of cast){
        if(a.id===c.id){if(!c.draw(world,{...a,child:a.actionState===60?0:a.child}))throw Error("Missing candidate root frame");continue;}
        const intro=a.actionState===60,im=intro?poses.images[a.id]:resources.p1.walk.images[a.id];
        const cell=intro?findOriginalIntroActorRow(poses,a.id,a.frame):findOriginalWalkCell(resources.p1.walk,a.id,"stand",a.child);
        world.drawImage(im,cell.sx,cell.sy,cell.sw,cell.sh,a.x+cell.x,a.y+cell.y,cell.width,cell.height);
      }
    }});
    if(oppositeSixth&&!ground)introShake.shine(ctx,0);
    ground?.beforeHud(ctx);
    const s=flow.readStockFirstRoundIntro(openingState);if(s.opening)openingPaint=opening.paint(s.opening)??openingPaint;
    if(showHud)hudProof=drawHud(ctx,{tick:tick+(ground?.state().tick??0),p1:ground?.state().p1??cast[0],p2:ground?.state().p2??cast[1],clock});
    ground?.afterHud(ctx);drawTransition(transition.overlay);ground?.overlay();ctx.restore();
  }
  const loop=createNativeLoop({onWorldStep(world){
    if(disposed||parked)return;
    if(active){
      const priorRound=(opposite||oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth)?clock.snapshot().round:null;
      ground.step(input.sample()[0],world);
      if((opposite||oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth)&&clock.snapshot().round!==priorRound)input.reset();
      const exit=ground.claim();if(exit){active=false;parked=true;touch.setEnabled(false);controls.hidden=true;onArcadeResult(exit,ground.read().score);return;}
      if(ground.reason()){active=false;parked=true;touch.setEnabled(false);controls.hidden=true;onArcadeCombatBoundary(ground.reason());}
      return;
    }
    if(finished)return;
    const t=flow.advanceStockLoadingToBattleTransition(transition,{stageCallback:true,stageFps:60});transition=t.state;
    if(t.events.some(e=>e.type==="intro-transition-complete"))apply(flow.completeStockFirstRoundIntroTransition(openingState));
    camera=stepStockSettlementCamera(camera,{p1:cast[0],p2:cast[1]});
    if(flow.readStockFirstRoundIntro(openingState).opening){
      apply(flow.advanceStockFirstRoundIntroUi(openingState,{callback:"round-number"}));
      if(world.animation)apply(flow.advanceStockFirstRoundIntroUi(openingState,{callback:"round-ui"}));
    }
    const anim=clock.tick({starting:true,actionEnabled:false}).animation;tick++;let idle;
    introShake?.advance(anim);
    for(let i=0;i<cast.length;i++){
      const a=cast[i];Object.assign(a,resolveStagePosition(a,{stage}));
      if(!anim)continue;
      if(a.actionState===60){
        a.frame++;
        // The real original Full-Hollow root F989 calls shake(0,6,1000).
        // Reuse the source EffectCtrl oscillator; the next animation callback
        // advances it, just as the already signed transformation does.
        if(introShake&&i===1&&a.id===ICHIGO_XUHUA_SOURCE.id&&a.frame===ICHIGO_XUHUA_SOURCE.opening.shake){
          introShake.startShake(6,1000);events.push({type:"intro-shake",id:a.id,frame:a.frame,x:0,y:6,ms:1000});
        }
        const end=introEnd;
        if(nowSeat!==i+1||!Number.isInteger(end))throw Error("Original intro callback owner lost");
        if(a.frame===end){a.actionState=0;a.frame=1;a.child=3;nowSeat=null;introEnd=null;
          idle={type:"intro-idle",id:a.id,seat:i+1,sourceFrame:end,drained:true,idleChildFrame:3};events.push(idle);
        }else actorSound(a);
      }else a.child=a.child%a.limit+1;
    }
    apply(flow.advanceStockFirstRoundIntroController(openingState,{worldRan:true,actors:cast,introIdle:idle}));
    if(flow.readStockFirstRoundIntro(openingState).opened)finished=true;
  },onPaint(){if(disposed)return;paint();if(parked){loop.pause();return;}
    if(finished&&!active){
      if(oppositeEighth&&!isStockArcadeAizenEighthStage(mission)||oppositeSeventh&&!isStockArcadeYinSeventhStage(mission)||oppositeSixth&&!isStockArcadeToushirouSixthStage(mission)||oppositeFifth&&!isStockArcadeFullHollowFifthStage(mission)||oppositeFourth&&!isStockArcadeKenpachiFourthStage(mission)){parked=true;loop.pause();onArcadeRoundOpen(false);return;}
      ground=(opposite||oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth?createArcadeBleachSecondGround:bleach?createArcadeBleachGround:createArcadeCandidateGround)({resources,receipts:loadingReceipts,cast,camera:camera.camera,clock,controls,context:audioContext,getSfxGain,playBuffer:audio,playCandidateBuffer:candidateBuffer,isCandidateVoiceBusy:()=>!!activeVoice,koPack,resultPack,winnerArt,effect1,effect2,createFx});
      if(!ground){parked=true;loop.pause();onArcadeRoundOpen(false);return;}
      // This route temporarily exposes/hides buttons on a shared, same-document
      // controls tree. Preserve their inherited visibility for the next real mode.
      priorTouchVisibility=[...controls.querySelectorAll("[data-key]")].map(b=>[b,b.hidden]);
      const villageBisha=!second&&!bleach&&mission.p2.fighter==="sakura";
      if(bleach||villageBisha){
        superButton=controls.ownerDocument.createElement("button");superButton.type="button";superButton.dataset.key="KeyI";
        superButton.textContent="必";superButton.setAttribute("aria-label","一号必杀 I");controls.querySelector('.p1 [data-key="KeyU"]').after(superButton);
      }
      active=true;controls.hidden=false;touch=bindSampledTouchControls(controls,{enabled:()=>active,bufferTaps:false});
      input=bindLocalDuelInput(window,{touch,enabled:()=>active,allowP2:false,p1Assist:true,p1Skill:true,p1Super:bleach||villageBisha,dashSeat:"p1"});
      for(const b of controls.querySelectorAll('[data-key^="Arrow"],[data-key^="Numpad"]'))b.hidden=true;
      for(const b of controls.querySelectorAll('.p1 [data-key]'))b.hidden=false;
      if(opposite||oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth||bleach||rooftop||waterfall||uchiha||hotSprings||fiveKage||madara||!second&&!bleach){window.addEventListener("keydown",ground.unlock,{signal:owner.signal});controls.addEventListener("pointerdown",ground.unlock,{signal:owner.signal});}
      touch.setEnabled(true);canvas.dataset.matchStage=oppositeEighth?"arcade-bleach-eighth-active":oppositeSeventh?"arcade-bleach-seventh-active":oppositeSixth?"arcade-bleach-sixth-active":oppositeFifth?"arcade-bleach-fifth-active":oppositeFourth?"arcade-bleach-fourth-active":oppositeThird?"arcade-bleach-third-active":opposite?"arcade-bleach-second-active":bleach?"arcade-bleach-first-active":madara?"arcade-madara-active":fiveKage?"arcade-five-kage-active":hotSprings?"arcade-hot-springs-active":uchiha?"arcade-uchiha-active":waterfall?"arcade-waterfall-active":rooftop?"arcade-rooftop-active":second?"arcade-forest-active":"arcade-candidate-active";onArcadeRoundOpen(true);
    }
  },onResetInput:()=>input?.reset()});
  function dispose(){if(disposed)return;disposed=true;loop.pause();owner.abort();ground?.dispose();input?.teardown();touch?.teardown();superButton?.remove();for(const [button,hidden] of priorTouchVisibility??[])button.hidden=hidden;if(controls)controls.hidden=true;for(const v of voices){try{v.stop();}catch{}}resources.dispose();}
  paint();const build=completeStockArcadeStageBuild({resources,loadingReceipts,transfer,buildRequest,gameBuilt:true,fightTime});
  if(!build)return false;
  clock=build.clock;transition=build.transfer;onBuilt();
  chosen=Math.random()>bgm[1].rate?bgm[2]:bgm[1];audio(getOriginalFightBgmBuffer(chosen),true);
  const read=()=>{const live=ground?.state();return Object.freeze({
    clockOrigin:build.clockOrigin,clockHandoff:build.clockHandoff,clockSnapshot:Object.freeze(clock.snapshot()),
    clockWorld:live?Object.freeze({tick:live.outerTick,animation:live.animation===true}):null,loading:loadingReceipts.map(r=>({id:r.id,seat:r.seat,scope:r.scope})),assistOwners:oppositeEighth?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyYin&&resources.kon.actor!==resources.enemyYin.actor}):oppositeSeventh?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyGrimmjow&&resources.kon.actor!==resources.enemyGrimmjow.actor}):oppositeSixth?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyKenpachi&&resources.kon.actor!==resources.enemyKenpachi.actor}):oppositeFifth?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyOrihime&&resources.kon.actor!==resources.enemyOrihime.actor}):oppositeFourth?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyYachiru&&resources.kon.actor!==resources.enemyYachiru.actor}):oppositeThird?Object.freeze({p1:loadingReceipts[2].id,p2:loadingReceipts[3].id,independent:resources.kon!==resources.enemyUryuu&&resources.kon.actor!==resources.enemyUryuu.actor}):null,sameIdKonIndependent:opposite&&["actor","audio","effects","buff"].every(k=>resources.kon[k]!==resources.enemyKon[k]),id:c.id,map:map.scene,index:mission.index,attackRate:mission.attackRate,hpRate:mission.hpRate,cast:cast.map(a=>({hp:a.hp,hpMax:a.hpMax,id:a.id,x:a.x,y:a.y,frame:a.frame,child:a.child,actionState:a.actionState})),events:events.map(e=>({...e})),
    seat:nowSeat,clock:clock.snapshot().displayTime,music:chosen.id,focus:openingState.focusSeat,hud:!!hudProof,opening:!!openingPaint,finished,playable:active,ground:ground?.read()??null});};
  publishStockEvidenceGeneration(window,oppositeEighth?"bvnStockBleachEighthIntro":oppositeSeventh?"bvnStockBleachSeventhIntro":oppositeSixth?"bvnStockBleachSixthIntro":oppositeFifth?"bvnStockBleachFifthIntro":oppositeFourth?"bvnStockBleachFourthIntro":oppositeThird?"bvnStockBleachThirdIntro":opposite?"bvnStockBleachSecondIntro":bleach?"bvnStockBleachFirstIntro":madara?"bvnStockMadaraIntro":fiveKage?"bvnStockFiveKageIntro":hotSprings?"bvnStockHotSpringsIntro":uchiha?"bvnStockUchihaIntro":waterfall?"bvnStockWaterfallIntro":rooftop?"bvnStockRooftopIntro":second?"bvnStockForestIntro":"bvnStockCandidateIntro",read);onArcadeStageBuilt(dispose);paint();loop.resume();
  document.addEventListener("visibilitychange",()=>{if(!disposed&&!parked){if(document.hidden)loop.pause();else loop.resume();}},{signal:owner.signal});
  return true;
}
