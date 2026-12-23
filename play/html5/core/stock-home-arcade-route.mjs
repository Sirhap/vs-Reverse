// SINGLE ACRADE resets the mission, shows #450, and only then constructs P1's selector.
// The mission itself is initialized by P1's assist-F13 callback, never by a menu tap.
import {loadOriginalArcadeTutorial} from "./original-stock-arcade-tutorial.mjs";
import {createStockArcadeTutorial} from "./stock-arcade-tutorial-preview.mjs";
import {loadOriginalArcadeMission,createStockSingleArcade,isStockArcadeNarutoFirstStage,noteStockArcadeResult} from "./stock-arcade-mission.mjs";
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {loadStockCpuLevel} from "./stock-cpu-level-pref.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
export function createStockHomeArcadeRoute({canvas,ctx,notice,returnTitle,getBattle}){
  let pending=null,prepared=null,closed=false,loading=null,loadingPending=null;
  function prepare(){
    if(prepared||pending||closed)return;
    if(!loading&&!loadingPending)loadingPending=import("./original-training-loading-boundary.mjs").then(m=>m.loadOriginalTrainingLoadingBoundary(ctx,{arcade:true})).then(l=>{
      if(closed)l?.dispose();else loading=l;
    }).catch(()=>{}).finally(()=>loadingPending=null);
    pending=Promise.all([loadOriginalArcadeTutorial(),loadOriginalArcadeMission(),loadingPending]).then(([pack,catalog])=>{
      if(pack&&catalog&&!closed)prepared={pack,catalog};else pack?.dispose();
    }).finally(()=>pending=null);
  }
  function open({titleAudio,selectionAudio,selector,chrome,contents,assist,maps,onBuiltBeforeAudio}){
    if(!prepared||closed||!selectionAudio||!assist)return null;
    const {pack,catalog}=prepared;prepared=null;
    const owner=new AbortController(),{signal}=owner,held=new Set();let releaseBattle=null,board=null,mission=null,loaded=null,series=null,button=null,phase="tutorial",skipPointer=null;
    const tutorial=createStockArcadeTutorial(pack,{audio:titleAudio});
    function boundary(text){
      notice(text);button=document.createElement("button");button.type="button";button.className="preview-map-confirm";button.textContent="返回标题";
      button.addEventListener("click",e=>{if(e.isTrusted)returnTitle();},{signal});document.getElementById("asset-status").insertAdjacentElement("afterend",button);
    }
    function finish(){
      loop.pause();tutorial.dispose();titleAudio.destroy();
      if(tutorial.state.failed){phase="unavailable";boundary("闯关教程素材未通过校验，未进入选人。");return;}
      phase="select";
      board=selector.startStockCharacterSelect({canvas,ctx,chrome,contents,assist,audio:selectionAudio,mode:20,enableStockRandom:true,
        loading,canConfirmSelection:()=>true,onTrustedSelect(){void selectionAudio.unlock();void loading?.audio.unlock();getBattle?.()?.unlock();},
        onArcadeLoading(resources,receipts){
          if(!resources){phase="loading-failed";boundary("首关加载未通过校验，未进入战斗。");return;}
          phase="loaded-boundary";loaded=Object.freeze({jobs:receipts.length,spawn:[resources.map.stage.p1pos,resources.map.stage.p2pos],
            floorCount:resources.map.stage.floors.length,hpRate:mission.hpRate,enemyAttackRate:mission.attackRate});
          const host=getBattle?.();
          if(host){phase="to-intro";return {...host,open(args){return host.open({...args,onBuilt(){
            args.onBuilt();phase="intro";
          },onArcadeStageBuilt(dispose){releaseBattle=dispose;},onArcadeResult(receipt,score){
            if(!isStockArcadeSeriesExit(receipt,mission))return;
            mission=noteStockArcadeResult(mission,{winner:receipt.winner,score});series=Object.freeze({...receipt});phase=mission.phase;
            boundary(receipt.winner===1?"首关已获两胜，原版胜利画面尚未接入。":"首关已输两回合，原版续关画面尚未接入。");
          },onArcadeCombatBoundary(reason){
            phase="combat-boundary";boundary(reason==="contact"?"首关已产生真实命中。后续战斗尚未接入。":"首关到达尚未接入的动作，已暂停。");
          },onArcadeRoundOpen(active){
            if(active){phase="active";notice("木叶村首关：可移动、普通攻击，先赢两回合获胜。");return;}
            phase="round-open-boundary";boundary("木叶村首关登场结束，尚未接入本关实战操作。");
          }});}};}
          boundary("木叶村首关已载入：黑崎·一护与魂对阵漩涡·鸣人与佐井。该关实战尚未接入。");
        },onArcadeChoice(choice){
          mission=createStockSingleArcade(catalog,{...choice,aiLevel:loadStockCpuLevel(()=>globalThis.localStorage),keyMode:1});phase="mission-boundary";
          if(isStockArcadeNarutoFirstStage(mission)){
            if(loading){phase="loading";return mission;}
            phase="loading-failed";boundary("首关加载画面未通过校验，未进入战斗。");return;
          }
          const name=(grid,id)=>grid.slots.find(t=>t.id===id)?.name??id;
          boundary("首关已按原版抽取："+name(contents.grid,mission.p2.fighter)+"，援助"+name(assist.contents.grid,mission.p2.assister)+"，地图"+(maps.maps.find(m=>m.id===mission.map)?.name??mission.map)+"。该关实战尚未接入。");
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
    publishStockEvidenceGeneration(window,"bvnStockArcadeEvidence",()=>Object.freeze({mode:20,phase,frame:tutorial.state.frame,skipping:tutorial.state.skipping,loaded,series,
      mission:mission?Object.freeze({p1:mission.p1,p2:mission.p2,map:mission.map,enemyPool:mission.enemyPool,index:mission.index,aiLevel:mission.aiLevel,score:mission.score}):null}));
    if(!document.hidden)loop.resume();
    return Object.freeze({dispose(){owner.abort();button?.remove();releaseBattle?.();loop.pause();tutorial.dispose();board?.dispose();titleAudio.destroy();}});
  }
  return Object.freeze({prepare,open,get loading(){return !!pending;},dispose(){closed=true;prepared?.pack.dispose();prepared=null;loading?.dispose();loading=null;}});
}
