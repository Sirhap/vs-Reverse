// BVN 3.3 Mode40 LoadingState.finish -> MainGame.goGame -> TrainingCtrler.
// Separate from Mode21/22 Fight intros and timed/result gameplay.
import {isStockMode40LoadingReady} from "./stock-initial-loading-state.mjs";
import {isVerifiedStockBattleResources,ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {advanceStockResultTransition,applyStockResultTransitionCue,
  createStockResultTransition} from "./stock-settlement-stage.mjs";

const frozen=Object.freeze, owners=new WeakMap(), buildRequests=new WeakSet();
const usedReady=new WeakSet(), usedResources=new WeakSet();
const out=(state,events=[])=>frozen({state,events:frozen(events)});
const event=(type,details={})=>frozen({type,...details});
function replace(owner,state,value){
  const next=frozen({...state,...value});owner.current=next;owners.set(next,owner);return next;
}
function current(state){
  const owner=owners.get(state);
  return owner?.current===state?owner:null;
}
export const isStockTrainingBattleBuildRequest=request=>buildRequests.has(request);

/** Original common cover timing, intentionally no resource or build
 * authority here. The source snapshots getFPS() on each fade initialization. */
export function createStockTrainingCover(){
  return applyStockResultTransitionCue(createStockResultTransition({fps:30}),{type:"transition-in"}).state;
}
export function openStockTrainingCover(covered){
  // MainGame.goGame calls startGame (and TrainingCtrler.transOut) BEFORE
  // setFPS(GameConfig.FPS_GAME). F45 therefore captures the old 30 FPS
  // divider, although subsequent stage callbacks now arrive at 60 FPS.
  if(covered?.fps!==30||covered.direction!=="in"||covered.frame!==26||covered.callbackPending||!covered.attached)
    throw new TypeError("Expected terminal owned-loading cover timing");
  return applyStockResultTransitionCue(covered,{type:"start-next-round"}).state;
}
export function stepStockTrainingCover(overlay,{uiAnimation=false,battleOuter=false}={}){
  return advanceStockResultTransition(overlay,{renderEnabled:overlay.direction==="in"?uiAnimation:battleOuter});
}

/** Only the originating finished queue and its exact verified resources
 * may start one transition. The cover is retained until host build succeeds. */
export function beginStockTrainingBattleTransfer(ready,resources){
  if(!isStockMode40LoadingReady(ready)||usedReady.has(ready)||!isVerifiedStockBattleResources(resources)||
     resources.mode!==40||usedResources.has(resources)||
     !ownsStockBattleLoadingReceipts(resources,ready.completedReceipts))return null;
  usedReady.add(ready);usedResources.add(resources);
  const owner={ready,resources,request:null,current:null};
  const overlay=createStockTrainingCover();
  return out(replace(owner,null,{mode:40,phase:"cover-in",overlay,actionEnabled:false}),
    [event("attach-training-transition",{frame:overlay.frame})]);
}

export function advanceStockTrainingBattleTransfer(state,clocks={}){
  const owner=current(state);
  if(!owner||!state.overlay.running||!["cover-in","awaiting-build","cover-out","training"].includes(state.phase))return out(state);
  const advanced=stepStockTrainingCover(state.overlay,clocks);
  if(advanced.state===state.overlay)return out(state);
  if(state.phase==="cover-in"&&advanced.events.some(e=>e.type==="transition-complete")){
    const ready=owner.ready;
    const request=event("build-training",{mode:40,resources:owner.resources,
      fighters:ready.fighters,assists:ready.assists,mapId:ready.mapId,
      bgm:"map",gameTimeMax:-1,initialQi:300,initialAssistQi:100,actionEnabled:true});
    buildRequests.add(request);owner.request=request;
    return out(replace(owner,state,{phase:"awaiting-build",overlay:advanced.state}),[request]);
  }
  if(state.phase==="cover-out"&&advanced.events.some(e=>e.type==="detach-transition")){
    return out(replace(owner,state,{phase:"training",overlay:advanced.state}),[event("detach-training-transition",{frame:61})]);
  }
  return out(replace(owner,state,{overlay:advanced.state}));
}

/** Trusted host acknowledgement after synchronous Mode40 battle creation,
 * not a second start signal and not a fake intro completion. */
export function completeStockTrainingBattleBuild(state,request){
  const owner=current(state);
  if(!owner||state.phase!=="awaiting-build"||request!==owner.request||!buildRequests.has(request)||
     !isVerifiedStockBattleResources(owner.resources))return out(state);
  owner.request=null;
  const overlay=openStockTrainingCover(state.overlay);
  return out(replace(owner,state,{phase:"cover-out",overlay,actionEnabled:true}));
}
