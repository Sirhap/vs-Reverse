import {isStockArcadeWinnerNextStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
// Result presentation needs the selected fighter's reaction media, not just a matching id.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {isOriginalKakashiEncounter} from "./original-stock-kakashi.mjs";
import {isOriginalNejiReactions} from "./original-stock-neji.mjs";
const guards={lee:isOriginalLeeEncounter,kakashi:isOriginalKakashiEncounter,neji:isOriginalNejiReactions};
export const isForestRoundCandidate=(e,id)=>isOriginalArcadeSecondFighter(e,id)&&guards[e.id](e.reactions);
export const isRoundCandidate=(e,id)=>isOriginalArcadeCandidateEntry(e,id)||isForestRoundCandidate(e,id);
export function isMatchingForestEnrollment(mission,entry,resources,receipts){
  return isStockArcadeWinnerNextStage(mission)&&resources?.mission===mission&&resources?.p2?.stageTwo===entry&&
    isForestRoundCandidate(entry,mission.p2.fighter)&&ownsStockBattleLoadingReceipts(resources,receipts);
}
