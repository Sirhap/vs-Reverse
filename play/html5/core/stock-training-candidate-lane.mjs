import {ownsKenshinWankai,ownsKenshinBdz,stepTrainingKenshinWankai,advanceTrainingKenshinWankai,stepTrainingKenshinBdz,sampleKenshinBdzJ,beginKenshinBdzHurt,drawKenshinWankai} from "./stock-training-kenshin-wankai.mjs";
import {enterKenshinBisha,stepKenshinBisha,ownsKenshinBisha,sampleKenshinBisha,kenshinBishaPack,reservesKenshinSuperBisha} from "./stock-kenshin-neutral-bisha.mjs";
import {isOriginalKenshinNeutralBisha} from "./original-stock-kenshin.mjs";
import {enterKonanAirU,stepKonanAirU,isKonanAirU,sampleKonanAirU} from "./stock-konan-air-u.mjs";
import {enterKonanAirJ,stepKonanAirJ,isKonanAirJ,sampleKonanAirJ} from "./stock-konan-air-j.mjs";
import {enterKenshinThrow1,stepKenshinThrow1,ownsKenshinThrow1,sampleKenshinThrow1,enterKenshinThrow2,stepKenshinThrow2,ownsKenshinThrow2,sampleKenshinThrow2} from "./stock-kenshin-throw.mjs";
import {stepKenshinUpU,ownsKenshinUpU,sampleKenshinUpU} from "./stock-kenshin-up-u.mjs";
import {stepKonanGroundDash,isKonanGroundDashReceipt} from "./stock-ground-dash.mjs";
import {isYinGroundDashReceipt,isYinAirDashReceipt,interruptYinGroundDash} from "./stock-ground-dash.mjs";
import {enterIchigoNeixuDash,stepIchigoNeixuDash,isStockIchigoNeixuDash,isStockIchigoNeixuDashReceipt,endNeixuDash} from "./stock-ichigo-neixu-dash.mjs";
import {interruptIkkakuAirDash,interruptIkkakuGroundDash,isIkkakuGroundDashReceipt} from "./stock-ground-dash.mjs";
import {stepNeixuWanKai,advanceNeixuWanKai,stepNeixuNext,sampleNeixuNextJ,beginNeixuNextHurt} from "./stock-ichigo-neixu-wankai.mjs";
import {isNeixuGuard,hasNeixuGuardGrant,stepNeixuGuard,clearNeixuGuard,sampleNeixuGuard,resolveNeixuGuard} from "./stock-ichigo-neixu-guard.mjs";
import {enterNeixuBisha,stepNeixuBisha,ownsNeixuBisha,moveNeixuBisha,sampleNeixuSuperFinish,fireNeixuBishaChild,stepNeixuBishaChild,sampleNeixuBishaChild} from "./stock-ichigo-neixu-bisha.mjs";
import {enterSasukeZySuperBisha,stepSasukeZySuperBisha,ownsSasukeZySuperBisha,spawnSasukeZyKirin,stepSasukeZyKirin,sampleSasukeZyKirin} from "./stock-sasuke-zy-super-bisha.mjs";
import {enterSasukeZyBisha,stepSasukeZyBisha,ownsSasukeZyBisha,sampleSasukeZyBisha} from "./stock-sasuke-zy-bisha.mjs";
import {stepTrainingNeixuAir,sampleNeixuAir} from "./stock-ichigo-neixu-air.mjs";
import {cursedFloorThrows as zyThrows} from "./stock-sasuke-zy-throws.mjs";
import {enterSasukeXzSuperBisha,stepSasukeXzSuperBisha,isSasukeXzSuperBisha,sampleSasukeXzSuperBisha} from "./stock-sasuke-xz-super-bisha.mjs";
import {uryuuGuard,clearUryuuGuard} from "./stock-uryuu-defense.mjs";
import {enterSasukeZyUpU,stepSasukeZyUpU,fireSasukeZyUpU,advanceSasukeZyUpUChild,sampleSasukeZyUpUChild,hitSasukeZyUpUChild,sasukeZyUpUGrant} from "./stock-sasuke-zy-up-u.mjs";
import {enterKenpachiSuper,stepKenpachiSuper,sampleKenpachiSuper,isKenpachiSuper} from "./stock-kenpachi-super.mjs";
import {enterKenpachiGroundBisha,stepKenpachiGroundBisha,isKenpachiGroundBishaClock,sampleKenpachiGroundBisha} from './stock-kenpachi-ground-bisha.mjs';
import {uryuuBishaPack,enterUryuuBisha,stepUryuuBisha,resumeUryuuBisha,isUryuuBishaClock,sampleUryuuBisha} from "./stock-uryuu-bisha.mjs";
import {enterNeixuGroundProjectile,stepNeixuGroundProjectile,sampleNeixuGroundProjectileRoot,fireNeixuAirShot,fireNeixuSuperShot,fireNeixuShot,advanceNeixuShot,sampleNeixuShot,hitNeixuShot} from "./stock-ichigo-neixu-ground-projectiles.mjs";
import {enterNeixuDownU,stepNeixuDownU,sampleNeixuDownU} from "./stock-ichigo-neixu-down-u.mjs";
import {enterNeixuDirection,stepNeixuDirection,sampleNeixuDirection} from "./stock-ichigo-neixu-direction-j.mjs";
import {enterUryuuThrow1,enterUryuuThrow2,stepUryuuThrow1,stepUryuuThrow2,readUryuuThrow1Hit,readUryuuThrow2Hit,isUryuuThrowClock} from "./stock-uryuu-throws.mjs";
import {createZeroNeixuIdle,pollNeixuGrantedSlash,stepTrainingZeroWanKai,advanceTrainingZeroWanKai,sampleZeroNeixuJ} from "./stock-training-zero-wankai.mjs";
import {enterIchigoZeroDash,stepIchigoZeroDash,isStockIchigoZeroDash,isStockIchigoZeroDashReceipt,hasZeroGroundDashBishaGrant,endZeroGroundDash} from "./stock-ichigo-zero-dash.mjs";
import {enterSasukeXzUpperBisha,stepSasukeXzUpperBisha,spawnSasukeXzUpperBishaChild,stepSasukeXzUpperBishaChild,sampleSasukeXzUpperBishaChild,isSasukeXzUpperBisha,isSasukeXzUpperBishaChild} from "./stock-sasuke-xz-upper-bisha.mjs";
import {enterSasukeXzThrow1,stepSasukeXzThrow1,sampleSasukeXzThrow1,enterSasukeXzThrow2,stepSasukeXzThrow2,sampleSasukeXzThrow2} from "./stock-sasuke-xz-throws.mjs";
import {stepSasukeXzGuard,resolveSasukeXzGuard,hasSasukeXzGuardGrant,hasCursedSasukeRecoveryGrant,clearSasukeXzGuard} from "./stock-sasuke-xz-guard.mjs";
import {enterSasukeXzGroundBisha,stepSasukeXzGroundBisha,spawnSasukeXzGroundBishaChild,stepSasukeXzGroundBishaChild,sampleSasukeXzGroundBishaChild,isSasukeXzGroundBisha,isSasukeXzGroundBishaChild} from "./stock-sasuke-xz-ground-bisha.mjs";
import {isOriginalStockNarutoReplacement} from "./original-stock-naruto-replacement.mjs";
import {startStockNarutoReplacement,stepStockNarutoReplacement,ownsStockNarutoReplacement,stockNarutoReplacementDone} from "./stock-naruto-replacement.mjs";
import {enterZeroGroundBisha,stepZeroGroundBisha,sampleZeroGroundBisha,isZeroGroundBishaClock,acceptZeroGroundBishaHit} from "./stock-ichigo-zero-ground-bisha.mjs";
import {enterZeroUpperBisha,stepZeroUpperBisha,sampleZeroUpperBisha,isZeroUpperBishaClock} from "./stock-ichigo-zero-upper-bisha.mjs";
import {enterZeroThrow,stepZeroThrow,readZeroThrowHit} from "./stock-ichigo-zero-throws.mjs";
import {enterUryuuAir,stepUryuuAir,resumeUryuuAir,isUryuuAirCounterTarget,beginUryuuAirCounter,stepUryuuAirCounter} from "./stock-uryuu-air.mjs";
import {enterUryuuDownU,stepUryuuDownU,advanceUryuuRainPair} from "./stock-uryuu-rain.mjs";
import {enterUryuuUpU,stepUryuuUpU,sampleUryuuUpU,enterUryuuGroundU,stepUryuuGroundU,enterUryuuUpJ,stepUryuuUpJ,sampleUryuuUpJ,enterUryuuDownJ,stepUryuuDownJ,sampleUryuuDownJ} from "./stock-uryuu-ground.mjs";
import {isUlquiorraAirCounterTarget,beginUlquiorraAirCounter,stepUlquiorraAirCounter,resumeUlquiorraAirCounter} from "./stock-ulquiorra-air-counter.mjs";
import {enterUlquiorraAirU,stepUlquiorraAirU,sampleUlquiorraAirU} from "./stock-ulquiorra-air-u.mjs";
import {enterUlquiorraAirJ,stepUlquiorraAirJ,sampleUlquiorraAirJ} from "./stock-ulquiorra-air-j.mjs";
import {isUryuuDash,stepUryuuDash,endUryuuDash} from "./stock-uryuu-dash.mjs";
import {stepTrainingUlquiorraDash,isStockUlquiorraDash,isStockUlquiorraDashReceipt,cancelUlquiorraDash} from "./stock-ulquiorra-dash.mjs";
import {stepTrainingUlquiorraWanKai,advanceTrainingUlquiorraWanKai} from "./stock-training-ulquiorra-wankai.mjs";
import {sampleUlquiorraGuirenJ,createUlquiorraGuirenIdle} from "./stock-ulquiorra-guiren-entry.mjs";
import {stepUlquiorraDefense,readIchigoJAgainstUlquiorraGuard,resolveUlquiorraDefense,leaveUlquiorraDefense} from "./stock-ulquiorra-defense.mjs";
import {enterUlquiorraSuperBisha,stepUlquiorraSuperBisha,sampleUlquiorraSuperBisha,isUlquiorraSuperBishaClock} from "./stock-ulquiorra-super-bisha.mjs";
import {enterUlquiorraAirBisha,stepUlquiorraAirBisha,sampleUlquiorraAirBisha,isUlquiorraAirBishaClock} from "./stock-ulquiorra-air-bisha.mjs";
import {enterUlquiorraUpperBisha,stepUlquiorraUpperBisha,sampleUlquiorraUpperBisha,isUlquiorraUpperBishaClock} from "./stock-ulquiorra-upper-bisha.mjs";
import {enterUlquiorraThrow1,enterUlquiorraThrow2,stepUlquiorraThrow1,stepUlquiorraThrow2,readUlquiorraThrow1Hit,readUlquiorraThrow2Hit,isUlquiorraThrowClock} from "./stock-ulquiorra-throws.mjs";
import {enterUlquiorraNeutralBisha,stepUlquiorraNeutralBisha,sampleUlquiorraNeutralBisha,isUlquiorraNeutralBishaClock} from "./stock-ulquiorra-neutral-bisha.mjs";
import {enterUlquiorraGround,stepUlquiorraGround,sampleUlquiorraGround,hasUlquiorraDirectionGrant} from "./stock-ulquiorra-ground.mjs";
import {stepZeroAirDash,isZeroAirDashReceipt} from "./stock-ground-dash.mjs";
import {enterZeroAirJ,stepZeroAirJ,readZeroAirJHitVO,resumeZeroAirJ,isZeroAirCounterTarget,beginZeroAirCounter,stepZeroAirCounter} from "./stock-ichigo-zero-air-j.mjs";
import {enterZeroDownU,stepZeroDownU,readZeroDownUHitVO} from "./stock-ichigo-zero-down-u.mjs";
import {hasZeroProjectileGrant,enterZeroGroundProjectile,stepZeroGroundProjectile,fireZeroGroundProjectile,advanceZeroShot,sampleZeroShot,hitZeroShot} from "./stock-ichigo-zero-ground-projectiles.mjs";
import {enterIchigoZeroDirectionJ,stepIchigoZeroDirectionJ,readIchigoZeroDirectionJHitVO} from "./stock-ichigo-zero-direction-j.mjs";
import {enterChadSuperBisha,stepChadSuperBisha,isChadSuperBishaClock,sampleChadSuperBisha} from "./stock-chad-super-bisha.mjs";
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {enterChadUpperBisha,stepChadUpperBisha,isChadUpperBishaClock,sampleChadUpperBisha} from "./stock-chad-upper-bisha.mjs";
import {enterChadNeutralBisha,stepChadNeutralBisha,isChadNeutralBishaClock,spawnChadNeutralBisha,stepChadNeutralProjectile,sampleChadNeutralProjectile,hitChadNeutralProjectile} from "./stock-chad-neutral-bisha.mjs";
import {enterChadAir,stepChadAir,readChadAirHitVO,resumeChadAir,isChadAirCounterTarget,beginChadAirCounter,stepChadAirCounter} from "./stock-chad-air.mjs";
import {startStockEnergyBurst,stepStockEnergyBurst,ownsStockEnergyBurst,readStockEnergyBurstHit} from "./stock-energy-burst.mjs";
import {prepareRenjiGuardRoofDrop,stepRenjiGuard,isRenjiGuardLive,resolveRenjiGuard,isRenjiBlockContact} from "./stock-renji-guard.mjs";
import {enterRenjiSuperBisha,stepRenjiSuperBisha,readRenjiSuperBishaHit} from "./stock-renji-super-bisha.mjs";
import {enterRenjiUpperBisha,stepRenjiUpperBisha,stepRenjiUpperBishaAttackers,sampleRenjiUpperBishaAttacker} from "./stock-renji-upper-bisha.mjs";
import {enterRenjiGroundBisha,stepRenjiGroundBisha,readRenjiGroundBishaHit} from "./stock-renji-ground-bisha.mjs";
import {stepRenjiAirDash,stepRenjiGroundDash,isRenjiDashReceipt,endRenjiDashOnBisha} from "./stock-renji-air-dash.mjs";
import {enterChadThrow1,stepChadThrow1,readChadThrow1Hit,enterChadThrow2,stepChadThrow2,readChadThrow2Hit} from "./stock-chad-throw1.mjs";
import {enterRenjiThrow1,stepRenjiThrow1,readRenjiThrow1Hit,enterRenjiThrow2,stepRenjiThrow2,readRenjiThrow2Hit} from "./stock-renji-throw1.mjs";
import {beginStockAssistOrdinaryVictim,stepStockAssistOrdinaryVictim} from "./stock-assist-ordinary-hurt.mjs";
import {enterRenjiAir,stepRenjiAir,readRenjiAirHitVO,resumeRenjiAir,isRenjiAirCounterTarget,beginRenjiAirCounter,stepRenjiAirCounter} from "./stock-renji-air.mjs";
import {stepChadGroundDash,isChadDashReceipt,interruptChadDash,isKarinGroundDashReceipt} from "./stock-ground-dash.mjs";
import {stepChadDefense,leaveChadDefense,readIchigoJAgainstChadGuard,resolveChadDefense} from "./stock-chad-defense.mjs";
import {readChadGroundGrant} from "./stock-chad-ground-grants.mjs";
import {enterChadDownU,stepChadDownU,readChadDownUHitVO} from "./stock-chad-down-u.mjs";
import {enterChadGroundU,stepChadGroundU,readChadGroundUHitVO} from "./stock-chad-ground-u.mjs";
import {enterChadUpJ,stepChadUpJ,readChadUpJHitVO,enterChadUpU,stepChadUpU,readChadUpUHitVO} from "./stock-chad-up-j.mjs";
import {enterChadDownJ,stepChadDownJ,readChadDownJHitVO} from "./stock-chad-down-j.mjs";
import {isOwnSasukeGuardEntry,stepSasukeOwnGuard,resolveOwnSasukeGuard,hasSasukeOwnGuardGrant,clearSasukeOwnGuard} from "./stock-sasuke-own-guard.mjs";
import {stepTrainingSasukeSuper,tickSasukeSuperCutIn,tickTrainingSasukeFire} from "./stock-training-sasuke-super.mjs";
import {sampleSasukeSuper,acceptSasukeSuperHit,sampleSasukeSuperFire} from "./stock-sasuke-super-branch.mjs";
import {ownsTrainingSasukeCurse,stepTrainingSasukeCurse,tickTrainingSasukeCurseCutIn} from "./stock-training-sasuke-curse.mjs";
import {enterSasukeUpBisha,stepSasukeUpBisha,sampleSasukeUpBisha,isSasukeUpBishaClock} from "./stock-sasuke-up-bisha.mjs";
import {enterRenjiDownU,stepRenjiDownU,stepRenjiDownUAttackers,sampleRenjiDownUAttacker} from "./stock-renji-down-u.mjs";
import {enterRenjiGroundU,stepRenjiGroundU,readRenjiGroundUHitVO} from "./stock-renji-ground-u.mjs";
import {enterRenjiDirectionJ,stepRenjiDirectionJ,readRenjiDirectionJHitVO} from "./stock-renji-direction-j.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {beginStockTeamCandidateGroundKo} from "./stock-normal-j-ko.mjs";
import {enterSasukeZyDash,stepSasukeZyDash,isStockSasukeZyDash,isStockSasukeZyDashReceipt} from "./stock-sasuke-zy-dash.mjs";
import {enterObitoDash,stepObitoDash} from "./stock-obito-dash.mjs";
import {didalaThrowPack,pollDidalaThrow,sampleDidalaThrow} from "./stock-didala-throws.mjs";
import {enterDidalaBisha,stepDidalaBisha,isDidalaBishaClock,sampleDidalaBishaContact} from "./stock-didala-bisha.mjs";
import {enterDidalaBishaUp,stepDidalaBishaUp,isDidalaBishaUpClock,sampleDidalaBishaUp,recordDidalaBishaUpHit} from "./stock-didala-bisha-up.mjs";
import {enterDidalaBishaSuper,stepDidalaBishaSuper,isDidalaBishaSuperClock,sampleDidalaBishaSuper,recordDidalaBishaSuperHit} from "./stock-didala-bisha-super.mjs";
import {stepDidalaAirDash} from "./stock-didala-air-dash.mjs";
import {enterDidalaDash,stepDidalaDash} from "./stock-didala-dash.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
import * as byakuyaTrainingProfile from "./stock-training-byakuya.mjs";
import {enterMayuriFirstJ,stepMayuriFirstJ,readMayuriFirstJHitVO,readMayuriSecondJHitVO,readMayuriThirdJHitVO,readMayuriDownJHitVO} from "./stock-mayuri-first-j.mjs";
import {enterUlquiorraFirstJ,stepUlquiorraFirstJ,readUlquiorraFirstJHitVO,readUlquiorraChainHitVO} from "./stock-ulquiorra-first-j.mjs";
import {enterSoifonFirstJ,stepSoifonFirstJ,readSoifonFirstJHitVO} from "./stock-soifon-first-j.mjs";
import {enterSasukeZyGroundU,stepSasukeZyGroundU,fireSasukeZyGroundU,advanceSasukeZyBullet,sampleSasukeZyBullet,hitSasukeZyBullet} from "./stock-sasuke-zy-ground-u.mjs";
import {enterSasukeZyDownU,stepSasukeZyDownU,readSasukeZyDownUHitVO} from "./stock-sasuke-zy-down-u.mjs";
import {enterSasukeZyUpJ,stepSasukeZyUpJ,readSasukeZyUpJHitVO} from "./stock-sasuke-zy-up-j.mjs";
import {enterSasukeZyDownJ,stepSasukeZyDownJ,readSasukeZyDownJHitVO} from "./stock-sasuke-zy-down-j.mjs";
import {isSasukeZyChainClock,enterSasukeZyFirstJ,stepSasukeZyFirstJ,readSasukeZyFirstJHitVO,readSasukeZyChainHitVO} from "./stock-sasuke-zy-first-j.mjs";
import {enterKakashiSwFirstJ,stepKakashiSwFirstJ,readKakashiSwFirstJHitVO} from "./stock-kakashi-sw-first-j.mjs";
import {enterByakuyaWanjieFirstJ,stepByakuyaWanjieFirstJ,readByakuyaWanjieFirstJHitVO} from "./stock-byakuya-wanjie-first-j.mjs";
import {stepKenpachiGuard,resolveKenpachiGuard,hasKenpachiGuardGrant,leaveKenpachiGuard} from "./stock-kenpachi-guard.mjs";
import {enterKenpachiVariant,stepKenpachiVariant,sampleKenpachiVariant,hasKenpachiVariantLandingAttackGrant,hasKenpachiCounterGrant,triggerKenpachiCounter} from "./stock-kenpachi-u-variants.mjs";
import {tickKenpachiThrow,sampleKenpachiThrow} from "./stock-kenpachi-throws.mjs";
import {tickKenpachiAir,sampleKenpachiAir} from "./stock-kenpachi-air.mjs";
import {enterKenpachiGround,stepKenpachiGround,sampleKenpachiGround} from "./stock-kenpachi-ground.mjs";
import {enterKenpachiFirstJ,stepKenpachiFirstJ,readKenpachiFirstJHitVO,readKenpachiChainHitVO} from "./stock-kenpachi-first-j.mjs";
import {enterAizenFirstJ,stepAizenFirstJ,readAizenFirstJHitVO} from "./stock-aizen-first-j.mjs";
import {didalaAirPack,stepDidalaAir,sampleDidalaAir} from "./stock-didala-air.mjs";
import {stepDidalaBombs,collideDidalaBomb} from "./stock-didala-bombs.mjs";
import {enterDidalaGroundU,readDidalaDownUHitVO,enterDidalaFirstJ,stepDidalaFirstJ,readDidalaFirstJHitVO,readDidalaChainHitVO,hasDidalaGroundChainGrant,enterDidalaDirectionJ,readDidalaDirectionJHitVO} from "./stock-didala-first-j.mjs";
import {stepDidalaDefense,leaveDidalaDefense,hasDidalaDefenseGrant,readIchigoJAgainstDidalaGuard,resolveDidalaDefense} from "./stock-didala-defense.mjs";
import {enterGrimmjowFirstJ,stepGrimmjowFirstJ,readGrimmjowFirstJHitVO} from "./stock-grimmjow-first-j.mjs";
import * as ikkakuTrainingProfile from "./stock-training-ikkaku.mjs";
import {ownsTrainingToushirouWanjie,stepTrainingToushirouWankai,advanceTrainingToushirouWankai} from "./stock-training-toushirou-wankai.mjs";
import * as toushirouTrainingProfile from "./stock-training-toushirou.mjs";
import {enterToushirouWanjieFirstJ,stepToushirouWanjieFirstJ,readToushirouWanjieFirstJHitVO} from "./stock-toushirou-wanjie-first-j.mjs";
import * as yinTrainingProfile from "./stock-training-yin.mjs";
import {enterOrihimeFirstJ,stepOrihimeFirstJ,readOrihimeFirstJHitVO} from "./stock-orihime-first-j.mjs";
import {enterNarutoYwFirstJ,stepNarutoYwFirstJ,readNarutoYwFirstJHitVO} from "./stock-naruto-yw-first-j.mjs";
import {enterObitoFirstJ,stepObitoFirstJ,readObitoFirstJHitVO} from "./stock-obito-first-j.mjs";
import {enterRenjiFirstJ,stepRenjiFirstJ,readRenjiFirstJHitVO,readRenjiJ23HitVO} from "./stock-renji-first-j.mjs";
import {enterIchigoWanjieFirstJ,stepIchigoWanjieFirstJ,readIchigoWanjieFirstJHitVO} from "./stock-ichigo-wanjie-first-j.mjs";
import {enterIchigoXuhuaHalfFirstJ,stepIchigoXuhuaHalfFirstJ,readIchigoXuhuaHalfFirstJHitVO} from "./stock-ichigo-xuhua-half-first-j.mjs";
import {enterIchigoNeixuFirstJ,stepIchigoNeixuFirstJ,readIchigoNeixuFirstJHitVO,readIchigoNeixuChainHitVO} from "./stock-ichigo-neixu-first-j.mjs";
import {isFirstGhostActive} from "./stock-first-ghost-step.mjs";
import {stepKenshinAir,sampleKenshinAir} from "./stock-kenshin-air.mjs";
import {isKenshinDefenseEntry,stepKenshinDefense,clearKenshinDefense,readIchigoJAgainstKenshinDefense,resolveKenshinDefense} from "./stock-kenshin-defense.mjs";
import {enterKenshinFirstJ,stepKenshinFirstJ,readKenshinFirstJHitVO,hasKenshinJ3UpUGrant} from "./stock-kenshin-first-j.mjs";
import {enterChadFirstJ,stepChadFirstJ,readChadFirstJHitVO,readChadJ234HitVO} from "./stock-chad-first-j.mjs";
import {enterUryuuFirstJ,stepUryuuFirstJ} from "./stock-uryuu-first-j.mjs";
import {advanceUryuuTrainingArrows} from "./stock-uryuu-training-arrow.mjs";
import {enterIchigoZeroFirstJ,stepIchigoZeroFirstJ,readIchigoZeroFirstJHitVO,readIchigoZeroChainHitVO} from "./stock-ichigo-zero-first-j.mjs";
import {enterMadaraFirstJ,stepMadaraFirstJ,readMadaraFirstJHitVO} from "./stock-madara-first-j.mjs";
import {stepKonanDefense,leaveKonanDefense,readIchigoJAgainstKonanGuard,resolveKonanDefense,isKonanDefenseEntry} from "./stock-konan-defense.mjs";
import {fireKonanUpperBisha,stepKonanUpperBishaChild,followKonanUpperBishaChild,sampleKonanUpperBishaChild,hitKonanUpperBishaChild} from "./stock-konan-up-bisha-child.mjs";
import {stepKonanBisha,ownsKonanBisha,sampleKonanBisha,konanBishaPack,konanBishaEnded,retireKonanBisha} from "./stock-konan-bisha.mjs";
import {isKonanThrow,pollKonanThrow,sampleKonanThrow} from "./stock-konan-throws.mjs";
import {enterKonanFirstJ,stepKonanFirstJ,hasKonanUpJJumpGrant,readKonanFirstJHitVO,readKonanSecondJHitVO,readKonanThirdJHitVO,readKonanDownJHitVO,readKonanDownFollowHitVO,readKonanUpJHitVO,readKonanGroundUHitVO} from "./stock-konan-first-j.mjs";
import {fireKonanDownU,stepKonanDownUChild,sampleKonanDownUChild,hitKonanDownUChild} from "./stock-konan-down-u-child.mjs";
import {fireKonanUpU,stepKonanUpUChild,sampleKonanUpUChild,hitKonanUpUChild} from "./stock-konan-up-u-child.mjs";
import {enterPainFirstJ,stepPainFirstJ,readPainFirstJHitVO} from "./stock-pain-first-j.mjs";
import {enterSasukeXzUpJ,stepSasukeXzUpJ,spawnSasukeXzUpJChild,stepSasukeXzUpJChild,sampleSasukeXzUpJChild,isSasukeXzUpJChild} from "./stock-sasuke-xz-up-j.mjs";
import {enterSasukeXzDownJEnd,stepSasukeXzDownJEnd,spawnSasukeXzDownJEndChild,stepSasukeXzDownJEndChild,sampleSasukeXzDownJEndChild,isSasukeXzDownJEndChild} from "./stock-sasuke-xz-down-j-end.mjs";
import {enterSasukeXzDownJStart,stepSasukeXzDownJStart,sampleSasukeXzDownJStart} from "./stock-sasuke-xz-down-j-start.mjs";
import {enterSasukeXzDownU,stepSasukeXzDownU,sampleSasukeXzDownU} from "./stock-sasuke-xz-down-u.mjs";
import {enterSasukeXzUpU,stepSasukeXzUpU,spawnSasukeXzUpUChild,stepSasukeXzUpUChild,sampleSasukeXzUpUChild,isSasukeXzUpUChild} from "./stock-sasuke-xz-up-u.mjs";
import {enterSasukeXzGroundU,stepSasukeXzGroundU,spawnSasukeXzGroundUChild,stepSasukeXzGroundUChild,sampleSasukeXzGroundUChild,isStockSasukeXzGroundUChild} from "./stock-sasuke-xz-ground-u.mjs";
import {enterSasukeXzAirBisha,stepSasukeXzAirBisha,sampleSasukeXzAirBisha,isStockSasukeXzAirBisha,resumeSasukeXzAirBisha} from "./stock-sasuke-xz-air-bisha.mjs";
import {enterSasukeXzAirU,stepSasukeXzAirU,sampleSasukeXzAirU} from "./stock-sasuke-xz-air-u.mjs";
import {enterSasukeXzAirJ,stepSasukeXzAirJ,resumeSasukeXzAirJ,sampleSasukeXzAirJ,beginSasukeXzAirJCounter,stepSasukeXzAirJCounter} from "./stock-sasuke-xz-air-j.mjs";
import {enterJiraiyaFirstJ,stepJiraiyaFirstJ,readJiraiyaFirstJHitVO} from "./stock-jiraiya-first-j.mjs";
import {enterOrochimaruFirstJ,stepOrochimaruFirstJ,readOrochimaruFirstJHitVO} from "./stock-orochimaru-first-j.mjs";
import {isSasukeType9GuardEntry,isTrainingIchigoGuardEntry,stepTrainingIchigoGuard,resolveTrainingIchigoGuard} from "./stock-sasuke-type9-guard.mjs";
import {readStockGuardBody} from "./stock-guard.mjs";
import {enterSasukeAirU,stepSasukeAirU,readSasukeAirUGeometry,readSasukeAirUHit} from "./stock-sasuke-air-u.mjs";
import {enterSasukeAirJ,stepSasukeAirJ,readSasukeAirJGeometry,readSasukeAirJHit} from "./stock-sasuke-air-j.mjs";
import {enterSasukeDownU,stepSasukeDownU,readSasukeDownUGeometry,readSasukeDownUHit} from "./stock-sasuke-down-u.mjs";
import {enterSasukeUpU,stepSasukeUpU,readSasukeUpUGeometry,readSasukeUpUHit} from "./stock-sasuke-up-u.mjs";
import {enterSasukeGroundU,stepSasukeGroundU,readSasukeGroundUGeometry,readSasukeGroundUHit} from "./stock-sasuke-ground-u.mjs";
import {stepStockJumpPhysics,createStockJump} from "./stock-jump.mjs";
import {createJumpPreviewState,stepJumpPreview,resumeJumpAfterDash,resumeJumpFromAction,hasJumpLandingAttack,consumeKakashiAirStrikeGrant,consumeKakashiLandingAttack,consumeKonanLandingAttack,retireKonanAirMovementReceipt} from "./jump-preview-state.mjs";
import {enterSasukeUpJ,stepSasukeUpJ,readSasukeUpJGeometry,readSasukeUpJHit} from "./stock-sasuke-up-j.mjs";
import {enterSasukeDownJ,stepSasukeDownJ,readSasukeDownJGeometry,readSasukeDownJHit} from "./stock-sasuke-down-j.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim,releaseNarutoZhao3HurtResume,appendStockHurtDamage} from "./stock-naruto-zhao3-victim.mjs";
import {stepSasukeXzJ5Attackers,sampleSasukeXzJ5Attacker} from "./stock-sasuke-xz-j5-attacker.mjs";
import * as itachiTrainingProfile from "./stock-training-itachi.mjs";
import {stockJAllowsCatch} from "./stock-j-action.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
import {enterSasukeThrow1,stepSasukeThrow1,sampleSasukeThrow1Hit,enterSasukeThrow2,stepSasukeThrow2,sampleSasukeThrow2Hit} from "./stock-sasuke-throws.mjs";
import {beginSasukeXzJ4Hurt,stepSasukeXzJ4Hurt,ownsStockSasukeRenjiHurt} from "./stock-sasuke-xz-j4-hurt.mjs";
import {enterNarutoXianrenFirstJ,stepNarutoXianrenFirstJ,readNarutoXianrenFirstJHitVO} from "./stock-naruto-xianren-first-j.mjs";
import * as juggoTrainingProfile from "./stock-training-juggo.mjs";
import {stockContactEffectFreezeFrames,stockLastContactEffectFreezeFrames,stockOrdinaryBodyEffectSample} from "./stock-hit-effect-freeze.mjs";
import {enterSasukeXzFirstJ,stepSasukeXzFirstJ,readSasukeXzFirstJHitVO,readSasukeXzChainHitVO,readSasukeXzJ4HitVO} from "./stock-sasuke-xz-first-j.mjs";
import {stepKenshinFloorDash,isKenshinFloorDashReceipt,stepGaaraAirDash,isGaaraAirDashReceipt,stepNejiAirDash,isNejiAirDashReceipt,stepKenshinAirDash,isKenshinAirDashReceipt,stepKenpachiDash,isKenpachiDashReceipt,stepSasukeXzAirDash,isSasukeXzAirDashReceipt,stepSasukeAirDash,isSasukeAirDashReceipt,hasSasukeGroundDashBishaGrant,stopSasukeGroundDashForBisha} from "./stock-ground-dash.mjs";
import {getOriginalStockFootstepBuffers} from "./original-stock-footsteps.mjs";
// Signed ordinary-form candidate practice receiver: source neutral walk/jump/J1.
// No invented AI, later combo or guard. Mode12 may separately admit a signed
// ordinary ground fatal contact for its actual team-owned candidate instance.
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {enterStockSakuraJ1,stepStockSakuraJ1,readStockSakuraJ1Hit} from "./stock-sakura-j1.mjs";
import {stepKakashiAirJ,isKakashiAirJ,sampleKakashiAirJ,recordKakashiAirJHit} from "./stock-kakashi-air-j.mjs";
import {enterKakashiFirstJ,stepKakashiFirstJ,readKakashiFirstJHitVO} from "./stock-kakashi-first-j.mjs";
import {enterNejiFirstJ,stepNejiFirstJ,readNejiFirstJHitVO} from "./stock-neji-first-j.mjs";
import * as karinTrainingProfile from "./stock-training-karin.mjs";
import {enterGaaraFirstJ,stepGaaraFirstJ,readGaaraFirstJHitVO} from "./stock-gaara-first-j.mjs";
import {isOriginalGaaraAirUImpact} from "./stock-gaara-air-u-media.mjs";
import {enterGaaraAirU,stepGaaraAirU,isGaaraAirU,sampleGaaraAirU} from "./stock-gaara-air-u.mjs";
import {enterNejiAirU,stepNejiAirU,isNejiAirU,sampleNejiAirU} from "./stock-neji-air-u.mjs";
import {enterNejiAirJ,stepNejiAirJ,isNejiAirJ,sampleNejiAirJ,markNejiAirJVictim,retireNejiAirJVictim} from "./stock-neji-air-j.mjs";
import {enterGaaraAirJ,stepGaaraAirJ,isGaaraAirJ,sampleGaaraAirJ,markGaaraAirJVictim,retireGaaraAirJVictim} from "./stock-gaara-air-j.mjs";
import {sampleGaaraAirCounter,beginGaaraAirCounter,stepGaaraAirDashHurt,releaseGaaraAirDashHurtResume,sampleNejiAirCounter,beginNejiAirCounter,stepNejiAirDashHurt,releaseNejiAirDashHurtResume,sampleKonanAirCounter,beginKonanAirCounter,stepKonanAirHurt,releaseKonanAirHurtResume} from "./stock-gaara-air-dash-hurt.mjs";
import {enterRooftopRivalFirstJ,stepRooftopRivalFirstJ,readRooftopRivalFirstJHitVO} from "./stock-rooftop-rival-first-j.mjs";
import {temariTrainingProfile} from "./stock-training-temari.mjs";
import {enterLeeFirstJ,stepLeeFirstJ,readLeeFirstJHitVO} from "./stock-lee-first-j.mjs";
import {enterSasukeFirstJ,stepSasukeFirstJ,readSasukeFirstJGeometry,readSasukeFirstJHit} from "./stock-sasuke-first-j.mjs";
import {readStockFirstJFrame,readStockFirstJHitVO} from "./stock-first-j.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {stockSecondJWorldRect,stockSecondJIntersection} from "./stock-second-j.mjs";
import {resolveStockVillageBodyPush,resolveStockForestBodyPush,resolveStockKenshinBdzBodyPush} from "./stock-body-push.mjs";
import {applyLocalStockHurt,createLocalStockActor,makeLocalStockStep} from "./local-duel-actors.mjs";
import {advanceStockWalkPosition,createStockWalk} from "./stock-walk.mjs";
import {XIANSHI_STAGE,resolveStagePosition} from "./xianshi-stage.mjs";
import {enterSasukeGroundBisha,stepSasukeGroundBisha,sampleSasukeGroundBishaHit,isSasukeGroundBishaClock} from "./stock-sasuke-ground-bisha.mjs";
const F=Object.freeze;
const kenArt=(e,g)=>g==="super-opening"?e?.kenpachiSuperOpen:g==="super-hit"?e?.kenpachiSuperHit:g==="upper-bisha"?e?.kenpachiUpperBisha:e?.kenpachiNeutralBisha;
export function advanceTrainingSasukeCutIn(entry,battle,{animation}){
 const ks=battle.p2;
 const swordForm=advanceTrainingKenshinWankai(entry,battle,animation);if(swordForm)return swordForm;
 if(ownsKonanBisha(entry,ks)&&ks.konanBisha.casterOnly){
  const p2=stepKonanBisha(entry,ks,{}, {mode:40,animation,worldRan:false});
  const focus=ks.konanBisha.kind==="super"?stepStockSingleFocus(battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera),ks):battle.camera;
  return {...battle,p2,camera:focus,outerTick:battle.outerTick+1,animation:false,contacts:F([])};
 }
 if(ownsKenshinBisha(entry,ks)&&ks.kenshinBisha.casterOnly){const n=stepKenshinBisha(entry,ks,battle.p1,{animation,worldRan:false,stage:battle.stage});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...ks,...n,qi:ks.qi,kenshinBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};}
 const iceForm=advanceTrainingToushirouWankai(entry,battle,animation);if(iceForm)return iceForm;
 const roleCutIn=profiles[entry?.id]?.ground?.neutralCasterOnly?.(entry,battle,animation);if(roleCutIn)return roleCutIn;
 const sz=battle.p2.zySuperBisha;
 if(sz?.casterOnly&&ownsSasukeZySuperBisha(entry?.zySuperBisha,sz)){
  const n=stepSasukeZySuperBisha(entry.zySuperBisha,sz,{animation,worldRan:false}),cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,zySuperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null},camera:stepStockSingleFocus(cam,battle.p2)};
 }
 const zy=battle.p2.zyBisha,zp=zy?.kind==="ground"?entry?.zyGroundBisha:entry?.zyUpperBisha;
 if(zy?.casterOnly&&ownsSasukeZyBisha(zp,zy)){
  const n=stepSasukeZyBisha(zp,zy,{animation,worldRan:false,target:battle.p1});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,zyBisha:n,gravityEnabled:n.isApplyG,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const kb=battle.p2.kenpachiBisha,kp=kenArt(entry,kb?.group);
 if(kb?.casterOnly&&(isKenpachiSuper(entry,kb)||isKenpachiGroundBishaClock(kp,kb))){const n=isKenpachiSuper(entry,kb)?stepKenpachiSuper(entry,kb,{animation,worldRan:false}):stepKenpachiGroundBisha(kp,kb,{animation,worldRan:false});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,kenpachiBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};}
 const uryuu=battle.p2.uryuuBisha,pack=uryuuBishaPack(entry,uryuu?.kind);
 if(uryuu?.casterOnly&&isUryuuBishaClock(pack,uryuu)){const n=stepUryuuBisha(pack,uryuu,battle.p1,{animation,worldRan:false});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,active:"uryuu-bisha",uryuuBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};}


 const wNext=advanceNeixuWanKai(entry,battle,animation);if(wNext)return wNext;
 const nb=battle.p2.neixuBisha,ne=entry?.id==="ichigo_zero"?entry.zeroNeixu:entry,np=nb?.kind==="super"?ne?.neixuSuperBisha:ne?.neixuBisha;
 if(nb?.casterOnly&&ownsNeixuBisha(np,nb)){const n=stepNeixuBisha(np,nb,animation);return {...battle,...(nb.focusOne?{camera:stepStockSingleFocus(battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera),battle.p2)}:{}),outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,neixuBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};}
 const w=advanceTrainingZeroWanKai(entry,battle,animation);if(w)return w;
 const replacement=battle.p2.narutoReplacement;
 if(replacement?.hold>0&&ownsStockNarutoReplacement(entry?.narutoReplacement,replacement)){
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,narutoReplacement:stepStockNarutoReplacement(entry.narutoReplacement,replacement,{effectAnimation:animation})}};
 }
 const zg=battle.p2.zeroGroundBisha;if(zg?.casterOnly&&isZeroGroundBishaClock(entry?.zeroGroundBisha,zg)){
  const n=stepZeroGroundBisha(entry.zeroGroundBisha,zg,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,zeroGroundBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const zero=battle.p2.zeroUpperBisha;if(zero?.casterOnly&&isZeroUpperBishaClock(entry?.zeroUpperBisha,zero)){
  const n=stepZeroUpperBisha(entry.zeroUpperBisha,zero,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,zeroUpperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const guiren=advanceTrainingUlquiorraWanKai(entry,battle,animation);if(guiren)return guiren;
 const ux=battle.p2.ulquiorraSuperBisha;if(ux?.casterOnly&&isUlquiorraSuperBishaClock(entry?.ulquiorraSuperBisha,ux)){
  const n=stepUlquiorraSuperBisha(entry.ulquiorraSuperBisha,ux,{animation,worldRan:false}),cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,ulquiorraSuperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null},camera:stepStockSingleFocus(cam,battle.p2)};
 }
 const ua=battle.p2.ulquiorraAirBisha;if(ua?.casterOnly&&isUlquiorraAirBishaClock(entry?.ulquiorraAirBisha,ua)){
  const n=stepUlquiorraAirBisha(entry.ulquiorraAirBisha,ua,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,ulquiorraAirBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const uu=battle.p2.ulquiorraUpperBisha;if(uu?.casterOnly&&isUlquiorraUpperBishaClock(entry?.ulquiorraUpperBisha,uu)){
  const n=stepUlquiorraUpperBisha(entry.ulquiorraUpperBisha,uu,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,ulquiorraUpperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const us=battle.p2.ulquiorraNeutralBisha;if(us?.casterOnly&&isUlquiorraNeutralBishaClock(entry?.ulquiorraNeutralBisha,us)){
  const n=stepUlquiorraNeutralBisha(entry.ulquiorraNeutralBisha,us,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,ulquiorraNeutralBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const xzUpper=battle.p2.xzUpperBisha;if(xzUpper?.casterOnly&&isSasukeXzUpperBisha(entry?.xzUpperBisha,xzUpper)){
  const n=stepSasukeXzUpperBisha(entry.xzUpperBisha,xzUpper,{animation,worldRan:false,target:battle.p1});
  // F978 endBisha and addAttacker occur in the same caster callback.
  const spawn=spawnSasukeXzUpperBishaChild(entry.xzUpperBisha,n,battle.tick),shots=spawn?F([...(battle.p2.xzUpperBishaShots??[]),spawn]):battle.p2.xzUpperBishaShots;
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,xzUpperBisha:n,xzUpperBishaShots:shots,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const xzGround=battle.p2.xzGroundBisha;if(xzGround?.casterOnly&&isSasukeXzGroundBisha(entry?.xzGroundBisha,xzGround)){
  const n=stepSasukeXzGroundBisha(entry.xzGroundBisha,xzGround,{animation,worldRan:false,target:battle.p1});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,xzGroundBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const xz=battle.p2.xzAirBisha;if(xz?.casterOnly&&isStockSasukeXzAirBisha(entry?.xzAirBisha,xz)){
  const n=stepSasukeXzAirBisha(entry.xzAirBisha,xz,{animation,worldRan:false});
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,xzAirBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const xzSuper=battle.p2.xzSuperBisha;if(xzSuper?.casterOnly&&isSasukeXzSuperBisha(entry?.xzSuperBisha,xzSuper)){
  const n=stepSasukeXzSuperBisha(entry.xzSuperBisha,xzSuper,{animation,worldRan:false}),cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,xzSuperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null},camera:stepStockSingleFocus(cam,battle.p2)};
 }
 const superMove=battle.p2.chadSuperBisha;if(superMove?.casterOnly&&isChadSuperBishaClock(entry?.chadSuperBisha,superMove)){
  const n=stepChadSuperBisha(entry.chadSuperBisha,superMove,{animation,worldRan:false}),cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,chadSuperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null},camera:stepStockSingleFocus(cam,battle.p2)};
 }
 const u=battle.p2.chadUpperBisha;if(u?.casterOnly&&isChadUpperBishaClock(entry?.chadUpperBisha,u)){
  const n=stepChadUpperBisha(entry.chadUpperBisha,u,{animation,worldRan:false});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,chadUpperBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const c=battle.p2.chadNeutralBisha;if(c?.casterOnly&&isChadNeutralBishaClock(entry?.chadNeutralBisha,c)){
  const n=stepChadNeutralBisha(entry.chadNeutralBisha,c,{animation,worldRan:false});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,chadNeutralBisha:n,cachedBodyFrame:n.frame}};
 }
 const ds=battle.p2.didalaBishaSuper;if(ds?.casterOnly&&isDidalaBishaSuperClock(entry?.didalaBishaSuper,ds)){
  const n=stepDidalaBishaSuper(entry.didalaBishaSuper,ds,{animation,worldRan:false}),cam=battle.camera.zoom===3.5?battle.camera:beginStockSingleFocus(battle.camera);
  return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,didalaBishaSuper:n,active:"didala-bisha-super",cachedBodyFrame:null},camera:stepStockSingleFocus(cam,battle.p2)};
 }
 const du=battle.p2.didalaBishaUp;if(du?.casterOnly&&isDidalaBishaUpClock(du)){
  const n=stepDidalaBishaUp(entry.didalaBishaUp,du,{animation,worldRan:false});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,didalaBishaUp:n,active:"didala-bisha-up",cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const db=battle.p2.didalaBisha;if(db?.casterOnly&&isDidalaBishaClock(entry?.didalaBisha,db)){
  const n=stepDidalaBisha(entry.didalaBisha,db,{animation,worldRan:false,constrainedX:battle.p2.x});return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...battle.p2,...n,qi:battle.p2.qi,didalaBisha:n,active:"didala-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null}};
 }
 const superCast=tickSasukeSuperCutIn(entry,battle,animation);if(superCast)return superCast;
 const curse=tickTrainingSasukeCurseCutIn(entry,battle,animation);if(curse)return curse;
 const a=battle.p2,s=a.sasukeBisha;
 if(a.active!=="sasuke-bisha"||!s?.casterOnly)return null;
 const upper=isSasukeUpBishaClock(entry?.upBisha,s);
 if(!upper&&!isSasukeGroundBishaClock(entry?.bisha,s))return null;
 const n=upper?stepSasukeUpBisha(entry.upBisha,s,{animation,worldRan:false}):stepSasukeGroundBisha(entry.bisha,s,{animation,worldRan:false});
 return {...battle,outerTick:battle.outerTick+1,animation:false,contacts:F([]),p2:{...a,...n,qi:a.qi,sasukeBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null,steelBody:n.steel}};
}
const base=makeLocalStockStep({capabilities:{p1:["walk","jump","ground-j1"],p2:["walk","jump"]}});
const flat=r=>r?{x:r.left,y:r.top,width:r.right-r.left,height:r.bottom-r.top}:null;
// Pack provenance comes first. The profile table is also the stage-two allowlist.
export const isTrainingCandidateEntry=entry=>isOriginalArcadeCandidateEntry(entry,"sasuke")||isOriginalArcadeCandidateEntry(entry,"sakura")||
 isOriginalArcadeSecondFighter(entry)&&entry.id!=="sasuke"&&entry.id!=="sakura"&&Object.hasOwn(profiles,entry.id);
// Only an admitted original training entry can expose its role-specific directional controls.
export const hasTrainingGroundSkills=entry=>isTrainingCandidateEntry(entry)&&!!profiles[entry.id]?.ground?.skills?.(entry,40);
export const hasTrainingGroundDirections=entry=>isTrainingCandidateEntry(entry)&&!!profiles[entry.id]?.ground?.directions(entry,40);
export function trainingCandidate(resources){
 const entry=resources?.p2?.candidate??resources?.p2?.stageTwo;
 return resources?.mode===40&&isTrainingCandidateEntry(entry)?entry:null;
}
const xzJPack=(entry,label)=>label==="砍5"?entry.j5:label==="砍4"?entry.j4:label==="砍1"?entry.firstJ:entry.chain;
function candidateJArt(entry,a){
 if(entry.id==="madara"&&entry.madaraJ4&&a.actionLabel==="砍4")return entry.madaraJ4;
 if(entry.id==="madara"&&entry.madaraJ3&&a.actionLabel==="砍3")return entry.madaraJ3;
 if(entry.id==="madara"&&entry.madaraJ2&&a.actionLabel==="砍2")return entry.madaraJ2;
 if(entry.id==="kenshin"&&entry.kenshinDownU&&a.actionLabel==="招2")return entry.kenshinDownU;
 if(entry.id==="kenshin"&&entry.kenshinGroundU&&a.actionLabel==="招1")return entry.kenshinGroundU;
 if(entry.id==="kenshin"&&entry.kenshinUpJ&&a.actionLabel==="砍技2")return entry.kenshinUpJ;
 if(entry.id==="kenshin"&&entry.kenshinDownJ&&["砍技1","砍技12"].includes(a.actionLabel))return entry.kenshinDownJ;
 if(entry.id==="kenshin"&&entry.kenshinChain&&a.actionLabel!=="砍1")return entry.kenshinChain;
 const id=entry.id,ground=profiles[id].ground;if(ground)return ground.chainArt(entry,a);
 if(id==="konan"&&a.actionLabel==="招3")return entry.konanUpU;
 if(id==="konan"&&a.actionLabel==="招2")return entry.konanDownU;
 if(id==="konan"&&a.actionLabel==="招1")return entry.konanGroundU;
 if(id==="konan"&&a.actionLabel==="砍技2")return entry.konanUpJ;
 if(id==="konan"&&a.actionLabel==="砍技12")return entry.konanDownFollow;
 if(id==="konan"&&a.actionLabel==="砍技1")return entry.konanDownJ;
 if(id==="konan"&&a.actionLabel==="砍3")return entry.konanJ3;
 if(id==="konan"&&a.actionLabel==="砍2")return entry.konanJ2;
 return id==="mayuri"&&a.actionLabel==="砍技1"&&entry.mayuriDownJ?entry.mayuriDownJ:id==="mayuri"&&a.actionLabel==="砍3"&&entry.mayuriJ3?entry.mayuriJ3:id==="mayuri"&&a.actionLabel==="砍2"&&entry.mayuriJ2?entry.mayuriJ2:id==="didala"&&a.actionLabel.startsWith("招")?entry.didalaGroundU:id==="didala"&&a.actionLabel.startsWith("砍技")&&entry.didalaDirectionJ?entry.didalaDirectionJ:id==="didala"&&a.actionLabel!=="砍1"&&entry.didalaChain?entry.didalaChain:id==="sasuke_xz"?xzJPack(entry,a.actionLabel):id==="sasuke_zy"&&a.actionLabel!=="砍1"&&entry.zyChain?entry.zyChain:id==="sasuke"&&a.actionLabel==="砍3"?entry.j3:id==="sasuke"&&a.actionLabel==="砍2"?entry.j2:id==="kenpachi"&&a.actionLabel!=="砍1"&&entry.kenpachiChain?entry.kenpachiChain:id==="ulquiorra"&&a.actionLabel!=="砍1"&&entry.ulquiorraChain?entry.ulquiorraChain:id==="chad"&&a.actionLabel!=="砍1"&&entry.chadChain?entry.chadChain:id==="renji"&&["砍2","砍3"].includes(a.actionLabel)?entry.renjiChain:id==="ichigo_neixu"&&a.actionLabel!=="砍1"&&entry.neixuChain?entry.neixuChain:id==="ichigo_zero"&&a.actionLabel!=="砍1"&&entry.zeroChain?entry.zeroChain:id==="uryuu"&&a.actionLabel==="砍2"&&entry.uryuuJ2?entry.uryuuJ2:id==="uryuu"&&["砍3","砍32"].includes(a.actionLabel)&&entry.uryuuJ3?entry.uryuuJ3:entry.firstJ;
}
export function drawTrainingCandidateActor(entry,ctx,a){
 if(!isTrainingCandidateEntry(entry))return false;
 if(ownsKenshinWankai(entry,a)||ownsKenshinBdz(entry,a))return drawKenshinWankai(entry,ctx,a);
 if(a.active==="guard"&&(a.id==="sasuke_xz"&&entry.xzGuardFx||a.id==="sasuke_zy"&&entry.zyDownU))return entry.reactions.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,0);
 if(a.active==="guard"&&a.id==="sasuke"&&isOwnSasukeGuardEntry(entry))return entry.ownGuard.draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing);
 if(a.active==="sasuke-super")return (a.frame<684?entry.superEntry:entry.superSuccess).draw(ctx,a.frame,a.renderX??a.x,a.renderY??a.y,a.facing,{steel:a.sasukeSuper.superSteel})||[686,687].includes(a.frame);
 if(a.active==="sasuke-transform"){
  if(ownsTrainingSasukeCurse(entry,a))return entry.curse.movement.draw(ctx,a.frame,a.x,a.y,a.facing,a.sasukeForm.childFrame);
  return a.id==="sasuke"&&entry.wankai.draw(ctx,a.frame,a.x,a.y,a.facing);
 }
 if(a.active==="toushirou-transform"&&entry.toushirouWankai){
   if(ownsTrainingToushirouWanjie(entry,a))return entry.toushirouWanjie.draw(ctx,a);
   return a.id==="toushirou"&&entry.toushirouWankai.draw(ctx,a.frame,a.x,a.y,a.facing);
 }
 if(ownsTrainingToushirouWanjie(entry,a))return drawTrainingCandidateActor(entry.toushirouWanjie,ctx,a);
 if(ownsTrainingSasukeCurse(entry,a))return drawTrainingCandidateActor(entry.curse,ctx,a);
 if(a.id!==entry.id)return false;
 const {id}=entry,x=a.renderX??a.x,y=a.renderY??a.y,child=a.frame===1?a.idleFrame:a.move?.evidence.childFrame??0;
 if(a.active==="neixu-wankai")return (id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuWanKai.draw(ctx,a.actorSymbol,a.frame,x,y,a.facing,Math.max(0,a.frame-1261));
 if(a.actorSymbol===1055){const e=id==="ichigo_neixu"?entry:entry.zeroNeixu;return ["neixu-next-j","neixu-next-hurt"].includes(a.active)?e.neixuNextCombat.draw(ctx,a.frame,x,y,a.facing):e.neixuWanKai.draw(ctx,1055,a.frame,x,y,a.facing,a.pose==="idle"?(a.idleFrame??1)-1:Math.max(0,(a.move?.evidence?.childFrame??1)-1));}
 if(isStockIchigoNeixuDash(a.neixuDash))return (id==="ichigo_neixu"?entry:entry.zeroNeixu).dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(isNeixuGuard(a))return (id==="ichigo_neixu"?entry:entry.zeroNeixu).reactions.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="neixu-bisha"&&a.actorSymbol===729)return (a.neixuBisha?.kind==="super"?(id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuSuperBisha:(id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuBisha).draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="neixu-air"&&a.actorSymbol===729)return (id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuAir.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="neixu-throw"&&a.actorSymbol===729)return (id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuThrows.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_neixu"&&a.active==="neixu-ground-projectile"&&entry.neixuGroundProjectiles)return entry.neixuGroundProjectiles.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_neixu"&&a.active==="neixu-down-u"&&entry.neixuDownU)return entry.neixuDownU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_neixu"&&a.active==="neixu-direction-j"&&entry.neixuDirectionJ)return entry.neixuDirectionJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-wankai"&&entry.zeroWanKai)return entry.zeroWanKai.draw(ctx,a.actorSymbol,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.actorSymbol===729&&entry.zeroNeixu)return (a.active==="neixu-ground-projectile"?entry.zeroNeixu.neixuGroundProjectiles:a.active==="neixu-down-u"?entry.zeroNeixu.neixuDownU:a.active==="neixu-direction-j"?entry.zeroNeixu.neixuDirectionJ:a.active==="zero-neixu-j"?(a.actionLabel==="砍1"?entry.zeroNeixu.firstJ:entry.zeroNeixu.neixuChain):a.active==="candidate-hurt"?entry.zeroNeixu.reactions:entry.zeroNeixu.movement).draw(ctx,a.frame,x,y,a.facing,child);

 if(id==="sasuke"&&a.active==="sasuke-bisha")return (isSasukeUpBishaClock(entry.upBisha,a.sasukeBisha)?entry.upBisha:entry.bisha).draw(ctx,a.frame,x,y,a.facing,{steel:a.steelBody});
 if(id==="sasuke"&&a.active==="sasuke-throw2")return entry.throw2.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke"&&a.active==="sasuke-throw1")return entry.throw1.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sakura")return entry.actor.draw(ctx,{frame:a.frame,child,x,y,facing:a.facing});
 if(id==="konan"&&a.active==="konan-air-u"&&isKonanAirU(entry.konanAirU,a.konanAirU))return entry.konanAirU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="kakashi"&&a.active==="kakashi-air-j"&&isKakashiAirJ(entry.kakashiAirJ,a.kakashiAirJ))return entry.kakashiAirJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="konan"&&a.active==="konan-air-j"&&isKonanAirJ(entry.konanAirJ,a.konanAirJ))return entry.konanAirJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="konan"&&a.active==="dash"&&isKonanGroundDashReceipt(entry.dash,a.konanDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="konan"&&isKonanDefenseEntry(entry)&&["konan-guard","konan-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="gaara"&&a.active==="dash"&&isGaaraAirDashReceipt(entry.dash,a.gaaraDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="neji"&&(a.active==="neji-air-j"&&isNejiAirJ(entry.nejiAir,a.nejiAirJ)||a.active==="neji-air-u"&&isNejiAirU(entry.nejiAir,a.nejiAirU)))return entry.nejiAir.draw(ctx,a.frame,x,y,a.facing);
 if(id==="neji"&&a.active==="dash"&&isNejiAirDashReceipt(entry.dash,a.nejiDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="gaara"&&(a.active==="gaara-air-u"&&isGaaraAirU(entry.gaaraAir,a.gaaraAirU)||a.active==="gaara-air-j"&&isGaaraAirJ(entry.gaaraAir,a.gaaraAirJ)))return entry.gaaraAir.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke"&&a.active==="dash"&&isSasukeAirDashReceipt(a.sasukeDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(a.active==="sasuke-air-u"&&id==="sasuke"&&entry.airU)return entry.airU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="sasuke-air-j"&&id==="sasuke"&&entry.airJ)return entry.airJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="dash"&&id==="sasuke_xz"&&isSasukeXzAirDashReceipt(a.xzAirDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(a.active==="xz-up-j"&&id==="sasuke_xz"&&entry.xzUpJ)return entry.xzUpJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-down-j-end"&&id==="sasuke_xz"&&entry.xzDownJEnd)return entry.xzDownJEnd.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-down-j-start"&&id==="sasuke_xz"&&entry.xzDownJStart)return entry.xzDownJStart.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-down-u"&&id==="sasuke_xz"&&entry.xzDownU)return entry.xzDownU.draw(ctx,a.frame,x,y,a.facing,a.xzDownU.childTick);
 if(a.active==="xz-up-u"&&id==="sasuke_xz"&&entry.xzUpU)return entry.xzUpU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-ground-u"&&id==="sasuke_xz"&&entry.xzGroundU)return entry.xzGroundU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-super-bisha"&&id==="sasuke_xz"&&entry.xzSuperBisha)return entry.xzSuperBisha.draw(ctx,a.frame,x,y,a.facing,a.xzSuperBisha.childTick);
 if(a.active==="xz-upper-bisha"&&id==="sasuke_xz"&&entry.xzUpperBisha){ctx.save();try{if(a.steelBody){ctx.shadowColor="#fff";ctx.shadowBlur=10;}return entry.xzUpperBisha.draw(ctx,a.frame,x,y,a.facing,a.xzUpperBisha.childTick);}finally{ctx.restore();}}
 if(a.active==="xz-throw1"&&id==="sasuke_xz"&&entry.xzThrow1)return entry.xzThrow1.draw(ctx,a.frame,x,y,a.facing,a.xzThrow1.childTick);
 if(a.active==="xz-throw2"&&id==="sasuke_xz"&&entry.xzThrow2)return entry.xzThrow2.draw(ctx,a.frame,x,y,a.facing,a.xzThrow2.childTick);
 if(a.active==="xz-ground-bisha"&&id==="sasuke_xz"&&entry.xzGroundBisha)return entry.xzGroundBisha.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-air-bisha"&&id==="sasuke_xz"&&entry.xzAirBisha)return entry.xzAirBisha.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="xz-air-u"&&id==="sasuke_xz"&&entry.xzAirU)return entry.xzAirU.draw(ctx,a.frame,x,y,a.facing,a.xzAirU.childTick);
 if(a.active==="xz-air-j"&&id==="sasuke_xz"&&entry.airJ)return entry.airJ.draw(ctx,a.frame,x,y,a.facing);
 if(["didala","obito"].includes(id)&&a.active==="candidate-dash")return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="renji"&&a.active==="renji-direction-j"&&entry.renjiDirection){
  ctx.save();try{if(a.steelBody){ctx.shadowColor="#fff";ctx.shadowBlur=10;}return entry.renjiDirection.draw(ctx,a.frame,x,y,a.facing);}finally{ctx.restore();}
 }
 if(id==="renji"&&a.active==="dash"&&isRenjiDashReceipt(a.renjiDashReceipt))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="renji"&&isRenjiGuardLive(a))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-super-bisha")return entry.renjiBisha.superAction.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-upper-bisha")return entry.renjiBisha.upper.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-ground-bisha")return entry.renjiBisha.action.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-throw")return (a.renjiThrow.throwKind===2?entry.renjiThrow2:entry.renjiThrow1).draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-air")return entry.renjiAir.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-down-u")return entry.renjiDownU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="renji"&&a.active==="renji-ground-u"&&entry.renjiU)return entry.renjiU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="dash"&&isChadDashReceipt(a.chadDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="kenshin"&&ownsKenshinBisha(entry,a))return kenshinBishaPack(entry,a.kenshinBisha).draw(ctx,a.frame,x,y,a.facing,a.kenshinBisha.childTick);
 if(id==="kenshin"&&ownsKenshinThrow2(entry.kenshinThrow2,a))return entry.kenshinThrow2.draw(ctx,a.frame,x,y,a.facing);
 if(id==="kenshin"&&ownsKenshinThrow1(entry.kenshinThrow1,a))return entry.kenshinThrow1.draw(ctx,a.frame,x,y,a.facing);
 if(id==="kenshin"&&ownsKenshinUpU(entry,a))return entry.kenshinUpU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="kenshin"&&["kenshin-guard","kenshin-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&["chad-guard","chad-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="uryuu"&&isUryuuDash(entry.dash,a))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="ulquiorra"&&isStockUlquiorraDash(a))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="ulquiorra"&&a.active==="ulquiorra-wankai")return (a.actorSymbol===814?entry.guiren.opening:entry.guiren.wankai).draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.actorSymbol===814)return (a.active==="guiren-j1"?entry.guiren.j1:a.active==="candidate-hurt"?entry.guiren.reactions:entry.guiren.movement).draw(ctx,a.frame,x,y,a.facing,child);
 if(id==="ulquiorra"&&a.active==="ulquiorra-throw")return (a.ulquiorraThrow.throwKind===2?entry.ulquiorraThrow2:entry.ulquiorraThrow1).draw(ctx,a.frame,x,y,a.facing);
 if(id==="uryuu"&&a.active==="uryuu-throw")return (a.uryuuThrow.throwKind===2?entry.uryuuThrow2:entry.uryuuThrow1).draw(ctx,a.frame,x,y,a.facing);
 if(id==="uryuu"&&["uryuu-guard","uryuu-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&["ulquiorra-guard","ulquiorra-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-super-bisha")return entry.ulquiorraSuperBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-air-u")return entry.ulquiorraAirU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-air-j")return entry.ulquiorraAirJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-air-bisha")return entry.ulquiorraAirBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-upper-bisha")return entry.ulquiorraUpperBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ulquiorra"&&a.active==="ulquiorra-neutral-bisha")return entry.ulquiorraNeutralBisha.draw(ctx,a.frame,x,y,a.facing);
 const drawn=profiles[id].ground?.draw?.(entry,ctx,a,x,y);if(drawn!==undefined)return drawn;
 if(id==="ulquiorra"&&a.active==="ulquiorra-ground")return entry.ulquiorraGround[a.ulquiorraGround.group].draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="chad-super-bisha"){ctx.save();try{if(a.steelBody&&!entry.energyBurst){ctx.shadowColor="#ff0";ctx.shadowBlur=10;}return entry.chadSuperBisha.draw(ctx,a.frame,x,y,a.facing,a.chadSuperBisha.childTick);}finally{ctx.restore();}}
 if(id==="chad"&&a.active==="chad-upper-bisha")return entry.chadUpperBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="chad-neutral-bisha")return entry.chadNeutralBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="chad-throw")return (a.chadThrow.throwKind===2?entry.chadThrow2:entry.chadThrow1).draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="chad-air")return entry.chadAir.draw(ctx,a.frame,x,y,a.facing,a.chadAir.childTick);
 if(id==="chad"&&a.active==="chad-down-u")return entry.chadDownU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="chad"&&a.active==="chad-ground-u"){ctx.save();try{if(a.steelBody){ctx.shadowColor="#fff";ctx.shadowBlur=10;}return entry.chadGroundU.draw(ctx,a.frame,x,y,a.facing,a.chadGroundU.childFrame);}finally{ctx.restore();}}
 if(id==="chad"&&(a.active==="chad-up-j"||a.active==="chad-up-u")){
  const q=a.chadUpU??a.chadUpJ,pack=a.chadUpU?entry.chadUpU:entry.chadUpJ;return (q.phase==="attack"?pack:entry.movement).draw(ctx,a.frame,x,y,a.facing,q.childFrame??0);
 }
 if(id==="chad"&&a.active==="chad-down-j"&&entry.chadDownJ)return entry.chadDownJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-ground-bisha"&&entry.zeroGroundBisha)return entry.zeroGroundBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-upper-bisha"&&entry.zeroUpperBisha)return entry.zeroUpperBisha.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-throw"&&entry.zeroThrows)return entry.zeroThrows.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="dash"&&(isZeroAirDashReceipt(a.zeroAirDash)||isStockIchigoZeroDash(a.zeroGroundDash)))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="ichigo_zero"&&a.active==="zero-air-j"&&entry.zeroAirJ)return entry.zeroAirJ.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-down-u"&&entry.zeroDownU)return entry.zeroDownU.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-ground-projectile"&&entry.zeroGroundProjectiles)return entry.zeroGroundProjectiles.draw(ctx,a.frame,x,y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-direction-j"&&entry.zeroDirectionJ)return entry.zeroDirectionJ.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="uryuu-bisha"&&entry.uryuuGroundBisha)return uryuuBishaPack(entry,a.uryuuBisha.kind).draw(ctx,a.frame,x,y,a.facing,a.uryuuBisha.childTick);
 if(a.active==="uryuu-air"&&entry.uryuuAirJ)return (a.uryuuAir.phase==="air-j"?entry.uryuuAirJ:entry.uryuuAirU).draw(ctx,a.frame,x,y,a.facing,a.uryuuAir.childTick);
 if(a.active==="uryuu-down-u"&&entry.uryuuDownU)return entry.uryuuDownU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="uryuu-down-j"&&entry.uryuuDownJ)return (a.uryuuDownJ.phase==="attack"?entry.uryuuDownJ:entry.movement).draw(ctx,a.frame,x,y,a.facing,a.uryuuDownJ.childFrame);
 if(a.active==="uryuu-up-j"&&entry.uryuuUpJ)return (a.uryuuUpJ.phase==="attack"?entry.uryuuUpJ:entry.movement).draw(ctx,a.frame,x,y,a.facing,a.uryuuUpJ.childFrame);
 if(a.active==="uryuu-up-u"&&entry.uryuuUpU)return entry.uryuuUpU.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="uryuu-ground-u"&&entry.uryuuGroundU)return entry.uryuuGroundU.draw(ctx,a.frame,x,y,a.facing,a.uryuuGroundU?.childTick??0);
 if(id==="sasuke_zy"&&a.active==="dash"&&isStockSasukeZyDash(a.zyDash))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="sasuke_zy"&&a.active==="zy-super-bisha")return entry.zySuperBisha.draw(ctx,a.frame,x,y,a.facing,a.frame-692);
 if(id==="sasuke_zy"&&a.active==="zy-bisha")return (a.zyBisha.kind==="ground"?entry.zyGroundBisha:entry.zyUpperBisha).draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-throw")return entry.zyThrows.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-down-j")return entry.zyDownJ?.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-up-j")return entry.zyUpJ?.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-down-u")return entry.zyDownU?.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-up-u")return entry.zyUpU?.draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-ground-u")return entry.zyGroundU?.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="kenpachi-throw"){const s=a.kenpachiThrow,p=s.kind===1?entry.kenpachiThrow1:entry.kenpachiThrow2;return p.draw(ctx,a.frame,x,y,a.facing,s.childTick);}
 if(a.active==='kenpachi-bisha'&&a.kenpachiBisha)return kenArt(entry,a.kenpachiBisha.group).draw(ctx,a.frame,x,y,a.facing,a.kenpachiBisha.childTick??Math.max(0,a.frame-673));
 if(a.active==="dash"&&id==="kenshin"&&(isKenshinAirDashReceipt(a.kenshinDash,entry)||isKenshinFloorDashReceipt(entry,a.kenshinFloorDash)))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(a.active==="dash"&&id==="kenpachi"&&isKenpachiDashReceipt(a.kenpachiDash,entry))return entry.dash.draw(ctx,{frame:a.frame,x,y,facing:a.facing});
 if(id==="didala"&&entry.didalaGuard&&["didala-guard","didala-guard-break"].includes(a.active))return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="didala-throw")return didalaThrowPack(entry,a.didalaThrow).draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="didala-air")return didalaAirPack(entry,a).draw(ctx,a.frame,x,y,a.facing);
 if(id==="didala"&&a.active==="didala-bisha-super"&&entry.didalaBishaSuper)return entry.didalaBishaSuper.draw(ctx,a.frame,x,y,a.facing,a.didalaBishaSuper?.childTick??0);
 if(id==="didala"&&a.active==="didala-bisha-up"&&entry.didalaBishaUp)return entry.didalaBishaUp.draw(ctx,a.frame,x,y,a.facing,0);
 if(id==="didala"&&a.active==="didala-bisha"&&entry.didalaBisha)return entry.didalaBisha.draw(ctx,a.frame,x,y,a.facing,0);
 if(id==="kenshin"&&isFirstGhostActive(a))return entry.movement.draw(ctx,a.frame,x,y,a.facing,Math.max(0,a.ghostChildFrame-1));
 if(id==="neji"&&isFirstGhostActive(a))return entry.movement.draw(ctx,a.frame,x,y,a.facing,a.ghostChildFrame);
 if(id==="konan"&&ownsKonanBisha(entry,a))return konanBishaPack(entry,a.konanBisha.kind,a.frame).draw(ctx,a.frame,x,y,a.facing,a.konanBisha.childTick??0);
 if(id==="konan"&&a.active==="konan-throw"&&isKonanThrow(entry.konanThrows,a.konanThrow))return entry.konanThrows.draw(ctx,a.frame,x,y,a.facing);
 if(id==="konan"&&isFirstGhostActive(a))return entry.movement.draw(ctx,a.frame,x,y,a.facing,0);
 if(a.active==="kenshin-air"&&a.kenshinAir)return entry.kenshinAir.draw(ctx,a.frame,x,y,a.facing,a.kenshinAir.childTick);
 if(a.active==="kenpachi-air"&&a.kenpachiAir){const p=a.kenpachiAir.group==="air-j"?entry.kenpachiAirJ:entry.kenpachiAirU;return p.draw(ctx,a.frame,x,y,a.facing,a.kenpachiAir.childTick);}
 if(a.active==="guard"&&id==="kenpachi"&&entry.kenpachiGuard)return entry.kenpachiGuard.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="kenpachi-variant"&&entry.kenpachiGround)return (a.kenpachiVariant.phase==="attack"?entry.kenpachiGround[a.kenpachiVariant.group]:entry.movement).draw(ctx,a.frame,x,y,a.facing,a.kenpachiVariant.childFrame??0);
 if(a.active==="kenpachi-ground"&&entry.kenpachiGround)return entry.kenpachiGround[a.kenpachiGround.group].draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="candidate-j")return candidateJArt(entry,a).draw(ctx,a.frame,x,y,a.facing,id==="gaara"?a.candidateJ.child:id==="uryuu"?a.candidateJ.childTick??0:0);
 if(id==="sasuke"&&ownsStockSasukeRenjiHurt(a)){
  if(a.active==="hurt")return entry.actor.draw(ctx,a.frame,x,y,a.facing);
  return entry.movement.draw(ctx,a.frame,a.active==="xz-hurt-fall"?Math.max(1,a.childFrame??1):0,x,y,a.facing);
 }
 if(a.active==="zhao3-fly"&&id==="lee"&&a.zhao3Victim?.lee)return entry.reactions.draw(ctx,a.frame,x,y,a.facing);
 if(a.active==="candidate-hurt")return (id==="sasuke"?entry.actor:entry.reactions).draw(ctx,a.frame,x,y,a.facing);
 if(id==="sasuke")return entry.movement.draw(ctx,a.frame,child,x,y,a.facing);
 if(id==="byakuya_wanjie")return entry.movement.draw(ctx,a.frame,x,y,a.facing,Math.max(0,child-1),a.petalTick??0);
 return entry.movement.draw(ctx,a.frame,x,y,a.facing,id==="neji"||id==="gaara"?child:Math.max(0,child-1));
}
export function candidateJAudio(entry){
 if(!isTrainingCandidateEntry(entry))return null;
 if(entry.id==="kakashi"&&entry.kakashiAirJ){
  const sound=entry.firstJ.sound(144);
  return {ids:[83,144],buffers:{83:sound,144:sound},segments:{83:{offset:0,duration:5286/44100}},
   cues:f=>f===144?[144]:[],action:a=>isKakashiAirJ(entry.kakashiAirJ,a.kakashiAirJ)&&a.kakashiAirJ.soundFrame===83?[83]:[]};
 }
 if(entry.id==="kenshin"){
  const buffers={160:entry.firstJ.sound(160)};
  if(entry.kenshinChain)for(const f of [175,195,198])buffers[f]=entry.kenshinChain.sound(f);
  if(entry.kenshinDownJ)for(const f of [222,223,234])buffers[f]=entry.kenshinDownJ.sound(f);
  if(entry.kenshinUpJ)for(const f of [287,289,298])buffers[f]=entry.kenshinUpJ.sound(f);
  if(entry.kenshinThrow2)for(const f of [493,494])buffers[f]=entry.kenshinThrow2.sound(f);
  if(entry.kenshinThrow1)for(const f of [475,476])buffers[f]=entry.kenshinThrow1.sound(f);
  if(entry.kenshinUpU)for(const f of [448,449])buffers[f]=entry.kenshinUpU.sound(f);
  const uCues=entry.kenshinGroundU?.sounds(316)??[];if(uCues.length===2){buffers[316262]=uCues[0];buffers[316263]=uCues[1];}
  const duCues=entry.kenshinDownU?.sounds(386)??[];if(duCues.length===2){buffers[386318]=duCues[0];buffers[38639]=duCues[1];}
  if(entry.kenshinAir)for(const f of [82,106,109,128])buffers[f]=entry.kenshinAir.sound(f);
  return {ids:Object.keys(buffers).map(Number),buffers,cues:f=>f===316&&uCues.length===2?[316262,316263]:f===386&&duCues.length===2?[386318,38639]:buffers[f]?[f]:[]};
 }
 if(["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu"].includes(entry.id)){
  const zero=entry.id==="ichigo_zero",dual=zero||entry.id==="ichigo_neixu",cue=zero?102:entry.id==="ichigo_xuhua_half"?152:entry.id==="ichigo_neixu"?178:149,footsteps=zero||entry.id==="ichigo_neixu"?[12,20]:[11,15];
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  const voice=pick=>entry.reactions.voice("hurt",{random:()=>pick});
  const chain=zero&&entry.zeroChain?[119,136,137]:[],neixu=entry.id==="ichigo_neixu"&&entry.neixuChain?[203,221,222]:[];
  return {ids:[cue,...chain,...neixu.map(f=>f+1000),201,202,203,204,...(dual?[205]:[])],buffers:{[cue]:entry.firstJ.sound(cue),...Object.fromEntries(chain.map(f=>[f,entry.zeroChain.sound(f)])),...Object.fromEntries(neixu.map(f=>[f+1000,entry.neixuChain.sound(f)])),201:steps[0],202:steps[1],203:steps[2],204:voice(0),...(dual?{205:voice(.9)}:{})},
    cues:f=>f===cue||chain.includes(f)?[f]:neixu.includes(f)?[f+1000]:[],move:a=>a.pose==="walk"&&(a.actorSymbol===1055?[11,15]:footsteps).includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:dual?[204,205]:204};
 }
 if(entry.id==="orochimaru"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[166,201,202,203],buffers:{166:entry.firstJ.sound(166),201:steps[0],202:steps[1],203:steps[2]},
    cues:f=>f===166?[166]:[],move:a=>a.pose==="walk"&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="kenpachi"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  const extra=entry.kenpachiChain?Object.fromEntries([155,176,178].map(f=>[f,entry.kenpachiChain.sound(f)])):{};
  if(entry.kenpachiThrow1)extra[495]=entry.kenpachiThrow1.sound(495);if(entry.kenpachiThrow2)for(const f of [517,519,524,545])extra[f]=entry.kenpachiThrow2.sound(f);
  const segments={},frameIds={};if(entry.kenpachiAirJ)extra[82]=entry.kenpachiAirJ.sound(82);if(entry.kenpachiAirU)for(const f of [101,103,117])extra[f]=entry.kenpachiAirU.sound(f);
  if(entry.kenpachiGround)for(const [g,fs] of [["up-j",[259,264]],["up-j-22",[291,294]],["down-j",[217,219]],["u",[336,338]],["down-u",[373]],["down-u-21",[409]],["up-u",[461,462]]])if(entry.kenpachiGround[g])for(const f of fs){const p=entry.kenpachiGround[g],ids=p.soundCues(f);frameIds[f]=ids;for(const cue of ids){extra[cue]=p.sound(cue);const seg=p.soundSegment(cue);if(seg)segments[cue]=seg;}}

  return {segments,ids:[138,201,202,203,204,...Object.keys(extra).map(Number)],buffers:{138:entry.firstJ.sound(138),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt"),...extra},
    cues:f=>frameIds[f]??(f===138||Object.hasOwn(extra,f)?[f]:[]),move:a=>a.pose==="walk"&&[12,16].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="byakuya_wanjie")return {ids:[156],buffers:{156:entry.firstJ.sound(156)},cues:f=>f===156?[156]:[]};
 if(entry.id==="kakashi_sw"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[145,149,201,202,203,204,205],buffers:{145:entry.firstJ.sound(145),149:entry.firstJ.sound(149),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt1"),205:entry.reactions.voice("hurt2")},
   cues:f=>[145,149].includes(f)?[f]:[],move:a=>a.pose==="walk"&&[12,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:[204,205]};
 }
 if(entry.id==="sasuke_zy"){const throws=entry.zyThrows?[461,462,485,487]:[],more=entry.zyChain?[152,153,182,183]:[],down=entry.zyDownJ?[253,256]:[],up=entry.zyUpJ?[213,217,221]:[],u=entry.zyDownU?[358]:[],g=entry.zyGroundU?[316,317]:[],wu=entry.zyUpU?[430,1007]:[],frames=[...(entry.dash?[20]:[]),...throws,133,134,...more,...down,...up,...u,...g,...wu];return {ids:[...frames,...(entry.zyDownU?["366a","366b"]:[]),204],buffers:{...(entry.dash?{20:entry.dash.audio}:{}),133:entry.firstJ.sound(133),134:entry.firstJ.sound(134),204:entry.reactions.voice("hurt1"),...Object.fromEntries(throws.map(f=>[f,entry.zyThrows.sound(f)])),...Object.fromEntries(more.map(f=>[f,entry.zyChain.sound(f)])),...Object.fromEntries(down.map(f=>[f,entry.zyDownJ.sound(f)])),...Object.fromEntries(up.map(f=>[f,entry.zyUpJ.sound(f)])),...Object.fromEntries(u.map(f=>[f,entry.zyDownU.sound(f)])),...Object.fromEntries(g.map(f=>[f,entry.zyGroundU.sound(f)])),...Object.fromEntries(wu.map(f=>[f,entry.zyUpU.sound(f)])),...(entry.zyDownU?{"366a":entry.zyDownU.sounds(366)[0],"366b":entry.zyDownU.sounds(366)[1]}:{})},cues:f=>entry.zyDownU&&f===366?["366a","366b"]:frames.includes(f)?[f]:[],hurtId:204};}
 if(entry.id==="soifon"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[376,201,202,203,204,205,206],buffers:{376:entry.firstJ.sound(376),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt1"),205:entry.reactions.voice("hurt2"),206:entry.reactions.voice("hurt3")},
   cues:f=>f===376?[376]:[],move:a=>a.pose==="walk"&&[13,16,20,24].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:[204,205,206]};
 }
 if(profiles[entry.id].ground)return profiles[entry.id].ground.audio(entry);
 if(entry.id==="ulquiorra"){const dir=entry.ulquiorraGround,extra=dir?Object.fromEntries([[184,"down-j"],[193,"down-j"],[197,"down-j"],[222,"up-j"],[259,"u"],[309,"down-u"],[319,"down-u"],[385,"up-u"]].map(([f,g])=>[f,dir[g].sound(f)])):{};const buffers={120:entry.firstJ.sound(120),...(entry.ulquiorraChain?{137:entry.ulquiorraChain.sound(137),152:entry.ulquiorraChain.sound(152)}:{}),...extra},ids=Object.keys(buffers).map(Number);return {ids,buffers,cues:f=>ids.includes(f)?[f]:[]};}
 if(entry.id==="mayuri"){
  const steps=getOriginalStockFootstepBuffers(entry.steps),third=entry.mayuriJ3?Object.fromEntries([74,43,83,65].map(id=>[id,entry.mayuriJ3.sound(id)])):{},down=entry.mayuriDownJ?Object.fromEntries([90,93].map(id=>[id,entry.mayuriDownJ.sound(id)])):{};
  return {signedClock:!!entry.mayuriJ2,ids:[147,...(entry.mayuriJ2?[169]:[]),...Object.keys(third).map(Number),...Object.keys(down).map(Number),201,202,203,204,205],buffers:{147:entry.firstJ.sound(147),...(entry.mayuriJ2?{169:entry.mayuriJ2.sound(169)}:{}),...third,...down,201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt1"),205:entry.reactions.voice("hurt2")},
   cues:f=>f===147||f===169&&entry.mayuriJ2?[f]:[...(entry.mayuriJ3?.soundCues(f)??[]),...(entry.mayuriDownJ?.soundCues(f)??[])],move:a=>a.pose==="walk"&&[14,22].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:[204,205]};
 }
 if(entry.id==="aizen")return {ids:[180,204],buffers:{180:entry.firstJ.sound(180),204:entry.reactions.voice("hurt")},cues:f=>f===180?[180]:[],hurtId:204};
 if(entry.id==="didala"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  const throws=entry.didalaThrow1?{416:entry.didalaThrow1.sound(416),4161:entry.didalaThrow1.sound(416,1),440:entry.didalaThrow2.sound(440),448:entry.didalaThrow2.sound(448)}:{};
  const air=entry.didalaAirJ?[82]:[],drop=entry.didalaAirU?[74,75]:[];
  const skill=entry.didalaGroundU?[302,304,339,343,355,381,382]:[];
  const frames=entry.didalaChain?[145,162,163,184,186]:[],direction=entry.didalaDirectionJ?[216,219,252,253,272]:[];
  return {ids:[30,128,201,202,203,204,...frames,...direction,...skill,...air,...drop,...Object.keys(throws).map(Number)],buffers:{...throws,...Object.fromEntries(drop.map(f=>[f,entry.didalaAirU.sound(f)])),...Object.fromEntries(air.map(f=>[f,entry.didalaAirJ.sound(f)])),...Object.fromEntries(skill.map(f=>[f,entry.didalaGroundU.sound(f)])),30:entry.dash.audio,128:entry.firstJ.sound(128),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt"),...Object.fromEntries(frames.map(f=>[f,entry.didalaChain.sound(f)])),...Object.fromEntries(direction.map(f=>[f,entry.didalaDirectionJ.sound(f)]))},
    cues:f=>f===99?drop:f===30||f===128||frames.includes(f)||direction.includes(f)||skill.includes(f)||air.includes(f)?[f]:[],move:a=>a.pose==="walk"&&[14,22].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="grimmjow"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[138,201,202,203,204,205],buffers:{138:entry.firstJ.sound(138),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt1"),205:entry.reactions.voice("hurt2")},
    cues:f=>f===138?[138]:[],move:a=>a.pose==="walk"&&a.footstepFrame===11?[201+Math.floor(Math.random()*3)]:[],hurtId:[204,205]};
 }
 if(entry.id==="toushirou_wanjie"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[154,201,202,203,204],buffers:{154:entry.firstJ.sound(154),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===154?[154]:[],move:a=>a.pose==="walk"&&[12].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="yin"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[153,201,202,203,204],buffers:{153:entry.firstJ.sound(153),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===153?[153]:[],move:a=>a.pose==="walk"&&[14,19].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="orihime"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[371,201,202,203,204],buffers:{371:entry.firstJ.sound(371),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===371?[371]:[],move:a=>a.pose==="walk"&&[13,21].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="naruto_yw"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[134,201,202,203,204],buffers:{134:entry.firstJ.sound(134),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===134?[134]:[],move:a=>a.pose==="walk"&&[18,22].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="obito"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[135,38,201,202,203],buffers:{135:entry.firstJ.sound(135),38:entry.dash.audio,201:steps[0],202:steps[1],203:steps[2]},
    cues:f=>f===135||f===38?[f]:[],move:a=>a.pose==="walk"&&[13,22].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="renji"){
  const steps=getOriginalStockFootstepBuffers(entry.steps),chain=entry.renjiChain?[154,175,176,182]:[],ids=[135,...chain];
  return {ids:[...ids,201,202,203,204],buffers:{135:entry.firstJ.sound(135),...Object.fromEntries(chain.map(f=>[f,entry.renjiChain.sound(f)])),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>ids.includes(f)?[f]:[],move:a=>a.pose==="walk"&&[12,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="chad"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  const extra=entry.chadChain?[181,201,225,2251]:[];
  return {ids:[165,201,202,203,204,...extra.map(f=>f+3000)],buffers:{165:entry.firstJ.sound(165),...Object.fromEntries(extra.map(f=>[f+3000,entry.chadChain.sound(f)])),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===165?[165]:f===225&&extra.length?[3225,5251]:extra.includes(f)?[f+3000]:[],move:a=>a.pose==="walk"&&[16,24].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="uryuu"){const steps=getOriginalStockFootstepBuffers(entry.steps);return {ids:[149,...(entry.uryuuJ2?[173,180]:[]),...(entry.uryuuJ3?[209,214]:[]),...(entry.uryuuUpU?[294,299]:[]),...(entry.uryuuGroundU?[330,339]:[]),...(entry.uryuuUpJ?[364,367]:[]),...(entry.uryuuDownJ?[256,264]:[]),...(entry.uryuuThrow1?[4561,4562,4801,4802,493]:[]),...(entry.uryuuDownU?[403,409,428]:[]),...(entry.uryuuAirJ?[86,91,96,111,119]:[]),201,202,203],buffers:{149:entry.firstJ.sound(149),...(entry.uryuuJ2?{173:entry.uryuuJ2.sound(173),180:entry.uryuuJ2.sound(180)}:{}),...(entry.uryuuJ3?{209:entry.uryuuJ3.sound(209),214:entry.uryuuJ3.sound(214)}:{}),...(entry.uryuuUpU?{294:entry.uryuuUpU.sound(294),299:entry.uryuuUpU.sound(299)}:{}),...(entry.uryuuGroundU?{330:entry.uryuuGroundU.sound(330),339:entry.uryuuGroundU.sound(339)}:{}),...(entry.uryuuUpJ?{364:entry.uryuuUpJ.sound(364),367:entry.uryuuUpJ.sound(367)}:{}),...(entry.uryuuDownJ?{256:entry.uryuuDownJ.sound(256),264:entry.uryuuDownJ.sound(264)}:{}),...(entry.uryuuThrow1?{4561:entry.uryuuThrow1.sound(4561),4562:entry.uryuuThrow1.sound(4562),4801:entry.uryuuThrow2.sound(4801),4802:entry.uryuuThrow2.sound(4802),493:entry.uryuuThrow2.sound(493)}:{}),...(entry.uryuuDownU?{403:entry.uryuuDownU.sound(403),409:entry.uryuuDownU.sound(409),428:entry.uryuuDownU.sound(428)}:{}),...(entry.uryuuAirJ?{86:entry.uryuuAirJ.sound(86),91:entry.uryuuAirJ.sound(91),96:entry.uryuuAirJ.sound(96),111:entry.uryuuAirU.sound(111),119:entry.uryuuAirU.sound(119)}:{}),201:steps[0],202:steps[1],203:steps[2]},cues:f=>f===149||entry.uryuuJ2&&[173,180].includes(f)||entry.uryuuJ3&&[209,214].includes(f)||entry.uryuuUpU&&[294,299].includes(f)||entry.uryuuGroundU&&[330,339].includes(f)||entry.uryuuUpJ&&[364,367].includes(f)||entry.uryuuDownJ&&[256,264].includes(f)||entry.uryuuDownU&&[403,409,428].includes(f)||entry.uryuuAirJ&&[86,91,96,111,119].includes(f)?[f]:[],move:a=>a.pose==="walk"&&[16,25].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};}
 if(entry.id==="konan")return {ids:[27,163,204,...(entry.konanJ3?[227,231]:[]),...(entry.konanDownJ?[270,272]:[]),...(entry.konanUpJ?[331,333]:[]),...(entry.konanGroundU?[392,398]:[]),...(entry.konanDownU?[444,450]:[]),...(entry.konanUpU?[500]:[]),...(entry.konanAirU?[124,127]:[])],buffers:{27:entry.dash.audio,163:entry.firstJ.sound(163),204:entry.reactions.voice("hurt"),...(entry.konanJ3?{227:entry.konanJ3.sound(227),231:entry.konanJ3.sound(231)}:{}),...(entry.konanDownJ?{270:entry.konanDownJ.sound(270),272:entry.konanDownJ.sound(272)}:{}),...(entry.konanUpJ?{331:entry.konanUpJ.sound(331),333:entry.konanUpJ.sound(333)}:{}),...(entry.konanGroundU?{392:entry.konanGroundU.sound(392),398:entry.konanGroundU.sound(398)}:{}),...(entry.konanDownU?{444:entry.konanDownU.sound(444),450:entry.konanDownU.sound(450)}:{}),...(entry.konanUpU?{500:entry.konanUpU.sound(500)}:{}),...(entry.konanAirU?{124:entry.konanAirU.sound(124),127:entry.konanAirU.sound(127)}:{})},cues:f=>f===163||f===191&&entry.konanJ2||f===293&&entry.konanDownFollow?[163]:entry.konanJ3&&[227,231].includes(f)||entry.konanDownJ&&[270,272].includes(f)||entry.konanUpJ&&[331,333].includes(f)||entry.konanGroundU&&[392,398].includes(f)||entry.konanDownU&&[444,450].includes(f)||entry.konanUpU&&f===500||entry.konanAirU&&[124,127].includes(f)?[f]:[],hurtId:204};
 if(entry.id==="madara"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[116,201,202,203,204,205,...(entry.madaraJ4?[179,181]:[])],buffers:{116:entry.firstJ.sound(116),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt1"),205:entry.reactions.voice("hurt2"),...(entry.madaraJ4?{179:entry.madaraJ4.sound(179),181:entry.madaraJ4.sound(181)}:{})},
    cues:f=>f===116||entry.madaraJ2&&f===134||entry.madaraJ3&&f===154?[116]:entry.madaraJ4&&[179,181].includes(f)?[f]:[],move:a=>a.pose==="walk"&&[11,14].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:[204,205]};
 }
 if(entry.id==="pain"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[172,201,202,203,204],buffers:{172:entry.firstJ.sound(172),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===172?[172]:[],move:a=>a.pose==="walk"&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="jiraiya"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[134,201,202,203,204],buffers:{134:entry.firstJ.sound(134),201:steps[0],202:steps[1],203:steps[2],204:entry.reactions.voice("hurt")},
    cues:f=>f===134?[134]:[],move:a=>a.pose==="walk"&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[],hurtId:204};
 }
 if(entry.id==="naruto_xianren"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[150,201,202,203],buffers:{150:entry.firstJ.sound(150),201:steps[0],202:steps[1],203:steps[2]},
    cues:f=>f===150?[150]:[],move:a=>a.pose==="walk"&&[14,22].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="itachi"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[140,201,202,203],buffers:{140:entry.firstJ.sound(140),201:steps[0],202:steps[1],203:steps[2]},
    cues:f=>f===140?[140]:[],move:a=>a.pose==="walk"&&[14,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="juggo"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  return {ids:[121,46,201,202,203],buffers:{121:entry.firstJ.sound(121),46:entry.movement.sound(46),201:steps[0],202:steps[1],203:steps[2]},
    cues:f=>f===121?[121]:[],move:a=>a.move?.evidence.event==="launch"?[46]:[15,20].includes(a.footstepFrame)?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="sasuke_xz"){
  const steps=getOriginalStockFootstepBuffers(entry.steps);
  const chain=entry.chain?{207:entry.firstJ.sound(180),239:entry.chain.sound(239),240:entry.chain.sound(240),...(entry.j4?{276:entry.j4.sound(276),277:entry.chain.sound(240),...(entry.j5?{318:entry.j5.sound(318),320:entry.j5.sound(320)}:{})}:{})}:{};
  const air={...(entry.xzThrow2?{787:entry.xzThrow2.sound(787)}:{}),...(entry.xzThrow1?{756:entry.xzThrow1.sound(756),757:entry.xzThrow1.sound(757)}:{}),...(entry.airJ?{75:entry.airJ.sound(75)}:{}),...(entry.xzAirU?Object.fromEntries([100,103,140].map(f=>[f,entry.xzAirU.sound(f)])): {}),...(entry.xzGroundU?Object.fromEntries([542,543].map(f=>[f,entry.xzGroundU.sound(f)])): {}),...(entry.xzUpU?Object.fromEntries([702,707].map(f=>[f,entry.xzUpU.sound(f)])): {}),...(entry.xzDownU?Object.fromEntries([598,610,631,644].map(f=>[f,entry.xzDownU.sound(f)])): {}),...(entry.xzDownJStart?Object.fromEntries([360,389].map(f=>[f,entry.xzDownJStart.sound(f)])): {}),...(entry.xzDownJEnd?Object.fromEntries([418,422].map(f=>[f,entry.xzDownJEnd.sound(f)])): {}),...(entry.xzUpJ?Object.fromEntries([475,485].map(f=>[f,entry.xzUpJ.sound(f)])): {})};
  return {ids:[180,37,201,202,203,...Object.keys(chain).map(Number),...Object.keys(air).map(Number)],buffers:{180:entry.firstJ.sound(180),37:entry.movement.sound(37),201:steps[0],202:steps[1],203:steps[2],...chain,...air},
    cues:f=>f===180||Object.hasOwn(chain,f)||Object.hasOwn(air,f)?[f]:[],move:a=>a.pose==="jump"&&a.move?.evidence.event==="launch"?[37]:a.pose==="walk"&&a.footstepFrame===12?[201+Math.floor(Math.random()*3)]:[]};
 }
 if(entry.id==="gaara"&&entry.gaaraAir)return {ids:[128,82,98,99],buffers:{128:entry.firstJ.sound(128),82:entry.gaaraAir.sound(82),98:entry.gaaraAir.sound(98),99:entry.gaaraAir.sound(99)},cues:f=>[128,82,98,99].includes(f)?[f]:[]};
 if(entry.id==="sakura")return {ids:[45],buffers:{45:entry.firstJ.swing(160)},cues:frame=>frame===45?[45]:[]};
 if(entry.id==="neji"){
  const sounds=entry.firstJ.sounds(124),air=entry.nejiAir?.sounds(80)??[],u=entry.nejiAirUImpact?{99:entry.nejiAir.sounds(99)[0],100:entry.nejiAir.sounds(100)[0]}:{},ids=[60,61,...(air.length?[8061]:[]),...Object.keys(u).map(Number)];
  return {ids,buffers:{60:sounds[0],61:sounds[1],...(air.length?{8061:air[1]}:{}),...u},cues:frame=>frame===124?[60,61]:frame===80&&air.length?[60,8061]:Object.hasOwn(u,frame)?[frame]:[]};
 }
 if(entry.id==="sasuke"&&entry.j3){const ids=[50,53,115,118];return {ids,buffers:{50:entry.firstJ.sound(50),53:entry.firstJ.sound(53),115:entry.j3.sound(115),118:entry.j3.sound(118)},cues:f=>ids.includes(f)?[f]:[]};}
 const ids=entry.id==="lee"?[149,150]:entry.id==="kakashi"?[144]:entry.id==="temari"?[180]:entry.id==="killerbee"?[147]:entry.id==="gaara"?[128]:[50,53];
 return {ids,buffers:Object.fromEntries(ids.map(id=>[id,entry.firstJ.sound(id)])),cues:frame=>ids.includes(frame)?[frame]:[]};
}
const profiles=F({
 byakuya_wanjie:{symbol:1054,hurtFrame:954,idleFrames:8,enterJ:enterByakuyaWanjieFirstJ,stepJ:stepByakuyaWanjieFirstJ,readHitVO:readByakuyaWanjieFirstJHitVO},
 kakashi_sw:{symbol:551,hurtFrame:1192,idleFrames:16,enterJ:enterKakashiSwFirstJ,stepJ:stepKakashiSwFirstJ,readHitVO:readKakashiSwFirstJHitVO},
 sasuke_zy:{symbol:966,hurtFrame:811,idleFrames:16,enterJ:enterSasukeZyFirstJ,stepJ:stepSasukeZyFirstJ,readHitVO:readSasukeZyFirstJHitVO},
 soifon:{symbol:492,hurtFrame:103,idleFrames:10,enterJ:enterSoifonFirstJ,stepJ:stepSoifonFirstJ,readHitVO:readSoifonFirstJHitVO},
 ulquiorra:{symbol:373,hurtFrame:831,idleFrames:16,enterJ:enterUlquiorraFirstJ,stepJ:stepUlquiorraFirstJ,readHitVO:readUlquiorraFirstJHitVO},
 mayuri:{symbol:474,hurtFrame:1010,idleFrames:9,enterJ:enterMayuriFirstJ,stepJ:stepMayuriFirstJ,readHitVO:readMayuriFirstJHitVO},
 byakuya:byakuyaTrainingProfile,
 kenpachi:{symbol:503,hurtFrame:1060,idleFrames:12,enterJ:enterKenpachiFirstJ,stepJ:stepKenpachiFirstJ,readHitVO:readKenpachiFirstJHitVO},
 aizen:{symbol:638,hurtFrame:1464,idleFrames:9,enterJ:enterAizenFirstJ,stepJ:stepAizenFirstJ,readHitVO:readAizenFirstJHitVO},
 didala:{symbol:524,hurtFrame:907,idleFrames:12,enterJ:enterDidalaFirstJ,stepJ:stepDidalaFirstJ,readHitVO:readDidalaFirstJHitVO},
 grimmjow:{symbol:515,hurtFrame:837,idleFrames:12,enterJ:enterGrimmjowFirstJ,stepJ:stepGrimmjowFirstJ,readHitVO:readGrimmjowFirstJHitVO},
 ikkaku:ikkakuTrainingProfile,
 toushirou:toushirouTrainingProfile,
 toushirou_wanjie:{symbol:894,hurtFrame:1039,idleFrames:12,enterJ:enterToushirouWanjieFirstJ,stepJ:stepToushirouWanjieFirstJ,readHitVO:readToushirouWanjieFirstJHitVO},
 yin:yinTrainingProfile,
 orihime:{symbol:503,hurtFrame:103,idleFrames:15,enterJ:enterOrihimeFirstJ,stepJ:stepOrihimeFirstJ,readHitVO:readOrihimeFirstJHitVO},
 naruto_yw:{symbol:1302,hurtFrame:801,idleFrames:18,enterJ:enterNarutoYwFirstJ,stepJ:stepNarutoYwFirstJ,readHitVO:readNarutoYwFirstJHitVO},
 obito:{symbol:449,hurtFrame:1042,idleFrames:13,enterJ:enterObitoFirstJ,stepJ:stepObitoFirstJ,readHitVO:readObitoFirstJHitVO},
 renji:{symbol:696,hurtFrame:1035,idleFrames:16,enterJ:enterRenjiFirstJ,stepJ:stepRenjiFirstJ,readHitVO:readRenjiFirstJHitVO},
 chad:{symbol:541,hurtFrame:859,idleFrames:12,enterJ:enterChadFirstJ,stepJ:stepChadFirstJ,readHitVO:readChadFirstJHitVO},
 uryuu:{symbol:387,hurtFrame:985,idleFrames:6,enterJ:enterUryuuFirstJ,stepJ:stepUryuuFirstJ},
 konan:{symbol:561,hurtFrame:946,idleFrames:12,enterJ:enterKonanFirstJ,stepJ:stepKonanFirstJ,readHitVO:readKonanFirstJHitVO},
 orochimaru:{symbol:559,hurtFrame:1022,idleFrames:12,enterJ:enterOrochimaruFirstJ,stepJ:stepOrochimaruFirstJ,readHitVO:readOrochimaruFirstJHitVO},
 ichigo_wanjie:{symbol:1168,hurtFrame:826,idleFrames:12,enterJ:enterIchigoWanjieFirstJ,stepJ:stepIchigoWanjieFirstJ,readHitVO:readIchigoWanjieFirstJHitVO},
 ichigo_xuhua_half:{symbol:1855,hurtFrame:964,idleFrames:12,enterJ:enterIchigoXuhuaHalfFirstJ,stepJ:stepIchigoXuhuaHalfFirstJ,readHitVO:readIchigoXuhuaHalfFirstJHitVO},
 ichigo_neixu:{symbol:729,hurtFrame:1038,idleFrames:12,enterJ:enterIchigoNeixuFirstJ,stepJ:stepIchigoNeixuFirstJ,readHitVO:readIchigoNeixuFirstJHitVO},
 kenshin:{symbol:618,hurtFrame:845,idleFrames:12,enterJ:enterKenshinFirstJ,stepJ:stepKenshinFirstJ,readHitVO:readKenshinFirstJHitVO},
 ichigo_zero:{symbol:270,hurtFrame:604,idleFrames:12,enterJ:enterIchigoZeroFirstJ,stepJ:stepIchigoZeroFirstJ,readHitVO:readIchigoZeroFirstJHitVO},
 madara:{symbol:906,hurtFrame:935,idleFrames:8,enterJ:enterMadaraFirstJ,stepJ:stepMadaraFirstJ,readHitVO:readMadaraFirstJHitVO},
 pain:{symbol:622,hurtFrame:1151,idleFrames:8,enterJ:enterPainFirstJ,stepJ:stepPainFirstJ,readHitVO:readPainFirstJHitVO},
 jiraiya:{symbol:371,hurtFrame:1001,idleFrames:18,enterJ:enterJiraiyaFirstJ,stepJ:stepJiraiyaFirstJ,readHitVO:readJiraiyaFirstJHitVO},
 naruto_xianren:{symbol:539,hurtFrame:1091,idleFrames:12,enterJ:enterNarutoXianrenFirstJ,stepJ:stepNarutoXianrenFirstJ,readHitVO:readNarutoXianrenFirstJHitVO},
 itachi:itachiTrainingProfile,
 juggo:juggoTrainingProfile,
 sasuke_xz:{symbol:602,hurtFrame:1312,idleFrames:8,enterJ:enterSasukeXzFirstJ,stepJ:stepSasukeXzFirstJ,readHitVO:readSasukeXzFirstJHitVO},
 // Keep the module namespace: source-only tools may import the role before the lane.
 karin:karinTrainingProfile,
 gaara:{symbol:500,hurtFrame:1005,idleFrames:18,enterJ:enterGaaraFirstJ,stepJ:stepGaaraFirstJ,readHitVO:readGaaraFirstJHitVO},
 temari:temariTrainingProfile,
 killerbee:{symbol:759,hurtFrame:1018,idleFrames:21,enterJ:enterRooftopRivalFirstJ,stepJ:stepRooftopRivalFirstJ,readHitVO:readRooftopRivalFirstJHitVO},
 sakura:{symbol:629,hurtFrame:932,idleFrames:16,enterJ:enterStockSakuraJ1,stepJ:(state,options)=>stepStockSakuraJ1(state,{},options)},
 sasuke:{symbol:548,hurtFrame:798,idleFrames:8,enterJ:enterSasukeFirstJ,stepJ:stepSasukeFirstJ},
 lee:{symbol:472,hurtFrame:987,idleFrames:24,enterJ:enterLeeFirstJ,stepJ:stepLeeFirstJ,readHitVO:readLeeFirstJHitVO},
 neji:{symbol:539,hurtFrame:962,idleFrames:18,enterJ:enterNejiFirstJ,stepJ:stepNejiFirstJ,readHitVO:readNejiFirstJHitVO},
 kakashi:{symbol:642,hurtFrame:1164,idleFrames:12,enterJ:enterKakashiFirstJ,stepJ:stepKakashiFirstJ,readHitVO:readKakashiFirstJHitVO},
});
// This private identity can only be registered after this actor's signed
// marker geometry intersects the actual opposing body in a real Mode12 wall.
const teamGroundContacts=new WeakMap();
export function claimStockTeamCandidateContact(hit,resources,entry,attacker,victim){
 const actual=teamGroundContacts.get(hit);
 if(!actual||actual.resources!==resources||actual.entry!==entry||actual.attacker!==attacker||actual.victim!==victim)return false;
 teamGroundContacts.delete(hit);return true;
}
export const supportsTeamPlayerCandidateId=id=>["chad","renji","sasuke","lee","neji","kakashi","gaara","temari","killerbee","ichigo_zero"].includes(id);
export const supportsTeamPlayerCandidateEntry=entry=>isTrainingCandidateEntry(entry)&&supportsTeamPlayerCandidateId(entry.id);
// The training host rebuilds its hook closures on each world callback.
 // Bind a light-hurt receipt to the signed candidate pack across those callbacks.
const candidateLightHurts=new WeakMap(),candidateHurtHistory=new WeakMap();
export function createTrainingCandidateHooks(entry,{teamResources=null,teamMember=null,teamPlayer=false}={}){
 if(!isTrainingCandidateEntry(entry))return null;
 const playerRole=teamPlayer&&supportsTeamPlayerCandidateEntry(entry)&&ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)&&
  teamResources.teams[0].includes(teamMember)&&teamMember.id===entry.id&&(teamMember.pack.stageTwo??teamMember.pack.candidate)===entry;
 if(teamPlayer&&!playerRole)return null;
 const playerMove=playerRole?makeLocalStockStep({capabilities:{p1:["walk","jump"],p2:[]}}):null;
 const teamKo=ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)&&teamResources.teams[1].includes(teamMember)&&
  teamMember.id===entry.id&&(teamMember.pack.candidate??teamMember.pack.stageTwo)===entry&&["chad","sasuke"].includes(entry.id);
 const teamOrdinaryBoundary=ownsStockTeamReadyReceipt(teamResources,teamResources?.receipt)&&teamResources.teams[1].includes(teamMember)&&
  teamMember.id===entry.id&&teamMember.pack.stageTwo===entry&&["renji","ichigo_zero","gaara","temari","killerbee","sasuke_xz","karin","juggo","itachi","naruto_xianren","jiraiya","orochimaru","pain","konan","madara","ichigo_wanjie","byakuya","kenpachi","ikkaku","toushirou","toushirou_wanjie","byakuya_wanjie","mayuri","ulquiorra","yin","aizen","didala","grimmjow","soifon","ichigo_neixu","ichigo_xuhua_half","kenshin","kakashi_sw","naruto_yw","sasuke_zy","obito","orihime","uryuu"].includes(entry.id);
 let lethalBoundary=false;
 const replacementOwned=isOriginalStockNarutoReplacement(entry.narutoReplacement);
 const wanjieHooks=entry.toushirouWanjie&&!teamResources?createTrainingCandidateHooks(entry.toushirouWanjie):null;
 const curseHooks=entry.curse&&!teamResources?createTrainingCandidateHooks(entry.curse):null;
 const id=entry.id,ground=profiles[id].ground,exactIchigo=["ichigo_zero","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin"].includes(id),{symbol,hurtFrame,idleFrames,enterJ,stepJ,readHitVO}=profiles[id],forest=id!=="sasuke"&&id!=="sakura",
   reaction=forest?entry.reactions:id==="sakura"?entry.actor.reactions:entry.actor;
 const clear=a=>{const {candidateJ,konanBisha,konanThrow,kenshinThrow,kenshinUpU,kenshinBisha,yinGround,yinThrow,yinBisha,ikkakuDirection,ikkakuAir,ikkakuThrow,ikkakuBisha,karinGround,zySuperBisha,zyBisha,uryuuDash,uryuuDashReceipt,kenpachiThrow,kenpachiBisha,kenpachiAir,uryuuBisha,uryuuThrow,zyDownJ,zyUpJ,zyDownU,zyGroundU,zyUpU,uryuuUpU,uryuuGroundU,uryuuUpJ,uryuuDownJ,uryuuDownU,uryuuAir,zeroDirectionJ,zeroGroundProjectile,zeroDownU,zeroAirJ,zeroThrow,zeroUpperBisha,zeroGroundBisha,neixuDirectionJ,neixuDownU,neixuGroundProjectile,ulquiorraGround,ulquiorraNeutralBisha,ulquiorraUpperBisha,ulquiorraAirJ,ulquiorraAirU,ulquiorraAirBisha,ulquiorraSuperBisha,ulquiorraThrow,chadSuperBisha,chadUpperBisha,chadNeutralBisha,chadThrow,chadAir,chadDownJ,chadUpJ,chadUpU,chadDownU,chadGroundU,renjiDirectionJ,renjiGroundU,renjiDownU,didalaThrow,didalaAir,didalaAirSpent,didalaDash,didalaBisha,didalaBishaUp,didalaBishaSuper,obitoDash,sasukeDownJ,sasukeUpJ,sasukeGroundU,sasukeDownU,sasukeUpU,sasukeAirJ,sasukeAirU,xzAirU,xzAirBisha,xzGroundBisha,xzUpperBisha,xzSuperBisha,xzThrow1,xzThrow2,xzGroundU,xzDownU,xzUpU,xzDownJStart,xzDownJEnd,xzUpJ,...old}=a;return {...old,...createLocalStockActor(id,a),hp:a.hp,hpMax:a.hpMax,qi:a.qi,fzqi:a.fzqi,
   ...(ground?.keepEnergy?.(entry,a)??{}),
   ...(id==="konan"&&entry.dash?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true}:{}),
   ...(id==="kenshin"&&entry.kenshinDownU?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,kenshinDefenseGrant:null,kenshinDefenseBreak:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{}),
   ...((id==="gaara"&&entry.gaaraAirDashClip||id==="neji"&&entry.nejiAirDashClip)&&a.slot==="p2"?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true}:{}),
   ...(id==="ikkaku"&&entry.ikkakuDirectionJ?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,vec2X:0,damping2X:0}:{}),
   ...(id==="uryuu"&&entry.uryuuGroundBisha?{energy:a.energy,energyMax:a.energyMax,energyCooldown:a.energyCooldown,energyOverLoad:a.energyOverLoad}:{}),
   ...(id==="sasuke_zy"&&entry.zyUpJ?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,vec2X:0,damping2X:0}:{}),
   ...(id==="ichigo_neixu"&&entry.neixuGuardFx?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true}:{}),...(id==="ichigo_zero"&&entry.zeroDownU?{zeroAirSpent:false,energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,vec2X:0,damping2X:0}:{}),...((["didala","obito"].includes(id)||id==="sasuke_xz"&&entry.xzAirDashFx)?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,didalaDash:null,obitoDash:null}: {}),...(id==="ulquiorra"&&entry.ulquiorraGuard?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,isSuperSteelBody:false,vec2X:0,damping2X:0}:{}),...(id==="chad"&&entry.chadGroundU?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,isSuperSteelBody:false,vec2X:0,damping2X:0}:{}),...(id==="renji"&&entry.renjiDirection?{renjiDirectionJ:null,renjiGroundU:null,renjiDownU:null,energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,steelBody:false,vec2X:0,damping2X:0}:{}),...(id==="sasuke"&&entry.downJ?{energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true,sasukeDownJ:null,sasukeUpJ:null,sasukeGroundU:null,sasukeDownU:null,sasukeUpU:null,sasukeAirJ:null,sasukeAirU:null,sasukeAirULandedJ:false,sasukeAirJSpent:false,vec2X:0,damping2X:0,steelBody:false}: {})};};
 function stepFighter(a,b,input,c){
  if(id==="kenshin"&&c.mode===40&&a.slot==="p2"){
   const w=stepTrainingKenshinWankai(entry,a,input,c);if(w?.actor)return w.actor;
   if(w?.blocked)input={};
   const next=stepTrainingKenshinBdz(entry,a,b,input,c,base);if(next)return next;
  }
  if(id==="kenshin"&&c.mode===40&&a.slot==="p2"&&isOriginalKenshinNeutralBisha(entry.kenshinBisha)){const wall=c.outerTick??c.tick;if(a.kenshinBishaButton?.wall!==wall)a={...a,kenshinBishaButton:sampleStockThrowButton(a.kenshinBishaButton,input.super,{wall})};}
  if(id==="konan"&&a.konanDefenseResume&&c.animation)a={...a,konanDefenseResume:false,canBeHit:true,isAllowBeHit:true};
  if(id==="kenshin"&&a.kenshinGuardResume&&c.animation)a={...a,kenshinGuardResume:false,isAllowBeHit:true,canBeHit:true};
  if(id==="konan"&&c.mode===40&&a.slot==="p2"){
   const hurt=stepKonanAirHurt(entry,a,c);if(hurt)return hurt;
   a=releaseKonanAirHurtResume(entry,a,c.animation);
  }
  if(id==="neji"&&entry.nejiAirDashClip&&c.mode===40&&a.slot==="p2"){
   const hurt=stepNejiAirDashHurt(entry,a,c);if(hurt)return hurt;
   a=releaseNejiAirDashHurtResume(entry,a,c.animation);
  }
  if(id==="gaara"&&entry.gaaraAirDashClip&&c.mode===40&&a.slot==="p2"){
   const hurt=stepGaaraAirDashHurt(entry,a,c);if(hurt)return hurt;
   a=releaseGaaraAirDashHurtResume(entry,a,c.animation);
  }
  if(a.uryuuCounterResume&&c.animation)a={...a,uryuuCounterResume:false,isAllowBeHit:true,canBeHit:true};
  if(c.mode===40&&a.slot==="p2"&&["ichigo_neixu","ichigo_zero"].includes(id)){
   const w=stepNeixuWanKai(entry,a,input,c);if(w)return w;
   if(a.actorSymbol===1055){const next=stepNeixuNext(entry,a,b,input,c);if(next)return next;}
  }
  if(c.mode===40&&a.slot==="p2"&&(id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)){const e=id==="ichigo_neixu"?entry:entry.zeroNeixu;const n=stepTrainingNeixuAir(e?.neixuAir,{...a,actorSymbol:729},input,c,body(b));if(n)return n;}
  if(c.mode===40&&a.slot==="p2"&&(id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)){
   const pack=(id==="ichigo_neixu"?entry:entry.zeroNeixu)?.neixuThrows,poll=c.actionEnabled!==false&&a.active==="move"&&a.grounded===true;
   const sample=(old,down)=>({...sampleStockThrowButton({...old,left:Math.max(0,(old?.left??0)-Math.max(0,c.outerTick-(old?.tick??c.outerTick)-1))},down,{poll}),tick:c.outerTick});
   const attackBuffer=sample(a.neixuCatchJ,input.attack),skillBuffer=sample(a.neixuCatchU,input.skill);
   a={...a,neixuCatchJ:attackBuffer,neixuCatchU:skillBuffer};
   const held=a.active==="neixu-throw"?a.neixuThrow:null;
   if(pack&&(held||attackBuffer.left||skillBuffer.left)){
    const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
    const opts={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer};
    const n=held?stepZeroThrow(pack,held,opts):enterZeroThrow(pack,{...a,actorSymbol:729},b,input,opts);
    if(n){const actor={...a,...n,actorSymbol:729,qi:Math.min(300,a.qi+n.qiDelta),neixuThrow:n,active:"neixu-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};if(n.phase!=="idle")return actor;const end={...actor,neixuThrow:null};return id==="ichigo_zero"?createZeroNeixuIdle(end):clear(end);}
   }
  }
  if(c.mode===40&&a.slot==="p2"&&(id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)){
   const e=id==="ichigo_neixu"?entry:entry.zeroNeixu,actor={...a,actorSymbol:729},camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=resolveStagePosition({...actor,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5}),reset=v=>id==="ichigo_zero"?createZeroNeixuIdle(v):clear(v);
   const g=stepNeixuGuard(entry,actor,input,c,fixed,reset);
   if(g?.grant==="down-j"||g?.grant==="down-u"){
    const down=g.grant==="down-u",pack=down?e.neixuDownU:e.neixuDirectionJ,opts={entry:e,enabled:true,x:advanceStockWalkPosition(fixed).x};
    const n=down?enterNeixuDownU(pack,actor,input,opts):enterNeixuDirection(pack,actor,input,opts);
    if(n)return {...actor,...n,...clearNeixuGuard(actor),qi:Math.min(300,a.qi+n.qiDelta),active:down?"neixu-down-u":"neixu-direction-j",neixuDownU:down?n:null,neixuDirectionJ:down?null:n,candidateJ:null,zeroNeixuJ:null,cachedBodyFrame:n.frame};
   }else if(g?.grant==="roof-drop"){
    const w=createJumpPreviewState({...createStockWalk("ichigo_neixu",actor),actionState:a.actionState}),next=stepJumpPreview(w,{left:false,right:false,jump:true,down:true},{world:c.tick,animation:c.animation,targetX:b.x,stage:c.stage,camera,speedPlus:c.speedPlus??.5,enabled:true,jumpEnabled:true,airJumpEnabled:true});
    return {...actor,...clearNeixuGuard(actor),...next.actor,id:a.id,actorSymbol:729,active:"move",move:next,grounded:!next.actor.inAir,cachedBodyFrame:c.animation?next.actor.frame:a.cachedBodyFrame};
   }else if(g&&!g.grant)return g;
  }
  if(c.mode===40&&a.slot==="p2"&&(id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)){
   const e=id==="ichigo_neixu"?entry:entry.zeroNeixu,old=a.active==="neixu-bisha"?a.neixuBisha:null,pack=old?.kind==="super"?e?.neixuSuperBisha:e?.neixuBisha;
   const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},fixed=old?resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5}):null;
   const n=old?stepNeixuBisha(pack,moveNeixuBisha(pack,old,a,{speedPlus:c.speedPlus??.5,constrainedX:fixed.x}),c.animation):enterNeixuBisha(e,{...a,actorSymbol:729},input,c);
   if(n){const v={...a,...n,...(!old?clearNeixuGuard(a):{}),...(old&&a.neixuDashReceipt?{neixuDashReceipt:null}:{}),...(!old&&isStockIchigoNeixuDash(a.neixuDash)?{neixuDash:null,neixuDashReceipt:endNeixuDash(a),bishaGranted:false,bishaUpGranted:false,bishaSuperGranted:false,isDashing:false,isApplyG:true,gravityEnabled:true,isCross:false,canBeHit:true,isAllowBeHit:true}:{}),qi:old?a.qi:n.qi,candidateJ:null,zeroNeixuJ:null,neixuGroundProjectile:null,neixuDirectionJ:null,neixuDownU:null,active:"neixu-bisha",neixuBisha:n,cachedBodyFrame:n.bodyWarm?n.frame:null};if(n.phase!=="idle")return v;const end={...v,neixuBisha:null};return id==="ichigo_zero"?createZeroNeixuIdle(end):clear(end);}
  }
  if(c.mode===40&&a.slot==="p2"&&(id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)){
   const e=id==="ichigo_neixu"?entry:entry.zeroNeixu,reset=v=>id==="ichigo_zero"?createZeroNeixuIdle(v):clear(v);if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   if(a.neixuDashReceipt&&a.active!=="dash")a={...a,neixuDashReceipt:null};
   const opts={...c,entry:e,enabled:c.actionEnabled!==false,actor:a},prior=isStockIchigoNeixuDash(a.neixuDash)?a.neixuDash:null;
   const r=prior?stepIchigoNeixuDash(e.dash,prior,opts):enterIchigoNeixuDash(e.dash,{...a,actorSymbol:729},input,opts);
   if(r){const n={...a,...r.actor,actorSymbol:729,neixuDash:r.actor.active==="dash"?r.actor:null,neixuDashReceipt:r.receipt,dashUsed:input.dash&&r.actor.dashUsed,candidateJ:null,zeroNeixuJ:null,neixuDirectionJ:null,neixuGroundProjectile:null,neixuDownU:null,gravityEnabled:r.actor.isApplyG};return n.active==="move"?{...reset(n),neixuDash:null,neixuDashReceipt:r.receipt,dashUsed:n.dashUsed}:n;}
  }
  if(id==="ichigo_zero"&&entry.zeroWanKai&&a.slot==="p2"){const n=stepTrainingZeroWanKai(entry,a,b,input,{...c,neixuTargetBody:body(b)});if(n)return n;}
  if(id==="ulquiorra"&&a.slot==="p2"&&a.ulquiorraAirCounter)return stepUlquiorraAirCounter(a,c);
  if(id==="ulquiorra"&&entry.guiren&&a.slot==="p2"){const n=stepTrainingUlquiorraWanKai(entry,a,b,input,c);if(n)return n;}
  if(c.mode===40&&(entry.throw1||entry.xzThrow1||entry.xzThrow2)&&a.slot==="p1"&&a.sasukeThrowHeld){
   // Reuse the original hurt timeout and movement; Type11 stops the root on its first hurt drawing.
   const n=base(a,b,input,c),held=n.active==="hurt",ready=!held||n.hitGap===0;
   return {...n,sasukeThrowHeld:held,canBeHit:ready,isAllowBeHit:ready,...(held?{frame:777,cachedBodyFrame:c.animation?777:a.cachedBodyFrame}:{})};
  }
  if(c.mode===40&&entry.zyGroundBisha&&a.slot==="p1"&&a.zyBishaHurt&&a.xzAirHurt){
   const n=stepSasukeXzJ4Hurt(a,c);return {...n,zyBishaHurt:n.active==="hurt",isAllowBeHit:n.canBeHit};
  }
  if(ground?.stepThrowVictim){const {actor,next}=ground.stepThrowVictim(entry,a,c);a=actor;if(next)return next;}
  if(c.mode===40&&entry.kenshinThrow1&&a.slot==="p1"){
   if(a.kenshinThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"kenshinThrowHold",resumeKey:"kenshinThrowResume"});return a.kenshinCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.kenshinThrowResume&&c.animation)a={...a,kenshinThrowResume:false,kenshinCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&(entry.konanUpU||entry.konanThrows)&&a.slot==="p1"){
   if(a.konanCatchHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"konanCatchHold",resumeKey:"konanCatchResume"});return !a.konanThrowReleased&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.konanCatchResume&&c.animation)a={...a,konanCatchResume:false,konanThrowReleased:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.zyThrows&&a.slot==="p1"){
   if(a.zyThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"zyThrowHold",resumeKey:"zyThrowResume"});return n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.zyThrowResume&&c.animation)a={...a,zyThrowResume:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.didalaThrow1&&a.slot==="p1"){
   if(a.didalaThrowHold!=null){
    const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"didalaThrowHold",resumeKey:"didalaThrowResume"});
    return a.didalaCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;
   }
   if(a.didalaThrowResume&&c.animation)a={...a,didalaThrowResume:false,didalaCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.kenpachiThrow1&&a.slot==="p1"){
   if(a.kenpachiThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"kenpachiThrowHold",resumeKey:"kenpachiThrowResume"});return a.kenpachiCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.kenpachiThrowResume&&c.animation)a={...a,kenpachiThrowResume:false,kenpachiCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.uryuuThrow1&&a.slot==="p1"){
   if(a.uryuuThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"uryuuThrowHold",resumeKey:"uryuuThrowResume"});return a.uryuuCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.uryuuThrowResume&&c.animation)a={...a,uryuuThrowResume:false,uryuuCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.ulquiorraThrow1&&a.slot==="p1"){
   if(a.ulquiorraThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"ulquiorraThrowHold",resumeKey:"ulquiorraThrowResume"});return a.ulquiorraCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.ulquiorraThrowResume&&c.animation)a={...a,ulquiorraThrowResume:false,ulquiorraCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.chadThrow1&&a.slot==="p1"){
   if(a.chadThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"chadThrowHold",resumeKey:"chadThrowResume"});return a.chadCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.chadThrowResume&&c.animation)a={...a,chadThrowResume:false,chadCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&(entry.zeroThrows||entry.neixuThrows)&&a.slot==="p1"){
   if(a.zeroThrowHold!=null){const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"zeroThrowHold",resumeKey:"zeroThrowResume"});return a.zeroCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;}
   if(a.zeroThrowResume&&c.animation)a={...a,zeroThrowResume:false,zeroCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  if(c.mode===40&&entry.renjiThrow1&&a.slot==="p1"){
   if(a.renjiThrowHold!=null){
    const n=stepStockAssistOrdinaryVictim(a,c,{holdKey:"renjiThrowHold",resumeKey:"renjiThrowResume"});
    return a.renjiCatchStopped&&n.active==="hurt"&&c.animation?{...n,frame:777,cachedBodyFrame:777}:n;
   }
   if(a.renjiThrowResume&&c.animation)a={...a,renjiThrowResume:false,renjiCatchStopped:false,canBeHit:true,isAllowBeHit:true};
  }
  a=ground?.prepareHurtResume?.(entry,a,c)??a;
  const roleVictim=ground?.stepVictim?.(entry,a,c);if(roleVictim!==undefined)return roleVictim;
  if(a.slot==="p1"&&(entry.konanLaunch||entry.kenshinLaunch||id==="didala"&&entry.didalaLaunch||id==="ichigo_neixu"&&entry.neixuDirectionJ||id==="kenpachi"&&entry.kenpachiLaunch||id==="sasuke_zy"&&entry.zyUpJ||id==="ichigo_zero"&&entry.zeroGroundProjectiles||id==="sasuke_xz"&&entry.j5||id==="sasuke"&&entry.downJ||id==="renji"&&entry.renjiDirection||id==="chad"&&entry.chadGroundU||id==="ulquiorra"&&entry.ulquiorraGround||id==="ikkaku"&&entry.ikkakuDirectionJ||id==="karin"&&entry.karinChain||id==="uryuu"&&entry.uryuuUpU)){if(a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.active==="move"?{...n,childFrame:0,neixuFireHit:false,neixuProjectileHit:false}:n;}a=releaseNarutoZhao3HurtResume(a,c.animation);}
  if(a.slot==="p1"&&id==="sasuke_xz"&&a.xzAirHurt)return stepSasukeXzJ4Hurt(a,c);
  if(id==="neji"&&entry.nejiAir&&a.slot==="p1"){
   if(a.nejiAirUVictim&&a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.zhao3Victim?n:{...n,nejiAirUVictim:false};}
   a=releaseNarutoZhao3HurtResume(a,c.animation);
   if(a.nejiAirJVictim&&a.xzAirHurt){
    const n=stepSasukeXzJ4Hurt(a,c);
    if(n.xzAirHurt)return {...n,isAllowBeHit:n.canBeHit!==false};
    retireNejiAirJVictim(a);return {...n,nejiAirJToken:null,nejiAirJVictim:false,nejiAirJResume:true,currentHurtDamage:0,canBeHit:false,isAllowBeHit:false};
   }
   if(a.nejiAirJResume&&c.animation)a={...a,nejiAirJResume:false,canBeHit:true,isAllowBeHit:true};
  }
  if(id==="gaara"&&entry.gaaraAir&&a.slot==="p1"){
   if(a.gaaraAirUVictim&&a.zhao3Victim){const n=stepNarutoZhao3Victim(a,c);if(n)return n.zhao3Victim?n:{...n,gaaraAirUVictim:false};}
   a=releaseNarutoZhao3HurtResume(a,c.animation);
   if(a.gaaraAirJVictim&&a.xzAirHurt){
    const n=stepSasukeXzJ4Hurt(a,c);
    if(n.xzAirHurt)return {...n,isAllowBeHit:n.canBeHit!==false};
    retireGaaraAirJVictim(a);return {...n,gaaraAirJToken:null,gaaraAirJVictim:false,gaaraAirJResume:true,canBeHit:false,isAllowBeHit:false};
   }
   if(a.gaaraAirJResume&&c.animation)a={...a,gaaraAirJResume:false,canBeHit:true,isAllowBeHit:true};
  }
  if(a.slot==="p1"&&(id==="madara"&&entry.madaraJ3||entry.kakashiAirJ||entry.konanThrows||entry.konanAirJ||entry.konanDownU||entry.konanUpJ||entry.kenshinAir||id==="didala"&&entry.didalaChain||id==="ichigo_neixu"&&entry.neixuChain||id==="kenpachi"&&entry.kenpachiChain||id==="ichigo_zero"&&entry.zeroDirectionJ||id==="sasuke_zy"&&entry.zyChain||id==="sasuke"&&entry.groundU||id==="renji"&&entry.renjiDirection||id==="chad"&&entry.chadUpJ||id==="ulquiorra"&&entry.ulquiorraGround||id==="ikkaku"&&entry.ikkakuDirectionJ||id==="karin"&&entry.karinChain||id==="uryuu"&&entry.uryuuUpJ)&&a.xzAirHurt){const n=stepSasukeXzJ4Hurt(a,{...c,speedPlus:.5});return {...n,isAllowBeHit:n.canBeHit!==false};}
  if(!playerRole&&a.slot==="p1"){
   if(isTrainingIchigoGuardEntry(entry)&&c.mode===40){
    const guard=stepTrainingIchigoGuard(entry,a,input,c);if(guard)return guard;
    if(a.sasukeGuardResume&&c.animation)a={...a,sasukeGuardResume:false,canBeHit:true,isAllowBeHit:true};
    if(c.animation)a=stepStockGuardEnergyAnimation({...a,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0});
   }
   return base(a,b,a.active==="attack"?{...input,attack:false}:input,c);
  }
  const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect};
  if(id==="ichigo_zero"&&entry.zeroAirJ&&c.mode===40){
   if(a.zeroAirCounter)return stepZeroAirCounter(a,{...c,camera});
   if(a.zeroAirCounterResume&&c.animation)a={...a,zeroAirCounterResume:false,canBeHit:true,isAllowBeHit:true};
   if(a.zeroAirDash&&a.active!=="dash")a={...a,zeroAirDash:null};
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   if(a.active!=="dash"&&(a.zeroGroundDash||a.zeroGroundDashReceipt))a={...a,zeroGroundDash:null,zeroGroundDashReceipt:null};
   if(isStockIchigoZeroDash(a.zeroGroundDash)&&hasZeroGroundDashBishaGrant(a)&&input.super&&!input.down){
    const opts={entry,enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5},upper=!!input.up,src=upper?enterZeroUpperBisha(entry.zeroUpperBisha,{...a,actorSymbol:symbol},input,opts):enterZeroGroundBisha(entry.zeroGroundBisha,{...a,actorSymbol:symbol},input,opts);
    if(src){const end=endZeroGroundDash(a);return {...a,...src,active:upper?"zero-upper-bisha":"zero-ground-bisha",zeroUpperBisha:upper?src:null,zeroGroundBisha:upper?null:src,zeroGroundDash:null,zeroGroundDashReceipt:end,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:src.frame};}
   }
   if(!a.inAir&&(isStockIchigoZeroDash(a.zeroGroundDash)||input.dash)){
    const opts={...c,entry,stage:c.stage,camera,enabled:c.actionEnabled!==false,actor:a},previous=a.zeroGroundDash;
    const r=previous?stepIchigoZeroDash(entry.dash,previous,opts):enterIchigoZeroDash(entry.dash,{...a,actorSymbol:symbol},input,opts);
    if(r){const n={...a,...r.actor,dashUsed:input.dash&&r.actor.dashUsed,zeroGroundDash:isStockIchigoZeroDash(r.actor)?r.actor:null,zeroGroundDashReceipt:r.receipt,zeroGroundProjectile:null,candidateJ:null,airDash:false,gravityEnabled:r.actor.isApplyG};return n.active==="move"?{...clear(n),zeroGroundDash:null,zeroGroundDashReceipt:r.receipt,dashUsed:n.dashUsed}:n;}
   }
   const dash=stepZeroAirDash(entry,a,b,input,c);if(dash)return dash;
   const opts={...c,camera,enabled:c.actionEnabled!==false,x:a.x,y:a.y},src=a.active==="zero-air-j"?stepZeroAirJ(entry.zeroAirJ,a.zeroAirJ,input,opts):enterZeroAirJ(entry.zeroAirJ,{...a,actorSymbol:symbol},input,opts);
   if(src){if(src.phase==="fall")return resumeZeroAirJ(a,src,c.tick);
    return {...a,...src,active:"zero-air-j",zeroAirJ:src,zeroAirSpent:true,grounded:!src.inAir,cachedBodyFrame:src.bodyWarm?src.frame:null};}
  }
  if(id==="chad"&&entry.chadAir&&c.mode===40){
   if(a.chadCounter)return stepChadAirCounter(a,{...c,camera});
   if(a.chadCounterResume&&c.animation)a={...a,chadCounterResume:false,canBeHit:true,isAllowBeHit:true};
   const opts={...c,camera,enabled:c.actionEnabled!==false,x:a.x,y:a.y},src=a.active==="chad-air"?stepChadAir(entry.chadAir,a.chadAir,input,opts):enterChadAir(entry.chadAir,{...a,actorSymbol:symbol},input,opts);
   if(src){
    if(src.phase==="fall")return resumeChadAir(a,src,c.tick);
    const next={...a,...src,qi:Math.min(300,a.qi+src.qiDelta),grounded:!src.inAir};
    return src.phase==="idle"?clear({...next,chadAirSpent:false}):{...next,active:"chad-air",chadAir:src,chadAirSpent:true,cachedBodyFrame:src.bodyWarm?src.frame:null};
   }
  }
  if(id==="renji"&&entry.renjiAir&&c.mode===40){
   if(a.renjiCounter)return stepRenjiAirCounter(a,{...c,camera});
   if((a.renjiCounterResume||a.renjiGuardResume)&&c.animation)a={...a,renjiCounterResume:false,renjiGuardResume:false,canBeHit:true,isAllowBeHit:true};
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const dash=stepRenjiAirDash(entry,a,b,input,c)??stepRenjiGroundDash(entry,a,b,input,c);if(dash)return dash;
   const opts={...c,camera,enabled:c.actionEnabled!==false,x:a.x,y:a.y},s=a.active==="renji-air"?stepRenjiAir(entry.renjiAir,a.renjiAir,input,opts):enterRenjiAir(entry.renjiAir,a,input,opts);
   if(s){if(s.phase==="fall")return resumeRenjiAir(a,s,c.tick);
    return {...a,...s,active:"renji-air",renjiAir:s,renjiAirSpent:true,grounded:!s.inAir,qi:Math.min(300,a.qi+s.qiDelta),cachedBodyFrame:s.bodyWarm?s.frame:null};}
  }
  if(exactIchigo)a={...a,ichigoJSource:null};
  if(id==="sasuke"&&entry.airJ&&c.mode===40&&a.xzAirCounter)return stepSasukeXzAirJCounter(a,{...c,camera});
  if(id==="sasuke_xz"&&entry.xzUpJ&&c.mode===40){
   const opts={...c,camera,actor:a,stage:c.stage,target:b,enabled:c.actionEnabled!==false,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,j4Pack:entry.j4,upUPack:entry.xzUpU};
   const q=a.active==="xz-up-j"?stepSasukeXzUpJ(entry.xzUpJ,a.xzUpJ,opts):enterSasukeXzUpJ(entry.xzUpJ,a,b,input,opts);
   if(q){const next={...a,...q,qi:Math.min(300,a.qi+q.qiDelta),candidateJ:null,xzUpU:null};
    if(q.phase==="idle")return clear(next);
    if(q.phase==="fall-request"){
     const walk=createJumpPreviewState(createStockWalk(id,next)),jump=createStockJump(id,{...q,controllerOnFloor:false,isApplyG:true});
     const move=resumeJumpFromAction(walk,jump,c.tick,{fromFrame:510,jumpTimes:a.move?.jumpState?.jumpTimes??2,event:"upper-j-fall"});
     return {...next,...move.actor,move,active:"move",actionState:0,actionLabel:"落",cachedBodyFrame:null,xzUpJ:null,grounded:!q.inAir};
    }
    return {...next,active:"xz-up-j",xzUpJ:q,cachedBodyFrame:q.bodyWarm?q.frame:null};
   }
  }
  if(id==="sasuke_xz"&&entry.xzSuperBisha&&c.mode===40&&a.slot==="p2"){
   const bounded=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),opts={...c,enabled:c.actionEnabled!==false,x:bounded.x,constrainedX:bounded.x,j4Pack:entry.j4,entry},prior=a.active==="xz-super-bisha"?a.xzSuperBisha:null;
   const q=prior?stepSasukeXzSuperBisha(entry.xzSuperBisha,prior,opts):enterSasukeXzSuperBisha(entry.xzSuperBisha,a,input,opts);
   if(q){const next={...a,...q,...clearSasukeXzGuard(entry,a),qi:prior?a.qi:q.qi,candidateJ:null};return q.phase==="idle"?clear(next):{...next,active:"xz-super-bisha",xzSuperBisha:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzUpperBisha&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,target:b,j4Pack:entry.j4,j5Pack:entry.j5,upUPack:entry.xzUpU},prior=a.active==="xz-upper-bisha"?a.xzUpperBisha:null;
   const q=prior?stepSasukeXzUpperBisha(entry.xzUpperBisha,prior,opts):enterSasukeXzUpperBisha(entry.xzUpperBisha,a,input,opts);
   if(q){const next={...a,...q,qi:prior?a.qi:q.qi,candidateJ:null,xzUpU:null};return q.phase==="idle"?clear(next):{...next,active:"xz-upper-bisha",xzUpperBisha:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzGroundBisha&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,target:b,chainPack:entry.chain,j5Pack:entry.j5,downJPack:entry.xzDownJStart},prior=a.active==="xz-ground-bisha"?a.xzGroundBisha:null;
   const q=prior?stepSasukeXzGroundBisha(entry.xzGroundBisha,prior,opts):enterSasukeXzGroundBisha(entry.xzGroundBisha,a,input,opts);
   if(q){const next={...a,...q,qi:prior?a.qi:q.qi,candidateJ:null,xzDownJStart:null};return q.phase==="idle"?clear(next):{...next,active:"xz-ground-bisha",xzGroundBisha:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzDownJEnd&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,targetX:b.x};
   const q=a.active==="xz-down-j-end"?stepSasukeXzDownJEnd(entry.xzDownJEnd,a.xzDownJEnd,opts):enterSasukeXzDownJEnd(entry.xzDownJEnd,entry.xzDownJStart,a,b,input,opts);
   if(q){const next={...a,...q};
    return q.phase==="idle"?clear(next):{...next,active:"xz-down-j-end",candidateJ:null,xzDownJStart:null,xzDownJEnd:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzDownU&&c.mode===40){
   const targetReceipt=b.active==="hurt"&&b.xzDownUHit?.hp===b.hp&&b.xzDownUHit?.damage===b.currentHurtDamage?b.xzDownUHit.sample:null;
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,targetReceipt,guardEntry:entry};
   const q=a.active==="xz-down-u"?stepSasukeXzDownU(entry.xzDownU,a.xzDownU,opts):enterSasukeXzDownU(entry.xzDownU,a,input,opts);
   if(q){const next={...a,...q,...clearSasukeXzGuard(entry,a),qi:Math.min(300,a.qi+q.qiDelta)};
    return q.phase==="idle"?clear(next):{...next,active:"xz-down-u",xzDownU:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzUpU&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,j4Pack:entry.j4,downJPack:entry.xzDownJStart,target:b},q=a.active==="xz-up-u"?stepSasukeXzUpU(entry.xzUpU,a.xzUpU,opts):enterSasukeXzUpU(entry.xzUpU,a,input,opts);
   if(q){const next={...a,...q,qi:Math.min(300,a.qi+q.qiDelta)};
    return q.phase==="idle"?clear(next):{...next,active:"xz-up-u",candidateJ:null,xzDownJStart:null,xzUpU:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="sasuke_xz"&&(entry.xzThrow1||entry.xzThrow2)&&c.mode===40&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&!a.move.jumpState},buffer=sampleStockThrowButton(a.sasukeThrowButton,input.attack,poll);
   const skill=sampleStockThrowButton(a.sasukeSkillThrowButton,input.skill,poll);
   a={...a,sasukeThrowButton:buffer,sasukeSkillThrowButton:skill};
   const live=["xz-throw1","xz-throw2"].includes(a.active)?(a.xzThrow1??a.xzThrow2):null;
   const second=live?a.active==="xz-throw2":buffer.left<=0&&skill.left>0;
   const pack=second?entry.xzThrow2:entry.xzThrow1,enter=second?enterSasukeXzThrow2:enterSasukeXzThrow1,step=second?stepSasukeXzThrow2:stepSasukeXzThrow1;
   if(live||a.active==="move"&&!a.move.jumpState&&(buffer.left>0||skill.left>0)&&(input.left||input.right)){
    const bounded=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),advanced=live?bounded:advanceStockWalkPosition(bounded),s=live??enter(pack,{...a,x:advanced.x},input,{catchBuffered:true,target:b,
     attackerBody:a.cachedBodyFrame===a.frame?entry.movement.bodyArea(a.frame,advanced.x,a.y,a.facing):null,targetBody:body(b),enabled:c.actionEnabled!==false});
    if(s){const n=step(pack,s,{x:advanced.x,animation:c.animation}),actor={...a,...n,qi:Math.min(300,a.qi+n.qi-s.qi),candidateJ:null,[second?"xzThrow2":"xzThrow1"]:n,cachedBodyFrame:n.bodyWarm?n.frame:null};
     return n.pose==="idle"?clear({...actor,xzThrow1:null,xzThrow2:null}):{...actor,active:second?"xz-throw2":"xz-throw1"};}
   }
  }
  if(id==="sasuke_xz"&&entry.xzGroundU&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,x:a.x,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,downJPack:entry.xzDownJStart},s=a.active==="xz-ground-u"?stepSasukeXzGroundU(entry.xzGroundU,a.xzGroundU,opts):enterSasukeXzGroundU(entry.xzGroundU,a,b,input,opts);
   if(s){const next={...a,...s,qi:Math.min(300,a.qi+s.qiDelta)};
    return s.phase==="idle"?clear(next):{...next,active:"xz-ground-u",candidateJ:null,xzDownJStart:null,xzGroundU:s,cachedBodyFrame:s.bodyWarm?s.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzDownJStart&&c.mode===40){
   const opts={...c,enabled:c.actionEnabled!==false,constrainedX:resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x,targetBody:body(b),chainPack:entry.chain,guardEntry:entry};
   const q=a.active==="xz-down-j-start"?stepSasukeXzDownJStart(entry.xzDownJStart,a.xzDownJStart,opts):enterSasukeXzDownJStart(entry.xzDownJStart,a,input,opts);
   if(q){const next={...a,...q,...clearSasukeXzGuard(entry,a),qi:Math.min(300,a.qi+q.qiDelta)};
    return q.phase==="idle"?clear(next):{...next,active:"xz-down-j-start",candidateJ:null,xzDownJStart:q,cachedBodyFrame:q.bodyWarm?q.frame:null};}
  }
  if(id==="gaara"&&entry.gaaraAir&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===500)){
   const dive=isOriginalGaaraAirUImpact(entry.gaaraAirUImpact)?(a.active==="gaara-air-u"?stepGaaraAirU(entry.gaaraAir,a,c):enterGaaraAirU(entry.gaaraAir,{...a,actorSymbol:500},input,c)):null;
   const air=dive??(a.active==="gaara-air-j"?stepGaaraAirJ(entry.gaaraAir,a,c):enterGaaraAirJ(entry.gaaraAir,{...a,actorSymbol:500},input,c));
   if(air){
    if(air.phase==="return"){const m=air.move;return {...a,...m.jumpState,...m.actor,move:m,gaaraAirJ:null,gaaraAirU:null,active:"move",actionLabel:"落",grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
    const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
    return {...a,...air,actorSymbol:500,active:dive?"gaara-air-u":"gaara-air-j",gaaraAirJ:dive?null:air,gaaraAirU:dive?air:null,qi:Math.min(300,a.qi+(dive?.qiDelta??0)),candidateJ:null,grounded:!air.inAir,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?air.frame:a.cachedBodyFrame};
   }
  }
  if(id==="neji"&&entry.nejiAir&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===539)){
   const u=entry.nejiAirUImpact?(a.active==="neji-air-u"?stepNejiAirU(entry.nejiAir,a,c):enterNejiAirU(entry.nejiAir,{...a,actorSymbol:539},input,c)):null;
   const air=u??(a.active==="neji-air-j"?stepNejiAirJ(entry.nejiAir,a,c):enterNejiAirJ(entry.nejiAir,{...a,actorSymbol:539},input,c));
   if(air){
    if(air.phase==="return"){const m=air.move;return {...a,...m.jumpState,...m.actor,move:m,nejiAirJ:null,nejiAirU:null,active:"move",actionLabel:"落",grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
    const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
    return {...a,...air,actorSymbol:539,active:u?"neji-air-u":"neji-air-j",nejiAirJ:u?null:air,nejiAirU:u?air:null,qi:Math.min(300,a.qi+(u?.qiDelta??0)),candidateJ:null,grounded:!air.inAir,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?air.frame:a.cachedBodyFrame};
   }
  }
  if(id==="neji"&&entry.nejiAirDashClip&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===539)){
   const dash=stepNejiAirDash(entry,{...a,actorSymbol:539,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true},b,input,c);if(dash)return dash;
  }
  if(id==="gaara"&&entry.gaaraAirDashClip&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===500)){
   const dash=stepGaaraAirDash(entry,{...a,actorSymbol:500,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true},b,input,c);if(dash)return dash;
  }
  if(id==="kakashi"&&entry.kakashiAirJ&&a.slot==="p2"&&c.mode===40){
   const air=stepKakashiAirJ(entry.kakashiAirJ,a,input,c);
   if(air)return air;
   if(c.worldRan!==false&&a.active==="move")consumeKakashiAirStrikeGrant(a.move);
  }
  if(id==="konan"&&entry.konanBisha&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===561)){
   const wall=c.outerTick??c.tick;
   if(a.konanBishaButton?.wall!==wall)a={...a,konanBishaButton:sampleStockThrowButton(a.konanBishaButton,input.super,{wall})};
   const button=a.konanBishaButton,token=button.left>0?button.wall+button.left:null;
   if(token!==null&&a.konanBishaWanted?.token!==token){
    const air=a.inAir||["konan-air-j","konan-air-u"].includes(a.active)||a.konanBisha?.kind==="air";
    const kind=air?"air":input.down?"super":input.up?"upper":"normal";a={...a,konanBishaWanted:F({token,kind})};
   }
   const kind=a.konanBishaWanted?.kind,pressed=token!==null&&token!==a.konanDirectionToken&&kind==="air";
   if(a.konanBisha?.kind==="air"||pressed){
    const n=stepKonanBisha(entry,a,{...input,air:true,super:pressed},c);
    if(n){const next={...n,konanDirectionToken:token??a.konanDirectionToken};if(konanBishaEnded(next)){retireKonanBisha(entry,next);return clear(next);}return next;}
   }
  }
  if(id==="konan"&&(entry.konanAirJ||entry.konanAirU)&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===561)){
   const u=entry.konanAirU&&(a.active==="konan-air-u"?stepKonanAirU(entry.konanAirU,a,c):enterKonanAirU(entry.konanAirU,entry.konanAirJ,{...a,actorSymbol:561},input,c));
   const air=u??(a.active==="konan-air-j"?stepKonanAirJ(entry.konanAirJ,a,input,c):enterKonanAirJ(entry.konanAirJ,{...a,actorSymbol:561},input,c));
   if(air){
    if(air.phase==="return"){const m=air.move;return {...a,...m.jumpState,...m.actor,move:m,konanAirJ:null,konanAirU:null,active:"move",actionLabel:"落",grounded:!m.jumpState.inAir,cachedBodyFrame:null};}
    const gap=Math.max(0,(a.hitGap??0)-Number(c.animation));
    return {...a,...air,actorSymbol:561,active:u?"konan-air-u":"konan-air-j",konanAirJ:u?null:air,konanAirU:u?air:null,konanDash:null,candidateJ:null,grounded:!air.inAir,hitGap:gap,canBeHit:!gap,isAllowBeHit:!gap,cachedBodyFrame:c.animation?air.frame:a.cachedBodyFrame};
   }
  }
  if(id==="konan"&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===561)){
   if(entry.konanThrows){
    const {actor,next}=pollKonanThrow(entry.konanThrows,a,b,input,c,body,resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}).x);
    a=actor;
    if(next?.phase==="idle")return clear(a);
    if(next)return {...a,...next,active:"konan-throw",candidateJ:null,konanThrow:next,
      qi:Math.min(300,a.qi+next.qiDelta),cachedBodyFrame:next.bodyWarm?next.frame:null};
   }
   if(entry.konanBisha){
    const button=a.konanBishaButton,token=button.left>0?button.wall+button.left:null;
    // Air and directional edge reservations never become neutral ground I on release.
    const kind=a.konanBishaWanted?.kind,pressed=token!==null&&token!==a.konanDirectionToken&&["normal","upper","super"].includes(kind);
    const n=stepKonanBisha(entry,a,{...input,up:kind==="upper",down:kind==="super",actualDown:input.down===true,super:pressed},{...c,camera});
    if(n){const next={...n,konanDirectionToken:token??a.konanDirectionToken};if(konanBishaEnded(next)){retireKonanBisha(entry,next);return clear(next);}return next;}
   }
   if(a.konanDash&&a.active!=="dash")a={...a,konanDash:null};
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const dash=stepKonanGroundDash(entry,{...a,actorSymbol:561,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true},b,input,c);if(dash)return dash;
  }
  if(id==="kenpachi"&&entry.kenpachiAirDashFx){if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};const dash=stepKenpachiDash(entry,a,b,input,c);if(dash)return dash;}
  if(id==="sasuke_xz"&&entry.xzAirDashFx){if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};const dash=stepSasukeXzAirDash(entry,a,b,input,c);if(dash)return dash;}
  if(id==="sasuke_xz"&&entry.xzAirBisha&&c.mode===40){
   const opts={...c,camera,enabled:c.actionEnabled!==false,x:a.x,y:a.y},prior=a.active==="xz-air-bisha"?a.xzAirBisha:null,s=prior?stepSasukeXzAirBisha(entry.xzAirBisha,prior,opts):enterSasukeXzAirBisha(entry.xzAirBisha,a,input,opts);
   if(s){const next={...a,...s,qi:prior?a.qi:s.qi,grounded:!s.inAir,xzAirJ:null};
    if(s.phase==="fall")return resumeSasukeXzAirBisha(entry.xzAirBisha,next,s,c.tick);
    return s.phase==="idle"?clear({...next,xzAirJSpent:false}):{...next,active:"xz-air-bisha",xzAirBisha:s,xzAirJSpent:true,cachedBodyFrame:s.bodyWarm?s.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.xzAirU&&c.mode===40){
   const opts={...c,camera,enabled:c.actionEnabled!==false,x:a.x,y:a.y},s=a.active==="xz-air-u"?stepSasukeXzAirU(entry.xzAirU,a.xzAirU,opts):enterSasukeXzAirU(entry.xzAirU,a,input,opts);
   if(s){const next={...a,...s,grounded:!s.inAir,xzAirJ:null};
    return s.phase==="idle"?clear({...next,xzAirJSpent:false}):{...next,active:"xz-air-u",xzAirU:s,xzAirJSpent:true,cachedBodyFrame:s.bodyWarm?s.frame:null};}
  }
  if(id==="sasuke_xz"&&entry.airJ){
   if(a.xzAirCounter)return stepSasukeXzAirJCounter(a,{...c,camera});
   const opts={...c,camera,enabled:c.actionEnabled!==false};
   const s=a.active==="xz-air-j"?stepSasukeXzAirJ(entry.airJ,a.xzAirJ,input,{...opts,x:a.x,y:a.y}):enterSasukeXzAirJ(entry.airJ,a,input,opts);
   if(s){if(s.phase==="fall")return resumeSasukeXzAirJ(a,s,c.tick);
    return {...a,...s,active:"xz-air-j",xzAirJ:s,xzAirJSpent:true,grounded:!s.inAir,cachedBodyFrame:s.bodyWarm?s.frame:null};}
  }
  if(id==="sasuke"&&entry.airDashFx){
   // The F47 release is a one-wall event; never keep it on the next idle or jump.
   if(a.sasukeDash&&a.active!=="dash")a={...a,sasukeDash:null};
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const cancel=c.actionEnabled!==false&&hasSasukeGroundDashBishaGrant(a)&&input.super&&!(input.up&&input.down)&&a.qi>=(input.down?300:100);
   const d=cancel?null:stepSasukeAirDash(entry,a,b,input,c);if(d)return d;
  }
  if(id==="sasuke"&&entry.airU&&c.mode===40){
   const active=a.active==="sasuke-air-u"?a.sasukeAirU:null,jump=a.active==="move"?a.move?.jumpState:null,chain=a.active==="sasuke-air-j"?a.sasukeAirJ:null;
   if(active&&a.grounded&&input.attack){
    const j=enterSasukeFirstJ(a,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,airU:active});
    if(j){
     const n=stepSasukeFirstJ(j,{animation:c.animation,input:{},chainPack:entry.j2,j3Pack:entry.j3});
     return {...a,...n,active:"candidate-j",candidateJ:n,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,sasukeAirU:null,sasukeAirULandedJ:true};
    }
   }
   if(active||(jump||chain)&&input.skill){
    const base=active||chain?a:{...jump,x:a.x,y:a.y,facing:a.facing};
    let physics=stepStockJumpPhysics({...base,isFighter:true,isAlive:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
    const src=active??enterSasukeAirU(entry.airU,{...a,x:physics.x,y:physics.y},input,{alive:a.alive,airborne:physics.inAir,airHitTimes:a.sasukeAirJSpent?0:1,j:chain,enabled:c.actionEnabled!==false});
    if(src){
     if(!active)physics={...physics,vecX:0,vecY:0,dampingX:0,dampingY:0,controllerOnFloor:false,isApplyG:true};
     const n=stepSasukeAirU(entry.airU,src,{animation:c.animation,physical:physics});
     const actor={...a,...physics,...n,grounded:!n.inAir,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,sasukeAirJ:null,sasukeAirJSpent:n.airHitTimes===0};
     if(n.phase==="idle")return clear(actor);
     const move=n.enteredFloor?{...a.move,evidence:{...a.move.evidence,tick:c.tick,event:"land"}}:a.move;
     return {...actor,active:"sasuke-air-u",sasukeAirU:n,move};
    }
   }
  }
  if(id==="sasuke"&&entry.airJ&&c.mode===40){
   const active=a.active==="sasuke-air-j"?a.sasukeAirJ:null,jump=a.move?.jumpState;
   if(active||a.active==="move"&&jump&&input.attack&&!a.sasukeAirJSpent){
    const physicalBase=active?a:{...jump,x:a.x,y:a.y,facing:a.facing};
    let physics=stepStockJumpPhysics({...physicalBase,isFighter:true,isAlive:true},{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
    const src=active??enterSasukeAirJ(entry.airJ,{...a,x:physics.x,y:physics.y},input,{alive:a.alive,airborne:physics.inAir,airHitTimes:1,enabled:c.actionEnabled!==false});
    if(src){
     if(!active)physics={...physics,vecX:0,vecY:0,dampingX:0,dampingY:0,controllerOnFloor:false,isApplyG:true};
     const n=stepSasukeAirJ(entry.airJ,src,input,{animation:c.animation,enabled:c.actionEnabled!==false,physical:physics,speedPlus:c.speedPlus??.5});
     const actor={...a,...physics,...n,grounded:!n.inAir,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,sasukeAirJSpent:true};
     if(n.pose==="idle")return clear(actor);
     if(n.pose==="handoff"){
      const seed=createJumpPreviewState(createStockWalk(id,actor)),jump=createStockJump(id,{...physics,x:n.x,y:n.y,facing:n.facing,inAir:n.inAir,controllerOnFloor:false,jumpTimes:0});
      let move=resumeJumpAfterDash(seed,jump,c.tick);
      const v={gravity:physics.gravity,vecY:n.vecY,dampingY:physics.dampingY};
      if(n.inAir)move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v},evidence:{...move.evidence,event:"air-j-end"}};
      return {...actor,...move.actor,move,active:"move",actionState:0,actionLabel:move.actor.frame===67?"落":"落地",cachedBodyFrame:null,grounded:!n.inAir,sasukeAirJ:null};
     }
     return {...actor,active:"sasuke-air-j",sasukeAirJ:n};
    }
   }
  }
  if(id==="chad"&&entry.chadGuard&&c.mode===40){
   const dash=stepChadGroundDash(entry,a,b,input,c);if(dash)return dash;
   if(a.chadDefenseResume&&c.animation)a={...a,chadDefenseResume:false,isAllowBeHit:true,canBeHit:true};
   const fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera}),guard=stepChadDefense(entry,a,input,c,fixed,clear);
   if(guard?.grant==="roof-drop"){
    const walk={...createStockWalk("chad",a),actionState:a.actionState},reset={...a,active:"move",chadDefenseGrant:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,move:createJumpPreviewState(walk)};
    return base(reset,b,input,{...c,narutoAirJump:true});
   }
   if(guard?.grant==="super-bisha"){/* Preserve the signed guard for the native S+I admission below. */}
   else if(guard?.grant){
    a=leaveChadDefense(advanceStockWalkPosition(fixed),clear);
    if(guard.grant==="down-j"&&input.skill)input={...input,skill:false};
   }else if(guard)return guard;
  }
  if(id==="chad"&&entry.chadGroundU&&c.mode===40&&c.actionEnabled!==false&&readChadGroundGrant(entry,a,input)){
   // BaseGameSprite.renderVelocity occurs before doAction resets primary velocity.
   const prior=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});
   a=clear({...a,x:prior.x+((a.vecX??0)+(a.vec2X??0))*(c.speedPlus??.5)});
  }
  let fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});
  if(c.mode===40&&entry.zySuperBisha&&a.slot==="p2"){
   const prior=a.active==="zy-super-bisha"?a.zySuperBisha:null,src=prior??enterSasukeZySuperBisha(entry,{...a,actorSymbol:symbol},input,{...c,enabled:c.actionEnabled!==false,constrainedX:fixed.x});
   if(src){
    const n=stepSasukeZySuperBisha(entry.zySuperBisha,src,{...c,x:prior?fixed.x:src.x}),actor={...a,...n,...(a.active==="guard"?clearSasukeXzGuard(entry,a):{}),qi:prior?a.qi:src.qi,candidateJ:null,zyDownJ:null,zyDownU:null,zySuperBisha:n,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:n.bodyWarm?n.frame:null};
    return n.pose==="idle"?{...clear(actor),zySuperBisha:null}:actor;
   }
  }
  if(c.mode===40&&entry.zyGroundBisha&&entry.zyUpperBisha&&a.slot==="p2"){
   const prior=a.active==="zy-bisha"?a.zyBisha:null,src=prior??enterSasukeZyBisha(entry,{...a,actorSymbol:symbol},input,{...c,enabled:c.actionEnabled!==false,constrainedX:fixed.x});
   if(src){
    const pack=src.kind==="ground"?entry.zyGroundBisha:entry.zyUpperBisha,n=stepSasukeZyBisha(pack,src,{...c,target:b,x:prior?fixed.x:src.x,y:prior?fixed.y:src.y});
    const actor={...a,...n,qi:prior?a.qi:src.qi,candidateJ:null,zyDownJ:null,zyUpJ:null,zyGroundU:null,zyDownU:null,zyUpU:null,zyBisha:n,gravityEnabled:n.isApplyG,isAllowBeHit:true,canBeHit:true,cachedBodyFrame:n.bodyWarm?n.frame:null};
    return n.pose==="idle"?{...clear(actor),zyBisha:null}:actor;
   }
  }
  if(id==="sasuke_zy"&&entry.zyChain&&c.mode===40&&a.slot==="p2"){
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const opts={...c,entry,enabled:c.actionEnabled!==false};
   const r=a.active==="dash"&&isStockSasukeZyDash(a.zyDash)?stepSasukeZyDash(entry.dash,a.zyDash,{...opts,host:a}):input.dash?enterSasukeZyDash(entry.dash,a,input,opts):null;
   if(r){
    const n={...a,...r.actor,candidateJ:null,zyDownJ:null,zyUpJ:null,zyGroundU:null,zyDash:isStockSasukeZyDash(r.actor)?r.actor:null,zyDashReceipt:r.receipt,dashUsed:!!input.dash,gravityEnabled:r.actor.isApplyG};
    return n.active==="move"?{...clear(n),zyDash:null,zyDashReceipt:r.receipt,dashUsed:n.dashUsed}:n;
   }
  }
  if(id==="sasuke_zy"&&entry.zyDownU&&c.mode===40&&a.slot==="p2"){
   if(a.xzGuardResume&&c.animation)a={...a,xzGuardResume:false,canBeHit:true,isAllowBeHit:true};
   // setDefenseAction grants skill1 and zhao2. Respect native input priority;
   // recovery, unsigned poses or another actor's receipt cannot grant either.
   const cancel=c.actionEnabled!==false&&!a.defenseHiting&&(hasSasukeXzGuardGrant(entry,a)||hasCursedSasukeRecoveryGrant(entry,a))&&input.down&&!input.up&&!input.jump&&!input.dash&&!input.super&&!input.left&&!input.right&&(input.attack||input.skill);
   if(cancel){
    const neutral=clear({...advanceStockWalkPosition(fixed),...clearSasukeXzGuard(entry,a)});
    if(input.attack&&input.skill)input={...input,skill:false};
    a=neutral;
   }else{const g=stepSasukeXzGuard(entry,a,input,c);if(g)return g;}
  }
  if(c.mode===40&&entry.zyThrows&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
   const attackBuffer=sampleStockThrowButton(a.zyCatchJ,input.attack,poll),skillBuffer=sampleStockThrowButton(a.zyCatchU,input.skill,poll);
   a={...a,zyCatchJ:attackBuffer,zyCatchU:skillBuffer};const actor={...a,actorSymbol:symbol},o={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer};
   const k=a.zyThrow?.throwKind,n=a.active==="zy-throw"?zyThrows.step(k,entry.zyThrows,a.zyThrow,o):zyThrows.enter(1,entry.zyThrows,actor,b,input,o)??zyThrows.enter(2,entry.zyThrows,actor,b,input,o);
   if(n){const next={...a,...n,zyThrow:n,active:"zy-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(next),zyThrow:null}:next;}
  }
  if(id==="sasuke_zy"&&entry.zyUpU&&c.mode===40&&a.slot==="p2"&&c.actionEnabled!==false&&a.grounded&&input.jump&&!input.attack&&!input.skill&&!input.super&&!input.dash&&!input.down){
   const j3=a.active==="candidate-j"&&a.actionLabel==="砍3"&&a.frame>=193&&a.frame<201&&a.candidateJ?.frame===a.frame&&isSasukeZyChainClock(a.candidateJ);
   const wu=a.active==="zy-up-u"&&a.frame===a.zyUpU?.frame&&sasukeZyUpUGrant(entry.zyUpU,a.zyUpU,"jump");
   if(j3||wu)return base(clear({...a,x:advanceStockWalkPosition(fixed).x,y:fixed.y}),b,input,c);
  }
  if(id==="sasuke_zy"&&entry.zyUpU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="zy-up-u"?a.zyUpU:null,src=prior??enterSasukeZyUpU(entry.zyUpU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled:c.actionEnabled!==false,upJPack:entry.zyUpJ});
   if(prior&&c.actionEnabled!==false){const j=enterSasukeZyUpJ(entry.zyUpJ,{...a,actorSymbol:symbol,x:fixed.x,y:fixed.y},input,{upUPack:entry.zyUpU});
    if(j){const n=stepSasukeZyUpJ(entry.zyUpJ,j,{animation:c.animation,constrainedX:j.x});return {...a,...n,zyUpU:null,zyUpJ:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-up-j",cachedBodyFrame:n.bodyWarm?n.frame:null};}
   }
   if(src){const n=stepSasukeZyUpU(entry.zyUpU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,zyUpJ:null,zyUpU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-up-u",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.pose==="idle"?clear(next):next;}
  }
  if(id==="sasuke_zy"&&entry.zyGroundU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="zy-ground-u"?a.zyGroundU:null,src=prior??enterSasukeZyGroundU(entry.zyGroundU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},entry.zyThrows&&input.skill?{...input,left:false,right:false}:input,{enabled:c.actionEnabled!==false});
   if(src){const n=stepSasukeZyGroundU(entry.zyGroundU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,zyGroundU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-ground-u",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.pose==="idle"?clear(next):next;}
  }
  if(id==="sasuke_zy"&&entry.zyDownU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="zy-down-u"?a.zyDownU:null,enabled=c.actionEnabled!==false;
   if(prior&&enabled){const j=enterJ({...fixed,actorSymbol:966},input,{alive:a.alive,grounded:a.grounded,downUPack:entry.zyDownU,fromDownU:prior});if(j){const n=stepJ(j,{animation:c.animation,chainPack:entry.zyChain,constrainedX:j.x});return {...a,...n,active:"candidate-j",candidateJ:n,zyDownU:null,cachedBodyFrame:c.animation?n.frame:null};}}
   const src=prior??enterSasukeZyDownU(entry.zyDownU,{...a,actorSymbol:symbol,x:fixed.x,y:fixed.y},input,{enabled});
   if(src){const n=stepSasukeZyDownU(entry.zyDownU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,zyDownU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-down-u",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.pose==="idle"?clear(next):next;}
  }
  if(id==="sasuke_zy"&&entry.zyUpJ&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="zy-up-j"?a.zyUpJ:null,enabled=c.actionEnabled!==false;
   const src=prior??enterSasukeZyUpJ(entry.zyUpJ,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled});
   if(src){
    const extra=a.vec2X??0,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0,n=stepSasukeZyUpJ(entry.zyUpJ,src,{animation:c.animation,constrainedX:(prior?fixed.x:src.x)+extra*.5});
    const next={...a,...n,candidateJ:null,zyUpJ:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-up-j",cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0))};
    return n.pose==="idle"?clear(next):next;
   }
  }
  if(id==="sasuke_zy"&&entry.zyDownJ&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="zy-down-j"?a.zyDownJ:null,enabled=c.actionEnabled!==false;
   if(prior&&enabled){const j=enterJ({...fixed,actorSymbol:966},input,{alive:a.alive,grounded:a.grounded,downPack:entry.zyDownJ,fromDownJ:prior});
    if(j){const n=stepJ(j,{animation:c.animation,chainPack:entry.zyChain,constrainedX:j.x});return {...a,...n,active:"candidate-j",candidateJ:n,zyDownJ:null,cachedBodyFrame:c.animation?n.frame:null};}}
   const src=prior??enterSasukeZyDownJ(entry.zyDownJ,{...a,actorSymbol:symbol,x:fixed.x,y:fixed.y},input,{enabled});
   if(src){const n=stepSasukeZyDownJ(entry.zyDownJ,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,zyDownJ:n,qi:Math.min(300,a.qi+n.qiDelta),active:"zy-down-j",cachedBodyFrame:n.bodyWarm?n.frame:null};
    return n.pose==="idle"?clear(next):next;}
  }
  const upperRelease=ground?.releaseUpper?.(entry,a,b,input,c,fixed.x,clear,body,base);
  if(upperRelease?.next)return upperRelease.next;if(upperRelease?.actor){a=upperRelease.actor;fixed=resolveStagePosition({...a,isFighter:true},{stage:c.stage,camera});}
  if(ground?.pollThrow){
   const poll=ground.pollThrow(entry,a,b,input,c,body,fixed.x,clear);a=poll.actor;
   if(poll.next)return poll.next;
   if(poll.remainingInput)input=poll.remainingInput;
  }
  if(c.mode===40&&entry.didalaThrow1&&a.slot==="p2"){
   const {actor,next}=pollDidalaThrow(entry,a,b,input,c,body,fixed.x);
   a=actor;
   if(next){
    if(next.phase==="idle")return clear(a);
    return {...a,...next,qi:Math.min(300,a.qi+next.qiDelta),didalaThrow:next,active:"didala-throw",cachedBodyFrame:next.bodyWarm?next.frame:null};
   }
  }
  if(c.mode===40&&entry.kenpachiThrow1&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
   const attackBuffer=sampleStockThrowButton(a.kenpachiCatchBuffer,input.attack,poll),skillBuffer=sampleStockThrowButton(a.kenpachiCatchSkill,input.skill,poll);a={...a,kenpachiCatchBuffer:attackBuffer,kenpachiCatchSkill:skillBuffer};
   const n=tickKenpachiThrow(entry,{...a,actorSymbol:symbol},b,input,{...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer});
   if(n){const q={...a,...n,candidateJ:null,kenpachiThrow:n,active:"kenpachi-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?clear(q):q;}
  }
  if(c.mode===40&&entry.uryuuThrow1&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
   const attackBuffer=sampleStockThrowButton(a.uryuuCatchBuffer,input.attack,poll),skillBuffer=sampleStockThrowButton(a.uryuuCatchSkill,input.skill,poll);
   a={...a,uryuuCatchBuffer:attackBuffer,uryuuCatchSkill:skillBuffer};
   const options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer},actor={...a,actorSymbol:symbol};
   const n=a.active==="uryuu-throw"?(a.uryuuThrow.throwKind===2?stepUryuuThrow2(entry.uryuuThrow2,a.uryuuThrow,options):stepUryuuThrow1(entry.uryuuThrow1,a.uryuuThrow,options)):
    enterUryuuThrow1(entry.uryuuThrow1,actor,b,input,options)??enterUryuuThrow2(entry.uryuuThrow2,actor,b,input,options);
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),uryuuThrow:n,active:"uryuu-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(actor),uryuuThrow:null,isCross:false}:actor;}
  }
  if(id==="uryuu"&&entry.uryuuGuard&&c.mode===40&&a.slot==="p2"){
   if(a.uryuuDefenseResume&&c.animation)a={...a,uryuuDefenseResume:false,canBeHit:true,isAllowBeHit:true};
   const g=uryuuGuard.step(entry,a,input,c,fixed,clear);
   if(g?.grant==="roof-drop"){
    const walk={...createStockWalk(id,a),actionState:a.actionState};
    return base({...a,...clearUryuuGuard(a),active:"move",move:createJumpPreviewState(walk)},b,input,{...c,uryuuGuardRoofDrop:true});
   }
   if(g&&!g.grant)return g;
  }
  if(id==="uryuu"&&entry.uryuuDownU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-down-u"?a.uryuuDownU:null;
   const src=prior??enterUryuuDownU(entry.uryuuDownU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled:c.actionEnabled!==false});
   if(src){
    const n=stepUryuuDownU(entry.uryuuDownU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),actor={...a,...n,...clearUryuuGuard(a),candidateJ:null,uryuuDownU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-down-u",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(actor):actor;
   }
  }
  if(id==="kenpachi"&&entry.kenpachiNeutralBisha&&c.mode===40&&a.slot==="p2"){
   const old=a.active==="kenpachi-bisha"?a.kenpachiBisha:null,superCast=old?isKenpachiSuper(entry,old):!!input.down&&!!entry.kenpachiSuperOpen,p=kenArt(entry,old?.group??(input.up?"upper-bisha":"neutral-bisha"));
   const gate={entry,enabled:c.actionEnabled!==false,x:fixed.x,speedPlus:c.speedPlus??.5},q=old??(superCast?enterKenpachiSuper(entry,{...a,actorSymbol:symbol},input,gate):enterKenpachiGroundBisha(p,{...a,actorSymbol:symbol},input,gate));
   if(q){const gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    const n=old?superCast?stepKenpachiSuper(entry,q,{animation:c.animation,constrainedX:fixed.x,speedPlus:c.speedPlus??.5,currentHurtSample:b.active==="hurt"&&b.kenpachiSuperCurrent?.hp===b.hp?b.kenpachiSuperCurrent.sample:null}):stepKenpachiGroundBisha(p,q,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,x:fixed.x,y:fixed.y,vec2X:a.vec2X??0,damping2X:a.damping2X??0,target:b}):q,actor={...a,...n,...(a.hitGap>0?{hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0}:{}),...(!old&&a.active==="guard"?leaveKenpachiGuard():{}),active:"kenpachi-bisha",kenpachiBisha:n,kenpachiGround:null,candidateJ:null,grounded:!n.inAir,qi:Math.max(0,a.qi+n.qiDelta),cachedBodyFrame:n.bodyWarm?n.frame:null};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,fighter:id,isApplyG:true,controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:n.group==="upper-bisha"?752:639,jumpTimes:a.move?.jumpState?.jumpTimes??2});return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,kenpachiBisha:null};}
    return n.phase==="idle"?clear(actor):actor;
   }}
  if(id==="kenpachi"&&entry.kenpachiShock&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="kenpachi-variant"?a.kenpachiVariant:null;
   if(hasKenpachiVariantLandingAttackGrant(prior)&&c.actionEnabled!==false){
    const j=enterKenpachiFirstJ({...a,x:fixed.x,actorSymbol:symbol},input,{alive:a.alive,grounded:a.grounded,fromLanding:true});
    if(j)return {...a,...j,kenpachiVariant:null,candidateJ:j,active:"candidate-j",cachedBodyFrame:j.frame};
   }
   const entered=enterKenpachiVariant(entry.kenpachiGround,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:fixed.x,speedPlus:c.speedPlus??.5});
   const src=entered??prior;
   if(src){
    const n=entered??stepKenpachiVariant(entry.kenpachiGround[src.group],src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,constrainedX:fixed.x,constrainedY:fixed.y});
    const actor={...a,...n,...(entered&&a.active==="guard"?leaveKenpachiGuard():{}),candidateJ:null,kenpachiGround:null,kenpachiVariant:n,qi:Math.min(300,a.qi+n.qiDelta),active:"kenpachi-variant",cachedBodyFrame:n.bodyWarm?n.frame:null};
    return n.phase==="idle"?{...clear(actor),kenpachiVariant:null}:actor;
   }
  }
  // Both authentic stand/walk catch grants precede all direction skills.
  if(id==="kenshin"&&isKenshinDefenseEntry(entry)&&c.mode===40&&a.slot==="p2"&&a.id==="kenshin"&&(a.actorSymbol==null||a.actorSymbol===618)){
   const clock=stepKenshinThrow1(entry.kenshinThrow1,a,{...c,constrainedX:fixed.x,constrainedY:fixed.y})??stepKenshinThrow2(entry.kenshinThrow2,a,{...c,camera});
   if(clock){
    const n={...a,...clock,active:"kenshin-throw",kenshinThrow:clock,kenshinCatchReserved:null,qi:Math.min(300,a.qi+clock.qiDelta),cachedBodyFrame:clock.bodyWarm?clock.frame:null};
    if(clock.phase==="fall"){
     const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,phase:"action-end",controllerOnFloor:false,jumping:false,falling:false});
     const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:505,jumpTimes:a.move?.evidence?.jumpTimes??2,event:"kenshin-throw2-fall"});
     return {...n,...move.actor,move,active:"move",pose:"jump",actionLabel:"落",actionState:0,grounded:false,cachedBodyFrame:null,kenshinThrow:null};
    }
    return clock.phase==="idle"?clear(n):n;
   }
   const poll=c.actionEnabled!==false&&a.alive&&a.grounded&&!a.inAir&&!fixed.inAir&&!a.hitGap&&a.active==="move"&&!a.move?.jumpState&&
    a.actionState===0&&(a.pose==="idle"&&a.frame===1||a.pose==="walk"&&a.frame>=10&&a.frame<=20);
   const options={poll,wall:c.outerTick??c.tick};
   const j=sampleStockThrowButton(a.kenshinCatchJ,input.attack,options),u=sampleStockThrowButton(a.kenshinCatchU,input.skill,options);
   const prior=a.kenshinCatchReserved,p=poll?advanceStockWalkPosition(fixed):a,ab=poll?body({...a,x:p.x,y:p.y}):null,tb=poll?body(b):null;
   const held=prior&&(input.attack||input.skill),geometry=!!(poll&&b.alive&&stockJAllowsCatch(p,{attackerBody:ab,targetBody:tb,targetY:b.y,targetActionState:b.actionState}));
   const kind=poll&&(held?prior.kind:(input.left||input.right)&&(j.left||u.left)&&geometry?(j.left?1:2):0);
   const reserved=kind?{kind,wall:held?prior.wall:options.wall,buffer:kind===1?j.left:u.left}:null;
   const gate={eligible:poll,geometry,body:ab,target:tb,targetState:b.actionState,dy:p.y-b.y};
   a={...a,kenshinCatchJ:j,kenshinCatchU:u,kenshinCatchReserved:reserved,kenshinCatchGate:gate};
   if(kind&&!held){
    const enter=kind===1?enterKenshinThrow1:enterKenshinThrow2,pack=kind===1?entry.kenshinThrow1:entry.kenshinThrow2;
    const src=enter(pack,{...a,actorSymbol:symbol},b,input,{enabled:poll,animation:c.animation,body:ab,targetBody:tb,priorX:p.x,priorY:p.y,attackBuffer:j,skillBuffer:u});
    if(src)return {...a,...src,active:"kenshin-throw",kenshinThrow:src,kenshinCatchReserved:null,qi:Math.min(300,a.qi+src.qiDelta),cachedBodyFrame:src.bodyWarm?src.frame:null};
   }
   if(reserved){
    // No X animation is supplied; consume this gesture rather than converting
    // an admitted throw to a different ordinary attack after six main ticks.
    const n=base(a,b,{}, {...c,roleAirJump:true});
    return {...n,kenshinCatchJ:j,kenshinCatchU:u,kenshinCatchReserved:reserved,kenshinCatchGate:gate};
   }
  }
  if(c.mode===40&&entry.kenshinBisha&&a.slot==="p2"){
   const old=ownsKenshinBisha(entry,a),button=a.kenshinBishaButton,token=button?.left>0?button.wall+button.left:null;
   const reserved=!old&&token!=null&&(a.kenshinBishaReserve===token||reservesKenshinSuperBisha(entry,a,input,c));
   if(reserved||a.kenshinBishaReserve!=null)a={...a,kenshinBishaReserve:reserved?token:null};
   const n=old?stepKenshinBisha(entry,a,b,{...c,camera},body(b)):reserved?null:enterKenshinBisha(entry,{...a,actorSymbol:symbol},{...input,super:button?.left>0},{...c,camera});
   if(n){const gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0,actor={...a,...(n.group==="super"?clearKenshinDefense(a):{}),...n,active:"kenshin-bisha",kenshinBisha:n,qi:old?a.qi:n.qi,candidateJ:null,kenshinFloorDash:null,kenshinCatchReserved:null,airDash:false,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true,grounded:!n.inAir,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,cachedBodyFrame:n.bodyWarm?n.frame:null};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,phase:"action-end",controllerOnFloor:false,jumping:false,falling:false}),move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:n.frame,jumpTimes:a.move?.evidence?.jumpTimes??2,event:"kenshin-bisha-fall"});return {...actor,...move.actor,move,active:"move",pose:"jump",actionLabel:"落",actionState:0,grounded:false,cachedBodyFrame:null,kenshinBisha:null};}
    return n.phase==="idle"?clear(actor):actor;
   }
  }
  if(c.mode===40&&entry.kenshinUpU&&a.slot==="p2"){
   const n=stepKenshinUpU(entry,a,input,{...c,camera});if(n)return n.active==="idle"?clear(n):n;
  }
  if(c.mode===40&&entry.kenshinAir&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===618)){
   if(a.kenshinFloorDash&&a.active!=="dash")a={...a,kenshinFloorDash:null};
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const floor=stepKenshinFloorDash(entry,{...a,actorSymbol:symbol,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true},b,input,c);
   if(floor)return floor;
   const dash=stepKenshinAirDash(entry,{...a,actorSymbol:symbol},b,input,c);
   if(dash)return dash;
   const next=stepKenshinAir(entry.kenshinAir,{...a,actorSymbol:symbol},input,{...c,camera});
   if(next)return next.active==="idle"?clear(next):next;
  }
  if(c.mode===40&&entry.kenpachiAirJ&&a.slot==="p2"){
   const n=tickKenpachiAir(entry,{...a,actorSymbol:symbol},input,{...c,camera,enabled:c.actionEnabled!==false});
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),kenpachiAir:n,kenpachiAirSpent:true,candidateJ:null,active:"kenpachi-air",grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null};
    if(n.phase==="idle")return {...clear(actor),kenpachiAir:null,kenpachiAirSpent:false};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,fighter:id,controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:94,jumpTimes:0,event:"kenpachi-air-j-end",deferLanding:true});return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:!n.inAir,cachedBodyFrame:null,kenpachiAir:null};}
    return actor;}
  }
  if(id==="kenpachi"&&entry.kenpachiGround&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="kenpachi-ground"?a.kenpachiGround:null,entered=enterKenpachiGround(entry.kenpachiGround,{...a,actorSymbol:symbol},{...input,attack:input.attack&&!input.jump&&!input.super},{enabled:c.actionEnabled!==false,x:fixed.x,speedPlus:c.speedPlus??.5});
   const src=entered??prior;
   if(src){
    const speed=c.speedPlus??.5,extra=a.vec2X??0,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    const n=entered??stepKenpachiGround(entry.kenpachiGround[src.group],src,{animation:c.animation,constrainedX:fixed.x+extra*speed,target:b,stage:c.stage,speedPlus:speed});
    const actor={...a,...n,...(entered&&a.active==="guard"?leaveKenpachiGuard():{}),candidateJ:null,kenpachiGround:n,qi:Math.min(300,a.qi+n.qiDelta),active:"kenpachi-ground",cachedBodyFrame:n.bodyWarm?n.frame:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0)*3*speed/.5)};
    return n.pose==="idle"?{...clear(actor),kenpachiGround:null}:actor;
   }
  }
  if(id==="uryuu"&&entry.uryuuGroundU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-ground-u"?a.uryuuGroundU:null;
   const src=prior??enterUryuuGroundU(entry.uryuuGroundU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},entry.uryuuThrow1&&input.skill?{...input,left:false,right:false}:input,{enabled:c.actionEnabled!==false});
   if(src){
    const n=stepUryuuGroundU(entry.uryuuGroundU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,uryuuGroundU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-ground-u",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(next):next;
   }
  }
  if(id==="uryuu"&&entry.uryuuGroundBisha&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-bisha"?a.uryuuBisha:null,src=prior??enterUryuuBisha(entry,{...a,actorSymbol:symbol},b,input,{enabled:c.actionEnabled!==false,stage:c.stage,camera,speedPlus:c.speedPlus??.5});
   if(src){const pack=uryuuBishaPack(entry,src.kind),n=stepUryuuBisha(pack,src,b,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,x:prior?fixed.x:src.x,y:prior?fixed.y:src.y}),actor={...a,...n,...clearUryuuGuard(a),...(!prior&&isUryuuDash(entry.dash,a)?{uryuuDash:null,uryuuDashReceipt:endUryuuDash(entry.dash,a),isDashing:false,gravityEnabled:true}:{}),candidateJ:null,uryuuUpJ:null,uryuuAir:null,uryuuBisha:n,qi:prior?a.qi:src.qi,active:"uryuu-bisha",grounded:!n.inAir,canBeHit:true,isAllowBeHit:true,cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?clear(actor):n.phase==="fall"?resumeUryuuBisha(pack,n,actor,c.tick):actor;}
  }
  if(id==="uryuu"&&entry.uryuuGroundBisha&&c.mode===40&&a.slot==="p2"){const n=stepUryuuDash(entry.dash,a,input,c);if(n)return n;}
  if(id==="uryuu"&&entry.uryuuAirJ&&c.mode===40&&a.slot==="p2"){
   if(a.uryuuAirCounter)return stepUryuuAirCounter(a,c);
   const prior=a.active==="uryuu-air"?a.uryuuAir:null;
   const n=prior?stepUryuuAir(entry,prior,input,{animation:c.animation,enabled:c.actionEnabled!==false,stage:c.stage,camera,speedPlus:c.speedPlus??.5,x:fixed.x,y:fixed.y}):enterUryuuAir(entry,{...a,actorSymbol:symbol},input,{animation:c.animation,enabled:c.actionEnabled!==false,stage:c.stage,camera,speedPlus:c.speedPlus??.5});
   if(n){
    const actor={...a,...n,candidateJ:null,uryuuUpJ:null,uryuuAir:n,uryuuAirSpent:true,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-air",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir};
    return n.phase==="fall"?resumeUryuuAir(actor,n,c.tick):actor;
   }
  }
  if(id==="uryuu"&&entry.uryuuDownJ&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-down-j"?a.uryuuDownJ:null;
   const src=prior??enterUryuuDownJ(entry.uryuuDownJ,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled:c.actionEnabled!==false});
   if(src){
    const n=stepUryuuDownJ(entry.uryuuDownJ,src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,target:b,constrainedX:prior?fixed.x:src.x,constrainedY:prior?fixed.y:src.y}),actor={...a,...n,...clearUryuuGuard(a),candidateJ:null,uryuuDownJ:n,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-down-j",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(prior?.phase==="fall"&&n.phase==="land")actor.move={...actor.move,evidence:{tick:c.tick,event:"land"}};
    return n.pose==="idle"?clear(actor):actor;
   }
  }
  if(id==="uryuu"&&entry.uryuuUpJ&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-up-j"?a.uryuuUpJ:null;
   const src=prior??enterUryuuUpJ(entry.uryuuUpJ,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled:c.actionEnabled!==false});
   if(src){
    const n=stepUryuuUpJ(entry.uryuuUpJ,src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,constrainedX:prior?fixed.x:src.x,constrainedY:prior?fixed.y:src.y}),actor={...a,...n,candidateJ:null,uryuuUpJ:n,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-up-j",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(prior?.phase==="fall"&&n.phase==="land")actor.move={...actor.move,evidence:{tick:c.tick,event:"land"}};
    return n.pose==="idle"?clear(actor):actor;
   }
  }
  if(id==="uryuu"&&entry.uryuuUpU&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="uryuu-up-u"?a.uryuuUpU:null;
   const src=prior??enterUryuuUpU(entry.uryuuUpU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x,y:fixed.y},input,{enabled:c.actionEnabled!==false});
   if(src){
    const n=stepUryuuUpU(entry.uryuuUpU,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x}),next={...a,...n,candidateJ:null,uryuuUpU:n,qi:Math.min(300,a.qi+n.qiDelta),active:"uryuu-up-u",cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(next):next;
   }
  }
  if(a.sasukeOwnGuardResume&&c.animation)a={...a,sasukeOwnGuardResume:false,canBeHit:true,isAllowBeHit:true};
  if(id==="sasuke"&&entry.superEntry){const action=stepTrainingSasukeSuper(entry,a,b,input,c,fixed,clear);if(action)return action;}
  if(id==="sasuke"&&entry.bisha&&c.mode===40&&a.slot==="p2"){
   const prior=a.active==="sasuke-bisha"?a.sasukeBisha:null;
   const upper=prior?isSasukeUpBishaClock(entry.upBisha,prior):input.up===true;
   const src=prior??(upper?enterSasukeUpBisha(entry.upBisha,a,input,{enabled:c.actionEnabled!==false}):enterSasukeGroundBisha(entry.bisha,a,input,{enabled:c.actionEnabled!==false,chain:a.candidateJ}));
   if(src){
    // BaseGameSprite.renderVelocity precedes doAction for all original admissions,
    // including walking and the signed J1/J3 windows, not just F33 ground dash.
    const dashCancel=!prior&&hasSasukeGroundDashBishaGrant(a),x=prior?fixed.x:advanceStockWalkPosition(fixed,{speedPlus:c.speedPlus??.5}).x;
    const n=upper?stepSasukeUpBisha(entry.upBisha,src,{animation:c.animation,x:prior?src.x:x}):stepSasukeGroundBisha(entry.bisha,src,{animation:c.animation,x,speedPlus:c.speedPlus??.5,targetBody:body(b)});
    const actor={...a,...n,...(dashCancel?stopSasukeGroundDashForBisha(a):{}),qi:prior?a.qi:src.qi,candidateJ:null,sasukeBisha:n,steelBody:n.steel,cachedBodyFrame:n.bodyWarm?n.frame:null};
    return n.pose==="idle"?clear({...actor,sasukeBisha:null}):{...actor,active:"sasuke-bisha"};
   }
  }
  if(id==="sasuke"&&entry.throw1&&c.mode===40&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&!a.move.jumpState},buffer=sampleStockThrowButton(a.sasukeThrowButton,input.attack,poll);
   const skill=sampleStockThrowButton(a.sasukeSkillThrowButton,input.skill,poll);
   a={...a,sasukeThrowButton:buffer,sasukeSkillThrowButton:skill};
   const live=["sasuke-throw1","sasuke-throw2"].includes(a.active)?a.sasukeThrow:null;
   const second=live?a.active==="sasuke-throw2":buffer.left<=0&&skill.left>0;
   const pack=second?entry.throw2:entry.throw1,enter=second?enterSasukeThrow2:enterSasukeThrow1,step=second?stepSasukeThrow2:stepSasukeThrow1;
   if(live||a.active==="move"&&!a.move.jumpState&&(buffer.left>0||skill.left>0)&&(input.left||input.right)){
    const advanced=live?fixed:advanceStockWalkPosition(fixed),s=live??enter(pack,{...a,x:advanced.x},input,{catchBuffered:true,target:b,
     attackerBody:a.cachedBodyFrame===a.frame?entry.movement.bodyArea(a.frame,advanced.x,a.y,a.facing):null,targetBody:body(b),enabled:c.actionEnabled!==false});
    if(s){const n=step(pack,s,{x:advanced.x,animation:c.animation}),actor={...a,...n,qi:Math.min(300,a.qi+n.qi-s.qi),candidateJ:null,sasukeThrow:n,cachedBodyFrame:n.bodyWarm?n.frame:null};
     return n.pose==="idle"?clear({...actor,sasukeThrow:null}):{...actor,active:second?"sasuke-throw2":"sasuke-throw1"};}
   }
  }
  if(c.mode===40&&id==="renji"&&a.slot==="p2"&&entry.renjiBisha){
   const upper=a.active==="renji-upper-bisha"||!a.renjiBisha&&input.up&&!input.down,superMove=a.active==="renji-super-bisha"||!a.renjiBisha&&input.down,pack=superMove?entry.renjiBisha.superAction:upper?entry.renjiBisha.upper:entry.renjiBisha.action,options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false};
   const active=superMove?"renji-super-bisha":upper?"renji-upper-bisha":"renji-ground-bisha",step=superMove?stepRenjiSuperBisha:upper?stepRenjiUpperBisha:stepRenjiGroundBisha,enter=superMove?enterRenjiSuperBisha:upper?enterRenjiUpperBisha:enterRenjiGroundBisha;
   const n=a.active===active?step(pack,a.renjiBisha,options):enter(pack,a,input,options);
   if(n){const actor={...a,...n,...(n.from==="dash"&&a.active==="dash"?endRenjiDashOnBisha(a):{}),...(isRenjiGuardLive(a)?{renjiGuard:null,guardProfile:null,defending:false,defenseActive:false,isDefensing:false}:{}),qi:a.qi+n.qiDelta,active,candidateJ:null,renjiDirectionJ:null,renjiDownU:null,renjiGroundU:null,renjiBisha:n,cachedBodyFrame:n.bodyWarm===false?null:c.animation?n.frame:a.cachedBodyFrame};return n.phase==="idle"?{...clear(actor),renjiBisha:null}:actor;}
  }
  if(c.mode===40&&entry.ulquiorraGuard&&a.slot==="p2"){
   if(!input.dash&&a.dashUsed)a={...a,dashUsed:false};
   if(!isStockUlquiorraDash(a)||!input.super){const dash=stepTrainingUlquiorraDash(entry.dash,a,input,c,entry.ulquiorraAirDashClip);if(dash)return dash;}
   if(a.ulquiorraDefenseResume&&c.animation)a={...a,ulquiorraDefenseResume:false,canBeHit:true,isAllowBeHit:true};
   const guard=stepUlquiorraDefense(entry,a,input,c,fixed,clear);
   if(guard?.grant==="roof-drop"){const walk={...createStockWalk(id,a),actionState:a.actionState},reset={...a,active:"move",guardProfile:null,ulquiorraDefenseGrant:null,defending:false,defenseActive:false,isDefensing:false,move:createJumpPreviewState(walk)};return base(reset,b,input,{...c,ulquiorraAirJump:true});}
   if(guard&&!guard.grant)return guard;
  }
  if(c.mode===40&&entry.ulquiorraThrow1&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
   const attackBuffer=sampleStockThrowButton(a.ulquiorraCatchBuffer,input.attack,poll),skillBuffer=sampleStockThrowButton(a.ulquiorraCatchSkill,input.skill,poll);
   a={...a,ulquiorraCatchBuffer:attackBuffer,ulquiorraCatchSkill:skillBuffer};
   const options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer},actor={...a,actorSymbol:symbol};
   const n=a.active==="ulquiorra-throw"?(a.ulquiorraThrow.throwKind===2?stepUlquiorraThrow2(entry.ulquiorraThrow2,a.ulquiorraThrow,options):stepUlquiorraThrow1(entry.ulquiorraThrow1,a.ulquiorraThrow,options)):
    enterUlquiorraThrow1(entry.ulquiorraThrow1,actor,b,input,options)??enterUlquiorraThrow2(entry.ulquiorraThrow2,actor,b,input,options);
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),ulquiorraThrow:n,active:"ulquiorra-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(actor),ulquiorraThrow:null,isCross:false}:actor;}
  }
  if(c.mode===40&&entry.ulquiorraSuperBisha&&a.slot==="p2"){
   const prior=a.active==="ulquiorra-super-bisha"?a.ulquiorraSuperBisha:null,src=prior??enterUlquiorraSuperBisha(entry.ulquiorraSuperBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
   if(src){const n=stepUlquiorraSuperBisha(entry.ulquiorraSuperBisha,src,{animation:c.animation});const actor={...a,...n,...(!prior&&a.active==="ulquiorra-guard"?{guardProfile:null,ulquiorraDefenseGrant:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{}),...(!prior&&isStockUlquiorraDash(a)?{ulquiorraDash:null,ulquiorraDashReceipt:cancelUlquiorraDash(a),isDashing:false}:{}),qi:prior?a.qi:src.qi,ulquiorraSuperBisha:n,candidateJ:null,active:"ulquiorra-super-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true};return n.pose==="idle"?clear(actor):actor;}
  }
  if(c.mode===40&&entry.ulquiorraAirBisha&&a.slot==="p2"){
   if(a.grounded&&a.active==="move"&&a.pose==="idle"&&a.ulquiorraAirSpent)a={...a,ulquiorraAirSpent:false};
   const prior=a.active==="ulquiorra-air-bisha"?a.ulquiorraAirBisha:null,opts={animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false};
   const n=prior?stepUlquiorraAirBisha(entry.ulquiorraAirBisha,prior,{...opts,x:a.x,y:a.y}):enterUlquiorraAirBisha(entry.ulquiorraAirBisha,{...a,actorSymbol:symbol},input,{...opts,airJPack:entry.ulquiorraAirJ});
   if(n){const actor={...a,...n,qi:prior?a.qi:n.qi,ulquiorraAirBisha:n,ulquiorraAirJ:null,candidateJ:null,active:"ulquiorra-air-bisha",grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true,ulquiorraAirSpent:true};return n.phase==="idle"?{...clear(actor),ulquiorraAirSpent:false}:actor;}
  }
  if(c.mode===40&&entry.ulquiorraAirU&&a.slot==="p2"){
   const opts={animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false,airJPack:entry.ulquiorraAirJ},prior=a.active==="ulquiorra-air-u"?a.ulquiorraAirU:null;
   const n=prior?stepUlquiorraAirU(entry.ulquiorraAirU,prior,a,opts):enterUlquiorraAirU(entry.ulquiorraAirU,{...a,actorSymbol:symbol},input,opts);
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),ulquiorraAirU:n,ulquiorraAirJ:null,ulquiorraAirSpent:true,candidateJ:null,active:"ulquiorra-air-u",grounded:!n.inAir,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,fighter:id,isApplyG:true,controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:112,jumpTimes:0,event:"ulquiorra-air-u-end"});return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:!n.inAir,cachedBodyFrame:c.animation?move.actor.frame:null,ulquiorraAirU:null};}
    return actor;}
  }
  if(c.mode===40&&entry.ulquiorraAirJ&&a.slot==="p2"){
   const opts={animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,enabled:c.actionEnabled!==false},prior=a.active==="ulquiorra-air-j"?a.ulquiorraAirJ:null;
   const n=prior?stepUlquiorraAirJ(entry.ulquiorraAirJ,prior,a,{...opts,input}):enterUlquiorraAirJ(entry.ulquiorraAirJ,{...a,actorSymbol:symbol},input,opts);
   if(n){const actor={...a,...n,ulquiorraAirJ:n,ulquiorraAirSpent:true,candidateJ:null,active:"ulquiorra-air-j",grounded:!n.inAir,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,fighter:id,isApplyG:true,controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:88,jumpTimes:0,event:"ulquiorra-air-j-end"});return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:!n.inAir,cachedBodyFrame:c.animation?move.actor.frame:null,ulquiorraAirJ:null};}
    return actor;}
  }
  if(c.mode===40&&entry.ulquiorraUpperBisha&&a.slot==="p2"){
   const prior=a.active==="ulquiorra-upper-bisha"?a.ulquiorraUpperBisha:null,src=prior??enterUlquiorraUpperBisha(entry.ulquiorraUpperBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5,entry});
   if(src){const n=stepUlquiorraUpperBisha(entry.ulquiorraUpperBisha,src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,x:prior?a.x:src.x,y:prior?a.y:src.y});const actor={...a,...n,...(!prior&&isStockUlquiorraDash(a)?{ulquiorraDash:null,ulquiorraDashReceipt:cancelUlquiorraDash(a),isDashing:false}:{}),qi:prior?a.qi:src.qi,ulquiorraUpperBisha:n,ulquiorraGround:null,candidateJ:null,active:"ulquiorra-upper-bisha",grounded:!n.inAir,cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true};
    if(n.phase==="fall"){const walk=createJumpPreviewState(createStockWalk(id,n)),j=createStockJump(id,{...n,fighter:id,isApplyG:true,controllerOnFloor:false});const move=resumeJumpFromAction(walk,j,c.tick,{fromFrame:591,jumpTimes:a.move?.jumpState?.jumpTimes??2});return {...actor,...move.actor,move,active:"move",pose:"jump",frame:move.actor.frame,grounded:false,cachedBodyFrame:c.animation?move.actor.frame:null,ulquiorraUpperBisha:null};}
    return n.phase==="idle"?clear(actor):actor;}
  }
  if(c.mode===40&&entry.ulquiorraNeutralBisha&&a.slot==="p2"){
   const prior=a.active==="ulquiorra-neutral-bisha"?a.ulquiorraNeutralBisha:null,src=prior??enterUlquiorraNeutralBisha(entry.ulquiorraNeutralBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
   if(src){const n=stepUlquiorraNeutralBisha(entry.ulquiorraNeutralBisha,src,{animation:c.animation});const actor={...a,...n,...(!prior&&isStockUlquiorraDash(a)?{ulquiorraDash:null,ulquiorraDashReceipt:cancelUlquiorraDash(a),isDashing:false}:{}),qi:prior?a.qi:src.qi,ulquiorraNeutralBisha:n,candidateJ:null,active:"ulquiorra-neutral-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true};return n.pose==="idle"?clear(actor):actor;}
  }
  if(ground?.stepDefense){const d=ground.stepDefense(entry,a,b,input,c,fixed,clear);a=d.actor;if(d.next)return d.next;}
  const ultra=ground?.superCast?.(entry,a,b,input,c,fixed.x,clear);if(ultra!==undefined)return ultra;
  const neutral=ground?.neutralCast?.(entry,a,input,c,fixed.x,clear);if(neutral!==undefined)return neutral;
  const upper=ground?.upperCast?.(entry,a,input,c,fixed.x,clear);if(upper!==undefined)return upper;
  if(ground?.directions(entry,c.mode)&&a.slot==="p2"){
   if(a.dashUsed&&!input.dash)a={...a,dashUsed:false};
   const action=ground.stepGround?.(entry,a,b,input,c,fixed.x,clear,base,body);
   if(action!==undefined)return action;
  }
  if(c.mode===40&&entry.ulquiorraGround&&a.slot==="p2"){
   if(a.active==="ulquiorra-ground"&&a.ulquiorraGround?.frame===a.frame&&hasUlquiorraDirectionGrant(entry.ulquiorraGround["up-j"],a.ulquiorraGround,"jump")&&input.jump&&!input.attack&&!input.skill&&!input.super&&c.actionEnabled!==false){
    const n=clear({...a,x:fixed.x});return base(n,b,input,{...c,narutoAirJump:true});
   }
   if(isStockUlquiorraDash(a)){const dash=stepTrainingUlquiorraDash(entry.dash,a,input,c,entry.ulquiorraAirDashClip);if(dash)return dash;}
   const prev=a.active==="ulquiorra-ground"?a.ulquiorraGround:null,entered=enterUlquiorraGround(entry.ulquiorraGround,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:fixed.x,speedPlus:c.speedPlus??.5}),src=entered??prev;
   if(src){const n=stepUlquiorraGround(entry.ulquiorraGround[src.group],src,{animation:c.animation,constrainedX:entered?src.x:fixed.x,target:b,stage:c.stage});
    const actor={...a,...n,...(entered&&a.active==="ulquiorra-guard"?{guardProfile:null,ulquiorraDefenseGrant:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{}),qi:Math.min(300,a.qi+(entered?src.qiDelta:0)+n.qiDelta),ulquiorraGround:n,candidateJ:null,active:"ulquiorra-ground",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true};
    return n.pose==="idle"?{...clear(actor),ulquiorraGround:null}:actor;}
  }
  if(c.mode===40&&entry.chadSuperBisha&&a.slot==="p2"){
   const prior=a.active==="chad-super-bisha"?a.chadSuperBisha:null,src=prior??enterChadSuperBisha(entry.chadSuperBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false,entry});
   if(src){const n=stepChadSuperBisha(entry.chadSuperBisha,src,{animation:c.animation,constrainedX:prior?fixed.x:src.x,targetBody:body(b),speedPlus:c.speedPlus??.5});
    const gap=c.animation&&a.hitGap>0?a.hitGap-1:a.hitGap,allow=!(gap>0);
    const actor={...a,...n,...(!prior&&a.active==="chad-guard"?{guardProfile:null,chadDefenseGrant:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{}),qi:prior?a.qi:src.qi,chadSuperBisha:n,chadDash:null,candidateJ:null,chadDownJ:null,active:"chad-super-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,steelBody:n.steel,isSuperSteelBody:n.steel,hitGap:gap,isAllowBeHit:allow,canBeHit:allow};
    return n.pose==="idle"?{...clear(actor),isSuperSteelBody:false,chadSuperBisha:null}:actor;}
  }
  if(c.mode===40&&entry.chadUpperBisha&&a.slot==="p2"){
   const prior=a.active==="chad-upper-bisha"?a.chadUpperBisha:null,src=prior??enterChadUpperBisha(entry.chadUpperBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false});
   if(src){const n=stepChadUpperBisha(entry.chadUpperBisha,src,{animation:c.animation});const actor={...a,...n,qi:prior?a.qi:src.qi,chadUpperBisha:n,chadDash:null,candidateJ:null,chadDownJ:null,active:"chad-upper-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true};return n.pose==="idle"?{...clear(actor),chadUpperBisha:null}:actor;}
  }
  if(c.mode===40&&entry.chadNeutralBisha&&a.slot==="p2"){
   const prior=a.active==="chad-neutral-bisha"?a.chadNeutralBisha:null,src=prior??enterChadNeutralBisha(entry.chadNeutralBisha,{...a,actorSymbol:symbol,x:fixed.x},input,{enabled:c.actionEnabled!==false,entry});
   if(src){const n=stepChadNeutralBisha(entry.chadNeutralBisha,src,{animation:c.animation});const actor={...a,...n,qi:prior?a.qi:src.qi,chadNeutralBisha:n,chadDash:null,candidateJ:null,chadDownJ:null,active:"chad-neutral-bisha",cachedBodyFrame:n.frame,isCross:false,isApplyG:true,isAllowBeHit:true,canBeHit:true};return n.pose==="idle"?{...clear(actor),chadNeutralBisha:null}:actor;}
  }
  if(c.mode===40&&entry.chadThrow1&&a.slot==="p2"){
   const poll={wall:c.outerTick,poll:c.actionEnabled!==false&&a.active==="move"&&a.grounded===true};
   const attackBuffer=sampleStockThrowButton(a.chadCatchBuffer,input.attack,poll),skillBuffer=sampleStockThrowButton(a.chadCatchSkill,input.skill,poll);
   a={...a,chadCatchBuffer:attackBuffer,chadCatchSkill:skillBuffer};
   const options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer},actor={...a,actorSymbol:symbol};
   const n=a.active==="chad-throw"?(a.chadThrow.throwKind===2?stepChadThrow2(entry.chadThrow2,a.chadThrow,options):stepChadThrow1(entry.chadThrow1,a.chadThrow,options)):
    enterChadThrow1(entry.chadThrow1,actor,b,input,options)??enterChadThrow2(entry.chadThrow2,actor,b,input,options);
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),chadThrow:n,active:"chad-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(actor),chadThrow:null}:actor;}
  }
  if(c.mode===40&&entry.zeroThrows&&a.slot==="p2"){
   const poll=c.actionEnabled!==false&&a.active==="move"&&a.grounded===true;
   const sample=(old,down)=>({...sampleStockThrowButton({...old,left:Math.max(0,(old?.left??0)-Math.max(0,c.outerTick-(old?.tick??c.outerTick)-1))},down,{poll}),tick:c.outerTick});
   const attackBuffer=sample(a.zeroCatchBuffer,input.attack),skillBuffer=sample(a.zeroCatchSkill,input.skill);
   a={...a,zeroCatchBuffer:attackBuffer,zeroCatchSkill:skillBuffer};
   const options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer};
   const n=a.active==="zero-throw"?stepZeroThrow(entry.zeroThrows,a.zeroThrow,options):
    enterZeroThrow(entry.zeroThrows,{...a,actorSymbol:symbol},b,input,options);
   if(n){const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),zeroThrow:n,active:"zero-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(actor),zeroThrow:null}:actor;}
  }
  if(c.mode===40&&entry.renjiThrow1&&a.slot==="p2"){
   const poll=c.actionEnabled!==false&&a.active==="move"&&a.grounded===true;
   const sample=(old,down)=>({...sampleStockThrowButton({...old,left:Math.max(0,(old?.left??0)-Math.max(0,c.outerTick-(old?.tick??c.outerTick)-1))},down,{poll}),tick:c.outerTick});
   const attackBuffer=sample(a.renjiCatchBuffer,input.attack),skillBuffer=sample(a.renjiCatchSkill,input.skill);
   a={...a,renjiCatchBuffer:attackBuffer,renjiCatchSkill:skillBuffer};
   const options={...c,constrainedX:fixed.x,enabled:c.actionEnabled!==false,body:body(a),targetBody:body(b),attackBuffer,skillBuffer};
   const n=a.active==="renji-throw"?(a.renjiThrow.throwKind===2?stepRenjiThrow2(entry.renjiThrow2,a.renjiThrow,options):stepRenjiThrow1(entry.renjiThrow1,a.renjiThrow,options)):
    enterRenjiThrow1(entry.renjiThrow1,a,b,input,options)??enterRenjiThrow2(entry.renjiThrow2,a,b,input,options);
   if(n){const actor={...a,...n,renjiThrow:n,active:"renji-throw",cachedBodyFrame:n.bodyWarm?n.frame:null};return n.phase==="idle"?{...clear(actor),renjiThrow:null}:actor;}
  }
  if(id==="sasuke"&&entry.groundU&&c.mode===40){
   const upState=a.active==="sasuke-up-u"?a.sasukeUpU:null,groundState=a.active==="sasuke-ground-u"?a.sasukeGroundU:null;
   const enabled=c.actionEnabled!==false,eligible=a.active==="move"&&!a.move.jumpState||a.active==="candidate-j";
   const upSource=entry.upU?(upState??(eligible||groundState?enterSasukeUpU(entry.upU,a,input,{alive:a.alive,grounded:a.grounded,enabled,groundU:groundState}):null)):null;
   const state=upSource?upState:groundState;
   const physicalBase={...a,gravity:a.gravity??4,isApplyG:true,isFighter:true,isAlive:true,
     vec2X:a.vec2X??0,vec2Y:a.vec2Y??0,damping2X:a.damping2X??0,damping2Y:a.damping2Y??0,
     dampingX:a.dampingX??0,dampingY:a.dampingY??0};
   const source=upSource??state??(eligible?enterSasukeGroundU(entry.groundU,a,input,{alive:a.alive,grounded:a.grounded,enabled,j2:a.candidateJ}):null);
   if(source){
    let physics=stepStockJumpPhysics(physicalBase,{stage:c.stage,camera,speedPlus:c.speedPlus??.5});
    if(!state)physics={...physics,...source,x:physics.x,y:physics.y};
    const n=upSource?stepSasukeUpU(entry.upU,source,{animation:c.animation,physical:physics}):stepSasukeGroundU(entry.groundU,source,{animation:c.animation,physical:physics,target:b});
    const actor={...a,...physics,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,sasukeDownJ:null,sasukeUpJ:null,
      cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame,grounded:!n.inAir,steelBody:false};
    if(n.pose==="idle")return clear(actor);
    if(n.pose==="handoff"){
     const prior=createJumpPreviewState(createStockWalk(id,actor));
     const jump=createStockJump(id,{x:n.x,y:n.y,facing:n.facing,inAir:true,controllerOnFloor:false,platformContact:physics.platformContact});
     let move=resumeJumpAfterDash(prior,jump,c.tick);
     const v={gravity:physics.gravity,vecY:n.vecY,dampingY:n.dampingY};
     move={...move,actor:{...move.actor,...v},jumpState:{...move.jumpState,...v},evidence:{...move.evidence,event:upSource?"up-u-fall":"ground-u-fall"}};
     return {...actor,...move.actor,move,active:"move",actionState:0,actionLabel:"落",cachedBodyFrame:null,grounded:false,sasukeGroundU:null,sasukeUpU:null};
    }
    return {...actor,active:upSource?"sasuke-up-u":"sasuke-ground-u",sasukeGroundU:upSource?null:n,sasukeUpU:upSource?n:null};
   }
  }
  if(id==="sasuke"&&entry.downU&&c.mode===40){
   const state=a.active==="sasuke-down-u"?a.sasukeDownU:null,eligible=a.active==="move"&&!a.move.jumpState||hasSasukeOwnGuardGrant(a);
   const src=state??(eligible?enterSasukeDownU(entry.downU,a,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false}):null);
   if(src){
    const guardCancel=!state&&hasSasukeOwnGuardGrant(a),n=stepSasukeDownU(entry.downU,src,{animation:c.animation,constrainedX:fixed.x+(guardCancel?a.vecX*.5:0)});
    const actor={...a,...n,...(guardCancel?clearSasukeOwnGuard(a):{}),qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(actor):{...actor,active:"sasuke-down-u",sasukeDownU:n};
   }
  }
  if(id==="chad"&&entry.chadGroundU&&c.mode===40){
   const prior=a.active==="chad-ground-u"?a.chadGroundU:null;
   const src=prior??(a.active==="move"&&!a.move.jumpState?enterChadGroundU(entry.chadGroundU,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false}):null);
   if(src){
    const x=prior?fixed.x:advanceStockWalkPosition(fixed).x,extra=a.vec2X??0,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    const n=stepChadGroundU(entry.chadGroundU,src,{animation:c.animation,constrainedX:x+.5*extra});
    const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,
     vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0)),cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(actor):{...actor,active:"chad-ground-u",chadGroundU:n};
   }
  }
  if(id==="chad"&&entry.chadDownU&&c.mode===40){
   const prior=a.active==="chad-down-u"?a.chadDownU:null;
   const src=prior??(a.active==="move"&&!a.move.jumpState?enterChadDownU(entry.chadDownU,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x},input,{enabled:c.actionEnabled!==false}):null);
   if(src){
    const n=stepChadDownU(entry.chadDownU,src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,onEntry:!prior}),touch=n.event==="floor-impact";
    const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,cachedBodyFrame:c.animation||touch?n.frame:a.cachedBodyFrame};
    if(touch)actor.move={...actor.move,evidence:{tick:c.tick,event:"land"}};
    return n.pose==="idle"?clear(actor):{...actor,active:"chad-down-u",chadDownU:n};
   }
  }
  if(id==="chad"&&entry.chadUpJ&&c.mode===40){
   const u=!!a.chadUpU||a.active==="move"&&input.skill&&input.up,pack=u?entry.chadUpU:entry.chadUpJ,prior=u?a.chadUpU:a.chadUpJ;
   const src=prior??(a.active==="move"&&!a.move.jumpState?(u?enterChadUpU:enterChadUpJ)(pack,{...a,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x},input,{enabled:c.actionEnabled!==false}):null);
   if(src){
    const n=(u?stepChadUpU:stepChadUpJ)(pack,src,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5});
    const actor={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(prior?.phase==="fall"&&n.phase==="land")actor.move={...actor.move,evidence:{tick:c.tick,event:"land"}};
    return n.pose==="idle"?clear(actor):{...actor,active:u?"chad-up-u":"chad-up-j",chadDownU:null,chadUpU:u?n:null,chadUpJ:u?null:n};
   }
  }
  if(id==="chad"&&entry.chadDownJ&&c.mode===40){
   const prior=a.active==="chad-down-j"?a.chadDownJ:null;
   const src=prior??(a.active==="move"&&!a.move.jumpState?enterChadDownJ(entry.chadDownJ,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false}):null);
   if(src){
    const x=prior?fixed.x:advanceStockWalkPosition(fixed).x;
    const n=stepChadDownJ(entry.chadDownJ,src,{animation:c.animation,constrainedX:x+((a.vec2X??0)*.5),targetBody:body(b)});
    const a2={...a,...n,qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    return n.pose==="idle"?clear(a2):{...a2,active:"chad-down-j",chadDownJ:n};
   }
  }
  if(id==="renji"&&entry.renjiDirection&&c.mode===40){
   const eligible=a.active==="move"&&!a.move.jumpState||a.active==="candidate-j"||isRenjiGuardLive(a);
   const j=a.active==="renji-direction-j"?a.renjiDirectionJ:eligible?enterRenjiDirectionJ(entry.renjiDirection,a,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,chain:a.candidateJ}):null;
   const u=!j&&entry.renjiU?(a.active==="renji-ground-u"?a.renjiGroundU:eligible?enterRenjiGroundU(entry.renjiU,a,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,chain:a.candidateJ}):null):null;
   const d=!j&&!u&&entry.renjiDownU?(a.active==="renji-down-u"?a.renjiDownU:eligible?enterRenjiDownU(entry.renjiDownU,a,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,chain:a.candidateJ}):null):null;
   if(j||u||d){
    const extra=a.vec2X??0,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    // BaseGameSprite.renderVelocity runs before the fighter's doAction
    // clears primary velocity. Pay the old walk/J3 vector once on entry.
    const x=["renji-direction-j","renji-ground-u","renji-down-u"].includes(a.active)?fixed.x:advanceStockWalkPosition(fixed).x;
    const options={animation:c.animation,constrainedX:x+extra*.5,input};
    const n=j?stepRenjiDirectionJ(entry.renjiDirection,j,options):d?stepRenjiDownU(entry.renjiDownU,d,options):stepRenjiGroundU(entry.renjiU,u,options);
    const actor={...a,...n,...(isRenjiGuardLive(a)?{renjiGuard:null,guardProfile:null,defending:false,defenseActive:false,isDefensing:false}:{}),qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,
      vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0)),cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(n.pose==="idle")return clear(actor);
    return {...actor,active:j?"renji-direction-j":d?"renji-down-u":"renji-ground-u",renjiDownU:d?n:null,renjiDirectionJ:j?n:null,renjiGroundU:u?n:null};
   }
  }
  if(id==="sasuke"&&entry.downJ&&c.mode===40){
   const options={alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,j3:a.candidateJ,j2:a.candidateJ};
   const eligible=a.active==="move"&&!a.move.jumpState||a.active==="candidate-j"||hasSasukeOwnGuardGrant(a);
   const down=a.active==="sasuke-down-j"?a.sasukeDownJ:eligible?enterSasukeDownJ(entry.downJ,a,input,options):null;
   const up=!down&&entry.upJ?(a.active==="sasuke-up-j"?a.sasukeUpJ:eligible?enterSasukeUpJ(entry.upJ,a,input,options):null):null;
   if(down||up){
    const guardCancel=hasSasukeOwnGuardGrant(a),extra=a.vec2X??0,hitGap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0,stepOptions={animation:c.animation,constrainedX:fixed.x+extra*.5+(guardCancel?a.vecX*.5:0)};
    const n=down?stepSasukeDownJ(entry.downJ,down,stepOptions):stepSasukeUpJ(entry.upJ,up,stepOptions);
    const actor={...a,...n,...(guardCancel?clearSasukeOwnGuard(a):{}),qi:Math.min(300,a.qi+n.qiDelta),candidateJ:null,hitGap,canBeHit:hitGap===0,isAllowBeHit:hitGap===0,
      vec2X:Math.sign(extra)*Math.max(0,Math.abs(extra)-(a.damping2X??0)),cachedBodyFrame:c.animation?n.frame:a.cachedBodyFrame};
    if(n.pose==="idle")return clear(actor);
    return {...actor,active:down?"sasuke-down-j":"sasuke-up-j",sasukeDownJ:down?n:null,sasukeUpJ:up?n:null};
   }
  }
  if(id==="sasuke_xz"&&entry.xzGuardFx&&entry.xzGuardBreak&&c.mode===40){
   if(a.xzGuardResume&&c.animation)a={...a,xzGuardResume:false,canBeHit:true,isAllowBeHit:true};
   if(c.actionEnabled!==false&&hasSasukeXzGuardGrant(entry,a)&&!fixed.isTouchBottom&&!fixed.inAir&&input.down&&input.jump){
    const walk={...createStockWalk("sasuke_xz",fixed),actionState:a.actionState},seed={...a,...walk,...clearSasukeXzGuard(entry,a),active:"move",move:createJumpPreviewState(walk)};
    return base(seed,b,input,{...c,sasukeXzAirJump:true});
   }
   const guard=stepSasukeXzGuard(entry,a,input,c);if(guard)return guard;
  }
  if(id==="kenpachi"&&entry.kenpachiGuard&&a.slot==="p2"&&c.mode===40){
   if(a.kenpachiGuardResume&&c.animation)a={...a,kenpachiGuardResume:false,canBeHit:true,isAllowBeHit:true};
   if(c.actionEnabled!==false&&hasKenpachiGuardGrant(entry,a)&&a.frame===1039&&a.defenseActive&&!fixed.isTouchBottom&&!fixed.inAir&&input.down&&input.jump){
    const walk={...createStockWalk(id,fixed),actionState:a.actionState},seed={...a,...walk,...leaveKenpachiGuard(),active:"move",move:createJumpPreviewState(walk)};
    return base(seed,b,input,{...c,kenpachiAirJump:true});
   }
   const own=stepKenpachiGuard(entry,{...a,actorSymbol:symbol},input,c);if(own)return own;
  }
  if(id==="sasuke"&&isOwnSasukeGuardEntry(entry)){
   // Original setDefenseAction grants jumpDown; doJumpDown returns on the
   // map bottom. On a real rooftop it clears defence without calling idle.
   if(c.mode===40&&c.actionEnabled!==false&&hasSasukeOwnGuardGrant(a)&&a.frame===783&&a.defenseActive&&!a.defenseHiting&&a.vecX===0&&a.vecY===0&&!fixed.isTouchBottom&&!fixed.inAir&&input.down&&input.jump){
    const walk={...createStockWalk("sasuke",fixed),actionState:a.actionState};
    const seed={...a,...walk,...clearSasukeOwnGuard(a),active:"move",move:createJumpPreviewState(walk)};
    return base(seed,b,input,{...c,sasukeAirJump:true});
   }
   const own=stepSasukeOwnGuard(entry,a,input,c);if(own)return own;
  }
  if(id==="didala"){
   // Original ordinary-hurt idle resumes hittability on the next renderAnimate, before any new action.
   if(a.didalaDefenseResume&&c.animation)a={...a,didalaDefenseResume:false,canBeHit:true,isAllowBeHit:true};
   const energy={energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true};
   if(entry.didalaBishaSuper&&c.mode===40&&a.slot==="p2"){
    const prior=a.active==="didala-bisha-super"?a.didalaBishaSuper:null,guardGrant=hasDidalaDefenseGrant(a),src=prior??enterDidalaBishaSuper(entry.didalaBishaSuper,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:fixed.x,guardGrant});
    if(src){
     const n=prior?stepDidalaBishaSuper(entry.didalaBishaSuper,src,{animation:c.animation,constrainedX:fixed.x,stage:c.stage,camera,speedPlus:c.speedPlus??.5}):src;
     const actor={...(guardGrant?leaveDidalaDefense(a,clear):a),...n,qi:prior?a.qi:src.qi,didalaBishaSuper:n,didalaThrow:null,didalaDash:null,candidateJ:null,active:"didala-bisha-super",cachedBodyFrame:null,isCross:false};
     if(n.phase==="fall-request"){
      const walk=createJumpPreviewState(createStockWalk(id,actor)),move=resumeJumpFromAction(walk,n.motion,c.tick,{fromFrame:835,jumpTimes:a.move?.jumpState?.jumpTimes??2,event:"didala-super-fall",deferLanding:true});
      return {...actor,...move.actor,move,active:"move",actionState:0,actionLabel:"落",cachedBodyFrame:null,didalaBishaSuper:null,grounded:!n.inAir};
     }
     return actor;
    }
   }
   if(entry.didalaBishaUp&&c.mode===40&&a.slot==="p2"){
    const prior=a.active==="didala-bisha-up"?a.didalaBishaUp:null,src=prior??enterDidalaBishaUp(entry.didalaBishaUp,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:fixed.x});
    if(src){
     const n=prior?stepDidalaBishaUp(entry.didalaBishaUp,src,{animation:c.animation,constrainedX:fixed.x}):src,actor={...a,...n,qi:prior?a.qi:a.qi+src.qiDelta,didalaBishaUp:n,didalaThrow:null,didalaDash:null,candidateJ:null,active:"didala-bisha-up",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false};
     return n.pose==="idle"?clear(actor):actor;
    }
   }
   if(entry.didalaBisha&&c.mode===40&&a.slot==="p2"){
    const prior=a.active==="didala-bisha"?a.didalaBisha:null,src=prior??enterDidalaBisha(entry.didalaBisha,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:fixed.x});
    if(src){
     const n=prior?stepDidalaBisha(entry.didalaBisha,src,{animation:c.animation,constrainedX:fixed.x,speedPlus:c.speedPlus??.5}):src,actor={...a,...n,qi:prior?a.qi:src.qi,didalaBisha:n,didalaThrow:null,didalaDash:null,candidateJ:null,active:"didala-bisha",cachedBodyFrame:n.bodyWarm?n.frame:null,isCross:false};
     return n.pose==="idle"?clear(actor):actor;
    }
   }
   if(entry.didalaAirJ&&c.mode===40&&a.slot==="p2"){
    const air=stepDidalaAir(entry,a,input,{...c,camera});
    if(air)return air;
    const dash=stepDidalaAirDash(entry,a,input,{...c,camera});
    if(dash)return dash;
   }
   if(a.didalaDash){
    const next=stepDidalaDash(a.didalaDash,{animation:c.animation,constrainedX:fixed.x});
    const actor={...a,...next,...energy,dashUsed:input.dash&&a.dashUsed};
    if(next.pose==="idle")return clear({...actor,active:"move"});
    return {...actor,didalaDash:next,active:"candidate-dash",cachedBodyFrame:c.animation?next.frame:a.cachedBodyFrame};
   }
   if(entry.didalaGuard&&c.mode===40&&a.slot==="p2"){
    const guard=stepDidalaDefense(entry,a,input,c,fixed,clear);
    if(guard?.grant==="roof-drop"){
     const walk={...createStockWalk(id,fixed),actionState:a.actionState};
     return base({...leaveDidalaDefense(a,clear),...walk,active:"move",move:createJumpPreviewState(walk)},b,input,{...c,didalaAirJump:true});
    }
    if(guard?.grant==="down-j"||guard?.grant==="down-u")a=leaveDidalaDefense(a,clear);
    else if(guard?.grant)return a;
    else if(guard)return guard;
   }
   if(!input.dash&&a.dashUsed)a={...a,dashUsed:false};
   if(entry.didalaDirectionJ&&c.mode===40&&a.active==="candidate-j"&&a.grounded&&input.jump&&!input.attack&&!input.skill&&!input.super&&hasDidalaGroundChainGrant(a.candidateJ,"jump")&&c.actionEnabled!==false){const walk=createStockWalk(id,a);return base({...a,...walk,candidateJ:null,active:"move",move:createJumpPreviewState(walk)},b,input,c);}
   if(!a.dashUsed&&(a.active==="move"&&!a.move.jumpState||entry.didalaDirectionJ&&c.mode===40&&a.active==="candidate-j"&&hasDidalaGroundChainGrant(a.candidateJ,"dash"))&&c.actionEnabled!==false){
    const start=enterDidalaDash(entry.dash,{...a,...energy,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x},input,{alive:a.alive,grounded:a.grounded});
    if(start){
      const next=stepDidalaDash(start,{animation:c.animation});
      return {...a,...next,candidateJ:null,dashUsed:true,didalaDash:next,active:"candidate-dash",cachedBodyFrame:c.animation?next.frame:null};
    }
   }
  }
  if(id==="obito"){
   const energy={energy:a.energy,energyMax:a.energyMax??100,energyCooldown:a.energyCooldown??0,energyOverLoad:a.energyOverLoad===true};
   if(a.obitoDash){
    const next=stepObitoDash(a.obitoDash,{animation:c.animation,constrainedX:fixed.x});
    const actor={...a,...next,...energy,dashUsed:input.dash&&a.dashUsed};
    if(next.pose==="idle")return clear({...actor,active:"move"});
    return {...actor,obitoDash:next,active:"candidate-dash",cachedBodyFrame:c.animation?next.frame:a.cachedBodyFrame};
   }
   if(!input.dash&&a.dashUsed)a={...a,dashUsed:false};
   if(!a.dashUsed&&a.active==="move"&&!a.move.jumpState&&c.actionEnabled!==false){
    const start=enterObitoDash(entry.dash,{...a,...energy,actorSymbol:symbol,x:advanceStockWalkPosition(fixed).x},input,{alive:a.alive,grounded:a.grounded});
    if(start){
      const next=stepObitoDash(start,{animation:c.animation});
      return {...a,...next,dashUsed:true,obitoDash:next,active:"candidate-dash",cachedBodyFrame:c.animation?next.frame:null};
    }
   }
  }
  if(entry.renjiGuard){
   const roof=prepareRenjiGuardRoofDrop(entry.renjiGuard,a,input,c,fixed);
   if(roof){const reset={...a,active:"move",renjiGuard:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null,move:createJumpPreviewState(roof)};
    return base(reset,b,input,{...c,narutoAirJump:true});}
   const n=stepRenjiGuard(entry.renjiGuard,a,input,c,fixed);if(n)return n.pose==="idle"?{...clear(n),justDefenseFrames:6}:n;}
  if(a.active==="candidate-hurt"){
   const age=a.hurtAge+Number(c.animation),m=advanceStockWalkPosition(fixed);
   const ownedHurt=id==="renji"&&a.renjiBrokenGuard?.kind==="break"&&isRenjiBlockContact(a.renjiBrokenGuard)||(ground?.burstOwner?.(entry,a)||["yin","chad","renji","ulquiorra","kenpachi","uryuu","ikkaku"].includes(id)||replacementOwned)&&candidateLightHurts.get(a.candidateLightHurt)===entry;
   if(age>a.hurtHold){const n=clear(m);return ownedHurt?{...n,renjiBrokenGuard:null,candidateLightHurt:null,...(id==="toushirou"?{toushirouDefenseResume:true}:id==="yin"?{yinDefenseResume:true}:id==="kenpachi"?{kenpachiGuardResume:true}:id==="chad"?{chadDefenseResume:true}:id==="ulquiorra"?{ulquiorraDefenseResume:true}:id==="sasuke"?{sasukeOwnGuardResume:true}:["sasuke_xz","sasuke_zy"].includes(id)?{xzGuardResume:true}:id==="karin"?{karinDefenseResume:true}:id==="didala"?{didalaDefenseResume:true}:{renjiGuardResume:true}),canBeHit:false,isAllowBeHit:false}:n;}
   const frame=hurtFrame+Math.min(7,age);
   return {...m,...(ownedHurt?{canBeHit:age>=4,isAllowBeHit:age>=4}:{}),hurtAge:age,frame,cachedBodyFrame:c.animation?frame:a.cachedBodyFrame,hitGap:Math.max(0,4-age),
    vecX:Math.sign(a.vecX)*Math.max(0,Math.abs(a.vecX)-.1)};
  }
  if(id==="ichigo_zero"&&entry.zeroGroundBisha&&c.mode===40&&a.slot==="p2"){
   const pack=entry.zeroGroundBisha,old=a.zeroGroundBisha,start=old??enterZeroGroundBisha(pack,{...a,actorSymbol:symbol},input,{entry,enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
   if(start){const n=old?stepZeroGroundBisha(pack,start,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,actor:a,target:b}):start,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    const state={...a,...n,qi:old?a.qi:start.qi,candidateJ:null,zeroDirectionJ:null,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0};
    return n.pose==="idle"?clear({...state,zeroGroundBisha:null}):{...state,active:"zero-ground-bisha",zeroGroundBisha:n,cachedBodyFrame:n.bodyWarm&&(c.animation||!old||n.event==="floor-impact")?n.frame:n.bodyWarm?a.cachedBodyFrame:null};
   }
  }
  if(id==="ichigo_zero"&&entry.zeroUpperBisha&&c.mode===40&&a.slot==="p2"){
   const pack=entry.zeroUpperBisha,old=a.zeroUpperBisha,start=old??enterZeroUpperBisha(pack,{...a,actorSymbol:symbol},input,{entry,enabled:c.actionEnabled!==false,speedPlus:c.speedPlus??.5});
   if(start){const next=old?stepZeroUpperBisha(pack,start,{animation:c.animation,x:fixed.x}):start;
    const state={...a,...next,qi:old?a.qi:start.qi,candidateJ:null,zeroDirectionJ:null,zeroDownU:null};
    return next.pose==="idle"?clear({...state,zeroUpperBisha:null}):{...state,active:"zero-upper-bisha",zeroUpperBisha:next,cachedBodyFrame:next.bodyWarm&&(c.animation||!old)?next.frame:next.bodyWarm?a.cachedBodyFrame:null};
   }
  }
  if(id==="ichigo_zero"&&entry.zeroGroundProjectiles&&c.mode===40&&a.slot==="p2"){
   const pack=entry.zeroGroundProjectiles,old=a.zeroGroundProjectile;
   if(old&&a.active==="zero-ground-projectile"&&a.frame===old.frame&&a.grounded&&input.jump&&!input.attack&&c.actionEnabled!==false&&hasZeroProjectileGrant(pack,old,"跳")){
    const seed=clear(a);return base(seed,b,input,{...c,zeroAirJump:true});
   }
   const start=old??enterZeroGroundProjectile(pack,{...a,actorSymbol:symbol},input,{chainPack:entry.zeroChain,directionPack:entry.zeroDirectionJ,downPack:entry.zeroDownU,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){const next=old?stepZeroGroundProjectile(pack,start,{animation:c.animation,x:fixed.x}):start;
    const state={...a,...next,candidateJ:null,zeroDirectionJ:null,zeroDownU:null,qi:Math.min(300,a.qi+next.qiDelta)};
    return next.pose==="idle"?clear({...state,zeroGroundProjectile:null}):{...state,active:"zero-ground-projectile",zeroGroundProjectile:next,cachedBodyFrame:c.animation?next.frame:old?a.cachedBodyFrame:null};
   }
  }
  if(id==="ichigo_zero"&&entry.zeroDownU&&c.mode===40&&a.slot==="p2"){
   const pack=entry.zeroDownU,old=a.zeroDownU,start=old??enterZeroDownU(pack,{...a,actorSymbol:symbol},input,{chainPack:entry.zeroChain,directionPack:entry.zeroDirectionJ,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){const next=old?stepZeroDownU(pack,start,{animation:c.animation,stage:c.stage,camera,speedPlus:c.speedPlus??.5,actor:a}):start,gap=c.animation?Math.max(0,(a.hitGap??0)-1):a.hitGap??0;
    const state={...a,...next,hitGap:gap,canBeHit:gap===0,isAllowBeHit:gap===0,candidateJ:null,zeroDirectionJ:null,qi:Math.min(300,a.qi+next.qiDelta)};
    return next.pose==="idle"?clear({...state,zeroDownU:null}):{...state,active:"zero-down-u",zeroDownU:next,cachedBodyFrame:c.animation||next.event==="floor-impact"?next.frame:old?a.cachedBodyFrame:null};
   }
  }
  if(id==="ichigo_neixu"&&entry.neixuGroundProjectiles&&c.mode===40&&a.slot==="p2"){
   const granted=pollNeixuGrantedSlash(entry,{...a,actorSymbol:symbol},input,c,advanceStockWalkPosition(fixed).x);if(granted)return granted;
   const pack=entry.neixuGroundProjectiles,old=a.neixuGroundProjectile,start=old??enterNeixuGroundProjectile(pack,{...a,actorSymbol:symbol},input,{entry,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){const n=old?stepNeixuGroundProjectile(pack,start,input,{animation:c.animation,x:fixed.x,targetBody:body(b),enabled:c.actionEnabled!==false}):start,state={...a,...n,candidateJ:null,neixuDirectionJ:null,neixuDownU:null,ichigoJSource:null,qi:Math.min(300,a.qi+n.qiDelta)};
    return n.pose==="idle"?clear({...state,neixuGroundProjectile:null}):{...state,active:"neixu-ground-projectile",neixuGroundProjectile:n,cachedBodyFrame:c.animation||n.frame!==old?.frame?n.frame:a.cachedBodyFrame};
   }
  }
  if(id==="ichigo_neixu"&&entry.neixuDownU&&c.mode===40&&a.slot==="p2"){
   const pack=entry.neixuDownU,old=a.neixuDownU,start=old??enterNeixuDownU(pack,{...a,actorSymbol:symbol},input,{entry,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){const n=old?stepNeixuDownU(pack,start,{animation:c.animation,x:fixed.x}):start,state={...a,...n,candidateJ:null,neixuDirectionJ:null,ichigoJSource:null,qi:Math.min(300,a.qi+n.qiDelta)};
    return n.pose==="idle"?clear({...state,neixuDownU:null}):{...state,active:"neixu-down-u",neixuDownU:n,cachedBodyFrame:c.animation||n.frame!==old?.frame?n.frame:a.cachedBodyFrame};
   }
  }
  if(id==="ichigo_neixu"&&entry.neixuDirectionJ&&c.mode===40&&a.slot==="p2"){
   const pack=entry.neixuDirectionJ,old=a.neixuDirectionJ,start=old??enterNeixuDirection(pack,{...a,actorSymbol:symbol},input,{enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){const n=old?stepNeixuDirection(pack,start,input,{animation:c.animation,x:fixed.x,enabled:c.actionEnabled!==false}):start,state={...a,...n,candidateJ:null,ichigoJSource:null,qi:Math.min(300,a.qi+n.qiDelta)};
    return n.pose==="idle"?clear({...state,neixuDirectionJ:null}):{...state,active:"neixu-direction-j",neixuDirectionJ:n,cachedBodyFrame:c.animation||n.frame!==old?.frame?n.frame:a.cachedBodyFrame};
   }
  }
  if(id==="ichigo_zero"&&entry.zeroDirectionJ&&c.mode===40&&a.slot==="p2"){
   const old=a.zeroDirectionJ,start=old??enterIchigoZeroDirectionJ(entry.zeroDirectionJ,{...a,actorSymbol:symbol},input,{chainPack:entry.zeroChain,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
   if(start){
    const next=old?stepIchigoZeroDirectionJ(entry.zeroDirectionJ,start,{animation:c.animation,constrainedX:fixed.x,targetBody:body(b)}):start;
    const state={...a,...next,candidateJ:null,qi:Math.min(300,a.qi+next.qiDelta)};
    return next.pose==="idle"?clear({...state,zeroDirectionJ:null}):{...state,active:"zero-direction-j",zeroDirectionJ:next,cachedBodyFrame:c.animation?next.frame:old?a.cachedBodyFrame:null};
   }
  }
  // #561 F355 setJump is live only until F364. Original neutral U and
  // reserved Bisha precede K; down+K here is ordinary K (no drop grant).
  if(id==="konan"&&entry.konanUpJ&&c.mode===40&&a.slot==="p2"&&a.id==="konan"&&(a.actorSymbol==null||a.actorSymbol===561)&&
     a.alive&&a.grounded&&!a.inAir&&!fixed.inAir&&!a.hitGap&&a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&
     c.actionEnabled!==false&&input.jump&&!input.attack&&!(input.skill&&!input.up&&!input.down)&&!(input.super&&!input.up&&!input.down&&a.qi>=100)&&
     hasKonanUpJJumpGrant(entry.konanUpJ,a.candidateJ)){
    const budget=a.move?.jumpState?.jumpTimes??a.move?.evidence?.jumpTimes;
    if(Number.isInteger(budget)&&budget>0&&budget<=2){
     const walk={...createStockWalk(id,a),vecX:a.vecX,vecY:a.vecY,gravity:a.gravity,isTouchBottom:a.isTouchBottom,platformContact:a.platformContact,actionState:a.actionState};
     const n=base({...a,...walk,candidateJ:null,active:"move",move:createJumpPreviewState(walk)},b,{...input,down:false},{...c,groundJumpTimes:budget});
     if(n.move?.jumpState)return n;
    }
  }
  // #618 F203 setJump shares its exact signed window with W+U and L.
  // Earlier upper-U/floor-L admission has already had its source turn. A
  // down+K at J3 is ordinary K (no jumpDown grant in that source timeline).
  if(id==="kenshin"&&entry.kenshinChain&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===618)&&
     a.alive&&a.grounded&&!a.inAir&&!fixed.inAir&&!a.hitGap&&a.active==="candidate-j"&&a.frame===a.candidateJ?.frame&&a.actionLabel==="砍3"&&
     c.actionEnabled!==false&&input.jump&&!input.attack&&hasKenshinJ3UpUGrant(a.candidateJ,entry.kenshinChain)){
    const budget=a.move?.jumpState?.jumpTimes??a.move?.evidence?.jumpTimes;
    if(Number.isInteger(budget)&&budget>0&&budget<=2){
     const walk={...createStockWalk(id,a),vecX:a.vecX,vecY:a.vecY,gravity:a.gravity,isTouchBottom:a.isTouchBottom,platformContact:a.platformContact,actionState:a.actionState};
     const n=base({...a,...walk,candidateJ:null,ichigoJSource:null,active:"move",move:createJumpPreviewState(walk)},b,{...input,down:false},{...c,roleAirJump:true,groundJumpTimes:budget});
     if(n.move?.jumpState)return n;
    }
  }
  let j=a.candidateJ,dirStart=null;
  if(id==="konan"&&isKonanDefenseEntry(entry)&&c.mode===40&&a.slot==="p2"&&(a.actorSymbol==null||a.actorSymbol===561)){
   // Native floor order: direction skills precede defense, then jumpDown.
   // A new S+K begins defense and can consume its new jumpDown grant in the
   // same callback. The signed guard grant and original stage still gate it.
   const groundDrop=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&a.alive&&a.grounded&&!fixed.inAir&&!a.hitGap&&c.actionEnabled!==false&&input.down&&input.jump&&!input.up&&!input.attack&&!input.skill&&!input.super&&!input.assist;
   if(a.active==="move"&&!a.move?.jumpState&&a.grounded&&!fixed.inAir&&input.down&&!input.up&&input.attack&&input.jump)input={...input,jump:false};
   // The original moving floor grants defense, not SUPER. A rejected
   // fresh S+I may enter a real guard first; its unconsumed mode-2 I window
   // can then authorize SUPER on the next poll only while S remains held.
   const guardFirst=a.active==="move"&&!a.move?.jumpState&&["idle","walk"].includes(a.pose)&&input.down&&input.super&&!input.up&&!input.attack&&!input.skill&&!input.jump&&!input.assist;
   const g=stepKonanDefense(entry,a,groundDrop?{...input,jump:false}:guardFirst?{...input,super:false}:input,c,fixed,clear);
   if(g?.grant==="roof-drop"||groundDrop&&g?.active==="konan-guard"&&c.stage===XIANSHI_STAGE&&!fixed.isTouchBottom&&XIANSHI_STAGE.floors.includes(fixed.platformContact)){
    const walk={...createStockWalk(id,a),vecX:a.vecX,vecY:a.vecY,gravity:a.gravity,isTouchBottom:a.isTouchBottom,platformContact:a.platformContact,actionState:20};
    const n=base({...leaveKonanDefense(a,clear),...walk,active:"move",move:createJumpPreviewState(walk)},b,input,{...c,konanGuardRoofDrop:true});
    if(n.move?.evidence.event==="drop")return n;
    return g.grant?stepKonanDefense(entry,a,{...input,jump:false},c,fixed,clear):g;
   }
   if(g?.grant==="down-j"||g?.grant==="down-u"){
    const reset=leaveKonanDefense(a,clear),moved=advanceStockWalkPosition(fixed),lower=g.grant==="down-j";
    dirStart=enterKonanFirstJ({...reset,x:moved.x,y:moved.y},{down:true,attack:lower,skill:!lower},
      {alive:reset.alive,grounded:reset.grounded,enabled:c.actionEnabled!==false,downPack:entry.konanDownJ,downUPack:entry.konanDownU});
    if(dirStart)a=reset;
    else return stepKonanDefense(entry,a,{...input,attack:false,skill:false},c,fixed,clear);
   }else if(g?.grant)return stepKonanDefense(entry,a,{...input,jump:false,super:false},c,fixed,clear);
   else if(g)return g;
  }
  if(id==="kenshin"&&entry.kenshinDownU&&c.mode===40&&a.slot==="p2"){
   const g=stepKenshinDefense(entry,a,input,c,fixed,clear);
   if(g?.grant==="roof-drop"){
    // doDefense precedes jumpDown in the ground controller, even on a
    // fresh stand/walk. Preserve state20 and physical old motion; the
    // shared jump state owns the +1 Y, velocity5 and zero jump budget.
    const walk={...createStockWalk(id,a),vecX:a.vecX,vecY:a.vecY,gravity:a.gravity,isTouchBottom:a.isTouchBottom,platformContact:a.platformContact,actionState:20};
    const n=base({...a,...clearKenshinDefense(a),...walk,active:"move",move:createJumpPreviewState(walk)},b,input,{...c,roleAirJump:true});
    if(n.move?.evidence.event!=="drop")throw Error("Expected source Kenshin roof drop");
    return n;
   }
   if(g?.grant==="down-u"||g?.grant==="down-j"){
    const start=advanceStockWalkPosition(fixed);
    dirStart=enterKenshinFirstJ(start,input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,actorSnapshot:a,roleEntry:entry,mode:c.mode});
    if(!dirStart)throw Error("Original Kenshin defense grant was not admitted");
    a=clearKenshinDefense(a);
   }else if(g)return g;
  }
  if(id==="didala"&&entry.didalaDirectionJ&&c.mode===40&&a.slot==="p2")dirStart=(input.skill?enterDidalaGroundU:enterDidalaDirectionJ)(input.skill?entry.didalaGroundU:entry.didalaDirectionJ,{...a,actorSymbol:symbol},input,{alive:a.alive,grounded:a.grounded,enabled:c.actionEnabled!==false,x:advanceStockWalkPosition(fixed).x});
  if(dirStart)j=dirStart;
  const fromLanding=((id==="kakashi"&&hasJumpLandingAttack(a.move)||
   id==="konan"&&(a.actorSymbol==null||a.actorSymbol===561)&&hasJumpLandingAttack(a.move)||id==="mayuri"||id==="kenshin"||id==="gaara"&&a.cachedBodyFrame===a.frame)&&a.slot==="p2"&&a.grounded||
   ground?.landingAttack?.(entry,a)||id==="karin"&&entry.karinAir&&a.slot==="p2"||id==="didala"&&entry.didalaAirJ||id==="ikkaku"&&entry.ikkakuAir||id==="yin"&&entry.yinAir||id==="renji"&&entry.renjiAir||id==="chad"&&entry.chadAir||id==="ichigo_zero"&&entry.zeroAirJ)&&c.mode===40&&a.move?.jumpState?.landingAttackGranted===true;
  const jumpMove=(id==="neji"||id==="sasuke"&&entry.airJ||id==="kenpachi"&&entry.kenpachiAirJ)&&c.mode===40&&a.slot==="p2"&&a.grounded&&a.move?.jumpState?.phase==="landing"?a.move:null;
  if(!j&&a.active==="move"&&(!a.move.jumpState||jumpMove||fromLanding)&&c.actionEnabled!==false){
   const start=advanceStockWalkPosition(fixed);
   // FighterKeyCtrl.attack() excludes W/S/K, not horizontal movement. Only
   // now that the earlier signed catch branch had its chance may ordinary J win.
   const jInput=(entry.konanThrows||entry.karinThrows||entry.ikkakuThrows||id==="didala"&&entry.didalaThrow1||id==="kenpachi"&&entry.kenpachiThrow1||id==="sasuke_zy"&&entry.zyThrows||id==="uryuu"&&entry.uryuuThrow1||id==="chad"&&entry.chadThrow1||id==="ulquiorra"&&entry.ulquiorraThrow1||id==="ichigo_zero"&&entry.zeroThrows)&&c.mode===40&&a.grounded&&(!fromLanding||id==="karin")&&input.attack?{...input,left:false,right:false}:input;
   j=enterJ((id==="didala"||id==="karin")&&fromLanding?{...start,move:a.move}:start,jInput,{alive:a.alive,grounded:a.grounded,fromWalk:a.pose==="walk",fromLanding,enabled:true,preempted:false,jumpMove,roleEntry:entry,mode:c.mode,target:b,bodyOf:body,actorSnapshot:a,downPack:c.mode===40&&a.slot==="p2"?(id==="mayuri"?entry.mayuriDownJ:id==="konan"?entry.konanDownJ:null):null,upPack:id==="konan"&&c.mode===40&&a.slot==="p2"?entry.konanUpJ:null,uPack:id==="konan"&&c.mode===40&&a.slot==="p2"?entry.konanGroundU:null,downUPack:id==="konan"&&c.mode===40&&a.slot==="p2"?entry.konanDownU:null,upUPack:id==="konan"&&c.mode===40&&a.slot==="p2"?entry.konanUpU:null});
  }
  if(!j){if(id==="konan"&&c.mode===40&&a.slot==="p2"){consumeKonanLandingAttack(a.move);retireKonanAirMovementReceipt(a.move);} // native movement seals the next live receipt, not this old F75–77
   if(id==="kakashi"&&fromLanding)consumeKakashiLandingAttack(a.move); // next world seals a fresh movement
   // #642 ordinary flight only. Keep ledge falls and down+K outside this grant.
   const kakashiJump=id==="kakashi"&&a.id===id&&(a.actorSymbol==null||a.actorSymbol===642)&&
     a.move?.jumpState?.fighter===id&&["rise","midair","descent","landing"].includes(a.move.jumpState.phase);
   const movement=c.mode===40&&(kakashiJump||id==="konan"&&a.id==="konan"&&(a.actorSymbol==null||a.actorSymbol===561)&&(a.move?.jumpState||fixed.inAir)||id==="kenshin"||id==="gaara"&&a.id==="gaara"&&(a.actorSymbol==null||a.actorSymbol===500)||id==="neji"&&a.id==="neji"&&(a.actorSymbol==null||a.actorSymbol===539))&&a.slot==="p2"?{...c,roleAirJump:true}:c.mode===40&&id==="yin"&&entry.yinAir?{...c,yinAirJump:true}:c.mode===40&&id==="ikkaku"&&entry.ikkakuAir?{...c,ikkakuAirJump:true}:c.mode===40&&id==="didala"&&entry.didalaAirJ?{...c,didalaAirJump:true}:c.mode===40&&id==="kenpachi"&&entry.kenpachiAirJ?{...c,kenpachiAirJump:true}:c.mode===40&&id==="ulquiorra"&&entry.ulquiorraAirDashClip?{...c,ulquiorraAirJump:true}:c.mode===40&&id==="ichigo_zero"&&entry.zeroAirJ?{...c,zeroAirJump:true}:c.mode===40&&id==="sasuke"&&entry.airU?{...c,sasukeAirJump:true}:c.mode===40&&id==="sasuke_xz"?{...c,sasukeXzAirJump:true}:c;const roleMovement=ground?.movementOptions?.(entry,a,c);let n=(playerMove??base)(a,b,input,roleMovement?{...movement,...roleMovement}:movement);if(id==="konan"&&c.mode===40&&a.slot==="p2"&&n.active==="move")n={...n,jumpTimes:n.move.jumpState?.jumpTimes??2,airHitTimes:n.move.jumpState?.airHitTimes??1};if(id==="didala"&&n.pose==="idle"&&n.didalaAirSpent)n={...n,didalaAirSpent:false};if(id==="kenpachi"&&entry.kenpachiAirJ&&n.pose==="idle"&&n.kenpachiAirSpent)n={...n,kenpachiAirSpent:false};if(id==="ichigo_zero"&&entry.zeroAirJ&&n.pose==="idle"&&n.zeroAirSpent)n={...n,zeroAirSpent:false};if(id==="uryuu"&&entry.uryuuAirJ&&n.pose==="idle"&&n.uryuuAirSpent)n={...n,uryuuAirSpent:false};if(id==="chad"&&entry.chadAir&&n.pose==="idle"&&n.chadAirSpent)n={...n,chadAirSpent:false};if(id==="renji"&&entry.renjiAir&&n.pose==="idle"&&n.renjiAirSpent)n={...n,renjiAirSpent:false};if(id==="sasuke"&&entry.airJ&&n.pose==="idle"&&n.sasukeAirJSpent)n={...n,sasukeAirJSpent:false};if(id==="sasuke_xz"&&entry.airJ&&n.pose==="idle"&&n.xzAirJSpent)n={...n,xzAirJSpent:false};return n.pose==="idle"&&a.pose==="idle"?{...n,idleFrame:c.animation?a.idleFrame%idleFrames+1:a.idleFrame}:n;}
  const didalaChain=id==="didala"&&entry.didalaChain&&c.mode===40&&a.slot==="p2"&&c.actionEnabled!==false;
  const kenpachiChain=id==="kenpachi"&&entry.kenpachiChain&&c.mode===40&&a.slot==="p2";
  const uryuuChain=id==="uryuu"&&entry.uryuuJ2&&c.mode===40&&a.slot==="p2"&&c.actionEnabled!==false;
  const zeroChain=id==="ichigo_zero"&&entry.zeroChain&&c.mode===40&&a.slot==="p2";
  const renjiChain=id==="renji"&&entry.renjiChain&&(c.mode===40||c.mode===12&&playerRole&&b.id==="sasuke");
  const neixuChain=id==="ichigo_neixu"&&entry.neixuChain&&c.mode===40&&a.slot==="p2";
  const mayuriChain=id==="mayuri"&&entry.mayuriJ2&&c.mode===40&&a.slot==="p2";
  const s=stepJ(j,{animation:c.animation,constrainedX:a.candidateJ&&!dirStart?fixed.x:j.x,skillPack:didalaChain?entry.didalaGroundU:null,directionPack:didalaChain?entry.didalaDirectionJ:null,input:mayuriChain?(c.actionEnabled!==false?input:{}):didalaChain||kenpachiChain?input:id==="sasuke_zy"&&entry.zyChain&&c.mode===40?input:uryuuChain||neixuChain?input:id==="sasuke_xz"&&entry.chain?input:id==="sasuke"&&!playerRole&&entry.j2&&!input.super?input:renjiChain?input:zeroChain?{...input,skill:false,...(entry.zeroThrows?{left:false,right:false}:{})}:id==="ulquiorra"&&entry.ulquiorraChain&&c.mode===40?input:id==="chad"&&entry.chadChain&&c.mode===40?input:{},chainPack:mayuriChain?entry.mayuriJ2:didalaChain?entry.didalaChain:id==="sasuke_zy"?entry.zyChain??null:kenpachiChain?entry.kenpachiChain:neixuChain?entry.neixuChain:uryuuChain?entry.uryuuJ2:id==="sasuke_xz"?entry.chain:id==="sasuke"?entry.j2:renjiChain?entry.renjiChain:zeroChain?entry.zeroChain:id==="ulquiorra"&&c.mode===40?entry.ulquiorraChain:id==="chad"&&c.mode===40?entry.chadChain:null,...ground?.chainOptions(entry,input,c.mode,a,c.actionEnabled),...(id==="konan"&&c.mode===40&&a.slot==="p2"&&c.actionEnabled!==false?{chainPack:entry.konanJ2,thirdPack:entry.konanJ3,downPack:entry.konanDownJ,followPack:entry.konanDownFollow,upPack:entry.konanUpJ,uPack:entry.konanGroundU,downUPack:entry.konanDownU,input,speedPlus:c.speedPlus??.5}:{}),...(id==="madara"&&entry.madaraJ2&&c.mode===40&&a.slot==="p2"?{chainPack:entry.madaraJ2,thirdPack:entry.madaraJ3,fourthPack:entry.madaraJ4,input:c.actionEnabled!==false?input:{}}:{}),...(id==="kenshin"&&entry.kenshinChain&&c.mode===40&&a.slot==="p2"?{chainPack:entry.kenshinChain,downPack:entry.kenshinDownJ,upPack:entry.kenshinUpJ,uPack:entry.kenshinGroundU,downUPack:entry.kenshinDownU,targetBody:body(b),input:c.actionEnabled!==false?input:{}}:{}),...(uryuuChain?{thirdPack:entry.uryuuJ3,actorSnapshot:a,stage:c.stage,camera,speedPlus:c.speedPlus??.5}:mayuriChain?{thirdPack:entry.mayuriJ3,downPack:entry.mayuriDownJ}:{}),j4Pack:id==="sasuke_xz"?entry.j4:null,j5Pack:id==="sasuke_xz"?entry.j5:null,j3Pack:id==="sasuke"?entry.j3:null});
  if(s.pose==="idle"){const idle=clear({...a,...s});return id==="gaara"?{...idle,idleFrame:s.child}:idle;}
  return {...a,...s,...(["didala","mayuri","konan","kenshin"].includes(id)&&s.qiDelta?{qi:Math.min(300,a.qi+s.qiDelta)}:{}),candidateJ:s,...(exactIchigo?{ichigoJSource:s}:{}),active:"candidate-j",cachedBodyFrame:c.animation?s.frame:a.cachedBodyFrame};
 }
 function stepActor(a,b,input,c){
  if(wanjieHooks&&c.mode===40){
   const transform=stepTrainingToushirouWankai(entry,a,input,c);if(transform)return transform;
   if(ownsTrainingToushirouWanjie(entry,a)||ownsTrainingToushirouWanjie(entry,b))return wanjieHooks.stepActor(a,b,input,c);
  }
  if(curseHooks&&c.mode===40){
   const transform=stepTrainingSasukeCurse(entry,a,input,c);if(transform)return transform;
   if(ownsTrainingSasukeCurse(entry,a)||ownsTrainingSasukeCurse(entry,b))return curseHooks.stepActor(a,b,input,c);
  }
  if(c.mode===40&&entry.superHuo&&a.slot==="p2")a=tickTrainingSasukeFire(entry,a,c);
  const burstPack=c.mode===40&&(ground?.burstOwner?.(entry,a)||["yin","ikkaku","chad","renji","ulquiorra","uryuu","kenpachi"].includes(id)||id==="ichigo_neixu"||id==="ichigo_zero"&&a.actorSymbol===729)&&a.slot==="p2"?entry.energyBurst:null,prior=a.energyBurst;
  let n=stepFighter(a,b,input,c);
  if(id==="ikkaku"&&a.slot==="p2"&&n.active==="move"&&n.grounded)n={...n,ikkakuAirSpent:false};
  if(id==="yin"&&a.slot==="p2"&&n.active==="move"&&n.grounded)n={...n,yinAirSpent:false};
  const replacementPack=c.mode===40&&replacementOwned&&a.slot==="p2"?entry.narutoReplacement:null,replacementPrior=a.narutoReplacement;
  if(replacementPack){
   if(!replacementPrior&&a.active==="candidate-hurt"&&a.grounded&&c.actionEnabled!==false&&candidateLightHurts.get(a.candidateLightHurt)===entry){
    const r=startStockNarutoReplacement(replacementPack,{...a,comicType:1,x:n.x,y:n.y},input,candidateHurtHistory.get(a.candidateLightHurt),{speedPlus:c.speedPlus??.5});
    if(r){
     const camera={zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect},m=resolveStagePosition({...n,x:n.x+r.deltaX,isFighter:true},{stage:c.stage,camera}),facing=m.x<b.x?1:-1;
     // Native idle + immediate renderAnimate clears justHurtResume and decrements
     // the 24-tick energy cooldown once, before setting the 30-callback timer.
     // That immediate resume already makes the fighter hittable; never invent
     // a recurring invulnerability or substitute Bleach steel/body damage.
     return {...clear({...m,facing}),narutoReplacement:r,candidateLightHurt:null,qi:r.paidQi,energy:r.paidEnergy,energyOverLoad:r.overload,energyCooldown:23,
      fzqi:n.fzqi<100?n.fzqi+.2:n.fzqi,idleFrame:3,justDefenseFrames:6,hitGap:0,canBeHit:true,isAllowBeHit:true,steelBody:false,isSuperSteelBody:false,sasukeOwnGuardResume:false};
    }
   }else if(ownsStockNarutoReplacement(replacementPack,replacementPrior)&&!replacementPrior.hold){
    const r=stepStockNarutoReplacement(replacementPack,replacementPrior,{effectAnimation:c.animation,fighterAnimation:c.animation});
    n={...n,narutoReplacement:stockNarutoReplacementDone(r)?null:r,...(r.reenable?{canBeHit:true,isAllowBeHit:true,hitGap:0}:{})};
   }
  }
  if(burstPack){
   if(!prior&&a.active==="candidate-hurt"&&c.actionEnabled!==false&&candidateLightHurts.get(a.candidateLightHurt)===entry){
    const burst=startStockEnergyBurst(burstPack,{...a,comicType:0,x:n.x,y:n.y},input,candidateHurtHistory.get(a.candidateLightHurt));
    if(burst)return {...n,energyBurst:burst,energy:burst.paidEnergy,qi:burst.paidQi,energyOverLoad:burst.overload,energyCooldown:24,
      candidateLightHurt:null,renjiBrokenGuard:null,steelBody:true,isSuperSteelBody:true,canBeHit:false,isAllowBeHit:false};
   }else if(ownsStockEnergyBurst(burstPack,prior)&&!prior.hold){
    const burst=stepStockEnergyBurst(burstPack,prior,{effectAnimation:c.animation,fighterAnimation:c.animation});
    if(burst.idleNow)n={...(ground?.resumeAirBurst?.(entry,a,n,c)??(id==="ulquiorra"&&n.ulquiorraAirCounter?resumeUlquiorraAirCounter(n,c.tick):id==="ulquiorra"&&n.actorSymbol===814?createUlquiorraGuirenIdle(n):id==="ichigo_zero"&&n.actorSymbol===729?createZeroNeixuIdle(n):clear(n))),justDefenseFrames:6,candidateLightHurt:null,renjiBrokenGuard:null,...(id==="toushirou"?{toushirouDefenseResume:true}:id==="yin"?{yinDefenseResume:true}:id==="kenpachi"?{kenpachiGuardResume:true}:id==="chad"?{chadDefenseResume:true}:id==="ulquiorra"?{ulquiorraDefenseResume:true}:id==="uryuu"?{uryuuDefenseResume:true}:{renjiGuardResume:true})};
    const gap=Math.max(0,(a.burstSteelGap??0)-Number(c.animation)),protectedNow=burst.hitFrames>0||gap>0,release=!protectedNow&&(prior.hitFrames>0||a.burstSteelGap>0);
    n={...n,energyBurst:burst.steelFrames||burst.fx?burst:null,burstSteelGap:gap,steelBody:burst.steelFrames>0||(!prior.steelFrames&&n.steelBody),
      isSuperSteelBody:burst.steelFrames>0,...(protectedNow?{canBeHit:false,isAllowBeHit:false,hitGap:gap}:release?{canBeHit:true,isAllowBeHit:true,hitGap:0}:{})};
   }
  }
  // #696 idle() sets _justDefenseFrame=.1*FPS_GAME (six 60 Hz polls).
  // An authored action's idle callback is different from continuous standing;
  // never refresh on later stationary polls.
  if(c.mode===40&&id==="ulquiorra"&&a.slot==="p2"&&entry.ulquiorraGuard&&a.active!=="move"&&n.active==="move"&&n.pose==="idle"&&n.frame===1)n={...n,justDefenseFrames:6};
  if(c.mode===40&&id==="renji"&&a.slot==="p2"&&entry.renjiGuard&&a.active!=="move"&&n.active==="move"&&n.pose==="idle"&&n.frame===1)n={...n,justDefenseFrames:6};
  if(a.slot==="p2"&&id==="konan"&&entry.konanDownU&&c.mode===40){
   const pack=entry.konanDownU,children=(a.konanDownUChildren??[]).map(q=>stepKonanDownUChild(pack,q,c)).filter(Boolean);
   const spawned=fireKonanDownU(pack,n.candidateJ,{...n,actorSymbol:symbol},b,c.tick);
   // GameMainLogicCtrler renders the newly appended sprite on this same callback.
   if(spawned){const child=stepKonanDownUChild(pack,spawned,c);if(child)children.push(child);}
   n={...n,konanDownUChildren:F(children)};
  }
  if(a.slot==="p2"&&id==="konan"&&entry.konanUpperBisha&&c.mode===40){
   const pack=entry.konanUpperBisha,children=(a.konanUpperBishaChildren??[]).map(q=>stepKonanUpperBishaChild(pack,q,b,c)).filter(Boolean);
   const spawned=fireKonanUpperBisha(entry,n,b,c);
   if(spawned){const child=stepKonanUpperBishaChild(pack,spawned,b,c);if(child)children.push(child);}
   n={...n,konanUpperBishaChildren:F(children)};
  }
  if(a.slot==="p2"&&id==="konan"&&entry.konanUpU&&c.mode===40){
   const pack=entry.konanUpU,children=(a.konanUpUChildren??[]).map(q=>stepKonanUpUChild(pack,q,c)).filter(Boolean);
   const spawned=fireKonanUpU(pack,n.candidateJ,{...n,actorSymbol:symbol},b,c.tick);
   if(spawned){const child=stepKonanUpUChild(pack,spawned,c);if(child)children.push(child);}
   n={...n,konanUpUChildren:F(children)};
  }
  if(a.slot==="p2"&&entry.zySuperBisha){
   const pack=entry.zySuperBisha,shots=(a.zyKirin??[]).map(q=>stepSasukeZyKirin(pack,q,c)).filter(Boolean);
   const spawn=n.zySuperBisha!==a.zySuperBisha&&spawnSasukeZyKirin(pack,n.zySuperBisha,n,b,c.tick);if(spawn)shots.push(spawn);
   n={...n,zyKirin:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_zy"&&entry.zyUpU&&c.mode===40){
   const pack=entry.zyUpU,opts={animation:c.animation},children=(a.zyUpUChildren??[]).map(q=>advanceSasukeZyUpUChild(pack,q,opts)).filter(Boolean),spawn=fireSasukeZyUpU(pack,n.zyUpU,{...n,actorSymbol:symbol},b,c.tick);
   if(spawn){const child=advanceSasukeZyUpUChild(pack,spawn,opts);if(child)children.push(child);}
   n={...n,zyUpUChildren:F(children)};
  }
  if(a.slot==="p2"&&id==="sasuke_zy"&&entry.zyGroundU&&c.mode===40){
   const pack=entry.zyGroundU,opts={animation:c.animation,stage:c.stage,speedPlus:c.speedPlus??.5};
   const bullets=(a.zyBullets??[]).map(q=>advanceSasukeZyBullet(pack,q,opts)).filter(Boolean),spawn=fireSasukeZyGroundU(pack,n.zyGroundU,{...n,actorSymbol:symbol},c.tick);
   // Original GameMainLogicCtrler renders the appended sprite in the same live vector.
   if(spawn){const child=advanceSasukeZyBullet(pack,spawn,opts);if(child)bullets.push(child);}
   n={...n,zyBullets:F(bullets)};
  }
  const nb=(id==="ichigo_neixu"?entry:entry.zeroNeixu)?.neixuBisha;
  if(a.slot==="p2"&&nb&&c.mode===40){
   const list=(a.neixuBishaChildren??[]).map(q=>stepNeixuBishaChild(nb,q,c)).filter(Boolean),shot=fireNeixuBishaChild(nb,n.neixuBisha,n,c.tick);if(shot){const q=stepNeixuBishaChild(nb,shot,c);if(q)list.push(q);}n={...n,neixuBishaChildren:F(list)};
  }
  const neixuPack=id==="ichigo_neixu"?entry.neixuGroundProjectiles:id==="ichigo_zero"&&[729,1055].includes(n.actorSymbol)?entry.zeroNeixu?.neixuGroundProjectiles:null;
  if(entry.didalaGroundU&&c.mode===40&&a.slot==="p2"){
   n={...n,didalaShots:stepDidalaBombs(entry,a,n,c)};
  }
  if(ground?.advanceShots)n=ground.advanceShots(entry,a,n,c,b,body);
  if(ground?.advanceNeutral)n=ground.advanceNeutral(entry,a,n,c,b);
  if(ground?.advanceSuper)n=ground.advanceSuper(entry,a,n,c,b,body);
  if(a.slot==="p2"&&neixuPack&&c.mode===40){
   const shots=(a.neixuShots??[]).map(q=>advanceNeixuShot(neixuPack,q,{animation:c.animation,stage:c.stage,speedPlus:c.speedPlus??.5})).filter(Boolean);
   const spawn=fireNeixuShot(neixuPack,n.neixuGroundProjectile,{...n,actorSymbol:729},c.tick)??fireNeixuAirShot(neixuPack,(id==="ichigo_zero"?entry.zeroNeixu:entry)?.neixuAir,n.neixuAir,n,c.tick)??fireNeixuSuperShot(neixuPack,(id==="ichigo_zero"?entry.zeroNeixu:entry)?.neixuSuperBisha,n.neixuBisha,n,c.tick);if(spawn)shots.push(spawn);n={...n,neixuShots:F(shots)};
  }
  if(a.slot==="p2"&&entry.zeroGroundProjectiles&&c.mode===40){
   const pack=entry.zeroGroundProjectiles,shots=(a.zeroShots??[]).map(q=>advanceZeroShot(pack,q,{animation:c.animation,stage:c.stage,speedPlus:c.speedPlus??.5})).filter(Boolean);
   const spawn=fireZeroGroundProjectile(pack,n.zeroGroundProjectile,{...n,actorSymbol:symbol},c.tick);if(spawn)shots.push(spawn);
   n={...n,zeroShots:shots};
  }
  if(a.slot==="p2"&&entry.chadNeutralBisha&&c.mode===40){
   const shots=(a.chadBishaShots??[]).map(q=>stepChadNeutralProjectile(entry.chadNeutralBisha,q,{animation:c.animation,worldRan:true})).filter(q=>q.phase!=="done"&&q.x>c.stage.left-300&&q.x<c.stage.right+300);
   const spawn=spawnChadNeutralBisha(entry.chadNeutralBisha,n.chadNeutralBisha);if(spawn)shots.push(spawn);n={...n,chadBishaShots:shots};
  }
  if(a.slot==="p2"&&entry.renjiBisha&&c.mode===40)n={...n,renjiUpperBishaShots:stepRenjiUpperBishaAttackers(entry.renjiBisha.upper,a,n,b,c)};
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.j5)n={...n,xzShots:stepSasukeXzJ5Attackers(entry.j5,a,n,c)};
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzUpJ){
   const shots=(a.xzUpJShots??[]).filter(q=>isSasukeXzUpJChild(entry.xzUpJ,q)).map(q=>stepSasukeXzUpJChild(entry.xzUpJ,q,c)).filter(Boolean);
   const spawn=n.xzUpJ!==a.xzUpJ&&spawnSasukeXzUpJChild(entry.xzUpJ,n.xzUpJ,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzUpJShots:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzUpperBisha){
   const shots=(a.xzUpperBishaShots??[]).filter(q=>isSasukeXzUpperBishaChild(entry.xzUpperBisha,q)).map(q=>stepSasukeXzUpperBishaChild(entry.xzUpperBisha,q,c)).filter(Boolean);
   const spawn=n.xzUpperBisha!==a.xzUpperBisha&&spawnSasukeXzUpperBishaChild(entry.xzUpperBisha,n.xzUpperBisha,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzUpperBishaShots:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzGroundBisha){
   const shots=(a.xzGroundBishaShots??[]).filter(q=>isSasukeXzGroundBishaChild(entry.xzGroundBisha,q));
   const spawn=n.xzGroundBisha!==a.xzGroundBisha&&spawnSasukeXzGroundBishaChild(entry.xzGroundBisha,n.xzGroundBisha,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzGroundBishaShots:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzDownJEnd){
   const shots=(a.xzDownJEndShots??[]).filter(q=>isSasukeXzDownJEndChild(entry.xzDownJEnd,q)).map(q=>stepSasukeXzDownJEndChild(entry.xzDownJEnd,q,c)).filter(Boolean);
   const spawn=n.xzDownJEnd!==a.xzDownJEnd&&spawnSasukeXzDownJEndChild(entry.xzDownJEnd,n.xzDownJEnd,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzDownJEndShots:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzUpU){
   const shots=(a.xzUpUShots??[]).filter(q=>isSasukeXzUpUChild(entry.xzUpU,q)).map(q=>stepSasukeXzUpUChild(entry.xzUpU,q,c)).filter(Boolean);
   const spawn=n.xzUpU!==a.xzUpU&&spawnSasukeXzUpUChild(entry.xzUpU,n.xzUpU,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzUpUShots:F(shots)};
  }
  if(a.slot==="p2"&&id==="sasuke_xz"&&entry.xzGroundU){
   const shots=(a.xzGroundUShots??[]).filter(q=>isStockSasukeXzGroundUChild(entry.xzGroundU,q));
   const spawn=n.xzGroundU!==a.xzGroundU&&spawnSasukeXzGroundUChild(entry.xzGroundU,n.xzGroundU,c.tick);if(spawn)shots.push(spawn);
   n={...n,xzGroundUShots:F(shots)};
  }
  if(isKenshinAirDashReceipt(n.kenshinDash,entry)&&n.kenshinDash!==a.kenshinDash||isKenshinFloorDashReceipt(entry,n.kenshinFloorDash)&&n.kenshinFloorDash!==a.kenshinFloorDash)return n;
  if(id==="konan"&&entry.dash&&a.slot==="p2"&&c.mode===40&&(a.actorSymbol==null||a.actorSymbol===561)){
   if(n.active==="move"&&n.pose==="idle"&&isKonanDefenseEntry(entry))n={...n,justDefenseFrames:a.active!=="move"||a.pose!=="idle"?6:Math.max(0,(a.justDefenseFrames??0)-1)};
   if(!c.animation||isKonanGroundDashReceipt(entry.dash,n.konanDash)&&n.konanDash!==a.konanDash||n.active==="konan-guard"||a.active==="konan-guard"&&n.active==="move"&&n.move?.evidence.event!=="drop")return n;
   const actionState=n.active==="move"&&a.active!=="move"?a.actionState:n.actionState;
   const e=stepStockGuardEnergyAnimation({...n,energyMax:n.energyMax??100,energyCooldown:n.energyCooldown??0,energyOverLoad:n.energyOverLoad===true,actionState});
   return {...n,energy:e.energy,energyMax:e.energyMax,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }
  if(id==="neji"&&entry.nejiAirDashClip&&a.slot==="p2"&&c.mode===40&&(a.actorSymbol==null||a.actorSymbol===539)){
   if(!c.animation||isNejiAirDashReceipt(entry.dash,n.nejiDash)&&n.nejiDash!==a.nejiDash)return n;
   const actionState=n.active==="move"&&a.active!=="move"?a.actionState:n.actionState;
   const e=stepStockGuardEnergyAnimation({...n,energyMax:n.energyMax??100,energyCooldown:n.energyCooldown??0,energyOverLoad:n.energyOverLoad===true,actionState});
   return {...n,energy:e.energy,energyMax:e.energyMax,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }
  if(id==="gaara"&&entry.gaaraAirDashClip&&a.slot==="p2"&&c.mode===40&&(a.actorSymbol==null||a.actorSymbol===500)){
   if(!c.animation||isGaaraAirDashReceipt(entry.dash,n.gaaraDash)&&n.gaaraDash!==a.gaaraDash)return n;
   const actionState=n.active==="move"&&a.active!=="move"?a.actionState:n.actionState;
   const e=stepStockGuardEnergyAnimation({...n,energyMax:n.energyMax??100,energyCooldown:n.energyCooldown??0,energyOverLoad:n.energyOverLoad===true,actionState});
   return {...n,energy:e.energy,energyMax:e.energyMax,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }
  if(isKenpachiDashReceipt(n.kenpachiDash,entry)&&n.kenpachiDash!==a.kenpachiDash)return n;
  if(ground?.ownsDefenseEnergy?.(a,n))return n;
  if(isKarinGroundDashReceipt(n.karinDash)&&n.karinDash!==a.karinDash)return n;
  if(isStockSasukeZyDashReceipt(n.zyDashReceipt)&&n.zyDashReceipt!==a.zyDashReceipt)return n;
  if(isStockIchigoNeixuDashReceipt(n.neixuDashReceipt)&&n.neixuDashReceipt!==a.neixuDashReceipt&&!["cancel","hurt"].includes(n.neixuDashReceipt.phase)||isStockUlquiorraDashReceipt(n.ulquiorraDashReceipt)&&n.ulquiorraDashReceipt!==a.ulquiorraDashReceipt&&!["cancel","hurt"].includes(n.ulquiorraDashReceipt.phase)||isStockIchigoZeroDashReceipt(n.zeroGroundDashReceipt)&&n.zeroGroundDashReceipt!==a.zeroGroundDashReceipt&&n.zeroGroundDashReceipt.phase!=="cancel"||isZeroAirDashReceipt(n.zeroAirDash)&&n.zeroAirDash!==a.zeroAirDash||isChadDashReceipt(n.chadDash)&&n.chadDash!==a.chadDash||isNeixuGuard(n)&&n.active===n.id+"-guard"||isNeixuGuard(a)&&a.active===a.id+"-guard"&&n.active==="move"||n.active==="kenshin-guard"||a.active==="kenshin-guard"&&n.active==="move"||n.active==="chad-guard"||n.active==="uryuu-guard"||a.active==="uryuu-guard"&&n.active==="move"||n.active==="ulquiorra-guard"||a.active==="ulquiorra-guard"&&n.active==="move"||n.active==="didala-guard"||a.active==="didala-guard"&&n.active==="move")return n; // guard clocks already advance energy on animation
  if((id==="ichigo_neixu"&&entry.neixuGuardFx||id==="ichigo_zero"&&n.actorSymbol===729&&entry.zeroNeixu?.neixuGuardFx||id==="kenshin"&&entry.kenshinDownU||id==="chad"&&entry.chadGuard||id==="uryuu"&&entry.uryuuGuard||id==="ulquiorra"&&entry.ulquiorraGuard||id==="didala"&&entry.didalaGuard)&&a.slot==="p2"&&c.mode===40&&n.active==="move"&&n.pose==="idle"){
   const entered=a.active!=="move"||a.pose!=="idle";
   n={...n,justDefenseFrames:entered?6:Math.max(0,(a.justDefenseFrames??0)-1)};
  }
  if(a.slot==="p2"&&entry.renjiDownU&&c.mode===40)n={...n,renjiDownUShots:stepRenjiDownUAttackers(entry.renjiDownU,a,n,b,{animation:c.animation,stage:c.stage,camera:{zoom:c.camera.zoom,autoZoomMin:1,screenRect:c.camera.targetRect}})};
  if(a.slot==="p2"&&id==="renji"&&c.mode===40&&(n.active==="dash"||a.active==="dash"&&n.active==="move"||a.active==="guard"&&n.move?.evidence?.event!=="drop"||n.active==="guard"))return n; // dash kernel owns this animation's energy tick
  if(a.slot==="p2"&&(entry.kenshinAirDashClip&&c.mode===40||id==="ichigo_neixu"&&entry.neixuGuardFx||ground?.directions(entry,c.mode)||id==="didala"||id==="uryuu"&&entry.uryuuGroundBisha&&c.mode===40||id==="kenpachi"&&entry.kenpachiLaunch&&c.mode===40||id==="sasuke_zy"&&entry.zyUpJ&&c.mode===40||id==="ichigo_zero"&&entry.zeroDownU||id==="sasuke_xz"&&entry.xzAirDashFx&&c.mode===40||id==="sasuke"&&entry.downJ||(id==="renji"&&entry.renjiDirection||id==="chad"&&entry.chadGroundU||id==="ulquiorra"&&entry.ulquiorraGuard)&&c.mode===40)){
   if(!c.animation||ground?.ownsEnergyTick?.(a,n)||isSasukeAirDashReceipt(n.sasukeDash)&&n.sasukeDash!==a.sasukeDash||isSasukeXzAirDashReceipt(n.xzAirDash)&&n.xzAirDash!==a.xzAirDash||id!=="didala"&&n.active==="candidate-dash"&&a.active!=="candidate-dash")return n;
   // Didala doDash/doDashAir consume energy on render, then FighterMain.renderEnergy
   // runs before the frame callback on that same animation wall (F30 already means 23).
   const actionState=n.active==="move"&&a.active!=="move"?a.actionState:n.actionState;
   const e=stepStockGuardEnergyAnimation({...n,energyMax:n.energyMax??100,energyCooldown:n.energyCooldown??0,energyOverLoad:n.energyOverLoad===true,actionState});
   return {...n,energy:e.energy,energyMax:e.energyMax,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }
  if(a.slot==="p2"&&id==="byakuya_wanjie"){
   // #657 stays at the same depth across idle and walking. Neither the 8-frame
   // main body loop nor a walk-to-idle transition resets its 12-frame clock.
   const petals=s=>s.active==="move"&&(s.pose==="idle"||s.pose==="walk");
   return {...n,petalTick:petals(n)?((petals(a)?a.petalTick??0:0)+Number(c.animation))%12:0};
  }
  return n;
 }
 const ichigoJumpBody=a=>a.id==="ichigo"&&a.active==="move"&&a.pose==="jump"&&a.frame>=54&&a.frame<=78&&a.move?.jumpState;
 function body(a){
  if(a.cachedBodyFrame!==a.frame)return null;
  if(ownsKenshinWankai(entry,a))return null;
  if(ownsKenshinBdz(entry,a))return entry.kenshinWankai.bodyArea(1411,a.frame,a.x,a.y,a.facing);
  if(a.id===id&&a.active==="neixu-throw"&&a.actorSymbol===729)return (id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuThrows.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.id===id&&a.active==="neixu-wankai")return null;
  if(a.id===id&&a.actorSymbol===1055){const e=id==="ichigo_neixu"?entry:entry.zeroNeixu;return ["neixu-next-j","neixu-next-hurt"].includes(a.active)?e.neixuNextCombat.bodyArea(a.frame,a.x,a.y,a.facing):e.neixuWanKai.bodyArea(1055,a.frame,a.x,a.y,a.facing);}
  if(a.id===id&&isStockIchigoNeixuDash(a.neixuDash))return (id==="ichigo_neixu"?entry:entry.zeroNeixu).dash.body(a);
 if(a.id===id&&isNeixuGuard(a))return (id==="ichigo_neixu"?entry:entry.zeroNeixu).reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.id===id&&a.active==="neixu-bisha"&&a.actorSymbol===729)return (a.neixuBisha?.kind==="super"?(id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuSuperBisha:(id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuBisha).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.id===id&&a.active==="neixu-air"&&a.actorSymbol===729)return (id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_neixu"&&a.id===id&&a.active==="neixu-ground-projectile"&&entry.neixuGroundProjectiles)return entry.neixuGroundProjectiles.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_neixu"&&a.id===id&&a.active==="neixu-down-u"&&entry.neixuDownU)return entry.neixuDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_neixu"&&a.id===id&&a.active==="neixu-direction-j"&&entry.neixuDirectionJ)return entry.neixuDirectionJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.id===id&&a.actorSymbol===729)return (a.active==="neixu-ground-projectile"?entry.zeroNeixu.neixuGroundProjectiles:a.active==="neixu-down-u"?entry.zeroNeixu.neixuDownU:a.active==="neixu-direction-j"?entry.zeroNeixu.neixuDirectionJ:a.active==="zero-neixu-j"?(a.actionLabel==="砍1"?entry.zeroNeixu.firstJ:entry.zeroNeixu.neixuChain):a.active==="candidate-hurt"?entry.zeroNeixu.reactions:entry.zeroNeixu.movement).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&a.id===id&&a.actorSymbol===814)return (a.active==="guiren-j1"?entry.guiren.j1:a.active==="candidate-hurt"?entry.guiren.reactions:entry.guiren.movement).bodyArea(a.frame,a.x,a.y,a.facing);
  // F2/#642 F54–78 use the identical #16/#15 BDMN as F1 (source probe).
  if((entry.madaraJ4||entry.konanThrows||entry.konanDownU||entry.konanGroundU||entry.konanUpU||entry.kenshinAir||ground?.ichigoAirBody?.(entry)||id==="sasuke"&&entry.airJ||id==="chad"&&entry.chadAir||id==="ichigo_zero"&&entry.zeroGroundProjectiles||id==="uryuu"&&entry.uryuuDownU||entry.karinNeutralBisha||entry.yinDirectionU)&&ichigoJumpBody(a))return flat(stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,a));
  // Original #642 F777 and F778 have identical #16 BDMN; only a stopped, warmed catch keeps F777 collidable.
  if(a.id==="ichigo"&&a.active==="hurt"&&a.sasukeThrowHeld&&a.frame===777)
   return flat(stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(778),a));
  // User's ichigo.swf F2/#642: all F54–78 carry the unchanged original
  // #16 bdmn, identical to F1 even through rise, descent and landing.
  if((entry.renjiDownU||entry.didalaGroundU)&&a.id==="ichigo"&&a.active==="move"&&a.pose==="jump"&&a.frame>=54&&a.frame<=78)return flat(stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,a));
  // #642 F777 and F778 have the same depth52 #16 bdmn matrix (23976,67456,-166,-385).
  if(a.id==="ichigo"&&a.active==="hurt"&&(a.zyThrowHold!=null||a.konanCatchHold!=null||a.kenshinCatchStopped||ground?.ichigoCatchStopped?.(entry,a)===true||a.karinCatchStopped||a.ikkakuCatchStopped||a.yinCatchStopped||a.didalaCatchStopped||a.kenpachiCatchStopped||a.renjiCatchStopped||a.chadCatchStopped||a.ulquiorraCatchStopped||a.uryuuCatchStopped||a.zeroCatchStopped)&&a.frame===777)return flat(stockSecondJWorldRect(readIchigoNarutoJ1TargetBody(778),a));
  if(a.id==="ichigo"&&a.active==="guard"&&isTrainingIchigoGuardEntry(entry))return flat(stockSecondJWorldRect(readStockGuardBody(a.frame,a.guardProfile),a));
  if(a.id==="ichigo")return flat(stockSecondJWorldRect((a.active==="hurt"||a.active==="zhao3-fly")?readIchigoNarutoJ1TargetBody(a.frame):readStockFirstJFrame("ichigo",a.frame)?.body??(a.pose==="walk"?readStockFirstJFrame("ichigo",1).body:null),a));
  if(id==="sakura"){
   const pose={frame:a.frame,child:a.frame===1?a.idleFrame:a.move?.evidence.childFrame??0,x:a.x,y:a.y,facing:a.facing};
   if(a.active==="candidate-j")return flat(entry.firstJ.body(pose));
   if(a.active==="candidate-hurt")return reaction.body({...pose,child:0});
   return entry.movement.body(pose);
  }
  if(id==="konan"&&a.active==="konan-air-u"&&isKonanAirU(entry.konanAirU,a.konanAirU))return entry.konanAirU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="konan"&&ownsKonanBisha(entry,a))return konanBishaPack(entry,a.konanBisha.kind,a.frame).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="konan"&&a.active==="konan-throw"&&isKonanThrow(entry.konanThrows,a.konanThrow))return entry.konanThrows.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="kakashi"&&a.active==="kakashi-air-j"&&isKakashiAirJ(entry.kakashiAirJ,a.kakashiAirJ))return entry.kakashiAirJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="konan"&&a.active==="konan-air-j"&&isKonanAirJ(entry.konanAirJ,a.konanAirJ))return entry.konanAirJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="konan"&&a.active==="dash"&&isKonanGroundDashReceipt(entry.dash,a.konanDash))return entry.dash.body(a);
  if(id==="konan"&&isKonanDefenseEntry(entry)&&["konan-guard","konan-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="kenshin"&&a.active==="dash"&&(isKenshinAirDashReceipt(a.kenshinDash,entry)||isKenshinFloorDashReceipt(entry,a.kenshinFloorDash)))return entry.dash.body(a);
  if(id==="kenpachi"&&a.active==="dash"&&isKenpachiDashReceipt(a.kenpachiDash,entry))return entry.dash.body(a);
  if(id==="gaara"&&a.active==="dash"&&isGaaraAirDashReceipt(entry.dash,a.gaaraDash))return entry.dash.body(a);
  if(id==="neji"&&(a.active==="neji-air-j"&&isNejiAirJ(entry.nejiAir,a.nejiAirJ)||a.active==="neji-air-u"&&isNejiAirU(entry.nejiAir,a.nejiAirU)))return entry.nejiAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="neji"&&a.active==="dash"&&isNejiAirDashReceipt(entry.dash,a.nejiDash))return entry.dash.body(a);
  if(id==="gaara"&&(a.active==="gaara-air-u"&&isGaaraAirU(entry.gaaraAir,a.gaaraAirU)||a.active==="gaara-air-j"&&isGaaraAirJ(entry.gaaraAir,a.gaaraAirJ)))return entry.gaaraAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke"&&a.active==="dash"&&isSasukeAirDashReceipt(a.sasukeDash))return entry.dash.body(a);
  if(a.active==="sasuke-air-u"&&id==="sasuke"&&entry.airU){const r=flat(readSasukeAirUGeometry(entry.airU,a.sasukeAirU)?.body);return r?{...r,x:r.x+a.x-a.sasukeAirU.x,y:r.y+a.y-a.sasukeAirU.y}:null;}
  if(a.active==="sasuke-air-j"&&id==="sasuke"&&entry.airJ){const r=flat(readSasukeAirJGeometry(entry.airJ,a.sasukeAirJ)?.body);return r?{...r,x:r.x+a.x-a.sasukeAirJ.x,y:r.y+a.y-a.sasukeAirJ.y}:null;}
  if(a.active==="dash"&&id==="sasuke_xz"&&isSasukeXzAirDashReceipt(a.xzAirDash))return entry.dash.body(a);
  if(a.active==="xz-up-j"&&id==="sasuke_xz"&&entry.xzUpJ)return entry.xzUpJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-down-j-end"&&id==="sasuke_xz"&&entry.xzDownJEnd)return entry.xzDownJEnd.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-down-j-start"&&id==="sasuke_xz"&&entry.xzDownJStart)return entry.xzDownJStart.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-down-u"&&id==="sasuke_xz"&&entry.xzDownU)return entry.xzDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-up-u"&&id==="sasuke_xz"&&entry.xzUpU)return entry.xzUpU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-ground-u"&&id==="sasuke_xz"&&entry.xzGroundU)return entry.xzGroundU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-super-bisha"&&id==="sasuke_xz"&&entry.xzSuperBisha)return entry.xzSuperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-upper-bisha"&&id==="sasuke_xz"&&entry.xzUpperBisha)return entry.xzUpperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-throw1"&&id==="sasuke_xz"&&entry.xzThrow1)return entry.xzThrow1.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-throw2"&&id==="sasuke_xz"&&entry.xzThrow2)return entry.xzThrow2.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-ground-bisha"&&id==="sasuke_xz"&&entry.xzGroundBisha)return entry.xzGroundBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-air-bisha"&&id==="sasuke_xz"&&entry.xzAirBisha)return entry.xzAirBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-air-u"&&id==="sasuke_xz"&&entry.xzAirU)return entry.xzAirU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="xz-air-j"&&id==="sasuke_xz"&&entry.airJ)return entry.airJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&a.active==="dash"&&isRenjiDashReceipt(a.renjiDashReceipt))return entry.dash.body(a);
  if(["didala","obito"].includes(id)&&a.active==="candidate-dash")return entry.dash.body(a);
  if(a.active==="guard"&&(id==="sasuke_xz"&&entry.xzGuardFx||id==="sasuke_zy"&&entry.zyDownU))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="guard"&&id==="kenpachi"&&entry.kenpachiGuard)return entry.kenpachiGuard.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="guard"&&id==="sasuke"&&isOwnSasukeGuardEntry(entry))return flat(stockSecondJWorldRect(entry.ownGuard.body(a.frame),a));
  if(a.active==="sasuke-super"&&id==="sasuke")return (a.frame<684?entry.superEntry:entry.superSuccess).area(a.frame,a.x,a.y,a.facing,"bdmn");
  if(a.active==="sasuke-bisha"&&id==="sasuke")return (isSasukeUpBishaClock(entry.upBisha,a.sasukeBisha)?entry.upBisha:entry.bisha).area(a.frame,a.x,a.y,a.facing,"bdmn");
  if(a.active==="sasuke-throw2"&&id==="sasuke"&&entry.throw2)return entry.throw2.area(a.frame,a.x,a.y,a.facing,"bdmn");
  if(a.active==="sasuke-throw1"&&id==="sasuke"&&entry.throw1)return entry.throw1.area(a.frame,a.x,a.y,a.facing,"bdmn");
  if(a.active==="sasuke-ground-u"&&id==="sasuke"&&entry.groundU){
   const r=flat(readSasukeGroundUGeometry(entry.groundU,a.sasukeGroundU)?.body);
   return r?{...r,x:r.x+a.x-a.sasukeGroundU.x,y:r.y+a.y-a.sasukeGroundU.y}:null;
  }
  if(a.active==="sasuke-down-u"&&id==="sasuke"&&entry.downU){const r=flat(readSasukeDownUGeometry(entry.downU,a.sasukeDownU)?.body);return r?{...r,x:r.x+a.x-a.sasukeDownU.x}:null;}
  if(a.active==="sasuke-up-u"&&id==="sasuke"&&entry.upU){const r=flat(readSasukeUpUGeometry(entry.upU,a.sasukeUpU)?.body);return r?{...r,x:r.x+a.x-a.sasukeUpU.x,y:r.y+a.y-a.sasukeUpU.y}:null;}
  if(a.active==="sasuke-up-j"&&id==="sasuke"&&entry.upJ){const r=flat(readSasukeUpJGeometry(entry.upJ,a.sasukeUpJ)?.body);return r?{...r,x:r.x+a.x-a.sasukeUpJ.x}:null;}
  if(a.active==="sasuke-down-j"&&id==="sasuke"&&entry.downJ){const r=flat(readSasukeDownJGeometry(entry.downJ,a.sasukeDownJ)?.body);return r?{...r,x:r.x+a.x-a.sasukeDownJ.x}:null;}
  if(id==="renji"&&isRenjiGuardLive(a))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&a.active==="ulquiorra-throw")return (a.ulquiorraThrow.throwKind===2?entry.ulquiorraThrow2:entry.ulquiorraThrow1).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="uryuu"&&a.active==="uryuu-throw")return (a.uryuuThrow.throwKind===2?entry.uryuuThrow2:entry.uryuuThrow1).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="didala"&&entry.didalaGuard&&["didala-guard","didala-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="uryuu"&&entry.uryuuGuard&&["uryuu-guard","uryuu-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraGuard&&["ulquiorra-guard","ulquiorra-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraSuperBisha&&a.active==="ulquiorra-super-bisha")return entry.ulquiorraSuperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraAirU&&a.active==="ulquiorra-air-u")return entry.ulquiorraAirU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraAirJ&&a.active==="ulquiorra-air-j")return entry.ulquiorraAirJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraAirBisha&&a.active==="ulquiorra-air-bisha")return entry.ulquiorraAirBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraUpperBisha&&a.active==="ulquiorra-upper-bisha")return entry.ulquiorraUpperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ulquiorra"&&entry.ulquiorraNeutralBisha&&a.active==="ulquiorra-neutral-bisha")return entry.ulquiorraNeutralBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="uryuu"&&isUryuuDash(entry.dash,a))return entry.dash.body(a);
  if(id==="ulquiorra"&&isStockUlquiorraDash(a))return entry.dash.body(a);
  const area=ground?.body?.(entry,a);if(area!==undefined)return area;
 if(id==="ulquiorra"&&entry.ulquiorraGround&&a.active==="ulquiorra-ground")return entry.ulquiorraGround[a.ulquiorraGround.group].bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&entry.chadSuperBisha&&a.active==="chad-super-bisha")return entry.chadSuperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&entry.chadUpperBisha&&a.active==="chad-upper-bisha")return entry.chadUpperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&entry.chadNeutralBisha&&a.active==="chad-neutral-bisha")return entry.chadNeutralBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiBisha&&a.active==="renji-super-bisha")return entry.renjiBisha.superAction.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiBisha&&a.active==="renji-upper-bisha")return entry.renjiBisha.upper.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiBisha&&a.active==="renji-ground-bisha")return entry.renjiBisha.action.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&a.active==="dash"&&isChadDashReceipt(a.chadDash))return entry.dash.body(a);
  if(id==="kenshin"&&ownsKenshinBisha(entry,a))return kenshinBishaPack(entry,a.kenshinBisha).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="kenshin"&&ownsKenshinThrow2(entry.kenshinThrow2,a))return entry.kenshinThrow2.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="kenshin"&&ownsKenshinThrow1(entry.kenshinThrow1,a))return entry.kenshinThrow1.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="kenshin"&&ownsKenshinUpU(entry,a))return entry.kenshinUpU.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="kenshin"&&["kenshin-guard","kenshin-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&["chad-guard","chad-guard-break"].includes(a.active))return entry.reactions.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&a.active==="chad-throw")return (a.chadThrow.throwKind===2?entry.chadThrow2:entry.chadThrow1).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenshin-air"&&a.kenshinAir)return entry.kenshinAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&a.active==="chad-air")return entry.chadAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&a.active==="chad-down-u")return entry.chadDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&a.active==="chad-ground-u")return entry.chadGroundU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="chad"&&(a.active==="chad-up-j"||a.active==="chad-up-u")){const q=a.chadUpU??a.chadUpJ,pack=a.chadUpU?entry.chadUpU:entry.chadUpJ;return (q.phase==="attack"?pack:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing);}
  if(id==="chad"&&a.active==="chad-down-j"&&entry.chadDownJ)return entry.chadDownJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiDirection&&a.active==="renji-direction-j")return entry.renjiDirection.bodyArea(a.frame,a.x,a.y,a.facing);
  if(entry.renjiThrow1&&a.active==="renji-throw")return (a.renjiThrow.throwKind===2?entry.renjiThrow2:entry.renjiThrow1).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiAir&&a.active==="renji-air")return entry.renjiAir.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiDownU&&a.active==="renji-down-u")return entry.renjiDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="renji"&&entry.renjiU&&a.active==="renji-ground-u")return entry.renjiU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="zero-ground-bisha"&&entry.zeroGroundBisha)return entry.zeroGroundBisha.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="ichigo_zero"&&a.active==="zero-upper-bisha"&&entry.zeroUpperBisha)return entry.zeroUpperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="zero-throw"&&entry.zeroThrows)return entry.zeroThrows.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="dash"&&(isZeroAirDashReceipt(a.zeroAirDash)||isStockIchigoZeroDash(a.zeroGroundDash)))return entry.dash.body(a);
  if(id==="ichigo_zero"&&a.active==="zero-air-j"&&entry.zeroAirJ)return entry.zeroAirJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="zero-down-u"&&entry.zeroDownU)return entry.zeroDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="zero-ground-projectile"&&entry.zeroGroundProjectiles)return entry.zeroGroundProjectiles.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="ichigo_zero"&&a.active==="zero-direction-j"&&entry.zeroDirectionJ)return entry.zeroDirectionJ.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenpachi-bisha"&&a.kenpachiBisha)return kenArt(entry,a.kenpachiBisha.group).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-bisha"&&entry.uryuuGroundBisha)return uryuuBishaPack(entry,a.uryuuBisha.kind).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-air"&&entry.uryuuAirJ)return (a.uryuuAir.phase==="air-j"?entry.uryuuAirJ:entry.uryuuAirU).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-down-u"&&entry.uryuuDownU)return entry.uryuuDownU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-down-j"&&entry.uryuuDownJ)return (a.uryuuDownJ.phase==="attack"?entry.uryuuDownJ:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-up-j"&&entry.uryuuUpJ)return (a.uryuuUpJ.phase==="attack"?entry.uryuuUpJ:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-up-u"&&entry.uryuuUpU)return entry.uryuuUpU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="uryuu-ground-u"&&entry.uryuuGroundU)return entry.uryuuGroundU.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke_zy"&&a.active==="dash"&&isStockSasukeZyDash(a.zyDash))return entry.dash.body(a);
 if(id==="sasuke_zy"&&a.active==="zy-super-bisha")return entry.zySuperBisha.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-bisha")return (a.zyBisha.kind==="ground"?entry.zyGroundBisha:entry.zyUpperBisha).bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-throw")return entry.zyThrows.bodyArea(a.frame,a.x,a.y,a.facing);
 if(id==="sasuke_zy"&&a.active==="zy-down-j")return entry.zyDownJ?.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke_zy"&&a.active==="zy-up-j")return entry.zyUpJ?.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke_zy"&&a.active==="zy-down-u")return entry.zyDownU?.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke_zy"&&a.active==="zy-up-u")return entry.zyUpU?.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="sasuke_zy"&&a.active==="zy-ground-u")return entry.zyGroundU?.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenpachi-throw")return (a.kenpachiThrow.kind===1?entry.kenpachiThrow1:entry.kenpachiThrow2).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="didala-throw")return didalaThrowPack(entry,a.didalaThrow).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="didala-air")return didalaAirPack(entry,a).bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="didala"&&a.active==="didala-bisha-super"&&entry.didalaBishaSuper)return null;
  if(id==="didala"&&a.active==="didala-bisha-up"&&entry.didalaBishaUp)return entry.didalaBishaUp.bodyArea(a.frame,a.x,a.y,a.facing);
  if(id==="didala"&&a.active==="didala-bisha"&&entry.didalaBisha)return entry.didalaBisha.bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenpachi-air"&&a.kenpachiAir)return (a.kenpachiAir.group==="air-j"?entry.kenpachiAirJ:entry.kenpachiAirU).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenpachi-variant"&&entry.kenpachiGround)return (a.kenpachiVariant.phase==="attack"?entry.kenpachiGround[a.kenpachiVariant.group]:entry.movement).bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="kenpachi-ground"&&entry.kenpachiGround)return entry.kenpachiGround[a.kenpachiGround.group].bodyArea(a.frame,a.x,a.y,a.facing);
  if(a.active==="candidate-j"){if(forest)return candidateJArt(entry,a).bodyArea(a.frame,a.x,a.y,a.facing);const r=flat(readSasukeFirstJGeometry(a.candidateJ)?.body);return r?{...r,x:r.x+a.x-a.candidateJ.x}:null;}
  if(a.active==="candidate-hurt")return reaction.bodyArea(a.frame,a.x,a.y,a.facing);
  return entry.movement.bodyArea(a.frame,a.x,a.y,a.facing);
 }
 const props=(a,speedPlus=.5)=>({...a,body:body(a),fighterId:a.id,actorSymbol:ownsKenshinBdz(entry,a)?1411:a.id===id?symbol:642,heavy:a.id==="toushirou_wanjie"?4:a.id==="toushirou"||a.id==="kenshin"||a.id==="kenshin_bdz"||a.id==="yin"?2:a.id==="uryuu"||a.id==="ulquiorra"?2:a.id==="konan"||a.id==="soifon"?1:a.id==="sakura"?2:a.id==="killerbee"||a.id==="juggo"||a.id==="chad"||a.id==="kenpachi"?5:a.id==="mayuri"||a.id==="gaara"||a.id==="itachi"||a.id==="jiraiya"||a.id==="madara"?4:3,speedPlus,isTouchSide:a.isTouchSide===true,isCross:(ground?.dashCross?.(entry,a)||id==="uryuu"&&isUryuuDash(entry.dash,a)||a.active==="ulquiorra-throw"&&isUlquiorraThrowClock(entry.ulquiorraThrow1,a.ulquiorraThrow)||a.active==="dash"&&(isKonanGroundDashReceipt(entry.dash,a.konanDash)||isGaaraAirDashReceipt(entry.dash,a.gaaraDash)||isNejiAirDashReceipt(entry.dash,a.nejiDash)||isSasukeAirDashReceipt(a.sasukeDash)||isSasukeXzAirDashReceipt(a.xzAirDash)||isRenjiDashReceipt(a.renjiDashReceipt)||isChadDashReceipt(a.chadDash)||isIkkakuGroundDashReceipt(a.ikkakuDashReceipt)||(isYinGroundDashReceipt(a.yinDashReceipt)||isYinAirDashReceipt(a.yinDashReceipt))))&&a.isCross===true,destroyed:false});
 function pushBodies(a,b,c){
  if(b.renjiBisha?.casterOnly||b.zyBisha?.casterOnly||b.zySuperBisha?.casterOnly)return {p1:a,p2:b};
  if(b.active==="sasuke-transform"||ownsKenshinWankai(entry,b))return {p1:a,p2:b};
  if(wanjieHooks&&b.active==="toushirou-transform")return {p1:a,p2:b};
  if(wanjieHooks&&ownsTrainingToushirouWanjie(entry,b))return wanjieHooks.pushBodies(a,b,c);
  if(curseHooks&&ownsTrainingSasukeCurse(entry,b))return curseHooks.pushBodies(a,b);
  const speedPlus=id==="yin"?c?.speedPlus??.5:.5;
  const p=(ownsKenshinBdz(entry,b)?resolveStockKenshinBdzBodyPush:forest?resolveStockForestBodyPush:resolveStockVillageBodyPush)(props(a,speedPlus),props(b,speedPlus),{renderHit:true,gameSpeedPlus:speedPlus},entry);
  return p?{p1:{...a,x:p.xA},p2:{...b,x:p.xB}}:{p1:a,p2:b};
 }
 function contact(a,b,world){
  if(world.mode===40&&ownsKenshinBdz(entry,a))return sampleKenshinBdzJ(entry,a,b,body(b),world);
  if(world.mode===40&&ownsKenshinBdz(entry,b)&&a.slot==="p1"&&a.id==="ichigo"&&world.animation&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.alive&&b.grounded&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const m=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=m&&t&&stockSecondJIntersection(stockSecondJWorldRect(m,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,kenshinBdzCounter:true}:null;
  }
  if(ownsKenshinWankai(entry,a)||ownsKenshinWankai(entry,b))return null;
  if(world.mode===40&&a.slot==="p2"&&a.actorSymbol===1055)return sampleNeixuNextJ(entry,a,b,body(b),world);
  if(world.mode===40&&a.slot==="p1"&&a.id==="ichigo"&&b.actorSymbol===1055&&world.animation&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.alive&&b.grounded&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const m=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=m&&t&&stockSecondJIntersection(stockSecondJWorldRect(m,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});if(rect)return {hitVO:readStockFirstJHitVO("ichigo"),rect,neixuNextHurt:true};
  }

  if(world.mode===40&&isNeixuGuard(b)&&a.slot==="p1")return sampleNeixuGuard(entry,a,b);
  if(world.mode===40&&world.animation&&a.slot==="p2"&&a.active==="neixu-bisha"&&a.neixuBisha?.kind==="super"&&b.alive&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap&&b.cachedBodyFrame===b.frame){const h=sampleNeixuSuperFinish((id==="ichigo_neixu"?entry:entry.zeroNeixu)?.neixuSuperBisha,a.neixuBisha,a,body(b));if(h)return h;}

  if(world.mode===40&&a.actorSymbol===729&&a.active==="neixu-throw"){const h=readZeroThrowHit((id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuThrows,a.neixuThrow,a,b,body(b),world);return h?{...h,neixuThrow:true}:null;}
  if(world.animation&&a.alive&&b.alive&&a.slot==="p2"&&a.active==="neixu-air"&&a.actorSymbol===729&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0))return sampleNeixuAir((id==="ichigo_neixu"?entry:entry.zeroNeixu).neixuAir,a,body(b));
  if(world.animation&&a.alive&&b.alive&&a.slot==="p2"&&a.active==="neixu-ground-projectile"&&a.actorSymbol===729&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const pack=id==="ichigo_neixu"?entry.neixuGroundProjectiles:id==="ichigo_zero"?entry.zeroNeixu?.neixuGroundProjectiles:null;
   return sampleNeixuGroundProjectileRoot(pack,a.neixuGroundProjectile,a,body(b));
  }
  if(world.animation&&a.alive&&b.alive&&a.slot==="p2"&&a.active==="neixu-down-u"&&a.actorSymbol===729&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const pack=id==="ichigo_neixu"?entry.neixuDownU:id==="ichigo_zero"?entry.zeroNeixu?.neixuDownU:null;
   return sampleNeixuDownU(pack,a.neixuDownU,a,body(b));
  }
  if(world.animation&&a.alive&&b.alive&&a.slot==="p2"&&a.active==="neixu-direction-j"&&a.actorSymbol===729&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const pack=id==="ichigo_neixu"?entry.neixuDirectionJ:id==="ichigo_zero"?entry.zeroNeixu?.neixuDirectionJ:null;
   return sampleNeixuDirection(pack,a.neixuDirectionJ,a,body(b));
  }
  if(world.animation&&a.alive&&b.alive&&id==="ichigo_zero"&&entry.zeroNeixu&&a.id===id&&a.actorSymbol===729&&a.active==="zero-neixu-j"&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0))return sampleZeroNeixuJ(entry.zeroNeixu,a,body(b));
  if(id==="ichigo_zero"&&a.id===id&&a.actorSymbol===729&&!a.energyBurst)return null;

  if(!world.animation||!a.alive||!b.alive||a.renjiBisha?.casterOnly||b.renjiBisha?.casterOnly)return null;
  if(id==="gaara"&&entry.gaaraAir&&world.mode===40&&a.active==="gaara-air-u")return sampleGaaraAirU(entry.gaaraAir,a,b,world);
  if(id==="neji"&&entry.nejiAir&&world.mode===40&&a.active==="neji-air-u")return sampleNejiAirU(entry.nejiAir,a,b,world);
  if(id==="konan"&&ownsKonanBisha(entry,a))return sampleKonanBisha(entry,a,b,body(b),world);
  if(id==="konan"&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&ownsKonanBisha(entry,b)&&b.konanBisha.kind==="upper"&&b.grounded&&!b.inAir&&b.hp>40&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,area=body(b),rect=mark&&area&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:area.x,top:area.y,right:area.x+area.width,bottom:area.y+area.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,konanUpperCounter:true}:null;
  }
  if(id==="konan"&&a.active==="konan-throw")return sampleKonanThrow(entry.konanThrows,a,b,body(b),world);
  if(id==="konan"&&entry.konanAirU&&world.mode===40&&a.active==="konan-air-u")return sampleKonanAirU(entry.konanAirU,a,b,body(b),world);
  if(id==="kakashi"&&entry.kakashiAirJ&&a.active==="kakashi-air-j")return sampleKakashiAirJ(entry.kakashiAirJ,a,b,body(b),world);
  if(id==="konan"&&entry.konanAirJ&&world.mode===40&&a.active==="konan-air-j")return sampleKonanAirJ(entry.konanAirJ,a,b,body(b),world);
  if(id==="neji"&&entry.nejiAir&&world.mode===40&&a.active==="neji-air-j")return sampleNejiAirJ(entry.nejiAir,a,b,world);
  if(id==="gaara"&&entry.gaaraAir&&world.mode===40&&a.active==="gaara-air-j")return sampleGaaraAirJ(entry.gaaraAir,a,b,world);
  if(id==="konan"&&world.mode===40){const h=sampleKonanAirCounter(entry,a,b,world);if(h)return h;}
  if(id==="neji"&&entry.nejiAirDashClip&&world.mode===40){const h=sampleNejiAirCounter(entry,a,b,world);if(h)return h;}
  if(id==="gaara"&&entry.gaaraAirDashClip&&world.mode===40){
   const h=sampleGaaraAirCounter(entry,a,b,world);if(h)return h;
  }
  if(a.zySuperBisha?.casterOnly||b.zySuperBisha?.casterOnly||a.zyBisha?.casterOnly||b.zyBisha?.casterOnly||a.xzSuperBisha?.casterOnly||b.xzSuperBisha?.casterOnly||a.xzUpperBisha?.casterOnly||b.xzUpperBisha?.casterOnly||a.xzGroundBisha?.casterOnly||b.xzGroundBisha?.casterOnly||a.xzAirBisha?.casterOnly||b.xzAirBisha?.casterOnly||a.sasukeBisha?.casterOnly||b.sasukeBisha?.casterOnly||a.sasukeSuper?.casterOnly||b.sasukeSuper?.casterOnly)return null;
  if(id==="sasuke_xz"&&world.mode===40&&a.slot==="p2"&&a.active==="xz-super-bisha"&&b.cachedBodyFrame===b.frame)return sampleSasukeXzSuperBisha(entry.xzSuperBisha,a.xzSuperBisha,a,b,body(b),world);
  if(id==="sasuke_zy"&&world.mode===40&&a.active==="zy-bisha")return sampleSasukeZyBisha(a.zyBisha.kind==="ground"?entry.zyGroundBisha:entry.zyUpperBisha,a.zyBisha,a,b,body(b),world);
  if(id==="chad"&&world.mode===40&&a.slot==="p2"&&a.active==="chad-super-bisha"&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0))return sampleChadSuperBisha(entry.chadSuperBisha,a.chadSuperBisha,a,body(b));
  if(id==="chad"&&world.mode===40&&a.slot==="p2"&&a.active==="chad-upper-bisha"&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
    return sampleChadUpperBisha(entry.chadUpperBisha,a.chadUpperBisha,a,body(b));
   }
   if(id==="sasuke"&&world.mode===40&&a.slot==="p2"&&a.active==="sasuke-super"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const t=body(b),dx=a.x-a.sasukeSuper.x,dy=a.y-a.sasukeSuper.y,h=t&&sampleSasukeSuper(entry,a.sasukeSuper,{...t,x:t.x-dx,y:t.y-dy},b.slot);
   return h?{...h,superSample:h,rect:{...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}}:null;
  }
  if(world.mode===40&&entry.energyBurst&&a.slot==="p2"&&(ground?.burstOwner?.(entry,a)||["yin","ikkaku","chad","renji","ulquiorra","uryuu","kenpachi","ichigo_neixu"].includes(a.id)||a.id==="ichigo_zero"&&a.actorSymbol===729)&&b.slot==="p1"&&b.id==="ichigo"&&b.hp>50&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const v=readStockEnergyBurstHit(entry.energyBurst,a.energyBurst),target=v&&body(b);
   if(target){const m=a.energyBurst.area,rect=stockSecondJIntersection({left:m.x,top:m.y,right:m.x+m.width,bottom:m.y+m.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});if(rect)return {hitVO:v,rect,energyBurst:true};}
  }
  if(id==="ichigo_zero"&&a.id===id&&a.actorSymbol===729)return null;
  if(world.mode===40&&entry.energyBurst&&b.slot==="p2"&&b.energyBurst?.steelFrames>0&&ownsStockEnergyBurst(entry.energyBurst,b.energyBurst)&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"){
   if(b.energyBurst.hitFrames||b.hitGap||a.cachedBodyFrame!==a.frame||b.cachedBodyFrame!==b.frame)return null;
   const target=body(b),mark=readStockFirstJFrame("ichigo",a.frame)?.attack,rect=target&&mark&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   if(rect&&b.hp>12)return {hitVO:readStockFirstJHitVO("ichigo"),rect,steel:true,superSteel:true};return null;
  }
  if(world.mode===40&&id==="renji"&&entry.renjiBisha&&(a.active==="renji-ground-bisha"&&a.cachedBodyFrame===a.frame||a.active==="renji-super-bisha")&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const superMove=a.active==="renji-super-bisha",pack=superMove?entry.renjiBisha.superAction:entry.renjiBisha.action,hitVO=(superMove?readRenjiSuperBishaHit:readRenjiGroundBishaHit)(pack,a.renjiBisha),marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="sasuke"&&world.mode===40&&entry.bisha&&a.slot==="p2"&&a.active==="sasuke-bisha"&&
     b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const t=body(b),dx=a.x-a.sasukeBisha.x,target=t&&{...t,x:t.x-dx},h=target&&(isSasukeUpBishaClock(entry.upBisha,a.sasukeBisha)?sampleSasukeUpBisha(entry.upBisha,a.sasukeBisha,target):a.cachedBodyFrame===a.frame&&sampleSasukeGroundBishaHit(entry.bisha,a.sasukeBisha,target));
   return h?{...h,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="sasuke"&&entry.airU&&a.id===id&&a.active==="sasuke-air-u"&&a.cachedBodyFrame===a.frame&&b.hp>50&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
    (b.grounded&&(b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")||b.inAir&&(ichigoJumpBody(b)||b.active==="hurt"&&b.frame>=777&&b.frame<=784))){
   const target=body(b),dx=a.x-a.sasukeAirU.x,dy=a.y-a.sasukeAirU.y;
   const h=target&&readSasukeAirUHit(entry.airU,a.sasukeAirU,{left:target.x-dx,top:target.y-dy,right:target.x+target.width-dx,bottom:target.y+target.height-dy});
   return h?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}}:null;
  }
  if(id==="sasuke"&&entry.airJ&&a.id===id&&a.active==="sasuke-air-j"&&a.cachedBodyFrame===a.frame&&b.hp>40&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
    (b.grounded&&(b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")||b.inAir&&ichigoJumpBody(b))){
   const target=body(b),dx=a.x-a.sasukeAirJ.x,dy=a.y-a.sasukeAirJ.y;
   const h=target&&readSasukeAirJHit(entry.airJ,a.sasukeAirJ,{left:target.x-dx,top:target.y-dy,right:target.x+target.width-dx,bottom:target.y+target.height-dy});
   return h?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}}:null;
  }
  if(id==="sasuke_xz"&&world.mode===40&&a.slot==="p2"&&(a.active==="xz-throw1"&&entry.xzThrow1||a.active==="xz-throw2"&&entry.xzThrow2)&&a.cachedBodyFrame===a.frame&&b.grounded&&!b.inAir&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)&&(b.active==="move"||b.active==="guard"&&(a.frame<=751||a.frame===779||a.frame===780)||b.active==="hurt")){
   const t=body(b),second=a.active==="xz-throw2",state=second?a.xzThrow2:a.xzThrow1,dx=a.x-state.x,h=t&&(second?sampleSasukeXzThrow2(entry.xzThrow2,state,{...t,x:t.x-dx}):sampleSasukeXzThrow1(entry.xzThrow1,state,{...t,x:t.x-dx}));
   return h?{...h,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="sasuke"&&world.mode===40&&entry.throw1&&a.slot==="p2"&&["sasuke-throw1","sasuke-throw2"].includes(a.active)&&a.cachedBodyFrame===a.frame&&
     b.grounded&&!b.inAir&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)&&
     (b.active==="move"||b.active==="guard"&&(a.frame<490||a.frame===508||a.frame===509)||b.active==="hurt")){
   const second=a.active==="sasuke-throw2",sample=second?sampleSasukeThrow2Hit:sampleSasukeThrow1Hit;
   const t=body(b),dx=a.x-a.sasukeThrow.x,h=t&&sample(second?entry.throw2:entry.throw1,a.sasukeThrow,{...t,x:t.x-dx});
   return h&&b.hp>h.hitVO.power?{...h,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(world.mode===40&&entry.ulquiorraThrow1&&a.active==="ulquiorra-throw"){const h=a.ulquiorraThrow.throwKind===2?readUlquiorraThrow2Hit(entry.ulquiorraThrow2,a.ulquiorraThrow,a,b,body(b),world):readUlquiorraThrow1Hit(entry.ulquiorraThrow1,a.ulquiorraThrow,a,b,body(b),world);return h&&{...h,ulquiorraThrow:true};}
  const roleThrow=ground?.throwContact?.(entry,a,b,world,body);if(roleThrow!==undefined)return roleThrow;
  if(world.mode===40&&entry.zyThrows&&a.active==="zy-throw"){const h=zyThrows.read(a.zyThrow.throwKind,entry.zyThrows,a.zyThrow,a,b,body(b),world);return h&&{...h,zyThrow:true};}
  if(world.mode===40&&entry.didalaThrow1&&a.active==="didala-throw")return sampleDidalaThrow(entry,a,b,body(b),world);
  if(world.mode===40&&entry.kenpachiThrow1&&a.active==="kenpachi-throw")return sampleKenpachiThrow(entry,a,b,body(b),world);
  if(world.mode===40&&entry.uryuuThrow1&&a.active==="uryuu-throw"){const h=a.uryuuThrow.throwKind===2?readUryuuThrow2Hit(entry.uryuuThrow2,a.uryuuThrow,a,b,body(b),world):readUryuuThrow1Hit(entry.uryuuThrow1,a.uryuuThrow,a,b,body(b),world);return h&&{...h,uryuuThrow:true};}
  if(world.mode===40&&entry.chadThrow1&&a.active==="chad-throw"){const h=a.chadThrow.throwKind===2?readChadThrow2Hit(entry.chadThrow2,a.chadThrow,a,b,body(b),world):readChadThrow1Hit(entry.chadThrow1,a.chadThrow,a,b,body(b),world);return h&&{...h,chadThrow:true};}
  if(world.mode===40&&entry.renjiThrow1&&a.active==="renji-throw"){const h=a.renjiThrow.throwKind===2?readRenjiThrow2Hit(entry.renjiThrow2,a.renjiThrow,a,b,body(b),world):readRenjiThrow1Hit(entry.renjiThrow1,a.renjiThrow,a,b,body(b),world);return h&&{...h,renjiThrow:true};}
  if(id==="sasuke_xz"&&entry.xzDownJStart&&a.id===id&&a.active==="xz-down-j-start"&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame)return sampleSasukeXzDownJStart(entry.xzDownJStart,a.xzDownJStart,b,body(b),{...world,x:a.x,y:a.y});
  if(id==="sasuke_xz"&&entry.xzDownU&&a.id===id&&a.active==="xz-down-u"&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame)return sampleSasukeXzDownU(entry.xzDownU,a.xzDownU,b,body(b),{...world,x:a.x,y:a.y});
  if(id==="sasuke_xz"&&entry.xzAirBisha&&a.id===id&&a.active==="xz-air-bisha")return sampleSasukeXzAirBisha(entry.xzAirBisha,a.xzAirBisha,a,b,body(b),world);
  if(id==="sasuke_xz"&&entry.xzAirU&&a.id===id&&a.active==="xz-air-u")return sampleSasukeXzAirU(entry.xzAirU,a.xzAirU,a,b,body(b),world);
  if(id==="sasuke_xz"&&entry.airJ&&a.id===id&&a.active==="xz-air-j")return sampleSasukeXzAirJ(entry.airJ,a.xzAirJ,a,b,body(b),world);
  if(id==="sasuke_xz"&&entry.chain&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.hp>=0&&(b.grounded||a.actionLabel==="砍4"&&b.active==="hurt"&&b.xzAirHurt)&&
     b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=778&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const pack=xzJPack(entry,a.actionLabel),hitVO=a.actionLabel==="砍1"?readHitVO(pack,a.candidateJ):a.actionLabel==="砍4"?readSasukeXzJ4HitVO(pack,a.candidateJ):readSasukeXzChainHitVO(pack,a.candidateJ);
   const marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},
    {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="sasuke"&&entry.groundU&&a.id===id&&a.active==="sasuke-ground-u"&&
     a.cachedBodyFrame===a.frame&&b.hp>0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1&&b.grounded||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const target=body(b),dx=a.x-a.sasukeGroundU.x,dy=a.y-a.sasukeGroundU.y;
   const h=target&&readSasukeGroundUHit(entry.groundU,a.sasukeGroundU,{left:target.x-dx,top:target.y-dy,right:target.x+target.width-dx,bottom:target.y+target.height-dy});
   return h&&b.hp>h.hitVO.power?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}}:null;
  }
  if(id==="sasuke"&&entry.downU&&a.id===id&&a.active==="sasuke-down-u"&&
     a.cachedBodyFrame===a.frame&&b.hp>70&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1"||b.active==="guard"&&isSasukeType9GuardEntry(entry))){
   const target=body(b),dx=a.x-a.sasukeDownU.x;
   const h=target&&readSasukeDownUHit(entry.downU,a.sasukeDownU,{left:target.x-dx,top:target.y,right:target.x+target.width-dx,bottom:target.y+target.height});
   return h?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="sasuke"&&entry.upU&&a.id===id&&a.active==="sasuke-up-u"&&
     a.cachedBodyFrame===a.frame&&b.hp>0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1&&b.grounded||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const target=body(b),dx=a.x-a.sasukeUpU.x,dy=a.y-a.sasukeUpU.y;
   const h=target&&readSasukeUpUHit(entry.upU,a.sasukeUpU,{left:target.x-dx,top:target.y-dy,right:target.x+target.width-dx,bottom:target.y+target.height-dy});
   return h&&b.hp>h.hitVO.power?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx,y:h.rect.y+dy}}:null;
  }
  if(id==="sasuke"&&entry.upJ&&a.id===id&&a.active==="sasuke-up-j"&&
     a.cachedBodyFrame===a.frame&&b.hp>0&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const target=body(b),dx=a.x-a.sasukeUpJ.x;
   const h=target&&readSasukeUpJHit(entry.upJ,a.sasukeUpJ,{left:target.x-dx,top:target.y,right:target.x+target.width-dx,bottom:target.y+target.height});
   return h&&b.hp>h.hitVO.power?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="sasuke"&&entry.downJ&&a.id===id&&a.active==="sasuke-down-j"&&
     a.cachedBodyFrame===a.frame&&b.hp>110&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const target=body(b),dx=a.x-a.sasukeDownJ.x;
   const h=target&&readSasukeDownJHit(entry.downJ,a.sasukeDownJ,{left:target.x-dx,top:target.y,right:target.x+target.width-dx,bottom:target.y+target.height});
   return h?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="sasuke"&&entry.j2&&a.id===id&&(a.actionLabel==="砍2"||a.actionLabel==="砍3"&&entry.j3)&&a.active==="candidate-j"&&
     a.cachedBodyFrame===a.frame&&b.hp>30&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=777&&b.frame<=784)){
   const target=body(b),dx=a.x-a.candidateJ.x;
   const h=target&&readSasukeFirstJHit(a.candidateJ,{left:target.x-dx,top:target.y,right:target.x+target.width-dx,bottom:target.y+target.height});
   return h&&b.hp>h.hitVO.power?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id==="renji"&&entry.renjiDirection&&world.mode===40&&a.id===id&&(a.active==="renji-direction-j"||entry.renjiU&&a.active==="renji-ground-u"||entry.renjiAir&&a.active==="renji-air")&&a.cachedBodyFrame===a.frame&&
     b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"||b.active==="hurt"&&b.frame>=778&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const j=a.active==="renji-direction-j",air=a.active==="renji-air",pack=j?entry.renjiDirection:air?entry.renjiAir:entry.renjiU,marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b),hitVO=j?readRenjiDirectionJHitVO(pack,a.renjiDirectionJ):air?readRenjiAirHitVO(pack,a.renjiAir):readRenjiGroundUHitVO(pack,a.renjiGroundU);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},
     {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="chad"&&entry.chadAir&&world.mode===40&&a.id===id&&a.active==="chad-air"&&a.cachedBodyFrame===a.frame&&
     b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"||b.active==="hurt"||b.active==="attack"&&b.actionLabel==="砍1"||b.active==="guard"&&isTrainingIchigoGuardEntry(entry))){
   const hitVO=readChadAirHitVO(entry.chadAir,a.chadAir),marker=entry.chadAir.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="chad"&&entry.chadDownJ&&world.mode===40&&a.id===id&&(a.active==="chad-down-j"||entry.chadUpJ&&a.active==="chad-up-j"||entry.chadGroundU&&a.active==="chad-ground-u"||entry.chadUpU&&a.active==="chad-up-u"||entry.chadDownU&&a.active==="chad-down-u")&&a.cachedBodyFrame===a.frame&&
     b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const up=a.active==="chad-up-j",zd=a.active==="chad-down-u",zu=a.active==="chad-up-u",u=a.active==="chad-ground-u",pack=zd?entry.chadDownU:zu?entry.chadUpU:u?entry.chadGroundU:up?entry.chadUpJ:entry.chadDownJ,hitVO=zd?readChadDownUHitVO(pack,a.chadDownU):zu?readChadUpUHitVO(pack,a.chadUpU):u?readChadGroundUHitVO(pack,a.chadGroundU):up?readChadUpJHitVO(pack,a.chadUpJ):readChadDownJHitVO(pack,a.chadDownJ),marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="ulquiorra"&&entry.ulquiorraSuperBisha&&world.mode===40&&a.id===id&&a.active==="ulquiorra-super-bisha"&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUlquiorraSuperBisha(entry.ulquiorraSuperBisha,a.ulquiorraSuperBisha,a,body(b));
  if(id==="ulquiorra"&&entry.ulquiorraAirU&&world.mode===40&&a.id===id&&a.active==="ulquiorra-air-u"&&b.id==="ichigo"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap)return sampleUlquiorraAirU(entry.ulquiorraAirU,a.ulquiorraAirU,a,body(b));
  if(id==="ulquiorra"&&entry.ulquiorraAirJ&&world.mode===40&&a.id===id&&a.active==="ulquiorra-air-j"&&b.id==="ichigo"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap)return sampleUlquiorraAirJ(entry.ulquiorraAirJ,a.ulquiorraAirJ,a,body(b));
  if(id==="ulquiorra"&&entry.ulquiorraAirBisha&&world.mode===40&&a.id===id&&a.active==="ulquiorra-air-bisha"&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUlquiorraAirBisha(entry.ulquiorraAirBisha,a.ulquiorraAirBisha,a,body(b));
  if(id==="ulquiorra"&&entry.ulquiorraUpperBisha&&world.mode===40&&a.id===id&&a.active==="ulquiorra-upper-bisha"&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUlquiorraUpperBisha(entry.ulquiorraUpperBisha,a.ulquiorraUpperBisha,a,body(b));
  if(id==="ulquiorra"&&entry.ulquiorraNeutralBisha&&world.mode===40&&a.id===id&&a.active==="ulquiorra-neutral-bisha"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUlquiorraNeutralBisha(entry.ulquiorraNeutralBisha,a.ulquiorraNeutralBisha,a,body(b));
  if(id==="uryuu"&&entry.uryuuGroundBisha&&world.mode===40&&a.active==="uryuu-bisha"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){const n=a.uryuuBisha,p=uryuuBishaPack(entry,n.kind),h=sampleUryuuBisha(p,n,a,body(b));return h&&{...h,uryuuBisha:true};}
  if(id==="uryuu"&&entry.uryuuDownJ&&world.mode===40&&a.id===id&&a.active==="uryuu-down-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.grounded&&b.hp>130&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUryuuDownJ(entry.uryuuDownJ,a.uryuuDownJ,a,body(b));
  if(id==="uryuu"&&entry.uryuuUpJ&&world.mode===40&&a.id===id&&a.active==="uryuu-up-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.grounded&&b.hp>80&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUryuuUpJ(entry.uryuuUpJ,a.uryuuUpJ,a,body(b));
  if(id==="uryuu"&&entry.uryuuUpU&&world.mode===40&&a.id==="uryuu"&&a.active==="uryuu-up-u"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.grounded&&b.hp>150&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&(b.active==="move"&&b.pose==="idle"||b.active==="hurt"&&b.frame>=778&&b.frame<=784))return sampleUryuuUpU(entry.uryuuUpU,a.uryuuUpU,a,body(b));
  const karinUpper=ground?.upperContact?.(entry,a,b,world,body);if(karinUpper!==undefined)return karinUpper;
  const roleContact=ground?.contact(entry,a,b,world.mode,body);if(roleContact!==undefined)return roleContact;
  if(id==="ulquiorra"&&entry.ulquiorraGround&&world.mode===40&&a.id===id&&a.active==="ulquiorra-ground"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleUlquiorraGround(entry.ulquiorraGround[a.ulquiorraGround.group],a.ulquiorraGround,a,body(b));
  if(id==="sasuke_zy"&&entry.zyDownJ&&world.mode===40&&a.id===id&&["zy-down-j","zy-up-j","zy-down-u"].includes(a.active)&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&(b.grounded||a.active==="zy-up-j"||a.active==="zy-down-u")&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const up=a.active==="zy-up-j",u=a.active==="zy-down-u",pack=u?entry.zyDownU:up?entry.zyUpJ:entry.zyDownJ,vo=u?readSasukeZyDownUHitVO(pack,a.zyDownU):up?readSasukeZyUpJHitVO(pack,a.zyUpJ):readSasukeZyDownJHitVO(pack,a.zyDownJ),mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const r=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r&&vo?{hitVO:vo,rect:r}:null;
  }
  if(id==="sasuke_zy"&&entry.zyDownJ&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&["zy-down-j","zy-up-j","zy-down-u","zy-ground-u","zy-up-u"].includes(b.active)&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,steel:b.active==="zy-up-j"&&b.steelBody===true&&!b.energyOverLoad}:null;
  }
  if(id==="sasuke_zy"&&entry.zyChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const first=a.actionLabel==="砍1",pack=first?entry.firstJ:entry.zyChain,vo=first?readHitVO(pack,a.candidateJ):readSasukeZyChainHitVO(pack,a.candidateJ),mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const r=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r&&vo?{hitVO:vo,rect:r}:null;
  }
  // GameMainLogicCtrler.checkHit uses the current body, not actionState 12.
  // #524 only exposes bdmn at startup and after endAct, never during F481–545.
  if(id==="didala"&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&
     b.slot==="p2"&&(b.active==="didala-bisha"&&isDidalaBishaClock(entry.didalaBisha,b.didalaBisha)&&b.didalaBisha.frame===b.frame||b.active==="didala-bisha-up"&&isDidalaBishaUpClock(b.didalaBishaUp)&&b.didalaBishaUp.frame===b.frame)&&
     b.grounded&&b.hp>40&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="didala"&&entry.didalaBishaSuper&&world.mode===40&&a.slot==="p2"&&a.active==="didala-bisha-super"&&b.id==="ichigo"&&b.hp>0&&b.cachedBodyFrame===b.frame)
   return sampleDidalaBishaSuper(entry.didalaBishaSuper,a,b,body(b));
  if(id==="didala"&&entry.didalaBishaUp&&world.mode===40&&a.slot==="p2"&&a.active==="didala-bisha-up"&&b.id==="ichigo"&&b.hp>0&&b.cachedBodyFrame===b.frame)
   return sampleDidalaBishaUp(entry.didalaBishaUp,a,b,body(b));
  if(id==="didala"&&entry.didalaBisha&&world.mode===40&&a.slot==="p2"&&a.active==="didala-bisha"&&a.didalaBisha&&b.id==="ichigo"&&b.hp>0&&b.cachedBodyFrame===b.frame&&!(b.hitGap>0)&&b.canBeHit!==false&&b.isAllowBeHit!==false)
   return sampleDidalaBishaContact(entry.didalaBisha,a.didalaBisha,a,body(b));
  if(entry.didalaAirJ&&world.mode===40&&a.active==="didala-air"&&b.id==="ichigo"&&b.alive&&
     b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false)
   return sampleDidalaAir(entry.didalaAirJ,a,body(b));
  if(id==="kenshin"&&world.mode===40&&b.active==="dash"&&!b.airDash&&b.kenshinFloorDash?.phase==="brake"&&isKenshinFloorDashReceipt(entry,b.kenshinFloorDash)&&b.frame===b.kenshinFloorDash.frame&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=mark&&t&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(entry.kenshinBisha&&world.mode===40&&ownsKenshinBisha(entry,a))return sampleKenshinBisha(entry,a,b,body(b),world);
  if(entry.kenshinBisha&&world.mode===40&&ownsKenshinBisha(entry,b)&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=mark&&t&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.isSuperSteelBody===true}:null;
  }
  if(entry.kenshinThrow2&&world.mode===40&&ownsKenshinThrow2(entry.kenshinThrow2,a)){
   const h=sampleKenshinThrow2(entry.kenshinThrow2,a,b,body(b),world);return h?{...h,kenshinThrow:true}:null;
  }
  if(entry.kenshinThrow1&&world.mode===40&&ownsKenshinThrow1(entry.kenshinThrow1,a)){
   const h=sampleKenshinThrow1(entry.kenshinThrow1,a,b,body(b),world);return h?{...h,kenshinThrow:true}:null;
  }
  if(world.mode===40&&(ownsKenshinThrow1(entry.kenshinThrow1,b)||ownsKenshinThrow2(entry.kenshinThrow2,b))&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const m=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=m&&t&&stockSecondJIntersection(stockSecondJWorldRect(m,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(entry.kenshinUpU&&world.mode===40&&ownsKenshinUpU(entry,a)&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap)return sampleKenshinUpU(entry,a,body(b));
  if(entry.kenshinUpU&&world.mode===40&&ownsKenshinUpU(entry,b)&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame&&b.kenshinUpU.bodyWarm&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,t=body(b),rect=mark&&t&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:t.x,top:t.y,right:t.x+t.width,bottom:t.y+t.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.kenshinUpU.steelBody&&!b.energyOverLoad}:null;
  }
  if(entry.kenshinAir&&world.mode===40&&a.active==="kenshin-air"&&a.id===id&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&
     b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap)return sampleKenshinAir(entry.kenshinAir,a,body(b));
  if(entry.kenpachiAirJ&&world.mode===40&&a.active==="kenpachi-air"&&a.id===id&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleKenpachiAir(a.kenpachiAir.group==="air-j"?entry.kenpachiAirJ:entry.kenpachiAirU,a.kenpachiAir,a,body(b));
  if(id==="kenpachi"&&entry.kenpachiNeutralBisha&&world.mode===40&&a.active==="kenpachi-bisha"&&a.kenpachiBisha&&b.id==="ichigo"&&b.hp>0&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){const n=a.kenpachiBisha,p=kenArt(entry,n.group);return isKenpachiSuper(entry,n)?sampleKenpachiSuper(entry,n,a,body(b)):sampleKenpachiGroundBisha(p,n,a,body(b));}
  if(id==="kenpachi"&&entry.kenpachiShock&&world.mode===40&&a.id===id&&a.active==="kenpachi-variant"&&a.kenpachiVariant?.frame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleKenpachiVariant(entry.kenpachiGround[a.kenpachiVariant.group],a.kenpachiVariant,a,body(b));
  if(id==="kenpachi"&&entry.kenpachiGround&&world.mode===40&&a.id===id&&a.active==="kenpachi-ground"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false)return sampleKenpachiGround(entry.kenpachiGround[a.kenpachiGround.group],a.kenpachiGround,a,body(b));
  if(id==="didala"&&entry.didalaChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const skill=a.actionLabel.startsWith("招"),first=a.actionLabel==="砍1",direction=a.actionLabel.startsWith("砍技");
   const pack=skill?entry.didalaGroundU:first?entry.firstJ:direction?entry.didalaDirectionJ:entry.didalaChain;
   const vo=skill?readDidalaDownUHitVO(pack,a.candidateJ):first?readHitVO(pack,a.candidateJ):direction?readDidalaDirectionJHitVO(pack,a.candidateJ):readDidalaChainHitVO(pack,a.candidateJ),mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const r=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r&&vo?{hitVO:vo,rect:r}:null;
  }
  if(id==="mayuri"&&entry.mayuriJ2&&world.mode===40&&a.id===id&&a.slot==="p2"&&a.active==="candidate-j"&&["砍2","砍3","砍技1","砍技12"].includes(a.actionLabel)&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>0&&b.grounded&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const third=a.actionLabel==="砍3",down=a.actionLabel==="砍技1",pack=down?entry.mayuriDownJ:third?entry.mayuriJ3:entry.mayuriJ2,vo=down?readMayuriDownJHitVO(pack,a.candidateJ):third?readMayuriThirdJHitVO(pack,a.candidateJ):readMayuriSecondJHitVO(pack,a.candidateJ),mark=pack?.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&vo&&b.hp>vo.power?{hitVO:vo,rect}:null;
  }
  if(id==="kenpachi"&&entry.kenpachiChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const pack=a.actionLabel==="砍1"?entry.firstJ:entry.kenpachiChain,vo=a.actionLabel==="砍1"?readHitVO(pack,a.candidateJ):readKenpachiChainHitVO(pack,a.candidateJ),mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const r=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r&&vo?{hitVO:vo,rect:r}:null;
  }
  if(id==="ulquiorra"&&entry.ulquiorraChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const pack=a.actionLabel==="砍1"?entry.firstJ:entry.ulquiorraChain,vo=a.actionLabel==="砍1"?readHitVO(pack,a.candidateJ):readUlquiorraChainHitVO(pack,a.candidateJ),mark=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const r=mark&&target&&stockSecondJIntersection({left:mark.x,top:mark.y,right:mark.x+mark.width,bottom:mark.y+mark.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r&&vo?{hitVO:vo,rect:r}:null;
  }
  if(id==="chad"&&entry.chadChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=778&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1"||b.active==="guard"&&isTrainingIchigoGuardEntry(entry))){
   const pack=a.actionLabel==="砍1"?entry.firstJ:entry.chadChain,hitVO=a.actionLabel==="砍1"?readHitVO(pack,a.candidateJ):readChadJ234HitVO(pack,a.candidateJ);
   const marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},
     {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  } if(id==="renji"&&entry.renjiChain&&world.mode===40&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&
     (b.active==="move"&&b.frame===1||b.active==="hurt"&&b.frame>=778&&b.frame<=784||b.active==="attack"&&b.actionLabel==="砍1")){
   const pack=a.actionLabel==="砍1"?entry.firstJ:entry.renjiChain,hitVO=a.actionLabel==="砍1"?readHitVO(pack,a.candidateJ):readRenjiJ23HitVO(pack,a.candidateJ);
   const marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},
     {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroGroundBisha&&world.mode===40&&a.id===id&&a.active==="zero-ground-bisha"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   return sampleZeroGroundBisha(entry.zeroGroundBisha,a.zeroGroundBisha,a,body(b));
  }
  if(id==="ichigo_zero"&&entry.zeroUpperBisha&&world.mode===40&&a.id===id&&a.active==="zero-upper-bisha"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   return sampleZeroUpperBisha(entry.zeroUpperBisha,a.zeroUpperBisha,a,body(b));
  }
  if(id==="ichigo_zero"&&entry.zeroThrows&&world.mode===40&&a.id===id&&a.active==="zero-throw"){
   const h=readZeroThrowHit(entry.zeroThrows,a.zeroThrow,a,b,body(b),world);return h?{...h,zeroThrow:true}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroAirJ&&world.mode===40&&a.id===id&&a.active==="zero-air-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!(b.hitGap>0)){
   const hitVO=readZeroAirJHitVO(entry.zeroAirJ,a.zeroAirJ),marker=entry.zeroAirJ.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=hitVO&&marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO,rect}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroAirJ&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isZeroAirCounterTarget(entry.zeroAirJ,b)){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,zeroAirCounter:true}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroDownU&&world.mode===40&&a.id===id&&a.active==="zero-down-u"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&(b.hitGap??0)===0){
   const hitVO=readZeroDownUHitVO(entry.zeroDownU,a.zeroDownU),marker=entry.zeroDownU.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=hitVO&&marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO,rect}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroDownU&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="zero-down-u"&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&(b.hitGap??0)===0){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.steelBody===true&&!b.energyOverLoad}:null;
  }
  if(id==="ichigo_zero"&&entry.zeroDirectionJ&&world.mode===40&&a.id===id&&a.active==="zero-direction-j"&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.grounded&&b.cachedBodyFrame===b.frame&&b.hp>=0&&b.canBeHit!==false&&b.isAllowBeHit!==false&&(b.hitGap??0)===0){
   const hitVO=readIchigoZeroDirectionJHitVO(entry.zeroDirectionJ,a.zeroDirectionJ),marker=entry.zeroDirectionJ.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return rect&&hitVO?{hitVO,rect}:null;
  }
  // Madara J2/J3/J4 own warm body/strike. J4 can meet a real lifted
  // target only after its original hit gap expires and its body overlaps.
  if(id==="madara"&&world.mode===40&&a.slot==="p2"&&a.id===id&&a.active==="candidate-j"&&["砍2","砍3","砍4"].includes(a.actionLabel)&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.alive&&b.hp>0&&(b.grounded||a.actionLabel==="砍4"&&b.inAir)&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const pack=candidateJArt(entry,a),hitVO=readHitVO(pack,a.candidateJ),area=hitVO&&pack.attackArea(a.frame,a.x,a.y,a.facing),target=area&&body(b);
   const rect=target&&stockSecondJIntersection({left:area.x,top:area.y,right:area.x+area.width,bottom:area.y+area.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO,rect,ordinaryBodyHit:true}:null;
  }
  // Original #906 J2/J3/J4 have a real bdmn even before their attack markers.
  // Its signed warm body is not steel or an idle-only target.
  if(id==="madara"&&entry.madaraJ2&&world.mode===40&&a.slot==="p1"&&a.id==="ichigo"&&(a.actorSymbol==null||a.actorSymbol===642)&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.slot==="p2"&&b.id===id&&b.actorSymbol===906&&b.active==="candidate-j"&&["砍2","砍3","砍4"].includes(b.actionLabel)&&b.grounded&&b.hp>0&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false&&readHitVO(candidateJArt(entry,b),b.candidateJ)){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="konan"&&world.mode===40&&a.slot==="p2"&&a.id===id&&a.active==="candidate-j"&&["砍2","砍3","砍技1","砍技12","砍技2","招1"].includes(a.actionLabel)&&a.cachedBodyFrame===a.frame&&b.id==="ichigo"&&b.hp>0&&(b.grounded||a.actionLabel==="招1"||a.actionLabel==="砍技2"&&b.xzAirHurt)&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const pack=candidateJArt(entry,a),hitVO=a.actionLabel==="招1"?readKonanGroundUHitVO(pack,a.candidateJ):a.actionLabel==="砍技2"?readKonanUpJHitVO(pack,a.candidateJ):a.actionLabel==="砍技12"?readKonanDownFollowHitVO(pack,a.candidateJ):a.actionLabel==="砍技1"?readKonanDownJHitVO(pack,a.candidateJ):a.actionLabel==="砍3"?readKonanThirdJHitVO(pack,a.candidateJ):readKonanSecondJHitVO(pack,a.candidateJ);
   const area=hitVO&&pack.attackArea(a.frame,a.x,a.y,a.facing),target=area&&body(b);
   const rect=target&&stockSecondJIntersection({left:area.x,top:area.y,right:area.x+area.width,bottom:area.y+area.height},{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO,rect,ordinaryBodyHit:true}:null;
  }
  if(exactIchigo&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&
     (b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const chain=id==="ichigo_zero"&&world.mode===40&&entry.zeroChain&&a.actionLabel!=="砍1",neixu=id==="ichigo_neixu"&&entry.neixuChain&&world.mode===40&&a.actionLabel!=="砍1",pack=chain?entry.zeroChain:neixu?entry.neixuChain:candidateJArt(entry,a),hitVO=chain?readIchigoZeroChainHitVO(pack,a.candidateJ):neixu?readIchigoNeixuChainHitVO(pack,a.candidateJ):readHitVO(pack,a.candidateJ),marker=pack.attackArea(a.frame,a.x,a.y,a.facing),target=body(b);
   const rect=marker&&target&&stockSecondJIntersection({left:marker.x,top:marker.y,right:marker.x+marker.width,bottom:marker.y+marker.height},
    {left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect&&hitVO?{hitVO,rect}:null;
  }
  if(id==="sasuke"&&a.id===id&&a.active==="candidate-j"&&a.actionLabel!=="砍1")return null;
  if(id==="sasuke"&&entry.airU&&a.sasukeAirULandedJ&&a.active==="candidate-j"&&a.actionLabel==="砍1"&&
    a.cachedBodyFrame===a.frame&&b.hp>20&&b.grounded&&b.active==="hurt"&&b.frame>=777&&b.frame<=784&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const target=body(b),dx=a.x-a.candidateJ.x;
   const h=target&&readSasukeFirstJHit(a.candidateJ,{left:target.x-dx,top:target.y,right:target.x+target.width-dx,bottom:target.y+target.height});
   return h?{hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}}:null;
  }
  if(id!=="uryuu"&&!(id==="chad"&&entry.chadChain&&world.mode===40)&&!(id==="renji"&&entry.renjiChain&&world.mode===40)&&a.id===id&&a.active==="candidate-j"&&a.cachedBodyFrame===a.frame&&b.hp>0&&
     b.active==="move"&&b.frame===1&&b.cachedBodyFrame===1&&b.grounded&&(b.hitGap??0)===0){
   if(forest){
    const area=entry.firstJ.attackArea(a.frame,a.x,a.y,a.facing),hitVO=readHitVO(entry.firstJ,a.candidateJ);
    const rect=area&&stockSecondJIntersection({left:area.x,top:area.y,right:area.x+area.width,bottom:area.y+area.height},stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,b));
    return rect&&hitVO&&(b.hp>hitVO.power||teamOrdinaryBoundary&&world.mode===12)?{hitVO,rect}:null;
   }
   const dx=a.x-a.candidateJ.x,body=stockSecondJWorldRect(readStockFirstJFrame("ichigo",1).body,{...b,x:b.x-dx});
   if(id==="sakura"){const h=readStockSakuraJ1Hit(a.candidateJ,flat(body),{animationTick:true,opposed:true,hitGap:0,previousContact:false});return h&&b.hp>h.hit.power?{hitVO:h.hit,rect:{...h.rect,x:h.rect.x+dx}}:null;}
   const h=readSasukeFirstJHit(a.candidateJ,body);
   if(h&&b.hp>h.hitVO.power)return {hitVO:h.hitVO,rect:{...h.rect,x:h.rect.x+dx}};
  }
  if(id==="ulquiorra"&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isUlquiorraAirCounterTarget(entry,b)){const m=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),rect=m&&target&&stockSecondJIntersection(stockSecondJWorldRect(m,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,ulquiorraAirCounter:true}:null;}
  if(id==="kenpachi"&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="dash"&&isKenpachiDashReceipt(b.kenpachiDash,entry)&&b.kenpachiDash.phase==="brake"&&b.alive&&b.grounded&&b.canBeHit&&b.isAllowBeHit&&!b.hitGap){
   const target=body(b),marker=readStockFirstJFrame("ichigo",a.frame)?.attack,r=target&&marker&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r}:null;
  }
  if(id==="kenpachi"&&entry.kenpachiShock&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="kenpachi-variant"&&b.grounded&&b.hp>40&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=mark&&target&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,kenpachiCounter:hasKenpachiCounterGrant(entry.kenpachiGround["down-u"],b.kenpachiVariant)}:null;
  }
  if(id==="kenpachi"&&entry.kenpachiLaunch&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&["kenpachi-ground","kenpachi-bisha"].includes(b.active)&&b.hp>40&&b.cachedBodyFrame===b.frame&&!b.hitGap&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=mark&&target&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   const superSteel=b.active==="kenpachi-bisha"&&isKenpachiSuper(entry,b.kenpachiBisha)&&b.frame===b.kenpachiBisha.frame&&b.kenpachiBisha.isSuperSteelBody;
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,steel:b.steelBody===true&&(!b.energyOverLoad||superSteel),...(superSteel?{superSteel:true}:{})}:null;
  }
  const roleGuard=ground?.guardSample?.(entry,a,b,world);if(roleGuard!==undefined)return roleGuard;
  if(id==="didala"&&entry.didalaGuard&&world.mode===40&&a.id==="ichigo"&&["didala-guard","didala-guard-break"].includes(b.active))return readIchigoJAgainstDidalaGuard(entry,a,b);
  if(id==="uryuu"&&entry.uryuuGuard&&world.mode===40&&a.id==="ichigo"&&["uryuu-guard","uryuu-guard-break"].includes(b.active))return uryuuGuard.sample(entry,a,b);
  if(id==="ulquiorra"&&entry.ulquiorraGuard&&world.mode===40&&a.id==="ichigo"&&["ulquiorra-guard","ulquiorra-guard-break"].includes(b.active))return readIchigoJAgainstUlquiorraGuard(entry,a,b);
  if(id==="ulquiorra"&&entry.guiren&&world.mode===40&&a.id===id&&a.actorSymbol===814&&a.active==="guiren-j1"&&b.id==="ichigo"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap)return sampleUlquiorraGuirenJ(entry.guiren.j1,a,body(b));
  if(id==="ulquiorra"&&entry.guiren&&world.mode===40&&b.id===id&&b.actorSymbol===814&&a.id==="ichigo"&&a.active==="attack"&&a.cachedBodyFrame===a.frame&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r}:null;}
  if(["karin","yin"].includes(id)&&(entry.karinChain||entry.yinDirectionJ)&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&((id==="yin"?["yin-ground","yin-throw","yin-bisha","candidate-j","candidate-hurt",...(isYinGroundDashReceipt(b.yinDashReceipt)&&b.yinDashReceipt.phase==="brake"?["dash"]:[])]:["karin-ground","karin-air","karin-throw","karin-neutral-bisha","karin-upper-bisha","karin-super-bisha","candidate-j","candidate-hurt"]).includes(b.active)||ground?.airHurtTarget?.(entry,b))&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;}
  if(id==="ulquiorra"&&entry.ulquiorraGround&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&["ulquiorra-ground","ulquiorra-neutral-bisha","ulquiorra-upper-bisha","ulquiorra-air-bisha","ulquiorra-air-j","ulquiorra-air-u","ulquiorra-super-bisha","ulquiorra-throw","candidate-hurt","dash"].includes(b.active)&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r}:null;}
  if(id==="kenshin"&&entry.kenshinDownU&&world.mode===40&&a.id==="ichigo"&&["kenshin-guard","kenshin-guard-break"].includes(b.active))return readIchigoJAgainstKenshinDefense(entry,a,b);
  if(id==="konan"&&isKonanDefenseEntry(entry)&&world.mode===40&&a.id==="ichigo"&&["konan-guard","konan-guard-break"].includes(b.active))return readIchigoJAgainstKonanGuard(entry,a,b);
  if(id==="chad"&&entry.chadGuard&&world.mode===40&&a.id==="ichigo"&&["chad-guard","chad-guard-break"].includes(b.active))return readIchigoJAgainstChadGuard(entry,a,b);
  if((id==="renji"&&entry.renjiDirection||id==="chad"&&entry.chadGroundU)&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&
      (isRenjiGuardLive(b)||b.active==="renji-super-bisha"||b.active==="renji-ground-bisha"||b.active==="renji-upper-bisha"||b.active==="chad-super-bisha"||b.active==="chad-ground-u"||b.active==="chad-down-u"||b.active==="chad-throw"||b.active==="dash"&&isChadDashReceipt(b.chadDash)&&b.chadDash.phase==="brake"||b.active==="renji-direction-j"||entry.renjiU&&b.active==="renji-ground-u"||entry.renjiDownU&&b.active==="renji-down-u")&&b.hp>=0&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.steelBody===true&&(!b.energyOverLoad||b.isSuperSteelBody),...(b.isSuperSteelBody?{superSteel:true}:{})}:null;
  }
  if(id==="sasuke"&&entry.airJ&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&
    b.id==="sasuke"&&b.active==="move"&&b.move?.jumpState&&b.inAir&&b.cachedBodyFrame===b.frame&&b.hp>40&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="sasuke_zy"&&entry.narutoReplacement&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&["move","candidate-hurt","zy-bisha","zy-super-bisha","zy-down-u","zy-throw"].includes(b.active)&&b.grounded&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const target=body(b),marker=readStockFirstJFrame("ichigo",a.frame)?.attack,r=target&&marker&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r}:null;
  }
  if((id==="sasuke_xz"&&entry.xzGuardFx||id==="sasuke_zy"&&entry.zyDownU)&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="guard"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const target=body(b),marker=readStockFirstJFrame("ichigo",a.frame)?.attack,r=target&&marker&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r}:null;
  }
  if((id==="sasuke"&&isOwnSasukeGuardEntry(entry)||id==="kenpachi"&&entry.kenpachiGuard)&&world.mode===40&&a.id==="ichigo"&&a.slot==="p1"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="guard"&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const target=body(b),marker=readStockFirstJFrame("ichigo",a.frame)?.attack,rect=target&&marker&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="sasuke"&&entry.downJ&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&
     (b.active==="sasuke-down-j"||b.active==="sasuke-up-j"||b.active==="sasuke-ground-u"||b.active==="sasuke-down-u"||b.active==="sasuke-up-u"||b.active==="sasuke-bisha"||b.active==="sasuke-super")&&b.hp>40&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,steel:b.sasukeSuper?.superSteel===true||["sasuke-down-j","sasuke-bisha"].includes(b.active)&&b.steelBody===true&&!b.energyOverLoad}:null;
  }
  if(id==="chad"&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isChadAirCounterTarget(entry.chadAir,b)){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,chadCounter:true}:null;
  }
  if(id==="renji"&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isRenjiAirCounterTarget(entry.renjiAir,b)){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,renjiCounter:true}:null;
  }
  // In the signed Mode12 ranged lane, the defender has no melee strike.
  // Its original F144–165 firing-pose body is still hittable, and the
  // already-fired projectile retains ownership independently.
  if(id==="uryuu"&&entry.uryuuGroundBisha&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isUryuuDash(entry.dash,b)&&b.frame>=entry.dash.brake&&b.frame===b.cachedBodyFrame&&b.canBeHit&&b.isAllowBeHit&&!b.hitGap){
   const mark=readStockFirstJFrame("ichigo",a.frame)?.attack,area=body(b),rect=mark&&area&&stockSecondJIntersection(stockSecondJWorldRect(mark,a),{left:area.x,top:area.y,right:area.x+area.width,bottom:area.y+area.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="uryuu"&&entry.uryuuAirJ&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&isUryuuAirCounterTarget(entry,b)){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b),rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect,uryuuAirCounter:true}:null;
  }
  if(id==="uryuu"&&teamOrdinaryBoundary&&world.mode===12&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="candidate-j"&&b.hp>0&&b.grounded&&b.cachedBodyFrame===b.frame&&(b.hitGap??0)===0&&b.canBeHit!==false&&b.isAllowBeHit!==false){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const rect=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return rect?{hitVO:readStockFirstJHitVO("ichigo"),rect}:null;
  }
  if(id==="sasuke_xz"&&entry.xzUpperBisha&&world.mode===40&&a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&b.active==="xz-upper-bisha"&&b.cachedBodyFrame===b.frame&&b.canBeHit!==false&&b.isAllowBeHit!==false&&!b.hitGap){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,target=body(b);
   const r=marker&&target&&stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:target.x,top:target.y,right:target.x+target.width,bottom:target.y+target.height});
   return r?{hitVO:readStockFirstJHitVO("ichigo"),rect:r,steel:b.steelBody===true&&!b.energyOverLoad}:null;
  }
  if(a.id==="ichigo"&&a.active==="attack"&&a.actionLabel==="砍1"&&a.cachedBodyFrame===a.frame&&((id==="sasuke_xz"&&entry.chain||exactIchigo||id==="renji"&&entry.renjiChain&&world.mode===40)?b.hp>=0&&(b.active==="move"&&b.frame===1||b.active==="candidate-j"||id==="ichigo_neixu"&&["neixu-direction-j","neixu-down-u","neixu-ground-projectile","neixu-bisha"].includes(b.active)||id==="ichigo_zero"&&(["zero-direction-j","zero-ground-projectile","zero-throw","zero-upper-bisha","zero-ground-bisha","zero-neixu-j","neixu-direction-j","neixu-down-u","neixu-ground-projectile"].includes(b.active)||b.active==="dash"&&isStockIchigoZeroDash(b.zeroGroundDash)&&b.frame>=38)||entry.airJ&&b.active==="xz-air-j"||(entry.xzAirU&&b.active==="xz-air-u"||entry.xzAirBisha&&b.active==="xz-air-bisha"||entry.xzGroundBisha&&b.active==="xz-ground-bisha"||entry.xzThrow1&&b.active==="xz-throw1"||entry.xzGroundU&&b.active==="xz-ground-u"||entry.xzDownJStart&&b.active==="xz-down-j-start"||entry.xzDownJEnd&&b.active==="xz-down-j-end"||entry.xzUpJ&&b.active==="xz-up-j"||entry.xzDownU&&b.active==="xz-down-u"||entry.xzUpU&&b.active==="xz-up-u"||entry.xzAirDashFx&&b.active==="dash"&&isSasukeXzAirDashReceipt(b.xzAirDash)&&b.frame>=28)||b.active==="candidate-hurt"&&b.frame>hurtFrame)&&(b.hitGap??0)===0&&(!(exactIchigo||id==="renji"&&world.mode===40)||b.canBeHit!==false&&b.isAllowBeHit!==false)&&b.cachedBodyFrame===b.frame:(b.hp>40||(teamOrdinaryBoundary||teamKo&&world.allowOrdinaryGroundKo)&&world.mode===12&&b.hp>0)&&b.active==="move"&&b.frame===1&&b.cachedBodyFrame===1)&&(b.grounded||id==="sasuke_xz"&&(entry.xzUpJ&&b.active==="xz-up-j"||entry.airJ&&b.active==="xz-air-j"||(entry.xzAirU&&b.active==="xz-air-u"||entry.xzAirBisha&&b.active==="xz-air-bisha"||entry.xzGroundBisha&&b.active==="xz-ground-bisha"||entry.xzThrow1&&b.active==="xz-throw1"||entry.xzGroundU&&b.active==="xz-ground-u"||entry.xzDownU&&b.active==="xz-down-u"||entry.xzUpU&&b.active==="xz-up-u"||entry.xzAirDashFx&&b.active==="dash"&&isSasukeXzAirDashReceipt(b.xzAirDash)&&b.frame>=28)))){
   const marker=readStockFirstJFrame("ichigo",a.frame)?.attack,worldBody=body(b);
   if(!marker||!worldBody)return null;
   const rect=stockSecondJIntersection(stockSecondJWorldRect(marker,a),{left:worldBody.x,top:worldBody.y,right:worldBody.x+worldBody.width,bottom:worldBody.y+worldBody.height});
   if(rect)return {hitVO:readStockFirstJHitVO("ichigo"),rect};
  }
  return null;
 }
 function advanceArrowPair(pair,world,sourceOwner){
  const result=advanceUryuuTrainingArrows(entry,pair,world,{sourceOwner,body,teamBoundary:teamOrdinaryBoundary&&world.mode===12});
  if(result?.teamArrowLethalBoundary)lethalBoundary=true;return result?advanceUryuuRainPair(entry,result,world,{sourceOwner,body}):result;
 }
 function resolveContacts(a,b,world){
  if(id==="konan"&&entry.konanUpperBisha&&world.mode===40&&b.konanUpperBishaChildren?.length)
   b={...b,konanUpperBishaChildren:F(b.konanUpperBishaChildren.map(q=>followKonanUpperBishaChild(entry.konanUpperBisha,q,a)))};
  if(entry.xzGroundBisha&&id==="sasuke_xz"&&b.slot==="p2"&&world.mode===40&&b.xzGroundBishaShots?.length){
   const target=a.alive?body(a):null,camera={zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect};
   b={...b,xzGroundBishaShots:F(b.xzGroundBishaShots.map(q=>q.birthTick===world.tick?q:stepSasukeXzGroundBishaChild(entry.xzGroundBisha,q,target,{...world,camera})).filter(Boolean))};
  }
  if(entry.xzGroundU&&id==="sasuke_xz"&&b.slot==="p2"&&world.mode===40&&b.xzGroundUShots?.length){
   const target=body(a),camera={zoom:world.camera.zoom,autoZoomMin:1,screenRect:world.camera.targetRect};
   b={...b,xzGroundUShots:F(b.xzGroundUShots.map(q=>q.birthTick===world.tick?q:stepSasukeXzGroundUChild(entry.xzGroundU,q,target,{...world,camera})).filter(Boolean))};
  }
  if(wanjieHooks&&world.mode===40){
   if(b.active==="toushirou-transform")return {p1:a,p2:b,contacts:F([]),freeze:0};
   if(ownsTrainingToushirouWanjie(entry,b))return wanjieHooks.resolveContacts(a,b,world);
  }
  if(curseHooks&&world.mode===40){
   if(b.active==="sasuke-transform")return {p1:a,p2:b,contacts:F([]),freeze:0};
   if(ownsTrainingSasukeCurse(entry,b))return curseHooks.resolveContacts(a,b,world);
  }
  const strike=contact(b,a,world),counter=contact(a,b,world);
  lethalBoundary=teamOrdinaryBoundary&&world.mode===12&&Boolean(strike&&strike.hitVO.power>=a.hp||counter&&counter.hitVO.power>=b.hp);
  if(lethalBoundary)return {p1:a,p2:b,contacts:F([]),freeze:0};
  if(teamKo&&world.mode===12&&world.allowOrdinaryGroundKo&&counter&&counter.hitVO.power>=b.hp&&b.hp>0){
   // Original ordinary single contact only; a simultaneous lethal trade
   // requires its own source result/KO admission. Do not turn it into
   // a living-zero practice hit or declare the wrong winner.
   if(strike)return {p1:a,p2:b,contacts:F([]),freeze:0};
   const {hitVO,rect}=counter,hit=F({id:hitVO.id,kind:"ko",attacker:"p1",target:"p2",sourceFrame:a.frame,hitVO,hitType:hitVO.hitType,
     rawDamage:hitVO.power,hpBefore:b.hp,hpAfter:0,hitRect:F(rect),
     hitCenter:F({x:(rect.x??rect.left)+rect.width/2,y:(rect.y??rect.top)+rect.height/2}),hurtVelocity:F({x:hitVO.hitx*a.facing,y:0})});
   teamGroundContacts.set(hit,{resources:teamResources,entry,attacker:a,victim:b});
   const death=beginStockTeamCandidateGroundKo({resources:teamResources,member:teamMember,entry,attacker:a,victim:b,hit});
   if(!death)return {p1:a,p2:b,contacts:F([]),freeze:0};
   const loser={...applyLocalStockHurt(b,hit),alive:false,candidateJ:null,active:"candidate-hurt",frame:hurtFrame,koDeath:death};
   return {p1:a,p2:loser,contacts:F([hit]),freeze:0,ko:death};
  }
  const noDetachedContactCandidates=()=>!b.konanDownUChildren?.length&&!b.konanUpUChildren?.length&&!b.konanUpperBishaChildren?.length&&!ground?.hasDetachedContacts?.(entry,b,world)&&!b.zyKirin?.length&&!b.sasukeSuperFire&&!b.renjiUpperBishaShots?.length&&!b.chadBishaShots?.length&&!b.zeroShots?.length&&!b.neixuShots?.length&&!b.neixuBishaChildren?.length&&!b.itachiShots?.length&&!b.itachiClones?.length&&!b.itachiDownUClones?.length&&!b.itachiUpUShots?.length&&!b.didalaShots?.length&&!b.karinShots?.length&&!b.karinAirShots?.length&&!b.karinNeutralShots?.length&&!b.karinSuperShots?.length&&!(entry.renjiDownU&&b.renjiDownUShots?.length)&&!(id==="sasuke_xz"&&entry.j5&&b.xzShots?.length)&&!b.xzGroundUShots?.length&&!b.xzUpUShots?.length&&!b.xzDownJEndShots?.length&&!(id==="sasuke_zy"&&entry.zyGroundU&&b.zyBullets?.length)&&!(id==="sasuke_zy"&&entry.zyUpU&&b.zyUpUChildren?.length)&&!b.xzGroundBishaShots?.length&&!b.xzUpperBishaShots?.length&&!b.xzUpJShots?.length;
  if(!strike&&!counter&&noDetachedContactCandidates()){
   const pair={p1:a,p2:b,contacts:F([]),freeze:0};return id==="uryuu"?advanceArrowPair(pair,world,b):pair;
  }
  const contacts=[];
  function apply(h,owner,victim){
   const block=world.mode===40&&owner.slot==="p1"?(isNeixuGuard(victim)?resolveNeixuGuard(entry,h,owner,victim):entry.renjiGuard?resolveRenjiGuard(entry.renjiGuard,h,owner,victim):null):null;
   if(block){contacts.push(block.contact);return block.actor;}
   const roleBlock=world.mode===40&&owner.slot==="p1"?ground?.guardResolve?.(entry,h,owner,victim):null;
   if(roleBlock){contacts.push(roleBlock.contact);return roleBlock.actor;}
   const guarded=world.mode!==40?null:owner.slot==="p2"?resolveTrainingIchigoGuard(entry,h,owner,victim):id==="konan"&&victim.active==="konan-guard"?resolveKonanDefense(entry,h,owner,victim):(id==="sasuke_xz"&&entry.xzGuardFx||id==="sasuke_zy"&&entry.zyDownU)?resolveSasukeXzGuard(entry,h,owner,victim):id==="uryuu"&&victim.active==="uryuu-guard"?uryuuGuard.resolve(entry,h,owner,victim):id==="didala"&&["didala-guard","didala-guard-break"].includes(victim.active)?resolveDidalaDefense(entry,h,owner,victim):id==="kenshin"&&victim.active==="kenshin-guard"?resolveKenshinDefense(entry,h,owner,victim):id==="chad"&&victim.active==="chad-guard"?resolveChadDefense(entry,h,owner,victim):id==="ulquiorra"&&victim.active==="ulquiorra-guard"?resolveUlquiorraDefense(entry,h,owner,victim):id==="kenpachi"&&entry.kenpachiGuard?resolveKenpachiGuard(entry,h,owner,victim):resolveOwnSasukeGuard(entry,h,owner,victim);
   if(guarded){contacts.push(guarded.contact);return guarded.actor;}
   if(h.kenpachiCounter){
    const next=triggerKenpachiCounter(entry.kenpachiGround,victim.kenpachiVariant,victim,h.hitVO);
    if(!next)return victim;
    const {hitVO,rect}=h;
    contacts.push(F({id:hitVO.id,kind:"counter",attacker:owner.slot,target:victim.slot,sourceFrame:owner.frame,hitVO,hitType:hitVO.hitType,hpBefore:victim.hp,hpAfter:victim.hp,hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:0,y:0}),kenpachiCounterFrame:next.frame}));
    return {...victim,...next,kenpachiVariant:next,candidateJ:null,kenpachiGround:null,active:"kenpachi-variant",cachedBodyFrame:null,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08)),canBeHit:true,isAllowBeHit:true};
   }
   const {hitVO,rect}=h,steel=h.steel===true,superSteel=steel&&(victim.sasukeSuper?.superSteel===true||victim.isSuperSteelBody===true),hit=F({id:hitVO.id,kind:steel?"steel":"hit",...(h.didalaBisha?{didalaBisha:true}:h.bishaUp?{didalaBishaUp:true}:h.didalaBishaSuper?{didalaBishaSuper:true}:{}) ,attacker:owner.slot,target:victim.slot,sourceFrame:h.sourceFrame??owner.frame,...(h.energyBurst&&(ground?.burstOwner?.(entry,owner)||["yin","uryuu","kenpachi","ikkaku"].includes(id))?{energyBurst:true}:{}),...(h.superSteel?{superSteel:true,energyBefore:victim.energy,energyAfter:Math.max(0,victim.energy-8)}:{}),...(h.detachedSymbol?{detachedSymbol:h.detachedSymbol}:{}),...(h.sourceQi?{sourceQi:h.sourceQi}:[615,764].includes(h.detachedSymbol)?{sourceQi:F({before:owner.qi,gain:Math.min(300-owner.qi,h.ownerQiGain),after:Math.min(300,owner.qi+h.ownerQiGain)})}:{}),hitVO,hitType:hitVO.hitType,
    hpBefore:victim.hp,hpAfter:Math.max(0,victim.hp-hitVO.power*((h.superSteel||superSteel)?.3:steel?.65:1)),hitRect:F(rect),hitCenter:F({x:rect.x+rect.width/2,y:rect.y+rect.height/2}),hurtVelocity:F({x:hitVO.hitx*(h.energyBurst?1:owner.facing),y:victim.inAir&&hitVO.hity<=0?hitVO.hity-3:hitVO.hity<0?hitVO.hity-6:hitVO.hity})});
   contacts.push(hit);
   if(h.kenshinBdzCounter)return beginKenshinBdzHurt(victim,hit);
   if(h.konanAirActionCounter)return beginKonanAirCounter(entry,victim,hit);
   if(h.nejiAirDashCounter||h.nejiAirActionCounter)return beginNejiAirCounter(entry,victim,hit);
   if(h.gaaraAirDashCounter||h.gaaraAirActionCounter)return beginGaaraAirCounter(entry,victim,hit);
   if(h.gaaraAirU){retireGaaraAirJVictim(victim);return {...beginNarutoZhao3Victim({...victim,gaaraAirJToken:null,gaaraAirJVictim:false,gaaraAirJResume:false,xzAirHurt:false},hit),gaaraAirUVictim:true,isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};}
   if(h.nejiAirU){retireNejiAirJVictim(victim);return {...beginNarutoZhao3Victim({...victim,nejiAirJToken:null,nejiAirJVictim:false,nejiAirJResume:false,xzAirHurt:false},hit),nejiAirUVictim:true,isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};}
   if(h.nejiAirJ)return {...beginSasukeXzJ4Hurt(victim,hit),nejiAirJVictim:true,nejiAirJToken:markNejiAirJVictim(entry.nejiAir,owner,victim,hit),currentHurtDamage:appendStockHurtDamage(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.gaaraAirJ)return {...beginSasukeXzJ4Hurt(victim,hit),gaaraAirJVictim:true,gaaraAirJToken:markGaaraAirJVictim(entry.gaaraAir,owner,victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(ground?.clearDefense)victim={...victim,...ground.clearDefense(victim)};
   if(id==="kenshin"&&victim.id==="kenshin"&&["kenshin-guard","kenshin-guard-break"].includes(victim.active))victim=clearKenshinDefense(victim);
   if(id==="konan"&&victim.id==="konan"&&["konan-guard","konan-guard-break"].includes(victim.active))victim=leaveKonanDefense(victim,v=>v);
   if(h.kenshinBisha&&["cbs1","cbs2"].includes(hitVO.id))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.kenshinBisha&&["bs1","sbs","cbs"].includes(hitVO.id)){const n=beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit);return {...n,...(hit.hurtVelocity.x===0?{facing:victim.facing}:{}),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};}
   if(h.kenshinThrow&&hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,kenshinThrowHold:null,kenshinCatchStopped:false,kenshinThrowResume:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.kenshinThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"kenshinThrowHold"}),kenshinCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   // #906 k3/k4 are ordinary hurtType0 with raw upward velocity -2/-8, not knockdowns.
   if(id==="madara"&&owner.slot==="p2"&&owner.active==="candidate-j"&&(entry.madaraJ3&&owner.actionLabel==="砍3"&&hitVO.id==="k3"||entry.madaraJ4&&owner.actionLabel==="砍4"&&hitVO.id==="k4"))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(entry.kenshinChain&&owner.active==="candidate-j"&&owner.id==="kenshin"&&owner.slot==="p2"&&["k3","kj21"].includes(hitVO.id))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(entry.kenshinUpU&&ownsKenshinUpU(entry,owner)&&hitVO.id==="zh3")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(entry.kenshinLaunch&&owner.active==="kenshin-air"&&hitVO.id==="tz")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(entry.kenshinAir&&owner.active==="kenshin-air"&&hitVO.id==="tk")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   const roleVictim=ground?.victimHurt?.(entry,owner,victim,hit,world);if(roleVictim!==undefined)return roleVictim;
   if(victim.karinSuperHurtId)victim={...victim,karinSuperHurtId:null,karinSuperHold:null};
   if(entry.zeroGroundBisha&&victim.zeroBishaHurt)victim={...victim,zeroBishaHurt:null};
   if(entry.zeroGroundBisha&&owner.active==="zero-ground-bisha"){
    const token=acceptZeroGroundBishaHit(entry.zeroGroundBisha,owner.zeroGroundBisha,h,hit);
    if(token){const n=hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit);
     return {...n,zeroBishaHurt:token,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
    }
   }
   if(owner.active==="kenpachi-bisha"&&isKenpachiSuper(entry,owner.kenpachiBisha)&&hitVO.id==="cbs1"){const next=beginSasukeXzJ4Hurt(victim,hit);return {...next,kenpachiSuperCurrent:{sample:h,hp:next.hp},qi:Math.min(300,victim.qi+hitVO.power*.08)};}
   if(h.konanUpperBisha){
    const qi=Math.min(300,victim.qi+hitVO.power*.08);
    return hitVO.id==="sbs1"?{...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),facing:victim.facing,qi}:{...beginSasukeXzJ4Hurt({...victim,zhao3Victim:null},hit),isAllowBeHit:false,qi};
   }
   if(h.konanUpperCounter){retireKonanBisha(entry,victim);return {...applyLocalStockHurt(victim,hit),konanBisha:null,candidateJ:null,active:"candidate-hurt",frame:hurtFrame,qi:Math.min(300,victim.qi+hitVO.power*.08)};}
   if(h.konanDiveBisha&&hitVO.id==="cbs1"&&ownsKonanBisha(entry,owner))return {...beginSasukeXzJ4Hurt({...victim,zhao3Victim:null},hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if((h.konanBisha||h.konanDiveBisha)&&ownsKonanBisha(entry,owner))return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+20)};
   if(h.konanThrow&&isKonanThrow(entry.konanThrows,owner.konanThrow)){
    const qi=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,konanCatchHold:null,konanCatchResume:false,xzAirHurt:false},hit),qi};
    const hurt=beginStockAssistOrdinaryVictim({...victim,xzAirHurt:false,zhao3Victim:null},hit,{active:"hurt",hold:33,holdKey:"konanCatchHold"});
    return {...hurt,konanThrowReleased:hitVO.hitType!==11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
   }
   if(id==="konan"&&entry.konanUpU&&h.detachedSymbol===342&&owner.slot==="p2"&&victim.id==="ichigo"){
    const qi=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.id==="zh31")return {...beginStockAssistOrdinaryVictim({...victim,xzAirHurt:false,zhao3Victim:null},hit,{active:"hurt",hold:15,holdKey:"konanCatchHold"}),currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
    return {...beginNarutoZhao3Victim({...victim,konanCatchHold:null,konanCatchResume:false,xzAirHurt:false},hit),qi};
   }
   if(h.konanAirU)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.kakashiAirJ)recordKakashiAirJHit(h.kakashiAirJ);
   if(h.kakashiAirJ||h.konanAirJ)return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(id==="konan"&&(entry.konanUpJ&&hitVO.id==="kj2"||entry.konanDownU&&h.detachedSymbol===282&&hitVO.id==="zh2")&&owner.slot==="p2"&&victim.id==="ichigo")
    return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(id==="konan"&&(entry.konanDownFollow&&hitVO.id==="kj12"||entry.konanGroundU&&hitVO.id==="zh1")&&owner.slot==="p2"&&victim.id==="ichigo")
    return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.uryuuBisha)return {...(hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit)),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.uryuuAirCounter)return {...beginUryuuAirCounter(entry,victim,hit),qi:Math.min(300,victim.qi+3.2)};
   if(id==="uryuu"&&entry.uryuuDownJ&&owner.active==="uryuu-down-j"&&hitVO.id==="kj1")return {...beginNarutoZhao3Victim(victim,hit),qi:Math.min(300,victim.qi+10.4)};
   if(id==="uryuu"&&entry.uryuuUpJ&&owner.active==="uryuu-up-j"&&hitVO.id==="kj2")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+6.4)};
   if(id==="uryuu"&&entry.uryuuUpU&&owner.active==="uryuu-up-u"&&hitVO.id==="zh3")return {...beginNarutoZhao3Victim(victim,hit),qi:Math.min(300,victim.qi+12)};
   if(h.energyBurst)return {...beginNarutoZhao3Victim(victim,hit),...(id==="ichigo_neixu"||id==="ichigo_zero"&&owner.actorSymbol===729?{neixuProjectileHit:true}:{}),qi:Math.min(300,victim.qi+4)};
   if(h.superSteel&&victim.energyBurst)return {...victim,hp:hit.hpAfter,energy:Math.max(0,victim.energy-8),energyOverLoad:victim.energyOverLoad||victim.energy<8,energyCooldown:24,
     qi:Math.min(300,victim.qi+3.2),hitGap:4,burstSteelGap:4,canBeHit:false,isAllowBeHit:false};
   if(steel)return {...victim,hp:hit.hpAfter,energy:Math.max(0,victim.energy-hitVO.power*(superSteel?.2:.4)),energyCooldown:24,energyOverLoad:victim.energyOverLoad===true||victim.energy<hitVO.power*(superSteel?.2:.4),
     qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08)),hitGap:hitVO.hurtType===1?10:4,canBeHit:false,isAllowBeHit:false,
     ...(superSteel?{}:{vec2X:hit.hurtVelocity.x,damping2X:Math.abs(hit.hurtVelocity.x*.1)})};
   if(entry.superEntry&&world.mode===40&&owner.slot==="p2"&&["cbs1","cbs2","cbs3"].includes(hitVO.id)){
    const victimHurt=beginSasukeXzJ4Hurt(victim,hit),receipt=hitVO.id==="cbs1"?acceptSasukeSuperHit(entry,owner.sasukeSuper,h.superSample,hit):null;
    return {...victimHurt,isAllowBeHit:false,sasukeSuperHurtHit:receipt,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   }
   if(entry.superHuo&&h.detachedSymbol===401&&world.mode===40&&owner.slot==="p2"){
    const a=beginNarutoZhao3Victim({...victim,xzAirHurt:false,sasukeSuperHurtHit:null},hit);return {...a,qi:Math.min(300,victim.qi+20)};
   }
   if(id==="renji"&&["bs","sbs1","cbs"].includes(hitVO.id))return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:Math.max(4,Math.round(hitVO.hurtTime*0.03)+3),holdKey:"renjiThrowHold"}),renjiCatchStopped:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(id==="renji"&&["bs2","sbs","cbs2"].includes(hitVO.id))return {...beginNarutoZhao3Victim({...victim,renjiThrowHold:null,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(id==="sasuke_xz"&&owner.active==="xz-down-u"&&["zh2","zh21","zh22"].includes(hitVO.id)){
    const next=hitVO.id==="zh22"?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit);
    return {...next,xzDownUHit:{sample:h,hp:next.hp,damage:next.currentHurtDamage},qi:Math.min(300,victim.qi+hitVO.power*.08)};
   }
   if(id==="kenpachi"&&entry.kenpachiLaunch&&(owner.active==="kenpachi-bisha"&&["bs","sbs","cbs"].includes(hitVO.id)||owner.active==="kenpachi-air"&&hitVO.id==="tz"||owner.active==="kenpachi-ground"&&["kj1","zh1"].includes(hitVO.id)||owner.active==="kenpachi-variant"&&["zh2","zh3"].includes(hitVO.id)))return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(id==="sasuke_xz"&&owner.active==="xz-super-bisha"){
    const v=hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit);
    return {...v,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   }
   if(id==="ulquiorra"&&owner.active==="ulquiorra-super-bisha"){if(hitVO.id==="cbs")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+4)};if(hitVO.id==="cbs1")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+12)};}
   if(id==="ulquiorra"&&owner.active==="ulquiorra-air-u"&&hitVO.id==="tz")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+10.4)};
   if(id==="ulquiorra"&&owner.active==="ulquiorra-air-bisha"){if(hitVO.id==="kbs")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+.8)};if(hitVO.id==="kbs1")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+20)};}
   if(id==="ulquiorra"&&owner.active==="ulquiorra-upper-bisha"){if(hitVO.id==="sbs")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+.8)};if(hitVO.id==="sbs1")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+16)};}
   if(id==="sasuke_xz"&&(h.detachedSymbol===289||h.detachedSymbol===233&&hitVO.id==="kj21")){
    const next=beginSasukeXzJ4Hurt(victim,hit);return {...next,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   }
   if(id==="ulquiorra"&&owner.active==="ulquiorra-neutral-bisha"&&hitVO.id==="bs")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+20)};
   if(entry.ikkakuDirectionJ&&["ikkaku-direction","ikkaku-air","ikkaku-bisha"].includes(owner.active)&&owner.slot==="p2"){
    const hurt=hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):
     hitVO.hity?beginSasukeXzJ4Hurt(victim,hit):applyLocalStockHurt(victim,hit);
    return {...hurt,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   }
   if(h.karinAttacker&&[309,377].includes(h.detachedSymbol)&&ground?.beginSuperHold){
    const qi=Math.min(300,victim.qi+Math.min(20,hitVO.power*.08));
    if(hitVO.hurtType===1)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi};
    return {...ground.beginSuperHold(victim,hit),currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
   }
   if(id==="karin"&&entry.karinChain&&owner.slot==="p2"&&(["k4","zh11","zh3"].includes(hitVO.id)||[68,230].includes(h.detachedSymbol)||h.karinUpperBisha))return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(id==="karin"&&entry.karinChain&&owner.slot==="p2"&&["k3","kj1","kj21","kj22","kj2","zh2","zh1","tk"].includes(hitVO.id))return {...beginSasukeXzJ4Hurt(victim,hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(id==="ulquiorra"&&owner.active==="ulquiorra-ground"){
    if(["kj12","zh1","zh3"].includes(hitVO.id))return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
    if(["kj1","kj2","zh2"].includes(hitVO.id))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   }
   if(id==="chad"&&hitVO.id==="cbs"&&owner.active==="chad-super-bisha")return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"chadThrowHold"}),chadCatchStopped:false,qi:Math.min(300,victim.qi+16)};
   if(id==="chad"&&hitVO.id==="cbs1"&&owner.active==="chad-super-bisha")return {...beginNarutoZhao3Victim({...victim,chadThrowHold:null,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+20)};
   if(id==="chad"&&hitVO.id==="sbs1")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+8)};
   if(id==="chad"&&hitVO.id==="sbs")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+9.6)};
   if(id==="ichigo_zero"&&entry.zeroUpperBisha&&hitVO.id==="sbs")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(owner.slot==="p2"&&hitVO.id==="k3"&&(id==="ichigo_neixu"&&entry.neixuChain||id==="ichigo_zero"&&owner.actorSymbol===729&&entry.zeroNeixu?.neixuChain))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(owner.slot==="p2"&&owner.actorSymbol===729&&owner.active==="neixu-air"&&hitVO.id==="tz")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),neixuProjectileHit:true,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.detachedSymbol===340&&owner.slot==="p2"&&owner.actorSymbol===729&&hitVO.id==="tk")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.detachedSymbol===340&&owner.slot==="p2"&&owner.actorSymbol===729)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),neixuProjectileHit:true,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(owner.slot==="p2"&&owner.actorSymbol===729&&owner.active==="neixu-ground-projectile"&&hitVO.id==="zh1")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(owner.slot==="p2"&&owner.actorSymbol===729&&owner.active==="neixu-down-u")return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(owner.slot==="p2"&&owner.actorSymbol===729&&owner.active==="neixu-direction-j"){
    if(hitVO.id==="kj21")return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),neixuFireHit:true,qi:Math.min(300,victim.qi+hitVO.power*.08)};
    if(["kj1","kj22"].includes(hitVO.id))return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   }
   if(h.zeroShot)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.detachedSymbol===327)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+20)};
   if(h.ulquiorraThrow&&hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,ulquiorraThrowHold:null,ulquiorraCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.ulquiorraThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"ulquiorraThrowHold"}),ulquiorraCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.zyBisha||h.detachedSymbol===883){
    const q=Math.min(300,victim.qi+Math.min(20,hitVO.power*.08)),n=hitVO.hurtType===1?beginNarutoZhao3Victim({...victim,xzAirHurt:false,zyBishaHurt:false},hit):beginSasukeXzJ4Hurt(victim,hit);
    return {...n,zyBishaHurt:hitVO.hurtType===0,isAllowBeHit:false,qi:q};
   }
   if(h.zyThrow){
    const target={...victim,zyThrowHold:null,zyThrowResume:false,xzAirHurt:false},q=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.hitType===11)return {...beginStockAssistOrdinaryVictim(target,hit,{active:"hurt",hold:33,holdKey:"zyThrowHold"}),currentHurtDamage:appendStockHurtDamage(victim,hit),qi:q};
    return {...(hitVO.hitType===9?beginNarutoZhao3Victim(target,hit):beginSasukeXzJ4Hurt(target,hit)),isAllowBeHit:false,qi:q};
   }
   if(owner.active==="didala-bisha-super"&&h.didalaBishaSuper){
    const qi=Math.min(300,victim.qi+Math.min(20,hitVO.power*.08));
    if(hitVO.hurtType===1)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi};
    return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi};
   }
   if(owner.active==="didala-bisha-up"&&h.bishaUp){
    const qi=Math.min(300,victim.qi+Math.min(20,hitVO.power*.08));
    if(hitVO.hurtType===1)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi};
    return {...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false,qi};
   }
   if(owner.active==="didala-bisha"&&h.didalaBisha){
    const qi=Math.min(300,victim.qi+Math.min(20,hitVO.power*.08));
    if(hitVO.hurtType===1)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),qi};
    return {...applyLocalStockHurt({...victim,zhao3Victim:null},hit),qi};
   }
   if(h.karinThrow||h.ikkakuThrow){
    const qi=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,...(h.ikkakuThrow?{ikkakuThrowHold:null,ikkakuCatchStopped:false}:{karinThrowHold:null,karinCatchStopped:false}),xzAirHurt:false},hit),qi};
    return {...ground.beginThrowHold(victim,hit,hitVO.hitType===11),currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
   }
   if(h.didalaThrow){
    const qi=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,didalaThrowHold:null,didalaCatchStopped:false,xzAirHurt:false},hit),qi};
    const hurt=beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"didalaThrowHold"});
    return {...hurt,didalaCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi};
   }
   if(h.kenpachiThrow&&hitVO.id==="sh23")return {...beginNarutoZhao3Victim({...victim,kenpachiThrowHold:null,kenpachiCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.kenpachiThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"kenpachiThrowHold"}),kenpachiCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.uryuuThrow&&hitVO.id==="sh23")return {...beginNarutoZhao3Victim({...victim,uryuuThrowHold:null,uryuuCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.uryuuThrow&&hitVO.id==="sh22")return {...beginSasukeXzJ4Hurt({...victim,uryuuThrowHold:null,uryuuCatchStopped:false},hit),isAllowBeHit:true,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.uryuuThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"uryuuThrowHold"}),uryuuCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.chadThrow&&hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,chadThrowHold:null,chadCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.chadThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"chadThrowHold"}),chadCatchStopped:hitVO.hitType===11,currentHurtDamage:appendStockHurtDamage(victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.neixuNextHurt)return beginNeixuNextHurt(victim,hit);
   if(h.neixuBishaChild||h.neixuBishaFinish)return {...beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit),neixuProjectileHit:true,qi:Math.min(300,victim.qi+Math.min(20,hitVO.power*.08))};
   if(h.neixuThrow){
    const target={...victim,zeroThrowHold:null,zeroCatchStopped:false,xzAirHurt:false},qi=Math.min(300,victim.qi+hitVO.power*.08);
    if(hitVO.id==="sh22")return {...beginNarutoZhao3Victim(target,hit),neixuProjectileHit:true,qi};
    if(hitVO.id==="sh12")return {...beginSasukeXzJ4Hurt(target,hit),isAllowBeHit:false,qi};
    return {...beginStockAssistOrdinaryVictim(target,hit,{active:"hurt",hold:33,holdKey:"zeroThrowHold"}),zeroCatchStopped:true,qi};
   }
   if(h.zeroThrow&&hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,zeroThrowHold:null,zeroCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.zeroThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"zeroThrowHold"}),zeroCatchStopped:hitVO.hitType===11,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.renjiThrow&&hitVO.id==="sh22")return {...beginNarutoZhao3Victim({...victim,renjiThrowHold:null,renjiCatchStopped:false,xzAirHurt:false},hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.renjiThrow)return {...beginStockAssistOrdinaryVictim(victim,hit,{active:"hurt",hold:33,holdKey:"renjiThrowHold"}),renjiCatchStopped:hitVO.hitType===11,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.zeroAirCounter)return {...beginZeroAirCounter(entry.zeroAirJ,victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.ulquiorraAirCounter){candidateLightHurts.set(hit,entry);candidateHurtHistory.set(hit,F([hitVO]));return {...beginUlquiorraAirCounter(entry,victim,hit),candidateLightHurt:hit,qi:Math.min(300,victim.qi+hitVO.power*.08)};}
   if(h.chadCounter)return {...beginChadAirCounter(entry.chadAir,victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if(h.renjiCounter)return {...beginRenjiAirCounter(entry.renjiAir,victim,hit),qi:Math.min(300,victim.qi+hitVO.power*.08)};
   if((entry.throw1||entry.xzThrow1||entry.xzThrow2)&&world.mode===40&&owner.slot==="p2"&&["sh1","sh2"].includes(hitVO.id))
    return {...applyLocalStockHurt(victim,hit),sasukeThrowHeld:true,xzAirHurt:false,isAllowBeHit:false,canBeHit:false};
   if(world.mode===40&&owner.slot==="p2"&&(hitVO.id==="sh22"&&(entry.throw2||entry.xzThrow2)||hitVO.id==="bs"&&entry.bisha||["sbs","sbs2"].includes(hitVO.id)&&entry.upBisha)){
    const n=beginNarutoZhao3Victim({...victim,sasukeThrowHeld:false,xzAirHurt:false},hit);return {...n,qi:Math.min(300,n.qi+Math.min(20,hitVO.power*.08))};
   }
   if((entry.throw1||entry.xzThrow1||entry.xzThrow2)&&world.mode===40&&owner.slot==="p2"&&hitVO.id==="sh12"){
    const n=beginSasukeXzJ4Hurt({...victim,sasukeThrowHeld:false},hit);return {...n,isAllowBeHit:false,qi:Math.min(300,n.qi+hitVO.power*.08)};
   }
   if(id==="didala"&&owner.slot==="p2"&&(hitVO.id==="zh2"||[73,198,268].includes(h.detachedSymbol))){
    const fly=beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit);
    return {...fly,qi:Math.min(300,victim.qi+hitVO.power*.08)};
   }
   const v=id==="didala"&&entry.didalaChain&&owner.slot==="p2"&&["k4","kj1"].includes(hitVO.id)?beginSasukeXzJ4Hurt(victim,hit):id==="kenpachi"&&entry.kenpachiChain&&owner.slot==="p2"&&["k3","kj21","tk","tz1","bs1","cbs3"].includes(hitVO.id)?beginSasukeXzJ4Hurt(victim,hit):id==="sasuke_zy"&&entry.zyUpJ&&(hitVO.id==="kj2"||entry.zyDownU&&hitVO.id==="zh2")&&owner.slot==="p2"?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="sasuke_zy"&&entry.zyChain&&(hitVO.id==="k3"||h.detachedSymbol===764)&&owner.slot==="p2"?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="ichigo_zero"&&(entry.zeroDirectionJ&&hitVO.id==="kj2"||entry.zeroDownU&&hitVO.id==="zh2"||entry.zeroAirJ&&hitVO.id==="tk")&&owner.slot==="p2"?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="sasuke_xz"&&owner.slot==="p2"&&(entry.xzAirU&&hitVO.id==="tz"||entry.xzAirBisha&&hitVO.id==="kbs"||h.detachedSymbol===253&&hitVO.id==="zh1"||h.detachedSymbol===202&&hitVO.id==="kj12"||h.detachedSymbol===319&&hitVO.id==="bs"||h.detachedSymbol===382&&hitVO.id==="sbs"||h.detachedSymbol===233&&hitVO.id==="kj2")?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="chad"&&entry.chadAir&&hitVO.id==="tz"&&owner.slot==="p2"?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="chad"&&entry.chadAir&&["tk","tz1"].includes(hitVO.id)&&owner.slot==="p2"?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="chad"&&entry.chadGroundU&&["zh1","zh3"].includes(hitVO.id)&&owner.slot==="p2"?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="chad"&&entry.chadUpJ&&["kj2","zh2"].includes(hitVO.id)&&owner.slot==="p2"?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="renji"&&entry.renjiDirection&&owner.slot==="p2"&&["kj1","tz"].includes(hitVO.id)?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="renji"&&entry.renjiDirection&&owner.slot==="p2"&&["kj2","zh1","zh2","zh3","tk"].includes(hitVO.id)?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="sasuke"&&entry.groundU&&["zh1","zh2","zh3","tk","tz"].includes(hitVO.id)&&owner.slot==="p2"?{...beginSasukeXzJ4Hurt(victim,hit),isAllowBeHit:false}:id==="sasuke"&&entry.downJ&&["kj1","kj2","zh12","zh31"].includes(hitVO.id)&&owner.slot==="p2"?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):h.detachedSymbol===166?beginNarutoZhao3Victim({...victim,xzAirHurt:false},hit):id==="sasuke_xz"&&["k4","tk"].includes(hitVO.id)?beginSasukeXzJ4Hurt(victim,hit):(id==="sasuke_xz"&&(["xz-air-j","xz-air-u","xz-air-bisha"].includes(victim.active)||victim.active==="dash"&&victim.inAir&&isSasukeXzAirDashReceipt(victim.xzAirDash)&&victim.frame>=28)||id==="sasuke"&&entry.airJ&&victim.id===id&&victim.active==="move"&&victim.inAir&&world.mode===40)?beginSasukeXzAirJCounter(victim,hit):applyLocalStockHurt(victim,hit);
   const roleAirHurt=ground?.airHurtState?.(entry,victim,hit);
   const light=world.mode===40&&(ground?.burstOwner?.(entry,victim)&&!victim.inAir||["yin","chad","renji","ulquiorra","kenpachi","uryuu","ichigo_neixu","ikkaku"].includes(id)||id==="ichigo_zero"&&victim.actorSymbol===729||replacementOwned)&&victim.id===id&&victim.slot==="p2"&&owner.id==="ichigo"&&owner.slot==="p1"&&(victim.grounded||id==="yin"&&!!roleAirHurt?.yinAirHurt)&&hitVO===readStockFirstJHitVO("ichigo")&&hit.hpAfter>0;
   if(light){
    candidateLightHurts.set(hit,entry);
    const prior=victim.active==="candidate-hurt"?candidateHurtHistory.get(victim.candidateLightHurt):[];
    // An unknown preceding hurt/guard break is never an authenticated empty chain.
    if(prior)candidateHurtHistory.set(hit,F([...prior,hitVO]));
   }

   const ikkakuInterrupted=interruptIkkakuAirDash(victim),ikkakuGroundInterrupted=interruptIkkakuGroundDash(victim),yinInterrupted=interruptYinGroundDash(victim);
   return {...v,...(victim.active==="dash"&&isKenshinFloorDashReceipt(entry,victim.kenshinFloorDash)?{kenshinFloorDash:null,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true}:{}),...(victim.active==="kenshin-throw"?{kenshinThrow:null}:{}),...(victim.active==="kenshin-bisha"?{kenshinBisha:null,steelBody:false,isSuperSteelBody:false,shadow:false}:{}),...(victim.active==="kenshin-up-u"?{kenshinUpU:null,steelBody:false,shadow:false}:{}),...(yinInterrupted?{yinDashReceipt:yinInterrupted,isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true,airDash:false}:{}),...(victim.ikkakuBisha?{ikkakuBisha:null}:{}),...(isStockIchigoNeixuDash(victim.neixuDash)?{neixuDash:null,neixuDashReceipt:endNeixuDash(victim,"hurt"),isDashing:false,isCross:false,isApplyG:true,gravityEnabled:true}:{}),...clearNeixuGuard(victim),...(ikkakuGroundInterrupted?{ikkakuDashReceipt:ikkakuGroundInterrupted,isCross:false,isApplyG:true,gravityEnabled:true,airDash:false}:{}),...(ikkakuInterrupted?{ikkakuDashReceipt:ikkakuInterrupted,isCross:false,isApplyG:true,gravityEnabled:true,airDash:false,vecY:victim.inAir&&hitVO.hity<=0?hitVO.hity-3:hitVO.hity,dampingX:.1,dampingY:.5,vec2X:0,vec2Y:0,damping2X:0,damping2Y:0}:{}),...(victim.active==="didala-bisha"?{didalaBisha:null}:victim.active==="didala-bisha-up"?{didalaBishaUp:null}:{}),...(["uryuu-guard","uryuu-guard-break"].includes(victim.active)?{...clearUryuuGuard({...victim,active:"uryuu-guard"}),uryuuDefenseBreak:null}:{}),...(isUryuuDash(entry.dash,victim)?{uryuuDash:null,uryuuDashReceipt:endUryuuDash(entry.dash,victim,"hurt"),isApplyG:true,gravityEnabled:true,isCross:false}:{}),...(isStockIchigoZeroDash(victim.zeroGroundDash)?{zeroGroundDash:null,zeroGroundDashReceipt:endZeroGroundDash(victim,"hurt"),isCross:false,isApplyG:true,gravityEnabled:true}:{}),...(isStockUlquiorraDash(victim)?{ulquiorraDash:null,ulquiorraDashReceipt:cancelUlquiorraDash(victim,"hurt"),isCross:false,isApplyG:true}:{}),...(victim.active==="dash"&&isChadDashReceipt(victim.chadDash)?{chadDash:interruptChadDash(victim.chadDash,victim),isCross:false,isApplyG:true,gravityEnabled:true}:{}),...(["ulquiorra-guard","ulquiorra-guard-break"].includes(victim.active)?{ulquiorraDefenseBreak:null,ulquiorraDefenseGrant:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHit:null}:{}),...(["didala-guard","didala-guard-break"].includes(victim.active)?{didalaDefenseBreak:null,didalaDefenseGrant:null,guardProfile:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{}),...(["chad-guard","chad-guard-break"].includes(victim.active)?{chadDefenseBreak:null,defenseActive:false,defending:false,isDefensing:false,defenseHiting:false,defenseHit:null}:{}),...(light?{renjiBrokenGuard:null,renjiGuard:null,candidateLightHurt:hit,canBeHit:false,isAllowBeHit:false,defending:false,isDefensing:false}:{}),...(victim.id===id?{candidateJ:null,juggoDirectionJ:null,yinGround:null,yinThrow:null,yinBisha:null,yinAir:null,karinGround:null,karinAir:null,karinThrow:null,karinNeutralBisha:null,karinUpperBisha:null,karinSuperBisha:null,karinSuperConfirmation:null,karinHeal:null,zySuperBisha:null,zyBisha:null,zyDownJ:null,zyUpJ:null,zyDownU:null,zyGroundU:null,zyUpU:null,kenpachiBisha:null,kenpachiGround:null,kenpachiVariant:null,uryuuUpU:null,uryuuGroundU:null,uryuuUpJ:null,uryuuDownJ:null,uryuuDownU:null,uryuuAir:null,uryuuBisha:null,zeroDirectionJ:null,zeroGroundProjectile:null,zeroDownU:null,zeroAirJ:null,zeroThrow:null,zeroUpperBisha:null,zeroGroundBisha:null,zeroNeixuJ:null,neixuDirectionJ:null,ulquiorraGround:null,chadSuperBisha:null,chadUpperBisha:null,chadNeutralBisha:null,chadThrow:null,chadAir:null,chadDownJ:null,chadUpJ:null,chadUpU:null,chadDownU:null,chadGroundU:null,renjiBisha:null,renjiDirectionJ:null,renjiGroundU:null,renjiDownU:null,sasukeDownJ:null,sasukeUpJ:null,sasukeGroundU:null,sasukeDownU:null,sasukeUpU:null,sasukeAirJ:null,sasukeAirU:null,xzAirU:null,xzAirBisha:null,xzGroundBisha:null,xzUpperBisha:null,xzSuperBisha:null,xzThrow1:null,xzThrow2:null,xzAirDash:null,xzGroundU:null,xzDownU:null,xzUpU:null,xzDownJStart:null,xzDownJEnd:null,xzUpJ:null,sasukeBisha:null,...(victim.sasukeSuper?{sasukeSuper:null,steelBody:false,isApplyG:true}:{}),sasukeAirULandedJ:false,active:"candidate-hurt",frame:victim.actorSymbol===729?1038:victim.actorSymbol===814?897:hurtFrame}:{}),...roleAirHurt,qi:Math.min(300,v.qi+(id==="sasuke_xz"?Math.min(20,hitVO.power*.08):hitVO.power*.08))};
  }
  // Only the admitted plain, grounded body-vs-body pair owns this order.
  // Source HitVO.isCatch() is Type11 AND isBreakDef, not any break-def attack.
  // Additional sample fields are role/special receipts; leave those lanes,
  // including arrows scheduled by advanceArrowPair, on their existing clock.
  const orderedBodyPair=world.mode===40&&a.slot==="p1"&&b.slot==="p2"&&
   [a,b].every(v=>v.pose==="attack"&&v.grounded&&!v.inAir&&!v.steelBody&&!v.isSuperSteelBody&&!v.superSteelBody&&!v.defenseActive&&!v.energyBurst)&&
   stockOrdinaryBodyEffectSample(counter,a.frame)&&stockOrdinaryBodyEffectSample(strike,b.frame)&&!entry.arrowCombat&&noDetachedContactCandidates();
  let p1,p2;
  if(orderedBodyPair||id==="sasuke_xz"&&entry.chain||exactIchigo){p2=counter?apply(counter,a,b):b;p1=strike?apply(strike,b,a):a;}
  else {p1=strike?apply(strike,b,a):a;p2=counter?apply(counter,a,b):b;}
  if(strike&&!(id==="sasuke"&&["bs","sbs","sbs2","cbs1","cbs2","cbs3"].includes(strike.hitVO.id)))p2={...p2,qi:Math.min(300,p2.qi+(strike.hitVO.isBisha||id==="sasuke_xz"&&(strike.hitVO.id==="kbs"||b.active==="xz-super-bisha")?0:(strike.ordinaryBodyHit===true||id==="sasuke_xz"||strike.renjiThrow||strike.zeroThrow||strike.neixuThrow||strike.neixuDive||id==="ikkaku"||id==="didala"||id==="kenpachi"||id==="karin"||id==="yin"||id==="itachi"&&entry.itachiChain&&world.mode===40||id==="ulquiorra"||id==="uryuu"||id==="sasuke_zy")?Math.min(15,strike.hitVO.power*.17):(["kj1","kj21","kj2","sh22"].includes(strike.hitVO.id)&&["sasuke","renji","chad"].includes(id)||id==="chad"&&["zh1","zh3"].includes(strike.hitVO.id))?Math.min(15,strike.hitVO.power*.17):strike.hitVO.power*.17))};
  if(strike?.didalaBishaSuper&&p2.active==="didala-bisha-super")p2=recordDidalaBishaSuperHit(entry.didalaBishaSuper,p2,strike);
  if(strike?.bishaUp&&p2.active==="didala-bisha-up")p2=recordDidalaBishaUpHit(entry.didalaBishaUp,p2,strike);
  if(counter)p1={...p1,qi:Math.min(300,p1.qi+counter.hitVO.power*.17)};
  if(id==="konan"&&entry.konanDownU&&world.mode===40&&b.konanDownUChildren?.length){
   const pack=entry.konanDownU,children=[];
   for(const child of b.konanDownUChildren){
    const h=sampleKonanDownUChild(pack,child,p1,body(p1),world);
    if(!h){children.push(child);continue;}
    const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain),after=before+gain;
    p1=apply({...h,sourceQi:F({before,gain,after})},p2,p1);
    children.push(hitKonanDownUChild(pack,child,h));p2={...p2,qi:after};
   }
   p2={...p2,konanDownUChildren:F(children.filter(Boolean))};
  }
  if(id==="konan"&&entry.konanUpperBisha&&world.mode===40&&b.konanUpperBishaChildren?.length){
   const pack=entry.konanUpperBisha,children=[];
   for(const child of b.konanUpperBishaChildren){
    const h=sampleKonanUpperBishaChild(pack,child,p1,body(p1),world);
    if(!h){children.push(child);continue;}
    const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain),after=before+gain;
    p1=apply({...h,sourceQi:F({before,gain,after})},p2,p1);
    children.push(hitKonanUpperBishaChild(pack,child,h));p2={...p2,qi:after};
   }
   p2={...p2,konanUpperBishaChildren:F(children.filter(Boolean))};
  }
  if(id==="konan"&&entry.konanUpU&&world.mode===40&&b.konanUpUChildren?.length){
   const pack=entry.konanUpU,children=[];
   for(const child of b.konanUpUChildren){
    const h=sampleKonanUpUChild(pack,child,p1,body(p1),world);
    if(!h){children.push(child);continue;}
    const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain),after=before+gain;
    p1=apply({...h,sourceQi:F({before,gain,after})},p2,p1);
    children.push(hitKonanUpUChild(pack,child,h));p2={...p2,qi:after};
   }
   p2={...p2,konanUpUChildren:F(children.filter(Boolean))};
  }
  if(id==="sasuke_zy"&&entry.zyUpU&&world.mode===40){
   const pack=entry.zyUpU,children=[];
   for(const shot of p2.zyUpUChildren??[]){const h=sampleSasukeZyUpUChild(pack,shot,p1,body(p1),world);
    if(!h){children.push(shot);continue;}
    const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain);
    // FighterAttacker preserves FighterHitModel.owner (unlike Bullet's cloned hit VO).
    p1=apply(h,p2,p1);children.push(hitSasukeZyUpUChild(pack,shot,h));p2={...p2,qi:before+gain};
   }
   p2={...p2,zyUpUChildren:F(children.filter(Boolean))};
  }
  if(id==="sasuke_zy"&&entry.zySuperBisha&&world.mode===40)for(const q of p2.zyKirin??[]){
   const h=sampleSasukeZyKirin(entry.zySuperBisha,q,p1,body(p1),world);if(!h)continue;
   const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain),after=before+gain;
   p1=apply({...h,sourceQi:F({before,gain,after})},{...p2,x:q.x,y:q.y,facing:q.facing},p1);p2={...p2,qi:after};
  }
  if(id==="sasuke_zy"&&entry.zyGroundU&&world.mode===40){
   const pack=entry.zyGroundU,bullets=[];
   for(const shot of p2.zyBullets??[]){const h=sampleSasukeZyBullet(pack,shot,p1,body(p1),world);
    if(!h){bullets.push(shot);continue;}
    const before=p2.qi,gain=Math.min(300-before,h.ownerQiGain);
    // Guard source ownership must see the exact original sample object.
    p1=apply(h,{...p2,x:shot.x,y:shot.y,facing:shot.facing},p1);bullets.push(hitSasukeZyBullet(pack,shot,h));p2={...p2,qi:before+gain};
   }
   p2={...p2,zyBullets:F(bullets.filter(Boolean))};
  }
  if(id==="sasuke_xz"&&entry.xzUpJ)for(const shot of p2.xzUpJShots??[]){
   const h=sampleSasukeXzUpJChild(entry.xzUpJ,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.xzUpperBisha)for(const shot of p2.xzUpperBishaShots??[]){
   const h=sampleSasukeXzUpperBishaChild(entry.xzUpperBisha,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.xzGroundBisha)for(const shot of p2.xzGroundBishaShots??[]){
   const h=sampleSasukeXzGroundBishaChild(entry.xzGroundBisha,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.xzDownJEnd)for(const shot of p2.xzDownJEndShots??[]){
   const h=sampleSasukeXzDownJEndChild(entry.xzDownJEnd,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.xzUpU)for(const shot of p2.xzUpUShots??[]){
   const h=sampleSasukeXzUpUChild(entry.xzUpU,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.xzGroundU)for(const shot of p2.xzGroundUShots??[]){
   const h=sampleSasukeXzGroundUChild(entry.xzGroundU,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke_xz"&&entry.j5)for(const shot of p2.xzShots??[]){
   const h=sampleSasukeXzJ5Attacker(entry.j5,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,p2,p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  if(id==="sasuke"&&world.mode===40&&world.animation&&p2.sasukeSuperFire&&p1.canBeHit!==false&&p1.isAllowBeHit!==false&&!(p1.hitGap>0)){
   const fire=p2.sasukeSuperFire,h=sampleSasukeSuperFire(entry,fire,body(p1),p1.slot);
   if(h){
    const gain=h.hitVO.power*.13,after=Math.min(300,p2.qi+gain);
    p1=apply({...h,detachedSymbol:401,sourceQi:F({before:p2.qi,gain,after})},{...p2,facing:fire.facing},p1);p2={...p2,qi:after};
   }
  }
  if(entry.chadNeutralBisha&&world.mode===40&&world.animation&&p1.canBeHit!==false&&p1.isAllowBeHit!==false&&!(p1.hitGap>0)){
   const shots=[...(p2.chadBishaShots??[])];for(let i=0;i<shots.length;i++){const q=shots[i],h=sampleChadNeutralProjectile(entry.chadNeutralBisha,q,body(p1));if(!h)continue;const next=hitChadNeutralProjectile(entry.chadNeutralBisha,q,h);if(!next)continue;shots[i]=next;p1=apply({...h,detachedSymbol:327,sourceFrame:q.frame,chadShot:q,chadShotContact:h},{...p2,facing:q.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+29)};break;}p2={...p2,chadBishaShots:shots};
  }
  const neixuPack=id==="ichigo_neixu"?entry.neixuGroundProjectiles:id==="ichigo_zero"&&p2.actorSymbol===729?entry.zeroNeixu?.neixuGroundProjectiles:null;
  const nb=(id==="ichigo_neixu"?entry:entry.zeroNeixu)?.neixuBisha;
  if(nb&&world.mode===40)for(const shot of p2.neixuBishaChildren??[]){const h=sampleNeixuBishaChild(nb,shot,p1,body(p1),world);if(h){const gain=h.hitVO.power*.13,after=Math.min(300,p2.qi+gain);p1=apply({...h,sourceQi:F({before:p2.qi,gain,after})},{...p2,facing:shot.facing},p1);if(contacts.at(-1)?.kind==="hit")p2={...p2,qi:after};}}
  if(neixuPack&&world.mode===40&&world.animation){
   const shots=[...(p2.neixuShots??[])];for(let i=0;i<shots.length;i++){
    const q=shots[i],h=sampleNeixuShot(neixuPack,q,p1,body(p1),world);if(!h)continue;const n=hitNeixuShot(neixuPack,q,h);if(!n)continue;
    shots[i]=n;const gain=h.hitVO.power*.1,after=Math.min(300,p2.qi+gain);p1=apply({...h,sourceQi:F({before:p2.qi,gain,after})},{...p2,actorSymbol:729,facing:q.facing},p1);p2={...p2,qi:after};break;
   }p2={...p2,neixuShots:F(shots)};
  }
  if(entry.didalaGroundU&&world.mode===40&&world.animation&&p2.didalaShots?.length){
   const shots=[...p2.didalaShots];
   for(const [index,q] of shots.entries()){
    const impact=collideDidalaBomb(entry,q,p1,body(p1));
    if(!impact)continue;
    shots[index]=impact.shot;
    const before=p2.qi,after=Math.min(300,before+impact.contact.hitVO.power*.1);
    p1=apply({...impact.contact,sourceQi:F({before,gain:after-before,after})},{...p2,facing:q.facing},p1);
    p2={...p2,qi:after};
    break;
   }
   p2={...p2,didalaShots:F(shots)};
  }
  const shot=ground?.projectileContact?.(entry,p2,p1,world,body);
  if(shot){
   if(shot.hit){
    const gain=shot.gain,after=Math.min(300,p2.qi+gain);
    p1=apply({...shot.hit,sourceQi:F({before:p2.qi,gain,after})},{...p2,actorSymbol:shot.symbol,facing:shot.facing},p1);
    p2={...p2,qi:after};
   }
   p2={...p2,...shot.state};
  }
  const karinNeutralContact=ground?.neutralContact?.(entry,p2,p1,world,body);
  if(karinNeutralContact)p1=apply(karinNeutralContact.hit,{...p2,actorSymbol:symbol,facing:karinNeutralContact.facing},p1);
  const karinSuperContact=ground?.superContact?.(entry,p2,p1,world,body);
  if(karinSuperContact){
   const {hit,facing}=karinSuperContact,before=contacts.length;
   p1=apply(hit,{...p2,actorSymbol:symbol,facing},p1);
   const token=contacts.length>before?ground.superConfirmation(entry,p2,hit,contacts.at(-1)):null;
   if(token)p2={...p2,karinSuperConfirmation:token};
  }
  if(entry.zeroGroundProjectiles&&world.mode===40&&world.animation){
   const pack=entry.zeroGroundProjectiles,shots=[...(p2.zeroShots??[])];for(let i=0;i<shots.length;i++){
    const q=shots[i],h=sampleZeroShot(pack,q,p1,body(p1),world);if(!h)continue;const next=hitZeroShot(pack,q,h);if(!next)continue;
    shots[i]=next;const gain=h.hitVO.power*.1,after=Math.min(300,p2.qi+gain);p1=apply({...h,sourceQi:F({before:p2.qi,gain,after})},{...p2,facing:q.facing},p1);p2={...p2,qi:after};break;
   }p2={...p2,zeroShots:shots};
  }
  for(const shot of p2.renjiUpperBishaShots??[]){
   const h=sampleRenjiUpperBishaAttacker(entry.renjiBisha.upper,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  for(const shot of p2.renjiDownUShots??[]){
   const h=sampleRenjiDownUAttacker(entry.renjiDownU,shot,p1,body(p1),world);if(!h)continue;
   p1=apply(h,{...p2,facing:shot.facing},p1);p2={...p2,qi:Math.min(300,p2.qi+h.hitVO.power*.13)};
  }
  // The reciprocal body receipts are emitted in source team order. Any
  // extra contacts keep the existing legacy arbitration until independently
  // verified; caster-only clocks are scheduled outside this reducer.
  const orderedEffects=orderedBodyPair&&contacts.length===2&&contacts.every((c,i)=>c.kind==="hit"&&c.attacker===(i===0?"p1":"p2")&&c.target===(i===0?"p2":"p1"));
  const freeze=orderedEffects?stockLastContactEffectFreezeFrames(contacts):contacts.reduce((ticks,c)=>Math.max(ticks,stockContactEffectFreezeFrames(c)),0);
  const pair={p1,p2,contacts:F(contacts),freeze};
  return id==="uryuu"?advanceArrowPair(pair,world,b):pair;
 }
 if(playerRole)return F({stepActor,symbol,hurtFrame,activeHit:readHitVO?s=>readHitVO(entry.firstJ,s):null,body:a=>a?.id===id&&a.slot==="p1"&&a.teamActorKey===teamMember.cacheKey?body(a):null});
 return F({stepActor,pushBodies,resolveContacts,trackQi:true,...(ground?.reconcileExternalContacts?{reconcileExternalContacts:ground.reconcileExternalContacts}:{}),...(teamOrdinaryBoundary?{lethalBoundary:()=>lethalBoundary}:{}),...(teamKo?{body:a=>a?.id===id&&a.slot==="p2"&&a.teamActorKey===teamMember.cacheKey?body(a):null}:{})});
}
