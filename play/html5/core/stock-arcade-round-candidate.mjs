import {isOriginalIchigoXuhuaEncounter} from "./original-stock-ichigo-xuhua.mjs";
import {isStockArcadeBleachFirstStage} from "./stock-arcade-mission.mjs";
import {isOriginalKenpachiReactions} from "./original-stock-kenpachi.mjs";
import {isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {isOriginalRenjiReactions} from "./original-stock-renji.mjs";
import {isOriginalChadReactions} from "./original-stock-chad.mjs";
import {isOriginalIchigoZeroEncounter} from "./original-stock-ichigo-zero.mjs";
import {isOriginalUryuuEncounter} from "./original-stock-uryuu.mjs";
import {isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
// Result presentation needs the selected fighter's reaction media, not just a matching id.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isOriginalLeeEncounter} from "./original-stock-lee.mjs";
import {isOriginalKakashiEncounter} from "./original-stock-kakashi.mjs";
import {isOriginalNejiReactions} from "./original-stock-neji.mjs";
import {isOriginalGaaraReactions} from "./original-stock-gaara.mjs";
import {isOriginalTemariEncounter} from "./original-stock-temari.mjs";
import {isOriginalKillerbeeEncounter} from "./original-stock-killerbee.mjs";
import {isOriginalKarinReactions} from "./original-stock-karin.mjs";
import {isOriginalSasukeXzEncounter} from "./original-stock-sasuke-xz.mjs";
import {isOriginalJuggoEncounter} from "./original-stock-juggo.mjs";
import {isOriginalItachiReactions} from "./original-stock-itachi.mjs";
import {isOriginalNarutoXianrenEncounter} from "./original-stock-naruto-xianren.mjs";
import {isOriginalJiraiyaReactions} from "./original-stock-jiraiya.mjs";
import {isOriginalOrochimaruEncounter} from "./original-stock-orochimaru.mjs";
import {isOriginalPainReactions} from "./original-stock-pain.mjs";
import {isOriginalKonanEncounter} from "./original-stock-konan.mjs";
import {isOriginalMadaraReactions} from "./original-stock-madara.mjs";
import {isOriginalToushirouWanjieReactions} from "./original-stock-toushirou-wanjie.mjs";
import {isOriginalYinReactions} from "./original-stock-yin.mjs";
import {isOriginalAizenReactions} from "./original-stock-aizen.mjs";
const guards={aizen:isOriginalAizenReactions,yin:isOriginalYinReactions,toushirou_wanjie:isOriginalToushirouWanjieReactions,ichigo_xuhua:isOriginalIchigoXuhuaEncounter,kenpachi:isOriginalKenpachiReactions,ichigo_wanjie:isOriginalIchigoWanjieEncounter,uryuu:isOriginalUryuuEncounter,renji:isOriginalRenjiReactions,chad:isOriginalChadReactions,ichigo_zero:isOriginalIchigoZeroEncounter,madara:isOriginalMadaraReactions,pain:isOriginalPainReactions,konan:isOriginalKonanEncounter,naruto_xianren:isOriginalNarutoXianrenEncounter,jiraiya:isOriginalJiraiyaReactions,orochimaru:isOriginalOrochimaruEncounter,itachi:isOriginalItachiReactions,karin:isOriginalKarinReactions,sasuke_xz:isOriginalSasukeXzEncounter,juggo:isOriginalJuggoEncounter,gaara:isOriginalGaaraReactions,temari:isOriginalTemariEncounter,killerbee:isOriginalKillerbeeEncounter,lee:isOriginalLeeEncounter,kakashi:isOriginalKakashiEncounter,neji:isOriginalNejiReactions};
export const isForestRoundCandidate=(e,id)=>isOriginalArcadeSecondFighter(e,id)&&guards[e.id]?.(e.reactions)===true;
export const isRoundCandidate=(e,id)=>isOriginalArcadeCandidateEntry(e,id)||isForestRoundCandidate(e,id);
export function isMatchingForestEnrollment(mission,entry,resources,receipts){
  return (isStockArcadeBleachFirstStage(mission)&&resources?.map?.scene==="jianchang"||isStockArcadeWinnerNextStage(mission)&&resources?.map?.scene==="senlin"||isStockArcadeWinnerThirdStage(mission)&&resources?.map?.scene==="louding"||isStockArcadeWinnerFourthStage(mission)&&resources?.map?.scene==="pubu"||isStockArcadeWinnerFifthStage(mission)&&resources?.map?.scene==="yuzhibocun"||isStockArcadeWinnerSixthStage(mission)&&resources?.map?.scene==="wenquan"||isStockArcadeWinnerSeventhStage(mission)&&resources?.map?.scene==="wuyingcun"||isStockArcadeWinnerEighthStage(mission)&&resources?.map?.scene==="senlin")&&resources?.mission===mission&&resources?.p2?.stageTwo===entry&&
    isForestRoundCandidate(entry,mission.p2.fighter)&&ownsStockBattleLoadingReceipts(resources,receipts);
}
