// Native WinnerState and LoadingState share the actually unlocked ARC1 user session.
import {isStockArcadeOppositeWinnerSecondStage,isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage,isStockArcadeNarutoResultStage} from "./stock-arcade-winner-flow.mjs";
import {loadOriginalArcadeWinner} from "./original-arcade-winner.mjs";
import {loadStockArcadeNarutoWinnerMedia} from "./stock-arcade-naruto-winner-media.mjs";
import {mountStockArcadeWinner} from "./stock-arcade-winner-host.mjs";
import {loadOriginalStockPracticePause} from "./original-stock-practice-pause.mjs";
import {loadOriginalStockPracticeTitleConfirm} from "./original-stock-practice-title-confirm.mjs";
import {loadStockCpuLevel} from "./stock-cpu-level-pref.mjs";

export function createHomeArcadeWinner({canvas,ctx,chrome,contents,assist,loading,getContext,getMusicGain,getSfxGain,notice,boundary,onPhase,onSecondStage,returnTitle,missionRandomFor}){
  const owner=new AbortController(),{signal}=owner;
  let assets=null,narutoAssets=null,ui=null,loadingVoice=null,loadWitness=null,more=0,prompt=null,promptAssets=null;
  function prepare(mission){
    if(signal.aborted)return;
    if(isStockArcadeNarutoResultStage(mission))narutoAssets??=loadStockArcadeNarutoWinnerMedia({signal});
    else assets??=loadOriginalArcadeWinner({signal});
  }
  function paintNext({mission,state,boundary:stop,overlay,unavailable}){
    if(signal.aborted)return;
    const stageName="第"+({1:"二",2:"三",3:"四",4:"五",5:"六",6:"七",7:"八"}[mission.index]??(mission.index+1))+"关";
    const oppositeStop=stop?.reason==="opposite-stage-resource-unavailable";
    if(!loadWitness){
      if(!oppositeStop){const ac=getContext(),voice=ac.createBufferSource(),gain=ac.createGain();
      voice.buffer=loading.arcadeMusic;voice.loop=true;gain.gain.value=getMusicGain();
      voice.connect(gain);gain.connect(ac.destination);voice.start();
      loadingVoice=()=>{voice.stop();voice.disconnect();gain.disconnect();};}
      onPhase("next-loading",mission);notice("正在加载"+stageName+"。");
    }
    const elapsed=state.lastNow-state.entered,frame=Math.floor(elapsed*30/1000),art=loading.draw(ctx,{
      selectionChrome:chrome,contents,assistContents:assist.contents,chrome:loading.chrome,panels:loading.panels,motion:loading.motion,
      state,sourceFrame:frame%30+1,showStatus:true,elapsed});
    // LoadingState.afterBuild calls StateCtrl.transOut, same #5 F45–61 at 30Hz.
    if(overlay?.attached)loading.paintTransition(overlay);else if(!oppositeStop&&frame<=16)loading.paintTransition({direction:"outgoing",frame:45+frame});
    loadWitness=Object.freeze({completed:state.completed,total:state.total,job:state.activeJob?.id,reason:stop?.reason??null,
      frame:art?.backgroundFrame,panels:art?.panels?.map(p=>p.id)??[],overlay:overlay?.attached?overlay.frame:!oppositeStop&&frame<=16?45+frame:null});
    if(unavailable||stop||state.phase==="failed"){
      onPhase("next-stage-boundary",mission);
      const id=stop?.id??state.activeJob?.id??mission.p2.fighter,name=loading.catalog.fighterModel[id]?.name??id;
      boundary(unavailable&&(isStockArcadeOppositeWinnerSecondStage(mission)||isStockArcadeOppositeWinnerThirdStage(mission)||isStockArcadeOppositeWinnerFourthStage(mission)||isStockArcadeOppositeWinnerFifthStage(mission)||isStockArcadeOppositeWinnerSixthStage(mission)||isStockArcadeOppositeWinnerSeventhStage(mission)||isStockArcadeOppositeWinnerEighthStage(mission))&&state.completed===6?stageName+"已抽到"+name+"，六项素材已签加载；本角色实战尚未接入，未替换角色。":oppositeStop?stageName+"已按原版抽到"+name+"，当前加载器尚未接入。已加载 "+state.completed+"/"+state.total+"，未替换角色。":stop?stageName+"已抽到"+name+"，其战斗素材尚未接入。已加载 "+state.completed+"/"+state.total+"，未替换角色。":stageName+"素材校验失败，未进入战斗。");
    }
  }
  function armPrompt(){
    if(!promptAssets)promptAssets=Promise.all([import("./stock-arcade-winner-exit-prompt.mjs").catch(()=>null),
      loadOriginalStockPracticePause(),loadOriginalStockPracticeTitleConfirm()]);
  }
  async function openPrompt(e){
    const [api,pack,confirmPack]=await promptAssets;if(signal.aborted)return;
    const close=()=>{prompt?.dispose();prompt=null;};
    prompt=api?.mountWinnerExitPrompt({canvas,pack,confirmPack,cues:contents.audio,audioContext:getContext(),getSfxGain,
      onNo(){close();e.cancel();notice("胜利画面。");},onYes(){close();e.confirm();returnTitle();}})??null;
    if(!prompt){e.cancel();notice("返回标题确认画面未通过校验，仍停留在胜利画面。");return;}
    notice("是否返回标题？");
  }
  async function enter({receipt,mission,score,stopPreviousBgm}){
    const media=isStockArcadeNarutoResultStage(mission)?narutoAssets:assets;
    if(!media||signal.aborted)return false;
    const pack=await media;if(signal.aborted)return false;
    if(ui){ui.dispose();ui=null;prompt?.dispose();prompt=null;loadingVoice?.();loadingVoice=null;loadWitness=null;more=0;}
    armPrompt();
    ui=mountStockArcadeWinner({canvas,pack,transition:loading?.arcadeTransition,catalog:loading?.catalog,cues:contents.audio,
      receipt,mission,score,audioContext:getContext(),getMusicGain,getSfxGain,stopPreviousBgm,missionRandom:missionRandomFor?.(mission),
      readConfig:()=>({aiLevel:loadStockCpuLevel(()=>globalThis.localStorage),keyMode:mission.keyMode}),
      onLoading:paintNext,onStageReady(args){
        return onSecondStage?.({...args,onBuilt(){loadingVoice?.();loadingVoice=null;}})===true;
      },onMore(){
        // GameInterfaceManager.moreGames: no embedded serviceHold exists on the native host.
        more++;canvas.ownerDocument.defaultView.dispatchEvent(new CustomEvent("5d_message",{detail:'["more_games"]'}));
      },onExitRequest:e=>{void openPrompt(e);}});
    return !!ui;
  }
  return {prepare,enter,read(){const s=ui?.read();return s?Object.freeze({frame:s.frame,age:s.age,phase:s.phase,score:s.score,quote:s.quote,
    musicLoop:s.loopStarted,modal:s.modal,prompt:prompt?.read()??null,more,loading:loadWitness}):null;},dispose(){
    if(signal.aborted)return;owner.abort();prompt?.dispose();void promptAssets?.then(([,p,c])=>{p?.dispose();c?.dispose();});ui?.dispose();loadingVoice?.();void assets?.then(p=>p?.dispose());void narutoAssets?.then(p=>p?.dispose());
  }};
}
