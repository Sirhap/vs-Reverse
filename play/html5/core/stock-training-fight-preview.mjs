import {createGaaraAirUMedia,createNejiAirUMedia} from "./stock-gaara-air-u-media.mjs";
import {createStockGhostStepFx} from "./stock-ghost-step-fx.mjs";
import {isFirstGhostActive,isGroundGhostActive} from "./stock-first-ghost-step.mjs";
import {makeStockShadowAtlas} from "./stock-ground-dash-shadow-paint.mjs";
import {createRepresentativeMoveListPanel} from "./stock-representative-move-list.mjs";
import {createYinBishaMedia} from "./stock-yin-bisha-media.mjs";
import {createIkkakuBishaMedia} from "./stock-ikkaku-bisha-media.mjs";
import {createIkkakuGroundMedia} from "./stock-ikkaku-ground-media.mjs";
import {createKenpachiBishaPlayback} from './stock-kenpachi-bisha-media.mjs';
import {createSasukeZyBishaPlayback} from "./stock-sasuke-zy-bisha-media.mjs";
import {didalaShotPack} from "./stock-didala-bombs.mjs";
import {createDidalaHeavyMedia} from "./stock-didala-heavy-media.mjs";
import {createDidalaBishaPlayback} from "./stock-didala-bisha-media.mjs";
import {createDidalaBishaUpMedia} from "./stock-didala-bisha-up-media.mjs";
import {createDidalaBishaSuperMedia} from "./stock-didala-bisha-super-media.mjs";
import {readStockBishaCutInStrip} from "./original-stock-bisha-cut-in.mjs";
import {createUryuuBishaPlayback} from "./stock-uryuu-bisha-media.mjs";
import {createNeixuDirectionMedia} from "./stock-ichigo-neixu-direction-media.mjs";
import {createZeroUpperBishaPlayback} from "./stock-ichigo-zero-upper-bisha-media.mjs";
import {createZeroAirDashMedia} from "./stock-ichigo-zero-air-dash-media.mjs";
import {createUlquiorraDashMedia,createUryuuDashMedia} from "./stock-ulquiorra-dash-media.mjs";
import {createUlquiorraNeutralBishaPlayback} from "./stock-ulquiorra-neutral-bisha-media.mjs";
import {createZeroProjectileMedia} from "./stock-ichigo-zero-projectile-media.mjs";
import {createKarinBishaMedia} from "./stock-karin-bisha-media.mjs";
import {createMayuriJ2Media} from "./stock-mayuri-j2-media.mjs";
import {createKarinGroundMedia} from "./stock-karin-ground-media.mjs";
import {createYinGroundMedia} from "./stock-yin-ground-media.mjs";
import {createItachiChainMedia} from "./stock-itachi-chain-media.mjs";
import {createJuggoChainMedia} from "./stock-juggo-chain-media.mjs";
import {createToushirouChainMedia} from "./stock-training-toushirou.mjs";
import {createUlquiorraGroundMedia} from "./stock-ulquiorra-ground-media.mjs";
import {createKonanBishaPlayback} from "./stock-konan-bisha.mjs";
import {createChadNeutralBishaPlayback} from "./stock-chad-neutral-bisha-media.mjs";
import {createStockTrainingGarraPainter} from "./stock-training-garra-paint.mjs";
import {createStockTrainingGarraVoices} from "./stock-training-garra-voices.mjs";
import {createStockActorSteelGlow,stockSteelGlow} from "./stock-steel-glow.mjs";
import {createRenjiBishaPlayback} from "./stock-renji-bisha-media.mjs";
import {createSasukeXzAirDashMedia,createGaaraAirDashMedia,createNejiAirDashMedia} from "./stock-sasuke-xz-air-dash-media.mjs";
import {createRenjiAirDashMedia} from "./stock-renji-air-dash.mjs";
import {createChadDownJMedia} from "./stock-chad-down-j-media.mjs";
import {createChadJ4Media} from "./stock-chad-j4-media.mjs";
import {createRenjiDirectionJMedia} from "./stock-renji-direction-j-media.mjs";
import {createIchigoAirUMedia} from "./stock-ichigo-air-u-media.mjs";
import {isOriginalIchigoAirJ} from "./original-stock-ichigo-air-j.mjs";
import {createIchigoUpUMedia} from "./stock-ichigo-up-u-media.mjs";
import {createIchigoDownUMedia} from "./stock-ichigo-down-u-media.mjs";
import {createIchigoUpJMedia} from "./stock-ichigo-up-j-media.mjs";
import {createIchigoDownJMedia} from "./stock-ichigo-down-j-media.mjs";
import {createStockPoseShadow} from "./stock-pose-shadow.mjs";
import {isItachiAirUClock} from "./stock-itachi-air-u.mjs";
import {createKenshinAirMedia} from "./stock-kenshin-air-media.mjs";
import {createKenshinWalkShadow} from "./stock-kenshin-walk-shadow.mjs";
import {createIchigoThirdJMedia} from "./stock-ichigo-third-j-media.mjs";
import {installStockTrainingDashControls} from "./stock-training-dash-controls.mjs";
import {createUryuuTrainingArrowMedia} from "./stock-uryuu-training-arrow-media.mjs";
import {createSasukeXzDownJStartMedia} from "./stock-sasuke-xz-down-j-media.mjs";
import {createSasukeXzAirJMedia} from "./stock-sasuke-xz-air-j-media.mjs";
import {playCandidateGroundHurtVoice} from "./stock-candidate-hurt-voice.mjs";
import {createSasukeXzJ5Media} from "./stock-sasuke-xz-j5-media.mjs";
import {createSasukeDownJMedia} from "./stock-sasuke-down-j-media.mjs";
import {createSasukeZyJ3Media} from "./stock-sasuke-zy-media.mjs";
import {createKenpachiHeavyGroundMedia} from "./stock-kenpachi-heavy-ground-media.mjs";
import {createKenpachiDirectionMedia} from "./stock-kenpachi-direction-media.mjs";
import {createKenshinJ3Media,createSasukeXzJ4Media,createSasukeJ3Media,createZeroJ3Media,createNeixuJ3Media,createKenpachiJ3Media,createIkkakuJ3Media,createKonanJ3Media,createByakuyaJ3Media} from "./stock-sasuke-xz-j4-media.mjs";
import {createIchigoThrowMedia} from "./stock-ichigo-throw-paint.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {createStockFighterOpticalAreas} from "./stock-fighter-optical-areas.mjs";
import {isVerifiedOriginalNarutoGuardPack,findOriginalNarutoGuardCell} from "./original-naruto-guard-pack.mjs";
import * as script from "./stock-training-battle-transfer.mjs";
import {createStockTrainingWorld,stepStockTrainingWorld,isStockTrainingGroundDashReceipt,hasTrainingIchigoGroundU,hasTrainingIchigoThirdJ,hasTrainingIchigoAirActions,hasTrainingIchigoAirU,hasTrainingIchigoThrow,hasTrainingNarutoThrow1,hasTrainingIchigoThrow2} from "./stock-training-world.mjs";
import {localStockDrawable} from "./local-duel-actors.mjs";
import {bindLocalDuelInput} from "./local-duel-input.mjs";
import {bindSampledTouchControls} from "./touch-controls.mjs";
import {createNativeLoop} from "./native-loop.mjs";
import {publishStockEvidenceGeneration} from "./stock-evidence-generations.mjs";
import {paintStagePlanes} from "./stage-paint.mjs";
import {findOriginalWalkCell} from "./original-walk-pack.mjs";
import {findOriginalJumpCell} from "./original-jump-pack.mjs";
import {findOriginalFirstJCell} from "./original-first-j-pack.mjs";
import {findOriginalSecondJCell} from "./original-second-j-pack.mjs";
import {findOriginalLocal2pCell} from "./original-local-2p-pack.mjs";
import {createStockPracticeHudState,stepStockPracticeHudState} from "./stock-practice-hud-state.mjs";
import {createStockMode40HudPainter} from "./stock-practice-hud-paint.mjs";
import {isVerifiedOriginalFirstJFx} from "./original-first-j-fx.mjs";
import {isVerifiedOriginalNarutoJ1Fx} from "./original-naruto-j1-fx.mjs";
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {createStockGroundJumpFx} from "./stock-ground-jump-fx.mjs";
import {createFirstJAudio,createFirstJFx} from "./first-j-fx-playback.mjs";
import {readOriginalGarraEffectFrame} from "./original-garra-effects.mjs";
import {getOriginalGarraHitAudioBuffer} from "./original-garra-hit-audio.mjs";
import {createIchigoGroundUPainter,createIchigoGroundUHitFx} from "./stock-ichigo-ground-u-paint.mjs";
import {createLocalRoundAudio} from "./local-round-audio.mjs";
import {createStockTrainingFightMusic} from "./stock-training-fight-audio.mjs";

