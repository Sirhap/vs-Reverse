import {isOriginalIchigoHurtVoice} from "./original-stock-ichigo-hurt-voice.mjs";
import {isOriginalIchigoAirU} from "./original-stock-ichigo-air-u.mjs";
import {isOriginalIchigoGroundBisha} from "./original-stock-ichigo-ground-bisha.mjs";
import {isOriginalIchigoDownJ} from "./original-stock-ichigo-down-j.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {isOriginalIchigoAirJ} from "./original-stock-ichigo-air-j.mjs";
import {isVerifiedOriginalStockGroundDashArt} from "./stock-ground-dash-art.mjs";
import {isVerifiedStockGroundDashFx} from "./stock-ground-dash-fx.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {loadOriginalArcadeBleachSecondResource,ownsOriginalArcadeBleachSecondResource} from "./original-arcade-bleach-second-resources.mjs";
import {loadOriginalArcadeBleachThirdResource,ownsOriginalArcadeBleachThirdResource} from "./original-arcade-bleach-third-resources.mjs";
import {isOriginalNarutoOneTailAirJ,isOriginalNarutoOneTailAirU} from "./original-naruto-one-tail-air.mjs";
import {isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {isOriginalNarutoYwDash} from "./original-stock-naruto-yw.mjs";
import {isOriginalNarutoOneTailGuard} from "./original-naruto-one-tail-guard.mjs";
import {isOriginalNarutoOneTailSI} from "./original-naruto-one-tail-si.mjs";
import {isOriginalNarutoOneTailWI} from "./original-naruto-one-tail-wi.mjs";
import {isOriginalNarutoOneTailI} from "./original-naruto-one-tail-i.mjs";
import {isOriginalNarutoOneTailThrow2} from "./original-naruto-one-tail-throw2.mjs";
import {isOriginalNarutoOneTailThrow1} from "./original-naruto-one-tail-throw1.mjs";
import {isOriginalNarutoOneTailUpJ} from "./original-naruto-one-tail-up-j.mjs";
import {isOriginalNarutoOneTailDownJ} from "./original-naruto-one-tail-down-j.mjs";
import {isOriginalNarutoOneTailUpU} from "./original-naruto-one-tail-up-u.mjs";
import {isOriginalNarutoOneTailDownU} from "./original-naruto-one-tail-down-u.mjs";
import {isOriginalNarutoOneTailU} from "./original-naruto-one-tail-u.mjs";
import {isOriginalNarutoFourTailGuard} from "./original-naruto-four-tail-guard.mjs";
import {isOriginalNarutoFourTailAirU} from "./original-naruto-four-tail-air-u.mjs";
import {isOriginalNarutoFourTailAirJ} from "./original-naruto-four-tail-air-j.mjs";
import {isOriginalNarutoFourTailJump} from "./original-naruto-four-tail-jump.mjs";
import {isOriginalNarutoFourTailDash} from "./original-naruto-four-tail-dash.mjs";
import {isOriginalNarutoFourTailThrow2} from "./original-naruto-four-tail-throw2.mjs";
import {isOriginalNarutoFourTailThrow1} from "./original-naruto-four-tail-throw1.mjs";
import {isOriginalNarutoFourTailSI} from "./original-naruto-four-tail-si.mjs";
import {isOriginalNarutoFourTailI} from "./original-naruto-four-tail-i.mjs";
import {isOriginalNarutoFourTailWI} from "./original-naruto-four-tail-wi.mjs";
import {isOriginalNarutoFourTailSJ} from "./original-naruto-four-tail-sj.mjs";
import {isOriginalNarutoFourTailWU} from "./original-naruto-four-tail-wu.mjs";
import {isOriginalNarutoFourTailWJ} from "./original-naruto-four-tail-wj.mjs";
import {isOriginalNarutoFourTailU} from "./original-naruto-four-tail-u.mjs";
import {isOriginalNarutoFourTailDownU} from "./original-naruto-four-tail-down-u.mjs";
import {isOriginalNarutoFourTailWinner} from "./original-naruto-four-tail-winner.mjs";
import {isOriginalNarutoFourTailJ4} from "./original-naruto-four-tail-j4.mjs";
import {isOriginalNarutoFourTailFirstJ} from "./original-naruto-four-tail-first-j.mjs";
import {isOriginalNarutoFourTailMotion} from "./original-naruto-four-tail-motion.mjs";
import {isOriginalNarutoFourTailWankai} from "./original-naruto-four-tail-wankai.mjs";
import {isOriginalNarutoOneTailChain} from "./original-naruto-j-chain.mjs";
import {isOriginalNarutoWankai} from "./original-naruto-wankai.mjs";
import {isOriginalNarutoYwMotion,isOriginalNarutoYwFirstJ,isOriginalNarutoYwReactions} from "./original-stock-naruto-yw.mjs";
import {isOriginalNarutoDownBisha} from "./original-naruto-down-bisha.mjs";
import {isOriginalNarutoUpBisha} from "./original-naruto-up-bisha.mjs";
import {isOriginalNarutoGroundBisha} from "./original-naruto-ground-bisha.mjs";
import {isOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {isOriginalNarutoThrow2Combat} from "./original-naruto-throw2.mjs";
import {isOriginalNarutoThrow1,isOriginalNarutoThrow1Contact} from "./original-naruto-throw1.mjs";
import {isOriginalNarutoAirU,isOriginalNarutoAirUFloor} from "./original-naruto-air-u.mjs";
import {isOriginalNarutoAirJ} from "./original-naruto-air-j.mjs";
import {isOriginalNarutoDownU} from "./original-naruto-down-u.mjs";
import {isOriginalNarutoUpJ} from "./original-naruto-up-j.mjs";
import {isVerifiedOriginalStockHeavyHit} from "./original-stock-heavy-hit.mjs";
import {isOriginalNarutoDownJCombat} from "./original-naruto-down-j.mjs";
import {isOriginalNarutoJChain,isOriginalNarutoJ4,isOriginalNarutoJ4Floor} from "./original-naruto-j-chain.mjs";
import {isOriginalNarutoGroundU} from "./original-naruto-ground-u.mjs";
import {isOriginalStockGuardBreakEffects} from "./original-stock-guard-break-effects.mjs";
import {isOriginalStockLightMagicGuard} from "./original-stock-light-magic-guard.mjs";
import {isOriginalStockIchigoThrow2} from "./original-stock-ichigo-throw2.mjs";
import {isOriginalStockIchigoThrow} from "./original-stock-ichigo-throw.mjs";
import {isOriginalArcadeGroundU} from "./original-arcade-ground-u.mjs";
import {isOriginalArcadeSecondFighter,isOriginalArcadeChadAirPack} from "./original-arcade-second-stage.mjs";
import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {isTrainingShishioAssistResources} from "./original-training-shishio-assist-resources.mjs";
import {isTrainingMinatoAssistResources} from "./original-training-minato-assist-resources.mjs";
import {isTrainingWhite2AssistResources} from "./original-training-white2-assist-resources.mjs";
import {isTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {isTrainingMadaraAssistResources} from "./original-training-madara-assist-resources.mjs";
import {isTrainingNemuAssistResources} from "./original-training-nemu-assist-resources.mjs";
import {isTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
import {isTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {isTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {isTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {isTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {isTrainingYamamotoAssistResources} from "./original-training-yamamoto-assist-resources.mjs";
import {isTrainingPadipataAssistResources} from "./original-training-padipata-assist-resources.mjs";
import {isTrainingTemariAssistResources} from "./original-training-temari-assist-resources.mjs";
import {isTrainingYoruichiAssistResources} from "./original-training-yoruichi-assist-resources.mjs";
import {isTrainingHalibelAssistResources} from "./original-training-halibel-assist-resources.mjs";
import {isTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {isTrainingInoAssistResources} from "./original-training-ino-assist-resources.mjs";
import {isTrainingStakeAssistResources} from "./original-training-stake-assist-resources.mjs";
import {isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {isTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {isTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {isTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {isTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {isTrainingObitoAssistResources} from "./original-training-obito-assist-resources.mjs";
import {isTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {isTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {isOriginalSuigetsu} from "./original-stock-suigetsu.mjs";
import {isOriginalShikamaru} from "./original-stock-shikamaru.mjs";
import {isOriginalTenten,isOriginalTrainingTenten} from "./original-stock-tenten.mjs";
import {isOriginalArcadeShikamaru} from "./original-arcade-shikamaru-resources.mjs";
import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {isOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {isOriginalArcadeTsunate} from "./original-arcade-tsunate-resources.mjs";
import {isOriginalArcadeItachiAssist} from "./original-arcade-itachi-assist-resources.mjs";
import {isOriginalArcadeSuigetsu} from "./original-arcade-suigetsu-resources.mjs";
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {isStockArcadeOppositeWinnerSecondStage,isStockArcadeOppositeWinnerThirdStage,isStockArcadeOppositeWinnerFourthStage,isStockArcadeOppositeWinnerFifthStage,isStockArcadeOppositeWinnerSixthStage,isStockArcadeOppositeWinnerSeventhStage,isStockArcadeOppositeWinnerEighthStage,isStockArcadeWinnerNextStage,isStockArcadeWinnerThirdStage,isStockArcadeWinnerFourthStage,isStockArcadeWinnerFifthStage,isStockArcadeWinnerSixthStage,isStockArcadeWinnerSeventhStage,isStockArcadeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {isTrainingSaiResources} from "./original-training-sai-resources.mjs";
import {isOriginalRukiaTeamIntro} from "./original-stock-rukia-team-intro.mjs";
import {isOriginalRukiaTrainingResource} from "./original-rukia-training-resources.mjs";
// Native resources for the scoped stock Mode21/22/40 Ichigo/Naruto queue.
// Later-stage behavior and rematch are not admitted.
import {isOriginalZhao3Floor} from "./stock-naruto-zhao3-floor.mjs";
import {isVerifiedOriginalZhao3ContactFx} from "./original-zhao3-contact-fx.mjs";
import {isVerifiedOriginalIchigoZhao3Hurt} from "./original-ichigo-zhao3-hurt.mjs";
import {isOriginalNarutoZhao3} from "./original-naruto-zhao3.mjs";
import { isVerifiedOriginalWalkPack, findOriginalWalkCell } from "./original-walk-pack.mjs";
import { isVerifiedOriginalJumpPack, findOriginalJumpCell } from "./original-jump-pack.mjs";
import { isVerifiedOriginalFirstJPack, findOriginalFirstJCell } from "./original-first-j-pack.mjs";
import { isVerifiedOriginalSecondJPack, findOriginalSecondJCell } from "./original-second-j-pack.mjs";
import { isVerifiedOriginalStockIchigoGuard } from "./original-stock-ichigo-guard.mjs";
import { isVerifiedOriginalNarutoGuardPack, findOriginalNarutoGuardCell } from "./original-naruto-guard-pack.mjs";
import { isVerifiedOriginalLocal2pPack, findOriginalLocal2pCell } from "./original-local-2p-pack.mjs";
import { isVerifiedOriginalKonActor, findOriginalKonActorCell } from "./original-kon-actor.mjs";
import { isVerifiedOriginalKonAudio, getOriginalKonAudioBuffers, ORIGINAL_KON_AUDIO_IDS } from "./original-kon-audio.mjs";
import { isVerifiedOriginalKonEffects, readOriginalKonEffectFrame } from "./original-kon-effects.mjs";
import { isVerifiedOriginalKonOwnerBuffEffects, readOriginalKonOwnerBuffEffectFrame } from "./original-kon-owner-buff-effects.mjs";
import { isVerifiedOriginalGarraAssist, findOriginalGarraAssistCell } from "./original-garra-assist.mjs";
import { isVerifiedOriginalGarraAudio, getOriginalGarraAudioBuffers, ORIGINAL_GARRA_AUDIO_IDS } from "./original-garra-audio.mjs";
import { isVerifiedOriginalGarraHitAudio, getOriginalGarraHitAudioBuffer } from "./original-garra-hit-audio.mjs";
import { isVerifiedOriginalGarraEffects, readOriginalGarraEffectFrame } from "./original-garra-effects.mjs";
import {isVerifiedOriginalMode40ZoulangPack} from "./original-mode40-zoulang-resources.mjs";
import {isVerifiedOriginalMode40ShihunjietongdaoPack} from "./original-mode40-shihunjietongdao-resources.mjs";
import {isVerifiedOriginalMode40ShuangjiPack} from "./original-mode40-shuangji-resources.mjs";
import {isVerifiedOriginalMode40JingyantinPack} from "./original-mode40-jingyantin-resources.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {isVerifiedOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {isVerifiedOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {isVerifiedOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import { isVerifiedOriginalMode21XianshiPack } from "./original-mode21-xianshi-resources.mjs";
import { isVerifiedOriginalFightBgmTrack, getOriginalFightBgmBuffer } from "./original-stock-fight-bgm.mjs";
import {isOriginalArcadeCandidateEntry,isOriginalMode22SasukePlayerEntry} from "./original-arcade-candidate-entry.mjs";
import {isStockArcadeCandidateFirstStage,readStockArcadeBleachStage,isStockArcadeVillageFirstStage,isStockArcadeBleachFirstStage,isStockArcadeNarutoFirstStage} from "./stock-arcade-mission.mjs";
import { isStockReceiptedLoadingReady } from "./stock-initial-loading-state.mjs";

import {isVerifiedOriginalMode22IchigoGroundU} from "./original-mode22-ichigo-ground-u.mjs";

const guards=Object.freeze({
  walk:isVerifiedOriginalWalkPack,jump:isVerifiedOriginalJumpPack,basic:isVerifiedOriginalFirstJPack,
  ichigoGroundU:isVerifiedOriginalMode22IchigoGroundU,arcadeGroundU:isOriginalArcadeGroundU,ichigoJ3:isOriginalIchigoThirdJ,arcadeUpJ:isOriginalIchigoUpJCombat,arcadeDownJ:isOriginalIchigoDownJ,arcadeBisha:isOriginalIchigoGroundBisha,arcadeBishaCutIn:isOriginalStockBishaCutIn,arcadeJumpFx:isVerifiedOriginalStockAirJumpFx,arcadeDashArt:isVerifiedOriginalStockGroundDashArt,arcadeDashFx:isVerifiedStockGroundDashFx,arcadeAirJ:isOriginalIchigoAirJ,arcadeAirU:isOriginalIchigoAirU,narutoGroundBisha:isOriginalNarutoGroundBisha,narutoUpperBisha:isOriginalNarutoUpBisha,narutoFormDash:isOriginalNarutoYwDash,narutoFormGuard:isOriginalNarutoOneTailGuard,narutoFormReplacement:isOriginalStockNarutoReplacement,narutoFormSI:isOriginalNarutoOneTailSI,narutoFormWI:isOriginalNarutoOneTailWI,narutoFormI:isOriginalNarutoOneTailI,narutoFormThrow2:isOriginalNarutoOneTailThrow2,narutoFormThrow1:isOriginalNarutoOneTailThrow1,narutoFormUpJ:isOriginalNarutoOneTailUpJ,narutoFormDownJ:isOriginalNarutoOneTailDownJ,narutoFormUpU:isOriginalNarutoOneTailUpU,narutoFormDownU:isOriginalNarutoOneTailDownU,narutoFormU:isOriginalNarutoOneTailU,narutoFourGuard:isOriginalNarutoFourTailGuard,narutoFourAirU:isOriginalNarutoFourTailAirU,narutoFormAirJ:isOriginalNarutoOneTailAirJ,narutoFormAirU:isOriginalNarutoOneTailAirU,narutoFourAirJ:isOriginalNarutoFourTailAirJ,narutoFourJump:isOriginalNarutoFourTailJump,narutoFourDash:isOriginalNarutoFourTailDash,narutoFourThrow2:isOriginalNarutoFourTailThrow2,narutoFourThrow1:isOriginalNarutoFourTailThrow1,narutoFourSI:isOriginalNarutoFourTailSI,narutoFourI:isOriginalNarutoFourTailI,narutoFourWI:isOriginalNarutoFourTailWI,narutoFourSJ:isOriginalNarutoFourTailSJ,narutoFourWU:isOriginalNarutoFourTailWU,narutoFourWJ:isOriginalNarutoFourTailWJ,narutoFourU:isOriginalNarutoFourTailU,narutoFourDownU:isOriginalNarutoFourTailDownU,narutoFourWinner:isOriginalNarutoFourTailWinner,narutoFourJ4:isOriginalNarutoFourTailJ4,narutoFourJ:isOriginalNarutoFourTailFirstJ,narutoFourTail:isOriginalNarutoFourTailWankai,narutoFourMotion:isOriginalNarutoFourTailMotion,narutoWankai:isOriginalNarutoWankai,narutoFormHurt:isOriginalNarutoYwReactions,narutoFormJ:isOriginalNarutoYwFirstJ,narutoFormChain:isOriginalNarutoOneTailChain,narutoFormMotion:isOriginalNarutoYwMotion,narutoDownBisha:isOriginalNarutoDownBisha,narutoCutIn:isOriginalStockBishaCutIn,narutoThrow2:isOriginalNarutoThrow2Combat,narutoThrow1:isOriginalNarutoThrow1,narutoThrow1Contact:isOriginalNarutoThrow1Contact,narutoAirUFloor:isOriginalNarutoAirUFloor,narutoAirU:isOriginalNarutoAirU,narutoAirJ:isOriginalNarutoAirJ,narutoDownU:isOriginalNarutoDownU,narutoUpJ:isOriginalNarutoUpJ,narutoDownJ:isOriginalNarutoDownJCombat,narutoJ4Floor:isOriginalNarutoJ4Floor,narutoJ4:isOriginalNarutoJ4,narutoJ4Heavy:isVerifiedOriginalStockHeavyHit,narutoChain:isOriginalNarutoJChain,narutoGroundU:isOriginalNarutoGroundU,magicGuard:isOriginalStockLightMagicGuard,guardBreak:isOriginalStockGuardBreakEffects,
  chain:isVerifiedOriginalSecondJPack,ichigoGuard:isVerifiedOriginalStockIchigoGuard,guard:isVerifiedOriginalNarutoGuardPack,reciprocal:isVerifiedOriginalLocal2pPack,
  actor:isVerifiedOriginalKonActor,audio:isVerifiedOriginalKonAudio,effects:isVerifiedOriginalKonEffects,buff:isVerifiedOriginalKonOwnerBuffEffects,
});
const garraGuards=Object.freeze({
  actor:isVerifiedOriginalGarraAssist,audio:isVerifiedOriginalGarraAudio,hitAudio:isVerifiedOriginalGarraHitAudio,
  effects:isVerifiedOriginalGarraEffects,common:isVerifiedOriginalKonEffects,
});
const ownedRecords=new WeakSet(),ownedKonRecords=new WeakSet(),ownedSaiRecords=new WeakSet(),ownedGarraRecords=new WeakSet(),ownedMapRecords=new WeakSet(),ownedBgmRecords=new WeakSet();
const ownedArcadeOrihimeRecords=new WeakSet(),ownedArcadeUryuuRecords=new WeakSet();
const ownedArcadeObitoRecords=new WeakSet();
const ownedArcadeTsunateRecords=new WeakSet();
const ownedArcadeItachiRecords=new WeakSet();
const ownedArcadeSuigetsuRecords=new WeakSet();
const ownedArcadeShikamaruRecords=new WeakSet();
const ownedSuigetsuRecords=new WeakSet();
const ownedKenpachiRecords=new WeakSet();
const ownedShishioRecords=new WeakSet();
const ownedMinatoRecords=new WeakSet();
const ownedWhite2Records=new WeakSet();
const ownedByakuyaRecords=new WeakSet();
const ownedMadaraRecords=new WeakSet();
const ownedNemuRecords=new WeakSet();
const ownedTsuchikageRecords=new WeakSet();
const ownedKimimaroRecords=new WeakSet();
const ownedJiraiyaRecords=new WeakSet();
const ownedSoifonRecords=new WeakSet();
const ownedRangikuRecords=new WeakSet();
const ownedYamamotoRecords=new WeakSet();
const ownedPadipataRecords=new WeakSet();
const ownedTemariRecords=new WeakSet();
const ownedYoruichiRecords=new WeakSet();
const ownedHalibelRecords=new WeakSet();
const ownedHinataRecords=new WeakSet();
const ownedInoRecords=new WeakSet();
const ownedStakeRecords=new WeakSet();
const ownedYinRecords=new WeakSet();
const ownedGrimmjowRecords=new WeakSet();
const ownedYachiruRecords=new WeakSet();
const ownedUryuuRecords=new WeakSet();
const ownedOrihimeRecords=new WeakSet();
const ownedObitoRecords=new WeakSet();
const ownedTsunateRecords=new WeakSet();
const ownedItachiRecords=new WeakSet();
const ownedShikamaruRecords=new WeakSet();
const ownedTentenRecords=new WeakSet();
const ownedBattleResources=new WeakSet(),bundleReceipts=new WeakMap();
export function ownsStockBattleLoadingReceipts(resources,receipts){
  const own=bundleReceipts.get(resources);
  return ownedBattleResources.has(resources)&&!!own&&Array.isArray(receipts)&&receipts.length===6&&
    own.every((r,i)=>r===receipts[i]);
}
export const isVerifiedStockBattleResources=resources=>ownedBattleResources.has(resources);
const mapRoles=Object.freeze(["background","stage-geometry","foreground"]);
const noFrontMapRoles=Object.freeze(["background","stage-geometry","foreground-absent"]);
const cityLineup=Object.freeze([
  Object.freeze({id:"ichigo",url:"assets/bgm/ichigo.mp3",rate:1}),
  Object.freeze({id:"naruto",url:"assets/bgm/minren.mp3",rate:1}),
  Object.freeze({id:"map",url:"assets/bgm/city.mp3",rate:1}),
]);
const rukiaBgmLineup=id=>Object.freeze([Object.freeze({id,url:"assets/bgm/bleach.mp3",rate:.7}),...cityLineup.slice(1)]);
const stageLineup=file=>Object.freeze([...cityLineup.slice(0,2),Object.freeze({id:"map",url:"assets/bgm/"+file+".mp3",rate:1})]);
const villageLineup=stageLineup("village"),windLineup=stageLineup("wind"),pubuLineup=stageLineup("pubu"),waterLineup=stageLineup("water"),shandongLineup=stageLineup("shandong");
// Training Rukia's currently verified host is Xianshi-only; never admit it on the second map until tested.
const windStage=id=>id==="jianchang"||id==="senlin"||id==="louding"||id==="shuangji"||id==="jingyantin";
const villageStage=id=>id==="liuhunjie"||id==="muyecun"||id==="yuzhibocun"||id==="wuyingcun"||id==="zoulang";
const playableMap=(id,mode,p1)=>mode===20?id==="muyecun":id==="xianshi"||(mode===40&&p1==="ichigo"&&(villageStage(id)||windStage(id)||id==="pubu"||id==="wenquan"||id==="shihunjietongdao"));
const mapVerified=p=>isVerifiedOriginalMode40JingyantinPack(p)||isVerifiedOriginalMode40ShuangjiPack(p)||isVerifiedOriginalMode40ShihunjietongdaoPack(p)||isVerifiedOriginalMode40ZoulangPack(p)||isVerifiedOriginalMode40WuyingcunPack(p)||isVerifiedOriginalMode40WenquanPack(p)||isVerifiedOriginalMode40YuzhibocunPack(p)||isVerifiedOriginalMode40PubuPack(p)||isVerifiedOriginalMode40LoudingPack(p)||isVerifiedOriginalMode40SenlinPack(p)||isVerifiedOriginalMode40JianchangPack(p)||isVerifiedOriginalMode21XianshiPack(p)||isVerifiedOriginalMode40LiuhunjiePack(p)||isVerifiedOriginalMode40MuyecunPack(p);
const garraRoles=Object.freeze(["actor-timeline","detached-attacker","actor-and-effect-audio","type5-contact-audio","portal-and-hit-effects","common-bisha"]);
const konRoles=Object.freeze(["actor-timeline","actor-and-effect-audio","portal-and-bisha","owner-power-effects"]);
const fixedSeatIdentity=Object.freeze({1:"ichigo",2:"naruto"});
const roleIds=Object.freeze({
  ichigo:Object.freeze(["idle","walk","jump","first-j","second-j","standing-hurt"]),
  rukia:Object.freeze(["idle","walk","jump","first-j","second-j","third-j","ground-u","down-j","up-j","up-u","down-u","ground-guard","standing-hurt","hud-portrait"]),
  rukia_shijie:Object.freeze(["idle","walk","jump","first-j","second-j","third-j","fourth-j","ground-u","down-j","up-j","up-u","down-u","ground-guard","standing-hurt","hud-portrait"]),
  naruto:Object.freeze(["idle","walk","jump","first-j","ground-guard","standing-hurt"]),
});

function isDrawable(packed,id){
  return typeof packed?.images?.[id]==="object"&&packed.images[id]!==null;
}

function validateFighterPacks(id,packs){
  if(["kenpachi","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","chad","ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kakashi","lee","neji","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu"].includes(id))return isOriginalArcadeSecondFighter(packs?.stageTwo,id);
  if(id==="sakura"||id==="sasuke")return isOriginalArcadeCandidateEntry(packs?.candidate,id);
  if(["rukia","rukia_shijie"].includes(id))return isOriginalRukiaTrainingResource(packs?.rukia,id);
  if(!Object.hasOwn(roleIds,id)||!packs)return false;
  for(const key of ["walk","jump","basic","reciprocal"]){
    if(!guards[key](packs[key])||!isDrawable(packs[key],id))return false;
  }
  if(!findOriginalWalkCell(packs.walk,id,"stand",1)||!findOriginalWalkCell(packs.walk,id,"walk",10)||
    !findOriginalJumpCell(packs.jump,id,54))return false;
  if(id==="ichigo"){
    return (packs.ichigoThrow2==null||isOriginalStockIchigoThrow2(packs.ichigoThrow2))&&(packs.ichigoThrow==null||isOriginalStockIchigoThrow(packs.ichigoThrow))&&(packs.zhao3Floor==null||isOriginalZhao3Floor(packs.zhao3Floor))&&
      (packs.zhao3Hurt==null||isVerifiedOriginalIchigoZhao3Hurt(packs.zhao3Hurt))&&(packs.arcadeIchigoHurtVoice==null||isOriginalIchigoHurtVoice(packs.arcadeIchigoHurtVoice))&&
(packs.arcadeAirU==null||guards.arcadeAirU(packs.arcadeAirU))&&(packs.arcadeBisha==null||guards.arcadeBisha(packs.arcadeBisha))&&(packs.arcadeBishaCutIn==null||guards.arcadeBishaCutIn(packs.arcadeBishaCutIn))&&(packs.arcadeDownJ==null||guards.arcadeDownJ(packs.arcadeDownJ))&&(packs.arcadeUpJ==null||guards.arcadeUpJ(packs.arcadeUpJ))&&(packs.ichigoJ3==null||guards.ichigoJ3(packs.ichigoJ3))&&(packs.ichigoGroundU==null||guards.ichigoGroundU(packs.ichigoGroundU))&&(packs.arcadeGroundU==null||guards.arcadeGroundU(packs.arcadeGroundU))&&
      (packs.ichigoGuard==null||guards.ichigoGuard(packs.ichigoGuard))&&
      guards.chain(packs.chain)&&isDrawable(packs.chain,id)&&
      Boolean(findOriginalFirstJCell(packs.basic,id,"attack",131)&&findOriginalSecondJCell(packs.chain,id,148)&&
        findOriginalLocal2pCell(packs.reciprocal,id,"hurt",777));
  }
  return (packs.narutoChain==null||isOriginalNarutoJChain(packs.narutoChain))&&(packs.zhao3Fx==null||isVerifiedOriginalZhao3ContactFx(packs.zhao3Fx))&&
    (packs.narutoFormDash==null||isOriginalNarutoYwDash(packs.narutoFormDash))&&(packs.narutoFormGuard==null||isOriginalNarutoOneTailGuard(packs.narutoFormGuard))&&(packs.narutoFormReplacement==null||isOriginalStockNarutoReplacement(packs.narutoFormReplacement))&&(packs.narutoFormSI==null||isOriginalNarutoOneTailSI(packs.narutoFormSI))&&(packs.narutoFormWI==null||isOriginalNarutoOneTailWI(packs.narutoFormWI))&&(packs.narutoFormI==null||isOriginalNarutoOneTailI(packs.narutoFormI))&&(packs.narutoFormThrow2==null||isOriginalNarutoOneTailThrow2(packs.narutoFormThrow2))&&(packs.narutoFormThrow1==null||isOriginalNarutoOneTailThrow1(packs.narutoFormThrow1))&&(packs.narutoFormUpJ==null||isOriginalNarutoOneTailUpJ(packs.narutoFormUpJ))&&(packs.narutoFormDownJ==null||isOriginalNarutoOneTailDownJ(packs.narutoFormDownJ))&&(packs.narutoFormUpU==null||isOriginalNarutoOneTailUpU(packs.narutoFormUpU))&&(packs.narutoFormDownU==null||isOriginalNarutoOneTailDownU(packs.narutoFormDownU))&&(packs.narutoFormU==null||isOriginalNarutoOneTailU(packs.narutoFormU))&&(packs.narutoFourGuard==null||isOriginalNarutoFourTailGuard(packs.narutoFourGuard))&&(packs.narutoFourAirU==null||isOriginalNarutoFourTailAirU(packs.narutoFourAirU))&&(packs.narutoFormAirJ==null||isOriginalNarutoOneTailAirJ(packs.narutoFormAirJ))&&(packs.narutoFormAirU==null||isOriginalNarutoOneTailAirU(packs.narutoFormAirU))&&(packs.narutoFourAirJ==null||isOriginalNarutoFourTailAirJ(packs.narutoFourAirJ))&&(packs.narutoFourJump==null||isOriginalNarutoFourTailJump(packs.narutoFourJump))&&(packs.narutoFourDash==null||isOriginalNarutoFourTailDash(packs.narutoFourDash))&&(packs.narutoFourThrow2==null||isOriginalNarutoFourTailThrow2(packs.narutoFourThrow2))&&(packs.narutoFourThrow1==null||isOriginalNarutoFourTailThrow1(packs.narutoFourThrow1))&&(packs.narutoFourSI==null||isOriginalNarutoFourTailSI(packs.narutoFourSI))&&(packs.narutoFourI==null||isOriginalNarutoFourTailI(packs.narutoFourI))&&(packs.narutoFourWI==null||isOriginalNarutoFourTailWI(packs.narutoFourWI))&&(packs.narutoFourSJ==null||isOriginalNarutoFourTailSJ(packs.narutoFourSJ))&&(packs.narutoFourWU==null||isOriginalNarutoFourTailWU(packs.narutoFourWU))&&(packs.narutoFourWJ==null||isOriginalNarutoFourTailWJ(packs.narutoFourWJ))&&(packs.narutoFourU==null||isOriginalNarutoFourTailU(packs.narutoFourU))&&(packs.narutoFourDownU==null||isOriginalNarutoFourTailDownU(packs.narutoFourDownU))&&(packs.narutoFourWinner==null||isOriginalNarutoFourTailWinner(packs.narutoFourWinner))&&(packs.narutoFourJ4==null||isOriginalNarutoFourTailJ4(packs.narutoFourJ4))&&(packs.narutoFourJ==null||isOriginalNarutoFourTailFirstJ(packs.narutoFourJ))&&(packs.narutoFourTail==null||isOriginalNarutoFourTailWankai(packs.narutoFourTail))&&(packs.narutoFourMotion==null||isOriginalNarutoFourTailMotion(packs.narutoFourMotion))&&(packs.narutoWankai==null||isOriginalNarutoWankai(packs.narutoWankai))&&(packs.narutoFormHurt==null||isOriginalNarutoYwReactions(packs.narutoFormHurt))&&(packs.narutoFormChain==null||isOriginalNarutoOneTailChain(packs.narutoFormChain))&&(packs.narutoFormJ==null||isOriginalNarutoYwFirstJ(packs.narutoFormJ))&&(packs.narutoFormMotion==null||isOriginalNarutoYwMotion(packs.narutoFormMotion))&&(packs.narutoDownBisha==null||isOriginalNarutoDownBisha(packs.narutoDownBisha))&&(packs.narutoUpperBisha==null||isOriginalNarutoUpBisha(packs.narutoUpperBisha))&&(packs.narutoGroundBisha==null||isOriginalNarutoGroundBisha(packs.narutoGroundBisha))&&(packs.narutoCutIn==null||isOriginalStockBishaCutIn(packs.narutoCutIn))&&(packs.narutoThrow2==null||isOriginalNarutoThrow2Combat(packs.narutoThrow2))&&(packs.narutoThrow1==null||isOriginalNarutoThrow1(packs.narutoThrow1))&&(packs.narutoThrow1Contact==null||isOriginalNarutoThrow1Contact(packs.narutoThrow1Contact))&&(packs.narutoAirUFloor==null||isOriginalNarutoAirUFloor(packs.narutoAirUFloor))&&(packs.narutoAirU==null||isOriginalNarutoAirU(packs.narutoAirU))&&(packs.narutoAirJ==null||isOriginalNarutoAirJ(packs.narutoAirJ))&&(packs.narutoZhao3==null||isOriginalNarutoZhao3(packs.narutoZhao3))&&guards.guard(packs.guard)&&isDrawable(packs.guard,id)&&
    Boolean(findOriginalLocal2pCell(packs.reciprocal,id,"attack",132)&&findOriginalNarutoGuardCell(packs.guard,1018)&&
      findOriginalFirstJCell(packs.basic,id,"hurt",1033));
}

function validateKonPacks(packs){
  if(!packs||!["actor","audio","effects","buff"].every(name=>guards[name](packs[name])))return false;
  const {actor,audio,effects,buff}=packs;
  const sounds=getOriginalKonAudioBuffers(audio);
  return actor.image.width>0&&actor.image.height>0&&
    [2,37,62,69,100].every(frame=>findOriginalKonActorCell(actor,frame)?.sw>0)&&
    ORIGINAL_KON_AUDIO_IDS.every(id=>sounds?.[id]?.length>0)&&
    Boolean(readOriginalKonEffectFrame(effects,"portal",0)?.cell&&readOriginalKonEffectFrame(effects,"flash",0)?.cell&&
      readOriginalKonOwnerBuffEffectFrame(buff,"grant",0)?.cell&&readOriginalKonOwnerBuffEffectFrame(buff,"sustain",0)?.cell);
}

function validateGarraPacks(packs){
  if(!packs||!Object.entries(garraGuards).every(([name,verify])=>verify(packs[name])))return false;
  const {actor,audio,hitAudio,effects,common}=packs;
  const sounds=getOriginalGarraAudioBuffers(audio);
  return isDrawable(actor,"actor")&&isDrawable(actor,"attacker")&&
    [2,16,38,44,83].every(frame=>findOriginalGarraAssistCell(actor,"actor",frame)?.sw>0)&&
    [1,7,9,29].every(frame=>findOriginalGarraAssistCell(actor,"attacker",frame)?.sw>0)&&
    ORIGINAL_GARRA_AUDIO_IDS.every(id=>sounds?.[id]?.length>0)&&getOriginalGarraHitAudioBuffer(hitAudio)?.length===9216&&
    Boolean(readOriginalGarraEffectFrame(effects,"naruto-portal",0)?.cell&&readOriginalGarraEffectFrame(effects,"hit-type5",0)?.cell&&
      readOriginalKonEffectFrame(common,"flash",0)?.cell);
}

// Team loading owns six resource records instead of the two-player executor's
// fixed seat slots. Share the exact existing cryptographic/source checks only.
export const verifyStockTeamFighterMedia=(id,packs)=>validateFighterPacks(id,packs)&&(!["rukia","rukia_shijie"].includes(id)||isOriginalRukiaTeamIntro(packs?.rukiaIntro,id));
export const verifyStockTeamAssistMedia=(id,packs)=>id==="kon"?validateKonPacks(packs):id==="garra"&&validateGarraPacks(packs);
export const verifyStockTeamMapMedia=(id,packs)=>mapVerified(packs)&&packs.scene===id;

function sameTrack(a,b){
  return a?.id===b.id&&a.url===b.url&&a.rate===b.rate;
}
function canonicalBgmJob(job,bgmLineup){
  return Array.isArray(job.tracks)&&job.tracks.length===bgmLineup.length&&
    bgmLineup.every((track,i)=>sameTrack(job.tracks[i],track));
}

export function isVerifiedStockBgmLoadingReceipt(receipt){
  return ownedBgmRecords.has(receipt);
}

export function isVerifiedStockMapLoadingReceipt(receipt){
  return ownedMapRecords.has(receipt);
}

export function isVerifiedStockGarraLoadingReceipt(receipt){
  return ownedGarraRecords.has(receipt);
}

export const isVerifiedStockArcadeUryuuLoadingReceipt=receipt=>ownedArcadeUryuuRecords.has(receipt);

export function isVerifiedStockKonLoadingReceipt(receipt){
  return ownedKonRecords.has(receipt);
}

export function isVerifiedStockFighterLoadingReceipt(receipt){
  return ownedRecords.has(receipt);
}

// `loadFighterPacks` is a caller-owned factory of fresh native pack instances
// using audited pins. Promise completion alone is insufficient. The branded
// results are retained and disposed along with this session; do not pass in
// pre-existing packs owned by another battle or view.
export function createStockLoadingFighterExecutor({loadFighterPacks,loadKonPacks,loadSaiPacks,loadTentenPacks,loadShikamaruPacks,loadSuigetsuPacks,loadItachiPacks,loadTsunatePacks,loadObitoPacks,loadOrihimePacks,loadUryuuPacks,loadYachiruPacks,loadKenpachiPacks,loadByakuyaPacks,loadWhite2Packs,loadMinatoPacks,loadShishioPacks,loadMadaraPacks,loadNemuPacks,loadTsuchikagePacks,loadKimimaroPacks,loadJiraiyaPacks,loadSoifonPacks,loadRangikuPacks,loadYamamotoPacks,loadPadipataPacks,loadTemariPacks,loadYoruichiPacks,loadHalibelPacks,loadHinataPacks,loadInoPacks,loadStakePacks,loadYinPacks,loadGrimmjowPacks,loadArcadeShikamaruPacks,loadArcadeSuigetsuPacks,loadArcadeItachiPacks,loadArcadeTsunatePacks,loadArcadeObitoPacks,loadArcadeOrihimePacks,loadGarraPacks,loadMapPack,loadBgmTrack,onCallback,onBoundary,mode=21,mission=null,oppositeCatalog=null}={}){
  const oppositeThird=mode===20&&isStockArcadeOppositeWinnerThirdStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeFourth=mode===20&&isStockArcadeOppositeWinnerFourthStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeFifth=mode===20&&isStockArcadeOppositeWinnerFifthStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeSixth=mode===20&&isStockArcadeOppositeWinnerSixthStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeSeventh=mode===20&&isStockArcadeOppositeWinnerSeventhStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeEighth=mode===20&&isStockArcadeOppositeWinnerEighthStage(mission)&&!!readStockArcadeBleachStage(mission);
  const oppositeStage=oppositeEighth||oppositeSeventh||oppositeSixth||oppositeFifth||oppositeFourth||oppositeThird||mode===20&&isStockArcadeOppositeWinnerSecondStage(mission)&&!!readStockArcadeBleachStage(mission);
  const loadOpposite=oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth?loadOriginalArcadeBleachThirdResource:loadOriginalArcadeBleachSecondResource;
  const ownsOpposite=oppositeThird||oppositeFourth||oppositeFifth||oppositeSixth||oppositeSeventh||oppositeEighth?ownsOriginalArcadeBleachThirdResource:ownsOriginalArcadeBleachSecondResource;
  const oppositeRecords=[];
  const bleachFirst=mode===20&&isStockArcadeBleachFirstStage(mission);
  const secondStage=mode===20&&isStockArcadeWinnerNextStage(mission);
  const thirdStage=mode===20&&isStockArcadeWinnerThirdStage(mission);
  const fourthStage=mode===20&&isStockArcadeWinnerFourthStage(mission);
  const fifthStage=mode===20&&isStockArcadeWinnerFifthStage(mission);
  const sixthStage=mode===20&&isStockArcadeWinnerSixthStage(mission);
  const seventhStage=mode===20&&isStockArcadeWinnerSeventhStage(mission);
  const eighthStage=mode===20&&isStockArcadeWinnerEighthStage(mission);
  const advancedStage=secondStage||thirdStage||fourthStage||fifthStage||sixthStage||seventhStage||eighthStage;
  if(![20,21,22,40].includes(mode)||(mode===20&&!advancedStage&&!bleachFirst&&!oppositeStage&&!isStockArcadeVillageFirstStage(mission)))throw new TypeError("Original executor mode required");
  if(typeof loadFighterPacks!=="function"||(loadKonPacks!=null&&typeof loadKonPacks!=="function")||
      (loadGarraPacks!=null&&typeof loadGarraPacks!=="function")||(loadMapPack!=null&&typeof loadMapPack!=="function")||
      (loadBgmTrack!=null&&typeof loadBgmTrack!=="function")||typeof onCallback!=="function"||typeof onBoundary!=="function"){
    throw new TypeError("Original fighter resource loader and lifecycle callbacks required");
  }
  const controller=new AbortController(), retained=new Set(), seen=new WeakSet(), receipts=[], handled=[], handledJobs=[];
  let active=null,stopped=null,queueTotal=null,fighterDispatched=0,assistDispatched=0,mapDispatched=0;
  let bgmDispatched=0,bgmTracksDispatched=0,claimed=false;
  const admittedFighter=job=>mode===20?job.id===(job.seat===1?mission.p1.fighter:mission.p2.fighter):job.id===fixedSeatIdentity[job.seat]||(mode===22&&job.seat===1&&job.id==="sasuke")||(mode===40&&job.seat===1&&["rukia","rukia_shijie"].includes(job.id))||(mode===40&&job.seat===2&&receipts[0]?.id==="ichigo"&&["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(job.id));
  const mapAllowed=id=>oppositeStage?id===mission.map&&id===(oppositeEighth?"shuangji":oppositeSeventh?"jingyantin":oppositeSixth?"shuangji":oppositeFifth?"shihunjietongdao":oppositeFourth?"zoulang":oppositeThird?"liuhunjie":"xianshi"):bleachFirst?id===mission.map&&id==="jianchang":eighthStage?id===mission.map&&id==="senlin":seventhStage?id===mission.map&&id==="wuyingcun":sixthStage?id===mission.map&&id==="wenquan":fifthStage?id===mission.map&&id==="yuzhibocun":fourthStage?id===mission.map&&id==="pubu":thirdStage?id===mission.map&&id==="louding":secondStage?id===mission.map&&id==="senlin":mode===40&&(ownedTentenRecords.has(receipts[2])||ownedShikamaruRecords.has(receipts[2])||ownedSuigetsuRecords.has(receipts[2])||ownedItachiRecords.has(receipts[2])||ownedTsunateRecords.has(receipts[2])||ownedObitoRecords.has(receipts[2])||ownedOrihimeRecords.has(receipts[2])||ownedUryuuRecords.has(receipts[2])||ownedYachiruRecords.has(receipts[2])||ownedKenpachiRecords.has(receipts[2])||ownedByakuyaRecords.has(receipts[2])||ownedWhite2Records.has(receipts[2])||ownedMinatoRecords.has(receipts[2])||ownedShishioRecords.has(receipts[2])||ownedMadaraRecords.has(receipts[2])||ownedNemuRecords.has(receipts[2])||ownedTsuchikageRecords.has(receipts[2])||ownedKimimaroRecords.has(receipts[2])||ownedJiraiyaRecords.has(receipts[2])||ownedSoifonRecords.has(receipts[2])||ownedRangikuRecords.has(receipts[2])||ownedYamamotoRecords.has(receipts[2])||ownedPadipataRecords.has(receipts[2])||ownedTemariRecords.has(receipts[2])||ownedYoruichiRecords.has(receipts[2])||ownedHalibelRecords.has(receipts[2])||ownedHinataRecords.has(receipts[2])||ownedInoRecords.has(receipts[2])||ownedStakeRecords.has(receipts[2])||ownedYinRecords.has(receipts[2])||ownedGrimmjowRecords.has(receipts[2])||["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(receipts[1]?.id))?id==="xianshi":playableMap(id,mode,receipts[0]?.id);
  const enemyAssistReceipt=r=>oppositeStage?(oppositeEighth?ownedYinRecords:oppositeSeventh?ownedGrimmjowRecords:oppositeSixth?ownedKenpachiRecords:oppositeFifth?ownedArcadeOrihimeRecords:oppositeFourth?ownedYachiruRecords:oppositeThird?ownedArcadeUryuuRecords:ownedKonRecords).has(r):bleachFirst?ownedArcadeOrihimeRecords.has(r):(seventhStage||eighthStage)?ownedArcadeObitoRecords.has(r):sixthStage?ownedArcadeTsunateRecords.has(r):fifthStage?ownedArcadeItachiRecords.has(r):fourthStage?ownedArcadeSuigetsuRecords.has(r):thirdStage?ownedArcadeShikamaruRecords.has(r):secondStage?ownedTentenRecords.has(r):mode===20?ownedSaiRecords.has(r):isVerifiedStockGarraLoadingReceipt(r);
  const soundLineup=()=>["rukia","rukia_shijie"].includes(receipts[0]?.id)?rukiaBgmLineup(receipts[0].id):mode===40&&receipts[4]?.id==="shihunjietongdao"?shandongLineup:mode===40&&receipts[4]?.id==="wenquan"?waterLineup:mode===40&&receipts[4]?.id==="pubu"?pubuLineup:mode===40&&windStage(receipts[4]?.id)?windLineup:villageStage(receipts[4]?.id)?villageLineup:cityLineup;
  // Leave unrelated mode/map sound selection intact; only a signed first-stage candidate differs.
  const encounterSoundLineup=()=>{
    const id=receipts[1]?.id;
    if(mode===22&&receipts[0]?.id==="sasuke")return Object.freeze([Object.freeze({id:"sasuke",url:"assets/bgm/sasuke.mp3",rate:1}),cityLineup[1],cityLineup[2]]);
    if(bleachFirst)return Object.freeze([cityLineup[1],Object.freeze({id,url:id==="ichigo_zero"?"assets/bgm/ichigo.mp3":"assets/bgm/bleach.mp3",rate:id==="ichigo_zero"?1:.7}),windLineup[2]]);
    if(eighthStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/narutoboss.mp3",rate:1}),windLineup[2]]);
    if(seventhStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/naruto.mp3",rate:.7}),villageLineup[2]]);
    if(sixthStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:id==="naruto_xianren"?"assets/bgm/minren.mp3":"assets/bgm/naruto.mp3",rate:id==="naruto_xianren"?1:.7}),waterLineup[2]]);
    if(fifthStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/sasuke.mp3",rate:.7}),villageLineup[2]]);
    if(fourthStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/sasuke.mp3",rate:id==="sasuke_xz"?1:.8}),pubuLineup[2]]);
    if(advancedStage)return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/naruto.mp3",rate:.7}),windLineup[2]]);
    if(mode===40&&["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/ichigo.mp3",rate:1}),cityLineup[2]]);
    if(mode===40&&["obito","madara"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/narutoboss.mp3",rate:1}),cityLineup[2]]);
    if(mode===40&&id==="toushirou_wanjie")return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/bleach.mp3",rate:.9}),cityLineup[2]]);
    if(mode===40&&id==="kenpachi")return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/bleach.mp3",rate:.8}),cityLineup[2]]);
    if(mode===40&&["mayuri","aizen","ulquiorra","kenshin"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/bleachboss.mp3",rate:1}),cityLineup[2]]);
    if(mode===40&&id==="byakuya_wanjie")return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/bleach.mp3",rate:.9}),cityLineup[2]]);
    if(mode===40&&["uryuu","chad","grimmjow","ikkaku","toushirou","yin","orihime","renji","byakuya","soifon"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/bleach.mp3",rate:.7}),cityLineup[2]]);
    if(mode===40&&["naruto_yw","naruto_xianren"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:"assets/bgm/minren.mp3",rate:1}),cityLineup[2]]);
    if(mode===40&&["didala","sasuke","lee","neji","kakashi","kakashi_sw","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","orochimaru","jiraiya","pain","konan","madara"].includes(id))return Object.freeze([cityLineup[0],Object.freeze({id,url:["sasuke","karin","sasuke_xz","sasuke_zy","juggo","itachi"].includes(id)?"assets/bgm/sasuke.mp3":"assets/bgm/naruto.mp3",rate:["karin","juggo"].includes(id)?.8:["sasuke","sasuke_xz","sasuke_zy"].includes(id)?1:.7}),cityLineup[2]]);
    if(mode===20&&!advancedStage&&["sakura","sasuke"].includes(id))return Object.freeze([cityLineup[0],
      Object.freeze({id,url:id==="sakura"?"assets/bgm/naruto.mp3":"assets/bgm/sasuke.mp3",rate:id==="sakura"?.7:1}),villageLineup[2]]);
    return soundLineup();
  };
  function retain(pack,keep){
    if(keep)retained.add(pack);
    else if(!retained.has(pack))pack.dispose?.();
  }
  function release(packs,{keep=false,isGarra=false,isMap=false}={}){
    if(isOriginalArcadeSecondFighter(packs?.stageTwo)){retain(packs.stageTwo,keep);return;}
    if(isOriginalArcadeOrihime(packs)||isTrainingKenpachiAssistResources(packs)||isTrainingByakuyaAssistResources(packs)||isTrainingWhite2AssistResources(packs)||isTrainingMinatoAssistResources(packs)||isTrainingShishioAssistResources(packs)||isTrainingMadaraAssistResources(packs)||isTrainingNemuAssistResources(packs)||isTrainingTsuchikageAssistResources(packs)||isTrainingKimimaroAssistResources(packs)||isTrainingJiraiyaAssistResources(packs)||isTrainingSoifonAssistResources(packs)||isTrainingRangikuAssistResources(packs)||isTrainingYamamotoAssistResources(packs)||isTrainingPadipataAssistResources(packs)||isTrainingTemariAssistResources(packs)||isTrainingYoruichiAssistResources(packs)||isTrainingHalibelAssistResources(packs)||isTrainingHinataAssistResources(packs)||isTrainingInoAssistResources(packs)||isTrainingStakeAssistResources(packs)||isTrainingYinAssistResources(packs)||isTrainingGrimmjowAssistResources(packs)||isTrainingYachiruAssistResources(packs)||isTrainingUryuuAssistResources(packs)||isTrainingOrihimeAssistResources(packs)||isTrainingObitoAssistResources(packs)||isTrainingTsunateAssistResources(packs)||isTrainingItachiAssistResources(packs)||isOriginalArcadeObito(packs)||isOriginalArcadeTsunate(packs)||isOriginalArcadeItachiAssist(packs)||isOriginalArcadeSuigetsu(packs)||isOriginalSuigetsu(packs)||isOriginalArcadeShikamaru(packs)||isOriginalShikamaru(packs)||isOriginalTenten(packs)){retain(packs,keep);return;}
    if(isOriginalArcadeCandidateEntry(packs?.candidate)||isOriginalMode22SasukePlayerEntry(packs?.candidate)){retain(packs.candidate,keep);return;}
    if(isTrainingSaiResources(packs)){retain(packs,keep);return;}
    if(isOriginalRukiaTrainingResource(packs?.rukia)){retain(packs.rukia,keep);return;}
    if(isMap){
      if(mapVerified(packs))retain(packs,keep);
      return;
    }
    const visited=new Set();
    for(const [key,isVerified] of Object.entries(isGarra?garraGuards:guards)){
      const value=packs?.[key];
      if(visited.has(value)||!isVerified(value))continue;
      visited.add(value);
      retain(value,keep);
    }
  }
  function stop(job,reason){
    stopped=Object.freeze({type:"loading-resource-boundary",job,reason});
    onBoundary(stopped);
  }
  function failResource(job,reason){
    active=null;
    stopped=Object.freeze({type:"loading-resource-error",job,reason});
    onCallback(Object.freeze({type:"fail",job,error:reason}));
  }
  function completeResource(job,receipt,brand,resources){
    brand.add(receipt);
    receipts.push(receipt);
    handled.push(resources);
    handledJobs.push(job);
    active=null; // reducer may synchronously dispatch next resource
    onCallback(Object.freeze({type:"complete",job,receipt}));
  }
  function requestBgm(track){
    if(controller.signal.aborted)return Promise.resolve(null);
    bgmTracksDispatched++;
    try{
      return Promise.resolve(loadBgmTrack({...track,...((track.url==="assets/bgm/village.mp3"||(mode===40||advancedStage||bleachFirst)&&["assets/bgm/wind.mp3","assets/bgm/pubu.mp3","assets/bgm/water.mp3","assets/bgm/shandong.mp3"].includes(track.url))?{mapPack:handled[4]}:{}),signal:controller.signal})).then(pack=>pack,()=>null);
    }catch{return Promise.resolve(null);}
  }
  async function runBgm(job,bgmLineup){
    let pending=requestBgm(bgmLineup[0]);
    const sounds=[];
    for(const [i,track] of bgmLineup.entries()){
      const pack=await pending;
      const branded=isVerifiedOriginalFightBgmTrack(pack);
      if(controller.signal.aborted||job!==active){
        if(branded)retain(pack,false);
        return;
      }
      if(!branded||!sameTrack(pack,track)||!(getOriginalFightBgmBuffer(pack)?.length>0)){
        if(branded)retain(pack,false);
        // Refuse a partial native ready receipt; original SWF logs and
        // skips failed optional tracks, outside this verified queue scope.
        failResource(job,"bgm-track-unverified");
        return;
      }
      retain(pack,true);
      sounds.push(pack);
      const last=i===bgmLineup.length-1;
      if(last){
        const receipt=Object.freeze({id:null,seat:null,scope:"stock-original-fight-bgm",tracks:bgmLineup});
        completeResource(job,receipt,ownedBgmRecords,Object.freeze([...sounds]));
      }else{
        // ZipAssetLoader.loadSound calls back(sound) first; SoundCtrl's
        // loadBack begins the next native track before process(1) runs.
        pending=requestBgm(bgmLineup[i+1]);
      }
      if(!controller.signal.aborted){
        // On the final track, this is intentionally late: reducer's active
        // job is no longer BGM. Preserve callback order, not an invented bar.
        onCallback(Object.freeze({type:"progress",job,value:1,track,late:last}));
      }
    }
  }
  function settle(job,packs,loadThrew){
    const isArcadeOrihime=bleachFirst&&job.kind==="assist"&&job.id==="orihime"&&job.seat===2;
    const isArcadeObito=(seventhStage||eighthStage)&&job.kind==="assist"&&job.id==="obito"&&job.seat===2;
    const isArcadeTsunate=sixthStage&&job.kind==="assist"&&job.id==="tsunate"&&job.seat===2;
    const isArcadeItachi=fifthStage&&job.kind==="assist"&&job.id==="itachi"&&job.seat===2;
    const isArcadeSuigetsu=fourthStage&&job.kind==="assist"&&job.id==="suigetsu"&&job.seat===2;
    const sasukeP1=mode===22&&job.kind==="fighter"&&job.seat===1&&job.id==="sasuke";
    const isBleachP1=(bleachFirst||oppositeStage)&&job.kind==="fighter"&&job.seat===1,isBleachChad=bleachFirst&&job.kind==="fighter"&&job.seat===2&&job.id==="chad";
    const isVillageJumpP1=mode===20&&isStockArcadeCandidateFirstStage(mission)&&job.kind==="fighter"&&job.seat===1;
    const isTieredP1=(fourthStage||fifthStage||sixthStage||seventhStage||eighthStage)&&job.kind==="fighter"&&job.seat===1;
    const isArcadeShikamaru=thirdStage&&job.kind==="assist"&&job.id==="shikamaru"&&job.seat===2;
    const isKenpachi=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="kenpachi";
    const isShishio=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="shishio";
    const isMinato=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="minato";
    const isWhite2=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="ichigo_white2";
    const isByakuya=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="byakuya";
    const isMadara=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="madara";
    const isNemu=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="nemu";
    const isTsuchikage=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="tsuchikage";
    const isKimimaro=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="kimimaro";
    const isJiraiya=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="jiraiya";
    const isSoifon=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="soifon";
    const isRangiku=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="rangiku";
    const isYamamoto=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="yamamoto";
    const isPadipata=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="ichigo_padipata";
    const isTemari=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="temari";
    const isYoruichi=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="yoruichi";
    const isHalibel=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="halibel";
    const isHinata=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="hinata";
    const isIno=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="ino";
    const isStake=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="stake";
    const isYin=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="yin";
    const isGrimmjow=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="grimmjow";
    const isYachiru=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="yachiru";
    const isUryuu=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="uryuu";
    const isOrihime=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="orihime";
    const isObito=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="obito";
    const isTsunate=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="tsunate";
    const isItachi=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="itachi";
    const isSuigetsu=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="suigetsu";
    const isShikamaru=mode===40&&job.seat===1&&job.kind==="assist"&&job.id==="shikamaru";
    const isTenten=(secondStage||mode===40&&job.seat===1)&&job.kind==="assist"&&job.id==="tenten",isKon=job.kind==="assist"&&job.id==="kon",isGarra=job.kind==="assist"&&job.id==="garra",isSai=job.kind==="assist"&&job.id==="sai",isMap=job.kind==="map";
    if(controller.signal.aborted||job!==active){release(packs,{isGarra,isMap});return;}
    const r1NarutoChain=mode===20&&isStockArcadeNarutoFirstStage(mission)&&job.kind==="fighter"&&job.seat===2&&job.id==="naruto";
    const r1IchigoVoice=mode===20&&isStockArcadeNarutoFirstStage(mission)&&job.kind==="fighter"&&job.seat===1&&job.id==="ichigo";
    if(loadThrew||r1IchigoVoice&&!isOriginalIchigoHurtVoice(packs?.arcadeIchigoHurtVoice)||r1NarutoChain&&(!isOriginalNarutoJChain(packs?.narutoChain)||!isOriginalNarutoJ4(packs?.narutoJ4)||!isOriginalNarutoUpJ(packs?.narutoUpJ)||!isOriginalNarutoGroundU(packs?.narutoGroundU))||!(isMap?mapVerified(packs)&&packs.scene===job.id:isArcadeOrihime?isOriginalArcadeOrihime(packs):isArcadeObito?isOriginalArcadeObito(packs):isArcadeTsunate?isOriginalArcadeTsunate(packs):isArcadeItachi?isOriginalArcadeItachiAssist(packs):isArcadeSuigetsu?isOriginalArcadeSuigetsu(packs):isArcadeShikamaru?isOriginalArcadeShikamaru(packs):isGrimmjow?isTrainingGrimmjowAssistResources(packs):isYin?isTrainingYinAssistResources(packs):isStake?isTrainingStakeAssistResources(packs):isIno?isTrainingInoAssistResources(packs):isHinata?isTrainingHinataAssistResources(packs):isHalibel?isTrainingHalibelAssistResources(packs):isYoruichi?isTrainingYoruichiAssistResources(packs):isTemari?isTrainingTemariAssistResources(packs):isPadipata?isTrainingPadipataAssistResources(packs):isYamamoto?isTrainingYamamotoAssistResources(packs):isRangiku?isTrainingRangikuAssistResources(packs):isSoifon?isTrainingSoifonAssistResources(packs):isJiraiya?isTrainingJiraiyaAssistResources(packs):isKimimaro?isTrainingKimimaroAssistResources(packs):isTsuchikage?isTrainingTsuchikageAssistResources(packs):isNemu?isTrainingNemuAssistResources(packs):isMadara?isTrainingMadaraAssistResources(packs):isByakuya?isTrainingByakuyaAssistResources(packs):isWhite2?isTrainingWhite2AssistResources(packs):isMinato?isTrainingMinatoAssistResources(packs):isShishio?isTrainingShishioAssistResources(packs):isKenpachi?isTrainingKenpachiAssistResources(packs):isYachiru?isTrainingYachiruAssistResources(packs):isUryuu?isTrainingUryuuAssistResources(packs):isOrihime?isTrainingOrihimeAssistResources(packs):isObito?isTrainingObitoAssistResources(packs):isTsunate?isTrainingTsunateAssistResources(packs):isItachi?isTrainingItachiAssistResources(packs):isSuigetsu?isOriginalSuigetsu(packs):isShikamaru?isOriginalShikamaru(packs):isTenten?(mode===40?isOriginalTrainingTenten(packs):isOriginalTenten(packs)):isSai?isTrainingSaiResources(packs)&&packs.seat===job.seat:isKon?validateKonPacks(packs):
        isGarra?validateGarraPacks(packs):(sasukeP1?isOriginalMode22SasukePlayerEntry(packs?.candidate):validateFighterPacks(job.id,packs))&&(!isBleachChad||isOriginalArcadeChadAirPack(packs.stageTwo))&&(!isBleachP1||isOriginalStockNarutoReplacement(packs.narutoFormReplacement)&&isOriginalNarutoYwDash(packs.narutoFormDash)&&isOriginalNarutoOneTailGuard(packs.narutoFormGuard)&&isOriginalNarutoOneTailSI(packs.narutoFormSI)&&isOriginalNarutoOneTailWI(packs.narutoFormWI)&&isOriginalNarutoOneTailI(packs.narutoFormI)&&isOriginalNarutoOneTailThrow2(packs.narutoFormThrow2)&&isOriginalNarutoOneTailThrow1(packs.narutoFormThrow1)&&isOriginalNarutoOneTailUpJ(packs.narutoFormUpJ)&&isOriginalNarutoOneTailDownJ(packs.narutoFormDownJ)&&isOriginalNarutoOneTailUpU(packs.narutoFormUpU)&&isOriginalNarutoOneTailDownU(packs.narutoFormDownU)&&isOriginalNarutoOneTailU(packs.narutoFormU)&&isOriginalNarutoFourTailGuard(packs.narutoFourGuard)&&isOriginalNarutoFourTailAirU(packs.narutoFourAirU)&&isOriginalNarutoOneTailAirJ(packs.narutoFormAirJ)&&isOriginalNarutoOneTailAirU(packs.narutoFormAirU)&&isOriginalNarutoFourTailAirJ(packs.narutoFourAirJ)&&isOriginalNarutoFourTailJump(packs.narutoFourJump)&&isOriginalNarutoFourTailDash(packs.narutoFourDash)&&isOriginalNarutoFourTailThrow2(packs.narutoFourThrow2)&&isOriginalNarutoFourTailThrow1(packs.narutoFourThrow1)&&isOriginalNarutoFourTailSI(packs.narutoFourSI)&&isOriginalNarutoFourTailI(packs.narutoFourI)&&isOriginalNarutoFourTailWI(packs.narutoFourWI)&&isOriginalNarutoFourTailSJ(packs.narutoFourSJ)&&isOriginalNarutoFourTailWU(packs.narutoFourWU)&&isOriginalNarutoFourTailWJ(packs.narutoFourWJ)&&isOriginalNarutoFourTailU(packs.narutoFourU)&&isOriginalNarutoFourTailDownU(packs.narutoFourDownU)&&isOriginalNarutoFourTailWinner(packs.narutoFourWinner)&&isOriginalNarutoFourTailJ4(packs.narutoFourJ4)&&isOriginalNarutoFourTailFirstJ(packs.narutoFourJ)&&isOriginalNarutoFourTailWankai(packs.narutoFourTail)&&isOriginalNarutoFourTailMotion(packs.narutoFourMotion)&&isOriginalNarutoWankai(packs.narutoWankai)&&isOriginalNarutoYwReactions(packs.narutoFormHurt)&&isOriginalNarutoYwFirstJ(packs.narutoFormJ)&&isOriginalNarutoOneTailChain(packs.narutoFormChain)&&isOriginalNarutoYwMotion(packs.narutoFormMotion)&&isOriginalNarutoDownBisha(packs.narutoDownBisha)&&isOriginalNarutoUpBisha(packs.narutoUpperBisha)&&isOriginalNarutoGroundBisha(packs.narutoGroundBisha)&&isOriginalStockBishaCutIn(packs.narutoCutIn)&&isOriginalNarutoThrow2Combat(packs.narutoThrow2)&&isOriginalNarutoThrow1(packs.narutoThrow1)&&isOriginalNarutoThrow1Contact(packs.narutoThrow1Contact)&&isOriginalNarutoAirUFloor(packs.narutoAirUFloor)&&isOriginalNarutoAirU(packs.narutoAirU)&&isOriginalNarutoAirJ(packs.narutoAirJ)&&isOriginalNarutoZhao3(packs.narutoZhao3)&&isOriginalNarutoDownU(packs.narutoDownU)&&isOriginalNarutoUpJ(packs.narutoUpJ)&&isOriginalNarutoDownJCombat(packs.narutoDownJ)&&isOriginalNarutoJ4Floor(packs.narutoJ4Floor)&&isOriginalNarutoJ4(packs.narutoJ4)&&isVerifiedOriginalStockHeavyHit(packs.narutoJ4Heavy)&&isOriginalNarutoJChain(packs.narutoChain)&&isOriginalNarutoGroundU(packs.narutoGroundU)&&isOriginalStockLightMagicGuard(packs.magicGuard)&&isOriginalStockGuardBreakEffects(packs.guardBreak)&&isVerifiedOriginalStockAirJumpFx(packs.arcadeJumpFx))&&(!isVillageJumpP1||mission.p2.fighter!=="sakura"||isOriginalIchigoAirU(packs.arcadeAirU))&&(!isVillageJumpP1||isVerifiedOriginalStockGroundDashArt(packs.arcadeDashArt)&&isVerifiedStockGroundDashFx(packs.arcadeDashFx)&&isOriginalIchigoAirJ(packs.arcadeAirJ)&& (mission.p2.fighter!=="sakura"||isOriginalIchigoGroundBisha(packs.arcadeBisha)&&isOriginalStockBishaCutIn(packs.arcadeBishaCutIn)))&&(!(isTieredP1||isVillageJumpP1)||isVerifiedOriginalStockAirJumpFx(packs.arcadeJumpFx)&&isOriginalArcadeGroundU(packs.arcadeGroundU)&&isVerifiedOriginalStockIchigoGuard(packs.ichigoGuard)))){
      release(packs,{isGarra,isMap});
      const reason=isArcadeOrihime?"orihime-assist-packs-unverified":isArcadeObito?"obito-assist-packs-unverified":isArcadeTsunate?"tsunate-assist-packs-unverified":isArcadeItachi?"itachi-assist-packs-unverified":isArcadeSuigetsu?"suigetsu-packs-unverified":isArcadeShikamaru?"shikamaru-packs-unverified":isGrimmjow?"grimmjow-packs-unverified":isYin?"yin-packs-unverified":isStake?"stake-packs-unverified":isIno?"ino-packs-unverified":isHinata?"hinata-packs-unverified":isHalibel?"halibel-packs-unverified":isYoruichi?"yoruichi-packs-unverified":isTemari?"temari-packs-unverified":isPadipata?"padipata-packs-unverified":isYamamoto?"yamamoto-packs-unverified":isRangiku?"rangiku-packs-unverified":isSoifon?"soifon-packs-unverified":isJiraiya?"jiraiya-packs-unverified":isKimimaro?"kimimaro-packs-unverified":isTsuchikage?"tsuchikage-packs-unverified":isNemu?"nemu-packs-unverified":isMadara?"madara-packs-unverified":isByakuya?"byakuya-packs-unverified":isWhite2?"white2-packs-unverified":isMinato?"minato-packs-unverified":isShishio?"shishio-packs-unverified":isKenpachi?"kenpachi-packs-unverified":isYachiru?"yachiru-packs-unverified":isUryuu?"uryuu-packs-unverified":isOrihime?"orihime-packs-unverified":isObito?"obito-packs-unverified":isTsunate?"tsunate-packs-unverified":isItachi?"itachi-packs-unverified":isSuigetsu?"suigetsu-packs-unverified":isShikamaru?"shikamaru-packs-unverified":isTenten?"tenten-packs-unverified":isMap?"map-pack-unverified":isSai?"sai-packs-unverified":isKon?"kon-packs-unverified":isGarra?"garra-packs-unverified":"fighter-packs-unverified";
      failResource(job,reason);
      return;
    }
    release(packs,{keep:true,isGarra,isMap});
    // ZipAssetLoader dispatches exactly progress(1) before the actor success
    // callback. LoadingState does not pass a progress delegate for the map.
    if(!isMap)onCallback(Object.freeze({type:"progress",job,value:1}));
    if(controller.signal.aborted||job!==active)return;
    const receipt=Object.freeze(isArcadeOrihime?{id:"orihime",seat:2,scope:"stock-orihime-sword-grave-assist",roles:Object.freeze(["actor","owner-heal-marker","sound","faces","portal-and-bisha"])}:isArcadeObito?{id:"obito",seat:job.seat,scope:eighthStage?"stock-obito-final-forest-assist":"stock-obito-water-shadow-assist",roles:Object.freeze(["actor","fire-marker","sound","faces","fire-impact","fire-status","ichigo-hurt-voice","portal-and-bisha"])}:isArcadeTsunate?{id:"tsunate",seat:job.seat,scope:"stock-tsunate-hot-springs-assist",roles:Object.freeze(["actor","owner-heal-marker","type5-strike-marker","sound","faces","ichigo-fly","portal"])}:isArcadeItachi?{id:"itachi",seat:job.seat,scope:"stock-itachi-village-assist-resources",roles:Object.freeze(["actor","five-hit-markers","sound","faces","type1-type4-impact","ichigo-fly","portal-and-bisha"])}:isArcadeSuigetsu?{id:"suigetsu",seat:job.seat,scope:"stock-suigetsu-waterfall-actor",roles:Object.freeze(["actor","two-hit-markers","sound","faces","type1-type6-impact","ichigo-hurt-voices","portal-and-bisha"])}:isArcadeShikamaru?{id:"shikamaru",seat:job.seat,scope:"stock-shikamaru-rooftop-actor",roles:Object.freeze(["actor","shadow-check","detached-attacker","hit","sound","faces","portal-and-bisha"])}:isGrimmjow?{id:"grimmjow",seat:job.seat,scope:"stock-grimmjow-training-assist",roles:Object.freeze(["actor","faces","portal","multihit-markers","sound","type1-type2-type6-impact","naruto-hurt-fly"])}:isYin?{id:"yin",seat:job.seat,scope:"stock-yin-training-assist",roles:Object.freeze(["actor","faces","portal","marker","sound","type5-impact","type5-guard","naruto-hurt-fly"])}:isStake?{id:"stake",seat:job.seat,scope:"stock-stake-training-assist",roles:Object.freeze(["actor","faces","portal","multihit-markers","sound","type1-type2-type5-impact","naruto-hurt-fly"])}:isIno?{id:"ino",seat:job.seat,scope:"stock-ino-training-assist",roles:Object.freeze(["actor","faces","portal","ordinary-hurt-marker","sound","type5-impact","naruto-ordinary-hurt"])}:isHinata?{id:"hinata",seat:job.seat,scope:"stock-hinata-training-assist",roles:Object.freeze(["actor","faces","portal","ordinary-hurt-marker","sound","type4-magic-impact","naruto-ordinary-hurt"])}:isHalibel?{id:"halibel",seat:job.seat,scope:"stock-halibel-training-assist",roles:Object.freeze(["actor","faces","portal","strike-marker","sound","type5-impact","naruto-hurt-fly"])}:isYoruichi?{id:"yoruichi",seat:job.seat,scope:"stock-yoruichi-training-assist",roles:Object.freeze(["actor","faces","portal","owner-move-once","owner-speed-buff","sound"])}:isTemari?{id:"temari",seat:job.seat,scope:"stock-temari-training-assist",roles:Object.freeze(["actor","faces","portal","detached-wind-projectile","sound","type4-impact","naruto-ordinary-hurt-fall"])}:isPadipata?{id:"ichigo_padipata",seat:job.seat,scope:"stock-padipata-training-assist",roles:Object.freeze(["actor","faces","portal","marker","sound","type5-impact","type5-guard","naruto-hurt-fly"])}:isYamamoto?{id:"yamamoto",seat:job.seat,scope:"stock-yamamoto-training-assist",roles:Object.freeze(["actor","faces","portal","strike-marker","sound","type7-fire-impact","type7-fire-guard","following-fire","naruto-hurt-fly"])}:isRangiku?{id:"rangiku",seat:job.seat,scope:"stock-rangiku-training-assist",roles:Object.freeze(["actor","faces","portal","detached-ash-attacker","sound","type4-impact","type4-guard","type4-guard-break","naruto-ordinary-hurt"])}:isSoifon?{id:"soifon",seat:job.seat,scope:"stock-soifon-training-assist",roles:Object.freeze(["actor","faces","portal","accelerating-rocket","sound","type7-fire-impact","type7-fire-guard","following-fire","naruto-hurt-fly"])}:isJiraiya?{id:"jiraiya",seat:job.seat,scope:"stock-jiraiya-training-assist",roles:Object.freeze(["actor","faces","portal","filtered-motion-and-dash","sound","type4-damage-and-guard","type5-fly-and-guard","naruto-ordinary-hurt-and-fly"])}:isKimimaro?{id:"kimimaro",seat:job.seat,scope:"stock-kimimaro-training-assist",roles:Object.freeze(["actor","faces","portal","chase-check-and-dash","branched-hit-marker","type1-impact","naruto-type2-guard","ordinary-hurt"])}:isTsuchikage?{id:"tsuchikage",seat:job.seat,scope:"stock-tsuchikage-training-assist",roles:Object.freeze(["actor","faces","portal","owner-defense-rate-and-buff-visuals","three-hit-markers","signed-enveloped-sounds","type1-type2-type3-impact","type2-type3-guard","naruto-ordinary-hurt-and-fly"])}:isNemu?{id:"nemu",seat:job.seat,scope:"stock-nemu-training-assist",roles:Object.freeze(["actor","faces","portal","chase-check","just-hit-only-combo","shadow","signed-truncated-sounds","type2-type3-impact-and-guard","ordinary-hurt"])}:isMadara?{id:"madara",seat:job.seat,scope:"stock-madara-training-assist",roles:Object.freeze(["actor","faces","portal","detached-source-attacker","just-hit-success-or-miss","type3-type4-type7-impact","type3-type4-type7-guard","following-fire","naruto-ordinary-hurt-and-fly"])}:isByakuya?{id:"byakuya",seat:job.seat,scope:"stock-byakuya-training-assist",roles:Object.freeze(["actor","faces","portal","detached-target-follow","capture","type11-impact","guard","naruto-ordinary-hurt"])}:isWhite2?{id:"ichigo_white2",seat:job.seat,scope:"stock-white2-training-assist",roles:Object.freeze(["actor","faces","portal","slow-clock-and-follow","hurt-only-act1","original-impact-and-guard","ordinary-and-heavy-down"])}:isMinato?{id:"minato",seat:job.seat,scope:"stock-minato-training-assist",roles:Object.freeze(["actor","faces","portal","target-warp-and-shadow","hurt-only-branch","original-impact-and-guard","ordinary-and-heavy-down"])}:isShishio?{id:"shishio",seat:job.seat,scope:"stock-shishio-training-assist",roles:Object.freeze(["actor","faces","portal","chase-check","shadow-and-screen","signed-stereo-sounds","type11-catch-type1-hit-type7-fire","naruto-stopped-hurt-and-fly"])}:isKenpachi?{id:"kenpachi",seat:job.seat,scope:"stock-kenpachi-training-assist",roles:Object.freeze(["actor","faces","portal","marker","sound","type5-impact","type5-guard","naruto-hurt-fly"])}:isYachiru?{id:"yachiru",seat:job.seat,scope:"stock-yachiru-training-assist",roles:Object.freeze(["actor","chase-check","branch-strike-marker","shadow","sound","faces","type3-impact","naruto-hurt-voice"])}:isUryuu?{id:"uryuu",seat:job.seat,scope:"stock-uryuu-training-assist",roles:Object.freeze(["actor","aerial-arrow-marker","sound","faces","type5-impact","naruto-hurt-voice"])}:isOrihime?{id:"orihime",seat:job.seat,scope:"stock-orihime-training-assist",roles:Object.freeze(["actor","owner-heal-marker","sound","faces"])}:isObito?{id:"obito",seat:job.seat,scope:"stock-obito-training-assist",roles:Object.freeze(["actor","fire-marker","sound","faces","fire-impact","fire-status","naruto-hurt-voice"])}:isTsunate?{id:"tsunate",seat:job.seat,scope:"stock-tsunate-training-assist",roles:Object.freeze(["actor","heal-marker","strike-marker","sound","faces","type5-impact","naruto-ordinary-fly"])}:isItachi?{id:"itachi",seat:job.seat,scope:"stock-itachi-training-assist",roles:Object.freeze(["actor","five-hit-markers","sound","faces","type4-impact","naruto-ordinary-fly"])}:isSuigetsu?{id:"suigetsu",seat:job.seat,scope:"stock-suigetsu-training-actor",roles:Object.freeze(["actor","two-hit-markers","sound","faces","type6-impact"])}:isShikamaru?{id:"shikamaru",seat:job.seat,scope:"stock-shikamaru-training-actor",roles:Object.freeze(["actor","shadow-check","detached-attacker","hit","sound","faces"])}:isTenten?{id:"tenten",seat:job.seat,scope:secondStage?"stock-tenten-forest-actor":"stock-tenten-training-actor",roles:Object.freeze(["actor","projectile","sound","faces"])}:isSai?{id:"sai",seat:job.seat,scope:mode===20?"stock-sai-arcade-enemy-resources":"stock-sai-training-resources",roles:Object.freeze(["actor","ink","speed","sound","hit"])}:
      isKon?{id:job.id,seat:job.seat,scope:"stock-kon-assist-resources",roles:konRoles}:
      isGarra?{id:job.id,seat:job.seat,scope:"stock-garra-assist-resources",roles:garraRoles}:
      isMap?{id:job.id,seat:null,scope:`stock-${job.id}-stage-resources`,roles:["louding","pubu","yuzhibocun"].includes(job.id)?noFrontMapRoles:mapRoles}:
      {id:job.id,seat:job.seat,scope:"stock-native-actor-resources",roles:(sasukeP1||isOriginalArcadeCandidateEntry(packs?.candidate,job.id)||isOriginalArcadeSecondFighter(packs?.stageTwo,job.id))?Object.freeze(["idle","walk","first-j","intro","faces"]):(isTieredP1||isVillageJumpP1)?Object.freeze([...roleIds[job.id],"air-jump-effects","arcade-ground-u","ichigo-guard",...(isVillageJumpP1?["ground-dash-art","ground-dash-effects","air-j",...(mission.p2.fighter==="sakura"?["ground-bisha","bisha-cut-in"]:[])]:[])]):roleIds[job.id]});
    completeResource(job,receipt,isArcadeOrihime?ownedArcadeOrihimeRecords:isArcadeObito?ownedArcadeObitoRecords:isArcadeTsunate?ownedArcadeTsunateRecords:isArcadeItachi?ownedArcadeItachiRecords:isArcadeSuigetsu?ownedArcadeSuigetsuRecords:isArcadeShikamaru?ownedArcadeShikamaruRecords:isGrimmjow?ownedGrimmjowRecords:isYin?ownedYinRecords:isStake?ownedStakeRecords:isIno?ownedInoRecords:isHinata?ownedHinataRecords:isHalibel?ownedHalibelRecords:isYoruichi?ownedYoruichiRecords:isTemari?ownedTemariRecords:isPadipata?ownedPadipataRecords:isYamamoto?ownedYamamotoRecords:isRangiku?ownedRangikuRecords:isSoifon?ownedSoifonRecords:isJiraiya?ownedJiraiyaRecords:isKimimaro?ownedKimimaroRecords:isTsuchikage?ownedTsuchikageRecords:isNemu?ownedNemuRecords:isMadara?ownedMadaraRecords:isByakuya?ownedByakuyaRecords:isWhite2?ownedWhite2Records:isMinato?ownedMinatoRecords:isShishio?ownedShishioRecords:isKenpachi?ownedKenpachiRecords:isYachiru?ownedYachiruRecords:isUryuu?ownedUryuuRecords:isOrihime?ownedOrihimeRecords:isObito?ownedObitoRecords:isTsunate?ownedTsunateRecords:isItachi?ownedItachiRecords:isSuigetsu?ownedSuigetsuRecords:isShikamaru?ownedShikamaruRecords:isTenten?ownedTentenRecords:isSai?ownedSaiRecords:isKon?ownedKonRecords:isGarra?ownedGarraRecords:isMap?ownedMapRecords:ownedRecords,packs);
  }
  function dispatch(event){
    const job=event?.job;
    if(controller.signal.aborted||claimed||stopped||active||event?.type!=="load-job"||
      !job||typeof job!=="object"||seen.has(job)||!Number.isInteger(event.number)||
      event.number!==receipts.length+1||![5,6].includes(event.total)||
      (queueTotal!==null&&event.total!==queueTotal))return false;
    if(event.number>6)return false;
    const expectedKind=event.number<=2?"fighter":event.number<=4?"assist":event.number===5?"map":"fight-bgm";
    const expectedSeat=event.number>=5?null:((event.number-1)%2)+1;
    if(job.kind!==expectedKind||job.seat!==expectedSeat||
      (expectedKind==="fight-bgm"?job.id!==null:typeof job.id!=="string"||!job.id))return false;
    seen.add(job);
    queueTotal=event.total;
    if((mode===20||mode===40)&&event.total!==6&&admittedFighter(job)){
      stop(job,"training-queue-not-ported");
      return true;
    }
    // The next real lineup is preserved. Never let first-stage Naruto/Sai or
    // any fabricated job complete the second-stage P2/assist/map slots.
    if((advancedStage||bleachFirst||oppositeStage)&&(event.total!==6||job.id!==[mission.p1.fighter,mission.p2.fighter,mission.p1.assister,mission.p2.assister,mission.map,null][event.number-1])){
      stop(job,"arcade-next-stage-not-ported");return true;
    }
    if(oppositeStage){
      active=job;
      if(job.kind==="fighter")fighterDispatched++;
      else if(job.kind==="assist")assistDispatched++;
      else if(job.kind==="map")mapDispatched++;
      else bgmDispatched++;
      if(event.number===1){
        Promise.resolve().then(()=>controller.signal.aborted?null:loadFighterPacks({id:job.id,seat:1,mission,signal:controller.signal}))
          .then(packs=>settle(job,packs,false),()=>settle(job,null,true));
        return true;
      }
      void loadOpposite({mission,catalog:oppositeCatalog,job,signal:controller.signal,mapRecord:oppositeRecords[4]})
        .then(record=>{
          if(controller.signal.aborted||job!==active){record?.dispose();return;}
          if(!ownsOpposite(record,mission,job)||job.kind==="fight-bgm"&&!canonicalBgmJob(job,record.pack)){
            record?.dispose();failResource(job,"opposite-stage-resource-unverified");return;
          }
          const pack=record.pack,enemyYin=oppositeEighth&&job.kind==="assist"&&job.seat===2,enemyGrimmjow=oppositeSeventh&&job.kind==="assist"&&job.seat===2,enemyKenpachi=oppositeSixth&&job.kind==="assist"&&job.seat===2,enemyOrihime=oppositeFifth&&job.kind==="assist"&&job.seat===2,enemyYachiru=oppositeFourth&&job.kind==="assist"&&job.seat===2,enemyUryuu=oppositeThird&&job.kind==="assist"&&job.seat===2;
          const brand=job.kind==="fighter"?ownedRecords:job.kind==="assist"?(enemyYin?ownedYinRecords:enemyGrimmjow?ownedGrimmjowRecords:enemyKenpachi?ownedKenpachiRecords:enemyOrihime?ownedArcadeOrihimeRecords:enemyYachiru?ownedYachiruRecords:enemyUryuu?ownedArcadeUryuuRecords:ownedKonRecords):job.kind==="map"?ownedMapRecords:ownedBgmRecords;
          const receipt=Object.freeze({id:job.id,seat:job.seat,scope:job.kind==="fight-bgm"?"stock-original-fight-bgm":`stock-opposite-r${oppositeEighth?8:oppositeSeventh?7:oppositeSixth?6:oppositeFifth?5:oppositeFourth?4:oppositeThird?3:2}-`+job.kind,
            ...(job.kind==="fight-bgm"?{tracks:job.tracks}:{roles:job.kind==="fighter"?Object.freeze(["idle","walk","first-j","intro","ordinary-reaction","ko","victory"]):job.kind==="assist"?enemyYin?Object.freeze(["actor","faces","portal","sound"]):enemyGrimmjow?Object.freeze(["actor","faces","portal","strike-markers","sound","type1-type2-type6-impact"]):enemyKenpachi?Object.freeze(["actor","faces","portal","marker","sound","type5-impact","type5-guard","naruto-hurt-fly"]):enemyOrihime?Object.freeze(["actor","owner-heal-marker","sound","faces","portal-and-bisha"]):enemyYachiru?Object.freeze(["actor","chase-check","branch-strike-marker","shadow","sound","faces","type3-impact","naruto-hurt-voice","portal"]):enemyUryuu?Object.freeze(["actor","faces","portal","aerial-arrow-marker","sound","type5-impact","naruto-hurt-voice"]):konRoles:mapRoles})});
          retained.add(record);oppositeRecords[event.number-1]=record;
          if(job.kind==="fight-bgm"){
            bgmTracksDispatched+=pack.length;
            for(let i=0;i<pack.length-1;i++)onCallback(Object.freeze({type:"progress",job,value:1,track:job.tracks[i],late:false}));
          }else if(job.kind!=="map")onCallback(Object.freeze({type:"progress",job,value:1}));
          if(controller.signal.aborted||job!==active)return;
          completeResource(job,receipt,brand,pack);
          if(job.kind==="fight-bgm"&&!controller.signal.aborted)onCallback(Object.freeze({type:"progress",job,value:1,track:job.tracks.at(-1),late:true}));
        },()=>{if(!controller.signal.aborted&&job===active)failResource(job,"opposite-stage-resource-error");});
      return true;
    }
    let load=loadFighterPacks;
    if(job.kind==="fight-bgm"){
      const bgmLineup=encounterSoundLineup();
      if(!loadBgmTrack||!isVerifiedStockMapLoadingReceipt(receipts[4])||!canonicalBgmJob(job,bgmLineup)){
        stop(job,"bgm-not-ported");
        return true;
      }
      bgmDispatched++;
      active=job;
      void runBgm(job,bgmLineup);
      return true;
    }
    if(job.kind==="map"){
      if(event.total!==6||!mapAllowed(job.id)||!loadMapPack||!enemyAssistReceipt(receipts[3])){
        stop(job,"map-not-ported");
        return true;
      }
      load=loadMapPack;
      mapDispatched++;
    }else if(job.kind==="assist"){
      if(event.total===6&&event.number===3&&job.id==="kon"&&loadKonPacks)load=loadKonPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="sai"&&receipts[0]?.id==="ichigo"&&typeof loadSaiPacks==="function")load=loadSaiPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="tenten"&&receipts[0]?.id==="ichigo"&&typeof loadTentenPacks==="function")load=loadTentenPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="shikamaru"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadShikamaruPacks==="function")load=loadShikamaruPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="kenpachi"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadKenpachiPacks==="function")load=loadKenpachiPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="shishio"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadShishioPacks==="function")load=loadShishioPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="minato"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadMinatoPacks==="function")load=loadMinatoPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="ichigo_white2"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadWhite2Packs==="function")load=loadWhite2Packs;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="byakuya"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadByakuyaPacks==="function")load=loadByakuyaPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="madara"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadMadaraPacks==="function")load=loadMadaraPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="nemu"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadNemuPacks==="function")load=loadNemuPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="tsuchikage"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadTsuchikagePacks==="function")load=loadTsuchikagePacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="kimimaro"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadKimimaroPacks==="function")load=loadKimimaroPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="jiraiya"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadJiraiyaPacks==="function")load=loadJiraiyaPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="soifon"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadSoifonPacks==="function")load=loadSoifonPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="rangiku"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadRangikuPacks==="function")load=loadRangikuPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="yamamoto"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadYamamotoPacks==="function")load=loadYamamotoPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="ichigo_padipata"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadPadipataPacks==="function")load=loadPadipataPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="temari"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadTemariPacks==="function")load=loadTemariPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="yoruichi"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadYoruichiPacks==="function")load=loadYoruichiPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="halibel"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadHalibelPacks==="function")load=loadHalibelPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="hinata"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadHinataPacks==="function")load=loadHinataPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="ino"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadInoPacks==="function")load=loadInoPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="stake"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadStakePacks==="function")load=loadStakePacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="yin"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadYinPacks==="function")load=loadYinPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="grimmjow"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadGrimmjowPacks==="function")load=loadGrimmjowPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="yachiru"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadYachiruPacks==="function")load=loadYachiruPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="uryuu"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadUryuuPacks==="function")load=loadUryuuPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="orihime"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadOrihimePacks==="function")load=loadOrihimePacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="obito"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadObitoPacks==="function")load=loadObitoPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="tsunate"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadTsunatePacks==="function")load=loadTsunatePacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="itachi"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadItachiPacks==="function")load=loadItachiPacks;
      else if(mode===40&&event.total===6&&event.number===3&&job.seat===1&&job.id==="suigetsu"&&receipts[0]?.id==="ichigo"&&receipts[1]?.id==="naruto"&&typeof loadSuigetsuPacks==="function")load=loadSuigetsuPacks;
      else if(bleachFirst&&event.number===4&&job.id==="orihime"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeOrihimePacks==="function")load=loadArcadeOrihimePacks;
      else if((seventhStage||eighthStage)&&event.number===4&&job.id==="obito"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeObitoPacks==="function")load=loadArcadeObitoPacks;
      else if(sixthStage&&event.number===4&&job.id==="tsunate"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeTsunatePacks==="function")load=loadArcadeTsunatePacks;
      else if(fifthStage&&event.number===4&&job.id==="itachi"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeItachiPacks==="function")load=loadArcadeItachiPacks;
      else if(fourthStage&&event.number===4&&job.id==="suigetsu"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeSuigetsuPacks==="function")load=loadArcadeSuigetsuPacks;
      else if(thirdStage&&event.number===4&&job.id==="shikamaru"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadArcadeShikamaruPacks==="function")load=loadArcadeShikamaruPacks;
      else if(secondStage&&event.number===4&&job.id==="tenten"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadTentenPacks==="function")load=loadTentenPacks;
      else if(mode===20&&!advancedStage&&!bleachFirst&&event.total===6&&event.number===4&&job.id==="sai"&&isVerifiedStockKonLoadingReceipt(receipts[2])&&typeof loadSaiPacks==="function")load=loadSaiPacks;
      else if(mode!==20&&event.total===6&&event.number===4&&job.id==="garra"&&loadGarraPacks&&
        (isVerifiedStockKonLoadingReceipt(receipts[2])||mode===40&&(ownedSaiRecords.has(receipts[2])||(ownedTentenRecords.has(receipts[2])||(ownedShikamaruRecords.has(receipts[2])||ownedSuigetsuRecords.has(receipts[2])||ownedItachiRecords.has(receipts[2])||ownedTsunateRecords.has(receipts[2])||ownedObitoRecords.has(receipts[2])||ownedOrihimeRecords.has(receipts[2])||ownedUryuuRecords.has(receipts[2])||ownedYachiruRecords.has(receipts[2])||ownedKenpachiRecords.has(receipts[2])||ownedByakuyaRecords.has(receipts[2])||ownedWhite2Records.has(receipts[2])||ownedMinatoRecords.has(receipts[2])||ownedShishioRecords.has(receipts[2])||ownedMadaraRecords.has(receipts[2])||ownedNemuRecords.has(receipts[2])||ownedTsuchikageRecords.has(receipts[2])||ownedKimimaroRecords.has(receipts[2])||ownedJiraiyaRecords.has(receipts[2])||ownedSoifonRecords.has(receipts[2])||ownedRangikuRecords.has(receipts[2])||ownedYamamotoRecords.has(receipts[2])||ownedPadipataRecords.has(receipts[2])||ownedTemariRecords.has(receipts[2])||ownedYoruichiRecords.has(receipts[2])||ownedHalibelRecords.has(receipts[2])||ownedHinataRecords.has(receipts[2])||ownedInoRecords.has(receipts[2])||ownedStakeRecords.has(receipts[2])||ownedYinRecords.has(receipts[2])||ownedGrimmjowRecords.has(receipts[2]))))))load=loadGarraPacks;
      else {
        stop(job,"assist-not-ported");
        return true;
      }
      assistDispatched++;
    }else{
      if(!admittedFighter(job)){
        stop(job,"fighter-not-ported");
        return true;
      }
      fighterDispatched++;
    }
    active=job;
    const params=job.kind==="map"?{id:job.id,signal:controller.signal}:{id:job.id,seat:job.seat,signal:controller.signal,...(mode===22&&job.kind==="fighter"&&job.seat===1&&job.id==="sasuke"?{mode}:{}),...(mode===20&&isStockArcadeNarutoFirstStage(mission)&&job.kind==="fighter"?{mode,mission}:{}),...(bleachFirst&&job.kind==="fighter"&&(job.seat===1||["chad","uryuu"].includes(job.id))?{mission}:{}),...(mode===20&&isStockArcadeCandidateFirstStage(mission)&&job.kind==="fighter"&&job.seat===1?{arcadeVillageJump:true,arcadeVillageJ3:mission.p2.fighter==="sakura",arcadeVillageUpJ:mission.p2.fighter==="sakura",arcadeVillageDownJ:mission.p2.fighter==="sakura",arcadeVillageAirU:mission.p2.fighter==="sakura"}:{}),...((fourthStage||fifthStage||sixthStage||seventhStage||eighthStage)&&job.kind==="fighter"&&job.seat===1?{arcadeFourth:true}:{})};
    Promise.resolve().then(()=>controller.signal.aborted?null:load(params))
      .then(packs=>settle(job,packs,false),()=>settle(job,null,true));
    return true;
  }
  // Internal resource custody only. The future battle host must also prove
  // the real terminal transition, original intros, and newest eligible scene.
  // Render/read APIs never receive this bundle via public window witnesses.
  function takeReady(loading){
    if(claimed||controller.signal.aborted||stopped||active||loading?.phase!=="ready-boundary"||
      loading.mode!==mode||loading.completed!==6||loading.total!==6||loading.activeJob!==null||
      (loading.fighters?.length!==2||loading.fighters[0]!==receipts[0]?.id||loading.fighters[1]!==receipts[1]?.id)||(loading.assists?.length!==2||loading.assists[0]!==receipts[2]?.id||loading.assists[1]!==receipts[3]?.id)||!mapAllowed(loading.mapId)||loading.mapId!==receipts[4]?.id||
      receipts.length!==6||handled.length!==6||!isVerifiedStockFighterLoadingReceipt(receipts[0])||
      !isVerifiedStockFighterLoadingReceipt(receipts[1])||!(isVerifiedStockKonLoadingReceipt(receipts[2])||mode===40&&(ownedSaiRecords.has(receipts[2])||(ownedTentenRecords.has(receipts[2])||(ownedShikamaruRecords.has(receipts[2])||ownedSuigetsuRecords.has(receipts[2])||ownedItachiRecords.has(receipts[2])||ownedTsunateRecords.has(receipts[2])||ownedObitoRecords.has(receipts[2])||ownedOrihimeRecords.has(receipts[2])||ownedUryuuRecords.has(receipts[2])||ownedYachiruRecords.has(receipts[2])||ownedKenpachiRecords.has(receipts[2])||ownedByakuyaRecords.has(receipts[2])||ownedWhite2Records.has(receipts[2])||ownedMinatoRecords.has(receipts[2])||ownedShishioRecords.has(receipts[2])||ownedMadaraRecords.has(receipts[2])||ownedNemuRecords.has(receipts[2])||ownedTsuchikageRecords.has(receipts[2])||ownedKimimaroRecords.has(receipts[2])||ownedJiraiyaRecords.has(receipts[2])||ownedSoifonRecords.has(receipts[2])||ownedRangikuRecords.has(receipts[2])||ownedYamamotoRecords.has(receipts[2])||ownedPadipataRecords.has(receipts[2])||ownedTemariRecords.has(receipts[2])||ownedYoruichiRecords.has(receipts[2])||ownedHalibelRecords.has(receipts[2])||ownedHinataRecords.has(receipts[2])||ownedInoRecords.has(receipts[2])||ownedStakeRecords.has(receipts[2])||ownedYinRecords.has(receipts[2])||ownedGrimmjowRecords.has(receipts[2])))))||
      !enemyAssistReceipt(receipts[3])||!isVerifiedStockMapLoadingReceipt(receipts[4])||
      !isVerifiedStockBgmLoadingReceipt(receipts[5]))return null;
    // For the new training queue, require a genuine timed LoadingState
    // boundary whose completed jobs are the exact same jobs that issued
    // these six validated resource receipts. A structural lookalike is not
    // a claim, nor is a genuine ready state from a different loading owner.
    if((mode===20||mode===40||mode===22&&receipts[0]?.id==="sasuke")&&(!isStockReceiptedLoadingReady(loading)||loading.completedJobs.length!==6||loading.completedReceipts?.length!==6||
      handledJobs.some((job,i)=>job!==loading.completedJobs[i]||receipts[i]!==loading.completedReceipts[i])))return null;
    const [p1,p2,assist1,assist2,map,bgm]=handled;
    if(oppositeStage){
      if(!validateFighterPacks("naruto",p1)||!handledJobs.slice(1).every((job,i)=>ownsOpposite(oppositeRecords[i+1],mission,job)&&oppositeRecords[i+1].pack===handled[i+1])||
        !(oppositeEighth?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedYinRecords.has(receipts[3]):oppositeSeventh?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedGrimmjowRecords.has(receipts[3]):oppositeSixth?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedKenpachiRecords.has(receipts[3]):oppositeFifth?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedArcadeOrihimeRecords.has(receipts[3]):oppositeFourth?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedYachiruRecords.has(receipts[3]):oppositeThird?assist1!==assist2&&assist1.actor!==assist2.actor&&ownedArcadeUryuuRecords.has(receipts[3]):["actor","audio","effects","buff"].every(key=>assist1[key]!==assist2[key]))||p1.walk===p2.walk||p1.jump===p2.jump)return null;
      const ownership=[...retained],granted=Object.freeze({mode,mission,p1,p2,kon:assist1,...(oppositeEighth?{enemyYin:assist2}:oppositeSeventh?{enemyGrimmjow:assist2}:oppositeSixth?{enemyKenpachi:assist2}:oppositeFifth?{enemyOrihime:assist2}:oppositeFourth?{enemyYachiru:assist2}:oppositeThird?{enemyUryuu:assist2}:{enemyKon:assist2}),map,bgm,
        dispose(){if(ownedBattleResources.delete(granted))for(const p of ownership)p.dispose?.();}});
      ownedBattleResources.add(granted);bundleReceipts.set(granted,Object.freeze(receipts.slice()));claimed=true;retained.clear();return granted;
    }
    const garra=mode===20?null:assist2,enemySai=mode===20&&!advancedStage&&!bleachFirst?assist2:null,enemyOrihime=bleachFirst?assist2:null,enemyTenten=secondStage?assist2:null,enemyShikamaru=thirdStage?assist2:null,enemySuigetsu=fourthStage?assist2:null,enemyItachi=fifthStage?assist2:null,enemyTsunate=sixthStage?assist2:null,enemyObito=(seventhStage||eighthStage)?assist2:null;
    const sai=ownedSaiRecords.has(receipts[2])?assist1:null,tenten=mode===40&&ownedTentenRecords.has(receipts[2])?assist1:null,shikamaru=mode===40&&ownedShikamaruRecords.has(receipts[2])?assist1:null,suigetsu=mode===40&&ownedSuigetsuRecords.has(receipts[2])?assist1:null,itachi=mode===40&&ownedItachiRecords.has(receipts[2])?assist1:null,tsunate=mode===40&&ownedTsunateRecords.has(receipts[2])?assist1:null,obito=mode===40&&ownedObitoRecords.has(receipts[2])?assist1:null,orihime=mode===40&&ownedOrihimeRecords.has(receipts[2])?assist1:null,uryuu=mode===40&&ownedUryuuRecords.has(receipts[2])?assist1:null,yachiru=mode===40&&ownedYachiruRecords.has(receipts[2])?assist1:null,kenpachi=mode===40&&ownedKenpachiRecords.has(receipts[2])?assist1:null,byakuya=mode===40&&ownedByakuyaRecords.has(receipts[2])?assist1:null,white2=mode===40&&ownedWhite2Records.has(receipts[2])?assist1:null,minato=mode===40&&ownedMinatoRecords.has(receipts[2])?assist1:null,shishio=mode===40&&ownedShishioRecords.has(receipts[2])?assist1:null,madara=mode===40&&ownedMadaraRecords.has(receipts[2])?assist1:null,nemu=mode===40&&ownedNemuRecords.has(receipts[2])?assist1:null,tsuchikage=mode===40&&ownedTsuchikageRecords.has(receipts[2])?assist1:null,kimimaro=mode===40&&ownedKimimaroRecords.has(receipts[2])?assist1:null,jiraiya=mode===40&&ownedJiraiyaRecords.has(receipts[2])?assist1:null,soifon=mode===40&&ownedSoifonRecords.has(receipts[2])?assist1:null,rangiku=mode===40&&ownedRangikuRecords.has(receipts[2])?assist1:null,yamamoto=mode===40&&ownedYamamotoRecords.has(receipts[2])?assist1:null,padipata=mode===40&&ownedPadipataRecords.has(receipts[2])?assist1:null,temari=mode===40&&ownedTemariRecords.has(receipts[2])?assist1:null,yoruichi=mode===40&&ownedYoruichiRecords.has(receipts[2])?assist1:null,halibel=mode===40&&ownedHalibelRecords.has(receipts[2])?assist1:null,hinata=mode===40&&ownedHinataRecords.has(receipts[2])?assist1:null,ino=mode===40&&ownedInoRecords.has(receipts[2])?assist1:null,stake=mode===40&&ownedStakeRecords.has(receipts[2])?assist1:null,yin=mode===40&&ownedYinRecords.has(receipts[2])?assist1:null,grimmjow=mode===40&&ownedGrimmjowRecords.has(receipts[2])?assist1:null,kon=sai||tenten||shikamaru||suigetsu||itachi||tsunate||obito||orihime||uryuu||yachiru||grimmjow||yin||stake||ino||hinata||halibel||yoruichi||temari||padipata||yamamoto||rangiku||soifon||jiraiya||kimimaro||tsuchikage||nemu||madara||byakuya||white2||minato||shishio||kenpachi?null:assist1;
    if(mode===20&&isStockArcadeCandidateFirstStage(mission)&&mission.p2.fighter==="sakura"&&(!isOriginalIchigoThirdJ(p1.ichigoJ3)||!isOriginalIchigoUpJCombat(p1.arcadeUpJ)||!isOriginalIchigoDownJ(p1.arcadeDownJ)||!isOriginalIchigoAirU(p1.arcadeAirU)||!isOriginalIchigoGroundBisha(p1.arcadeBisha)||!isOriginalStockBishaCutIn(p1.arcadeBishaCutIn))||mode===20&&isStockArcadeNarutoFirstStage(mission)&&(!isOriginalNarutoJChain(p2.narutoChain)||!isOriginalNarutoJ4(p2.narutoJ4)||!isOriginalNarutoUpJ(p2.narutoUpJ)||!isOriginalNarutoGroundU(p2.narutoGroundU)||!isVerifiedOriginalStockAirJumpFx(p2.arcadeJumpFx)||!isOriginalIchigoHurtVoice(p1.arcadeIchigoHurtVoice))||bleachFirst&&loading.fighters[1]==="chad"&&!isOriginalArcadeChadAirPack(p2.stageTwo)||p1.walk===p2.walk||p1.jump===p2.jump||!(mode===22&&loading.fighters[0]==="sasuke"?isOriginalMode22SasukePlayerEntry(p1?.candidate):validateFighterPacks(loading.fighters[0],p1))||bleachFirst&&(!isOriginalStockNarutoReplacement(p1.narutoFormReplacement)||!isOriginalNarutoYwDash(p1.narutoFormDash)||!isOriginalNarutoOneTailGuard(p1.narutoFormGuard)||!isOriginalNarutoOneTailSI(p1.narutoFormSI)||!isOriginalNarutoOneTailWI(p1.narutoFormWI)||!isOriginalNarutoOneTailI(p1.narutoFormI)||!isOriginalNarutoOneTailThrow2(p1.narutoFormThrow2)||!isOriginalNarutoOneTailThrow1(p1.narutoFormThrow1)||!isOriginalNarutoOneTailUpJ(p1.narutoFormUpJ)||!isOriginalNarutoOneTailDownJ(p1.narutoFormDownJ)||!isOriginalNarutoOneTailUpU(p1.narutoFormUpU)||!isOriginalNarutoOneTailDownU(p1.narutoFormDownU)||!isOriginalNarutoOneTailU(p1.narutoFormU)||!isOriginalNarutoFourTailGuard(p1.narutoFourGuard)||!isOriginalNarutoFourTailAirU(p1.narutoFourAirU)||!isOriginalNarutoOneTailAirJ(p1.narutoFormAirJ)||!isOriginalNarutoOneTailAirU(p1.narutoFormAirU)||!isOriginalNarutoFourTailAirJ(p1.narutoFourAirJ)||!isOriginalNarutoFourTailJump(p1.narutoFourJump)||!isOriginalNarutoFourTailDash(p1.narutoFourDash)||!isOriginalNarutoFourTailThrow2(p1.narutoFourThrow2)||!isOriginalNarutoFourTailThrow1(p1.narutoFourThrow1)||!isOriginalNarutoFourTailSI(p1.narutoFourSI)||!isOriginalNarutoFourTailI(p1.narutoFourI)||!isOriginalNarutoFourTailWI(p1.narutoFourWI)||!isOriginalNarutoFourTailSJ(p1.narutoFourSJ)||!isOriginalNarutoFourTailWU(p1.narutoFourWU)||!isOriginalNarutoFourTailWJ(p1.narutoFourWJ)||!isOriginalNarutoFourTailU(p1.narutoFourU)||!isOriginalNarutoFourTailDownU(p1.narutoFourDownU)||!isOriginalNarutoFourTailWinner(p1.narutoFourWinner)||!isOriginalNarutoFourTailJ4(p1.narutoFourJ4)||!isOriginalNarutoFourTailFirstJ(p1.narutoFourJ)||!isOriginalNarutoFourTailWankai(p1.narutoFourTail)||!isOriginalNarutoFourTailMotion(p1.narutoFourMotion)||!isOriginalNarutoWankai(p1.narutoWankai)||!isOriginalNarutoYwReactions(p1.narutoFormHurt)||!isOriginalNarutoYwFirstJ(p1.narutoFormJ)||!isOriginalNarutoOneTailChain(p1.narutoFormChain)||!isOriginalNarutoYwMotion(p1.narutoFormMotion)||!isOriginalNarutoDownBisha(p1.narutoDownBisha)||!isOriginalNarutoUpBisha(p1.narutoUpperBisha)||!isOriginalNarutoGroundBisha(p1.narutoGroundBisha)||!isOriginalStockBishaCutIn(p1.narutoCutIn)||!isOriginalNarutoThrow2Combat(p1.narutoThrow2)||!isOriginalNarutoThrow1(p1.narutoThrow1)||!isOriginalNarutoThrow1Contact(p1.narutoThrow1Contact)||!isOriginalNarutoAirUFloor(p1.narutoAirUFloor)||!isOriginalNarutoAirU(p1.narutoAirU)||!isOriginalNarutoAirJ(p1.narutoAirJ)||!isOriginalNarutoZhao3(p1.narutoZhao3)||!isOriginalNarutoDownU(p1.narutoDownU)||!isOriginalNarutoUpJ(p1.narutoUpJ)||!isOriginalNarutoDownJCombat(p1.narutoDownJ)||!isOriginalNarutoJ4Floor(p1.narutoJ4Floor)||!isOriginalNarutoJ4(p1.narutoJ4)||!isVerifiedOriginalStockHeavyHit(p1.narutoJ4Heavy)||!isOriginalNarutoJChain(p1.narutoChain)||!isOriginalNarutoGroundU(p1.narutoGroundU)||!isOriginalStockLightMagicGuard(p1.magicGuard)||!isOriginalStockGuardBreakEffects(p1.guardBreak)||!isVerifiedOriginalStockAirJumpFx(p1.arcadeJumpFx))||(fourthStage||fifthStage||sixthStage||seventhStage||eighthStage||mode===20&&isStockArcadeCandidateFirstStage(mission))&&(!isVerifiedOriginalStockAirJumpFx(p1.arcadeJumpFx)||!isOriginalArcadeGroundU(p1.arcadeGroundU)||!isVerifiedOriginalStockIchigoGuard(p1.ichigoGuard))||mode===20&&isStockArcadeCandidateFirstStage(mission)&&(!isVerifiedOriginalStockGroundDashArt(p1.arcadeDashArt)||!isVerifiedStockGroundDashFx(p1.arcadeDashFx)||!isOriginalIchigoAirJ(p1.arcadeAirJ))||!validateFighterPacks(loading.fighters[1],p2)||
      !(grimmjow?isTrainingGrimmjowAssistResources(grimmjow):yin?isTrainingYinAssistResources(yin):stake?isTrainingStakeAssistResources(stake):ino?isTrainingInoAssistResources(ino):hinata?isTrainingHinataAssistResources(hinata):halibel?isTrainingHalibelAssistResources(halibel):yoruichi?isTrainingYoruichiAssistResources(yoruichi):temari?isTrainingTemariAssistResources(temari):padipata?isTrainingPadipataAssistResources(padipata):yamamoto?isTrainingYamamotoAssistResources(yamamoto):rangiku?isTrainingRangikuAssistResources(rangiku):soifon?isTrainingSoifonAssistResources(soifon):jiraiya?isTrainingJiraiyaAssistResources(jiraiya):kimimaro?isTrainingKimimaroAssistResources(kimimaro):tsuchikage?isTrainingTsuchikageAssistResources(tsuchikage):nemu?isTrainingNemuAssistResources(nemu):madara?isTrainingMadaraAssistResources(madara):byakuya?isTrainingByakuyaAssistResources(byakuya):white2?isTrainingWhite2AssistResources(white2):minato?isTrainingMinatoAssistResources(minato):shishio?isTrainingShishioAssistResources(shishio):kenpachi?isTrainingKenpachiAssistResources(kenpachi):yachiru?isTrainingYachiruAssistResources(yachiru):uryuu?isTrainingUryuuAssistResources(uryuu):orihime?isTrainingOrihimeAssistResources(orihime):obito?isTrainingObitoAssistResources(obito):tsunate?isTrainingTsunateAssistResources(tsunate):itachi?isTrainingItachiAssistResources(itachi):suigetsu?isOriginalSuigetsu(suigetsu):shikamaru?isOriginalShikamaru(shikamaru):tenten?isOriginalTrainingTenten(tenten):sai?isTrainingSaiResources(sai):validateKonPacks(kon))||!(enemyOrihime?isOriginalArcadeOrihime(enemyOrihime):enemyObito?isOriginalArcadeObito(enemyObito):enemyTsunate?isOriginalArcadeTsunate(enemyTsunate):enemyItachi?isOriginalArcadeItachiAssist(enemyItachi):enemySuigetsu?isOriginalArcadeSuigetsu(enemySuigetsu):enemyShikamaru?isOriginalArcadeShikamaru(enemyShikamaru):enemyTenten?isOriginalTenten(enemyTenten):enemySai?isTrainingSaiResources(enemySai):validateGarraPacks(garra))||!mapVerified(map)||
      !encounterSoundLineup().every((track,i)=>isVerifiedOriginalFightBgmTrack(bgm[i])&&sameTrack(bgm[i],track)))return null;
    const ownership=[...retained];
    const granted=Object.freeze({mode,p1,p2,kon,...(sai?{sai}:{}),...(tenten?{tenten}:{}),...(shikamaru?{shikamaru}:{}),...(suigetsu?{suigetsu}:{}),...(itachi?{itachi}:{}),...(tsunate?{tsunate}:{}),...(obito?{obito}:{}),...(orihime?{orihime}:{}),...(uryuu?{uryuu}:{}),...(yachiru?{yachiru}:{}),...(kenpachi?{kenpachi}:{}),...(byakuya?{byakuya}:{}),...(white2?{white2}:{}),...(minato?{minato}:{}),...(shishio?{shishio}:{}),...(madara?{madara}:{}),...(nemu?{nemu}:{}),...(tsuchikage?{tsuchikage}:{}),...(kimimaro?{kimimaro}:{}),...(jiraiya?{jiraiya}:{}),...(soifon?{soifon}:{}),...(rangiku?{rangiku}:{}),...(yamamoto?{yamamoto}:{}),...(padipata?{padipata}:{}),...(temari?{temari}:{}),...(yoruichi?{yoruichi}:{}),...(halibel?{halibel}:{}),...(hinata?{hinata}:{}),...(ino?{ino}:{}),...(stake?{stake}:{}),...(yin?{yin}:{}),...(grimmjow?{grimmjow}:{}),...(enemyOrihime?{enemyOrihime,mission}:enemyObito?{enemyObito,mission}:enemyTsunate?{enemyTsunate,mission}:enemyItachi?{enemyItachi,mission}:enemySuigetsu?{enemySuigetsu,mission}:enemyShikamaru?{enemyShikamaru,mission}:enemyTenten?{enemyTenten,mission}:enemySai?{enemySai,mission}:{garra}),map,bgm,
      dispose(){if(ownedBattleResources.delete(granted))for(const pack of ownership)pack.dispose?.();}});
    ownedBattleResources.add(granted);bundleReceipts.set(granted,Object.freeze(receipts.slice()));
    claimed=true;retained.clear();
    return granted;
  }
  return Object.freeze({dispatch,takeReady,snapshot:()=>Object.freeze({
    dispatched:fighterDispatched+assistDispatched+mapDispatched+bgmDispatched,fighterDispatched,assistDispatched,mapDispatched,
    bgmDispatched,bgmTracksDispatched,active,
    receipts:Object.freeze([...receipts]),stopped,disposed:controller.signal.aborted,
  }),dispose(){
    controller.abort();
    active=null;
    for(const pack of retained)pack.dispose?.();
    retained.clear();
  }});
}
