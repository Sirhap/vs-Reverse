// Original MessionModel, MessionVO, MessionStageVO and GameOverState.
// This is a source-data/session controller, not a claim that Mode20 combat or its tutorial is wired.
import {readWinnerAssetBytes,winnerDigest} from "./original-winner-actors.mjs";
export const STOCK_ARCADE_MISSION_SOURCE="43a662f67066b7d1cd34716a00146e9b7f20633130c07e94d5bf7ff0a81b72e7";
export const STOCK_ARCADE_MISSION_PIN="518211ede3762ba4149eaaf82c0725c728c7d91a061948a89e2aa25f82be50a9";
const url=new URL("../assets/stock-arcade/mission.json",import.meta.url);
const catalogs=new WeakSet(),runs=new WeakSet(),settledReady=new WeakSet(),freshMissions=new WeakSet();
// MessionModel.I.AI_LEVEL (separate from persistent ConfigVO.AI_level).
// Only a successful initMession updates it; title/reset do not.
let missionCpuLevel=6;
export const readStockMissionCpuLevel=()=>missionCpuLevel;
const frozen=v=>{if(v&&typeof v==="object"){for(const x of Object.values(v))frozen(x);Object.freeze(v);}return v;};
const own=v=>{const s=frozen(v);runs.add(s);return s;};
const validId=v=>typeof v==="string"&&/^[a-z0-9_]+$/.test(v);
const validComic=v=>v===0||v===1;
const validLevel=v=>Number.isInteger(v)&&v>=1&&v<=6;
const validScore=v=>Number.isSafeInteger(v)&&v>=0;
export async function decodeOriginalArcadeMission(bytes){
  try{
    if(await winnerDigest(bytes)!==STOCK_ARCADE_MISSION_PIN)return null;
    const d=JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes));
    if(d.schema!=="bvn33-arcade-mission/v1"||d.sourceMember!=="assets/config/mission.xml"||d.sourceSha256!==STOCK_ARCADE_MISSION_SOURCE||d.designs?.length!==4)return null;
    const seen=new Set();
    for(const x of d.designs){
      const k=`${x.comicType}:${x.gameMode}`;
      if(!validComic(x.comicType)||![0,1].includes(x.gameMode)||seen.has(k)||x.stages?.length!==8)return null;
      seen.add(k);
      for(const s of x.stages)if(!Array.isArray(s.fighters)||s.fighters.length<1||s.fighters.length>3||!s.fighters.every(validId)||!validId(s.assister)||!validId(s.map)||![s.attackRate,s.hpRate].every(n=>Number.isFinite(n)&&n>0))return null;
    }
    const catalog=frozen(d);catalogs.add(catalog);return catalog;
  }catch{return null;}
}
export async function loadOriginalArcadeMission({signal}={}){
  try{return await decodeOriginalArcadeMission(await readWinnerAssetBytes(url,"application/json",32768,{signal}));}catch{return null;}
}
export const isVerifiedArcadeMission=c=>catalogs.has(c);
export function originalArcadeDesign(catalog,comicType,gameMode){
  if(!catalogs.has(catalog)||!validComic(comicType)||![0,1].includes(gameMode))return null;
  return catalog.designs.find(d=>d.comicType===comicType&&d.gameMode===gameMode)??null;
}
// No alternate pick or reroll is allowed when the currently drawable branch is not selected.
export const isStockArcadeVillageFirstStage=s=>runs.has(s)&&s.phase==="ready"&&s.index===0&&s.comicType===0&&
  s.p1.fighter==="ichigo"&&s.p1.assister==="kon"&&s.p2.assister==="sai"&&s.map==="muyecun"&&s.enemyPool.includes(s.p2.fighter);
export const isStockArcadeNarutoFirstStage=s=>isStockArcadeVillageFirstStage(s)&&s.p2.fighter==="naruto";
export const isStockArcadeCandidateFirstStage=s=>isStockArcadeVillageFirstStage(s)&&["sakura","sasuke"].includes(s.p2.fighter);
// Original opposite-faction single mission. Signed run, actual selected player and source roster are non-substitutable.
export const isStockArcadeBleachFirstStage=s=>runs.has(s)&&s.phase==="ready"&&s.index===0&&s.comicType===1&&
  s.p1.fighter==="naruto"&&s.p1.assister==="kon"&&s.p2.assister==="orihime"&&s.map==="jianchang"&&
  s.enemyPool.includes(s.p2.fighter)&&["uryuu","chad","ichigo_zero"].includes(s.p2.fighter)&&s.attackRate===1&&s.hpRate===1;
