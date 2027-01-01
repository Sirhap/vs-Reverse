// Source dispatch for the original Mode20 Naruto-faction stages R3–8.
// Never grants a loading receipt, actor, result, or clock. Keep the original
// catalog's stage object, not a second pool/rate list or stage-specific loader.
import {readStockArcadeBleachStage} from "./stock-arcade-mission.mjs";
import {readStockArcadeWinnerOrigin} from "./stock-arcade-winner-flow.mjs";
import {isStockArcadeSeriesExit} from "./stock-rematch-time-result-runtime.mjs";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalArcadeCandidateDash} from "./original-arcade-candidate-dash.mjs";
import {loadTrainingUryuuAssistResources,isTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {loadTrainingYachiruAssistResources,isTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {loadOriginalArcadeOrihime,isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {loadTrainingKenpachiAssistResources,isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {loadTrainingGrimmjowAssistResources,isTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {loadTrainingYinAssistResources,isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {loadOriginalMode40LiuhunjiePack,isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {loadOriginalMode40ZoulangPack,isVerifiedOriginalMode40ZoulangPack} from "./original-mode40-zoulang-resources.mjs";
import {loadOriginalMode40ShihunjietongdaoPack,isVerifiedOriginalMode40ShihunjietongdaoPack} from "./original-mode40-shihunjietongdao-resources.mjs";
import {loadOriginalMode40ShuangjiPack,isVerifiedOriginalMode40ShuangjiPack} from "./original-mode40-shuangji-resources.mjs";
import {loadOriginalMode40JingyantinPack,isVerifiedOriginalMode40JingyantinPack} from "./original-mode40-jingyantin-resources.mjs";
const f=Object.freeze,provider=(load,owns,sourceSeat=null)=>f({load,owns,sourceSeat});
const assist=f({
  uryuu:provider(loadTrainingUryuuAssistResources,isTrainingUryuuAssistResources,1),
  yachiru:provider(loadTrainingYachiruAssistResources,isTrainingYachiruAssistResources,1),
  orihime:provider(loadOriginalArcadeOrihime,isOriginalArcadeOrihime,2),
  kenpachi:provider(loadTrainingKenpachiAssistResources,isTrainingKenpachiAssistResources,1),
  grimmjow:provider(loadTrainingGrimmjowAssistResources,isTrainingGrimmjowAssistResources,1),
  yin:provider(loadTrainingYinAssistResources,isTrainingYinAssistResources,1),
});
const maps=f({
  liuhunjie:provider(loadOriginalMode40LiuhunjiePack,isVerifiedOriginalMode40LiuhunjiePack),
  zoulang:provider(loadOriginalMode40ZoulangPack,isVerifiedOriginalMode40ZoulangPack),
  shihunjietongdao:provider(loadOriginalMode40ShihunjietongdaoPack,isVerifiedOriginalMode40ShihunjietongdaoPack),
  shuangji:provider(loadOriginalMode40ShuangjiPack,isVerifiedOriginalMode40ShuangjiPack),
  jingyantin:provider(loadOriginalMode40JingyantinPack,isVerifiedOriginalMode40JingyantinPack),
});
const stageTwo=provider(loadOriginalArcadeSecondFighter,(entry,id)=>isOriginalArcadeSecondFighter(entry,id)&&isOriginalArcadeCandidateDash(entry.dash,id),2);

// A real source-data run is useful for component tests but not a Winner
// origin. Rukia Shikai retains the existing special R3 media adapter;
// full-hollow uses the shared factory only after its distinct F5 registration
// exists (missing factory/dash/bgm still refuse instead of another form).
export function readStockArcadeOppositeStageSource(mission){
  const stage=readStockArcadeBleachStage(mission);
  if(!stage||mission.index<2||mission.index>7||stage.attackRate!==1||stage.hpRate!==1||
    !Object.hasOwn(assist,stage.assister)||!Object.hasOwn(maps,stage.map))return null;
  return f({stage,index:mission.index,p1:mission.p1,p2:mission.p2,
    enemyFactory:mission.p2.fighter==="rukia_shijie"?null:stageTwo,
    enemyAssist:assist[stage.assister],map:maps[stage.map]});
}

// No new owner or mutable registration. Only a completed real series that
// the existing Winner flow actually bound to this exact mission may expose
// its stage dispatch to an eventual runtime consumer.
export function readStockArcadeOppositeWinnerSource(mission){
  const source=readStockArcadeOppositeStageSource(mission);
  if(!source)return null;
  const origin=readStockArcadeWinnerOrigin(mission),prior=origin?.sourceMission,receipt=origin?.receipt;
  if(!prior||prior.mode!==20||prior.comicType!==1||prior.catalog!==mission.catalog||
    prior.index+1!==mission.index||prior.p1?.fighter!==mission.p1.fighter||prior.p1?.assister!==mission.p1.assister||
    !isStockArcadeSeriesExit(receipt,prior)||receipt.winner!==1||receipt.p1Wins!==2||![0,1].includes(receipt.p2Wins)||
    !["ko","time-over"].includes(receipt.cause))return null;
  return source;
}

// Read-only job identity at the descriptor boundary. LoadingState and the
// existing executor still own the exact dispatched job/receipt sequence.
export function isStockArcadeOppositeStageJob(mission,job){
  const source=readStockArcadeOppositeStageSource(mission);
  if(!source)return false;
  const {kind,id,seat}=job??{};
  if(kind==="fighter")return seat===1&&id===source.p1.fighter||seat===2&&id===source.p2.fighter;
  if(kind==="assist")return seat===1&&id===source.p1.assister||seat===2&&id===source.p2.assister;
  if(kind==="map")return seat===null&&id===source.stage.map;
  return kind==="fight-bgm"&&seat===null&&id===null;
}

// Runtime caller gate; the source-only predicate above is not authority.
export const isStockArcadeOppositeWinnerJob=(mission,job)=>
  !!readStockArcadeOppositeWinnerSource(mission)&&isStockArcadeOppositeStageJob(mission,job);