import {createTrainingSaiMedia} from "./stock-training-sai-media.mjs";
import {createTrainingKenpachiAssistMedia} from "./stock-training-kenpachi-assist-media.mjs";
import {createTrainingShishioAssistMedia} from "./stock-training-shishio-assist-media.mjs";
import {createTrainingMinatoAssistMedia} from "./stock-training-minato-assist-media.mjs";
import {createTrainingWhite2AssistMedia} from "./stock-training-white2-assist-media.mjs";
import {createTrainingByakuyaAssistMedia} from "./stock-training-byakuya-assist-media.mjs";
import {createTrainingMadaraAssistMedia} from "./stock-training-madara-assist-media.mjs";
import {createTrainingNemuAssistMedia} from "./stock-training-nemu-assist-media.mjs";
import {createTrainingTsuchikageAssistMedia} from "./stock-training-tsuchikage-assist-media.mjs";
import {createTrainingKimimaroAssistMedia} from "./stock-training-kimimaro-assist-media.mjs";
import {createTrainingJiraiyaAssistMedia} from "./stock-training-jiraiya-assist-media.mjs";
import {createTrainingSoifonAssistMedia} from "./stock-training-soifon-assist-media.mjs";
import {createTrainingRangikuAssistMedia} from "./stock-training-rangiku-assist-media.mjs";
import {createTrainingYamamotoAssistMedia} from "./stock-training-yamamoto-assist-media.mjs";
import {createTrainingPadipataAssistMedia} from "./stock-training-padipata-assist-media.mjs";
import {createTemariHeavyMedia} from "./stock-training-temari.mjs";
import {createTrainingTemariAssistMedia} from "./stock-training-temari-assist-media.mjs";
import {createTrainingYoruichiAssistMedia} from "./stock-training-yoruichi-assist-media.mjs";
import {createTrainingHalibelAssistMedia} from "./stock-training-halibel-assist-media.mjs";
import {createTrainingHinataAssistMedia} from "./stock-training-hinata-assist-media.mjs";
import {createTrainingInoAssistMedia} from "./stock-training-ino-assist-media.mjs";
import {createTrainingStakeAssistMedia} from "./stock-training-stake-assist-media.mjs";
import {createTrainingYinAssistMedia} from "./stock-training-yin-assist-media.mjs";
import {createTrainingGrimmjowAssistMedia} from "./stock-training-grimmjow-assist-media.mjs";
import {createTrainingYachiruAssistMedia} from "./stock-training-yachiru-assist-media.mjs";
import {createTrainingUryuuAssistMedia} from "./stock-training-uryuu-assist-media.mjs";
import {createTrainingOrihimeAssistMedia} from "./stock-training-orihime-assist-media.mjs";
import {createTrainingObitoAssistMedia} from "./stock-training-obito-assist-media.mjs";
import {createTrainingTsunateAssistMedia} from "./stock-training-tsunate-assist-media.mjs";
import {createTrainingItachiAssistMedia} from "./stock-training-itachi-assist-media.mjs";
import {createTrainingSuigetsuMedia} from "./stock-training-suigetsu-media.mjs";
import {createTrainingShikamaruMedia} from "./stock-training-shikamaru-media.mjs";
import {createTrainingTentenMedia} from "./stock-training-tenten-media.mjs";
import {trainingCandidate,hasTrainingGroundSkills,hasTrainingGroundDirections,candidateJAudio,drawTrainingCandidateActor} from "./stock-training-candidate-lane.mjs";
const freeze=Object.freeze;
import {createIchigoGroundBishaMedia} from "./stock-ichigo-ground-bisha-media.mjs";
export function createStockTrainingFightPreview({controls,hudPack,ichigoFx,narutoFx,getMusicGain,getSfxGain,pause=null,kon=null,garra=null,assistHud=null,sequentialAssists=false,hitstopPause=false,narutoGuard=false,groundDash:configuredDash=null,narutoJumpPack=null,ichigoJ3=null,ichigoDownJ=null,ichigoUpJ=null,ichigoDownU=null,ichigoUpU=null,ichigoAirJ=null,ichigoAirU=null,ichigoBisha=null}){
  const basePaintHud=createStockMode40HudPainter(hudPack,assistHud?.painter??null);
  if(!controls||!basePaintHud||narutoJumpPack&&!isVerifiedOriginalStockAirJumpFx(narutoJumpPack)||!isVerifiedOriginalFirstJFx(ichigoFx)||!isVerifiedOriginalNarutoJ1Fx(narutoFx))return null;
  const music=createStockTrainingFightMusic({getMusicGain,sharedAudio:pause?.confirm?.audio});
  let active=null, disposed=false;
  function open({canvas,ctx,resources,loadingReceipts,transfer,buildRequest,paintTransition,onBuilt}){
    if(disposed||active||buildRequest?.resources!==resources||transfer?.overlay.frame!==26||
       !script.isStockTrainingBattleBuildRequest(buildRequest))return false;
    const candidate=trainingCandidate(resources);
    if((candidate?.id==="sasuke"&&candidate.airU||candidate?.itachiAirU||candidate?.juggoAir||["gaara","neji","konan","kakashi"].includes(candidate?.id))&&!isVerifiedOriginalStockAirJumpFx(narutoJumpPack))return false;
    const uryuuMedia=candidate?.id==="uryuu"?createUryuuTrainingArrowMedia(candidate,narutoFx,{getSfxGain}):null;
    if(candidate?.id==="uryuu"&&!uryuuMedia)return false;
    const useNarutoGuard=(narutoGuard||!!resources.kenpachi||!!resources.byakuya||!!resources.white2||!!resources.minato||!!resources.shishio||!!resources.madara||!!resources.nemu||!!resources.tsuchikage||!!resources.kimimaro||!!resources.jiraiya||!!resources.soifon||!!resources.yamamoto||!!resources.padipata||!!resources.yin)&&!candidate;
    const useNarutoJumpPack=!candidate||candidate.id==="renji"&&candidate.renjiAir||candidate.id==="chad"&&candidate.chadAir?narutoJumpPack:null;
    if((candidate?.renjiAir||candidate?.chadAir)&&!useNarutoJumpPack)return false;

    const groundDash=resources.p2.candidate||resources.p2.stageTwo||
      configuredDash?.airOnly&&resources.map.stage!==XIANSHI_STAGE?null:configuredDash;
    const sai=resources.sai?createTrainingSaiMedia(resources,{getSfxGain,narutoFx}):null;
    const tenten=resources.tenten?createTrainingTentenMedia(resources,{getSfxGain}):null;
    const shikamaru=resources.shikamaru?createTrainingShikamaruMedia(resources,{getSfxGain}):null;
    const suigetsu=resources.suigetsu?createTrainingSuigetsuMedia(resources,{getSfxGain}):null;
    const kenpachi=resources.kenpachi?createTrainingKenpachiAssistMedia(resources,{getSfxGain}):null;
    const shishio=resources.shishio?createTrainingShishioAssistMedia(resources,{getSfxGain}):null;
    const minato=resources.minato?createTrainingMinatoAssistMedia(resources,{getSfxGain}):null;
    const white2=resources.white2?createTrainingWhite2AssistMedia(resources,{getSfxGain}):null;
    const byakuya=resources.byakuya?createTrainingByakuyaAssistMedia(resources,{getSfxGain}):null;
    const madara=resources.madara?createTrainingMadaraAssistMedia(resources,{getSfxGain}):null;
    const nemu=resources.nemu?createTrainingNemuAssistMedia(resources,{getSfxGain}):null;
    const tsuchikage=resources.tsuchikage?createTrainingTsuchikageAssistMedia(resources,{getSfxGain}):null;
    const kimimaro=resources.kimimaro?createTrainingKimimaroAssistMedia(resources,{getSfxGain}):null;
    const jiraiya=resources.jiraiya?createTrainingJiraiyaAssistMedia(resources,{getSfxGain}):null;
    const soifon=resources.soifon?createTrainingSoifonAssistMedia(resources,{getSfxGain}):null;
    const rangiku=resources.rangiku?createTrainingRangikuAssistMedia(resources,{getSfxGain}):null;
    const yamamoto=resources.yamamoto?createTrainingYamamotoAssistMedia(resources,{getSfxGain}):null;
    const padipata=resources.padipata?createTrainingPadipataAssistMedia(resources,{getSfxGain}):null;
    const temari=resources.temari?createTrainingTemariAssistMedia(resources,{getSfxGain}):null;
    const yoruichi=resources.yoruichi?createTrainingYoruichiAssistMedia(resources,{getSfxGain}):null;
    const halibel=resources.halibel?createTrainingHalibelAssistMedia(resources,{getSfxGain}):null;
    const hinata=resources.hinata?createTrainingHinataAssistMedia(resources,{getSfxGain}):null;
    const ino=resources.ino?createTrainingInoAssistMedia(resources,{getSfxGain}):null;
    const stake=resources.stake?createTrainingStakeAssistMedia(resources,{getSfxGain}):null;
    const yin=resources.yin?createTrainingYinAssistMedia(resources,{getSfxGain}):null;
    const grimmjow=resources.grimmjow?createTrainingGrimmjowAssistMedia(resources,{getSfxGain}):null;
    const yachiru=resources.yachiru?createTrainingYachiruAssistMedia(resources,{getSfxGain}):null;
    const uryuu=resources.uryuu?createTrainingUryuuAssistMedia(resources,{getSfxGain}):null;
    const orihime=resources.orihime?createTrainingOrihimeAssistMedia(resources,{getSfxGain}):null;
    const obito=resources.obito?createTrainingObitoAssistMedia(resources,{getSfxGain}):null;
    const tsunate=resources.tsunate?createTrainingTsunateAssistMedia(resources,{getSfxGain}):null;
    const itachi=resources.itachi?createTrainingItachiAssistMedia(resources,{getSfxGain,ichigoFx,narutoFx}):null;
    const fzPainter=kenpachi?assistHud?.kenpachiPainter?.(resources.kenpachi):byakuya?assistHud?.byakuyaPainter?.(resources.byakuya):white2?assistHud?.white2Painter?.(resources.white2):minato?assistHud?.minatoPainter?.(resources.minato):shishio?assistHud?.shishioPainter?.(resources.shishio):madara?assistHud?.madaraPainter?.(resources.madara):nemu?assistHud?.nemuPainter?.(resources.nemu):tsuchikage?assistHud?.tsuchikagePainter?.(resources.tsuchikage):kimimaro?assistHud?.kimimaroPainter?.(resources.kimimaro):jiraiya?assistHud?.jiraiyaPainter?.(resources.jiraiya):soifon?assistHud?.soifonPainter?.(resources.soifon):rangiku?assistHud?.rangikuPainter?.(resources.rangiku):yamamoto?assistHud?.yamamotoPainter?.(resources.yamamoto):padipata?assistHud?.padipataPainter?.(resources.padipata):temari?assistHud?.temariPainter?.(resources.temari):yoruichi?assistHud?.yoruichiPainter?.(resources.yoruichi):halibel?assistHud?.halibelPainter?.(resources.halibel):hinata?assistHud?.hinataPainter?.(resources.hinata):ino?assistHud?.inoPainter?.(resources.ino):stake?assistHud?.stakePainter?.(resources.stake):yin?assistHud?.yinPainter?.(resources.yin):grimmjow?assistHud?.grimmjowPainter?.(resources.grimmjow):yachiru?assistHud?.yachiruPainter?.(resources.yachiru):uryuu?assistHud?.uryuuPainter?.(resources.uryuu):orihime?assistHud?.orihimePainter?.(resources.orihime):obito?assistHud?.obitoPainter?.(resources.obito):tsunate?assistHud?.tsunatePainter?.(resources.tsunate):itachi?assistHud?.itachiPainter?.(resources.itachi):suigetsu?assistHud?.suigetsuPainter?.(resources.suigetsu):shikamaru?assistHud?.shikamaruPainter?.(resources.shikamaru):tenten?assistHud?.tentenPainter?.(resources.tenten):sai?assistHud?.saiPainter?.(resources.sai.speed):assistHud?.painter;
    const paintHud=sai||tenten||shikamaru||suigetsu||itachi||tsunate||obito||orihime||uryuu||yachiru||grimmjow||yin||stake||ino||hinata||halibel||yoruichi||temari||padipata||yamamoto||rangiku||soifon||jiraiya||kimimaro||tsuchikage||nemu||madara||byakuya||white2||minato||shishio||kenpachi||candidate?createStockMode40HudPainter(hudPack,fzPainter,candidate):basePaintHud;
    if(candidate&&!paintHud)return false;
    if(resources.sai&&(!sai||!fzPainter||!paintHud))return false;
    if(resources.tenten&&(!tenten||!fzPainter||!paintHud))return false;
    if(resources.shikamaru&&(!shikamaru||!fzPainter||!paintHud))return false;
    if(resources.kenpachi&&(!kenpachi||!fzPainter||!paintHud))return false;
    if(resources.shishio&&(!shishio||!fzPainter||!paintHud))return false;
    if(resources.minato&&(!minato||!fzPainter||!paintHud))return false;
    if(resources.white2&&(!white2||!fzPainter||!paintHud))return false;
    if(resources.byakuya&&(!byakuya||!fzPainter||!paintHud))return false;
    if(resources.madara&&(!madara||!fzPainter||!paintHud))return false;
    if(resources.nemu&&(!nemu||!fzPainter||!paintHud))return false;
    if(resources.tsuchikage&&(!tsuchikage||!fzPainter||!paintHud))return false;
    if(resources.kimimaro&&(!kimimaro||!fzPainter||!paintHud))return false;
    if(resources.jiraiya&&(!jiraiya||!fzPainter||!paintHud))return false;
    if(resources.soifon&&(!soifon||!fzPainter||!paintHud))return false;
    if(resources.rangiku&&(!rangiku||!fzPainter||!paintHud))return false;
    if(resources.yamamoto&&(!yamamoto||!fzPainter||!paintHud))return false;
    if(resources.padipata&&(!padipata||!fzPainter||!paintHud))return false;
    if(resources.temari&&(!temari||!fzPainter||!paintHud))return false;
    if(resources.yoruichi&&(!yoruichi||!fzPainter||!paintHud))return false;
    if(resources.halibel&&(!halibel||!fzPainter||!paintHud))return false;
    if(resources.hinata&&(!hinata||!fzPainter||!paintHud))return false;
    if(resources.ino&&(!ino||!fzPainter||!paintHud))return false;
    if(resources.stake&&(!stake||!fzPainter||!paintHud))return false;
    if(resources.yin&&(!yin||!fzPainter||!paintHud))return false;
    if(resources.grimmjow&&(!grimmjow||!fzPainter||!paintHud))return false;
    if(resources.yachiru&&(!yachiru||!fzPainter||!paintHud))return false;
    if(resources.uryuu&&(!uryuu||!fzPainter||!paintHud))return false;
    if(resources.orihime&&(!orihime||!fzPainter||!paintHud))return false;
    if(resources.obito&&(!obito||!fzPainter||!paintHud))return false;
    if(resources.tsunate&&(!tsunate||!fzPainter||!paintHud))return false;
    if(resources.itachi&&(!itachi||!fzPainter||!paintHud))return false;
    if(resources.suigetsu&&(!suigetsu||!fzPainter||!paintHud))return false;
    const konPainter=!candidate&&!sai&&!tenten&&!shikamaru&&!suigetsu&&!itachi&&!tsunate&&!obito&&!orihime&&!uryuu&&!yachiru&&!kenpachi&&!byakuya&&!white2&&!minato&&!shishio&&!madara&&!nemu&&!tsuchikage&&!kimimaro&&!jiraiya&&!soifon&&!rangiku&&!yamamoto&&!padipata&&!temari&&!yoruichi&&!halibel&&!hinata&&!ino&&!stake&&!yin&&!grimmjow&&kon?kon.paint(resources.kon):null;
    // The default city roster already owns both signed assist packages.
    const dual=!!konPainter&&useNarutoGuard&&resources.map.stage===XIANSHI_STAGE&&!sequentialAssists;
    const garraRuntime=(dual||candidate?.energyBurst||candidate?.narutoReplacement)?{paint:createStockTrainingGarraPainter,voices:createStockTrainingGarraVoices}:candidate?null:garra;
    const garraPainter=garraRuntime?.paint(resources.garra)??null;
    if((dual||candidate?.energyBurst||candidate?.narutoReplacement)&&!garraPainter)return false;
    if(!candidate&&((kon&&!konPainter&&!sai&&!tenten&&!shikamaru&&!suigetsu&&!itachi&&!tsunate&&!obito&&!orihime&&!uryuu&&!yachiru&&!kenpachi&&!byakuya&&!white2&&!minato&&!shishio&&!madara&&!nemu&&!tsuchikage&&!kimimaro&&!jiraiya&&!soifon&&!rangiku&&!yamamoto&&!padipata&&!temari&&!yoruichi&&!halibel&&!hinata&&!ino&&!stake&&!yin&&!grimmjow)||(garra&&!garraPainter)||(dual||sequentialAssists)!==Boolean(konPainter&&garraPainter)))return false;
    const guardArt=useNarutoGuard?resources.p2.guard:null;
    if(useNarutoGuard&&!isVerifiedOriginalNarutoGuardPack(guardArt))return false;
    const thirdJ=hasTrainingIchigoThirdJ(resources)?createIchigoThirdJMedia(ichigoJ3,{getSfxGain}):null;
    const downJ=hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?createIchigoDownJMedia(ichigoDownJ,{getSfxGain,narutoFx,breakFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),breakAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}):null;
    const upJ=hasTrainingIchigoThirdJ(resources)?createIchigoUpJMedia(ichigoUpJ,{getSfxGain,ichigoFx,narutoFx,guardArt,breakFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),breakAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}):null;
    const downU=hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?createIchigoDownUMedia(ichigoDownU,{getSfxGain,breakFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),breakAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}):null;
    const upU=hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?createIchigoUpUMedia(ichigoUpU,{getSfxGain,ground:resources.p1.ichigoGroundU,impactFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),impactAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}):null;
    const airJ=isOriginalIchigoAirJ(ichigoAirJ)&&hasTrainingIchigoAirActions(resources)&&useNarutoJumpPack?createLocalRoundAudio({73:ichigoAirJ.audio},[73],{getSfxGain}):null;
    const airU=hasTrainingIchigoAirU(resources)&&useNarutoJumpPack?createIchigoAirUMedia(ichigoAirU,{getSfxGain,ground:resources.p1.ichigoGroundU,impactFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),impactAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}):null;
    const bisha=hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?createIchigoGroundBishaMedia(ichigoBisha,{upperFx:ichigoUpJ,heavyCut:ichigoJ3,lightHit:narutoFx?.audio.hit,ownGuardArt:!candidate?resources.p2.guard:null,common:resources.garra.common,floor:resources.p1.ichigoGroundU.floor,impactFrame:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),hitAudio:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio),getSfxGain}):null;
    const ichigoAirDash=groundDash?.airOnly===true&&groundDash.seat===2&&hasTrainingIchigoThirdJ(resources)&&!!useNarutoJumpPack;
    const opening=createStockTrainingWorld({resources,loadingReceipts,ichigoJ3:thirdJ?ichigoJ3:null,ichigoDownJ:downJ?ichigoDownJ:null,ichigoUpJ:upJ?ichigoUpJ:null,ichigoDownU:downU?ichigoDownU:null,ichigoUpU:upU?ichigoUpU:null,ichigoAirJ:airJ?ichigoAirJ:null,ichigoAirU:airU?ichigoAirU:null,
      allowIndependentAssists:dual,allowKon:!!konPainter&&!sequentialAssists&&!dual,allowGarra:!!garraPainter&&!sequentialAssists&&!dual,
      allowSequentialAssists:!candidate&&sequentialAssists,allowNarutoGuard:useNarutoGuard,
      groundDashSeat:groundDash?.seat,allowGroundDashCross:groundDash?.cross===true,airDashOnly:groundDash?.airOnly===true,allowIchigoAirDash:ichigoAirDash,
      dashPack:groundDash?.art,dashFxPack:groundDash?.effects,narutoJumpPack:useNarutoJumpPack});
    if(!opening)return false;
    let {state}=opening;
    let sceneTransfer=script.completeStockTrainingBattleBuild(transfer,buildRequest).state;
    if(!sceneTransfer.actionEnabled)return false;
    fzPainter?.update(opening.receipt.hudBefore);
    let energyTick=-1,energyAnimation=0,energyHud=null;
    function updateEnergy(battle,animation){
      if(!assistHud?.stamina)return;
      const seats=[battle.p1,battle.p2].map(a=>freeze({energy:a.energy,energyMax:a.energyMax??100,energyOverLoad:a.energyOverLoad===true,qi:a.qi,fzqi:a.fzqi}));
      if(animation)energyAnimation++;
      if(!assistHud.stamina.update({tick:++energyTick,animation:energyAnimation,seats}))throw new Error("Training stamina sample rejected");
      energyHud=freeze(seats);
    }
    updateEnergy(state.battle,false);
    let hudState=stepStockPracticeHudState(createStockPracticeHudState(),opening.receipt.hudBefore);
    let hud=null,mapMusic=null,rows=[],menu=null,pausePaint=null,pauseEvents=[],konPaint=null,garraPaint=null,confirmPaint=null,returned=false,quitRequested=false,pendingManualResume=false;
    const byId={ichigo:resources.p1,naruto:resources.p2};
    let ghostWalkAtlas=null,ghostJumpAtlas=null;
    const ghostShadow=createStockPoseShadow(a=>candidate?.id!=="kenshin"&&isFirstGhostActive(a),a=>a.ghostChildFrame??0,(ctx,row)=>{
      if(candidate?.id==="kenshin"){candidate.movement.draw(ctx,row.frame,row.x,row.y,row.facing,Math.max(0,row.child-1),"ghost");return;}
      if(candidate?.id==="neji"){if(!candidate.movement.draw(ctx,row.frame,row.x,row.y,row.facing,row.child,"ghost"))throw Error("Missing signed Neji ghost pose");return;}
      if(candidate?.id==="konan"){if(!candidate.movement.draw(ctx,row.frame,row.x,row.y,row.facing,0,"ghost"))throw Error("Missing signed Konan ghost pose");return;}
      const air=row.frame===59||row.frame===69,cell=air?findOriginalJumpCell(byId.ichigo.jump,"ichigo",row.frame,row.child):findOriginalWalkCell(byId.ichigo.walk,"ichigo","walk",row.frame);
      if(!cell)throw Error("Missing signed ghost pose");
      const atlas=air?(ghostJumpAtlas??=makeStockShadowAtlas(byId.ichigo.jump.images.ichigo,[0,0,255])):(ghostWalkAtlas??=makeStockShadowAtlas(byId.ichigo.walk.images.ichigo,[0,0,255]));
      ctx.translate(row.x,row.y);ctx.scale(row.facing,1);
      ctx.drawImage(atlas,cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
    });

    const throwMedia=hasTrainingIchigoThrow(resources)?createIchigoThrowMedia(resources.p1.ichigoThrow,{getSfxGain,throw2:hasTrainingIchigoThrow2(resources)?resources.p1.ichigoThrow2:null,narutoThrow1:hasTrainingNarutoThrow1(resources)?resources.p2.narutoThrow1:null}):null;
    // Original Air U uses the same signed Naruto fly/floor media as Ground U.
    // Owning those images/audio does not admit the grounded action or shot.
    const groundUPack=(state.capabilities.p1.includes("ichigo-ground-u")&&hasTrainingIchigoGroundU(resources)||airU)?resources.p1.ichigoGroundU:null;
    const groundUPaint=groundUPack?createIchigoGroundUPainter(groundUPack):null;
    const groundUAudio=groundUPaint?createLocalRoundAudio({...groundUPack.action.audio,...groundUPack.floor.audio,
      6:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)},[84,87,1,6,16,22],{getSfxGain}):null;
    const groundUFx=groundUAudio?createIchigoGroundUHitFx({readImpact:age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age),
      readFloor:groundUPack.floor.readFloor},groundUAudio):null;
    const layers=resources.map.layers.map(l=>({...l,image:resources.map.images[l.assetId]}));
    const targets=[[window,"keydown"],[controls,"pointerdown"]];
    // The loading receipt already authenticates the shared break_def symbol #679 and sound #6.
    const breakFrame=guardArt?age=>readOriginalGarraEffectFrame(resources.garra.effects,"hit-type5",age):null;
    const a1=createFirstJAudio(guardArt?{...ichigoFx.audio,...guardArt.audio,break:getOriginalGarraHitAudioBuffer(resources.garra.hitAudio)}:ichigoFx.audio,targets,tenten||suigetsu?["KeyJ","KeyO"]:["KeyJ"],{getSfxGain});
    const mayuriJ2Media=createMayuriJ2Media(candidate,{getSfxGain});if(candidate?.mayuriJ2&&!mayuriJ2Media)return false;
    const karinGround=createKarinGroundMedia(candidate,{getSfxGain,slash:ichigoFx,magicAudio:narutoFx.audio.hit});if(candidate?.karinChain&&!karinGround)return false;
    const yinGround=createYinGroundMedia(candidate,ichigoFx,{getSfxGain,magicAudio:narutoFx.audio.hit});if(candidate?.yinChain&&!yinGround)return false;
    const toushirouHeavy=candidate?.toushirouChain?createToushirouChainMedia(candidate,{getSfxGain,slash:ichigoFx,magicAudio:narutoFx.audio.hit}):null;if(candidate?.toushirouChain&&!toushirouHeavy)return false;
    const karinBisha=candidate?.karinNeutralBisha?createKarinBishaMedia(candidate,{getSfxGain}):null;if(candidate?.karinNeutralBisha&&!karinBisha)return false;
    const ulquiorraGround=createUlquiorraGroundMedia(candidate,ichigoFx,{getSfxGain,magicAudio:narutoFx.audio.hit});if(candidate?.ulquiorraChain&&!ulquiorraGround)return false;
    const chadJ4=createChadJ4Media(candidate,{getSfxGain}),chadDownJ=createChadDownJMedia(candidate,{getSfxGain,slash:ichigoFx,narutoFx});
    const candidateSlash=["sasuke_xz","itachi","orochimaru","pain","ichigo_zero","aizen","ikkaku","toushirou","toushirou_wanjie","naruto_yw","renji","byakuya","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenpachi"].includes(candidate?.id),sasukeHeavy=candidate?.kenshinChain?createKenshinJ3Media(candidate,{getSfxGain}):candidate?.konanJ3||candidate?.konanDownJ||candidate?.konanUpJ||candidate?.konanGroundU||candidate?.konanDownU||candidate?.konanUpU||candidate?.konanGuard?createKonanJ3Media(candidate,{getSfxGain,magicAudio:narutoFx.audio.hit}):candidate?.temariChain?createTemariHeavyMedia(candidate,{getSfxGain}):candidate?.byakuyaChain?createByakuyaJ3Media(candidate,{getSfxGain,magicAudio:narutoFx.audio.hit}):candidate?.juggoChain?createJuggoChainMedia(candidate,{getSfxGain,slash:ichigoFx,fist:narutoFx}):candidate?.itachiChain?createItachiChainMedia(candidate,narutoFx,{getSfxGain}):candidate?.id==="sasuke_xz"?createSasukeXzJ4Media(candidate,{getSfxGain}):candidate?.id==="sasuke"?createSasukeJ3Media(candidate,{getSfxGain}):candidate?.id==="ichigo_zero"?createZeroJ3Media(candidate,{getSfxGain}):candidate?.id==="ichigo_neixu"?createNeixuJ3Media(candidate,{getSfxGain}):candidate?.zyChain?createSasukeZyJ3Media(candidate,{getSfxGain,slash:ichigoFx,fist:narutoFx}):candidate?.id==="kenpachi"?createKenpachiJ3Media(candidate,{getSfxGain}):candidate?.ikkakuChain?createIkkakuJ3Media(candidate,{getSfxGain}):candidate?.didalaChain?createDidalaHeavyMedia(candidate,{getSfxGain,slash:ichigoFx}):null;
    const yinBisha=candidate?.yinBisha?createYinBishaMedia(candidate,{getSfxGain}):null;if(candidate?.yinBisha&&!yinBisha)return false;
    const ikkakuBisha=candidate?.ikkakuGroundBisha?createIkkakuBishaMedia(candidate,{getSfxGain}):null;if(candidate?.ikkakuGroundBisha&&!ikkakuBisha)return false;
    const ikkakuGround=createIkkakuGroundMedia(candidate,sasukeHeavy,{getSfxGain});
    if(candidate?.ikkakuDirectionJ&&!ikkakuGround)return false;
    if((candidate?.temariChain||candidate?.didalaChain||candidate?.itachiChain||candidate?.juggoChain||candidate?.byakuyaChain)&&!sasukeHeavy)return false;
    const replacementAudio=candidate?.narutoReplacement?createLocalRoundAudio({10:candidate.narutoReplacement.sound},[10],{getSfxGain}):null;
    const kenpachiDirection=createKenpachiDirectionMedia(candidate,{getSfxGain});if(candidate?.kenpachiGround&&!kenpachiDirection)return false;
    const kenshinAirMedia=createKenshinAirMedia(candidate,{getSfxGain,magicAudio:narutoFx.audio.hit});
    if(candidate?.kenshinAir&&!kenshinAirMedia)return false;
    const kenpachiHeavy=createKenpachiHeavyGroundMedia(candidate,ichigoFx,sasukeHeavy,{getSfxGain,narutoFx});if(candidate?.kenpachiLaunch&&!kenpachiHeavy)return false;
    const kenpachiSteelGlow=kenpachiHeavy?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a),0xffffff):null;
    const burstAudio=candidate?.energyBurst?createLocalRoundAudio(candidate.energyBurst.sounds,[12,24],{getSfxGain}):null;
    const ordinaryBurstGlowCells=new WeakMap();
    const bankaiBurstGlow=bisha?.bankai?.burst?createStockActorSteelGlow((g,a)=>bisha.drawActor(g,a)):null;
    const burstGlow=burstAudio||candidate?.kenpachiSuperOpen?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a)):null;
    const zeroBisha=createZeroUpperBishaPlayback(candidate,{getSfxGain});if(candidate?.zeroUpperBisha&&!zeroBisha)return false;
    const ulquiorraBisha=candidate?.ulquiorraNeutralBisha?createUlquiorraNeutralBishaPlayback(candidate,{getSfxGain}):null;
    if(candidate?.ulquiorraNeutralBisha&&!ulquiorraBisha)return false;
    const zyBisha=candidate?.zyGroundBisha?createSasukeZyBishaPlayback(candidate,{getSfxGain}):null;if(candidate?.zyGroundBisha&&!zyBisha)return false;
    const konanBisha=candidate?.konanBisha?createKonanBishaPlayback(candidate,getSfxGain):null;
    const chadBisha=candidate?.chadNeutralBisha?createChadNeutralBishaPlayback(candidate,{getSfxGain}):null;
    const kenpachiBisha=candidate?.kenpachiNeutralBisha?createKenpachiBishaPlayback(candidate,{getSfxGain}):null;if(candidate?.kenpachiNeutralBisha&&!kenpachiBisha)return false;
    const didalaBisha=candidate?.didalaBisha?createDidalaBishaPlayback(candidate,{getSfxGain,lightHit:narutoFx}):null;if(candidate?.didalaBisha&&!didalaBisha)return false;
    const didalaBishaUp=candidate?.didalaBishaUp?createDidalaBishaUpMedia({...candidate,didalaBishaCutInStrip:readStockBishaCutInStrip(candidate.didalaBishaCutIn),didalaBishaFire:candidate.didalaFire,didalaBishaQdj:narutoFx},{getSfxGain}):null;if(candidate?.didalaBishaUp&&!didalaBishaUp)return false;
    const didalaBishaSuper=candidate?.didalaBishaSuper?createDidalaBishaSuperMedia({...candidate,didalaBishaCutInStrip:readStockBishaCutInStrip(candidate.didalaBishaCutIn),didalaBishaFire:candidate.didalaFire},{getSfxGain}):null;if(candidate?.didalaBishaSuper&&!didalaBishaSuper)return false;
    const uryuuBisha=candidate?.uryuuGroundBisha?createUryuuBishaPlayback(candidate,{getSfxGain}):null;if(candidate?.uryuuGroundBisha&&!uryuuBisha)return false;
    const renjiBisha=candidate?.renjiBisha?createRenjiBishaPlayback(candidate.renjiBisha,{getSfxGain}):null;
    if(candidate?.renjiBisha&&!renjiBisha)return false;
    const renjiDirection=candidate?.id==="renji"?createRenjiDirectionJMedia(candidate,ichigoFx,{getSfxGain}):null;
    if(candidate?.id==="renji"&&candidate.renjiDirection&&!renjiDirection)return false;
    const kenshinBishaGlow=candidate?.kenshinBisha?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a),0xffff00):null;
    const kenshinSteelGlow=candidate?.kenshinUpU?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a),0xffffff):null;
    const zySteelGlow=candidate?.zyUpJ?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a),0xffffff):null;
    const zeroSteelGlow=candidate?.zeroDownU?createStockActorSteelGlow((g,a)=>drawTrainingCandidateActor(candidate,g,a),0xffffff):null;
    const zeroProjectileMedia=createZeroProjectileMedia(candidate,{getSfxGain,slash:ichigoFx}),neixuDirection=createNeixuDirectionMedia(candidate,{getSfxGain,magicAudio:narutoFx.audio.hit});if((candidate?.neixuDirectionJ||candidate?.zeroNeixu?.neixuDirectionJ)&&!neixuDirection)return false;
    const sasukeDownJ=candidate?.id==="sasuke"?createSasukeDownJMedia(candidate,sasukeHeavy,{getSfxGain,slashFx:ichigoFx}):null;
    const xzDownJStart=createSasukeXzDownJStartMedia(candidate,{getSfxGain});
    const xzJ5=createSasukeXzJ5Media(candidate,sasukeHeavy,{getSfxGain,narutoFx}),xzAirJ=createSasukeXzAirJMedia(candidate,sasukeHeavy,{getSfxGain});
    // J, U and I can each produce the first shared contact. Unlocking on the
    // trusted attack gesture does not play anything until a real contact.
    const a2=createFirstJAudio(candidateSlash?ichigoFx.audio:narutoFx.audio,targets,["Numpad1","Numpad4","Numpad5"],{getSfxGain});
    const candidateCues=candidate?candidateJAudio(candidate):null;
    const wanjieCues=candidate?.toushirouWanjie?candidateJAudio(candidate.toushirouWanjie):null,wanjieVoice=wanjieCues?createLocalRoundAudio(wanjieCues.buffers,wanjieCues.ids,{getSfxGain}):null;
    const curseCues=candidate?.curse?candidateJAudio(candidate.curse):null,curseVoice=curseCues?createLocalRoundAudio(curseCues.buffers,curseCues.ids,{getSfxGain}):null;
    const candidateVoice=candidateCues?createLocalRoundAudio(candidateCues.buffers,candidateCues.ids,{getSfxGain,segments:candidateCues.segments}):null;
    const fx1=createFirstJFx({frames:ichigoFx.frames,atlas:ichigoFx.atlas,play:a1.play,
      guardFrames:guardArt?.layout.contact,guardAtlas:guardArt?.images.contact,guardBreakFrame:breakFrame});
    const secondaryHit=(candidate?.kakashiAirJ||candidate?.kenshinAir||candidate?.konanJ2||candidate?.konanDownFollow||candidate?.konanAirJ)?ichigoFx:candidate?.ikkakuChain?narutoFx:null;
    const a2Extra=secondaryHit?createFirstJAudio(secondaryHit.audio,targets,["Numpad1"],{getSfxGain}):null;
    const fx2Base=createFirstJFx({frames:(candidateSlash?ichigoFx:narutoFx).frames,atlas:(candidateSlash?ichigoFx:narutoFx).atlas,play:a2.play,hitType:candidateSlash?1:2});
    const fx2Extra=a2Extra?createFirstJFx({frames:secondaryHit.frames,atlas:secondaryHit.atlas,play:a2Extra.play,hitType:candidateSlash?2:1}):null;
    const fx2=fx2Extra?{advance(o){fx2Base.advance(o);fx2Extra.advance(o);},draw(g){fx2Base.draw(g);fx2Extra.draw(g);}}:fx2Base;
    const konVoice=konPainter?kon.voices(resources,{getSfxGain,narutoJ1Fx:narutoFx,sharedAudio:pause?.confirm?.audio}):null;
    const garraVoice=garraPainter?garraRuntime.voices(resources,{getSfxGain,sharedAudio:pause?.confirm?.audio}):null;
    const konHit=konPainter?createFirstJFx({frames:narutoFx.frames,atlas:narutoFx.atlas,play:()=>{},hitType:2}):null;
    const visible=()=>!disposed&&!document.hidden;
    const enabled=()=>visible()&&sceneTransfer.actionEnabled&&!menu?.state.visible;
    const xzAirDash=candidate?.xzAirDashFx&&resources.map.stage===XIANSHI_STAGE?createSasukeXzAirDashMedia(candidate,{getSfxGain}):null;
    const gaaraAirU=candidate?.gaaraAirUImpact?createGaaraAirUMedia(candidate,{getSfxGain}):null;if(candidate?.gaaraAirUImpact&&!gaaraAirU)return false;
    const nejiAirU=candidate?.nejiAirUImpact?createNejiAirUMedia(candidate,{getSfxGain}):null;if(candidate?.nejiAirUImpact&&!nejiAirU)return false;
    const roleAirU=gaaraAirU??nejiAirU;
    const gaaraAirDash=resources.map.stage===XIANSHI_STAGE?createGaaraAirDashMedia(candidate,{getSfxGain}):null;
    const nejiAirDash=resources.map.stage===XIANSHI_STAGE?createNejiAirDashMedia(candidate,{getSfxGain}):null;
    const zeroAirDash=createZeroAirDashMedia(candidate,{getSfxGain});
    const renjiAirDash=candidate?.renjiAirDashClip?createRenjiAirDashMedia(candidate,{getSfxGain}):null;
    const zyDash=candidate?.id==="sasuke_zy"&&!!candidate.zyChain;
    const didalaDash=["didala","obito"].includes(candidate?.id);
    const obitoDash=candidate?.id==="obito";let obitoDust=[];
    const super2=controls.querySelector('[data-key="Numpad5"]');
    const sasukeAirDash=candidate?.id==="sasuke"&&!!candidate.airDashFx&&resources.map.stage===XIANSHI_STAGE;
    const sasukeDashButton=sasukeAirDash?controls.querySelector('[data-training-dash="p2"]'):null;
    const uryuuDash=candidate?.uryuuGroundBisha?createUryuuDashMedia(candidate.dash,{getSfxGain}):null;
    const ulquiorraDash=!!candidate?.ulquiorraGuard?createUlquiorraDashMedia(candidate.dash,{getSfxGain,airClip:candidate.ulquiorraAirDashClip}):null;
    const karinDash=!!candidate?.karinDirections&&resources.map.stage===XIANSHI_STAGE;
    const chadDash=!!chadDownJ&&resources.map.stage===XIANSHI_STAGE;
    const kenshinDash=!!candidate?.kenshinAirDashClip&&resources.map.stage===XIANSHI_STAGE;
    const kenpachiDash=!!candidate?.kenpachiAirDashFx&&resources.map.stage===XIANSHI_STAGE;
    const toushirouAirDash=!!candidate?.toushirouAirDashClip&&resources.map.stage===XIANSHI_STAGE;
    const konanDash=candidate?.id==="konan"&&!!candidate.dash&&resources.map.stage===XIANSHI_STAGE;
    const dashSeat=groundDash?"p"+groundDash.seat:konanDash||neixuDirection||karinDash||kenshinDash||kenpachiDash||didalaDash||zyDash||sasukeAirDash||renjiAirDash||chadDash||xzAirDash||gaaraAirDash||nejiAirDash||zeroAirDash||ulquiorraDash||uryuuDash||candidate?.yinGuardFx||candidate?.ikkakuAirDashClip||toushirouAirDash||candidate?.itachiAirDashClip||candidate?.byakuyaAirDashClip||candidate?.juggoAirDashClip?"p2":null;
    const dashControls=groundDash?.install(controls,ichigoAirDash?"both":dashSeat,{airOnly:groundDash?.airOnly===true,groundSeats:ichigoAirDash?["p1"]:[]})??(konanDash||neixuDirection||karinDash||kenshinDash||kenpachiDash||didalaDash||zyDash||sasukeAirDash||renjiAirDash||chadDash||xzAirDash||gaaraAirDash||nejiAirDash||zeroAirDash||ulquiorraDash||uryuuDash||candidate?.yinGuardFx||candidate?.ikkakuAirDashClip||toushirouAirDash||candidate?.itachiAirDashClip||candidate?.byakuyaAirDashClip||candidate?.juggoAirDashClip?installStockTrainingDashControls(controls,dashSeat,{airOnly:!!(gaaraAirDash||nejiAirDash)}):null);
    const bishaButton=bisha?document.createElement("button"):null;
    if(bishaButton){bishaButton.type="button";bishaButton.dataset.key="KeyI";bishaButton.textContent="必杀";bishaButton.setAttribute("aria-label",bisha.superArt?(bisha.upper?"I 地面必杀，W+I 上必杀，S+I 超必杀":"I 地面必杀，S+I 超必杀"):bisha.upper?"一号地面必杀 I，W 加 I 为上必杀":"一号地面必杀 I");controls.querySelector('[data-key="KeyU"]').after(bishaButton);}
    const touch=bindSampledTouchControls(controls,{enabled,bufferTaps:false});
    const p2Skill=!!candidate?.konanUpU||!!candidate?.konanDownU||!!candidate?.konanGroundU||!!roleAirU||!!candidate?.kenshinAir||hasTrainingGroundSkills(candidate)||!!(candidate?.itachiU||candidate?.toushirouU||candidate?.didalaGroundU||yinGround||ikkakuGround||candidate?.karinDirections||neixuDirection||candidate?.kenpachiLaunch||candidate?.zyDownU||candidate?.uryuuUpU||candidate?.zeroGroundProjectiles||candidate?.ulquiorraGround||candidate?.xzUpU||candidate?.xzDownU||candidate?.xzGroundU||candidate?.xzAirU||chadDownJ||sasukeDownJ&&candidate.groundU||renjiDirection&&candidate.renjiU);
    const directionalAttackControls=hasTrainingGroundDirections(candidate)||!!candidate?.didalaDirectionJ;
    const input=bindLocalDuelInput(window,{touch,enabled,p1Super:!!bisha,p1Assist:!!(bisha?.bankai?.burst||konPainter||sai||tenten||shikamaru||suigetsu||itachi||tsunate||obito||orihime||uryuu||yachiru||grimmjow||yin||stake||ino||hinata||halibel||yoruichi||temari||padipata||yamamoto||rangiku||soifon||jiraiya||kimimaro||tsuchikage||nemu||madara||byakuya||white2||minato||shishio||kenpachi),p2Assist:!!(garraPainter||burstAudio),p1Skill:!!(groundUPaint||airU),p2Super:!!(candidate?.byakuyaAirBisha||candidate?.neixuBisha||zyBisha||zeroBisha||candidate?.xzAirBisha||candidate?.xzGroundBisha||candidate?.xzUpperBisha||candidate?.xzSuperBisha||renjiBisha||konanBisha||chadBisha||kenpachiBisha||uryuuBisha||ulquiorraBisha||candidate?.bisha||candidate?.didalaBisha||karinBisha||ikkakuBisha||yinBisha||toushirouHeavy||candidate?.kenshinBisha),p2Skill,dashSeat:ichigoAirDash?"both":dashSeat});
    const lifecycle=new AbortController();
    if(airU)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)airU.unlock();},{signal:lifecycle.signal});
    if(bisha)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)bisha.unlock();},{signal:lifecycle.signal});
    if(airJ)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)airJ.unlock();},{signal:lifecycle.signal});
    if(upU)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)upU.unlock();},{signal:lifecycle.signal});
    if(downU)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)downU.unlock();},{signal:lifecycle.signal});
    if(upJ)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)upJ.unlock();},{signal:lifecycle.signal});
    if(downJ)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)downJ.unlock();},{signal:lifecycle.signal});
    if(thirdJ)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)thirdJ.unlock();},{signal:lifecycle.signal});
    if(throwMedia)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted)throwMedia.unlock();},{signal:lifecycle.signal});
    if(candidateVoice)for(const [target,type] of targets)target.addEventListener(type,e=>{if(e.isTrusted){wanjieVoice?.unlock();curseVoice?.unlock();candidateVoice.unlock();mayuriJ2Media?.unlock();kenshinAirMedia?.unlock();kenpachiHeavy?.unlock();kenpachiDirection?.unlock();ikkakuGround?.unlock();yinGround?.unlock();toushirouHeavy?.unlock();ikkakuBisha?.unlock();yinBisha?.unlock();karinGround?.unlock();ulquiorraGround?.unlock();ulquiorraBisha?.unlock();zeroBisha?.unlock();ulquiorraDash?.unlock();uryuuDash?.unlock();chadJ4?.unlock();chadDownJ?.unlock();burstAudio?.unlock();replacementAudio?.unlock();renjiAirDash?.unlock();zeroAirDash?.unlock();xzAirDash?.unlock();gaaraAirDash?.unlock();nejiAirDash?.unlock();roleAirU?.unlock();renjiBisha?.unlock();zyBisha?.unlock();konanBisha?.unlock();chadBisha?.unlock();kenpachiBisha?.unlock();didalaBisha?.unlock();didalaBishaUp?.unlock();didalaBishaSuper?.unlock();karinBisha?.unlock();uryuuBisha?.unlock();renjiDirection?.unlock();uryuuMedia?.unlock();sasukeHeavy?.unlock();zeroProjectileMedia?.unlock();neixuDirection?.unlock();sasukeDownJ?.unlock();xzJ5?.unlock();xzDownJStart?.unlock();xzAirJ?.unlock();}},{signal:lifecycle.signal});
    if(groundUAudio)for(const [target,type] of targets)target.addEventListener(type,event=>{
      if(event.isTrusted)groundUAudio.unlock();},{signal:lifecycle.signal});
    const dashReceipts=new WeakSet();
    const sharedGroundJump=useNarutoJumpPack??((candidate?.itachiAirU||candidate?.juggoAir||candidate?.id==="sasuke_xz"||candidate?.id==="sasuke"&&candidate.airU||["sasuke_zy","kakashi_sw","soifon","ulquiorra","mayuri","orochimaru","pain","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi","gaara","neji","konan","kakashi"].includes(candidate?.id))?narutoJumpPack:null);
    const jumpAudio=sharedGroundJump?createLocalRoundAudio(sharedGroundJump.audio,[7,17],{getSfxGain}):null;
    const jumpFx=jumpAudio?createStockGroundJumpFx(sharedGroundJump,jumpAudio,{seat:candidate?2:null,bankaiAirU:bisha?.bankai?.airU,itachiAirU:candidate?.itachiAirU}):null;
    if(jumpAudio)for(const [target,type] of targets)
      target.addEventListener(type,event=>{if(event.isTrusted)jumpAudio.unlock();},{signal:lifecycle.signal});
    // Two independently pinned movement cues share a playback context. Keep
    // their source IDs distinct; do not exhaust simultaneous realtime contexts.
    const dashAudio=groundDash?createLocalRoundAudio({...groundDash.effects.audio,...groundDash.ghostStepFx?.audio},
      groundDash.ghostStepFx?[18,21]:[18],{getSfxGain}):null;
    const ghostStepFx=groundDash?.ghostStepFx?createStockGhostStepFx(groundDash.ghostStepFx,id=>dashAudio.play(id)):null;

    const dashFx=groundDash?.createFx(groundDash.effects,{playSound:id=>dashAudio.play(id),
      acceptLaunch:event=>dashReceipts.has(event)})??null;
    const signedDash=receipt=>isStockTrainingGroundDashReceipt(receipt,resources,groundDash?.art);
    const dashShadow=groundDash?.createShadow?.({acceptReceipt:signedDash})??null;
    const ichigoDashShadow=ichigoAirDash?groundDash?.createShadow?.({acceptReceipt:signedDash})??null:null;
    const divePack=candidate?.itachiAirU,diveShadow=divePack?createStockPoseShadow(
     a=>a?.active==="itachi-air-u"&&isItachiAirUClock(divePack,a.itachiAirU)&&a.itachiAirU.shadow,
     a=>a.itachiAirU.childTick,(ctx,a)=>divePack.draw(ctx,a.frame,a.x,a.y,a.facing,a.child)):null;
    const kenshinWalkShadow=candidate?.id==="kenshin"?createKenshinWalkShadow(candidate.movement):null;
    const dashShadowPainter=groundDash?.createShadowPainter?.(groundDash.art)??null;
    let dashEffectDivider=0;
    if(dashAudio)for(const [target,type] of targets)
      target.addEventListener(type,event=>{if(event.isTrusted)dashAudio.unlock();},{signal:lifecycle.signal});
    for(const voice of [konVoice,garraVoice,sai,tenten,shikamaru,suigetsu,itachi,tsunate,obito,orihime,uryuu,yachiru,grimmjow,yin,stake,ino,hinata,halibel,yoruichi,temari,padipata,yamamoto,rangiku,soifon,jiraiya,kimimaro,tsuchikage,nemu,madara,byakuya,white2,minato,shishio,kenpachi])if(voice)for(const [target,type] of targets)
      target.addEventListener(type,voice.unlock,{signal:lifecycle.signal});
    const pauseToggle=pause?document.querySelector("[data-training-pause-toggle]"):null;
    const pauseAudio=pause&&!pause.confirm?createLocalRoundAudio(pause.voices,[223,224],{getSfxGain}):null;
    const pauseController=pause?.create({canvas,toggleButton:pauseToggle,isReady:()=>visible()&&sceneTransfer.actionEnabled,
      resetCombatInput:input.reset,
      onPaused(open){
        touch.setEnabled(!open&&visible()&&sceneTransfer.actionEnabled);controls.toggleAttribute("data-training-paused",open);
        pauseToggle?.setAttribute("aria-label",open?"继续练习":"暂停练习");
        if(pauseToggle)pauseToggle.textContent=open?"继续":"暂停";
      },unlockAudio(e){pauseAudio?.unlock();pause.confirm?.unlockTitleMusic(e);},playCue:pause?.confirm?.playCue??pauseAudio?.play,
      onReturnTitle:pause.confirm?()=>{quitRequested=true;music.dispose();pause.confirm.startTitleMusic();}:null})??null;

    const moveReference=createRepresentativeMoveListPanel(canvas);
    const opticalAreas=createStockFighterOpticalAreas();
    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const mapHidden=kenshinAirMedia?.hidden()||isFirstGhostActive(state.battle.p1)||isFirstGhostActive(state.battle.p2)||sasukeHeavy?.hidden?.()||xzJ5?.hidden()||sasukeDownJ?.bishaHidden()||bisha?.active()||state.battle.p1.energyBurst?.hold>0||state.battle.p2.energyBurst?.hold>0||state.battle.p2.narutoReplacement?.hold>0||zyBisha?.hidden()||renjiBisha?.hidden()||konanBisha?.hidden()||chadBisha?.hidden()||kenpachiBisha?.hidden()||uryuuBisha?.hidden()||ulquiorraBisha?.hidden()||zeroBisha?.hidden()||neixuDirection?.hidden()||state.kenpachi?.actor?.cinematic===true||state.byakuya?.actor?.cinematic===true||state.white2?.actor?.cinematic===true||state.minato?.actor?.cinematic===true||state.shishio?.actor?.cinematic===true||state.madara?.actor?.cinematic===true||state.nemu?.actor?.cinematic===true||state.tsuchikage?.actor?.cinematic===true||state.kimimaro?.actor?.cinematic===true||state.jiraiya?.actor?.cinematic===true||state.soifon?.actor?.cinematic===true||state.rangiku?.actor?.cinematic===true||state.yamamoto?.actor?.cinematic===true||state.padipata?.actor?.cinematic===true||state.temari?.actor?.cinematic===true||state.yoruichi?.actor?.cinematic===true||state.halibel?.actor?.cinematic===true||state.hinata?.actor?.cinematic===true||state.ino?.actor?.cinematic===true||state.stake?.actor?.cinematic===true||state.yin?.actor?.cinematic===true||state.grimmjow?.actor?.cinematic===true||state.yachiru?.actor?.cinematic===true||state.uryuu?.actor?.cinematic===true||state.orihime?.actor?.cinematic===true||state.obito?.actor?.cinematic===true||state.itachi?.actor?.cinematic===true||state.sai?.actor?.cinematic===true||state.tenten?.actor?.cinematic===true||state.shikamaru?.actor?.cinematic===true||state.suigetsu?.actor?.cinematic===true||state.kon?.actor?.cinematic===true||garraPaint?.mapHidden===true||didalaBisha?.hidden()===true||didalaBishaUp?.hidden()===true||didalaBishaSuper?.hidden()===true||karinBisha?.hidden()===true||ikkakuBisha?.hidden()||yinBisha?.hidden()===true||toushirouHeavy?.hidden()===true;
      if(zyBisha?.hidden())zyBisha.drawBack(ctx);if(renjiBisha?.hidden())renjiBisha.drawBack(ctx);if(konanBisha?.hidden())konanBisha.drawBack(ctx);if(chadBisha?.hidden())chadBisha.drawBack(ctx);else if(kenpachiBisha?.hidden())kenpachiBisha.drawBack(ctx);else if(uryuuBisha?.hidden())uryuuBisha.drawBack(ctx);else if(ulquiorraBisha?.hidden())ulquiorraBisha.drawBack(ctx);else if(zeroBisha?.hidden())zeroBisha.drawBack(ctx);else if(neixuDirection?.hidden())neixuDirection.drawBack(ctx);else if(sasukeHeavy?.hidden?.())sasukeHeavy.drawBack(ctx);
      else if(mapHidden){ctx.save();ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore();}
      if(didalaBisha?.hidden())didalaBisha.drawBack(ctx);if(didalaBishaUp?.hidden())didalaBishaUp.drawBack(ctx);if(didalaBishaSuper?.hidden())didalaBishaSuper.drawBack(ctx);if(karinBisha?.hidden())karinBisha.drawBack(ctx);if(ikkakuBisha?.hidden())ikkakuBisha.drawBack(ctx);if(yinBisha?.hidden())yinBisha.drawBack(ctx);if(toushirouHeavy?.hidden())toushirouHeavy.drawBack(ctx);
      if(isFirstGhostActive(state.battle.p1)){ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,canvas.height);}
      bisha?.drawBack(ctx);sasukeDownJ?.drawBishaBack(ctx);xzJ5?.drawBack(ctx);ctx.save();
      try{
        ctx.translate((kenshinAirMedia?.shiftX()??0)+(bisha?.shiftX()??0)+(airU?.shiftX()??0)+fx1.shiftX()+(toushirouHeavy?.shiftX()??0)+(upU?.shiftX()??0)+(downU?.shiftX()??0)+(upJ?.shiftX()??0)+(downJ?.shiftX()??0)+(groundUFx?.shiftX()??0)+(rangiku?.shiftX()??0)+(kenpachi?.shiftX()??0)+(byakuya?.shiftX()??0)+(white2?.shiftX()??0)+(minato?.shiftX()??0)+(shishio?.shiftX()??0)+(madara?.shiftX()??0)+(nemu?.shiftX()??0)+(tsuchikage?.shiftX()??0)+(kimimaro?.shiftX()??0)+(jiraiya?.shiftX()??0)+(soifon?.shiftX()??0)+(yamamoto?.shiftX()??0)+(padipata?.shiftX()??0)+(yin?.shiftX()??0)+(sasukeDownJ?.shiftX()??0)+(renjiDirection?.shiftX()??0)+(chadDownJ?.shiftX()??0)+(yinGround?.shiftX()??0)+(candidate?.didalaIchigoGuard||candidate?.konanGuard?sasukeHeavy?.shiftX?.()??0:0),(roleAirU?.shiftY()??0)+(kenshinAirMedia?.shiftY()??0)+(kenpachiHeavy?.shiftY()??0)+(uryuuMedia?.shiftY()??0)+(renjiBisha?.shiftY()??0)+(garraPaint?.stageShiftY??0)+(groundUFx?.shiftY()??0)+(tenten?.shiftY()??0)+(suigetsu?.shiftY()??0)+(itachi?.shiftY()??0)+(tsunate?.shiftY()??0)+(obito?.shiftY()??0)+(uryuu?.shiftY()??0)+(yachiru?.shiftY()??0)+(kenpachi?.shiftY()??0)+(byakuya?.shiftY()??0)+(white2?.shiftY()??0)+(minato?.shiftY()??0)+(shishio?.shiftY()??0)+(madara?.shiftY()??0)+(nemu?.shiftY()??0)+(tsuchikage?.shiftY()??0)+(kimimaro?.shiftY()??0)+(jiraiya?.shiftY()??0)+(soifon?.shiftY()??0)+(rangiku?.shiftY()??0)+(yamamoto?.shiftY()??0)+(padipata?.shiftY()??0)+(temari?.shiftY()??0)+(halibel?.shiftY()??0)+(hinata?.shiftY()??0)+(ino?.shiftY()??0)+(stake?.shiftY()??0)+(yin?.shiftY()??0)+(grimmjow?.shiftY()??0)+(throwMedia?.shiftY()??0)+(sasukeHeavy?.shiftY()??0)+(neixuDirection?.shiftY()??0)+(renjiDirection?.shiftY()??0)+(ikkakuGround?.shiftY()??0)+(yinGround?.shiftY()??0)+(toushirouHeavy?.shiftY()??0)+(karinGround?.shiftY()??0)+(mayuriJ2Media?.shiftY()??0)+(ulquiorraGround?.shiftY()??0)+(ulquiorraBisha?.shiftY()??0)+(zeroBisha?.shiftY()??0)+(chadJ4?.shiftY()??0)+(chadDownJ?.shiftY()??0)+(sasukeDownJ?.shiftY()??0)+(xzJ5?.shiftY()??0)+(xzAirJ?.shiftY()??0)+(thirdJ?.shiftY()??0)+(downJ?.shiftY()??0)+(downU?.shiftY()??0)+(upU?.shiftY()??0)+(airU?.shiftY()??0)+(bisha?.shiftY()??0)+(didalaBisha?.shiftY()??0)+(didalaBishaUp?.shiftY()??0)+(didalaBishaSuper?.shiftY()??0));
        paintStagePlanes(ctx,{camera:state.battle.camera,layers,mapVisible:!mapHidden,mapBottom:resources.map.stage.bottom,actorAreas:opticalAreas([state.battle.p1,state.battle.p2]),drawActors(world){
        ghostShadow.draw(world);
        if(dashShadowPainter&&dashShadow)dashShadowPainter.draw(world,dashShadow.read());
        if(dashShadowPainter&&ichigoDashShadow)dashShadowPainter.draw(world,ichigoDashShadow.read());
        ikkakuGround?.drawShadows(world);yinGround?.drawShadows(world);toushirouHeavy?.drawShadows(world);sasukeHeavy?.drawShadows?.(world);didalaBisha?.drawShadows(world);didalaBishaUp?.drawShadows(world);uryuuMedia?.drawShadows(world);kenpachiDirection?.drawShadows(world);neixuDirection?.drawShadows(world);renjiAirDash?.drawShadows(world);zeroAirDash?.drawShadows(world);ulquiorraBisha?.drawShadows(world);ulquiorraDash?.draw(world);uryuuDash?.draw(world);chadDownJ?.draw(world);kenshinWalkShadow?.draw(world);kenshinAirMedia?.drawShadows(world);diveShadow?.draw(world);downU?.drawShadow(world);bisha?.drawShadows(world);sasukeDownJ?.drawShadows(world);xzDownJStart?.drawShadows(world);
        for(const actor of [state.battle.p1,state.battle.p2]){
          if(actor.slot==="p1"&&actor.isSuperSteelBody&&actor.id!=="ichigo")bankaiBurstGlow?.(world,actor);
          if(roleAirU?.drawReaction(world,actor)||bisha?.drawActor(world,actor)||airU?.drawActor(world,actor))continue;
          if(airJ&&actor.active==="ichigo-air-j"&&ichigoAirJ.draw(world,actor))continue;
          if(upU?.drawActor(world,actor)||downU?.drawActor(world,actor)||upJ?.drawActor(world,actor)||downJ?.drawActor(world,actor)||thirdJ?.drawActor(world,actor)||groundUPaint?.drawActor(world,actor)||tenten?.drawReaction(world,actor)||itachi?.drawReaction(world,actor)||tsunate?.drawReaction(world,actor)||padipata?.drawReaction(world,actor)||yamamoto?.drawReaction(world,actor)||soifon?.drawReaction(world,actor)||jiraiya?.drawReaction(world,actor)||tsuchikage?.drawReaction(world,actor)||madara?.drawReaction(world,actor)||white2?.drawReaction(world,actor)||minato?.drawReaction(world,actor)||shishio?.drawReaction(world,actor)||kenpachi?.drawReaction(world,actor)||halibel?.drawReaction(world,actor)||stake?.drawReaction(world,actor)||yin?.drawReaction(world,actor)||grimmjow?.drawReaction(world,actor)||throwMedia?.drawActor(world,actor)||kenshinAirMedia?.drawReaction(world,actor)||kenpachiHeavy?.drawReaction(world,actor)||xzJ5?.drawReaction(world,actor)||ikkakuGround?.drawReaction(world,actor)||yinGround?.drawReaction(world,actor)||karinGround?.drawReaction(world,actor)||ulquiorraGround?.drawReaction(world,actor)||uryuuMedia?.drawReaction(world,actor)||chadDownJ?.drawReaction(world,actor)||renjiDirection?.drawReaction(world,actor)||toushirouHeavy?.drawReaction(world,actor)||sasukeDownJ?.drawReaction(world,actor)||sasukeHeavy?.drawReaction?.(world,actor)||neixuDirection?.drawReaction(world,actor)||zeroProjectileMedia?.drawReaction(world,actor)||sasukeDownJ?.drawActor(world,actor))continue;
          if(actor.id===candidate?.id||actor.id==="kenshin_bdz"&&candidate?.kenshinWankai&&actor.kenshinForm||actor.id==="sasuke_zy"&&candidate?.curse&&actor.sasukeForm||actor.id==="toushirou_wanjie"&&candidate?.toushirouWanjie&&actor.toushirouForm){
            if(actor.isSuperSteelBody)burstGlow?.(world,actor);if(["zero-down-u","zero-ground-bisha"].includes(actor.active)&&actor.steelBody)zeroSteelGlow?.(world,actor);if(actor.active==="kenshin-bisha"&&actor.isSuperSteelBody)kenshinBishaGlow?.(world,actor);if(actor.active==="kenshin-up-u"&&actor.steelBody)kenshinSteelGlow?.(world,actor);if(actor.active==="zy-up-j"&&actor.steelBody)zySteelGlow?.(world,actor);if((actor.active==="kenpachi-ground"||actor.active==="kenpachi-bisha")&&actor.steelBody&&!actor.isSuperSteelBody)kenpachiSteelGlow?.(world,actor);
            if(!drawTrainingCandidateActor(candidate,world,actor))throw Error("Missing authenticated "+candidate.id+" frame "+actor.frame);
            continue;
          }
          const {id,timeline,visualFrame,childFrame=0,facing}=isFirstGhostActive(actor)?{...actor,timeline:isGroundGhostActive(actor)?"walk":"jump",childFrame:actor.ghostChildFrame??0,visualFrame:actor.frame}:actor.active==="xz-hurt-fall"||actor.active==="xz-hurt-land"?{...actor,timeline:"jump",visualFrame:actor.frame}:localStockDrawable(actor);
          const p=byId[id];
          const reciprocal=(id==="naruto"&&timeline==="attack")||(id==="ichigo"&&timeline==="hurt");
          const [pack,find]=timeline==="dash"?[groundDash?.art,_p=>groundDash.find(_p,id,visualFrame)]:
            timeline==="guard"?[guardArt,_p=>findOriginalNarutoGuardCell(_p,visualFrame,childFrame)]:
            timeline==="chain"?[p.chain,(_p)=>findOriginalSecondJCell(_p,id,visualFrame)]:
            timeline==="jump"?[p.jump,(_p)=>findOriginalJumpCell(_p,id,visualFrame,childFrame)]:
            reciprocal?[p.reciprocal,(_p)=>findOriginalLocal2pCell(_p,id,timeline,visualFrame,childFrame??0)]:
            ["attack","hurt"].includes(timeline)?[p.basic,(_p)=>findOriginalFirstJCell(_p,id,timeline,visualFrame,childFrame)]:
            [p.walk,(_p)=>findOriginalWalkCell(_p,id,timeline,visualFrame)];
          const cell=pack?find(pack):null;
          if(!cell)throw new Error("Missing authenticated Mode40 frame: "+[id,timeline,visualFrame]);
          world.save();
          try{
            world.translate(actor.renderX??actor.x,actor.renderY??actor.y);world.scale(facing,1);if(xzJ5?.tinted(actor)||obito?.tintActive(actor))world.filter="brightness(0)";
            if(actor.id==="ichigo"&&actor.isSuperSteelBody){let glow=ordinaryBurstGlowCells.get(cell);if(!glow){glow=stockSteelGlow(pack.images[id],cell,0xffff00);ordinaryBurstGlowCells.set(cell,glow);}world.drawImage(glow,cell.x-10,cell.y-10,cell.width+20,cell.height+20);}
            world.drawImage(sasukeDownJ?.tintedImage(actor,pack.images[id])??xzAirJ?.tintedImage(actor,pack.images[id])??toushirouHeavy?.tintedImage(actor,pack.images[id])??pack.images[id],cell.sx,cell.sy,cell.sw,cell.sh,cell.x,cell.y,cell.width,cell.height);
          }finally{world.restore();}
        }
        if(candidate?.konanDownU)for(const q of state.battle.p2.konanDownUChildren??[])candidate.konanDownU.drawAttacker(world,q.frame,q.x,q.y,q.facing);
        if(candidate?.konanUpU)for(const q of state.battle.p2.konanUpUChildren??[])candidate.konanUpU.drawAttacker(world,q.frame,q.x,q.y,q.facing);
        if(candidate?.konanUpperBisha)for(const q of state.battle.p2.konanUpperBishaChildren??[])candidate.konanUpperBisha.drawAttacker(world,q.frame,q.x,q.y,q.facing);
        if(candidate?.zyUpU)for(const q of state.battle.p2.zyUpUChildren??[])candidate.zyUpU.drawBullet(world,q.frame,q.x,q.y,q.facing);
        if(candidate?.zyGroundU)for(const q of state.battle.p2.zyBullets??[])candidate.zyGroundU.drawBullet(world,q.frame,q.x,q.y,q.facing);
        renjiAirDash?.draw(world);zeroAirDash?.draw(world);xzAirDash?.draw(world);gaaraAirDash?.draw(world);nejiAirDash?.draw(world);roleAirU?.draw(world);
        for(const d of obitoDust){const r=candidate.dash.dust(d.age),c=r?.cell;if(!c)continue;
          world.save();try{world.translate(d.x,d.y);world.scale(d.facing,1);world.drawImage(r.image,c.sx,c.sy,c.width,c.height,c.x,c.y,c.width,c.height);}finally{world.restore();}}
        if(sai)sai.draw(world,state.sai);
        if(tenten)tenten.draw(world,state.tenten);
        if(shikamaru)shikamaru.draw(world,state.shikamaru);
        if(suigetsu)suigetsu.draw(world,state.suigetsu);
        if(itachi)itachi.draw(world,state.itachi);
        if(tsunate)tsunate.draw(world,state.tsunate);
        if(obito)obito.draw(world,state.obito);
        if(orihime)orihime.draw(world,state.orihime);
        if(uryuu)uryuu.draw(world,state.uryuu);
        if(yachiru)yachiru.draw(world,state.yachiru);
        if(kenpachi)kenpachi.draw(world,state.kenpachi);
        if(shishio)shishio.draw(world,state.shishio);
        if(minato)minato.draw(world,state.minato);
        if(white2)white2.draw(world,state.white2);
        if(byakuya)byakuya.draw(world,state.byakuya);
        if(madara)madara.draw(world,state.madara);
        if(nemu)nemu.draw(world,state.nemu);
        if(tsuchikage)tsuchikage.draw(world,state.tsuchikage);
        if(kimimaro)kimimaro.draw(world,state.kimimaro);
        if(jiraiya)jiraiya.draw(world,state.jiraiya);
        if(soifon)soifon.draw(world,state.soifon);
        if(rangiku)rangiku.draw(world,state.rangiku);
        if(yamamoto)yamamoto.draw(world,state.yamamoto);
        if(padipata)padipata.draw(world,state.padipata);
        if(temari)temari.draw(world,state.temari);
        if(yoruichi)yoruichi.draw(world,state.yoruichi);
        if(halibel)halibel.draw(world,state.halibel);
        if(hinata)hinata.draw(world,state.hinata);
        if(ino)ino.draw(world,state.ino);
        if(stake)stake.draw(world,state.stake);
        if(yin)yin.draw(world,state.yin);
        if(grimmjow)grimmjow.draw(world,state.grimmjow);
        konPainter?.draw(world,state.kon);
        garraPainter?.draw(world,garraPaint);
        uryuuMedia?.drawArrows(world,state.battle);uryuuMedia?.drawImpact(world);
        for(const shot of state.battle.p2.renjiDownUShots??[])candidate.renjiDownU.drawDetached(world,shot.frame,shot.x,shot.y,shot.facing);
        for(const [burst,pack] of [[state.battle.p1.energyBurst,bisha?.bankai?.burst],[state.battle.p2.energyBurst,candidate?.energyBurst]]){const burstFrame=burst?.fx&&pack?.sample(burst.fx,burst.fxAge);
        if(burstFrame){const q=burstFrame.cell;world.save();world.globalCompositeOperation="source-over";world.imageSmoothingEnabled=false;
         world.drawImage(burstFrame.image,q.sx,q.sy,q.sw,q.sh,burst.x+q.x,burst.y+q.y,q.sw,q.sh);world.restore();}}
        const replacement=state.battle.p2.narutoReplacement;
        if(replacement&&candidate?.narutoReplacement)for(const [symbol,age] of [[470,replacement.firstAge],[467,replacement.secondAge]]){
          const frame=age==null?null:candidate.narutoReplacement.sample(symbol,age),q=frame?.cell;
          if(q){world.save();world.globalCompositeOperation="source-over";world.imageSmoothingEnabled=false;
           world.drawImage(frame.image,q.sx,q.sy,q.sw,q.sh,replacement.x+q.x,replacement.y+q.y,q.sw,q.sh);world.restore();}
        }
        konanBisha?.drawFlash(world);kenpachiBisha?.drawFlash(world);didalaBisha?.drawFlash(world);karinBisha?.drawFlash(world);ikkakuBisha?.draw(world);yinBisha?.draw(world);karinBisha?.draw(world,state.battle.p2);kenshinAirMedia?.draw(world);kenpachiHeavy?.draw(world);kenpachiDirection?.draw(world);ulquiorraBisha?.drawSuperFlash(world);uryuuBisha?.drawSuperFlash(world);zeroBisha?.drawTransformFlash(world);zyBisha?.drawShots(world,state.battle.p2);chadBisha?.drawShots(world,state.battle.p2);renjiBisha?.drawShots(world,state.battle.p2,state.battle.outerTick);renjiBisha?.drawFlash(world);bisha?.draw(world,state.battle.ichigoBishaShots);jumpFx?.draw(world);ghostStepFx?.draw(world);fx1.draw(world);fx2.draw(world);for(const q of state.battle.p2.didalaShots??[])didalaShotPack(candidate,q.symbol).drawShot(world,q.symbol,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.itachiAirShots??[])candidate.itachiAirJ.drawFire(world,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.itachiShots??[])candidate.itachiU.drawFire(world,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.itachiClones??[])candidate.itachiDownJ.drawClone(world,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.itachiDownUClones??[])candidate.itachiDownU.drawClone(world,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.itachiUpUShots??[])candidate.itachiUpU.drawFire(world,q.frame,q.x,q.y,q.facing);
        for(const q of state.battle.p2.karinShots??[])candidate.karinProjectiles.drawShot(world,q.symbol,q.frame,q.x,q.y,q.facing,q.child);for(const q of state.battle.p2.karinAirShots??[])candidate.karinAir.drawShot(world,q.symbol,q.frame,q.x,q.y,q.facing);ikkakuGround?.draw(world);yinGround?.draw(world);toushirouHeavy?.drawProjectiles(world,state.battle.p2);toushirouHeavy?.draw(world);mayuriJ2Media?.draw(world);karinGround?.draw(world);ulquiorraGround?.draw(world);chadJ4?.draw(world);chadDownJ?.drawImpact(world);konHit?.draw(world);dashFx?.draw(world);groundUPaint?.drawProjectiles(world,state.battle.ichigoGroundShots);groundUFx?.draw(world);thirdJ?.draw(world);downJ?.draw(world);upJ?.draw(world);downU?.draw(world);upU?.drawProjectiles(world,state.battle.ichigoUpShots);airU?.drawProjectiles(world,state.battle.ichigoAirShots);airU?.draw(world);upU?.draw(world);throwMedia?.draw(world);sasukeHeavy?.draw(world);didalaBisha?.draw(world);didalaBishaUp?.draw(world);didalaBishaSuper?.draw(world);zeroProjectileMedia?.draw(world);neixuDirection?.draw(world);sasukeDownJ?.draw(world);renjiDirection?.draw(world);xzJ5?.draw(world,state.battle);xzDownJStart?.draw(world);xzAirJ?.draw(world);
        }});
        const staminaDrawn=assistHud?.stamina?.drawEnergy(ctx)===true;
        const core=paintHud(ctx,hudState);
        hud=staminaDrawn&&core?freeze({...core,omitted:freeze(core.omitted.filter(x=>x!=="energy")),energy:energyHud}):core;
        if(sai)sai.drawShine(ctx,state.sai);
        if(shikamaru)shikamaru.drawShines(ctx,state.shikamaru);
        if(itachi)itachi.drawShines(ctx,state.itachi);
        tsunate?.shine(ctx);obito?.shine(ctx);uryuu?.shine(ctx);yachiru?.shine(ctx);kenpachi?.shine(ctx);byakuya?.shine(ctx);white2?.shine(ctx);minato?.shine(ctx);shishio?.shine(ctx);madara?.shine(ctx);nemu?.shine(ctx);tsuchikage?.shine(ctx);kimimaro?.shine(ctx);jiraiya?.shine(ctx);soifon?.shine(ctx);rangiku?.shine(ctx);yamamoto?.shine(ctx);padipata?.shine(ctx);temari?.shine(ctx);yoruichi?.shine(ctx);halibel?.shine(ctx);hinata?.shine(ctx);ino?.shine(ctx);stake?.shine(ctx);yin?.shine(ctx);grimmjow?.shine(ctx);
        konanBisha?.shine(ctx);roleAirU?.shine(ctx);garraPainter?.drawShines(ctx,garraPaint);groundUPaint?.shine.draw(ctx);bisha?.shine(ctx);groundUFx?.shine(ctx);thirdJ?.shine(ctx);downJ?.shine(ctx);kenshinAirMedia?.shine(ctx);kenpachiHeavy?.shine(ctx);ikkakuGround?.shine(ctx);yinGround?.shine(ctx);toushirouHeavy?.shine(ctx);ikkakuBisha?.shine(ctx);yinBisha?.shine(ctx);mayuriJ2Media?.shine(ctx);karinGround?.shine(ctx);karinBisha?.shine(ctx);ulquiorraGround?.shine(ctx);uryuuMedia?.shine(ctx);ulquiorraBisha?.drawFlash(ctx);zeroBisha?.drawTransformShine(ctx);chadJ4?.shine?.(ctx);chadDownJ?.shine(ctx);zyBisha?.drawFlash(ctx);chadBisha?.drawFlash(ctx);uryuuBisha?.drawFlash(ctx);upJ?.shine(ctx);downU?.shine(ctx);upU?.shine(ctx);airU?.shine(ctx);tenten?.shine(ctx);suigetsu?.shine(ctx);throwMedia?.shine(ctx);sasukeHeavy?.shine(ctx);didalaBisha?.shine(ctx);didalaBishaUp?.shine(ctx);didalaBishaSuper?.shine(ctx);zeroProjectileMedia?.shine(ctx);neixuDirection?.shine(ctx);sasukeDownJ?.shine(ctx);renjiDirection?.shine(ctx);xzJ5?.shine(ctx);xzDownJStart?.shine(ctx);xzAirJ?.shine(ctx);
      }finally{ctx.restore();}
      if(sceneTransfer.overlay.attached)paintTransition(sceneTransfer.overlay);
      pausePaint=pause&&menu?.state.visible?pause.paint(ctx,{pack:pause.pack,moveListPack:pause.moveListPack,state:menu.state,touch:pause.touch}):null;
      confirmPaint=pause?.confirm&&menu?.state.titleConfirmVisible?pause.confirm.paint(ctx,{
        pausePack:pause.pack,titleConfirmPack:pause.confirm.pack,state:menu.state,touch:pause.touch,
      }):null;
      pauseController?.setPaintedRows((confirmPaint??pausePaint)?.rows??[]);
      const actor=state.battle.p1;
      moveReference.update(pausePaint?.view==="move-list"&&actor.id==="ichigo"&&!actor.bankai&&!actor.fullTransform?"ichigo":null);
    }
    const mark=(actor,key)=>freeze({...(candidate?.kenshinWankai&&actor.slot==="p2"?{kenshinTransform:actor.kenshinTransform??null,kenshinForm:actor.kenshinForm??null,kenshinBdzJ:actor.kenshinBdzJ??null,actorSymbol:actor.actorSymbol,outerFrame:actor.outerFrame}:{}),...(candidate?.kenshinBisha&&actor.slot==="p2"?{kenshinBishaButton:actor.kenshinBishaButton??null,kenshinBishaReserve:actor.kenshinBishaReserve??null}:{}),...(actor.kenshinBisha?{kenshinBisha:{group:actor.kenshinBisha.group,frame:actor.kenshinBisha.frame,from:actor.kenshinBisha.from,branch:actor.kenshinBisha.branch,earlyFrom:actor.kenshinBisha.earlyFrom,casterOnly:actor.kenshinBisha.casterOnly,childTick:actor.kenshinBisha.childTick,steel:actor.isSuperSteelBody,raw:[actor.vecX,actor.vecY],damping:actor.dampingX,slowStart:actor.kenshinBisha.slowStart},kenshinSlow:state.battle.kenshinSlow??null}:{}),...(candidate?.id==="konan"&&actor.slot==="p2"?{konanAirHurt:actor.konanAirDashHurt?{...actor.konanAirDashHurt,age:actor.hurtAge,hold:actor.hurtHold,gap:actor.hitGap,hittable:actor.canBeHit!==false&&actor.isAllowBeHit!==false,inAir:actor.inAir,grounded:actor.grounded,gravity:actor.isApplyG!==false,cue:actor.konanAirInterruptedCue,input:{attack:key?.attack===true,skill:key?.skill===true,jump:key?.jump===true,dash:key?.dash===true}}:null,konanAirHurtResume:Boolean(actor.konanAirDashHurtResume),konanAirMove:actor.active==="move"&&actor.move?.jumpState?{frame:actor.frame,event:actor.move.evidence.event,jumps:actor.move.jumpState.jumpTimes,airHits:actor.move.jumpState.airHitTimes,phase:actor.move.jumpState.phase,jumpGranted:actor.move.jumpState.jumpGranted===true}:null,konanLanding:actor.active==="move"&&actor.move?.jumpState?.phase==="landing"?{frame:actor.frame,grant:actor.move.jumpState.landingAttackGranted===true,jumps:actor.move.jumpState.jumpTimes,airHits:actor.move.jumpState.airHitTimes,input:{up:key?.up===true,down:key?.down===true,jump:key?.jump===true,attack:key?.attack===true,skill:key?.skill===true,dash:key?.dash===true}}:null,konanLandingJ:actor.active==="candidate-j"&&actor.candidateJ?.actionLabel==="砍1"&&actor.candidateJ.landingFrom?{from:actor.candidateJ.landingFrom,frame:actor.frame}:null}:{}),...(actor.konanAirU?{konanAirU:{frame:actor.konanAirU.frame,from:actor.konanAirU.from,jumpTimes:actor.konanAirU.jumpTimes,airHitTimes:actor.konanAirU.airHitTimes,raw:[actor.vecX,actor.vecY],damping:[actor.dampingX,actor.dampingY],soundFrame:actor.konanAirU.soundFrame}}:{}),...(candidate?.konanAirJ&&actor.slot==="p2"?{konanAirJ:actor.konanAirJ?{frame:actor.konanAirJ.frame,jumpTimes:actor.konanAirJ.jumpTimes,airHitTimes:actor.konanAirJ.airHitTimes,skill:actor.konanAirJ.skillGrant===true,airMove:actor.konanAirJ.horizontalAirGrant===true}:null}:{}),...(candidate?.konanGuard&&actor.slot==="p2"?{down:key?.down===true,konanDefense:actor.active==="konan-guard"||actor.active==="konan-guard-break"?{frame:actor.frame,active:actor.defenseActive===true,hiting:actor.defenseHiting===true,hold:actor.defenseHold??0,gap:actor.hitGap??0,breakAge:actor.konanDefenseBreak??null,overload:actor.energyOverLoad===true}:null}:{}),...(konanDash&&actor.slot==="p2"?{dashHeld:key?.dash===true,energy:actor.energy,energyCooldown:actor.energyCooldown??0,energyOverLoad:actor.energyOverLoad===true,konanDash:actor.konanDash?{...actor.konanDash,jumps:actor.move?.jumpState?.jumpTimes??null,airHits:actor.move?.jumpState?.airHitTimes??null,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross===true,hittable:actor.isAllowBeHit!==false,gravity:actor.isApplyG,body:actor.active==="dash"?candidate.dash.body(actor):null}:null}:{}),...(candidate?.konanUpU?actor.slot==="p2"?{konanUpUChildren:actor.konanUpUChildren??[],u:key?.skill===true}:{konanCatchHold:actor.konanCatchHold??null,hitGap:actor.hitGap}:{}),...(candidate?.konanDownU&&actor.slot==="p2"?{konanDownUChildren:actor.konanDownUChildren??[],konanDownUFire:actor.candidateJ?.fire===true,u:key?.skill===true}:{}),...(actor.ghostStep?{ghostStep:actor.ghostStep,ghostCross:actor.isCross===true,ghostCanBeHit:actor.isAllowBeHit!==false,ghostEnergy:actor.energy,ghostOverload:actor.energyOverLoad,ghostVy:actor.vecY,ghostDampingY:actor.dampingY??0,ghostJumpChild:actor.ghostChildFrame??0,ghostShadow:candidate?.id==="kenshin"?kenshinWalkShadow?.read():ghostShadow.read()}:{}),...(actor.active==="juggo-throw"&&actor.juggoThrow?{juggoThrow:{frame:actor.juggoThrow.frame,kind:actor.juggoThrow.throwKind,qiDelta:actor.juggoThrow.qiDelta,cues:actor.juggoThrow.cueFrames,raw:actor.vecX,damper:actor.dampingX}}:{}),...(actor.juggoThrowHold!=null?{juggoThrowHold:actor.juggoThrowHold}:{}),...(actor.gaaraAirU?{gaaraAirU:{frame:actor.gaaraAirU.frame,from:actor.gaaraAirU.from,raw:[actor.vecX,actor.vecY],dampY:actor.dampingY,qiDelta:actor.gaaraAirU.qiDelta,jumpTimes:actor.gaaraAirU.jumpTimes,airHitTimes:actor.gaaraAirU.airHitTimes,soundFrame:actor.gaaraAirU.soundFrame}}:{}),...(actor.gaaraAirUVictim?{gaaraAirUVictim:{phase:actor.zhao3Victim?.phase,events:actor.zhao3Events}}:{}),...(actor.nejiAirDashHurt?{nejiAirHurt:{...actor.nejiAirDashHurt,gap:actor.hitGap,available:actor.isAllowBeHit,cue:actor.nejiAirInterruptedCue??null,age:actor.hurtAge,hold:actor.hurtHold,gravity:actor.isApplyG,hittable:actor.isAllowBeHit}}:{}),...(actor.nejiAirDashHurtResume?{nejiAirHurtResume:true}:{}),...(actor.id==="neji"&&actor.active==="move"&&actor.move?.jumpState?{nejiJump:{event:actor.move.evidence.event,jumpTimes:actor.move.jumpState.jumpTimes,airHitTimes:actor.move.jumpState.airHitTimes,inAir:actor.move.jumpState.inAir,phase:actor.move.jumpState.phase}}:{}),...(actor.nejiAirUVictim?{nejiAirUVictim:{events:actor.zhao3Events??[],clock:actor.zhao3Victim,damage:actor.currentHurtDamage}}:{}),...(actor.nejiAirU?{nejiAirU:{frame:actor.nejiAirU.frame,from:actor.nejiAirU.from,raw:[actor.vecX,actor.vecY],dampX:actor.dampingX,dampY:actor.dampingY,jumpTimes:actor.nejiAirU.jumpTimes,airHitTimes:actor.nejiAirU.airHitTimes,soundFrame:actor.nejiAirU.soundFrame,qiDelta:actor.nejiAirU.qiDelta}}:{}),...(actor.nejiAirJ?{nejiAirJ:{frame:actor.nejiAirJ.frame,raw:[actor.vecX,actor.vecY],dampX:actor.dampingX,skillGrant:actor.nejiAirJ.skillGrant,jumpTimes:actor.nejiAirJ.jumpTimes,airHitTimes:actor.nejiAirJ.airHitTimes,soundFrame:actor.nejiAirJ.soundFrame}}:{}),...(actor.gaaraAirJ?{gaaraAirJ:{frame:actor.gaaraAirJ.frame,raw:[actor.vecX,actor.vecY],dampY:actor.dampingY,skillGrant:actor.gaaraAirJ.skillGrant,jumpTimes:actor.gaaraAirJ.jumpTimes,airHitTimes:actor.gaaraAirJ.airHitTimes,soundFrame:actor.gaaraAirJ.soundFrame}}:{}),...(candidate?.id==="neji"&&actor.slot==="p2"?{dashHeld:key?.dash===true,energyOverLoad:actor.energyOverLoad===true,nejiDash:actor.nejiDash?{frame:actor.nejiDash.frame,phase:actor.nejiDash.phase,events:actor.nejiDash.events,bishaGrants:actor.nejiDash.bishaGrants,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross,hittable:actor.isAllowBeHit,gravity:actor.isApplyG,jumps:actor.move?.jumpState?.jumpTimes}:null}:{}),...(candidate?.id==="gaara"&&actor.slot==="p2"?{gaaraAirHurt:actor.gaaraAirDashHurt?{from:actor.gaaraAirDashHurt.from,fromFrame:actor.gaaraAirDashHurt.fromFrame,jumpTimes:actor.gaaraAirDashHurt.jumpTimes,airHitTimes:actor.gaaraAirDashHurt.airHitTimes,cue:actor.gaaraAirInterruptedCue??null,age:actor.hurtAge,hold:actor.hurtHold,gravity:actor.isApplyG,hittable:actor.isAllowBeHit}:null,gaaraAirHurtResume:!!actor.gaaraAirDashHurtResume,gaaraMove:actor.active==="move"&&actor.move?.jumpState?{event:actor.move.evidence.event,jumps:actor.move.jumpState.jumpTimes,airHits:actor.move.jumpState.airHitTimes,phase:actor.move.jumpState.phase}:null,dashHeld:key?.dash===true,energyOverLoad:actor.energyOverLoad===true,gaaraDash:actor.gaaraDash?{frame:actor.gaaraDash.frame,phase:actor.gaaraDash.phase,events:actor.gaaraDash.events,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross,hittable:actor.isAllowBeHit,gravity:actor.isApplyG,jumps:actor.move?.jumpState?.jumpTimes}:null}:{}),...(actor.juggoDash?{juggoDash:{frame:actor.juggoDash.frame,phase:actor.juggoDash.phase,events:actor.juggoDash.events,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross,hurt:actor.isAllowBeHit,jumps:actor.move?.jumpState?.jumpTimes,airHits:actor.move?.jumpState?.airHitTimes}}:{}),...(actor.juggoUpHurt?{juggoAirHurt:{...actor.juggoUpHurt,gap:actor.hitGap,available:actor.isAllowBeHit}}:{}),...(actor.juggoUpHurtResume?{juggoAirHurtResume:true}:{}),...(actor.id==="juggo"&&actor.active==="move"&&actor.move?.jumpState?{juggoJump:{event:actor.move.evidence.event,jumpTimes:actor.move.jumpState.jumpTimes,airHitTimes:actor.move.jumpState.airHitTimes,inAir:actor.move.jumpState.inAir}}:{}),...(actor.active==="juggo-air-u"&&actor.juggoAirU?{juggoAirU:{from:actor.juggoAirU.from,jumps:actor.juggoAirU.jumpTimes,airHits:actor.juggoAirU.airHitTimes,frame:actor.juggoAirU.frame,vecX:actor.juggoAirU.vecX,vecY:actor.juggoAirU.vecY,dampingX:actor.juggoAirU.dampingX,dampingY:actor.juggoAirU.dampingY}}:{}),...(actor.active==="juggo-air-j"&&actor.juggoAirJ?{juggoAirJ:{grant:actor.juggoAirJ.skillGrant,jumps:actor.juggoAirJ.jumpTimes,airHits:actor.juggoAirJ.airHitTimes,frame:actor.juggoAirJ.frame}}:{}),...(actor.itachiAirHurt?{itachiAirHurt:{frame:actor.frame,from:actor.itachiAirHurt.from,gap:actor.hitGap,canBeHit:actor.isAllowBeHit,jumps:actor.itachiAirHurt.jumpTimes,airHits:actor.itachiAirHurt.airHitTimes}}:{}),...(actor.itachiHurtResume?{itachiHurtResume:true}:{}),...(actor.byakuyaDash?{byakuyaDash:{frame:actor.byakuyaDash.frame,phase:actor.byakuyaDash.phase,events:actor.byakuyaDash.events,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross,hurt:actor.isAllowBeHit,jumps:actor.move?.jumpState?.jumpTimes}}:{}),...(actor.itachiDash?{itachiDash:{frame:actor.itachiDash.frame,phase:actor.itachiDash.phase,events:actor.itachiDash.events,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross,hurt:actor.isAllowBeHit,jumps:actor.move?.jumpState?.jumpTimes}}:{}),...(candidate?.byakuyaChain||candidate?.juggoChain?{cachedBodyFrame:actor.cachedBodyFrame}:{}),...(candidate?.byakuyaAirBisha&&actor.slot==="p2"?{byakuyaAirGrant:{inAir:actor.inAir,grounded:actor.grounded,moveFrame:actor.move?.jumpState?.frame,airHitTimes:actor.move?.jumpState?.airHitTimes,inputSuper:key?.super===true}}:{}),...(actor.neixuDashReceipt?{neixuDash:{phase:actor.neixuDashReceipt.phase,frame:actor.neixuDashReceipt.frame,events:actor.neixuDashReceipt.events,grant:actor.bishaGranted===true,raw:actor.vecX,damping:actor.dampingX}}:{}),...(actor.neixuWanKai||actor.actorSymbol===1055?{neixuForm:actor.actorSymbol,neixuWanKai:actor.neixuWanKai?{frame:actor.neixuWanKai.frame,outer:actor.neixuWanKai.outerFrame,only:actor.neixuWanKai.casterOnly,shake:actor.neixuWanKai.shake}:null}:{}),...(actor.zySuperBisha?{zySuperBisha:{frame:actor.zySuperBisha.frame,only:actor.zySuperBisha.casterOnly,from:actor.zySuperBisha.from}}:{}),...(actor.zyKirin?.length?{zyKirin:actor.zyKirin.map(q=>({frame:q.frame,x:q.x,y:q.y,symbol:q.symbol}))}:{}),...(actor.zyBisha?{zyBisha:{kind:actor.zyBisha.kind,from:actor.zyBisha.from,frame:actor.zyBisha.frame,only:actor.zyBisha.casterOnly,body:actor.zyBisha.bodyWarm,gravity:actor.zyBisha.isApplyG}}:{}),...(candidate?.kenpachiAirDashFx&&actor.slot==="p2"?{energy:actor.energy,kenpachiDash:actor.kenpachiDash?{frame:actor.kenpachiDash.frame,phase:actor.kenpachiDash.phase,air:actor.airDash===true,jumps:actor.move?.jumpState?.jumpTimes??null,cross:actor.isCross===true,hittable:actor.isAllowBeHit!==false}:null}:{}),...(actor.actorSymbol===729?{neixuGuard:actor.active===actor.id+"-guard"?{active:actor.defenseActive,hold:actor.defenseHold,defenseType:actor.defenseType}:null,energy:actor.energy,guarding:actor.defenseActive===true,burst:actor.energyBurst?{hold:actor.energyBurst.hold,steelFrames:actor.energyBurst.steelFrames,fx:actor.energyBurst.fx}:null}:{}),...(actor.neixuGroundProjectile?{neixuGroundProjectile:{frame:actor.neixuGroundProjectile.frame,label:actor.neixuGroundProjectile.actionLabel,raw:actor.vecX,damping:actor.neixuGroundProjectile.dampingX,shadow:actor.neixuGroundProjectile.shadow}}:{}),...(actor.neixuShots?.length?{neixuShots:actor.neixuShots.map(q=>({symbol:q.symbol,kind:q.kind,frame:q.frame,phase:q.phase,x:q.x,y:q.y,vx:q.vx,vy:q.vy}))}:{}),...(actor.neixuDirectionJ?{neixuDirectionJ:{frame:actor.neixuDirectionJ.frame,label:actor.neixuDirectionJ.actionLabel,raw:actor.vecX,damping:actor.neixuDirectionJ.dampingX}}:{}),...(candidate?.zeroWanKai&&actor.slot==="p2"?{zeroForm:actor.actorSymbol??270,zeroWanKai:actor.zeroWanKai?{frame:actor.zeroWanKai.frame,outer:actor.zeroWanKai.outerFrame,only:actor.zeroWanKai.casterOnly,shake:actor.zeroWanKai.shake,cues:actor.zeroWanKai.cues,from:actor.zeroWanKai.from}:null}:{}),...(actor.narutoReplacement?{narutoReplacement:freeze({...actor.narutoReplacement,allowBeHit:actor.isAllowBeHit!==false&&actor.canBeHit!==false,energyCooldown:actor.energyCooldown??0})}:{}),...(actor.zeroGroundBisha?{zeroGroundBisha:{frame:actor.zeroGroundBisha.frame,only:actor.zeroGroundBisha.casterOnly,body:actor.zeroGroundBisha.bodyWarm,steel:actor.zeroGroundBisha.steelBody,event:actor.zeroGroundBisha.event,rawX:actor.vecX,rawY:actor.vecY}}:{}),...(actor.zeroUpperBisha?{zeroUpperBisha:{frame:actor.zeroUpperBisha.frame,only:actor.zeroUpperBisha.casterOnly,body:actor.zeroUpperBisha.bodyWarm}}:{}),...(actor.zeroThrow?{zeroThrow:{frame:actor.zeroThrow.frame,kind:actor.zeroThrow.kind,qiDelta:actor.zeroThrow.qiDelta,raw:actor.vecX}}:{}),...(candidate?.zeroThrows&&actor.slot==="p1"?{zeroCatchStopped:actor.zeroCatchStopped===true,zeroThrowHold:actor.zeroThrowHold??null}:{}),...(actor.zeroGroundDashReceipt?{zeroGroundDash:{frame:actor.zeroGroundDashReceipt.frame,phase:actor.zeroGroundDashReceipt.phase,events:actor.zeroGroundDashReceipt.events,cross:actor.isCross===true,allowed:actor.isAllowBeHit!==false,grant:actor.zeroGroundDash?.bishaGranted===true,raw:actor.vecX,damping:actor.dampingX,energy:actor.energy}}:{}),...(actor.zeroAirDash?{zeroAirDash:{frame:actor.zeroAirDash.frame,phase:actor.zeroAirDash.phase,events:actor.zeroAirDash.events,air:actor.airDash===true,gravity:actor.gravityEnabled,isApplyG:actor.isApplyG,canBeHit:actor.canBeHit,dampingX:actor.dampingX,wall:actor.zeroAirDash.wallStep}}:{}),...(actor.zeroAirJ?{zeroAirJ:{frame:actor.zeroAirJ.frame,airMove:actor.zeroAirJ.airMove,jumpTimes:actor.zeroAirJ.jumpTimes,airHitTimes:actor.zeroAirJ.airHitTimes,vecX:actor.vecX,vecY:actor.vecY}}:{}),...(candidate?.zeroAirJ&&actor.slot==="p2"?{zeroAirSpent:actor.zeroAirSpent===true,zeroAirCounter:actor.zeroAirCounter??null,zeroAirJump:actor.move?.jumpState?{frame:actor.move.jumpState.frame,phase:actor.move.jumpState.phase,jumpTimes:actor.move.jumpState.jumpTimes,airHitTimes:actor.move.jumpState.airHitTimes??1,landingAttackGranted:actor.move.jumpState.landingAttackGranted}:null}:{}),...(actor.zeroDownU?{zeroDownU:{frame:actor.zeroDownU.frame,steel:actor.zeroDownU.steelBody,floor:actor.zeroDownU.event,follow:actor.zeroDownU.followGrant,vecX:actor.vecX,vecY:actor.vecY}}:{}),...(actor.zeroGroundProjectile?{zeroGroundProjectile:{kind:actor.zeroGroundProjectile.kind,frame:actor.zeroGroundProjectile.frame,fire:actor.zeroGroundProjectile.fire}}:{}),...(actor.zeroShots?.length?{zeroShots:actor.zeroShots.map(s=>({...s}))}:{}),...(actor.zeroDirectionJ?{zeroDirectionJ:{triggered:actor.zeroDirectionJ.triggered,frame:actor.zeroDirectionJ.frame,qiDelta:actor.zeroDirectionJ.qiDelta,vecX:actor.vecX,shine:actor.zeroDirectionJ.shine}}:{}),...(actor.energyBurst?{burst:freeze({overload:actor.energyOverLoad===true,hold:actor.energyBurst.hold,hit:actor.energyBurst.hitFrames,steel:actor.energyBurst.steelFrames,fx:actor.energyBurst.fx,age:actor.energyBurst.fxAge,x:actor.energyBurst.x,y:actor.energyBurst.y,sound:actor.energyBurst.playSound})}:{}),...(renjiBisha?{renjiDashFrom:actor.active==="dash"?actor.renjiDashFrom:null,renjiUpperShots:actor.renjiUpperBishaShots?.map(({frame,x,y,renderX,renderY,facing})=>({frame,x,y,renderX,renderY,facing}))??[],renjiBisha:actor.renjiBisha?{frame:actor.renjiBisha.frame,casterOnly:actor.renjiBisha.casterOnly,from:actor.renjiBisha.from}:null}:{}),...(chadBisha?{chadNeutralBisha:actor.chadNeutralBisha?{frame:actor.chadNeutralBisha.frame,casterOnly:actor.chadNeutralBisha.casterOnly}:null,chadSuperBisha:actor.chadSuperBisha?{frame:actor.chadSuperBisha.frame,casterOnly:actor.chadSuperBisha.casterOnly,branch:actor.chadSuperBisha.branch,checking:actor.chadSuperBisha.checking,steel:actor.chadSuperBisha.steel,vecX:actor.chadSuperBisha.vecX}:null,chadUpperBisha:actor.chadUpperBisha?{frame:actor.chadUpperBisha.frame,casterOnly:actor.chadUpperBisha.casterOnly}:null,chadBishaShots:actor.chadBishaShots?.map(({frame,x,y,phase,vx})=>({frame,x,y,phase,vx}))??[]}:{}),...(candidate?.itachiU?{energy:actor.energy,cachedBodyFrame:actor.cachedBodyFrame,canBeHit:actor.canBeHit,isAllowBeHit:actor.isAllowBeHit,hitGap:actor.hitGap,...(actor.active==="itachi-u"?{body:candidate.itachiU.bodyArea(actor.frame,actor.x,actor.y,actor.facing),dampingX:actor.dampingX}:{} ),...(actor.itachiCatchPriority?{itachiCatchPriority:actor.itachiCatchPriority}:{}),...(actor.active==="itachi-up-j"?{itachiUpJ:{state:actor.itachiUpJ.actionState,grant:actor.itachiUpJ.counterGrant,body:candidate.itachiUpJ.bodyArea(actor.frame,actor.x,actor.y,actor.facing),attack:candidate.itachiUpJ.attackArea(actor.frame,actor.x,actor.y,actor.facing)}}:{}),...(actor.itachiUpU?{itachiUpU:{frame:actor.itachiUpU.frame,from:actor.itachiUpU.from,fire:actor.itachiUpU.fire,soundFrame:actor.itachiUpU.soundFrame,body:(actor.active==="itachi-up-u-follow"?candidate.itachiFollow:candidate.itachiUpU).bodyArea(actor.frame,actor.x,actor.y,actor.facing)}}:{}),...(actor.itachiDownU?{itachiDownU:{frame:actor.itachiDownU.frame,from:actor.itachiDownU.from,spawn:actor.itachiDownU.spawn,soundFrame:actor.itachiDownU.soundFrame,body:candidate.itachiDownU.bodyArea(actor.frame,actor.x,actor.y,actor.facing)}}:{}),...(actor.itachiDownJ?{itachiDownJ:{frame:actor.itachiDownJ.frame,from:actor.itachiDownJ.from,spawn:actor.itachiDownJ.spawn,soundFrame:actor.itachiDownJ.soundFrame,body:candidate.itachiDownJ.bodyArea(actor.frame,actor.x,actor.y,actor.facing)}}:{})}:{}),id:actor.id,x:actor.x,y:actor.y,hp:actor.hp,qi:actor.qi,fzqi:actor.fzqi,
      ...(konanBisha&&actor.slot==="p2"?{konanBisha:actor.konanBisha??null,konanSuperInput:key?.super===true,konanFace:konanBisha.face(),konanUpperBishaChildren:actor.konanUpperBishaChildren??[]}:{}),
      ...(candidate?.konanThrows&&actor.slot==="p2"?{konanCatch:{warm:actor.cachedBodyFrame===actor.frame,left:key?.left===true,j:key?.attack===true,u:key?.skill===true,kind:actor.konanThrow?.throwKind??null}}:{}),
      ...(sai||tenten||shikamaru||suigetsu||itachi||tsunate||obito||orihime||uryuu||yachiru||grimmjow||yin||stake||ino||hinata||halibel||yoruichi||temari||padipata||yamamoto||rangiku||soifon||jiraiya||kimimaro||tsuchikage||nemu||madara||byakuya||white2||minato||shishio||kenpachi||candidate?{pose:actor.pose,active:actor.active,vecX:actor.vecX,vecY:actor.vecY}:{}),...(shikamaru?{bindHold:actor.bindHold??null}:{}),frame:actor.frame,admitted:actor.attackEvent,actionState:actor.actionState,facing:actor.facing,
      ...(candidate?.yinGuardFx&&actor.slot==="p2"?{assist:key?.assist===true,yinDefense:{active:actor.defenseActive===true,hiting:actor.defenseHiting===true,grant:!!actor.yinDefenseGrant,hold:actor.defenseHold??0},yinDash:{frame:actor.frame,raw:actor.vecX,damping:actor.dampingX,cross:actor.isCross===true,allowed:actor.isAllowBeHit!==false,airborne:actor.airDash===true,inAir:actor.inAir===true,gravity:actor.isApplyG!==false,jumpTimes:actor.move?.jumpState?.jumpTimes??null,receipt:actor.yinDashReceipt??null},energy:actor.energy,energyCooldown:actor.energyCooldown??0,gap:actor.hitGap??0}:{}),...(candidate?.ikkakuGuardFx&&actor.slot==="p2"?{assist:key?.assist===true,ikkakuDefense:{active:actor.defenseActive===true,hiting:actor.defenseHiting===true,grant:!!actor.ikkakuDefenseGrant,hold:actor.defenseHold??0}}:{}),
      ...(ikkakuGround?{ikkakuThrow:actor.ikkakuThrow?{frame:actor.ikkakuThrow.frame,kind:actor.ikkakuThrow.throwKind,phase:actor.ikkakuThrow.phase}:null,energy:actor.energy,energyCooldown:actor.energyCooldown??0,dashHeld:key?.dash===true,steel:actor.steelBody===true,energyOverLoad:actor.energyOverLoad===true,ikkakuDashHurtFrame:actor.ikkakuDashReceipt?.phase==="hurt"?actor.ikkakuDashReceipt.frame:null,ikkakuDash:actor.ikkakuDashReceipt&&actor.active==="dash"?{airborne:actor.airDash===true,frame:actor.ikkakuDashReceipt.frame,phase:actor.ikkakuDashReceipt.phase,cross:actor.isCross===true,hittable:actor.isAllowBeHit!==false,gravity:actor.isApplyG!==false,jumps:actor.move?.jumpState?.jumpTimes??null}:null}:{}),
      ...(candidate?.kenpachiGuard&&actor.slot==="p2"?{kenpachiGuard:{active:actor.defenseActive===true,hitting:actor.defenseHiting===true,grant:!!actor.kenpachiGuardGrant,hold:actor.defenseHold??0}}:{}),
      ...(candidate?.kenpachiGround&&actor.slot==="p2"?{kenpachiVariant:actor.kenpachiVariant?{frame:actor.frame,group:actor.kenpachiVariant.group,phase:actor.kenpachiVariant.phase,bodyWarm:actor.kenpachiVariant.bodyWarm,shadow:actor.kenpachiVariant.shadow,counterGrant:actor.kenpachiVariant.counterGrant,raw:[actor.vecX,actor.vecY]}:null,kenpachiGround:actor.kenpachiGround?{frame:actor.frame,group:actor.kenpachiGround.group,route:actor.kenpachiGround.route,shadow:actor.kenpachiGround.shadow,bodyWarm:actor.kenpachiGround.bodyWarm,steel:actor.steelBody===true,raw:actor.vecX}:null,energy:actor.energy}:{}),
      ...(candidate?.ulquiorraGround&&actor.slot==="p2"?{energy:actor.energy,energyCooldown:actor.energyCooldown??0,ulquiorraForm:actor.actorSymbol??373,ulquiorraAirU:actor.ulquiorraAirU?{frame:actor.ulquiorraAirU.frame,raw:[actor.vecX,actor.vecY],qiDelta:actor.ulquiorraAirU.qiDelta,sound:actor.ulquiorraAirU.soundFrame}:null,ulquiorraAirJ:actor.ulquiorraAirJ?{frame:actor.ulquiorraAirJ.frame,phase:actor.ulquiorraAirJ.phase,raw:[actor.vecX,actor.vecY],sound:actor.ulquiorraAirJ.soundFrame}:null,ulquiorraDash:actor.active==="dash"?{frame:actor.frame,airborne:actor.airDash===true,jumpTimes:actor.jumpTimes,cross:actor.isCross===true,hitAllowed:actor.isAllowBeHit!==false,receipt:actor.ulquiorraDashReceipt}:null,ulquiorraWanKai:actor.ulquiorraWanKai?{frame:actor.ulquiorraWanKai.frame,outer:actor.ulquiorraWanKai.outerFrame,only:actor.ulquiorraWanKai.casterOnly,shake:actor.ulquiorraWanKai.shake,cues:actor.ulquiorraWanKai.cues}:null,ulquiorraGuard:actor.active==="ulquiorra-guard"?{frame:actor.frame,active:actor.defenseActive,hold:actor.defenseHold,hiting:actor.defenseHiting,profile:actor.defenseType}:null}:{}),...(candidate?.zyUpU&&actor.slot==="p2"?{zyUpU:actor.zyUpU?{frame:actor.frame,fire:actor.zyUpU.fire}:null,zyUpUChildren:actor.zyUpUChildren??[]}:{}),...(candidate?.zyGroundU&&actor.slot==="p2"?{zyGroundU:actor.zyGroundU?{frame:actor.frame,fire:actor.zyGroundU.fire}:null,zyBullets:actor.zyBullets??[]}:{}),...(candidate?.zyUpJ&&actor.slot==="p2"?{energy:actor.energy,energyCooldown:actor.energyCooldown??0,zyUpJ:actor.zyUpJ?{frame:actor.frame,steel:actor.steelBody===true,hitGap:actor.hitGap,from:actor.zyUpJ.from}:null}:{}),...(chadDash&&actor.slot==="p2"?{energy:actor.energy,dashCross:actor.isCross===true,hitAllowed:actor.isAllowBeHit!==false}:{}),
      ...((didalaBisha||karinBisha||ikkakuBisha||yinBisha||toushirouHeavy||candidate?.kenshinBisha)&&actor.slot==="p2"?{super:key?.super===true,cachedBodyFrame:actor.cachedBodyFrame}:{}),...((didalaBishaUp||karinBisha||ikkakuBisha||yinBisha||toushirouHeavy)&&actor.slot==="p2"?{up:key?.up===true,down:key?.down===true}:{}),...(karinBisha&&actor.slot==="p1"?{cachedBodyFrame:actor.cachedBodyFrame,canBeHit:actor.canBeHit!==false,isAllowBeHit:actor.isAllowBeHit!==false,hitGap:actor.hitGap??0}:{}),
      ...(narutoGuard?{down:key?.down===true,guarding:actor.defenseActive===true,energy:actor.energy,energyCooldown:actor.energyCooldown??0}:{}),
      ...(candidate?.kenshinThrow1&&actor.slot==="p1"?{kenshinThrowHold:actor.kenshinThrowHold??null,kenshinCatchStopped:actor.kenshinCatchStopped===true,hitGap:actor.hitGap??0}:{}),
      ...(kenshinDash&&actor.slot==="p2"?{energy:actor.energy,dashHeld:key?.dash===true,skillHeld:key?.skill===true,upHeld:key?.up===true,downHeld:key?.down===true,active:actor.active,vecX:actor.vecX,
        ...(actor.active==="kenshin-guard"||actor.active==="kenshin-guard-break"?{kenshinOwnGuard:{frame:actor.frame,active:actor.defenseActive===true,hiting:actor.defenseHiting===true,hold:actor.defenseHold??0,breakAge:actor.kenshinDefenseBreak??null}}:{}),
        ...(actor.active==="move"&&actor.move?.jumpState?{kenshinMove:{phase:actor.move.jumpState.phase,jumps:actor.move.jumpState.jumpTimes,airHits:actor.move.jumpState.airHitTimes,platform:actor.move.jumpState.platformContact??null,inAir:actor.move.jumpState.inAir===true,event:actor.move.evidence.event}}:{}),
        ...(actor.kenshinCatchGate?{kenshinCatchGate:actor.kenshinCatchGate}:{}),
        ...(actor.kenshinCatchJ||actor.kenshinCatchU?{kenshinCatchButtons:{j:actor.kenshinCatchJ??null,u:actor.kenshinCatchU??null}}:{}),
        ...(actor.kenshinThrow?{kenshinThrow:actor.kenshinThrow}:{}),
        ...(actor.kenshinCatchReserved?{kenshinCatchReserved:actor.kenshinCatchReserved}:{}),
        ...(actor.kenshinFloorDash?{kenshinFloorDash:{...actor.kenshinFloorDash,raw:actor.vecX,damper:actor.dampingX,cross:actor.isCross===true,hittable:actor.isAllowBeHit!==false,gravity:actor.isApplyG,energyOverLoad:actor.energyOverLoad===true,energyCooldown:actor.energyCooldown??0,body:actor.active==="dash"?candidate.dash.body(actor):null}}:{}),
        ...(actor.kenshinUpU?{kenshinUpU:{...actor.kenshinUpU,raw:[actor.vecX,actor.vecY],damping:[actor.dampingX,actor.dampingY],inAir:actor.inAir===true,hitGap:actor.hitGap}}:{}),
        ...(actor.candidateJ?{kenshinGround:{frame:actor.candidateJ.frame,earlyFrom:actor.candidateJ.earlyFrom??null,checker:actor.candidateJ.checkArmed===true,shadow:actor.candidateJ.shadow===true,qiDelta:actor.candidateJ.qiDelta??0}}:{}),
        allowBeHit:actor.isAllowBeHit!==false,dashBody:actor.active==="dash"?candidate.dash.body(actor):null}:{}),
      ...((groundDash||didalaDash||zyDash||karinDash)?{dashHeld:key?.dash===true,energy:actor.energy,energyCooldown:actor.energyCooldown??0,
        energyOverLoad:actor.energyOverLoad===true,active:actor.active,vecX:actor.vecX,...(didalaDash&&actor.slot==="p2"?{sourceTeleport:(actor.didalaDash??actor.obitoDash)?{frame:(actor.didalaDash??actor.obitoDash).frame,soundFrame:(actor.didalaDash??actor.obitoDash).soundFrame,body:!!candidate.dash.body(actor),cross:actor.isCross===true,allowBeHit:actor.isAllowBeHit!==false,applyG:actor.isApplyG!==false}:null}:{})}:{}),
      ...(toushirouHeavy?{toushirouSymbol:actor.actorSymbol,toushirouTransform:actor.toushirouTransform?{frame:actor.frame,from:actor.toushirouTransform.from,only:actor.toushirouTransform.casterOnly,event:actor.toushirouTransform.event,outer:actor.outerFrame}:null,toushirouForm:actor.toushirouForm?{symbol:actor.actorSymbol,outer:actor.outerFrame}:null,wankaiInput:[!!key?.attack,!!key?.jump],throwInput:[!!key?.left,!!key?.right,!!key?.attack,!!key?.skill],catchHeld:!!actor.toushirouCatchToken,dampingX:actor.dampingX,
       energy:actor.energy,energyCooldown:actor.energyCooldown??0,dashHeld:key?.dash===true,toushirouDashReceipt:actor.toushirouDash?{phase:actor.toushirouDash.phase,frame:actor.toushirouDash.frame,events:actor.toushirouDash.events,air:actor.airDash===true}:null,toushirouDash:actor.toushirouDash&&actor.active==="dash"?{frame:actor.toushirouDash.frame,phase:actor.toushirouDash.phase,cross:actor.isCross===true,gravity:actor.isApplyG!==false,raw:actor.vecX,damping:actor.dampingX}:null,toushirouBodyFrame:actor.cachedBodyFrame,toushirouHittable:actor.canBeHit!==false&&actor.isAllowBeHit!==false,toushirouHitGap:actor.hitGap??0,toushirouHurt:actor.toushirouAirHurt?{...actor.toushirouAirHurt,inAir:actor.inAir,hitGap:actor.hitGap,canBeHit:actor.canBeHit!==false&&actor.isAllowBeHit!==false}:null,toushirouHurtResume:actor.toushirouAirHurtResume===true,toushirouDashHurtFrame:actor.toushirouDash?.phase==="hurt"?actor.toushirouDash.frame:null,qiDelta:actor.toushirouThrow?.qiDelta??actor.candidateJ?.qiDelta??actor.toushirouAir?.qiDelta??0,toushirouU:actor.actionLabel==="招1"&&actor.active==="candidate-j"?{frame:actor.frame,steel:actor.steelBody===true,cross:actor.isCross===true,shadow:actor.candidateJ?.shadow===true,raw:actor.vecX,damping:actor.dampingX}:null,toushirouUpU:actor.actionLabel==="招3"&&actor.active==="candidate-j"?{frame:actor.frame,rawX:actor.vecX,rawY:actor.vecY,dampingX:actor.dampingX,dampingY:actor.dampingY,shadow:actor.candidateJ?.shadow===true,inAir:actor.inAir,jumpTimes:actor.jumpTimes}:null,toushirouJump:actor.move?.jumpState?{phase:actor.move.jumpState.phase,jumpTimes:actor.move.jumpState.jumpTimes,airHitTimes:actor.move.jumpState.airHitTimes??1,jumpGranted:actor.move.jumpState.jumpGranted===true,landingJ:actor.move.jumpState.landingAttackGranted===true,controllerOnFloor:actor.move.jumpState.controllerOnFloor,inAir:actor.move.jumpState.inAir,isTouchBottom:actor.move.jumpState.isTouchBottom}:null,toushirouAir:actor.toushirouAir?{symbol:actor.actorSymbol,frame:actor.frame,phase:actor.toushirouAir.phase,airHitTimes:actor.toushirouAir.airHitTimes,jumpTimes:actor.toushirouAir.jumpTimes,skillGrant:actor.toushirouAir.skillGrant,fireFrame:actor.toushirouAir.fireFrame,rawX:actor.vecX,rawY:actor.vecY,dampingX:actor.dampingX,dampingY:actor.dampingY}:null,toushirouShots:actor.toushirouAirShots?.map(q=>({...q}))??[]}:{}),
      ...(renjiDirection?{allowBeHit:actor.isAllowBeHit!==false&&actor.canBeHit!==false,renjiGuard:actor.renjiGuard?{frame:actor.frame,active:actor.defenseActive,hiting:actor.defenseHiting,hold:actor.defenseHold,defenseType:actor.defenseType}:null,energy:actor.energy,energyCooldown:actor.energyCooldown??0,hitGap:actor.hitGap??0,steelBody:actor.steelBody===true,grounded:actor.grounded,flyPhase:actor.zhao3Victim?.phase??null,renjiDirectionSource:actor.renjiDirectionJ?{frame:actor.renjiDirectionJ.frame,qiDelta:actor.renjiDirectionJ.qiDelta,shines:actor.renjiDirectionJ.shines,soundFrame:actor.renjiDirectionJ.soundFrame,upBishaGrant:actor.renjiDirectionJ.upBishaGrant,dashGrant:actor.renjiDirectionJ.dashGrant}:null,renjiDownUShots:actor.renjiDownUShots?.map(({frame,x,y,facing})=>({frame,x,y,facing})),renjiDownUQi:actor.renjiDownU?.qiDelta,renjiAirSource:actor.renjiAir?{skillGrant:actor.renjiAir.skillGrant,qiDelta:actor.renjiAir.qiDelta,soundFrame:actor.renjiAir.soundFrame}:null,renjiGroundUSource:actor.renjiGroundU?{frame:actor.renjiGroundU.frame,qiDelta:actor.renjiGroundU.qiDelta,soundFrame:actor.renjiGroundU.soundFrame,upFollowGrant:actor.renjiGroundU.upFollowGrant,bishaGrant:actor.renjiGroundU.bishaGrant,dashGrant:actor.renjiGroundU.dashGrant,jumpGrant:actor.renjiGroundU.jumpGrant}:null}:{}),
      ...(sasukeDownJ?{energy:actor.energy,hitGap:actor.hitGap??0,steelBody:actor.steelBody===true,
       ...(actor.slot==="p2"?{...(actor.active==="guard"?{ownGuard:{active:actor.defenseActive===true,hold:actor.defenseHold??0,delay:actor.defenseDelay??null}}:{}),...(actor.sasukeSuper||actor.sasukeSuperFire?{sasukeSuper:{only:actor.sasukeSuper?.casterOnly===true,steel:actor.sasukeSuper?.superSteel===true,shadow:actor.sasukeSuper?.shadow===true,fire:actor.sasukeSuperFire?.frame??null}}:{}),...(actor.sasukeTransform||actor.sasukeForm?{sasukeForm:{symbol:actor.actorSymbol,outer:actor.sasukeForm?.outerFrame??2,only:actor.sasukeTransform?.casterOnly??false,event:actor.sasukeTransform?.event?.type??null}}:{}),skill:key?.skill===true,up:key?.up===true,down:key?.down===true,sasukeBisha:actor.sasukeBisha?{frame:actor.sasukeBisha.frame,casterOnly:actor.sasukeBisha.casterOnly,checker:actor.sasukeBisha.checker,branch:actor.sasukeBisha.branch,steel:actor.sasukeBisha.steel,cues:actor.sasukeBisha.cues}:null,sasukeAirULandedJ:actor.sasukeAirULandedJ===true,...(actor.sasukeDash?{sasukeDash:{frame:actor.sasukeDash.frame,phase:actor.sasukeDash.phase,cross:actor.isCross===true,invulnerable:actor.isAllowBeHit===false,gravity:actor.isApplyG!==false,jumps:actor.move?.jumpState?.jumpTimes}}:{}),sasukeAirUSource:actor.sasukeAirU?{frame:actor.sasukeAirU.frame,phase:actor.sasukeAirU.phase,shadow:actor.sasukeAirU.shadow,motion:actor.sasukeAirU.motion,looped:actor.sasukeAirU.looped,enteredFloor:actor.sasukeAirU.enteredFloor,soundId:actor.sasukeAirU.soundId,airHitTimes:actor.sasukeAirU.airHitTimes,jumpTimes:actor.sasukeAirU.jumpTimes}:null,sasukeAirJSpent:actor.sasukeAirJSpent===true,sasukeAirJSource:actor.sasukeAirJ?{frame:actor.sasukeAirJ.frame,soundId:actor.sasukeAirJ.soundId,airHitTimes:actor.sasukeAirJ.airHitTimes,jumpTimes:actor.sasukeAirJ.jumpTimes,airSkill:actor.sasukeAirJ.airSkill,gravity:actor.sasukeAirJ.isApplyG}:null,sasukeDownUSource:actor.sasukeDownU?{frame:actor.sasukeDownU.frame,qiDelta:actor.sasukeDownU.qiDelta,soundIds:actor.sasukeDownU.soundIds,shine:actor.sasukeDownU.shine}:null,sasukeUpUSource:actor.sasukeUpU?{frame:actor.sasukeUpU.frame,qiDelta:actor.sasukeUpU.qiDelta,soundIds:actor.sasukeUpU.soundIds,motion:actor.sasukeUpU.motion,brake:actor.sasukeUpU.brake,shadow:actor.sasukeUpU.shadow}:null,sasukeUSource:actor.sasukeGroundU?{frame:actor.sasukeGroundU.frame,teleported:actor.sasukeGroundU.teleported,qiDelta:actor.sasukeGroundU.qiDelta,soundId:actor.sasukeGroundU.soundId,motion:actor.sasukeGroundU.motion,brake:actor.sasukeGroundU.brake,body:actor.frame<=362||actor.frame>=370,blank:actor.frame>=366&&actor.frame<=368}:null,sasukeUpSource:actor.sasukeUpJ?{frame:actor.sasukeUpJ.frame,qiDelta:actor.sasukeUpJ.qiDelta,soundIds:actor.sasukeUpJ.soundIds,shine:actor.sasukeUpJ.shine}:null,sasukeSource:actor.sasukeDownJ?{frame:actor.sasukeDownJ.frame,shadow:actor.sasukeDownJ.shadow,qiDelta:actor.sasukeDownJ.qiDelta,soundId:actor.sasukeDownJ.soundId,shine:actor.sasukeDownJ.shine}:null}:{flyPhase:actor.zhao3Victim?.phase??null,guarding:actor.defenseActive===true,guardHold:actor.defenseHold??0,guardBreakHold:actor.sasukeGuardBreakHold??null})}:{}),
      ...((candidate?.kenshinGuard||candidate?.zyGuard||candidate?.yinIchigoGuard||candidate?.didalaIchigoGuard)&&actor.slot==="p1"?{energy:actor.energy,guarding:actor.defenseActive===true,guardHold:actor.defenseHold??0,guardBreakHold:actor.sasukeGuardBreakHold??null}:{}),...(groundUPaint?{u:key?.skill===true,energy:actor.energy}:{}),...(actor.id==="uryuu"?{energy:actor.energy,energyMax:actor.energyMax,...(actor.uryuuDash?{dashCross:actor.isCross===true,dashInvulnerable:actor.isAllowBeHit===false}: {})}:{}),...(airJ&&actor.slot==="p1"?{airJSpent:actor.airJSpent===true,airJSkill:actor.airJSkill===true,airHitTimes:actor.airHitTimes??null}:{}),...(downJ&&actor.slot==="p1"?{steelBody:actor.steelBody===true}:{}),...(downU&&actor.slot==="p1"?{downUTriggered:actor.downUTriggered===true,downUChecker:actor.downUChecker===true}:{}),...(actor.slot==="p1"?{trainingCatch:actor.trainingCatch??null,trainingCatchU:actor.trainingCatchU??null}:{}),left:key?.left===true,right:key?.right===true,j:key?.attack===true,k:key?.jump===true});
    function record(receipt,[p1,p2]=[]){
      const battle=state.battle;
      if(sasukeDashButton)sasukeDashButton.hidden=battle.p2.inAir&&!(battle.p2.airDash||battle.p2.move?.jumpState?.jumpTimes>0);
      const jumpEvidence=seat=>{
        const actor=battle["p"+seat],source=actor.move?.evidence;
        return freeze({event:source?.tick===battle.tick&&receipt.worldRan?source.event:null,
          childFrame:source?.childFrame??0,jumpTimes:source?.jumpTimes??null,fx:freeze(jumpFx.read().filter(e=>e.seat===seat))});
      };
      if(konPainter){
        const actor=state.kon?.actor??null,r=receipt.kon;
        konPaint=freeze({frame:actor?.frame??null,visible:actor?.visible===true,mapHidden:actor?.cinematic===true,
          x:actor?.x??null,y:actor?.y??null,buff:state.kon?.buff??null,events:r?.events??freeze([]),hit:r?.contact??null,visualEffects:r?.visualEffects??freeze([]),powerEffects:r?.powerEffects??freeze([])});
      }
      if(garraPainter&&receipt.garra)garraPaint=freeze({...receipt.garra,mapHidden:receipt.garra.cinematic===true,
        hit:receipt.garra.contact??null});
      rows.push(freeze({...(sai?{sai:receipt.sai??state.sai}:{}),...(tenten?{tenten:receipt.tenten??state.tenten,tentenHeavyFx:tenten.witness()}:{}),...(shikamaru?{shikamaru:receipt.shikamaru??state.shikamaru}:{}),...(suigetsu?{suigetsu:receipt.suigetsu??state.suigetsu,suigetsuHeavyFx:suigetsu.witness()}:{}),...(itachi?{itachi:receipt.itachi??state.itachi,itachiFlyFx:itachi.witness()}:{}),...(tsunate?{tsunate:receipt.tsunate??state.tsunate,tsunateFlyFx:tsunate.witness()}:{}),...(obito?{obito:receipt.obito??state.obito,obitoFireFx:obito.witness()}:{}),...(orihime?{orihime:receipt.orihime??state.orihime}:{}),...(uryuu?{uryuu:receipt.uryuu??state.uryuu,uryuuFx:uryuu.witness()}:{}),...(yachiru?{yachiru:receipt.yachiru??state.yachiru,yachiruFx:yachiru.witness()}:{}),...(kenpachi?{kenpachi:receipt.kenpachi??state.kenpachi,kenpachiFx:kenpachi.witness()}:{}),...(byakuya?{byakuya:receipt.byakuya??state.byakuya,byakuyaFx:byakuya.witness()}:{}),...(white2?{white2:receipt.white2??state.white2,white2Fx:white2.witness()}:{}),...(minato?{minato:receipt.minato??state.minato,minatoFx:minato.witness()}:{}),...(shishio?{shishio:receipt.shishio??state.shishio,shishioFx:shishio.witness()}:{}),...(madara?{madara:receipt.madara??state.madara,madaraFx:madara.witness()}:{}),...(nemu?{nemu:receipt.nemu??state.nemu,nemuFx:nemu.witness()}:{}),...(tsuchikage?{tsuchikage:receipt.tsuchikage??state.tsuchikage,tsuchikageFx:tsuchikage.witness()}:{}),...(kimimaro?{kimimaro:receipt.kimimaro??state.kimimaro,kimimaroFx:kimimaro.witness()}:{}),...(jiraiya?{jiraiya:receipt.jiraiya??state.jiraiya,jiraiyaFx:jiraiya.witness()}:{}),...(soifon?{soifon:receipt.soifon??state.soifon,soifonFx:soifon.witness()}:{}),...(rangiku?{rangiku:receipt.rangiku??state.rangiku,rangikuFx:rangiku.witness()}:{}),...(yamamoto?{yamamoto:receipt.yamamoto??state.yamamoto,yamamotoFx:yamamoto.witness()}:{}),...(padipata?{padipata:receipt.padipata??state.padipata,padipataFx:padipata.witness()}:{}),...(temari?{temari:receipt.temari??state.temari,temariFx:temari.witness()}:{}),...(yoruichi?{yoruichi:receipt.yoruichi??state.yoruichi,yoruichiFx:yoruichi.witness()}:{}),...(halibel?{halibel:receipt.halibel??state.halibel,halibelFx:halibel.witness()}:{}),...(hinata?{hinata:receipt.hinata??state.hinata,hinataFx:hinata.witness()}:{}),...(ino?{ino:receipt.ino??state.ino,inoFx:ino.witness()}:{}),...(stake?{stake:receipt.stake??state.stake,stakeFx:stake.witness()}:{}),...(yin?{yin:receipt.yin??state.yin,yinFx:yin.witness()}:{}),...(grimmjow?{grimmjow:receipt.grimmjow??state.grimmjow,grimmjowFx:grimmjow.witness()}:{}),tick:battle.outerTick,world:battle.tick,worldRan:receipt.worldRan,clockTime:null,
        actionEnabled:sceneTransfer.actionEnabled&&!menu?.receipt.blockWorld,paused:receipt.paused===true,overlayFrame:sceneTransfer.overlay.attached?sceneTransfer.overlay.frame:null,
        p1:mark(battle.p1,p1),p2:mark(battle.p2,p2),...(ichigoAirDash?{ghostStepFx:ghostStepFx?.read()??freeze({available:false})}:{}),contacts:receipt.contacts,restore:receipt.restore,...(konPainter?{kon:konPaint}:{}),...(garraPainter?{garra:garraPaint}:{}),
        ...(sequentialAssists?{assistAdmission:receipt.assistAdmission??null}:{}),
        ...(groundDash?{dash:receipt.dash??null}:{}),...(ichigoAirDash?{ichigoDash:receipt.ichigoDash??null,ichigoDashShadow:ichigoDashShadow?.read()}:{}),
        ...(dashShadow?{dashShadow:dashShadow.read()}:{}),
        ...(konanBisha?{konanCamera:{zoom:battle.camera.zoom,scale:battle.camera.scale}}:{}),...(kenshinAirMedia?{kenshinMedia:kenshinAirMedia.witness(),kenshinCamera:{zoom:battle.camera.zoom,scale:battle.camera.scale}}:{}),...(kenshinWalkShadow?{kenshinWalkShadow:kenshinWalkShadow.read()}:{}),...(diveShadow?{itachiDiveShadow:diveShadow.read()}:{}),
        ...(zyBisha?{zyBisha:zyBisha.read()}:{}),...(uryuuDash?{uryuuDash:uryuuDash.read()}:{}),...(kenpachiBisha?{kenpachiBisha:kenpachiBisha.read()}:{}),...(didalaBisha?{didalaBisha:didalaBisha.read()}:{}),...(didalaBishaUp?{didalaBishaUp:didalaBishaUp.witness(),didalaBishaUpClock:battle.p2.didalaBishaUp??null}:{}),...(didalaBishaSuper?{didalaBishaSuper:didalaBishaSuper.witness(),didalaBishaSuperClock:battle.p2.didalaBishaSuper??null,didalaBishaSuperZoom:battle.camera.zoom}:{}),...(ulquiorraDash?{ulquiorraDash:ulquiorraDash.read()}:{}),...(ulquiorraBisha?{ulquiorraBisha:ulquiorraBisha.read(),ulquiorraSuperBishaClock:battle.p2.ulquiorraSuperBisha?{frame:battle.p2.ulquiorraSuperBisha.frame,only:battle.p2.ulquiorraSuperBisha.casterOnly,body:battle.p2.ulquiorraSuperBisha.bodyWarm,child:battle.p2.ulquiorraSuperBisha.childFrame,focus:battle.p2.ulquiorraSuperBisha.focusOne,zoom:battle.camera.zoom}:null,ulquiorraAirBishaClock:battle.p2.ulquiorraAirBisha?{frame:battle.p2.ulquiorraAirBisha.frame,only:battle.p2.ulquiorraAirBisha.casterOnly,body:battle.p2.ulquiorraAirBisha.bodyWarm,raw:[battle.p2.ulquiorraAirBisha.vecX,battle.p2.ulquiorraAirBisha.vecY],phase:battle.p2.ulquiorraAirBisha.phase,shadow:battle.p2.ulquiorraAirBisha.shadow,floor:battle.p2.ulquiorraAirBisha.floorEvent,loop:battle.p2.ulquiorraAirBisha.loopEvent}:null,ulquiorraUpperBishaClock:battle.p2.ulquiorraUpperBisha?{frame:battle.p2.ulquiorraUpperBisha.frame,only:battle.p2.ulquiorraUpperBisha.casterOnly,body:battle.p2.ulquiorraUpperBisha.bodyWarm,raw:[battle.p2.ulquiorraUpperBisha.vecX,battle.p2.ulquiorraUpperBisha.vecY],shadow:battle.p2.ulquiorraUpperBisha.shadow}:null,ulquiorraBishaClock:battle.p2.ulquiorraNeutralBisha?{frame:battle.p2.ulquiorraNeutralBisha.frame,only:battle.p2.ulquiorraNeutralBisha.casterOnly,body:battle.p2.ulquiorraNeutralBisha.bodyWarm}:null}:{}),...(uryuuBisha?{uryuuBisha:uryuuBisha.read(),uryuuBishaClock:battle.p2.uryuuBisha?{kind:battle.p2.uryuuBisha.kind,frame:battle.p2.uryuuBisha.frame,from:battle.p2.uryuuBisha.from,only:battle.p2.uryuuBisha.casterOnly,focus:battle.p2.uryuuBisha.focusOne===true,zoom:battle.camera.zoom}:null}:{}),...(chadBisha?{chadBisha:chadBisha.read(),chadCamera:{zoom:battle.camera.zoom,scale:battle.camera.scale}}:{}),...(renjiBisha?{renjiBisha:renjiBisha.read(),renjiShakeY:renjiBisha.shiftY(),renjiCamera:{zoom:battle.camera.zoom,scale:battle.camera.scale}}:{}),...(xzAirDash?{xzAirDash:xzAirDash.read()}:{}),...(gaaraAirDash?{gaaraAirDash:gaaraAirDash.read()}:{}),...(renjiAirDash?{renjiAirDash:renjiAirDash.read()}:{}),...(jumpFx?{narutoJump:jumpEvidence(2),ichigoJump:jumpEvidence(1)}:{}),
        ...(gaaraAirU?{gaaraAirUImpact:gaaraAirU.witness()}:{}),...(nejiAirU?{nejiAirUImpact:nejiAirU.witness()}:{}),...(mayuriJ2Media?{mayuriJ2Media:mayuriJ2Media.witness()}:{}),...(kenpachiHeavy?{kenpachiHeavy:kenpachiHeavy.witness()}:{}),...(kenpachiDirection?{kenpachiDirection:kenpachiDirection.witness(),kenpachiSlow:receipt.kenpachiSlow}:{}),...(throwMedia?{ichigoThrow:throwMedia.witness()}:{}),...(zeroProjectileMedia?{zeroProjectileMedia:zeroProjectileMedia.witness()}:{}),...(neixuDirection?{neixuDirection:neixuDirection.read()}:{}),...(zeroAirDash?{zeroAirDashMedia:zeroAirDash.read()}:{}),...(zeroBisha?{zeroBisha:zeroBisha.read()}:{}),...(renjiDirection?{renjiDirection:renjiDirection.witness()}:{}),...(ikkakuGround?{ikkakuGround:ikkakuGround.witness()}:{}),...(yinGround?{yinGround:yinGround.witness(),yinClock:battle.p2.active==="yin-ground"?{...battle.p2.yinGround}:null,yinSlow:receipt.yinSlow,yinAirClock:battle.p2.active==="yin-air"?{...battle.p2.yinAir}:null,yinAirSpent:battle.p2.yinAirSpent===true,yinAirHurt:battle.p2.yinAirHurt?{...battle.p2.yinAirHurt}:null,yinJump:battle.p2.active==="move"&&battle.p2.move?.jumpState?{frame:battle.p2.move.jumpState.frame,phase:battle.p2.move.jumpState.phase,jumpTimes:battle.p2.move.jumpState.jumpTimes,landingGrant:battle.p2.move.jumpState.landingAttackGranted,event:battle.p2.move.evidence.event}:null,yinBishaClock:battle.p2.active==="yin-bisha"?{...battle.p2.yinBisha}:null,yinBishaMedia:yinBisha?{...yinBisha.witness(),zoom:battle.camera.zoom,scale:battle.camera.scale}:null,yinThrow:battle.p2.active==="yin-throw"?{...battle.p2.yinThrow}:null}:{}),...(toushirouHeavy?{toushirouHeavy:toushirouHeavy.witness(),toushirouBisha:battle.p2.active==="toushirou-bisha"?{...battle.p2.toushirouBisha}:null,toushirouSuperAttackers:(battle.p2.toushirouSuperAttackers??[]).map(q=>({...q})),toushirouSlow:receipt.toushirouSlow,toushirouZoom:battle.camera.zoom,toushirouScale:battle.camera.scale,toushirouRender:[battle.p1,battle.p2].map(a=>({x:a.renderX??a.x,y:a.renderY??a.y})),toushirouGuard:battle.p2.guardProfile?{frame:battle.p2.frame,defending:battle.p2.defenseActive,hiting:battle.p2.defenseHiting,hold:battle.p2.defenseHold,grant:!!battle.p2.toushirouDefenseGrant,energy:battle.p2.energy}:null,toushirouOpponentGuard:battle.p1.guardProfile?{frame:battle.p1.frame,defending:battle.p1.defenseActive,hiting:battle.p1.defenseHiting,hold:battle.p1.defenseHold,energy:battle.p1.energy,breakHold:battle.p1.sasukeGuardBreakHold??null}:null}:{}),...(ikkakuBisha?{ikkakuBisha:ikkakuBisha.witness(),ikkakuBishaClock:battle.p2.ikkakuBisha??null,ikkakuBishaZoom:battle.camera.zoom}:{}),...(karinBisha?{karinBisha:{...karinBisha.witness(),zoom:battle.camera.zoom,scale:battle.camera.scale},karinNeutralClock:battle.p2.karinNeutralBisha??null,karinUpperClock:battle.p2.karinUpperBisha??null,karinHeal:battle.p2.karinHeal??null,karinNeutralShots:(battle.p2.karinNeutralShots??[]).map(q=>({...q})),karinSuperClock:battle.p2.karinSuperBisha??null,karinSuperShots:(battle.p2.karinSuperShots??[]).map(q=>({...q})),karinSuperHurtId:battle.p1.karinSuperHurtId??null}:{}),...(karinGround?{karinGuard:battle.p2.guardProfile?.fighterId==="karin"?{grant:!!battle.p2.karinDefenseGrant,frame:battle.p2.frame,hold:battle.p2.defenseHold,hiting:battle.p2.defenseHiting,defenseActive:battle.p2.defenseActive}:null,karinThrow:battle.p2.karinThrow?{...battle.p2.karinThrow}:null,karinGround:karinGround.witness(),karinSlow:receipt.karinSlow,karinClock:battle.p2.karinGround?{...battle.p2.karinGround}:null,karinShots:(battle.p2.karinShots??[]).map(q=>({...q})),karinAir:battle.p2.karinAir?{...battle.p2.karinAir}:null,karinAirSpent:battle.p2.karinAirSpent===true,karinHurt:battle.p2.karinAirHurt?{...battle.p2.karinAirHurt,age:battle.p2.hurtAge,inAir:battle.p2.inAir,hitGap:battle.p2.hitGap,canBeHit:battle.p2.canBeHit!==false}:null,karinJump:battle.p2.active==="move"&&battle.p2.move?.jumpState?{frame:battle.p2.move.jumpState.frame,phase:battle.p2.move.jumpState.phase,jumps:battle.p2.move.jumpState.jumpTimes,jumpGrant:battle.p2.move.jumpState.jumpGranted,landingGrant:battle.p2.move.jumpState.landingAttackGranted,event:battle.p2.move.evidence.event}:null,karinAirShots:(battle.p2.karinAirShots??[]).map(q=>({...q})),karinDash:battle.p2.karinDash?{...battle.p2.karinDash,from:battle.p2.karinDashFrom,raw:battle.p2.vecX,energy:battle.p2.energy,airborne:battle.p2.airDash===true,cross:battle.p2.isCross===true,hittable:battle.p2.isAllowBeHit!==false,gravity:battle.p2.isApplyG!==false,jumps:battle.p2.move?.jumpState?.jumpTimes??null,cooldown:battle.p2.energyCooldown??0}:null}:{}),...(ulquiorraGround?{ulquiorraGround:ulquiorraGround.witness(),ulquiorraSlow:receipt.ulquiorraSlow,ulquiorraThrowClock:battle.p2.ulquiorraThrow?{kind:battle.p2.ulquiorraThrow.throwKind,frame:battle.p2.ulquiorraThrow.frame,cross:battle.p2.ulquiorraThrow.isCross}:null,ulquiorraClock: battle.p2.ulquiorraGround?{group:battle.p2.ulquiorraGround.group,frame:battle.p2.ulquiorraGround.frame,teleported:battle.p2.ulquiorraGround.teleported,body:battle.p2.ulquiorraGround.bodyWarm}:null}:{}),...(chadJ4?{chadJ4:chadJ4.witness()}:{}),...(chadDownJ?{chadDownJ:chadDownJ.witness(),chadType5:chadDownJ.impactWitness(),...(battle.p2.chadAir?{chadAir:{frame:battle.p2.chadAir.frame,phase:battle.p2.chadAir.phase,childTick:battle.p2.chadAir.childTick,skillGrant:battle.p2.chadAir.skillGrant,shadow:battle.p2.chadAir.shadow,floorGrant:battle.p2.chadAir.floorGrant,event:battle.p2.chadAir.event,airHitTimes:battle.p2.chadAir.airHitTimes,jumpTimes:battle.p2.chadAir.jumpTimes}}:{})}:{}),...(sasukeDownJ?{sasukeDownJ:sasukeDownJ.witness()}:{}),...(sasukeHeavy?(candidate.konanJ3||candidate.konanDownJ||candidate.konanUpJ||candidate.konanGroundU||candidate.konanDownU||candidate.konanUpU||candidate.konanGuard?{konanJ3Fx:sasukeHeavy.witness()}:candidate.temariChain?{temariChainFx:sasukeHeavy.witness()}:candidate.byakuyaChain?{byakuyaChainFx:sasukeHeavy.witness(),byakuyaAirBishaSlow:receipt.byakuyaAirBishaSlow??null}:candidate.id==="juggo"?{juggoChainFx:sasukeHeavy.witness(),juggoAnimation:battle.animation,juggoDownU:battle.p2.active==="juggo-down-u"?{frame:battle.p2.frame,label:battle.p2.actionLabel}:null,juggoAttackers:(battle.p2.juggoAttackers??[]).map(q=>({id:q.id,symbol:q.symbol,frame:q.frame,x:q.x,y:q.y,child:q.childAge,stop:q.stopped,rename:q.rename==="bow"?"bow":q.rename?.label??null})),juggoUpU:battle.p2.active==="juggo-up-u"?{from:battle.p2.juggoUpU.from,frame:battle.p2.frame,shadow:battle.p2.juggoUpU.shadow,body:candidate.juggoUpU.bodyArea(battle.p2.frame,battle.p2.x,battle.p2.y,battle.p2.facing)}:null,juggoU:battle.p2.active==="juggo-u"?{...battle.p2.juggoU}:null,juggoShots:(battle.p2.juggoShots??[]).map(q=>({source:q.profile.sourceFrame,frame:q.frame,x:q.x,y:q.y,velocity:q.velocity,phase:q.phase,ttl:q.ttl})),juggoDirectionJ:battle.p2.active==="juggo-direction-j"?{...battle.p2.juggoDirectionJ}:null,juggoCatchHold:battle.p1.juggoCatchHold??null}:candidate.id==="itachi"?{itachiSlow:receipt.itachiSlow,itachiChainFx:sasukeHeavy.witness(),itachiDive:battle.p2.itachiAirU?{frame:battle.p2.itachiAirU.frame,child:battle.p2.itachiAirU.childTick,land:battle.p2.itachiAirU.landNow,shadow:battle.p2.itachiAirU.shadow}:null,itachiAirShots:(battle.p2.itachiAirShots??[]).map(q=>({id:q.profile.hitVO.id,frame:q.frame,x:q.x,y:q.y,phase:q.phase,ttl:q.ttl})),itachiClones:(battle.p2.itachiClones??[]).map(({frame,x,y,facing,phase,vecX,triggerFrame,cachedHitFrame})=>({frame,x,y,facing,phase,vecX,triggerFrame,cachedHitFrame})),itachiUpUShots:(battle.p2.itachiUpUShots??[]).map(({frame,x,y,facing,velocity,velocityY,ttl,phase})=>({frame,x,y,facing,velocity,velocityY,ttl,phase})),itachiDownUClones:(battle.p2.itachiDownUClones??[]).map(({frame,x,y,facing,phase,vecX,vecY,triggerFrame,cachedHitFrame,cueFrame})=>({frame,x,y,facing,phase,vecX,vecY,triggerFrame,cachedHitFrame,cueFrame})),itachiShots:(battle.p2.itachiShots??[]).map(({frame,x,y,facing,ttl,phase})=>({frame,x,y,facing,ttl,phase}))}:candidate.id==="kenpachi"?{kenpachiJ3:sasukeHeavy.witness()}:candidate.id==="sasuke"?{sasukeJ3:sasukeHeavy.witness()}:candidate.id==="sasuke_zy"?{zyJ3:sasukeHeavy.witness()}:{xzJ4:sasukeHeavy.witness(),...(candidate?.didalaGroundU?{didalaShots:battle.p2.didalaShots??[]}:{} )}):{}),...(xzJ5?{xzJ5:{...xzJ5.witness(),upperBisha:battle.p2.xzUpperBisha?{frame:battle.p2.xzUpperBisha.frame,casterOnly:battle.p2.xzUpperBisha.casterOnly,bishaEvent:battle.p2.xzUpperBisha.bishaEvent,steel:battle.p2.steelBody,childTick:battle.p2.xzUpperBisha.childTick}:null,upperBishaShots:(battle.p2.xzUpperBishaShots??[]).map(s=>({frame:s.frame,x:s.x,y:s.y,facing:s.facing})),groundBisha:battle.p2.xzGroundBisha?{frame:battle.p2.xzGroundBisha.frame,casterOnly:battle.p2.xzGroundBisha.casterOnly,bishaEvent:battle.p2.xzGroundBisha.bishaEvent}:null,groundBishaShots:(battle.p2.xzGroundBishaShots??[]).map(s=>({frame:s.frame,x:s.x,y:s.y,facing:s.facing,phase:s.phase,vecX:s.vecX})),shots:battle.p2.xzShots??[],uShots:battle.p2.xzGroundUShots??[],downJEndShots:battle.p2.xzDownJEndShots??[],downJEnd:battle.p2.xzDownJEnd??null,upJShots:battle.p2.xzUpJShots??[],upJ:battle.p2.xzUpJ??null,upJEffects:xzDownJStart?.witness()??null,upJSlow:receipt.xzUpJSlow??null,upShots:battle.p2.xzUpUShots??[],upU:battle.p2.xzUpU?{frame:battle.p2.xzUpU.frame,grants:battle.p2.xzUpU.grants}:null,downU:battle.p2.xzDownU?{frame:battle.p2.xzDownU.frame,shine:battle.p2.xzDownU.shine}:null}}:{}),...(xzDownJStart?{xzDownJStart:{...xzDownJStart.witness(),source:battle.p2.xzDownJStart??null}}:{}),...(xzAirJ?{xzAirJ:xzAirJ.witness()}:{}),...(uryuuMedia?{uryuuArrow:{...uryuuMedia.witness(),arrows:battle.p2.uryuuArrows??[],rain:battle.p2.uryuuRain??[]},uryuuSlow:receipt.uryuuSlow,uryuuAir:battle.p2.uryuuAir?{phase:battle.p2.uryuuAir.phase,frame:battle.p2.uryuuAir.frame,skillGrant:battle.p2.uryuuAir.skillGrant,from:battle.p2.uryuuAir.from,airHitTimes:battle.p2.uryuuAir.airHitTimes,jumpTimes:battle.p2.uryuuAir.jumpTimes}:null,uryuuDownJ:battle.p2.uryuuDownJ?{frame:battle.p2.uryuuDownJ.frame,event:battle.p2.uryuuDownJ.event,shadow:battle.p2.uryuuDownJ.shadow}:null}:{}),
        ...(bisha?{groundBisha:{form:battle.p1.bankai?[(battle.p1.fullTransform??battle.p1.bankai).outer,(battle.p1.fullTransform??battle.p1.bankai).actor,(battle.p1.fullTransform??battle.p1.bankai).frame,(battle.p1.fullTransform??battle.p1.bankai).casterOnly,battle.p1.active,battle.p1.id]:null,...bisha.witness(),zoom:battle.camera.zoom,scale:battle.camera.scale,bankaiOwnGuard:battle.p1.bankaiGuard?{frame:battle.p1.frame,pose:battle.p1.pose,hiting:battle.p1.defenseHiting,hold:battle.p1.defenseHold,gap:battle.p1.hitGap,active:battle.p1.defenseActive}:null,bankaiDash:battle.p1.bankaiDash?{frame:battle.p1.bankaiDash.frame,cross:battle.p1.isCross===true,allowBeHit:battle.p1.isAllowBeHit!==false,grants:[battle.p1.bankaiDash.bishaGranted,battle.p1.bankaiDash.bishaUpGranted,battle.p1.bankaiDash.bishaSuperGranted]}:null,casterOnly:battle.p1.ichigoBisha?.casterOnly===true||battle.p1.bankaiGroundBisha?.casterOnly===true||battle.p1.bankaiUpperBisha?.casterOnly===true||battle.p1.bankaiSuperBisha?.casterOnly===true||battle.p1.fullTransform?.casterOnly===true,shots:(battle.ichigoBishaShots??[]).map(s=>[s.issuedAt,s.frame,s.phase,s.x,s.y])}}:{}),...(airU?{airUShots:freeze((battle.ichigoAirShots??[]).map(s=>freeze({id:s.id,frame:s.frame,phase:s.phase,x:s.x,y:s.y,vx:s.vx,vy:s.vy,facing:s.facing,floorImpact:s.floorImpact})))}:{}),...(upU?{upUShots:freeze((battle.ichigoUpShots??[]).map(s=>freeze({id:s.id,frame:s.frame,phase:s.phase,x:s.x,y:s.y,vx:s.vx,vy:s.vy,facing:s.facing})))}:{}),...(groundUPaint?{groundUShots:freeze((battle.ichigoGroundShots??[]).map(s=>freeze({id:s.id,frame:s.frame,phase:s.phase,x:s.x,facing:s.facing})))}:{}),
        ...(hitstopPause?{hitstop:freeze({...receipt.hitstop,counter:battle.freeze})}:{})}));
      if(rows.length>720)rows=rows.slice(-540);
    }
    const loop=createNativeLoop({onWorldStep({animation}){
      sceneTransfer=script.advanceStockTrainingBattleTransfer(sceneTransfer,{battleOuter:true}).state;
      if(pauseController){
        menu=pauseController.tick({animation,nowMs:performance.now(),active:hitstopPause||state.battle.freeze===0});
        if(hitstopPause&&menu.receipt.resumed)pendingManualResume=true;
        if(menu.receipt.events.length)pauseEvents=[...pauseEvents,...menu.receipt.events].slice(-64);
        if(quitRequested){
          returned=true;pausePaint=confirmPaint=null;
          // The original menu confirms after dispatch. Let the accepted #224
          // finish on its bus; only the exiting fight/map owner is stopped.
          pause.confirm.returnToTitle();return;
        }
      }
      const blocked=menu?.receipt.blockWorld===true;
      const keys=input.sample();
      const priorBattle=state.battle;
      if(!blocked){ghostShadow.advance(animation,["kenshin","neji","konan"].includes(candidate?.id)?priorBattle.p2:priorBattle.p1);ghostStepFx?.advance(animation);}
      if(!blocked&&!candidate?.karinDirections&&!candidate?.ulquiorraGround&&!candidate?.uryuuDownJ&&!candidate?.xzUpJ&&!candidate?.itachiAirU)jumpFx?.advanceEffectClock(animation);
      if(!blocked){renjiAirDash?.advance(animation,priorBattle.p2);zeroAirDash?.advance(animation,priorBattle.p2);if(!candidate?.xzUpJ)xzAirDash?.advance(animation);gaaraAirDash?.advance(animation);nejiAirDash?.advance(animation);}
      if(!blocked)kenshinWalkShadow?.advance(animation,priorBattle.p2);if(!blocked)sasukeDownJ?.advance(animation,priorBattle.p2);
      if(!blocked&&dashFx){
        const effectPulse=(++dashEffectDivider)%2===0;
        dashFx.advance(effectPulse);
        dashShadow?.advance(effectPulse,priorBattle[dashSeat]);
        ichigoDashShadow?.advance(effectPulse,priorBattle.p1);
      }
      const next=stepStockTrainingWorld(state,keys,{paused:blocked,effectAnimation:animation,ichigoBishaPack:bisha?.art,ichigoUpperPack:bisha?.upper,bankaiPack:bisha?.bankai,halfFormPack:bisha?.half,ichigoSuperPack:bisha?.superArt,ichigoOwnGuardPack:bisha?.firstGuard,
        resumeHitstop:pendingManualResume&&!blocked});
      if(!blocked)pendingManualResume=false;
      state=next.state;
      if(!blocked){ghostShadow.observe(["kenshin","neji","konan"].includes(candidate?.id)?priorBattle.p2:priorBattle.p1,["kenshin","neji","konan"].includes(candidate?.id)?state.battle.p2:state.battle.p1);ghostStepFx?.observe(priorBattle.p1,state.battle.p1);}
      if(!blocked&&(next.receipt.ulquiorraSlow||next.receipt.uryuuSlow||next.receipt.xzUpJSlow||next.receipt.kenpachiSlow||next.receipt.karinSlow||next.receipt.yinSlow||next.receipt.itachiSlow)){animation=(next.receipt.ulquiorraSlow??next.receipt.uryuuSlow??next.receipt.xzUpJSlow??next.receipt.kenpachiSlow??next.receipt.karinSlow??next.receipt.yinSlow??next.receipt.itachiSlow).effectAnimation;jumpFx?.advanceEffectClock(animation);if(candidate?.xzUpJ)xzAirDash?.advance(animation);}
      if(!blocked&&state.battle.p2.energyBurst!==priorBattle.p2.energyBurst&&state.battle.p2.energyBurst?.playSound)burstAudio?.play(state.battle.p2.energyBurst.playSound);
      if(!blocked&&state.battle.p2.narutoReplacement!==priorBattle.p2.narutoReplacement&&state.battle.p2.narutoReplacement?.playSound)replacementAudio?.play(10);
      if(!blocked){ulquiorraBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);ulquiorraDash?.advance(animation,state.battle.p2);uryuuDash?.advance(animation,state.battle.p2);zeroBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);}
      if(!blocked)zyBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);
      if(!blocked)konanBisha?.advance(state.battle.p2,state.battle.p1,state.battle.camera,animation);
      if(!blocked)chadBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);
      if(!blocked)kenpachiBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);
      if(!blocked){didalaBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);didalaBishaUp?.step(animation,state.battle.p2,state.battle,{contacts:next.receipt.contacts,camera:state.battle.camera});didalaBishaSuper?.step(animation,next.receipt.contacts,state.battle,priorBattle,next.receipt.worldRan);karinBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);ikkakuBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);yinBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera,priorBattle.camera);}
      if(!blocked)uryuuBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);
      if(!blocked)renjiBisha?.advance(animation,state.battle.p2,state.battle.p1,state.battle.camera);
      if(!blocked)jumpFx?.observe(state.battle,priorBattle);
      if(!blocked&&next.receipt.worldRan){renjiAirDash?.observe(state.battle.p2.renjiDashReceipt);zeroAirDash?.observe(state.battle.p2.zeroAirDash);zeroAirDash?.observe(state.battle.p2.zeroGroundDashReceipt);xzAirDash?.observe(state.battle.p2.xzAirDash);gaaraAirDash?.observe(state.battle.p2.gaaraDash);nejiAirDash?.observe(state.battle.p2.nejiDash);}
      if(!blocked&&diveShadow){diveShadow.advance(animation,priorBattle.p2);diveShadow.observe(priorBattle.p2,state.battle.p2);}
      if(!blocked)kenshinWalkShadow?.observe(priorBattle.p2,state.battle.p2);
      if(!blocked){kenpachiDirection?.step(animation,state.battle,priorBattle,next.receipt.worldRan);kenshinAirMedia?.step(animation,next.receipt,state.battle);kenpachiHeavy?.step(animation,next.receipt,state.battle);}
      if(!blocked&&dashFx){
        for(const [receipt,shadow] of [[next.receipt.dash,dashShadow],[next.receipt.ichigoDash,ichigoDashShadow]]){
          if(signedDash(receipt)){
            for(const event of receipt.events)if(event.type==="dash-launch"){
              dashReceipts.add(event);dashFx.begin(event);
            }
            shadow?.consume(receipt);
          }
        }
      }
      if(next.receipt.hudRan){
        hudState=stepStockPracticeHudState(hudState,next.receipt.hudBefore);
        fzPainter?.update(next.receipt.hudBefore,{animation});
        updateEnergy(priorBattle,animation);
      }
      if(!blocked){
        bisha?.step(animation,state.battle,priorBattle);throwMedia?.step(animation,state.battle,priorBattle);
        if(groundUPaint){
          const cue=next.receipt.worldRan?state.battle.p1.cue:null;
          groundUPaint.shine.step(cue);if(cue?.type==="sound")groundUAudio.play(cue.id);
          groundUFx.step(animation,state.battle,priorBattle);
        }
        // Both authors' timeline swings run during actor animation, before
        // GameMainLogicCtrler checks either member of the opposing pair.
        if(next.receipt.worldRan&&[131,148].includes(state.battle.p1.swingFrame))a1.play("swing");
        if(!candidate&&next.receipt.worldRan&&state.battle.p2.swingFrame===132)a2.play("swing");
        // Native actor animation cues precede that world's contact resolution.
      // A signed interruption retires the action but preserves its current cue once.
      if(candidateVoice&&next.receipt.worldRan&&state.battle.p2.konanAirInterruptedCue!=null&&state.battle.p2.konanAirDashHurt!==priorBattle.p2.konanAirDashHurt)for(const id of candidateCues.cues(state.battle.p2.konanAirInterruptedCue))candidateVoice.play(id);
      if(candidateVoice&&next.receipt.worldRan&&state.battle.p2.nejiAirInterruptedCue!=null&&state.battle.p2.nejiAirDashHurt!==priorBattle.p2.nejiAirDashHurt)for(const id of candidateCues.cues(state.battle.p2.nejiAirInterruptedCue))candidateVoice.play(id);
      if(candidateVoice&&next.receipt.worldRan&&state.battle.p2.gaaraAirInterruptedCue!=null&&state.battle.p2.gaaraAirDashHurt!==priorBattle.p2.gaaraAirDashHurt)for(const id of candidateCues.cues(state.battle.p2.gaaraAirInterruptedCue))candidateVoice.play(id);
        fx1.advance({animation,contact:next.receipt.contacts.find(c=>!c.kenshinOwnGuard&&!(candidate?.konanGuard&&c.attacker==="p1"&&c.target==="p2"&&c.effectType===2&&["block","break"].includes(c.kind))&&!(candidate?.toushirouGuardFx&&c.target==="p2"&&c.effectType===1&&["block","break"].includes(c.kind))&&!(candidate?.juggoDirectionJ&&c.kind==="steel"&&c.target==="p2")&&!(candidate?.karinGuard&&c.target==="p2"&&c.effectType===2&&["block","break"].includes(c.kind))&&!(neixuDirection&&c.target==="p2"&&c.effectType===1&&["block","break"].includes(c.kind))&&c.kind!=="counter"&&!["bankai-burst","ichigo-burst"].includes(c.type)&&!(bisha&&["bs","bs1","sbs","cbs"].includes(c.id)&&c.hitType!==1)&&!(bisha&&["tz","zh2","zh1","zh3"].includes(c.id)&&c.hitType===6)&&!(airU&&c.id==="tz"&&c.attacker==="p1")&&!(upU&&c.id==="zh3"&&c.attacker==="p1")&&!(downU&&c.id==="zh2"&&c.attacker==="p1")&&!(upJ&&["kj21","kj2"].includes(c.id)&&c.attacker==="p1")&&!(downJ&&c.id==="kj1"&&c.attacker==="p1")&&!(thirdJ&&c.id==="k3"&&c.attacker==="p1"&&c.hitType===6)&&((c.attacker==="p1"&&!((renjiDirection||chadDownJ||candidate?.ulquiorraGuard||candidate?.uryuuGuard||candidate?.didalaGuard||candidate?.ikkakuGuardFx||candidate?.yinGuardFx)&&["break","block"].includes(c.kind))&&!((kenpachiHeavy||sasukeDownJ||renjiDirection||chadDownJ||candidate?.zeroDownU||candidate?.zyUpJ||candidate?.toushirouU)&&c.kind==="steel"))||c.attacker==="tenten"||c.attacker==="suigetsu"))});
        if(airJ&&next.receipt.worldRan&&state.battle.p1.airJCue===73)airJ.play(73);
        thirdJ?.step(animation,next.receipt,state.battle);downJ?.step(animation,next.receipt,state.battle);upJ?.step(animation,next.receipt,state.battle);downU?.step(animation,next.receipt,state.battle,priorBattle);upU?.step(animation,next.receipt,state.battle);airU?.step(animation,next.receipt,state.battle);
        fx2.advance({animation,contact:next.receipt.contacts.find(c=>c.attacker==="p2"&&!(candidate?.kenshinGuard&&["block","break"].includes(c.kind))&&!((candidate?.yinIchigoGuard||candidate?.didalaIchigoGuard||candidate?.toushirouIchigoGuard)&&c.target==="p1"&&["block","break"].includes(c.kind))&&![496,518].includes(c.detachedSymbol)&&!(candidate?.didalaBisha&&c.id==="bs"&&c.hitType===2)&&!c.didalaBishaUp&&!c.didalaBishaSuper&&!(karinBisha&&(c.detachedSymbol===230||c.id==="sbs"&&c.hitType===5))&&!((candidate?.didalaThrow1||candidate?.karinThrows||candidate?.ikkakuThrows)&&["sh1","sh2","sh12","sh22"].includes(c.id))&&!(ikkakuBisha&&(["bs","sbs"].includes(c.id)&&c.hitType===5||c.id==="cbs"&&c.hitType===7))&&!((candidate?.id==="yin"||candidate?.id==="uryuu"||candidate?.id==="ikkaku")&&c.energyBurst)&&!(candidate?.xzSuperBisha&&["cbs","cbs1","cbs2","cbs3"].includes(c.id))&&!(kenpachiHeavy&&([5,7,9].includes(c.hitType)||c.id==="tz1"&&c.hitType===4||candidate?.kenpachiThrow1&&["sh1","sh2","sh12"].includes(c.id)))&&!(candidate?.uryuuUpU&&c.id==="zh3"&&c.hitType===5)&&!(candidate?.uryuuGroundU&&c.id==="zh1"&&c.detachedArrow)&&!(candidate?.uryuuUpJ&&c.id==="kj2"&&c.hitType===3)&&!(candidate?.uryuuDownJ&&c.id==="kj1"&&c.hitType===5)&&!(candidate?.uryuuDownU&&c.detachedSymbol===207)&&!(candidate?.uryuuThrow1&&["sh1","sh2","sh12","sh23"].includes(c.id))&&!(candidate?.uryuuAirU&&c.id==="tz"&&c.detachedArrow)&&!(candidate?.uryuuGroundBisha&&["bs","sbs","cbs1","cbs2","cbs"].includes(c.id))&&!(zeroProjectileMedia&&([108,129].includes(c.detachedSymbol)||c.id==="zh2"||candidate?.zeroDownU&&c.kind==="steel"||candidate?.zeroThrows&&["sh1","sh2","sh12","sh22"].includes(c.id)||candidate?.zeroUpperBisha&&c.id==="sbs"||candidate?.zeroGroundBisha&&["bs1","bs2","bs"].includes(c.id)))&&!(bisha?.firstGuard&&c.target==="p1"&&c.guardFx?.symbolId===571&&["block","break"].includes(c.kind))&&!(candidate?.ulquiorraGuard&&["block","break"].includes(c.kind))&&!(candidate?.chadAir&&["tk","tz1","tz"].includes(c.id))&&!(candidate?.yinAir&&["tk","tz"].includes(c.id))&&!(chadDownJ&&["block","break"].includes(c.kind))&&!(downJ&&c.kind==="steel")&&(!sasukeHeavy||!sasukeHeavy.handlesImpact?.(c)&&c.hitType!==6&&!(candidate?.itachiChain&&["k2","k3","zh32"].includes(c.id))&&!(candidate?.juggoU&&c.detachedSymbol===171)&&!(candidate?.juggoDownU&&(c.detachedSymbol===220||c.detachedSymbol===213&&c.id==="zh2"))&&!(candidate?.juggoUpU&&["zh3","zh32"].includes(c.id))&&!(candidate?.juggoThrows&&["sh1","sh2","sh12","sh22"].includes(c.id))&&!(candidate?.juggoAir&&c.id==="tz"&&c.hitType===3)&&!(candidate?.juggoChain&&c.id==="k3"&&c.hitType===3)&&!(candidate?.juggoDirectionJ&&["kj1","kj2","kj21"].includes(c.id))&&!(candidate?.zyChain&&c.id==="k3"&&c.hitType===3)&&!(candidate?.zyDownJ&&c.id==="kj1"&&c.hitType===5)&&!(candidate?.zyUpJ&&c.id==="kj2"&&c.hitType===9)&&!(candidate?.zyUpU&&c.detachedSymbol===764)&&!(candidate?.zyGroundU&&c.detachedSymbol===615)&&!(candidate?.zyDownU&&c.id==="zh2"&&c.hitType===9)&&!(candidate?.zyGuard&&["block","break"].includes(c.kind))&&!(candidate?.throw1&&(c.id==="sh1"||c.id==="sh2")))&&(!sasukeDownJ||c.hitType!==9&&c.kind!=="steel"&&!["kj21","tz"].includes(c.id)&&!["zh12","zh3","zh31"].includes(c.id))&&!(candidate?.superEntry&&["cbs","cbs1","cbs2","cbs3"].includes(c.id))&&!(neixuDirection&&(c.id==="kj21"&&c.hitType===7||c.id==="zh2"&&c.hitType===4||c.id==="zh21"&&c.hitType===5||c.detachedSymbol===340&&(c.hitType===5||["tk","cbs1","cbs2"].includes(c.id)&&c.hitType===4)||c.id==="cbs"&&state.battle.p2.actorSymbol===729&&c.hitType===5))&&(!xzJ5||c.hitType!==7)&&(!xzAirJ||c.hitType!==9)&&(!renjiBisha||!["bs2","sbs","cbs2"].includes(c.id)))});
        ikkakuGround?.step(animation,next.receipt.contacts,state.battle,priorBattle,next.receipt.worldRan);
        yinGround?.step(animation,next.receipt.contacts,state.battle,priorBattle,next.receipt.worldRan);
        toushirouHeavy?.step(animation,next.receipt.contacts,state.battle,next.receipt.worldRan,priorBattle);
        mayuriJ2Media?.step(animation,next.receipt.contacts);karinGround?.step(animation,next.receipt.contacts,state.battle,next.receipt.worldRan);ulquiorraGround?.step(animation,next.receipt.contacts,state.battle,next.receipt.worldRan);chadJ4?.step(animation,next.receipt.contacts);chadDownJ?.step(animation,next.receipt,state.battle,priorBattle);renjiDirection?.step(animation,next.receipt,state.battle);uryuuMedia?.step(animation,next.receipt.contacts,state.battle,next.receipt.worldRan,priorBattle);sasukeHeavy?.step(animation,next.receipt.contacts,state.battle,priorBattle,next.receipt.worldRan);didalaBisha?.step(animation,next.receipt.contacts,state.battle);zeroProjectileMedia?.step(animation,next.receipt.contacts,state.battle,priorBattle);neixuDirection?.step(animation,next.receipt,state.battle);sasukeDownJ?.step(animation,next.receipt,state.battle,priorBattle);xzJ5?.step(animation,next.receipt,state.battle);xzDownJStart?.step(animation,next.receipt,state.battle,priorBattle);xzAirJ?.step(animation,next.receipt.contacts,state.battle);
      }
      if(!blocked&&konPainter){
        const receipt=next.receipt.kon;
        konHit.advance({animation,contact:receipt?.contact});
        if(receipt)konVoice.consume(receipt);
      }
      if(!blocked&&sai)sai.consume(next.receipt.sai);
      if(!blocked&&tenten)tenten.consume(next.receipt.tenten,{animation,battle:state.battle,previous:priorBattle,worldRan:next.receipt.worldRan});
      if(!blocked&&shikamaru)shikamaru.consume(next.receipt.shikamaru);
      if(!blocked&&itachi)itachi.consume(next.receipt.itachi,{animation,battle:state.battle,previous:priorBattle,worldRan:next.receipt.worldRan});
      if(!blocked&&tsunate)tsunate.consume(next.receipt.tsunate,{animation,battle:state.battle,previous:priorBattle,worldRan:next.receipt.worldRan});
      if(!blocked&&obito)obito.consume(next.receipt.obito,{animation,battle:state.battle,worldRan:next.receipt.worldRan});
      if(!blocked&&orihime)orihime.consume(next.receipt.orihime);
      if(!blocked&&uryuu)uryuu.consume(next.receipt.uryuu,{animation,worldRan:next.receipt.worldRan});
      if(!blocked&&yachiru)yachiru.consume(next.receipt.yachiru,{animation,worldRan:next.receipt.worldRan});
      if(!blocked&&kenpachi)kenpachi.consume(next.receipt.kenpachi,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&shishio)shishio.consume(next.receipt.shishio,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&minato)minato.consume(next.receipt.minato,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&white2)white2.consume(next.receipt.white2,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&byakuya)byakuya.consume(next.receipt.byakuya,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&madara)madara.consume(next.receipt.madara,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&nemu)nemu.consume(next.receipt.nemu,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&tsuchikage)tsuchikage.consume(next.receipt.tsuchikage,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&kimimaro)kimimaro.consume(next.receipt.kimimaro,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&jiraiya)jiraiya.consume(next.receipt.jiraiya,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&soifon)soifon.consume(next.receipt.soifon,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&rangiku)rangiku.consume(next.receipt.rangiku,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&yamamoto)yamamoto.consume(next.receipt.yamamoto,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&padipata)padipata.consume(next.receipt.padipata,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&temari)temari.consume(next.receipt.temari,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&yoruichi)yoruichi.consume(next.receipt.yoruichi,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&halibel)halibel.consume(next.receipt.halibel,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&hinata)hinata.consume(next.receipt.hinata,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&ino)ino.consume(next.receipt.ino,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&stake)stake.consume(next.receipt.stake,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&yin)yin.consume(next.receipt.yin,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&grimmjow)grimmjow.consume(next.receipt.grimmjow,{animation,worldRan:next.receipt.worldRan,battle:state.battle,previous:priorBattle});
      if(!blocked&&suigetsu)suigetsu.consume(next.receipt.suigetsu,{animation,battle:state.battle,worldRan:next.receipt.worldRan});
      if(!blocked&&obitoDash&&next.receipt.worldRan&&animation){
        obitoDust=obitoDust.filter(d=>candidate.dash.dust(++d.age));const a=state.battle.p2;
        if(a.obitoDash?.soundFrame===38&&candidate.dash.dust(0))obitoDust.push({x:a.x,y:a.y,facing:a.facing,age:0});
      }
      if(!blocked&&candidateVoice&&next.receipt.worldRan){
       const a=state.battle.p2,old=priorBattle.p2;
       const transformed=Boolean(a.sasukeForm),wanjie=Boolean(a.toushirouForm),cues=wanjie?wanjieCues:transformed?curseCues:candidateCues,voice=wanjie?wanjieVoice:transformed?curseVoice:candidateVoice;
       const root=a.candidateJ,previous=old.candidateJ;
       const stamp=clock=>clock?.soundId??clock?.soundFrame??clock?.cue;
       // A signed action's newly entered sound frame is authoritative even
       // when that same world's contact starts hitstop and clears animation.
       const rootCue=stamp(root),newRootCue=rootCue!=null&&root!==previous&&(root.frame!==previous?.frame||rootCue!==stamp(previous));
       const cue=root?newRootCue?rootCue:null:animation?a.xzAirJ?.soundFrame??a.didalaDash?.soundFrame??a.obitoDash?.soundFrame:null;
       const handledSeparately=["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kakashi_sw","didala","yin"].includes(candidate?.id)||candidate?.itachiChain||candidate?.juggoChain||cues.signedClock;
       for(const id of [...cues.cues(handledSeparately?null:cue),...(animation?cues.move?.(a)??[]:[]),...(animation?cues.action?.(a)??[]:[])])voice.play(id);
      }
      // Signed root sound stamps survive outer hitstop changes.
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&(candidate?.yinChain||candidate?.itachiChain||candidate?.juggoChain||candidateCues.signedClock)){
       const clock=state.battle.p2.candidateJ??state.battle.p2.juggoDirectionJ??state.battle.p2.yinGround??state.battle.p2.yinAir??state.battle.p2.itachiU??state.battle.p2.itachiDownJ??state.battle.p2.itachiDownU??state.battle.p2.itachiUpU??state.battle.p2.itachiUpJ??state.battle.p2.itachiAirJ??state.battle.p2.itachiAirU,previous=priorBattle.p2.candidateJ??priorBattle.p2.juggoDirectionJ??priorBattle.p2.yinGround??priorBattle.p2.yinAir??priorBattle.p2.itachiU??priorBattle.p2.itachiDownJ??priorBattle.p2.itachiDownU??priorBattle.p2.itachiUpU??priorBattle.p2.itachiUpJ??priorBattle.p2.itachiAirJ??priorBattle.p2.itachiAirU;
       if(clock&&clock!==previous&&clock.soundFrame!=null)for(const id of candidateCues.cues(clock.soundFrame))candidateVoice.play(id);
      }
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenpachiThrow?.cueFrame!=null)candidateVoice.play(state.battle.p2.kenpachiThrow.cueFrame);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&konanDash&&state.battle.p2.konanDash!==priorBattle.p2.konanDash&&state.battle.p2.konanDash?.events.some(e=>e.type==="dash-effect"&&e.frame===27))candidateVoice.play(27);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenshinThrow?.soundFrame!=null)candidateVoice.play(state.battle.p2.kenshinThrow.soundFrame);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenshinUpU?.soundFrame!=null)candidateVoice.play(state.battle.p2.kenshinUpU.soundFrame);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenshinAir?.soundFrame!=null)candidateVoice.play(state.battle.p2.kenshinAir.soundFrame);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenpachiAir?.soundFrame!=null)candidateVoice.play(state.battle.p2.kenpachiAir.soundFrame);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&candidate?.id==="didala"){
       const a=state.battle.p2,old=priorBattle.p2,clock=a.didalaAir??a.candidateJ??a.didalaDash,prior=old.didalaAir??old.candidateJ??old.didalaDash;
       if(a.didalaThrow&&a.didalaThrow!==old.didalaThrow)for(const id of a.didalaThrow.cueFrames)candidateVoice.play(id);
       if(clock&&clock!==prior&&clock.soundFrame!=null)for(const id of candidateCues.cues(clock.soundFrame))candidateVoice.play(id);
      }
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenpachiVariant?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.kenpachiVariant.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.kenpachiGround?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.kenpachiGround.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuGroundU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuGroundU.soundFrame))candidateVoice.play(id);
      // These signed actor stamps already distinguish animation entry from world
      // polls; hitstop may alter the outer animation flag after that entry.
      if(!blocked&&candidateVoice&&next.receipt.worldRan){
       const a=state.battle.p2,old=priorBattle.p2,clock=a.zyUpU??a.zyGroundU??a.zyDownU??a.zyUpJ??a.zyDownJ,priorClock=old.zyUpU??old.zyGroundU??old.zyDownU??old.zyUpJ??old.zyDownJ;
       if(a.zyDashReceipt!==old.zyDashReceipt&&a.zyDashReceipt?.events.some(e=>e.type==="dash-sound"))candidateVoice.play(20);
       if(a.zyThrow!==old.zyThrow)for(const cue of a.zyThrow?.cueFrames??[])candidateVoice.play(cue);
       if(clock&&clock!==priorClock&&clock.soundFrame!=null)for(const id of candidateCues.cues(clock.soundFrame))candidateVoice.play(id);
       for(const q of a.zyUpUChildren??[])if(q.soundFrame!=null&&!(old.zyUpUChildren??[]).includes(q))for(const id of candidateCues.cues(q.soundFrame))candidateVoice.play(id);
      }
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuAir?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuAir.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuDownU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuDownU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan)for(const cue of state.battle.p2.uryuuThrow?.cueFrames??[])candidateVoice.play(cue);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuDownJ?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuDownJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuUpJ?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuUpJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.uryuuUpU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.uryuuUpU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.juggoAirJ!==priorBattle.p2.juggoAirJ&&state.battle.p2.juggoAirJ?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.juggoAirJ.soundFrame))candidateVoice.play(id);
      if(!blocked)roleAirU?.step(animation,next.receipt,state.battle);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.konanAirU!==priorBattle.p2.konanAirU&&state.battle.p2.konanAirU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.konanAirU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.gaaraAirU!==priorBattle.p2.gaaraAirU&&state.battle.p2.gaaraAirU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.gaaraAirU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.nejiAirU!==priorBattle.p2.nejiAirU&&state.battle.p2.nejiAirU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.nejiAirU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.nejiAirJ!==priorBattle.p2.nejiAirJ&&state.battle.p2.nejiAirJ?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.nejiAirJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.gaaraAirJ!==priorBattle.p2.gaaraAirJ&&state.battle.p2.gaaraAirJ?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.gaaraAirJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.juggoAirU!==priorBattle.p2.juggoAirU&&state.battle.p2.juggoAirU?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.juggoAirU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.karinAir?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.karinAir.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.karinThrow&&state.battle.p2.karinThrow!==priorBattle.p2.karinThrow)for(const id of state.battle.p2.karinThrow.cueFrames)candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan)for(const q of state.battle.p2.karinShots??[])if(q.soundFrame!=null&&!(priorBattle.p2.karinShots??[]).includes(q))for(const id of candidateCues.cues(q.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.ikkakuAir?.soundFrame!=null)
       for(const id of candidateCues.cues(state.battle.p2.ikkakuAir.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.ikkakuDirection?.soundFrame!=null)
       for(const id of candidateCues.cues(state.battle.p2.ikkakuDirection.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.karinGround?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.karinGround.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.ulquiorraGround?.soundFrame!=null)for(const id of candidateCues.cues(state.battle.p2.ulquiorraGround.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzUpJ?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzUpJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzDownJEnd?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzDownJEnd.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzDownJStart?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzDownJStart.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzDownU?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzDownU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzUpU?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzUpU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzThrow1?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzThrow1.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzThrow2?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzThrow2.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzGroundU?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzGroundU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&state.battle.p2.xzAirU?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.xzAirU.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin"].includes(candidate?.id)&&state.battle.p2.ichigoJSource?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.ichigoJSource.soundFrame))candidateVoice.play(id);
      // Kamui's StartSound #97 executes on the action-entry world callback,
      // even when that callback does not advance the 30 Hz animation clock.
      if(!blocked&&candidateVoice&&next.receipt.worldRan&&candidate?.id==="kakashi_sw"&&state.battle.p2.candidateJ?.soundFrame!=null)
        for(const id of candidateCues.cues(state.battle.p2.candidateJ.soundFrame))candidateVoice.play(id);
      if(!blocked&&candidateVoice&&candidateCues.hurtId!==undefined)for(const c of next.receipt.contacts)
        playCandidateGroundHurtVoice(c,state.battle.p2.toushirouForm?wanjieVoice:candidateVoice,state.battle.p2.toushirouForm?wanjieCues.hurtId:candidateCues.hurtId);
      if(!blocked&&next.receipt.garra)garraVoice?.consume(next.receipt.garra);
      record(next.receipt,keys);
    },onPaint:draw,onResetInput:input.reset});
    function sync(){const on=visible();touch.setEnabled(enabled());if(on)loop.resume();else{pauseController?.resetInput();loop.pause();}}
    const oldLabel=canvas.getAttribute("aria-label");
    const skill=controls.querySelector('[data-key="KeyU"]'),downControl=controls.querySelector('[data-key="KeyS"]'),upControl=controls.querySelector('[data-key="KeyW"]');
    const oldDownLabel=downControl?.getAttribute("aria-label"),oldDownText=downControl?.textContent,oldUpLabel=upControl?.getAttribute("aria-label");
    const skill2=controls.querySelector('[data-key="Numpad4"]'),up2=controls.querySelector('[data-key="ArrowUp"]'),guard=controls.querySelector('[data-key="ArrowDown"]'),attack=controls.querySelector('[data-key="Numpad1"]'),
      assist=controls.querySelector('[data-key="KeyO"]'),assist2=controls.querySelector('[data-key="Numpad6"]');
    active={dispose(){bishaButton?.remove();bisha?.dispose();lifecycle.abort();input.teardown();touch.teardown();loop.pause();a1.destroy();a2.destroy();a2Extra?.destroy();groundUAudio?.destroy();airJ?.destroy();airU?.dispose();thirdJ?.dispose();downJ?.dispose();upJ?.dispose();downU?.dispose();upU?.dispose();throwMedia?.dispose();if(skill)skill.hidden=true;if(upControl){upControl.hidden=true;if(oldUpLabel)upControl.setAttribute("aria-label",oldUpLabel);}if(downControl){downControl.hidden=true;downControl.textContent=oldDownText;if(oldDownLabel)downControl.setAttribute("aria-label",oldDownLabel);}
      burstAudio?.destroy();replacementAudio?.destroy();renjiAirDash?.dispose();zeroAirDash?.dispose();xzAirDash?.dispose();gaaraAirDash?.dispose();nejiAirDash?.dispose();roleAirU?.dispose();renjiBisha?.dispose();zyBisha?.dispose();konanBisha?.dispose();chadBisha?.dispose();kenpachiBisha?.dispose();didalaBisha?.dispose();didalaBishaUp?.dispose();didalaBishaSuper?.dispose();karinBisha?.dispose();ikkakuBisha?.dispose();yinBisha?.dispose();uryuuBisha?.dispose();ulquiorraBisha?.dispose();zeroBisha?.dispose();ulquiorraDash?.dispose();uryuuDash?.dispose();jumpFx?.clear();jumpAudio?.destroy();dashControls?.dispose();dashFx?.clear();dashShadow?.clear();ichigoDashShadow?.clear();kenshinWalkShadow?.clear();diveShadow?.clear();dashShadowPainter?.dispose?.();dashAudio?.destroy();ghostStepFx?.clear();
      sai?.dispose();tenten?.dispose();shikamaru?.dispose();suigetsu?.dispose();itachi?.dispose();tsunate?.dispose();obito?.dispose();orihime?.dispose();uryuu?.dispose();yachiru?.dispose();kenpachi?.dispose();byakuya?.dispose();white2?.dispose();minato?.dispose();shishio?.dispose();madara?.dispose();nemu?.dispose();tsuchikage?.dispose();kimimaro?.dispose();jiraiya?.dispose();soifon?.dispose();rangiku?.dispose();yamamoto?.dispose();padipata?.dispose();temari?.dispose();yoruichi?.dispose();halibel?.dispose();hinata?.dispose();ino?.dispose();stake?.dispose();yin?.dispose();grimmjow?.dispose();wanjieVoice?.destroy();curseVoice?.destroy();candidateVoice?.destroy();kenshinAirMedia?.dispose();kenpachiHeavy?.dispose();kenpachiDirection?.dispose();ikkakuGround?.dispose();yinGround?.dispose();toushirouHeavy?.dispose();mayuriJ2Media?.dispose();karinGround?.dispose();ulquiorraGround?.dispose();chadJ4?.dispose();chadDownJ?.dispose();renjiDirection?.dispose();uryuuMedia?.dispose();sasukeHeavy?.dispose();zeroProjectileMedia?.dispose();neixuDirection?.dispose();sasukeDownJ?.dispose();xzJ5?.dispose();xzDownJStart?.dispose();xzAirJ?.dispose();ghostShadow.clear();moveReference.dispose();pauseController?.dispose();if(!returned)pauseAudio?.destroy();konVoice?.dispose({preserveTails:false});garraVoice?.dispose({preserveTails:false});
      if(pauseToggle)pauseToggle.hidden=true;
      controls.removeAttribute("data-training-paused");canvas.removeAttribute("data-practice-pause");
      resources.dispose();controls.hidden=true;if(super2)super2.hidden=true;if(skill2)skill2.hidden=true;if(up2){up2.hidden=true;if(candidate?.itachiUpU||candidate?.kenshinAir)up2.setAttribute("aria-label","二号向上，配合攻击");}guard.hidden=false;if(candidate?.konanDownJ||candidate?.kenshinAir||candidate?.toushirouDownU||candidate?.itachiDownJ||directionalAttackControls||yinGround||ikkakuGround||candidate?.karinDirections||sasukeDownJ||renjiDirection||chadDownJ||candidate?.ulquiorraGround||candidate?.uryuuDownJ||candidate?.zeroDirectionJ||neixuDirection||candidate?.zyDownJ||candidate?.id==="sasuke_xz"){guard.textContent="防";guard.setAttribute("aria-label","二号防御");}attack.hidden=true;if(assist)assist.hidden=true;if(assist2){assist2.hidden=true;assist2.textContent="援";assist2.setAttribute("aria-label","二号召唤援助");}
      if(oldLabel)canvas.setAttribute("aria-label",oldLabel);}};
    record(opening.receipt);draw();
    onBuilt();
    mapMusic=music.startMap(resources.bgm[2])?resources.bgm[2].url.split("/").at(-1).slice(0,-4):null;
    controls.hidden=false;if(super2){super2.hidden=!(candidate?.byakuyaAirBisha||candidate?.neixuBisha||zyBisha||zeroBisha||candidate?.xzAirBisha||candidate?.xzGroundBisha||candidate?.xzUpperBisha||candidate?.xzSuperBisha||renjiBisha||konanBisha||chadBisha||kenpachiBisha||uryuuBisha||ulquiorraBisha||candidate?.bisha||candidate?.didalaBisha||karinBisha||ikkakuBisha||yinBisha||toushirouHeavy||candidate?.kenshinBisha);if(candidate?.kenshinBisha){super2.textContent="必";super2.setAttribute("aria-label","二号必杀，向上加必杀为上必杀");}if(candidate?.didalaBisha||karinBisha||ikkakuBisha||yinBisha||toushirouHeavy){super2.textContent="必";super2.setAttribute("aria-label",candidate?.didalaBishaSuper?"二号必杀，向上加必杀为上必杀，向下加必杀为超必杀":candidate?.didalaBishaUp?"二号必杀，向上加必杀为上必杀":candidate?.karinUpperBisha?"二号必杀，向上加必杀为上必杀，向下加必杀为超必杀":(candidate?.ikkakuSuperBisha||candidate?.toushirouSuperBisha)?"二号必杀，向上加必杀为上必杀，向下加必杀为超必杀":candidate?.ikkakuUpperBisha?"二号必杀，向上加必杀为上必杀":"二号地面必杀");}}if(upControl){upControl.hidden=!(upJ||upU);if(upJ||upU)upControl.setAttribute("aria-label","一号向上，配合攻击或技能");}if(downControl){downControl.hidden=!(downJ||downU||candidate?.ichigoGuard);if(downJ||downU){downControl.textContent="↓";downControl.setAttribute("aria-label","一号向下，配合攻击或技能");}else if(candidate?.ichigoGuard){downControl.textContent="防";downControl.setAttribute("aria-label","一号防御（按住）");}}if(skill)skill.hidden=!(groundUPaint||airU);if(skill2)skill2.hidden=!p2Skill;if(up2)up2.hidden=!(candidate?.konanUpU||candidate?.konanUpJ||candidate?.itachiUpU||candidate?.toushirouUpU||directionalAttackControls&&(!candidate?.temariDownJ||candidate?.temariUpJ)||yinGround||ikkakuGround||candidate?.karinDirections||candidate?.zyUpJ||candidate?.kenpachiGround||candidate?.uryuuUpU||candidate?.xzUpJ||candidate?.xzUpU||candidate?.zeroDirectionJ||neixuDirection||candidate?.ulquiorraGround||chadDownJ||renjiDirection||sasukeDownJ&&candidate.upJ);if(up2&&(candidate?.itachiUpU||candidate?.konanUpU))up2.setAttribute("aria-label","二号向上，配合攻击或技能");guard.hidden=!candidate?.konanDownU&&!candidate?.konanDownJ&&!candidate?.toushirouDownU&&!candidate?.itachiDownJ&&!directionalAttackControls&&!yinGround&&!ikkakuGround&&!candidate?.karinDirections&&!candidate?.kenpachiLaunch&&!useNarutoGuard&&!sasukeDownJ&&!renjiDirection&&!chadDownJ&&!candidate?.zeroDirectionJ&&!neixuDirection&&!candidate?.ulquiorraGround&&!candidate?.uryuuDownJ&&!candidate?.zyDownJ&&candidate?.id!=="sasuke_xz";if(candidate?.id==="sasuke_xz"){guard.textContent="↓";guard.setAttribute("aria-label",candidate?.xzDownJStart?"二号向下，配合攻击/技能或跳跃下屋顶":candidate?.xzDownU?"二号向下，配合技能或跳跃下屋顶":"二号向下，配合跳跃下屋顶");}else if(candidate?.itachiDownJ){guard.textContent="↓";guard.setAttribute("aria-label","二号向下，配合攻击或技能");}else if(candidate?.toushirouGuardFx){guard.textContent="↓";guard.setAttribute("aria-label","二号防御，配合攻击、技能或必杀");}else if(candidate?.konanDownU||candidate?.konanDownJ||candidate?.toushirouDownU||directionalAttackControls||yinGround||ikkakuGround||candidate?.karinDirections||candidate?.kenpachiLaunch||sasukeDownJ||renjiDirection||chadDownJ||candidate?.ulquiorraGround||candidate?.uryuuDownJ||candidate?.zeroDirectionJ||candidate?.zyDownJ){guard.textContent="↓";guard.setAttribute("aria-label",p2Skill?"二号向下，配合攻击或技能":"二号向下，配合攻击");}attack.hidden=false;if(assist)assist.hidden=!(bisha?.bankai?.burst||konPainter||sai||tenten||shikamaru||suigetsu||itachi||tsunate||obito||orihime||uryuu||yachiru||grimmjow||yin||stake||ino||hinata||halibel||yoruichi||temari||padipata||yamamoto||rangiku||soifon||jiraiya||kimimaro||tsuchikage||nemu||madara||byakuya||white2||minato||shishio||kenpachi);if(assist2){assist2.hidden=!(garraPainter||burstAudio);if(burstAudio){assist2.textContent="援";assist2.setAttribute("aria-label","二号召唤援助或受击爆气 O");}}
    if(candidate?.kenshinAir){
      for(const [button,label,direction] of [[up2,"↑","上"],[guard,"↓","下"]])if(button){
        button.hidden=false;button.textContent=label;button.setAttribute("aria-label","二号向"+direction+"，地面配合攻击，空中配合冲刺发动鬼步");
      }
    }
    if(pauseToggle){pauseToggle.hidden=false;canvas.dataset.practicePause="training";}
    canvas.setAttribute("aria-label","BVN 3.3 原版练习对战");
    const generation=publishStockEvidenceGeneration(window,"bvnStockTrainingFightEvidence",()=>freeze({
      generation,
      scope:"signed-mode40-native-training",mode:40,...(thirdJ?{thirdJ:thirdJ.witness()}:{}),...(downJ?{downJ:downJ.witness()}:{}),...(upJ?{upJ:upJ.witness()}:{}),...(downU?{downU:downU.witness()}:{}),...(upU?{upU:upU.witness()}:{}),...(airU?{airU:airU.witness()}:{}),combatAdmission:!returned,returnedToTitle:returned,phase:returned?"returned":sceneTransfer.phase,
      ...(sai?{sai:state.sai}:{}),...(tenten?{tenten:state.tenten}:{}),...(shikamaru?{shikamaru:state.shikamaru}:{}),...(suigetsu?{suigetsu:state.suigetsu}:{}),...(itachi?{itachi:state.itachi}:{}),...(tsunate?{tsunate:state.tsunate}:{}),...(obito?{obito:state.obito}:{}),...(orihime?{orihime:state.orihime}:{}),...(uryuu?{uryuu:state.uryuu}:{}),...(yachiru?{yachiru:state.yachiru}:{}),...(kenpachi?{kenpachi:state.kenpachi}:{}),...(byakuya?{byakuya:state.byakuya}:{}),...(white2?{white2:state.white2}:{}),...(minato?{minato:state.minato}:{}),...(shishio?{shishio:state.shishio}:{}),...(madara?{madara:state.madara}:{}),...(nemu?{nemu:state.nemu}:{}),...(tsuchikage?{tsuchikage:state.tsuchikage}:{}),...(kimimaro?{kimimaro:state.kimimaro}:{}),...(jiraiya?{jiraiya:state.jiraiya}:{}),...(soifon?{soifon:state.soifon}:{}),...(rangiku?{rangiku:state.rangiku}:{}),...(yamamoto?{yamamoto:state.yamamoto}:{}),...(padipata?{padipata:state.padipata}:{}),...(temari?{temari:state.temari}:{}),...(yoruichi?{yoruichi:state.yoruichi}:{}),...(halibel?{halibel:state.halibel}:{}),...(hinata?{hinata:state.hinata}:{}),...(ino?{ino:state.ino}:{}),...(stake?{stake:state.stake}:{}),...(yin?{yin:state.yin}:{}),...(grimmjow?{grimmjow:state.grimmjow}:{}),transfer:freeze({sourceFrame:26,actionEnabled:true}),mapId:resources.map.scene,mapMusic,hud,
      ...(groundDash?{groundDash:freeze({seat:groundDash.seat,airOnly:groundDash.airOnly===true,fx:dashFx?.read()??null,shadow:dashShadow?.read()??null})}:{}),
      ...(sequentialAssists?{assistPolicy:state.assistPolicy}:{}),
      ...(konPainter?{kon:konPaint}:{}),...(garraPainter?{garra:garraPaint}:{}),
      ...(pauseController?{pause:freeze({open:menu?.state.visible===true,focus:menu?.state.focus??null,
        arrowFrame:menu?.state.arrowFrame??null,menuTick:menu?.state.tick??0,paint:pausePaint,events:freeze(pauseEvents.slice()),
        titleConfirm:freeze({open:menu?.state.titleConfirmVisible===true,focus:menu?.state.titleConfirmFocus??null,
          tweenProgress:menu?.state.titleConfirmTweenProgress??null,paint:confirmPaint})})}:{}),
      rows:freeze(rows.slice())}));
    document.addEventListener("visibilitychange",sync,{signal:lifecycle.signal});
    sync();
    return true;
  }
  return freeze({script,open,unlock:music.unlock,dispose(){
    if(disposed)return;disposed=true;active?.dispose();music.dispose();
    hudPack.dispose();ichigoFx.dispose();narutoFx.dispose();pause?.dispose();assistHud?.dispose();configuredDash?.dispose();narutoJumpPack?.dispose();ichigoJ3?.dispose();ichigoDownJ?.dispose();ichigoUpJ?.dispose();ichigoDownU?.dispose();ichigoUpU?.dispose();ichigoAirJ?.dispose();ichigoAirU?.dispose();ichigoBisha?.dispose();
  }});
}