// Source descriptor only, never a battle/loading receipt. Retain the exact
// original stage object and reject already-settled ready snapshots without
// changing the existing first-stage predicate or any mission transition.
export function readStockArcadeBleachStage(s){
  if(!runs.has(s)||settledReady.has(s)||s.mode!==20||s.phase!=="ready"||s.comicType!==1||
    s.p1.fighter!=="naruto"||s.p1.assister!=="kon"||!validLevel(s.aiLevel)||![0,1].includes(s.keyMode)||!validScore(s.score)||!Number.isInteger(s.index))return null;
  const design=originalArcadeDesign(s.catalog,s.comicType,1),stage=design?.stages[s.index];
  return stage&&s.stageCount===design.stages.length&&s.enemyPool===stage.fighters&&stage.fighters.includes(s.p2.fighter)&&
    s.p2.assister===stage.assister&&s.map===stage.map&&s.attackRate===stage.attackRate&&s.hpRate===stage.hpRate?stage:null;
}
function initSingle(catalog,{comicType,p1,assist,aiLevel,keyMode,index,score},random){
  const mission=originalArcadeDesign(catalog,comicType,1);
  if(!mission||!validId(p1)||!validId(assist)||!validLevel(aiLevel)||![0,1].includes(keyMode)||!validScore(score)||!Number.isInteger(index)||!mission.stages[index])throw new TypeError("Original Single Arcade selection required");
  const source=mission.stages[index],roll=random();
  if(!Number.isFinite(roll)||roll<0||roll>=1)throw new TypeError("Invalid mission random draw");
  const initialized=own({mode:20,catalog,comicType,index,stageCount:mission.stages.length,phase:"ready",p1:Object.freeze({fighter:p1,assister:assist}),
    p2:Object.freeze({fighter:source.fighters[Math.floor(roll*source.fighters.length)],assister:source.assister}),map:source.map,
    enemyPool:source.fighters,attackRate:source.attackRate,hpRate:source.hpRate,aiLevel,keyMode,score});
  missionCpuLevel=initialized.aiLevel;return initialized;
}
/** MessionModel.reset then initMession, after successful tutorial/selection. */
export function createStockSingleArcade(catalog,{comicType,p1,assist,aiLevel=1,keyMode=1},random=Math.random){
  const initial=initSingle(catalog,{comicType,p1,assist,aiLevel,keyMode,index:0,score:0},random);
  freshMissions.add(initial);return initial;
}
// A generic resumed index0 has the same source shape, but is not a new GameCtrl.
export const isFreshStockArcadeMission=m=>freshMissions.has(m)&&!settledReady.has(m);
/** Only the actual game result adapter may call this. Source receipt is not yet wired to Mode20. */
export function noteStockArcadeResult(state,{winner,score=state?.score}={}){
  if(!runs.has(state)||state.phase!=="ready"||![1,2].includes(winner)||!validScore(score))throw new TypeError("Expected settled Single Arcade stage");
  const settled=own({...state,score,phase:winner===2?"continue":state.index===state.stageCount-1?"congratulations":"winner"});
  settledReady.add(state);return settled;
}
/** WinnerState.goNext dispatches after its actual presentation; do not reroll on a win receipt itself. */
export function advanceStockArcadeStage(state,{aiLevel=state?.aiLevel,keyMode=state?.keyMode}={},random=Math.random){
  if(!runs.has(state)||state.phase!=="winner")throw new TypeError("Expected completed intermediate winner screen");
  return initSingle(state.catalog,{comicType:state.comicType,p1:state.p1.fighter,assist:state.p1.assister,aiLevel,keyMode,index:state.index+1,
    score:state.score+5000*(keyMode===0?1:.8)},random);
}
export function chooseStockArcadeContinue(state,yes){
  if(!runs.has(state)||state.phase!=="continue"||typeof yes!=="boolean")throw new TypeError("Expected completed Continue response");
  return own({...state,phase:yes?"reselect":"game-over",score:yes?Math.max(0,state.score-10000):state.score});
}
/** Continue goes back to character selection at the same mission index. Player/faction can change. */
export function resumeStockArcadeSelection(state,selection,random=Math.random){
  if(!runs.has(state)||state.phase!=="reselect")throw new TypeError("Expected arcade character re-selection");
  return initSingle(state.catalog,{...selection,index:state.index,score:state.score},random);
}
