import {isContinuedStockOppositeThirdStage,isContinuedStockOppositeSecondStage,isContinuedStockForest,isContinuedStockRooftop,isContinuedStockWaterfall,isContinuedStockUchiha,isContinuedStockHotSprings,isContinuedStockFiveKage,isContinuedStockMadara,resumeConfirmedForestChoice} from "./stock-arcade-continue-host.mjs";
// SINGLE ACRADE resets the mission, shows #450, and only then constructs P1's selector.
// The mission itself is initialized by P1's assist-F13 callback, never by a menu tap.
import {isStockArcadeOppositeWinnerSecondStage,isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {createHomeArcadeWinner} from "./stock-home-arcade-winner.mjs";
import {createHomeArcadeContinue} from "./stock-home-arcade-continue.mjs";
import {createStockArcadeFinalResult,mountStockArcadeFinalResult} from "./stock-arcade-final-result.mjs";
import {loadOriginalCongratulationsZipMedia,createStockCongratulationsMusic} from "./original-stock-congratulations-media.mjs";
import {createStockCharacterSelectAudio} from "./stock-character-select-audio.mjs";
import {loadOriginalArcadeTutorial} from "./original-stock-arcade-tutorial.mjs";
import {createStockArcadeTutorial} from "./stock-arcade-tutorial-preview.mjs";
import {loadOriginalArcadeMission,createStockSingleArcade,isStockArcadeNarutoFirstStage,isStockArcadeCandidateFirstStage,isStockArcadeBleachFirstStage,noteStockArcadeResult} from "./stock-arcade-mission.mjs";
import {isStockArcadeSeriesExit,readCompletedArcadeSeriesClock} from "./stock-rematch-time-result-runtime.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {loadStockFighterLife} from "./stock-fighter-life.mjs";
import {representativeArcadeProfile,createRepresentativeMissionDraw} from "./stock-arcade-representative-profile.mjs";
import {loadStockCpuLevel} from "./stock-cpu-level-pref.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
export function createStockHomeArcadeRoute({canvas,ctx,notice,returnTitle,returnLogo,getBattle,getMusicGain,getSfxGain}){
  let pending=null,prepared=null,closed=false,loading=null,loadingPending=null;
  function prepare(){
    if(closed)return Promise.resolve(false);
    if(prepared)return Promise.resolve(true);
    if(pending)return pending;
    if(!loading&&!loadingPending)loadingPending=import("./original-training-loading-boundary.mjs").then(m=>m.loadOriginalTrainingLoadingBoundary(ctx,{arcade:true})).then(l=>{
      if(closed)l?.dispose();else loading=l;
    }).catch(()=>{}).finally(()=>loadingPending=null);
    pending=Promise.all([loadOriginalArcadeTutorial(),loadOriginalArcadeMission(),loadingPending]).then(([pack,catalog])=>{
      if(pack&&catalog&&loading&&!closed)prepared={pack,catalog};else pack?.dispose();
      return !!prepared;
    }).catch(()=>false).finally(()=>pending=null);
    return pending;
  }
  function open({titleAudio,selectionAudio,selector,chrome,contents,assist,maps,onBuiltBeforeAudio}){
    if(!prepared||closed||!selectionAudio||!assist)return null;
    const {pack,catalog}=prepared;prepared=null;
    const owner=new AbortController(),{signal}=owner,held=new Set();let releaseBattle=null,board=null,mission=null,loaded=null,series=null,seriesClock=null,button=null,finalScreen=null,finalMusic=null,phase="tutorial",skipPointer=null;
    const tutorial=createStockArcadeTutorial(pack,{audio:titleAudio}),post=createHomeArcadeContinue({canvas,getMusicGain,getSfxGain});
    const winner=createHomeArcadeWinner({canvas,ctx,chrome,contents,assist,loading,getContext:()=>post.audioContext,getMusicGain,getSfxGain,notice,boundary,returnTitle,
      missionRandomFor:m=>representative&&representative.comicType===m.comicType?createRepresentativeMissionDraw(catalog,representative,m.index+1):undefined,
      onSecondStage(args){
        const host=getBattle?.()?.fresh?.();if(!host)return false;repeatBattle?.dispose();repeatBattle=host;host.unlock?.();
        return openForest(args,host);
      },onPhase(p,m){phase=p;mission=m;if(p==="next-loading")loaded=null;}});
    let selectedAudio=selectionAudio,laneLoading=loading,repeatBattle=null,nextAudio=null;
    let representativeSelected=false,representative=null;
    function openForest(args,host){
      const {resources}=args,receipts=args.receipts??args.loadingReceipts;
      if(isStockArcadeOppositeWinnerSixthStage(resources.mission)||isStockArcadeOppositeWinnerSeventhStage(resources.mission)||isStockArcadeOppositeWinnerEighthStage(resources.mission)){
        const eighth=isStockArcadeOppositeWinnerEighthStage(resources.mission),seventh=isStockArcadeOppositeWinnerSeventhStage(resources.mission),label=eighth?"bleach-eighth":seventh?"bleach-seventh":"bleach-sixth",stageName=eighth?"双殛第八关":seventh?"瀞灵廷第七关":"双殛第六关";
        return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase=label+"-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:resources.mission.hpRate,enemyAttackRate:resources.mission.attackRate});notice(stageName+"：鸣人与"+loading.catalog.fighterModel[resources.mission.p2.fighter].name+"登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(active){phase=active?label+"-active":label+"-round-boundary";if(active)notice(stageName+"：普通移动与攻击有限接入。");else boundary(stageName+"已真实登场，实战尚未接入；对手未重抽。");},
          onArcadeCombatBoundary(reason){phase=label+"-combat-boundary";boundary(stageName+"：当前源动作尚未接入（"+reason+"），对手未重抽。");}});
      }
      if(isStockArcadeOppositeWinnerFifthStage(resources.mission)){
        return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase="bleach-fifth-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:resources.mission.hpRate,enemyAttackRate:resources.mission.attackRate});notice("尸魂界通道第五关：鸣人与完全虚化一护登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(active){phase=active?"bleach-fifth-active":"bleach-fifth-round-boundary";if(active)notice("尸魂界通道第五关：普通移动与攻击有限接入。");else boundary("尸魂界通道第五关已真实登场，实战尚未接入；对手未重抽。");},
          onArcadeCombatBoundary(reason){phase="bleach-fifth-combat-boundary";boundary("尸魂界通道第五关：当前源动作尚未接入（"+reason+"），对手未重抽。");}});
      }
      if(isStockArcadeOppositeWinnerFourthStage(resources.mission)){
        return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase="bleach-fourth-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:resources.mission.hpRate,enemyAttackRate:resources.mission.attackRate});notice("走廊第四关：鸣人与"+loading.catalog.fighterModel[resources.mission.p2.fighter].name+"登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(active){phase=active?"bleach-fourth-active":"bleach-fourth-round-boundary";if(active)notice("走廊第四关：普通移动与攻击有限接入。");else boundary("走廊第四关已真实登场，实战尚未接入；对手未重抽。");},
          onArcadeCombatBoundary(reason){phase="bleach-fourth-combat-boundary";boundary("走廊第四关：当前源动作尚未接入（"+reason+"），对手未重抽。");}});
      }
      if(isStockArcadeOppositeWinnerThirdStage(resources.mission)){
        if(resources.mission.p2.fighter!=="ichigo_wanjie")return false;
        return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase="bleach-third-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:resources.mission.hpRate,enemyAttackRate:resources.mission.attackRate});notice("流魂街第三关：鸣人与黑崎一护卍解登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(active){phase=active?"bleach-third-active":"bleach-third-round-boundary";if(active)notice("流魂街第三关：普通移动与攻击有限接入。");else boundary("流魂街第三关已真实登场，实战尚未接入；对手未重抽。");},
          onArcadeCombatBoundary(reason){phase="bleach-third-combat-boundary";boundary("流魂街第三关：当前源动作尚未接入（"+reason+"），对手未重抽。");}});
      }
      if(isStockArcadeOppositeWinnerSecondStage(resources.mission)){
        if(resources.mission.p2.fighter!=="renji")return false;
        return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase="bleach-second-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:resources.mission.hpRate,enemyAttackRate:resources.mission.attackRate});notice("现世第二关：鸣人与恋次登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(active){phase=active?"bleach-second-active":"bleach-second-round-boundary";if(active)notice("现世第二关：普通移动与攻击有限接入。");else boundary("本关已真实登场，实战尚未接入；对手未重抽。");},
          onArcadeCombatBoundary(reason){phase="bleach-second-combat-boundary";boundary("现世第二关：当前源动作尚未接入（"+reason+"），对手未重抽。");}});
      }
      const rooftop=resources.mission.index===2,waterfall=resources.mission.index===3,uchiha=resources.mission.index===4,hotSprings=resources.mission.index===5,fiveKage=resources.mission.index===6,madara=resources.mission.index===7,stageName=madara?"最终森林第八关":fiveKage?"水影村第七关":hotSprings?"温泉第六关":uchiha?"宇智波村第五关":waterfall?"瀑布第四关":rooftop?"楼顶第三关":"森林第二关";
      return host.open({...args,loadingReceipts:receipts,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
          onBuilt(){args.onBuilt();phase=madara?"eighth-stage-intro":fiveKage?"seventh-stage-intro":hotSprings?"sixth-stage-intro":uchiha?"fifth-stage-intro":waterfall?"fourth-stage-intro":rooftop?"third-stage-intro":"second-stage-intro";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],floorCount:resources.map.stage.floors.length,hpRate:mission.hpRate,enemyAttackRate:mission.attackRate});
            notice(stageName+"："+loading.catalog.fighterModel[mission.p2.fighter].name+"登场。");},
          onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,onArcadeRoundOpen(playable){if(playable){phase=madara?"madara-active":fiveKage?"five-kage-active":hotSprings?"hot-springs-active":uchiha?"uchiha-active":waterfall?"waterfall-active":rooftop?"rooftop-active":"forest-active";notice(stageName+(madara?"：A、D 移动，J 普攻，S 防御。":waterfall||uchiha||hotSprings||fiveKage?"：A、D 移动，K 跳跃，J 普攻，S 防御。":"：A、D 移动，J 普攻，U 地面招1，S 防御。"));}else{phase=madara?"eighth-round-open-boundary":fiveKage?"seventh-round-open-boundary":hotSprings?"sixth-round-open-boundary":uchiha?"fifth-round-open-boundary":waterfall?"fourth-round-open-boundary":rooftop?"third-round-open-boundary":"second-round-open-boundary";boundary(stageName+"已登场；当前难度或战斗素材未就绪，未更换对手。");}},
          onArcadeCombatBoundary(reason){
            const label=({"player-action":"跳跃、方向技或援助","direction-j-catch":"方向抓取判定","direction-u-catch":"方向技能抓取判定","guard-break-or-chip":"破防或致死削血","guard-follow":"防御后的其他动作","catch1":"电脑抓取1","catch2":"电脑抓取2","ichigo-j3":"一护的第三段普通攻击","ichigo-ground-u-contact":"该角色当前的月牙天冲受击","ground-u-fly-follow":"月牙天冲击飞后的追击","follow-j":"对手的连击","forest-fatal":"击倒结算","forest-time-over":"时间到结算","forest-platform-edge":"离开平台后的空中动作","trade":"双方同时命中","dash":"冲刺","defense":"防御","jump":"跳跃","jump-down":"跳下平台"})[reason];
            phase=madara?"madara-combat-boundary":fiveKage?"five-kage-combat-boundary":hotSprings?"hot-springs-combat-boundary":uchiha?"uchiha-combat-boundary":waterfall?"waterfall-combat-boundary":rooftop?"rooftop-combat-boundary":"forest-combat-boundary";boundary(stageName+"："+(label?label:"当前动作")+"尚未接入，已暂停。对手未重抽。");}
        });
    }
    function unlockAudio(){post.unlock();void selectedAudio.unlock();void laneLoading?.audio.unlock();(repeatBattle??getBattle?.())?.unlock();}
    // Original UI gestures precede the F124 reselect callback. Reserve the new selector voice here.
    const wakeNext=e=>{if(e.isTrusted&&phase==="continue")void nextAudio?.unlock();};
    window.addEventListener("keydown",wakeNext,{signal,capture:true});
    canvas.addEventListener("pointerdown",wakeNext,{signal,capture:true});
    function boundary(text,{logo=false}={}){
      notice(text);button=document.createElement("button");button.type="button";button.className="preview-map-confirm";button.textContent=logo?"返回":"返回标题";
      button.addEventListener("click",e=>{if(e.isTrusted)(logo?returnLogo:returnTitle)();},{signal});document.getElementById("asset-status").insertAdjacentElement("afterend",button);
    }
    function finish(){
      loop.pause();tutorial.dispose();titleAudio.destroy();
      if(tutorial.state.failed){phase="unavailable";boundary("闯关教程素材未通过校验，未进入选人。");return;}
      startSelect(null);
    }
    function onArcadeResult(receipt,score){
            if(!isStockArcadeSeriesExit(receipt,mission))return;
            const activeMission=mission,clock=readCompletedArcadeSeriesClock(receipt,activeMission);
            if(!clock){phase="clock-unavailable";boundary("闯关原时钟凭据失效，未进入下一关。");return;}
            seriesClock=Object.freeze({sourceIndex:activeMission.index,receipt:Object.freeze({...receipt}),clock:Object.freeze(clock.snapshot())});
            // GameCtrl.fightFinish dispatches CongratulateState, not WinnerState,
            // on the final stage. A project-owned page preserves the real score.
            const finalResult=receipt.winner===1&&activeMission.index===activeMission.stageCount-1
              ?createStockArcadeFinalResult({mission:activeMission,receipt,score}):null;
            mission=finalResult?.mission??noteStockArcadeResult(mission,{winner:receipt.winner,score});
            series=Object.freeze({...receipt});phase=mission.phase;
            if(mission.phase==="congratulations"){
              phase="congratulations-loading";
              queueMicrotask(async()=>{if(!signal.aborted){releaseBattle?.();releaseBattle=null;
                // Only the signed opposite-faction final stage takes this original ZIP BGM.
                // Its dedicated owner survives the real Back→Logo→Menu transition.
                if(finalResult&&isStockArcadeOppositeWinnerEighthStage(activeMission)){
                  const media=await loadOriginalCongratulationsZipMedia({signal});
                  if(!signal.aborted&&media)finalMusic=createStockCongratulationsMusic(media,{musicGain:getMusicGain()});
                  media?.dispose();
                }
                if(signal.aborted)return;
                finalScreen=finalResult&&mountStockArcadeFinalResult({canvas,result:finalResult,onBack:()=>{if(!signal.aborted){const carry=finalMusic;finalMusic=null;returnLogo(carry);}}});
                if(finalScreen){phase="congratulations";if(finalMusic){finalMusic.start();void finalMusic.unlock();}notice("全部关卡已通过，最终分数 "+mission.score+"。项目自有结算界面，原通关画面与帧音尚未恢复。");}
                else{phase="congratulations-unavailable";boundary("已真实通关，最终分数 "+mission.score+"；项目结算画面未成功构建。",{logo:true});}
              }});
              return;
            }
            if(receipt.winner===1){
              phase="winner-loading";notice("正在载入胜利画面。");
              queueMicrotask(async()=>{
                if(signal.aborted)return;
                const stopPreviousBgm=()=>{releaseBattle?.();releaseBattle=null;};
                const shown=await winner.enter({receipt,mission:activeMission,score,stopPreviousBgm});
                if(signal.aborted)return;
                if(shown){phase="winner";notice((maps?.maps.find(m=>m.id===activeMission.map)?.name??activeMission.map)+"第"+(activeMission.index+1)+"关胜利。");}else{stopPreviousBgm();phase="winner-unavailable";boundary("胜利画面未通过校验，未进入下一关。");}
              });return;
            }
            nextAudio=createStockCharacterSelectAudio(contents.audio);
            nextAudio.setMusicGain(getMusicGain());nextAudio.setSfxGain(getSfxGain());
            phase="continue-loading";notice("正在载入续关画面。");
            // Let the last original F26 paint finish before retiring its textures/music.
            queueMicrotask(async()=>{
              if(signal.aborted)return;releaseBattle?.();releaseBattle=null;
              const shown=await post.enter({receipt,mission:activeMission,score,onSelect:startSelect,
                onGameOver(s){mission=s;phase="game-over";notice("游戏结束。");},
                onLogo(){if(!signal.aborted)returnLogo();}});
              if(signal.aborted)return;
              if(shown){phase="continue";notice("是否续关？选择 YES 或 NO。");}
              else{phase="continue-unavailable";boundary("续关画面未通过校验，未进入重选。");}
            });
          }
    function startSelect(reselect){
      if(reselect){
        post.close();board?.dispose();selectedAudio=nextAudio;nextAudio=null;laneLoading=loading?{...loading,audio:loading.freshAudio()}:null;
        repeatBattle?.dispose();repeatBattle=getBattle?.()?.fresh?.()??null;mission=reselect;series=null;loaded=null;
      }
      phase=reselect?"reselect":"select";notice(reselect?"续关：重新选择角色与援助。":"请选择角色与援助。");
      // Prior to initialization, signed first-stage player/assist combinations
      // alone may start a new bounded run. Continue retains original selection
      // (including a different faction) and the existing once-drawn boundary.
      const mayNaruto=!reselect||reselect.index<=2;
      const mayPlay=({stage,seat,id,fighters})=>seat===1&&(stage==="fighter"
        ?id==="ichigo"||id==="naruto"&&mayNaruto
        :stage==="assist"&&id==="kon"&&(fighters?.[0]==="ichigo"||fighters?.[0]==="naruto"&&mayNaruto));
      const summary="单人首关有限接入：一护＋魂、鸣人＋魂；原版完整随机池尚未全部接入。"+
        (reselect?" 续关保留原合法选择及阵营；鸣人第二关恋次、第三关卍解一护有限支持。":" 未接入主角/援助不可确认、无关卡抽取。");
      const profileGuide={get:()=>representativeSelected,set:value=>{representativeSelected=value===true;},
        description:"P0原池固定代表对手（非原版随机）。已有受控路线实测参数：生命50%、COM1，一护30秒、鸣人60秒。保持当前OPTION及原CPU随机/难度；未接技能、电脑动作、后段败北等可能停止。续关所选阵营重用对应路线；非代表组合切回原版随机。",
        lines:["ichigo","naruto"].map((p1,comicType)=>({hero:contents.grid.slots.find(t=>t.id===p1)?.name??p1,
          opponents:representativeArcadeProfile(true,{comicType,p1,assist:"kon"}).opponents.map(id=>loading.catalog.fighterModel[id]?.name??id)}))};
      board=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,audio:selectedAudio,mode:20,enableStockRandom:true,
        loading:laneLoading,canConfirmSelection:reselect?()=>true:mayPlay,arcadeGuide:{summary,mayPlay,reselect:!!reselect,profile:profileGuide},onTrustedSelect:unlockAudio,
        onUnsupportedSelection(){notice("此项实战尚未接入，可浏览原目录；未抽取关卡。");},
        onArcadeLoading(resources,receipts){
          if(!resources){phase="loading-failed";boundary("首关加载未通过校验，未进入战斗。");return;}
          phase="loaded-boundary";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],
            floorCount:resources.map.stage.floors.length,hpRate:mission.hpRate,enemyAttackRate:mission.attackRate});
          if(isStockArcadeBleachFirstStage(mission)){
            const host=reselect?repeatBattle:getBattle?.();
            if(!host){phase="bleach-first-loaded";boundary("斩魂刀冢首关六项原素材已加载；登场组件未就绪，未更换对手。");return;}
            phase="to-intro";return {...host,open(args){return host.open({...args,life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext,
              onBuilt(){args.onBuilt();phase="bleach-first-intro";notice("斩魂刀冢首关：鸣人登场。");},
              onArcadeStageBuilt(fn){releaseBattle=fn;},onArcadeResult,
              onArcadeRoundOpen(active){phase=active?"bleach-first-active":"bleach-first-round-boundary";if(active)notice("斩魂刀冢首关：A、D 移动，J 普攻；仅已验证动作。");else boundary("斩魂刀冢本关实战尚未接入，未更换对手。");},
              onArcadeCombatBoundary(reason){phase="bleach-first-combat-boundary";boundary("斩魂刀冢首关：当前源动作尚未接入（"+reason+"），对手未重抽。");}});}};
          }
          const candidate=isStockArcadeCandidateFirstStage(mission),host=reselect?repeatBattle:getBattle?.();
          if(isContinuedStockOppositeSecondStage(mission)||isContinuedStockOppositeThirdStage(mission)){
            const third=isContinuedStockOppositeThirdStage(mission);
            if(!host||mission.p2.fighter!==(third?"ichigo_wanjie":"renji")){phase="next-stage-boundary";const id=mission.p2.fighter,name=loading.catalog.fighterModel[id]?.name??id;
              boundary((third?"流魂街第三关":"现世第二关")+"已抽到"+name+"，六项素材已签加载；当前实战未接入，未替换角色。");return;}
            return {...host,open:args=>openForest(args,host)};
          }
          if((isContinuedStockForest(mission)||isContinuedStockRooftop(mission)||isContinuedStockWaterfall(mission)||isContinuedStockUchiha(mission)||isContinuedStockHotSprings(mission)||isContinuedStockFiveKage(mission)||isContinuedStockMadara(mission))&&host)return {...host,open:args=>openForest(args,host)};
          if(candidate&&!host){phase="candidate-loaded";boundary("首关角色素材已载入，登场组件未就绪，未进入实战。");return;}
          if(host){phase="to-intro";return {...host,open(args){return host.open({...args,...(candidate?{life:loadStockFighterLife(()=>globalThis.localStorage),audioContext:post.audioContext}:{}),onBuilt(){
            args.onBuilt();phase=candidate?"candidate-intro":"intro";if(candidate)notice("木叶村首关：角色登场。");
          },onArcadeStageBuilt(dispose){releaseBattle=dispose;},onArcadeResult,onArcadeCombatBoundary(reason){
            if(candidate){const name=({"player-action":"方向技或其他未接入动作","kon-contact-boundary":"援助命中后的当前状态","kon-platform-entry":"平台援助召唤","kon-round-transition":"援助存续期间的回合切换","kon-simultaneous-hit":"援助同时命中","kon-power-contact-boundary":"援助增益期间的当前招式","kon-power-ground-u-entry":"援助增益后的月牙天冲发射","village-player-dash-entry":"当前瞬步条件","village-player-dash-brake-hit":"瞬步刹车受击","village-air-action":"空中招式","village-air-j-entry":"空中斩击入口","village-air-j-contact":"空中斩击命中","village-air-j-to-u":"空中斩击后接招","village-air-hit":"空中受击","village-active-edge":"平台边缘的进行中动作","village-air-state":"当前空中状态","village-jump-entry":"当前跳跃条件","sakura-skill2-air-hit":"小樱技能对空中玩家命中","direction-j-catch":"方向抓取判定","direction-u-catch":"方向技能抓取判定","guard-break-or-chip":"破防或致死削血","guard-follow":"防御后的其他动作","catch1":"电脑抓取1","catch2":"电脑抓取2","ichigo-j3":"一护的第三段普通攻击","ichigo-ground-u-contact":"该角色当前的月牙天冲受击","ground-u-fly-follow":"月牙天冲击飞后的追击","ground-ko":"击倒结算","time-over":"时间到结算","trade":"双方同时命中","dash":"冲刺","defense":"防御"})[reason];phase="candidate-combat-boundary";boundary("木叶村首关："+(name?"尚未接入"+name:"当前动作尚未接入")+"，已暂停。对手未重抽。");return;}
            phase="combat-boundary";boundary(reason==="contact"?"首关已产生真实命中。后续战斗尚未接入。":"首关到达尚未接入的动作，已暂停。");
          },onArcadeRoundOpen(active){
            if(candidate&&active){phase="candidate-active";notice("木叶村首关：A / D 移动，J 普通攻击，U 地面招1，S 防御；当前仅接入已验证动作。");return;}
            if(candidate){phase="candidate-intro-boundary";boundary("木叶村首关："+contents.grid.slots.find(r=>r.id===mission.p2.fighter).name+"已登场。原版回合开场已结束，该角色实战尚未接入。");return;}
            if(active){phase="active";notice("木叶村首关：可移动、普通攻击，先赢两回合获胜。");return;}
            phase="round-open-boundary";boundary("木叶村首关登场结束，尚未接入本关实战操作。");
          }});}};}
          boundary("木叶村首关已载入：黑崎·一护与魂对阵漩涡·鸣人与佐井。该关实战尚未接入。");
        },onArcadeChoice(choice){
          const pick={...choice,aiLevel:loadStockCpuLevel(()=>globalThis.localStorage),keyMode:1};
          representative=representativeArcadeProfile(representativeSelected,pick);
          if(representativeSelected&&!representative)representativeSelected=false;
          const draw=representative?createRepresentativeMissionDraw(catalog,representative,reselect?.index??0):undefined;
          mission=reselect?resumeConfirmedForestChoice(reselect,pick,draw):createStockSingleArcade(catalog,pick,draw);phase="mission-boundary";
          if(!mission){phase="loading-failed";boundary("续关选人无效，未重新抽取。");return;}
          if(isContinuedStockOppositeThirdStage(mission)||isContinuedStockOppositeSecondStage(mission)||isContinuedStockForest(mission)||isContinuedStockRooftop(mission)||isContinuedStockWaterfall(mission)||isContinuedStockUchiha(mission)||isContinuedStockHotSprings(mission)||isContinuedStockFiveKage(mission)||isContinuedStockMadara(mission)||isStockArcadeNarutoFirstStage(mission)||isStockArcadeCandidateFirstStage(mission)||isStockArcadeBleachFirstStage(mission)){
            if(laneLoading){post.prepare();winner.prepare(mission);phase="loading";return mission;}
            phase="loading-failed";boundary("首关加载画面未通过校验，未进入战斗。");return;
          }
          const name=(grid,id)=>grid.slots.find(t=>t.id===id)?.name??id;
          boundary((mission.index===0?"首关":"第"+(mission.index+1)+"关")+"已按原版抽取："+name(contents.grid,mission.p2.fighter)+"，援助"+name(assist.contents.grid,mission.p2.assister)+"，地图"+(maps.maps.find(m=>m.id===mission.map)?.name??mission.map)+"。该关实战尚未接入。");
        }});
    }
    const loop=createNativeLoop({onWorldStep({animation}){
      if(!animation||phase!=="tutorial")return;
      for(const k of held)tutorial.key(k,performance.now());
      if(tutorial.step())tutorial.draw(ctx);
      if(tutorial.state.failed||tutorial.state.complete)finish();
    },onPaint(){},onResetInput(){held.clear();skipPointer=null;}});
    const coords=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*600/r.height];};
    const hit=([x,y])=>{const [l,t,w,h]=pack.layout.skipHitRect;return x>=l&&x<l+w&&y>=t&&y<t+h;};
    canvas.addEventListener("pointerdown",e=>{if(phase==="tutorial"&&e.isTrusted)skipPointer=hit(coords(e))?e.pointerId:null;},{signal});
    canvas.addEventListener("pointercancel",()=>skipPointer=null,{signal});
    canvas.addEventListener("pointerup",e=>{if(phase==="tutorial"&&e.isTrusted&&e.pointerId===skipPointer){void selectionAudio.unlock();tutorial.tap(...coords(e),performance.now());}skipPointer=null;},{signal});
    window.addEventListener("keydown",e=>{if(phase==="tutorial"&&e.isTrusted&&!e.altKey&&!e.ctrlKey&&!e.metaKey){held.add(e.code);void selectionAudio.unlock();}},{signal});
    window.addEventListener("keyup",e=>held.delete(e.code),{signal});
    window.addEventListener("blur",()=>{held.clear();skipPointer=null;},{signal});
    document.addEventListener("visibilitychange",()=>{if(phase==="tutorial"){if(document.hidden)loop.pause();else loop.resume();}},{signal});
    tutorial.draw(ctx);onBuiltBeforeAudio();canvas.setAttribute("aria-label","BVN 3.3 闯关操作教程");
    publishStockEvidenceGeneration(window,"bvnStockArcadeEvidence",()=>Object.freeze({mode:20,phase,frame:tutorial.state.frame,skipping:tutorial.state.skipping,loaded,series,seriesClock,continue:post.read(),winner:winner.read(),
      profile:representative?Object.freeze({kind:"representative",comicType:representative.comicType}):null,profileSelected:representativeSelected,finalResult:finalScreen?.read()??null,mission:mission?Object.freeze({p1:mission.p1,p2:mission.p2,map:mission.map,enemyPool:mission.enemyPool,index:mission.index,aiLevel:mission.aiLevel,score:mission.score}):null}));
    if(!document.hidden)loop.resume();
    return Object.freeze({dispose(){owner.abort();finalScreen?.dispose();finalMusic?.dispose();winner.dispose();post.dispose();nextAudio?.destroy();button?.remove();releaseBattle?.();repeatBattle?.dispose();loop.pause();tutorial.dispose();board?.dispose();titleAudio.destroy();}});
  }
  return Object.freeze({prepare,open,get loading(){return !!pending;},dispose(){closed=true;prepared?.pack.dispose();prepared=null;loading?.dispose();loading=null;}});
}
