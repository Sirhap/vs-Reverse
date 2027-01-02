import {ownsKonanBisha} from "./stock-konan-bisha.mjs";
import {kenshinWankaiFocus} from "./stock-training-kenshin-wankai.mjs";
import {sampleStockThrowButton} from "./stock-throw-input.mjs";
import {isOriginalKenshinNeutralBisha} from "./original-stock-kenshin.mjs";
import {isKenshinNeutralBisha,ownsKenshinBisha} from "./stock-kenshin-neutral-bisha.mjs";
import {stepKenshinGhost} from "./stock-kenshin-floor-ghost.mjs";
import {stepKonanAirGhost} from "./stock-konan-air-ghost.mjs";
import {stepNejiAirGhost} from "./stock-neji-air-ghost.mjs";
import {stepFirstGhost} from "./stock-first-ghost-step.mjs";
import {isByakuyaAirBisha} from "./stock-byakuya-air-bisha.mjs";
import {isToushirouBisha} from "./stock-toushirou-neutral-bisha.mjs";
import {isOriginalToushirouNeutralBisha} from "./original-stock-toushirou.mjs";
import {isYinBisha,yinBishaPack} from "./stock-yin-bisha.mjs";
import {isItachiAirUClock} from "./stock-itachi-air-u.mjs";
import {isItachiUpJClock} from "./stock-itachi-up-j.mjs";
import {isYinGroundClock} from "./stock-yin-ground.mjs";
import {isSasukeXzSuperBisha} from "./stock-sasuke-xz-super-bisha.mjs";
import {ownsStockNarutoReplacement,stepStockNarutoReplacement} from "./stock-naruto-replacement.mjs";
import {isVerifiedOriginalStockIchigoGuard} from "./original-stock-ichigo-guard.mjs";
import {isOriginalChadAir} from "./original-stock-chad.mjs";
import {stepStockEnergyBurst,ownsStockEnergyBurst} from "./stock-energy-burst.mjs";
import {stepRenjiCasterOnly} from "./stock-renji-bisha-media.mjs";
import {wrapBankaiPlayerWorld,bankaiFrozen,stepFrozenBankai,bankaiGroundBishaFrozen,stepFrozenBankaiGroundBisha,bankaiUpperBishaFrozen,stepFrozenBankaiUpperBisha,bankaiSuperBishaFrozen,stepFrozenBankaiSuperBisha,bankaiFullFrozen,stepFrozenBankaiFullPlayer} from "./stock-ichigo-bankai-player.mjs";
import {isVerifiedOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {isVerifiedOriginalMode40ShuangjiPack} from "./original-mode40-shuangji-resources.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {isVerifiedOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {isVerifiedOriginalMode40JingyantinPack} from "./original-mode40-jingyantin-resources.mjs";
import {isVerifiedOriginalMode40ShihunjietongdaoPack} from "./original-mode40-shihunjietongdao-resources.mjs";
import {isOriginalIchigoAirUCombat} from "./stock-ichigo-air-u-media.mjs";
import {stepIchigoAirProjectiles} from "./local-ichigo-air-u.mjs";
import {isOriginalIchigoAirJ} from "./original-stock-ichigo-air-j.mjs";
import {isOriginalIchigoUpUCombat} from "./stock-ichigo-up-u-media.mjs";
import {stepIchigoUpProjectiles} from "./local-ichigo-up-u.mjs";
import {isOriginalIchigoDownUCombat} from "./stock-ichigo-down-u-media.mjs";
import {isOriginalIchigoUpJCombat} from "./stock-ichigo-up-j-media.mjs";
import {isOriginalIchigoDownJCombat} from "./stock-ichigo-down-j-media.mjs";
import {isVerifiedOriginalSecondJPack} from "./original-second-j-pack.mjs";
import {isOriginalIchigoThirdJ} from "./original-stock-ichigo-third-j.mjs";
import {isOriginalStockIchigoThrow2} from "./original-stock-ichigo-throw2.mjs";
import {isOriginalStockIchigoThrow} from "./original-stock-ichigo-throw.mjs";
import {isOriginalNarutoThrow1} from "./original-naruto-throw1.mjs";
// Native bounded Mode40 combat. No actor intros, ROUND/FIGHT, result
// settlement, CPU, or lethal-contact lane. Signed assists remain narrow; sequential coexistence is an experiment.
import {isVerifiedOriginalStockAirJumpFx} from "./original-stock-ground-jump-fx.mjs";
import {isVerifiedOriginalMode22IchigoGroundU} from "./original-mode22-ichigo-ground-u.mjs";
import {isVerifiedOriginalIchigoGroundUFloorMedia} from "./original-ichigo-ground-u-floor-media.mjs";
import {stepIchigoGroundProjectiles} from "./local-ichigo-ground-u.mjs";
import {isVerifiedOriginalMode40ZoulangPack} from "./original-mode40-zoulang-resources.mjs";
import {isVerifiedOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {XIANSHI_STAGE} from "./xianshi-stage.mjs";
import {isSasukeXzUpJ} from "./stock-sasuke-xz-up-j.mjs";
import {createLocalDuel,stepLocalDuel} from "./local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "./local-duel-actors.mjs";
import {stepStockGuardEnergyAnimation,ICHIGO_GUARD_PROFILE} from "./stock-guard.mjs";
import {findOriginalNarutoGuardCell} from "./original-naruto-guard-pack.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "./local-duel-contact.mjs";
import {stepBattleCamera,stepBattleCameraOne} from "./game-camera.mjs";
import * as narutoJ from "./stock-naruto-j.mjs";
import {isVerifiedStockBattleResources,ownsStockBattleLoadingReceipts} from "./stock-loading-fighter-executor.mjs";
import {createStockTrainingRestoreState,stepStockTrainingRestore} from "./stock-training-restore.mjs";
import {createTrainingKonLane,beginTrainingKonWall} from "./stock-training-kon-lane.mjs";
import {createTrainingGarraLane,beginTrainingGarraWall} from "./stock-training-garra-lane.mjs";
import {stepStockGroundDash,STOCK_GROUND_DASH,stepIchigoFloorDash,cancelIchigoFloorDash} from "./stock-ground-dash.mjs";
import {isVerifiedOriginalStockGroundDashArt,findOriginalStockGroundDashCell} from "./stock-ground-dash-art.mjs";
import {isVerifiedStockGroundDashFx} from "./stock-ground-dash-fx.mjs";

import {beginTrainingSaiWall,newTrainingSai,stepSaiVictim,stepSaiFall} from "./stock-training-sai-lane.mjs";
import {beginTrainingTentenWall,newTrainingTenten} from "./stock-training-tenten-lane.mjs";
import {newTrainingKenpachi,beginTrainingKenpachiWall} from "./stock-kenpachi-assist-clock.mjs";
import {newTrainingShishio,beginTrainingShishioWall,stepShishioAssistVictim} from "./stock-shishio-assist-clock.mjs";
import {newTrainingMinato,beginTrainingMinatoWall,stepTrainingMinatoVictim} from "./stock-minato-assist-clock.mjs";
import {newTrainingWhite2,beginTrainingWhite2Wall,stepTrainingWhite2Victim} from "./stock-white2-assist-clock.mjs";
import {newTrainingByakuya,beginTrainingByakuyaWall,stepByakuyaAssistVictim} from "./stock-byakuya-assist-clock.mjs";
import {newTrainingMadara,beginTrainingMadaraWall,stepMadaraAssistVictim} from "./stock-madara-assist-clock.mjs";
import {newTrainingNemu,beginTrainingNemuWall,stepNemuAssistVictim} from "./stock-nemu-assist-clock.mjs";
import {newTrainingTsuchikage,beginTrainingTsuchikageWall,stepTsuchikageAssistVictim} from "./stock-tsuchikage-assist-clock.mjs";
import {newTrainingKimimaro,beginTrainingKimimaroWall,stepKimimaroAssistVictim} from "./stock-kimimaro-assist-clock.mjs";
import {newTrainingJiraiya,beginTrainingJiraiyaWall,stepJiraiyaAssistVictim} from "./stock-jiraiya-assist-clock.mjs";
import {newTrainingSoifon,beginTrainingSoifonWall} from "./stock-soifon-assist-clock.mjs";
import {newTrainingRangiku,beginTrainingRangikuWall,stepRangikuAssistVictim,stepRangikuAssistFall} from "./stock-rangiku-assist-clock.mjs";
import {newTrainingYamamoto,beginTrainingYamamotoWall} from "./stock-yamamoto-assist-clock.mjs";
import {newTrainingPadipata,beginTrainingPadipataWall} from "./stock-padipata-assist-clock.mjs";
import {newTrainingTemari,beginTrainingTemariWall,stepTemariAssistVictim,stepTemariAssistFall} from "./stock-temari-assist-clock.mjs";
import {newTrainingYoruichi,beginTrainingYoruichiWall} from "./stock-yoruichi-assist-clock.mjs";
import {newTrainingHalibel,beginTrainingHalibelWall} from "./stock-halibel-assist-clock.mjs";
import {newTrainingHinata,beginTrainingHinataWall,stepHinataAssistVictim} from "./stock-hinata-assist-clock.mjs";
import {newTrainingIno,beginTrainingInoWall,stepInoAssistVictim} from "./stock-ino-assist-clock.mjs";
import {newTrainingStake,beginTrainingStakeWall,stepStakeAssistVictim} from "./stock-stake-assist-clock.mjs";
import {newTrainingYin,beginTrainingYinWall} from "./stock-yin-assist-clock.mjs";
import {newTrainingGrimmjow,beginTrainingGrimmjowWall,stepGrimmjowAssistVictim} from "./stock-grimmjow-assist-clock.mjs";
import {stepKenpachiGuardBreak} from "./stock-kenpachi-assist-contact.mjs";
import {stepShishioGuardBreak} from "./stock-shishio-assist-contact.mjs";
import {stepMinatoGuardBreak} from "./stock-minato-assist-contact.mjs";
import {stepWhite2GuardBreak} from "./stock-white2-assist-contact.mjs";
import {stepByakuyaGuardBreak} from "./stock-byakuya-assist-contact.mjs";
import {stepMadaraGuardBreak} from "./stock-madara-assist-contact.mjs";
import {stepNemuGuardBreak} from "./stock-nemu-assist-contact.mjs";
import {stepTsuchikageGuardBreak} from "./stock-tsuchikage-assist-contact.mjs";
import {stepKimimaroGuardBreak} from "./stock-kimimaro-assist-contact.mjs";
import {stepJiraiyaGuardBreak} from "./stock-jiraiya-assist-contact.mjs";
import {stepSoifonGuardBreak} from "./stock-soifon-assist-contact.mjs";
import {stepYamamotoGuardBreak} from "./stock-yamamoto-assist-contact.mjs";
import {stepPadipataGuardBreak} from "./stock-padipata-assist-contact.mjs";
import {stepYinGuardBreak} from "./stock-yin-assist-contact.mjs";
import {newTrainingYachiru,beginTrainingYachiruWall,stepYachiruAssistVictim} from "./stock-yachiru-assist-clock.mjs";
import {newTrainingUryuu,beginTrainingUryuuWall,stepUryuuAssistVictim} from "./stock-uryuu-assist-clock.mjs";
import {newTrainingOrihime,beginTrainingOrihimeWall} from "./stock-orihime-assist-clock.mjs";
import {newTrainingObito,beginTrainingObitoWall,stepObitoAssistVictim} from "./stock-obito-assist-clock.mjs";
import {newTrainingTsunate,beginTrainingTsunateWall} from "./stock-tsunate-assist-clock.mjs";
import {newTrainingItachiAssist,beginTrainingItachiAssistWall} from "./stock-itachi-assist-clock.mjs";
import {beginSuigetsuWall,newSuigetsu,stepSuigetsuVictim} from "./stock-suigetsu-clock.mjs";
import {beginShikamaruWall,newShikamaru,stepShikamaruVictim} from "./stock-shikamaru-clock.mjs";
import {toushirouWankaiFocus} from "./stock-training-toushirou-wankai.mjs";
import {createTrainingCandidateHooks,trainingCandidate,advanceTrainingSasukeCutIn} from "./stock-training-candidate-lane.mjs";
const freeze=Object.freeze;
const privateState=new WeakMap(),usedStates=new WeakSet(),usedBundles=new WeakSet(),konReceipts=new WeakMap(),garraReceipts=new WeakMap(),dashReceipts=new WeakMap();
const capabilities=freeze({
  p1:freeze(["walk","jump","ground-j1","ground-j2"]),
  p2:freeze(["walk","jump","ground-j1"]),
});
const hooks=freeze({stepActor:makeLocalStockStep({narutoJ,capabilities}),pushBodies:pushLocalStockBodies,
  resolveContacts:resolveLocalStockContacts,trackQi:true,allowOrdinaryGroundKo:false});
const candidateCapabilities=freeze({...capabilities,p1:freeze(["walk","jump","ground-j1"])});
const didalaCapabilities=freeze({...candidateCapabilities,p2:freeze([...candidateCapabilities.p2,"ground-dash"])});
const groundUCapabilities=freeze({...capabilities,p1:freeze([...capabilities.p1,"ichigo-ground-u"])});
const groundUHooks=freeze({...hooks,stepActor:makeLocalStockStep({narutoJ,capabilities:groundUCapabilities}),
  stepGroundProjectiles:(...args)=>stepIchigoGroundProjectiles(...args,{mainFloor:true})});
const groundUMap=r=>r.map.stage===XIANSHI_STAGE||isVerifiedOriginalMode40SenlinPack(r.map)||isVerifiedOriginalMode40MuyecunPack(r.map)||isVerifiedOriginalMode40LiuhunjiePack(r.map)||isVerifiedOriginalMode40JianchangPack(r.map);
const extraAirMap=r=>isVerifiedOriginalMode40ZoulangPack(r.map)||isVerifiedOriginalMode40ShihunjietongdaoPack(r.map)||isVerifiedOriginalMode40JingyantinPack(r.map)||isVerifiedOriginalMode40WenquanPack(r.map)||isVerifiedOriginalMode40YuzhibocunPack(r.map)||isVerifiedOriginalMode40WuyingcunPack(r.map)||isVerifiedOriginalMode40ShuangjiPack(r.map)||isVerifiedOriginalMode40PubuPack(r.map)||isVerifiedOriginalMode40LoudingPack(r.map);
const hasTrainingIchigoGroundUMedia=resources=>isVerifiedStockBattleResources(resources)&&resources.mode===40&&!resources.sai&&!resources.tenten&&!resources.shikamaru&&!resources.suigetsu&&!resources.itachi&&!resources.tsunate&&!resources.obito&&!resources.orihime&&!resources.uryuu&&!resources.yachiru&&!resources.kenpachi&&!resources.byakuya&&!resources.white2&&!resources.minato&&!resources.shishio&&!resources.madara&&!resources.nemu&&!resources.tsuchikage&&!resources.kimimaro&&!resources.jiraiya&&!resources.soifon&&!resources.rangiku&&!resources.yamamoto&&!resources.padipata&&!resources.temari&&!resources.yoruichi&&!resources.halibel&&!resources.hinata&&!resources.ino&&!resources.stake&&!resources.yin&&!resources.grimmjow&&!trainingCandidate(resources)&&isVerifiedOriginalMode22IchigoGroundU(resources.p1.ichigoGroundU)&&
  isVerifiedOriginalIchigoGroundUFloorMedia(resources.p1.ichigoGroundU.floor);
export const hasTrainingIchigoGroundU=r=>hasTrainingIchigoGroundUMedia(r)&&groundUMap(r);
export const hasTrainingIchigoThirdJ=r=>isVerifiedStockBattleResources(r)&&r.mode===40&&r.map.stage===XIANSHI_STAGE&&!trainingCandidate(r)&&
  isVerifiedOriginalSecondJPack(r.p1?.chain)&&!r.sai&&!r.tenten&&!r.shikamaru&&!r.suigetsu&&!r.itachi&&!r.tsunate&&!r.obito&&!r.orihime&&!r.uryuu&&!r.yachiru&&!r.kenpachi&&!r.byakuya&&!r.white2&&!r.minato&&!r.shishio&&!r.madara&&!r.nemu&&!r.tsuchikage&&!r.kimimaro&&!r.jiraiya&&!r.soifon&&!r.rangiku&&!r.yamamoto&&!r.padipata&&!r.temari&&!r.yoruichi&&!r.halibel&&!r.hinata&&!r.ino&&!r.stake&&!r.yin&&!r.grimmjow;
export const hasTrainingIchigoAirActions=r=>hasTrainingIchigoThirdJ(r)||hasTrainingIchigoGroundUMedia(r)&&(groundUMap(r)||extraAirMap(r))&&isVerifiedOriginalSecondJPack(r.p1?.chain);
export const hasTrainingIchigoAirU=r=>hasTrainingIchigoAirActions(r)&&hasTrainingIchigoGroundUMedia(r);
export const hasTrainingIchigoThrow=r=>isVerifiedStockBattleResources(r)&&r.mode===40&&r.map.stage===XIANSHI_STAGE&&!r.sai&&!r.tenten&&!r.shikamaru&&!r.suigetsu&&!r.itachi&&!r.tsunate&&!r.obito&&!r.orihime&&!r.uryuu&&!r.yachiru&&!r.kenpachi&&!r.byakuya&&!r.white2&&!r.minato&&!r.shishio&&!r.madara&&!r.nemu&&!r.tsuchikage&&!r.kimimaro&&!r.jiraiya&&!r.soifon&&!r.rangiku&&!r.yamamoto&&!r.padipata&&!r.temari&&!r.yoruichi&&!r.halibel&&!r.hinata&&!r.ino&&!r.stake&&!r.yin&&!r.grimmjow&&!trainingCandidate(r)&&isOriginalStockIchigoThrow(r.p1.ichigoThrow);
export const hasTrainingNarutoThrow1=r=>hasTrainingIchigoThrow(r)&&isOriginalNarutoThrow1(r.p2.narutoThrow1)&&!!r.p2.narutoThrow1.hurtVoice;
export const hasTrainingIchigoThrow2=r=>hasTrainingIchigoThrow(r)&&hasTrainingIchigoGroundU(r)&&isOriginalStockIchigoThrow2(r.p1.ichigoThrow2);
const dashCapabilities=freeze({
  1:freeze({...capabilities,p1:freeze([...capabilities.p1,"ground-dash"])}),
  2:freeze({...capabilities,p2:freeze([...capabilities.p2,"ground-dash"])}),
});
const legalDashSeat=seat=>seat===1||seat===2;
const fighterAtSeat=seat=>seat===1?"ichigo":"naruto";
const validDashPack=(pack,seat)=>{
  if(!isVerifiedOriginalStockGroundDashArt(pack))return false;
  const fighter=fighterAtSeat(seat),profile=STOCK_GROUND_DASH[fighter];
  for(let frame=profile.entry;frame<profile.idle;frame++){
    if(!findOriginalStockGroundDashCell(pack,fighter,frame))return false;
  }
  return true;
};
const guardCapabilities=freeze({...capabilities,p2:freeze([...capabilities.p2,"guard"])});
const groundUGuardCapabilities=freeze({...groundUCapabilities,p2:guardCapabilities.p2});
function withGuard(base,capabilities){
  const guardStep=makeLocalStockStep({narutoJ,capabilities});
  return freeze({...base,stepActor(actor,opponent,input,context){
    const next=guardStep(actor,opponent,input,context);
    // Native guard's own animator already spent the energy callback. Keep
    // this branch's real cooldown after release without advancing it twice.
    if(actor.slot!=="p2"||!context.animation||actor.active==="guard"||next.active==="guard")return next;
    const actionState=next.active==="move"&&actor.active!=="move"?actor.actionState:next.actionState;
    const e=stepStockGuardEnergyAnimation({...next,actionState});
    return e.energy===next.energy&&e.energyCooldown===next.energyCooldown&&e.energyOverLoad===next.energyOverLoad?next:
      {...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }});
}
const guardHooks=withGuard(hooks,guardCapabilities),groundUGuardHooks=withGuard(groundUHooks,groundUGuardCapabilities);
const none=freeze([]);
const sequentialPolicy="sequential-drained-experiment",twoSeats=freeze([1,2]);
const busyActor=a=>a?.active===true||a?.visible===true||a?.cinematic===true;
const konBusy=k=>busyActor(k.actor)||k.visualEffects.length>0||k.powerEffects.length>0||k.buff?.finished===false;
const garraBusy=g=>busyActor(g.actor)||busyActor(g.child)||g.visualEffects.length>0||
  g.shines.length>0||g.shake!==null||g.stageShiftY!==0;
const conflictingOptions=(kon,garra,sequential,guard,dash=null,airOnly=false)=>(kon===true&&garra===true)||
  (sequential===true&&(kon===true||garra===true))||(guard===true&&(garra===true||sequential===true))||
  (airOnly?dash!==2||guard!==true||garra===true||sequential===true:
    dash!==null&&(!legalDashSeat(dash)||kon===true||garra===true||sequential===true||guard===true));
const admission=(reservationSeat=null,deniedSeats=none)=>freeze({
  policy:sequentialPolicy,availability:twoSeats,reservationSeat,deniedSeats:freeze(deniedSeats),
});
const anchor=actor=>({x:actor.renderX??actor.x,y:actor.renderY??actor.y});
const stats=({p1,p2})=>{
  const seat=a=>freeze({hp:a.hp,hpMax:a.hpMax,actionState:a.actionState,qi:a.qi,fzqi:a.fzqi});
  return freeze({p1:seat(p1),p2:seat(p2)});
};
const makeActor=(id,position)=>({...createLocalStockActor(id,position),hpMax:1000,qi:0,fzqi:100});

function install(battle,patches){
  let {p1,p2}=battle;
  for(const change of patches){
    if(change.seat==="p1")p1={...p1,[change.key]:change.after};
    else p2={...p2,[change.key]:change.after};
  }
  return p1===battle.p1&&p2===battle.p2?battle:{...battle,p1,p2};
}

function seal(raw,restore,resources,{kon=null,garra=null,sai=null,tenten=null,shikamaru=null,suigetsu=null,itachi=null,tsunate=null,obito=null,orihime=null,uryuu=null,yachiru=null,kenpachi=null,byakuya=null,white2=null,minato=null,shishio=null,madara=null,nemu=null,tsuchikage=null,kimimaro=null,jiraiya=null,soifon=null,rangiku=null,yamamoto=null,padipata=null,temari=null,yoruichi=null,halibel=null,hinata=null,ino=null,stake=null,yin=null,grimmjow=null}={},effectRandom,sequential=false,
  {manuallyPaused=false,resumingHitstop=false,allowNarutoGuard=false,groundDashSeat=null,allowGroundDashCross=false,airDashOnly=false,dashPack=null,dashFxPack=null,dash=null,ichigoDash=null,narutoJumpPack=null,ichigoJ3=null,ichigoDownJ=null,ichigoUpJ=null,ichigoDownU=null,ichigoUpU=null,ichigoAirJ=null,ichigoAirU=null}={}){
  const snapshot=freeze(raw.clock.snapshot());
  const battle=freeze({...raw,clock:freeze({snapshot:()=>snapshot}),
    p1:freeze(raw.p1),p2:freeze(raw.p2),camera:freeze({...raw.camera,
      rect:freeze(raw.camera.rect),targetRect:freeze(raw.camera.targetRect)})});
  const state=freeze({mode:40,verified:resources!==null,capabilities:trainingCandidate(resources)?.id==="didala"?didalaCapabilities:trainingCandidate(resources)?candidateCapabilities:allowNarutoGuard?(hasTrainingIchigoGroundU(resources)?groundUGuardCapabilities:guardCapabilities):dashCapabilities[groundDashSeat]??
    (hasTrainingIchigoGroundU(resources)?groundUCapabilities:capabilities),allowNarutoGuard,narutoAirJump:!!narutoJumpPack,groundDashSeat,allowGroundDashCross,airDashOnly,dash,...(ichigoDash?{ichigoDash}:{}),battle,restore,kon,garra,...(sai?{sai}:{}),...(tenten?{tenten}:{}),...(shikamaru?{shikamaru}:{}),...(suigetsu?{suigetsu}:{}),...(itachi?{itachi}:{}),...(tsunate?{tsunate}:{}),...(obito?{obito}:{}),...(orihime?{orihime}:{}),...(uryuu?{uryuu}:{}),...(yachiru?{yachiru}:{}),...(kenpachi?{kenpachi}:{}),...(byakuya?{byakuya}:{}),...(white2?{white2}:{}),...(minato?{minato}:{}),...(shishio?{shishio}:{}),...(madara?{madara}:{}),...(nemu?{nemu}:{}),...(tsuchikage?{tsuchikage}:{}),...(kimimaro?{kimimaro}:{}),...(jiraiya?{jiraiya}:{}),...(soifon?{soifon}:{}),...(rangiku?{rangiku}:{}),...(yamamoto?{yamamoto}:{}),...(padipata?{padipata}:{}),...(temari?{temari}:{}),...(yoruichi?{yoruichi}:{}),...(halibel?{halibel}:{}),...(hinata?{hinata}:{}),...(ino?{ino}:{}),...(stake?{stake}:{}),...(yin?{yin}:{}),...(grimmjow?{grimmjow}:{}),manuallyPaused,resumingHitstop,...(sequential?{assistPolicy:sequentialPolicy}:{})});
  privateState.set(state,{raw,resources,effectRandom,dashPack,dashFxPack,narutoJumpPack,ichigoJ3,ichigoDownJ,ichigoUpJ,ichigoDownU,ichigoUpU,ichigoAirJ,ichigoAirU});
  return state;
}

export function isStockTrainingWorldState(state){
  const owner=privateState.get(state);
  return !!owner&&isVerifiedStockBattleResources(owner.resources)&&
    (state.groundDashSeat===null||isVerifiedOriginalStockGroundDashArt(owner.dashPack))&&(!state.airDashOnly||isVerifiedStockGroundDashFx(owner.dashFxPack))&&(!state.narutoAirJump||isVerifiedOriginalStockAirJumpFx(owner.narutoJumpPack))&&(!owner.ichigoJ3||isOriginalIchigoThirdJ(owner.ichigoJ3))&&(!owner.ichigoDownJ||isOriginalIchigoDownJCombat(owner.ichigoDownJ))&&(!owner.ichigoUpJ||isOriginalIchigoUpJCombat(owner.ichigoUpJ))&&(!owner.ichigoDownU||isOriginalIchigoDownUCombat(owner.ichigoDownU))&&(!owner.ichigoUpU||isOriginalIchigoUpUCombat(owner.ichigoUpU))&&(!owner.ichigoAirJ||isOriginalIchigoAirJ(owner.ichigoAirJ))&&(!owner.ichigoAirU||isOriginalIchigoAirUCombat(owner.ichigoAirU));
}

export function isStockTrainingKonReceipt(receipt,resources){
  const owner=konReceipts.get(receipt);
  return isVerifiedStockBattleResources(owner)&&(resources===undefined||resources===owner);
}

export function isStockTrainingGarraReceipt(receipt,resources){
  const owner=garraReceipts.get(receipt);
  return isVerifiedStockBattleResources(owner)&&(resources===undefined||resources===owner);
}

export function isStockTrainingGroundDashReceipt(receipt,resources,dashPack){
  const owner=dashReceipts.get(receipt);
  return !!owner&&isVerifiedStockBattleResources(owner.resources)&&
    isVerifiedOriginalStockGroundDashArt(owner.dashPack)&&
    (resources===undefined||resources===owner.resources)&&(dashPack===undefined||dashPack===owner.dashPack);
}
function signedDash(evidence,resources,dashPack){
  if(evidence&&resources&&dashPack)dashReceipts.set(evidence,{resources,dashPack});
  return evidence;
}

function signed(map,evidence,resources){
  if(resources)map.set(evidence,resources);
  return evidence;
}
function start(resources,{allowKon,allowGarra,allowSequentialAssists,allowNarutoGuard,allowIndependentAssists,
  groundDashSeat=null,allowGroundDashCross=false,airDashOnly=false,allowIchigoAirDash=false,dashPack=null,dashFxPack=null,narutoJumpPack=null,ichigoJ3=null,ichigoDownJ=null,ichigoUpJ=null,ichigoDownU=null,ichigoUpU=null,ichigoAirJ=null,ichigoAirU=null,effectRandom=Math.random}){
  const guard=allowNarutoGuard===true;
  const createActor=(id,position)=>{
    const a=makeActor(trainingCandidate(resources)&&position.slot==="p2"?trainingCandidate(resources).id:id,position);
    return (position.slot===`p${guard?2:groundDashSeat}`||allowIchigoAirDash&&position.slot==="p1")?{...a,energyMax:100,energyCooldown:0,energyOverLoad:false}:a;
  };
  const fresh=createLocalDuel({createActor,fightTime:-1,mode:40,stage:resources?.map.stage});
  const restore=createStockTrainingRestoreState(stats(fresh));
  const sequential=allowSequentialAssists===true;
  const kon=sequential||allowIndependentAssists===true||allowKon===true?createTrainingKonLane():null;
  const garra=sequential||allowIndependentAssists===true||allowGarra===true?createTrainingGarraLane():null;
  const dash=groundDashSeat===null?null:freeze({seat:groundDashSeat,fighter:fighterAtSeat(groundDashSeat),
    frame:null,phase:"waiting",events:none});
  const ichigoDash=allowIchigoAirDash?freeze({seat:1,fighter:"ichigo",frame:null,phase:"waiting",events:none}):null;
  const state=seal(install(fresh,restore.receipt.patches),restore.state,resources,{kon,garra,sai:resources?.sai?newTrainingSai():null,tenten:resources?.tenten?newTrainingTenten():null,shikamaru:resources?.shikamaru?newShikamaru():null,suigetsu:resources?.suigetsu?newSuigetsu():null,itachi:resources?.itachi?newTrainingItachiAssist():null,tsunate:resources?.tsunate?newTrainingTsunate():null,obito:resources?.obito?newTrainingObito():null,orihime:resources?.orihime?newTrainingOrihime():null,uryuu:resources?.uryuu?newTrainingUryuu():null,yachiru:resources?.yachiru?newTrainingYachiru():null,kenpachi:resources?.kenpachi?newTrainingKenpachi():null,byakuya:resources?.byakuya?newTrainingByakuya():null,white2:resources?.white2?newTrainingWhite2():null,minato:resources?.minato?newTrainingMinato():null,shishio:resources?.shishio?newTrainingShishio():null,madara:resources?.madara?newTrainingMadara():null,nemu:resources?.nemu?newTrainingNemu():null,tsuchikage:resources?.tsuchikage?newTrainingTsuchikage():null,kimimaro:resources?.kimimaro?newTrainingKimimaro():null,jiraiya:resources?.jiraiya?newTrainingJiraiya():null,soifon:resources?.soifon?newTrainingSoifon():null,rangiku:resources?.rangiku?newTrainingRangiku():null,yamamoto:resources?.yamamoto?newTrainingYamamoto():null,padipata:resources?.padipata?newTrainingPadipata():null,temari:resources?.temari?newTrainingTemari():null,yoruichi:resources?.yoruichi?newTrainingYoruichi():null,halibel:resources?.halibel?newTrainingHalibel():null,hinata:resources?.hinata?newTrainingHinata():null,ino:resources?.ino?newTrainingIno():null,stake:resources?.stake?newTrainingStake():null,yin:resources?.yin?newTrainingYin():null,grimmjow:resources?.grimmjow?newTrainingGrimmjow():null},effectRandom,sequential,
    {allowNarutoGuard:guard,groundDashSeat,allowGroundDashCross,airDashOnly,dashPack,dashFxPack,dash,ichigoDash,narutoJumpPack,ichigoJ3,ichigoDownJ,ichigoUpJ,ichigoDownU,ichigoUpU,ichigoAirJ,ichigoAirU});
  const konEvidence=kon?signed(konReceipts,beginTrainingKonWall(kon).finish(state.battle.p1).evidence,resources):null;
  const garraEvidence=garra?signed(garraReceipts,beginTrainingGarraWall(garra).finish().evidence,resources):null;
  return freeze({state,receipt:freeze({kind:"training-initialize",verified:state.verified,
    worldRan:false,hudRan:false,hudBefore:stats(state.battle),restore:restore.receipt,contacts:none,
    kon:konEvidence,garra:garraEvidence,dash:signedDash(dash,resources,dashPack),...(ichigoDash?{ichigoDash:signedDash(ichigoDash,resources,dashPack)}:{}),...(sequential?{assistAdmission:admission()}:{})})});
}

/** Requires six signed assets from the original Mode40 loading owner. */
export function createStockTrainingWorld({resources,loadingReceipts,allowKon=false,allowGarra=false,allowSequentialAssists=false,allowIndependentAssists=false,allowNarutoGuard=false,groundDashSeat=null,allowGroundDashCross=false,airDashOnly=false,allowIchigoAirDash=false,dashPack=null,dashFxPack=null,narutoJumpPack=null,ichigoJ3=null,ichigoDownJ=null,ichigoUpJ=null,ichigoDownU=null,ichigoUpU=null,ichigoAirJ=null,ichigoAirU=null}={}){
  if(typeof allowIndependentAssists!=="boolean"||allowIndependentAssists&&(allowKon||allowGarra||allowSequentialAssists||!isVerifiedStockBattleResources(resources)||trainingCandidate(resources)||
     resources?.map?.stage!==XIANSHI_STAGE||!resources.kon||!resources.garra))return null;
  if(typeof allowIchigoAirDash!=="boolean"||typeof airDashOnly!=="boolean"||typeof allowGroundDashCross!=="boolean"||(allowGroundDashCross&&(groundDashSeat!==2||airDashOnly))||conflictingOptions(allowKon,allowGarra,allowSequentialAssists,allowNarutoGuard,groundDashSeat,airDashOnly)||!isVerifiedStockBattleResources(resources)||resources.mode!==40||usedBundles.has(resources)||
     !ownsStockBattleLoadingReceipts(resources,loadingReceipts)||
     ((resources.p2.candidate||resources.p2.stageTwo)&&!trainingCandidate(resources))||
     (trainingCandidate(resources)&&(!createTrainingCandidateHooks(trainingCandidate(resources))||allowKon||allowGarra&&!trainingCandidate(resources).energyBurst&&!trainingCandidate(resources).narutoReplacement||allowSequentialAssists||allowNarutoGuard||groundDashSeat!==null||narutoJumpPack!==null&&!trainingCandidate(resources).renjiAir&&!(trainingCandidate(resources).id==="chad"&&isOriginalChadAir(trainingCandidate(resources).chadAir))))||
     (airDashOnly&&(resources.map.stage!==XIANSHI_STAGE||!isVerifiedStockGroundDashFx(dashFxPack)||!isVerifiedOriginalStockAirJumpFx(narutoJumpPack)))||
     (allowNarutoGuard===true&&![1015,1016,1017,1018,1021].every(frame=>findOriginalNarutoGuardCell(resources.p2.guard,frame)))||
     (groundDashSeat!==null&&!validDashPack(dashPack,groundDashSeat))||(narutoJumpPack!==null&&!isVerifiedOriginalStockAirJumpFx(narutoJumpPack)))return null;
  if(allowIchigoAirDash&&(!airDashOnly||groundDashSeat!==2||!hasTrainingIchigoThirdJ(resources)||!validDashPack(dashPack,1)))return null;
  if(ichigoJ3&&!isOriginalIchigoThirdJ(ichigoJ3))return null;
  const admittedThirdJ=ichigoJ3&&hasTrainingIchigoThirdJ(resources)?ichigoJ3:null;
  if(ichigoDownJ&&!isOriginalIchigoDownJCombat(ichigoDownJ))return null;
  const admittedDownJ=ichigoDownJ&&hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?ichigoDownJ:null;
  if(ichigoUpJ&&!isOriginalIchigoUpJCombat(ichigoUpJ))return null;
  const admittedUpJ=ichigoUpJ&&hasTrainingIchigoThirdJ(resources)?ichigoUpJ:null;
  if(ichigoDownU&&!isOriginalIchigoDownUCombat(ichigoDownU))return null;
  const admittedDownU=ichigoDownU&&hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?ichigoDownU:null;
  if(ichigoUpU&&!isOriginalIchigoUpUCombat(ichigoUpU))return null;
  const admittedUpU=ichigoUpU&&hasTrainingIchigoThirdJ(resources)&&hasTrainingIchigoGroundU(resources)?ichigoUpU:null;
  if(ichigoAirJ&&!isOriginalIchigoAirJ(ichigoAirJ))return null;
  const admittedAirJ=ichigoAirJ&&hasTrainingIchigoAirActions(resources)&&narutoJumpPack?ichigoAirJ:null;
  if(ichigoAirU&&!isOriginalIchigoAirUCombat(ichigoAirU))return null;
  const admittedAirU=ichigoAirU&&hasTrainingIchigoAirU(resources)&&narutoJumpPack?ichigoAirU:null;
  const opened=start(resources,{allowKon,allowGarra,allowSequentialAssists,allowNarutoGuard,allowIndependentAssists,groundDashSeat,allowGroundDashCross,airDashOnly,allowIchigoAirDash,dashPack,dashFxPack,narutoJumpPack,ichigoJ3:admittedThirdJ,ichigoDownJ:admittedDownJ,ichigoUpJ:admittedUpJ,ichigoDownU:admittedDownU,ichigoUpU:admittedUpU,ichigoAirJ:admittedAirJ,ichigoAirU:admittedAirU});
  usedBundles.add(resources);
  return opened;
}

/** Deterministic source-kernel fixture. It cannot produce a verified live
 * state, borrow a resource owner, or admit a browser battle. */
export function createUnverifiedStockTrainingSimulation({allowKon=false,allowGarra=false,allowSequentialAssists=false,allowIndependentAssists=false,allowNarutoGuard=false,groundDashSeat=null,allowGroundDashCross=false,airDashOnly=false,effectRandom}={}){
  if(typeof allowIndependentAssists!=="boolean"||allowIndependentAssists&&(allowKon||allowGarra||allowSequentialAssists))throw new TypeError("Conflicting assistance policies");
  if(typeof airDashOnly!=="boolean"||typeof allowGroundDashCross!=="boolean"||(allowGroundDashCross&&(groundDashSeat!==2||airDashOnly))||conflictingOptions(allowKon,allowGarra,allowSequentialAssists,allowNarutoGuard,groundDashSeat,airDashOnly))
    throw new TypeError("Incompatible Mode40 action scopes");
  if(effectRandom!==undefined&&typeof effectRandom!=="function")throw new TypeError("Expected fixture randomness source");
  return start(null,{allowKon,allowGarra,allowSequentialAssists,allowNarutoGuard,allowIndependentAssists,groundDashSeat,allowGroundDashCross,airDashOnly,effectRandom});
}

/** One GameCtrl outer callback, including a skipped manual-pause wall. */
import {beginStockSingleFocus,stepStockSingleFocus} from "./stock-settlement-stage.mjs";
import {isIkkakuSuperBisha} from "./stock-ikkaku-super-bisha.mjs";
import {isIchigoSuperBishaAction} from "./stock-ichigo-super-bisha.mjs";
import {wrapFirstIchigoBurstWorld} from "./stock-ichigo-first-burst.mjs";
import {wrapIchigoGroundBishaWorld,ichigoBishaFrozen,stepFrozenIchigoBisha} from "./local-ichigo-ground-bisha.mjs";
export function stepStockTrainingWorld(prior,inputs=none,{paused=false,flags,effectAnimation,resumeHitstop=false,ichigoBishaPack=null,ichigoUpperPack=null,ichigoSuperPack=null,bankaiPack=null,halfFormPack=null,ichigoOwnGuardPack=null}={}){
  const owner=privateState.get(prior);
  if(!owner||usedStates.has(prior)||(owner.resources&&(!isVerifiedStockBattleResources(owner.resources)||
    (prior.groundDashSeat!==null&&!isVerifiedOriginalStockGroundDashArt(owner.dashPack))||
    (prior.airDashOnly&&!isVerifiedStockGroundDashFx(owner.dashFxPack))||
    (prior.narutoAirJump&&!isVerifiedOriginalStockAirJumpFx(owner.narutoJumpPack)))))
    throw new TypeError("Expected latest live Mode40 world owner");
  if(!Array.isArray(inputs))throw new TypeError("Expected two ordered human input seats");
  let before=owner.raw;
  const hudBefore=stats(before);
  const manuallyPaused=paused===true;
  const sampled=inputs.slice(0,2).map(sample=>{
    const fields=["left","right","up","down","jump","attack","assist","dash","skill",...((ichigoBishaPack||trainingCandidate(owner.resources)?.konanBisha||isOriginalKenshinNeutralBisha(trainingCandidate(owner.resources)?.kenshinBisha)||trainingCandidate(owner.resources)?.byakuyaAirBisha||trainingCandidate(owner.resources)?.zyGroundBisha||trainingCandidate(owner.resources)?.renjiBisha||trainingCandidate(owner.resources)?.chadNeutralBisha||trainingCandidate(owner.resources)?.kenpachiNeutralBisha||trainingCandidate(owner.resources)?.uryuuGroundBisha||trainingCandidate(owner.resources)?.ulquiorraNeutralBisha||trainingCandidate(owner.resources)?.zeroUpperBisha||trainingCandidate(owner.resources)?.neixuBisha||trainingCandidate(owner.resources)?.bisha||trainingCandidate(owner.resources)?.xzAirBisha||trainingCandidate(owner.resources)?.xzGroundBisha||trainingCandidate(owner.resources)?.xzUpperBisha||trainingCandidate(owner.resources)?.xzSuperBisha||trainingCandidate(owner.resources)?.didalaBisha||trainingCandidate(owner.resources)?.karinNeutralBisha||trainingCandidate(owner.resources)?.ikkakuGroundBisha||trainingCandidate(owner.resources)?.yinBisha||isOriginalToushirouNeutralBisha(trainingCandidate(owner.resources)?.toushirouBisha))?["super"]:[])];
    return freeze(Object.fromEntries(fields.map(key=>[key,sample?.[key]===true])));
  });
  // Source mode2 listenKeys clocks superSkill on every main wall even when another fighter is frozen. Only the signed Kenshin owner receives this input receipt.
  if(isOriginalKenshinNeutralBisha(trainingCandidate(owner.resources)?.kenshinBisha))before={...before,p2:{...before.p2,kenshinBishaButton:sampleStockThrowButton(before.p2.kenshinBishaButton,sampled[1]?.super,{wall:before.outerTick+1})}};
  if(trainingCandidate(owner.resources)?.konanBisha)before={...before,p2:{...before.p2,
   konanBishaButton:sampleStockThrowButton(before.p2.konanBishaButton,sampled[1]?.super,{wall:before.outerTick+1})}};
  // The existing duel clock is mutable and private. Each state can spend it
  // once so a stale snapshot cannot rewind the 60/30 divider.
  usedStates.add(prior);
  const sequential=prior.assistPolicy===sequentialPolicy;
  const {groundDashSeat,allowGroundDashCross,airDashOnly}=prior;
  const baseHooks=prior.capabilities===groundUCapabilities?groundUHooks:hooks;
  const ordinaryHooks=prior.allowNarutoGuard?(prior.capabilities===groundUGuardCapabilities?groundUGuardHooks:guardHooks):baseHooks;
  const dashBase=airDashOnly?ordinaryHooks:hooks;
  let dash=prior.dash?freeze({...prior.dash,events:none,...(allowGroundDashCross?{bodyPair:null,wallStep:null}:{})}):null;
  let ichigoDash=prior.ichigoDash?freeze({...prior.ichigoDash,events:none}):null;
  const dashSlot=`p${groundDashSeat}`;
  let dashWall=groundDashSeat!==null&&before[dashSlot].active==="dash";
  const partnerHeld=groundDashSeat!==null&&Object.values(sampled[2-groundDashSeat]??{}).some(Boolean);
  // Both actors must settle before entry. The birth-only lane then reserves
  // its partner; the close-pass lane accepts their walk and grounded J.
  const dashHooks=groundDashSeat!==null?{...dashBase,
    ...(allowGroundDashCross?{pushBodies(p1,p2){
      return pushLocalStockBodies(p1,p2,dashWall?{onBodyPair(bodyPair){dash=freeze({...dash,bodyPair});}}:undefined);
    }}:{}),
    stepActor(actor,opponent,input,context){
    if(actor.slot!==dashSlot){
      // The close-pass lane admits ordinary approach and J, not partner specials.
      const partnerInput=dashWall&&!airDashOnly?(allowGroundDashCross?{left:input.left,right:input.right,attack:input.attack}:{}):input;
      if(ichigoDash&&actor.slot==="p1"){
        if(actor.dashUsed&&!partnerInput.dash)actor={...actor,dashUsed:false};
        const ground=!actor.inAir&&!actor.airDash&&prior.kon?.buff?.finished!==false?stepIchigoFloorDash(owner.dashPack,actor,partnerInput,context):null;
        if(ground){ichigoDash=ground.dash;return {...ground.actor,ichigoDashRecovery:true};}
        // renderAirAction polls attackAIR/skillAIR before dash; doAction
        // clears the later dash grant. A held U+L must not pay dash stamina.
        const skillFirst=actor.active!=="dash"&&context.ichigoAirU===true&&partnerInput.skill&&!partnerInput.attack;
        const d=!skillFirst&&(actor.active==="dash"||prior.kon?.buff?.finished!==false)?stepStockGroundDash(actor,opponent,partnerInput,context,{seat:1,airOnly:true}):null;
        if(d){ichigoDash=d.dash;return {...d.actor,ichigoDashRecovery:true};}
        const next=dashBase.stepActor(actor,opponent,partnerInput,context);
        if(!context.animation||!actor.ichigoDashRecovery||actor.downJEnergyRecovery||context.ichigoOwnGuard&&next.guardProfile===ICHIGO_GUARD_PROFILE)return next;
        const e=stepStockGuardEnergyAnimation({...next,actionState:next.active==="move"?actor.actionState:next.actionState});
        return {...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad,ichigoDashRecovery:e.energyCooldown>0||e.energy<e.energyMax};
      }
      return dashBase.stepActor(actor,opponent,partnerInput,context);
    }
    if(actor.dashUsed&&!input.dash)actor={...actor,dashUsed:false};
    const d=(airDashOnly||dashWall||!partnerHeld)?stepStockGroundDash(actor,opponent,input,context,{seat:groundDashSeat,cross:allowGroundDashCross,airOnly:airDashOnly}):null;
    if(d){
      dash=d.dash;dashWall=true;
      return d.actor;
    }
    const next=dashBase.stepActor(actor,opponent,input,context);
    if(airDashOnly||!context.animation)return next;
    const actionState=next.active==="move"&&actor.active!=="move"?actor.actionState:next.actionState;
    const e=stepStockGuardEnergyAnimation({...next,actionState});
    return {...next,energy:e.energy,energyCooldown:e.energyCooldown,energyOverLoad:e.energyOverLoad};
  }}:null;
  const candidateHooks=trainingCandidate(owner.resources)?createTrainingCandidateHooks(trainingCandidate(owner.resources)):null;
  const activeHooks=candidateHooks??dashHooks??ordinaryHooks;
  // A caller only asserts the original manual resume cue; the owner proves
  // the immediately previous stopped wall and the real residual hitstop.
  // Assist cinematics/hits are deliberately excluded from this admission.
  const hitstopScoped=!prior.kon&&!prior.garra&&!prior.shikamaru&&!prior.suigetsu&&!prior.itachi&&!prior.tsunate&&!prior.obito&&!prior.orihime&&!prior.uryuu&&!prior.yachiru&&!prior.kenpachi&&!prior.byakuya&&!prior.white2&&!prior.minato&&!prior.shishio&&!prior.madara&&!prior.nemu&&!prior.tsuchikage&&!prior.kimimaro&&!prior.jiraiya&&!prior.soifon&&!prior.rangiku&&!prior.yamamoto&&!prior.padipata&&!prior.temari&&!prior.yoruichi&&!prior.halibel&&!prior.hinata&&!prior.ino&&!prior.stake&&!prior.yin&&!prior.grimmjow&&!sequential;
  const authorized=hitstopScoped&&!manuallyPaused&&resumeHitstop===true&&
    prior.manuallyPaused===true&&before.freeze>0;
  const continuing=hitstopScoped&&!manuallyPaused&&before.freeze>0&&
    (authorized||prior.resumingHitstop===true);
  let restarted=false;
  const effect={paused:manuallyPaused,effectAnimation:effectAnimation??((before.outerTick+1)%2===0)};
  const ghost=!manuallyPaused&&owner.resources&&prior.ichigoDash&&!trainingCandidate(owner.resources)&&before.freeze===0?
    stepFirstGhost(before.p1,before.p2,sampled[0]??{},{
      stage:before.stage,camera:before.camera,animation:effect.effectAnimation,world:before.tick,
      canStart:!prior.kon?.actor?.cinematic&&!prior.garra?.actor?.cinematic}):null;
  const candidateGhostRole=trainingCandidate(owner.resources);
  const candidateGhostStep=candidateGhostRole?.kenshinAir?stepKenshinGhost:candidateGhostRole?.id==="neji"?stepNejiAirGhost:candidateGhostRole?.id==="konan"?stepKonanAirGhost:null;
  const candidateGhost=!manuallyPaused&&before.freeze===0&&candidateGhostStep?
    candidateGhostStep(before.p2,before.p1,sampled[1]??{},{mode:40,stage:before.stage,camera:before.camera,
      animation:effect.effectAnimation,world:before.tick,canStart:!prior.kon?.actor?.cinematic&&!prior.garra?.actor?.cinematic},candidateGhostRole):null;
  // EffectCtrl still animates ordinary visual effects while GameCtrl freezes non-caster sprites.
  // Do not admit a new ghost during an already exclusive assister cut-in.

  // #373 F190 or #503 F258 and #602 F479 slowDown(.5) both map to ratio 1.5 for 500ms.
  // GameCtrl's fighter divider resets on changes; EffectCtrl keeps its residue.
  const slowCandidate=trainingCandidate(owner.resources),slowKey=slowCandidate?.kenshinBisha?"kenshinSlow":slowCandidate?.ulquiorraGround?"ulqSlow":slowCandidate?.uryuuDownJ?"uryuuSlow":(slowCandidate?.xzUpJ||slowCandidate?.xzSuperBisha)?"xzUpJSlow":slowCandidate?.kenpachiGround?"kenpachiSlow":slowCandidate?.karinDirections?"karinSlow":slowCandidate?.yinDirectionJ?"yinSlow":slowCandidate?.itachiUpJ?"itachiSlow":slowCandidate?.toushirouSuperBisha?"toushirouSlow":slowCandidate?.byakuyaAirBisha?"byakuyaAirBishaSlow":null;
  let ulqSlow=null;
  if(slowKey){
   ulqSlow={...(before[slowKey]??{left:0,occurred:false,residual:0}),effectAnimation:effect.effectAnimation};
   if(!manuallyPaused){
    if(ulqSlow.left>0&&--ulqSlow.left===0)before.clock.setAnimateFps(30);
    if(ulqSlow.occurred){const gap=ulqSlow.left>0?2:1;effect.effectAnimation=ulqSlow.residual++>=gap;if(effect.effectAnimation)ulqSlow.residual=0;}
    else ulqSlow.residual=effect.effectAnimation?0:1;
   }
   ulqSlow.effectAnimation=effect.effectAnimation;
  }
  const konLane=prior.kon?beginTrainingKonWall(prior.kon,{...effect,input:sampled[0],independent:!!prior.garra&&!sequential}):null;
  if(ghost)konLane?.renderExclusiveOwner(ghost); // FighterMain.render still calls FighterBuffCtrler for its one live caster
  const saiLane=prior.sai?beginTrainingSaiWall(prior.sai,{...effect,input:sampled[0],frames:owner.resources.sai.media.frames.ink,random:owner.effectRandom}):null;
  const tentenLane=prior.tenten?beginTrainingTentenWall(prior.tenten,{...effect,input:sampled[0],media:owner.resources.tenten,stage:owner.resources.map.stage}):null;
  const shikamaruLane=prior.shikamaru?beginShikamaruWall(prior.shikamaru,{...effect,input:sampled[0],media:owner.resources.shikamaru,stage:owner.resources.map.stage}):null;
  const kenpachiLane=prior.kenpachi?beginTrainingKenpachiWall(prior.kenpachi,{...effect,input:sampled[0],media:owner.resources.kenpachi,stage:owner.resources.map.stage}):null;
  const shishioLane=prior.shishio?beginTrainingShishioWall(prior.shishio,{...effect,input:sampled[0],media:owner.resources.shishio,stage:owner.resources.map.stage}):null;
  const minatoLane=prior.minato?beginTrainingMinatoWall(prior.minato,{...effect,input:sampled[0],media:owner.resources.minato.actor,stage:owner.resources.map.stage}):null;
  const white2Lane=prior.white2?beginTrainingWhite2Wall(prior.white2,{...effect,input:sampled[0],media:owner.resources.white2.actor,stage:owner.resources.map.stage,clock:before.clock}):null;
  const byakuyaLane=prior.byakuya?beginTrainingByakuyaWall(prior.byakuya,{...effect,input:sampled[0],media:owner.resources.byakuya,stage:owner.resources.map.stage}):null;
  const madaraLane=prior.madara?beginTrainingMadaraWall(prior.madara,{...effect,input:sampled[0],media:owner.resources.madara,stage:owner.resources.map.stage}):null;
  const nemuLane=prior.nemu?beginTrainingNemuWall(prior.nemu,{...effect,input:sampled[0],media:owner.resources.nemu,stage:owner.resources.map.stage}):null;
  const tsuchikageLane=prior.tsuchikage?beginTrainingTsuchikageWall(prior.tsuchikage,{...effect,input:sampled[0],media:owner.resources.tsuchikage,stage:owner.resources.map.stage}):null;
  const kimimaroLane=prior.kimimaro?beginTrainingKimimaroWall(prior.kimimaro,{...effect,input:sampled[0],media:owner.resources.kimimaro,stage:owner.resources.map.stage}):null;
  const jiraiyaLane=prior.jiraiya?beginTrainingJiraiyaWall(prior.jiraiya,{...effect,input:sampled[0],media:owner.resources.jiraiya,stage:owner.resources.map.stage}):null;
  const soifonLane=prior.soifon?beginTrainingSoifonWall(prior.soifon,{...effect,input:sampled[0],media:owner.resources.soifon,stage:owner.resources.map.stage}):null;
  const rangikuLane=prior.rangiku?beginTrainingRangikuWall(prior.rangiku,{...effect,input:sampled[0],media:owner.resources.rangiku,stage:owner.resources.map.stage}):null;
  const yamamotoLane=prior.yamamoto?beginTrainingYamamotoWall(prior.yamamoto,{...effect,input:sampled[0],media:owner.resources.yamamoto,stage:owner.resources.map.stage}):null;
  const padipataLane=prior.padipata?beginTrainingPadipataWall(prior.padipata,{...effect,input:sampled[0],media:owner.resources.padipata,stage:owner.resources.map.stage}):null;
  const temariLane=prior.temari?beginTrainingTemariWall(prior.temari,{...effect,input:sampled[0],media:owner.resources.temari,stage:owner.resources.map.stage}):null;
  const yoruichiLane=prior.yoruichi?beginTrainingYoruichiWall(prior.yoruichi,{...effect,input:sampled[0],media:owner.resources.yoruichi,stage:owner.resources.map.stage}):null;
  const halibelLane=prior.halibel?beginTrainingHalibelWall(prior.halibel,{...effect,input:sampled[0],media:owner.resources.halibel,stage:owner.resources.map.stage}):null;
  const hinataLane=prior.hinata?beginTrainingHinataWall(prior.hinata,{...effect,input:sampled[0],media:owner.resources.hinata,stage:owner.resources.map.stage}):null;
  const inoLane=prior.ino?beginTrainingInoWall(prior.ino,{...effect,input:sampled[0],media:owner.resources.ino,stage:owner.resources.map.stage}):null;
  const stakeLane=prior.stake?beginTrainingStakeWall(prior.stake,{...effect,input:sampled[0],media:owner.resources.stake,stage:owner.resources.map.stage}):null;
  const yinLane=prior.yin?beginTrainingYinWall(prior.yin,{...effect,input:sampled[0],media:owner.resources.yin,stage:owner.resources.map.stage}):null;
  const grimmjowLane=prior.grimmjow?beginTrainingGrimmjowWall(prior.grimmjow,{...effect,input:sampled[0],media:owner.resources.grimmjow,stage:owner.resources.map.stage}):null;
  const yachiruLane=prior.yachiru?beginTrainingYachiruWall(prior.yachiru,{...effect,input:sampled[0],media:owner.resources.yachiru,stage:owner.resources.map.stage}):null;
  const uryuuLane=prior.uryuu?beginTrainingUryuuWall(prior.uryuu,{...effect,input:sampled[0],media:owner.resources.uryuu,stage:owner.resources.map.stage}):null;
  const orihimeLane=prior.orihime?beginTrainingOrihimeWall(prior.orihime,{...effect,input:sampled[0],media:owner.resources.orihime,stage:owner.resources.map.stage}):null;
  const obitoLane=prior.obito?beginTrainingObitoWall(prior.obito,{...effect,input:sampled[0],media:owner.resources.obito,stage:owner.resources.map.stage,clock:before.clock}):null;
  const tsunateLane=prior.tsunate?beginTrainingTsunateWall(prior.tsunate,{...effect,input:sampled[0],media:owner.resources.tsunate,stage:owner.resources.map.stage}):null;
  const itachiLane=prior.itachi?beginTrainingItachiAssistWall(prior.itachi,{...effect,input:sampled[0],media:owner.resources.itachi.actor,stage:owner.resources.map.stage,random:owner.effectRandom}):null;
  const suigetsuLane=prior.suigetsu?beginSuigetsuWall(prior.suigetsu,{...effect,input:sampled[0],media:owner.resources.suigetsu,stage:owner.resources.map.stage,clock:before.clock}):null;
  const garraLane=prior.garra?beginTrainingGarraWall(prior.garra,{...effect,input:sampled[1],independent:!!prior.kon&&!sequential,effectRandom:owner.effectRandom,entry:trainingCandidate(owner.resources),renji:trainingCandidate(owner.resources)?.energyBurst!=null||trainingCandidate(owner.resources)?.narutoReplacement!=null}):null;

  // The reservation is a bounded experiment, not original overlapping
  // bisha semantics. Reserve at wall entry even on the terminal drain wall.
  const occupied=sequential?[...(konBusy(prior.kon)?[1]:[]),...(garraBusy(prior.garra)?[2]:[])]:none;
  const conflict=occupied.length>1;
  let reservationSeat=occupied[0]??null;
  const freshPress=seat=>sampled[seat-1]?.assist===true&&!(seat===1?prior.kon:prior.garra)?.held;
  const deniedSeats=sequential&&occupied.length?twoSeats.filter(freshPress):[];

  const world=(konLane||garraLane||saiLane||tentenLane||shikamaruLane||suigetsuLane||itachiLane||tsunateLane||obitoLane||orihimeLane||uryuuLane||yachiruLane||grimmjowLane||yinLane||stakeLane||inoLane||hinataLane||halibelLane||yoruichiLane||temariLane||padipataLane||yamamotoLane||rangikuLane||soifonLane||jiraiyaLane||kimimaroLane||tsuchikageLane||nemuLane||madaraLane||byakuyaLane||white2Lane||minatoLane||shishioLane||kenpachiLane)?{...activeHooks,
    ...(white2Lane?{speedPlus:white2Lane.speedPlus,cameraTween:white2Lane.cameraTween}:obitoLane?{speedPlus:obitoLane.speedPlus,cameraTween:obitoLane.cameraTween}:suigetsuLane?{speedPlus:suigetsuLane.speedPlus,cameraTween:suigetsuLane.cameraTween}:{}),
    pauseWorld:!!(kenpachiLane?.pauseWorld||byakuyaLane?.pauseWorld||white2Lane?.pauseWorld||minatoLane?.pauseWorld||shishioLane?.pauseWorld||madaraLane?.pauseWorld||nemuLane?.pauseWorld||tsuchikageLane?.pauseWorld||kimimaroLane?.pauseWorld||jiraiyaLane?.pauseWorld||soifonLane?.pauseWorld||rangikuLane?.pauseWorld||yamamotoLane?.pauseWorld||padipataLane?.pauseWorld||temariLane?.pauseWorld||yoruichiLane?.pauseWorld||halibelLane?.pauseWorld||hinataLane?.pauseWorld||inoLane?.pauseWorld||stakeLane?.pauseWorld||yinLane?.pauseWorld||grimmjowLane?.pauseWorld||yachiruLane?.pauseWorld||uryuuLane?.pauseWorld||orihimeLane?.pauseWorld||obitoLane?.pauseWorld||itachiLane?.pauseWorld||suigetsuLane?.pauseWorld||konLane?.pauseWorld||garraLane?.pauseWorld||saiLane?.pauseWorld||tentenLane?.pauseWorld||shikamaruLane?.pauseWorld),
    stepActor(actor,opponent,input,context){
      if(saiLane&&actor.active==="sai-hurt")return stepSaiVictim(actor,context);
      if(saiLane&&(actor.active==="sai-fall"||actor.active==="sai-land"))return stepSaiFall(actor,context);
      if(suigetsuLane&&["suigetsu-hurt","suigetsu-fall","suigetsu-land"].includes(actor.active))return stepSuigetsuVictim(actor,context);
      if(suigetsuLane&&actor.suigetsuResume&&context.animation)actor={...actor,suigetsuResume:false,canBeHit:true,isAllowBeHit:true};
      if(kenpachiLane&&actor.active==="kenpachi-guard-break")return stepKenpachiGuardBreak(actor,context);
      if(shishioLane&&actor.active==="shishio-guard-break")return stepShishioGuardBreak(actor,context);
      if(minatoLane&&actor.active==="minato-guard-break")return stepMinatoGuardBreak(actor,context);
      if(white2Lane&&actor.active==="white2-guard-break")return stepWhite2GuardBreak(actor,context);
      if(byakuyaLane&&actor.active==="byakuya-guard-break")return stepByakuyaGuardBreak(actor,context);
      if(shishioLane&&actor.active==="shishio-assist-hurt")return stepShishioAssistVictim(actor,context);
      if(minatoLane&&["minato-assist-hurt","minato-heavy-down"].includes(actor.active))return stepTrainingMinatoVictim(actor,context);
      if(white2Lane&&["white2-assist-hurt","white2-heavy-down"].includes(actor.active))return stepTrainingWhite2Victim(actor,context);
      if(byakuyaLane&&actor.active==="byakuya-assist-hurt")return stepByakuyaAssistVictim(actor,context);
      if(madaraLane&&actor.active==="madara-guard-break")return stepMadaraGuardBreak(actor,context);
      if(madaraLane&&actor.active==="madara-assist-hurt")return stepMadaraAssistVictim(actor,context);
      if(nemuLane&&actor.active==="nemu-guard-break")return stepNemuGuardBreak(actor,context);
      if(nemuLane&&actor.active==="nemu-assist-hurt")return stepNemuAssistVictim(actor,context);
      if(tsuchikageLane&&actor.active==="tsuchikage-guard-break")return stepTsuchikageGuardBreak(actor,context);
      if(tsuchikageLane&&actor.active==="tsuchikage-assist-hurt")return stepTsuchikageAssistVictim(actor,context);
      if(kimimaroLane&&actor.active==="kimimaro-guard-break")return stepKimimaroGuardBreak(actor,context);
      if(kimimaroLane&&actor.active==="kimimaro-assist-hurt")return stepKimimaroAssistVictim(actor,context);
      if(jiraiyaLane&&actor.active==="jiraiya-guard-break")return stepJiraiyaGuardBreak(actor,context);
      if(jiraiyaLane&&actor.active==="jiraiya-assist-hurt")return stepJiraiyaAssistVictim(actor,context);
      if(soifonLane&&actor.active==="soifon-guard-break")return stepSoifonGuardBreak(actor,context);
      if(rangikuLane&&actor.active==="rangiku-assist-hurt")return stepRangikuAssistVictim(actor,context);
      if(rangikuLane&&["rangiku-fall","rangiku-land"].includes(actor.active))return stepRangikuAssistFall(actor,context);
      if(yamamotoLane&&actor.active==="yamamoto-guard-break")return stepYamamotoGuardBreak(actor,context);
      if(padipataLane&&actor.active==="padipata-guard-break")return stepPadipataGuardBreak(actor,context);
      if(temariLane&&actor.active==="temari-assist-hurt")return stepTemariAssistVictim(actor,context);
      if(temariLane&&["temari-fall","temari-land"].includes(actor.active))return stepTemariAssistFall(actor,context);
      if(hinataLane&&actor.active==="hinata-assist-hurt")return stepHinataAssistVictim(actor,context);
      if(inoLane&&actor.active==="ino-assist-hurt")return stepInoAssistVictim(actor,context);
      if(stakeLane&&actor.active==="stake-assist-hurt")return stepStakeAssistVictim(actor,context);
      if(yinLane&&actor.active==="yin-guard-break")return stepYinGuardBreak(actor,context);
      if(grimmjowLane&&actor.active==="grimmjow-assist-hurt")return stepGrimmjowAssistVictim(actor,context);
      if(kenpachiLane&&actor.kenpachiResume&&context.animation)actor={...actor,kenpachiResume:false,canBeHit:true,isAllowBeHit:true};
      if(shishioLane&&actor.shishioResume&&context.animation)actor={...actor,shishioResume:false,canBeHit:true,isAllowBeHit:true};
      if(minatoLane&&actor.minatoResume&&context.animation)actor={...actor,minatoResume:false,canBeHit:true,isAllowBeHit:true};
      if(white2Lane&&actor.white2Resume&&context.animation)actor={...actor,white2Resume:false,canBeHit:true,isAllowBeHit:true};
      if(byakuyaLane&&actor.byakuyaResume&&context.animation)actor={...actor,byakuyaResume:false,canBeHit:true,isAllowBeHit:true};
      if(madaraLane&&actor.madaraResume&&context.animation)actor={...actor,madaraResume:false,canBeHit:true,isAllowBeHit:true};
      if(nemuLane&&actor.nemuResume&&context.animation)actor={...actor,nemuResume:false,canBeHit:true,isAllowBeHit:true};
      if(tsuchikageLane&&actor.tsuchikageResume&&context.animation)actor={...actor,tsuchikageResume:false,canBeHit:true,isAllowBeHit:true};
      if(kimimaroLane&&actor.kimimaroResume&&context.animation)actor={...actor,kimimaroResume:false,canBeHit:true,isAllowBeHit:true};
      if(jiraiyaLane&&actor.jiraiyaResume&&context.animation)actor={...actor,jiraiyaResume:false,canBeHit:true,isAllowBeHit:true};
      if(soifonLane&&actor.soifonResume&&context.animation)actor={...actor,soifonResume:false,canBeHit:true,isAllowBeHit:true};
      if(rangikuLane&&actor.rangikuResume&&context.animation)actor={...actor,rangikuResume:false,canBeHit:true,isAllowBeHit:true};
      if(yamamotoLane&&actor.yamamotoResume&&context.animation)actor={...actor,yamamotoResume:false,canBeHit:true,isAllowBeHit:true};
      if(padipataLane&&actor.padipataResume&&context.animation)actor={...actor,padipataResume:false,canBeHit:true,isAllowBeHit:true};
      if(temariLane&&actor.temariResume&&context.animation)actor={...actor,temariResume:false,canBeHit:true,isAllowBeHit:true};
      if(hinataLane&&actor.hinataResume&&context.animation)actor={...actor,hinataResume:false,canBeHit:true,isAllowBeHit:true};
      if(inoLane&&actor.inoResume&&context.animation)actor={...actor,inoResume:false,canBeHit:true,isAllowBeHit:true};
      if(stakeLane&&actor.stakeResume&&context.animation)actor={...actor,stakeResume:false,canBeHit:true,isAllowBeHit:true};
      if(yinLane&&actor.yinResume&&context.animation)actor={...actor,yinResume:false,canBeHit:true,isAllowBeHit:true};
      if(grimmjowLane&&actor.grimmjowResume&&context.animation)actor={...actor,grimmjowResume:false,canBeHit:true,isAllowBeHit:true};
      if(kenpachiLane&&actor.slot==="p1")return kenpachiLane.afterActor(activeHooks.stepActor(kenpachiLane.beforeActor(actor),opponent,input,context),context.animation);
      if(shishioLane&&actor.slot==="p1")return shishioLane.afterActor(activeHooks.stepActor(shishioLane.beforeActor(actor),opponent,input,context),context.animation);
      if(minatoLane&&actor.slot==="p1")return minatoLane.afterActor(activeHooks.stepActor(minatoLane.beforeActor(actor),opponent,input,context),context.animation);
      if(white2Lane&&actor.slot==="p1")return white2Lane.afterActor(activeHooks.stepActor(white2Lane.beforeActor(actor),opponent,input,context),context.animation);
      if(byakuyaLane&&actor.slot==="p1")return byakuyaLane.afterActor(activeHooks.stepActor(byakuyaLane.beforeActor(actor),opponent,input,context),context.animation);
      if(madaraLane&&actor.slot==="p1")return madaraLane.afterActor(activeHooks.stepActor(madaraLane.beforeActor(actor),opponent,input,context),context.animation);
      if(nemuLane&&actor.slot==="p1")return nemuLane.afterActor(activeHooks.stepActor(nemuLane.beforeActor(actor),opponent,input,context),context.animation);
      if(tsuchikageLane&&actor.slot==="p1")return tsuchikageLane.afterActor(activeHooks.stepActor(tsuchikageLane.beforeActor(actor),opponent,input,context),context.animation);
      if(kimimaroLane&&actor.slot==="p1")return kimimaroLane.afterActor(activeHooks.stepActor(kimimaroLane.beforeActor(actor),opponent,input,context),context.animation);
      if(jiraiyaLane&&actor.slot==="p1")return jiraiyaLane.afterActor(activeHooks.stepActor(jiraiyaLane.beforeActor(actor),opponent,input,context),context.animation);
      if(soifonLane&&actor.slot==="p1")return soifonLane.afterActor(activeHooks.stepActor(soifonLane.beforeActor(actor),opponent,input,context),context.animation);
      if(rangikuLane&&actor.slot==="p1")return rangikuLane.afterActor(activeHooks.stepActor(rangikuLane.beforeActor(actor),opponent,input,context),context.animation);
      if(yamamotoLane&&actor.slot==="p1")return yamamotoLane.afterActor(activeHooks.stepActor(yamamotoLane.beforeActor(actor),opponent,input,context),context.animation);
      if(padipataLane&&actor.slot==="p1")return padipataLane.afterActor(activeHooks.stepActor(padipataLane.beforeActor(actor),opponent,input,context),context.animation);
      if(temariLane&&actor.slot==="p1")return temariLane.afterActor(activeHooks.stepActor(temariLane.beforeActor(actor),opponent,input,context),context.animation);
      if(yoruichiLane&&actor.slot==="p1"){const prepared=yoruichiLane.beforeActor(actor);return yoruichiLane.afterActor(activeHooks.stepActor(prepared,opponent,input,{...context,fighterSpeed:yoruichiLane.speed()}),context.animation);}
      if(halibelLane&&actor.slot==="p1")return halibelLane.afterActor(activeHooks.stepActor(halibelLane.beforeActor(actor),opponent,input,context),context.animation);
      if(hinataLane&&actor.slot==="p1")return hinataLane.afterActor(activeHooks.stepActor(hinataLane.beforeActor(actor),opponent,input,context),context.animation);
      if(inoLane&&actor.slot==="p1")return inoLane.afterActor(activeHooks.stepActor(inoLane.beforeActor(actor),opponent,input,context),context.animation);
      if(stakeLane&&actor.slot==="p1")return stakeLane.afterActor(activeHooks.stepActor(stakeLane.beforeActor(actor),opponent,input,context),context.animation);
      if(yinLane&&actor.slot==="p1")return yinLane.afterActor(activeHooks.stepActor(yinLane.beforeActor(actor),opponent,input,context),context.animation);
      if(grimmjowLane&&actor.slot==="p1")return grimmjowLane.afterActor(activeHooks.stepActor(grimmjowLane.beforeActor(actor),opponent,input,context),context.animation);
      if(yachiruLane&&actor.active==="yachiru-assist-hurt")return stepYachiruAssistVictim(actor,context);
      if(yachiruLane&&actor.yachiruResume&&context.animation)actor={...actor,yachiruResume:false,canBeHit:true,isAllowBeHit:true};
      if(yachiruLane&&actor.slot==="p1")return yachiruLane.afterActor(baseHooks.stepActor(yachiruLane.beforeActor(actor),opponent,input,context),context.animation);
      if(uryuuLane&&actor.active==="uryuu-assist-hurt")return stepUryuuAssistVictim(actor,context);
      if(uryuuLane&&actor.uryuuResume&&context.animation)actor={...actor,uryuuResume:false,canBeHit:true,isAllowBeHit:true};
      if(uryuuLane&&actor.slot==="p1")return uryuuLane.afterActor(baseHooks.stepActor(uryuuLane.beforeActor(actor),opponent,input,context),context.animation);
      if(orihimeLane&&actor.slot==="p1")return orihimeLane.afterActor(baseHooks.stepActor(orihimeLane.beforeActor(actor),opponent,input,context),context.animation);
      if(obitoLane&&actor.active==="obito-hurt")return stepObitoAssistVictim(actor,context);
      if(obitoLane&&actor.obitoResume&&context.animation)actor={...actor,obitoResume:false,canBeHit:true,isAllowBeHit:true};
      if(obitoLane&&actor.slot==="p1")return obitoLane.afterActor(baseHooks.stepActor(obitoLane.beforeActor(actor),opponent,input,context),context.animation);
      if(tsunateLane&&actor.slot==="p1")return tsunateLane.afterActor(baseHooks.stepActor(tsunateLane.beforeActor(actor),opponent,input,context),context.animation);
      if(itachiLane&&actor.slot==="p1")return itachiLane.afterActor(baseHooks.stepActor(itachiLane.beforeActor(actor),opponent,input,context),context.animation);
      if(suigetsuLane&&actor.slot==="p1")return suigetsuLane.afterActor(baseHooks.stepActor(suigetsuLane.beforeActor(actor),opponent,input,context),context.animation);
      if(shikamaruLane&&actor.active==="shikamaru-bind")return stepShikamaruVictim(actor,context);
      if(shikamaruLane&&actor.slot==="p1")return shikamaruLane.afterActor(baseHooks.stepActor(shikamaruLane.beforeActor(actor),opponent,input,context),context.animation);
      if(tentenLane&&actor.slot==="p1")return tentenLane.afterActor(baseHooks.stepActor(tentenLane.beforeActor(actor),opponent,input,context),context.animation);
      if(saiLane&&actor.slot==="p1"){
        const prepared=saiLane.beforeActor(actor);
        return saiLane.afterActor(activeHooks.stepActor(prepared,opponent,input,{...context,fighterSpeed:saiLane.speed()}),context.animation);
      }
      const seat=actor.slot==="p1"?1:2,lane=seat===1?konLane:garraLane;
      if(!lane)return activeHooks.stepActor(actor,opponent,input,context);
      const allowSummon=!sequential||(!conflict&&reservationSeat===null&&freshPress(seat));
      if(sequential&&!allowSummon&&freshPress(seat)&&!deniedSeats.includes(seat))deniedSeats.push(seat);
      const prepared=lane.beforeActor(actor,opponent,input,{allowSummon,sequential});
      if(sequential&&lane.spawned)reservationSeat=seat;
      return lane.afterActor(activeHooks.stepActor(prepared,opponent,input,context),context.animation);
    },
    beforeContacts(pair,context){
      const kon=konLane?.beforeContacts(pair,context),garra=garraLane?.beforeContacts(pair,context);
      tsunateLane?.beforeContacts(pair,context);
      const obito=obitoLane?.beforeContacts(pair,context),orihime=orihimeLane?.beforeContacts(pair,context),uryuu=uryuuLane?.beforeContacts(pair,context),yachiru=yachiruLane?.beforeContacts(pair,context),kenpachi=kenpachiLane?.beforeContacts(pair,context),byakuya=byakuyaLane?.beforeContacts(pair,context),white2=white2Lane?.beforeContacts(pair,context),minato=minatoLane?.beforeContacts(pair,context),shishio=shishioLane?.beforeContacts(pair,context),madara=madaraLane?.beforeContacts(pair,context),nemu=nemuLane?.beforeContacts(pair,context),tsuchikage=tsuchikageLane?.beforeContacts(pair,context),kimimaro=kimimaroLane?.beforeContacts(pair,context),jiraiya=jiraiyaLane?.beforeContacts(pair,context),soifon=soifonLane?.beforeContacts(pair,context),rangiku=rangikuLane?.beforeContacts(pair,context),yamamoto=yamamotoLane?.beforeContacts(pair,context),padipata=padipataLane?.beforeContacts(pair,context),temari=temariLane?.beforeContacts(pair,context),yoruichi=yoruichiLane?.beforeContacts(pair,context),halibel=halibelLane?.beforeContacts(pair,context),hinata=hinataLane?.beforeContacts(pair,context),ino=inoLane?.beforeContacts(pair,context),stake=stakeLane?.beforeContacts(pair,context),yin=yinLane?.beforeContacts(pair,context),grimmjow=grimmjowLane?.beforeContacts(pair,context);
      return {konOwnerBuff:kon?.konOwnerBuff,projectileOwnerBuff:kon?.konOwnerBuff,
        suppressContacts:conflict||!!(kenpachi?.suppressContacts||byakuya?.suppressContacts||white2?.suppressContacts||minato?.suppressContacts||shishio?.suppressContacts||madara?.suppressContacts||nemu?.suppressContacts||tsuchikage?.suppressContacts||kimimaro?.suppressContacts||jiraiya?.suppressContacts||soifon?.suppressContacts||rangiku?.suppressContacts||yamamoto?.suppressContacts||padipata?.suppressContacts||temari?.suppressContacts||yoruichi?.suppressContacts||halibel?.suppressContacts||hinata?.suppressContacts||ino?.suppressContacts||stake?.suppressContacts||yin?.suppressContacts||grimmjow?.suppressContacts||yachiru?.suppressContacts||uryuu?.suppressContacts||orihime?.suppressContacts||obito?.suppressContacts||kon?.suppressContacts||garra?.suppressContacts||saiLane?.beforeContacts(pair,context)?.suppressContacts||tentenLane?.beforeContacts(pair,context)?.suppressContacts||shikamaruLane?.beforeContacts(pair,context)?.suppressContacts||suigetsuLane?.beforeContacts(pair,context)?.suppressContacts||itachiLane?.beforeContacts(pair,context)?.suppressContacts)};
    },
    resolveContacts(p1,p2,context){
      const pair=(garraLane&&candidateHooks?candidateHooks.resolveContacts:resolveLocalStockContacts)(orihimeLane?.applyOwnerHeal(p1)??tsunateLane?.applyOwnerHeal(p1)??p1,p2,context);
      if(conflict)return pair;
      // The two timelines share the world freeze, never a reservation or hit window.
      if(!sequential&&konLane&&garraLane)
        return garraLane.afterContacts(konLane.afterContacts(pair,context),context);
      const lane=sequential?(reservationSeat===1?konLane:reservationSeat===2?garraLane:null):
        kenpachiLane??byakuyaLane??white2Lane??minatoLane??shishioLane??madaraLane??nemuLane??tsuchikageLane??kimimaroLane??jiraiyaLane??soifonLane??rangikuLane??yamamotoLane??padipataLane??temariLane??yoruichiLane??halibelLane??hinataLane??inoLane??stakeLane??yinLane??grimmjowLane??yachiruLane??uryuuLane??obitoLane??tsunateLane??itachiLane??suigetsuLane??shikamaruLane??konLane??garraLane??saiLane??tentenLane;
      const withAssist=lane?.afterContacts(pair,context)??pair;
      return candidateHooks?.reconcileExternalContacts?.(withAssist)??withAssist;
    },
  }:hitstopScoped?{...activeHooks,continueResidualHitstop:continuing,
    onHitstopRestart(){restarted=true;}}:activeHooks;
  const bp=hasTrainingIchigoThirdJ(owner.resources)&&hasTrainingIchigoGroundU(owner.resources)?ichigoBishaPack:null;
  const withBisha=bp?wrapIchigoGroundBishaWorld(world,bp,before,{upper:ichigoUpperPack,superArt:ichigoSuperPack,allowEntry:prior.kon?.buff?.finished!==false&&!world.pauseWorld}):world;
  const withBankai=bp&&bankaiPack?wrapBankaiPlayerWorld(withBisha,bankaiPack,before,{konLane:!sequential&&garraLane?konLane:null,allowEntry:prior.kon?.buff?.finished!==false&&!world.pauseWorld,guardArt:owner.resources.p2.guard}):withBisha;
  const withForms=bp&&halfFormPack?wrapBankaiPlayerWorld(withBankai,halfFormPack,before,{allowEntry:prior.kon?.buff?.finished!==false&&!world.pauseWorld}):withBankai;
  const withBurst=bp?wrapFirstIchigoBurstWorld(withForms,bankaiPack?.burst,before):withForms;
  let next=manuallyPaused?{...before,outerTick:before.outerTick+1,animation:false,contacts:none}:
    (ghost||candidateGhost)?{...before,...(ghost?{p1:ghost}:{p2:candidateGhost}),outerTick:before.outerTick+1,animation:false,contacts:none,camera:stepBattleCamera(before.camera,before.p1,before.p2)}:
    before.p1.energyBurst?.hold>0&&ownsStockEnergyBurst(bankaiPack?.burst,before.p1.energyBurst)?{...before,outerTick:before.outerTick+1,animation:false,contacts:none,p1:{...before.p1,energyBurst:stepStockEnergyBurst(bankaiPack.burst,before.p1.energyBurst,{effectAnimation:effect.effectAnimation})}}:
    before.p2.energyBurst?.hold>0&&ownsStockEnergyBurst(trainingCandidate(owner.resources)?.energyBurst,before.p2.energyBurst)?{...before,outerTick:before.outerTick+1,animation:false,contacts:none,p2:{...before.p2,energyBurst:stepStockEnergyBurst(trainingCandidate(owner.resources).energyBurst,before.p2.energyBurst,{effectAnimation:effect.effectAnimation})}}:
    ["renji-ground-bisha","renji-upper-bisha","renji-super-bisha"].includes(before.p2.active)&&before.p2.renjiBisha.casterOnly?stepRenjiCasterOnly(trainingCandidate(owner.resources).renjiBisha,before,{animation:effect.effectAnimation}):
    // Both original seats share the same verified common effects pack.
    advanceTrainingSasukeCutIn(trainingCandidate(owner.resources),before,{animation:effect.effectAnimation})??stepLocalDuel(before,sampled,{...withBurst,...(ulqSlow?.occurred?{speedPlus:ulqSlow.left>0?1/3:.5,cameraTween:ulqSlow.left>0?3:2}:{}),ichigoOwnGuard:!!bp&&isVerifiedOriginalStockIchigoGuard(ichigoOwnGuardPack),narutoAirJump:prior.narutoAirJump,ichigoAirJump:prior.narutoAirJump&&!trainingCandidate(owner.resources),narutoThrow1:hasTrainingNarutoThrow1(owner.resources)&&(prior.kon?.buff?.finished!==false||before.p2.active==="naruto-throw1")?owner.resources.p2.narutoThrow1:null,ichigoThrow:hasTrainingIchigoThrow(owner.resources)&&prior.kon?.buff?.finished!==false,ichigoThrow2:hasTrainingIchigoThrow2(owner.resources)&&prior.kon?.buff?.finished!==false,ichigoThirdJ:isOriginalIchigoThirdJ(owner.ichigoJ3)&&prior.kon?.buff?.finished!==false,ichigoDownJ:isOriginalIchigoDownJCombat(owner.ichigoDownJ)&&prior.kon?.buff?.finished!==false,ichigoUpJ:isOriginalIchigoUpJCombat(owner.ichigoUpJ)&&prior.kon?.buff?.finished!==false,ichigoDownU:isOriginalIchigoDownUCombat(owner.ichigoDownU)&&prior.kon?.buff?.finished!==false,ichigoUpU:isOriginalIchigoUpUCombat(owner.ichigoUpU)&&prior.kon?.buff?.finished!==false,ichigoAirJ:isOriginalIchigoAirJ(owner.ichigoAirJ)&&prior.kon?.buff?.finished!==false,stepUpProjectiles:owner.ichigoUpU?stepIchigoUpProjectiles:undefined,ichigoAirU:isOriginalIchigoAirUCombat(owner.ichigoAirU)&&prior.kon?.buff?.finished!==false,stepAirProjectiles:owner.ichigoAirU?stepIchigoAirProjectiles:undefined});
  const frozenForm=bankaiFrozen(bankaiPack,before.p1)?bankaiPack:bankaiFrozen(halfFormPack,before.p1)?halfFormPack:null;
  if(!manuallyPaused&&bp&&!world.pauseWorld&&bankaiFullFrozen(bankaiPack,before.p1))next={...next,p1:stepFrozenBankaiFullPlayer(bankaiPack,before.p1,effect.effectAnimation)};
  if(!manuallyPaused&&bp&&!world.pauseWorld&&bankaiSuperBishaFrozen(bankaiPack,before.p1))next={...next,p1:stepFrozenBankaiSuperBisha(bankaiPack,before.p1,effect.effectAnimation)};
  if(!manuallyPaused&&bp&&!world.pauseWorld&&bankaiUpperBishaFrozen(bankaiPack,before.p1))next={...next,p1:stepFrozenBankaiUpperBisha(bankaiPack,before.p1,effect.effectAnimation)};
  if(!manuallyPaused&&bp&&!world.pauseWorld&&bankaiGroundBishaFrozen(bankaiPack,before.p1))next={...next,p1:stepFrozenBankaiGroundBisha(bankaiPack,before.p1,effect.effectAnimation)};
  if(!manuallyPaused&&bp&&!world.pauseWorld&&frozenForm)next={...next,p1:stepFrozenBankai(frozenForm,before.p1,effect.effectAnimation)};
  if(!manuallyPaused&&bp&&!world.pauseWorld&&ichigoBishaFrozen(bp,before.p1,ichigoUpperPack,ichigoSuperPack))next={...next,p1:stepFrozenIchigoBisha(bp,before.p1,effect.effectAnimation,ichigoUpperPack,ichigoSuperPack)};
  if((allowGroundDashCross||airDashOnly)&&dashWall&&next[dashSlot].active==="hurt"&&
      next.contacts.some(contact=>contact.kind==="hit"&&contact.target===dashSlot)){
    const event=freeze({type:"dash-hurt",frame:dash.frame,seat:groundDashSeat});
    dash=freeze({...dash,phase:"hurt",events:freeze([...dash.events,event])});
  }
  if(ichigoDash&&before.p1.active==="dash"&&next.p1.active.includes("bisha")){const stopped=cancelIchigoFloorDash(before.p1);if(stopped)ichigoDash=stopped;}
  if(ichigoDash&&before.p1.active==="dash"&&next.p1.active==="hurt"&&next.contacts.some(c=>c.kind==="hit"&&c.target==="p1"))ichigoDash=freeze({...ichigoDash,phase:"hurt",events:freeze([...ichigoDash.events,freeze({type:"dash-hurt",frame:ichigoDash.frame,seat:1})])});
  const worldRan=next.tick>before.tick;
  if(ulqSlow){
   // #566 F451 slowDown(1) from doAction on the actual counter contact.
   const counter=next.p2.itachiUpJ,ks=next.p2.kenshinBisha,kenshinSlow=slowKey==="kenshinSlow"&&worldRan&&ks!==before.p2.kenshinBisha&&isKenshinNeutralBisha(slowCandidate.kenshinBisha,ks)&&ks.slowStart;
   const byakuya=next.p2.byakuyaAirBisha,byakuyaCue=slowKey==="byakuyaAirBishaSlow"&&byakuya!==before.p2.byakuyaAirBisha&&isByakuyaAirBisha(slowCandidate?.byakuyaAirBisha,byakuya)&&byakuya.events.some(e=>e.type==="slow"&&e.factor===1.5&&e.durationMs===500);
   const dive=next.p2.itachiAirU,itachiDiveSlow=slowKey==="itachiSlow"&&worldRan&&dive!==before.p2.itachiAirU&&isItachiAirUClock(slowCandidate.itachiAirU,dive)&&dive.slowStart;
   const itachiSlow=slowKey==="itachiSlow"&&worldRan&&counter!==before.p2.itachiUpJ&&isItachiUpJClock(slowCandidate.itachiUpJ,counter)&&counter.slowCue;
   const q=next.p2.xzSuperBisha,superSlow=q!==before.p2.xzSuperBisha&&isSasukeXzSuperBisha(slowCandidate?.xzSuperBisha,q)&&q.slow?.factor===1.5&&q.slow.durationMs===1000;const xzCue=slowKey==="xzUpJSlow"&&isSasukeXzUpJ(slowCandidate.xzUpJ,next.p2.xzUpJ)&&next.p2.xzUpJ.slow?.factor===1.5&&next.p2.xzUpJ.slow.durationMs===500;if(!manuallyPaused&&(kenshinSlow||superSlow||itachiSlow||itachiDiveSlow||byakuyaCue||worldRan&&(next.p2.ulquiorraGround?.slowCue||next.p2.uryuuDownJ?.slowCue||next.p2.kenpachiGround?.slowCue||next.p2.karinGround?.slowCue||slowKey==="yinSlow"&&next.p2.yinGround!==before.p2.yinGround&&isYinGroundClock(slowCandidate,next.p2.yinGround)&&next.p2.yinGround.slowCue||xzCue||slowKey==="toushirouSlow"&&next.p2.toushirouBisha!==before.p2.toushirouBisha&&isToushirouBisha(slowCandidate.toushirouSuperBisha,next.p2.toushirouBisha)&&next.p2.toushirouBisha.slow?.durationMs===500))){before.clock.setAnimateFps(20);ulqSlow={...ulqSlow,left:kenshinSlow||superSlow||itachiSlow?60:30,occurred:true};}next={...next,[slowKey]:freeze(ulqSlow)};}
  if(!manuallyPaused&&!worldRan&&before.p1.energyBurst?.hold===0&&ownsStockEnergyBurst(bankaiPack?.burst,before.p1.energyBurst))next={...next,p1:{...next.p1,energyBurst:stepStockEnergyBurst(bankaiPack.burst,before.p1.energyBurst,{effectAnimation:effect.effectAnimation})}};
  if(!manuallyPaused&&!worldRan&&before.p2.energyBurst?.hold===0&&ownsStockEnergyBurst(trainingCandidate(owner.resources)?.energyBurst,before.p2.energyBurst))next={...next,p2:{...next.p2,energyBurst:stepStockEnergyBurst(trainingCandidate(owner.resources).energyBurst,before.p2.energyBurst,{effectAnimation:effect.effectAnimation})}};
  if(!manuallyPaused&&!worldRan&&before.p2.narutoReplacement?.hold===0&&ownsStockNarutoReplacement(trainingCandidate(owner.resources)?.narutoReplacement,before.p2.narutoReplacement))next={...next,p2:{...next.p2,narutoReplacement:stepStockNarutoReplacement(trainingCandidate(owner.resources).narutoReplacement,before.p2.narutoReplacement,{effectAnimation:effect.effectAnimation})}};
  const toushirouFocusOne=a=>a.active==="toushirou-bisha"&&a.toushirouBisha?.superCast&&a.toushirouBisha.casterOnly&&isToushirouBisha(slowCandidate?.toushirouSuperBisha,a.toushirouBisha);
  const yinFocusOne=a=>a.active==="yin-bisha"&&a.yinBisha?.group==="super-bisha"&&a.yinBisha.casterOnly&&isYinBisha(yinBishaPack(trainingCandidate(owner.resources),"super-bisha"),a.yinBisha);
  const ikkakuFocusOne=a=>a.active==="ikkaku-bisha"&&a.ikkakuBisha?.casterOnly&&isIkkakuSuperBisha(trainingCandidate(owner.resources)?.ikkakuSuperBisha,a.ikkakuBisha);
  const konanFocusOne=a=>ownsKonanBisha(trainingCandidate(owner.resources),a)&&a.konanBisha.kind==="super"&&a.konanBisha.casterOnly;
  const kenshinFocusOne=a=>kenshinWankaiFocus(trainingCandidate(owner.resources),a)||ownsKenshinBisha(trainingCandidate(owner.resources),a)&&a.kenshinBisha.group==="super"&&a.kenshinBisha.casterOnly;
  if(!manuallyPaused&&(konanFocusOne(next.p2)||kenshinFocusOne(next.p2)||toushirouWankaiFocus(trainingCandidate(owner.resources),next.p2)||toushirouFocusOne(next.p2)||yinFocusOne(next.p2)||ikkakuFocusOne(next.p2)||next.p2.active==="karin-super-bisha"&&next.p2.karinSuperBisha?.casterOnly||next.p2.active==="didala-bisha-super"&&next.p2.didalaBishaSuper?.casterOnly||next.p2.active==="zy-super-bisha"&&next.p2.zySuperBisha?.casterOnly||next.p2.active==="xz-super-bisha"&&next.p2.xzSuperBisha?.casterOnly||next.p2.kenpachiBisha?.group==="super-opening"&&next.p2.kenpachiBisha.casterOnly||next.p2.active==="chad-super-bisha"&&next.p2.chadSuperBisha?.casterOnly||next.p2.active==="ulquiorra-super-bisha"&&next.p2.ulquiorraSuperBisha?.casterOnly||next.p2.active==="uryuu-bisha"&&next.p2.uryuuBisha?.focusOne)){
    const camera=(konanFocusOne(before.p2)||kenshinFocusOne(before.p2)||toushirouWankaiFocus(trainingCandidate(owner.resources),before.p2)||toushirouFocusOne(before.p2)||yinFocusOne(before.p2)||ikkakuFocusOne(before.p2)||before.p2.karinSuperBisha?.casterOnly||before.p2.didalaBishaSuper?.casterOnly||before.p2.zySuperBisha?.casterOnly||before.p2.xzSuperBisha?.casterOnly||before.p2.kenpachiBisha?.group==="super-opening"&&before.p2.kenpachiBisha.casterOnly||before.p2.chadSuperBisha?.casterOnly||before.p2.ulquiorraSuperBisha?.casterOnly||before.p2.uryuuBisha?.focusOne)?before.camera:beginStockSingleFocus(before.camera);next={...next,camera:stepStockSingleFocus(camera,anchor(next.p2))};
  }else if(!manuallyPaused&&next.p2.active==="renji-super-bisha"&&next.p2.renjiBisha?.casterOnly){
    next={...next,camera:stepBattleCameraOne(before.camera,anchor(next.p2))};
  }else if(!manuallyPaused&&!worldRan){
    // Native GameState.render (camera/HUD/map) still runs on held hitstop
    // before the _isRenderGame check, even when actors do not advance.
    next={...next,camera:stepBattleCamera((white2Lane?.cameraTween??obitoLane?.cameraTween??suigetsuLane?.cameraTween??(ulqSlow?.occurred?(ulqSlow.left>0?3:2):null))?{...before.camera,tweenDivisor:white2Lane?.cameraTween??obitoLane?.cameraTween??suigetsuLane?.cameraTween??(ulqSlow?.occurred?(ulqSlow.left>0?3:2):null)}:before.camera,anchor(before.p1),anchor(before.p2))};
  }
  if(!manuallyPaused&&bp&&ichigoSuperPack){
    const old=before.p1.ichigoBisha,s=next.p1.ichigoBisha;
    if(frozenForm||bankaiFullFrozen(bankaiPack,before.p1)||bankaiSuperBishaFrozen(bankaiPack,before.p1)||isIchigoSuperBishaAction(old,ichigoSuperPack)&&old.focusOne)next={...next,camera:stepStockSingleFocus(before.camera,anchor(before.p1))};
    else if(bankaiFullFrozen(bankaiPack,next.p1)||bankaiSuperBishaFrozen(bankaiPack,next.p1)||bankaiFrozen(bankaiPack,next.p1)||bankaiFrozen(halfFormPack,next.p1)||isIchigoSuperBishaAction(s,ichigoSuperPack)&&s.focusOne)next={...next,camera:beginStockSingleFocus(next.camera)};
  }
  const recovery=stepStockTrainingRestore(prior.restore,stats(next),{worldRan,flags});
  const installed=install(next,recovery.receipt.patches);
  const kon=konLane?.finish(installed.p1),garra=garraLane?.finish(),sai=saiLane?.finish(installed.p1),tenten=tentenLane?.finish(),shikamaru=shikamaruLane?.finish(),suigetsu=suigetsuLane?.finish(),itachi=itachiLane?.finish(),tsunate=tsunateLane?.finish(),obito=obitoLane?.finish(),orihime=orihimeLane?.finish(),uryuu=uryuuLane?.finish(),yachiru=yachiruLane?.finish(),kenpachi=kenpachiLane?.finish(),byakuya=byakuyaLane?.finish(),white2=white2Lane?.finish(),minato=minatoLane?.finish(),shishio=shishioLane?.finish(),madara=madaraLane?.finish(),nemu=nemuLane?.finish(),tsuchikage=tsuchikageLane?.finish(installed.p1),kimimaro=kimimaroLane?.finish(),jiraiya=jiraiyaLane?.finish(),soifon=soifonLane?.finish(),rangiku=rangikuLane?.finish(),yamamoto=yamamotoLane?.finish(),padipata=padipataLane?.finish(),temari=temariLane?.finish(),yoruichi=yoruichiLane?.finish(installed.p1),halibel=halibelLane?.finish(),hinata=hinataLane?.finish(),ino=inoLane?.finish(),stake=stakeLane?.finish(),yin=yinLane?.finish(),grimmjow=grimmjowLane?.finish();
  const throughResidual=continuing&&before.freeze>1&&worldRan;
  const resumingHitstop=throughResidual&&!restarted&&installed.freeze>0;
  const state=seal(installed,recovery.state,owner.resources,{kon:kon?.state,garra:garra?.state,sai:sai?.state,tenten:tenten?.state,shikamaru:shikamaru?.state,suigetsu:suigetsu?.state,itachi:itachi?.state,tsunate:tsunate?.state,obito:obito?.state,orihime:orihime?.state,uryuu:uryuu?.state,yachiru:yachiru?.state,kenpachi:kenpachi?.state,byakuya:byakuya?.state,white2:white2?.state,minato:minato?.state,shishio:shishio?.state,madara:madara?.state,nemu:nemu?.state,tsuchikage:tsuchikage?.state,kimimaro:kimimaro?.state,jiraiya:jiraiya?.state,soifon:soifon?.state,rangiku:rangiku?.state,yamamoto:yamamoto?.state,padipata:padipata?.state,temari:temari?.state,yoruichi:yoruichi?.state,halibel:halibel?.state,hinata:hinata?.state,ino:ino?.state,stake:stake?.state,yin:yin?.state,grimmjow:grimmjow?.state},owner.effectRandom,sequential,
    {manuallyPaused,resumingHitstop,allowNarutoGuard:prior.allowNarutoGuard,groundDashSeat,allowGroundDashCross,airDashOnly,dashPack:owner.dashPack,dashFxPack:owner.dashFxPack,dash,ichigoDash,narutoJumpPack:owner.narutoJumpPack,ichigoJ3:owner.ichigoJ3,ichigoDownJ:owner.ichigoDownJ,ichigoUpJ:owner.ichigoUpJ,ichigoDownU:owner.ichigoDownU,ichigoUpU:owner.ichigoUpU,ichigoAirJ:owner.ichigoAirJ,ichigoAirU:owner.ichigoAirU});
  const receipt=freeze({kind:"training-step",verified:state.verified,paused:manuallyPaused,worldRan,
    hudRan:!manuallyPaused,hudBefore,restore:recovery.receipt,contacts:state.battle.contacts,...(ulqSlow?{[slowKey==="ulqSlow"?"ulquiorraSlow":slowKey]:freeze({...ulqSlow,speedPlus:ulqSlow.left>0?1/3:.5,animateGap:next.clock.snapshot().renderAnimateGap})}:{}),
    ...(hitstopScoped?{hitstop:freeze({before:before.freeze,after:installed.freeze,authorized,throughResidual,restarted})}:{}),
    ...(sai?{sai:sai.evidence}:{}),...(tenten?{tenten:tenten.evidence}:{}),...(shikamaru?{shikamaru:shikamaru.evidence}:{}),...(suigetsu?{suigetsu:suigetsu.evidence}:{}),...(itachi?{itachi:itachi.evidence}:{}),...(tsunate?{tsunate:tsunate.evidence}:{}),...(obito?{obito:obito.evidence}:{}),...(orihime?{orihime:orihime.evidence}:{}),...(uryuu?{uryuu:uryuu.evidence}:{}),...(yachiru?{yachiru:yachiru.evidence}:{}),...(kenpachi?{kenpachi:kenpachi.evidence}:{}),...(byakuya?{byakuya:byakuya.evidence}:{}),...(white2?{white2:white2.evidence}:{}),...(minato?{minato:minato.evidence}:{}),...(shishio?{shishio:shishio.evidence}:{}),...(madara?{madara:madara.evidence}:{}),...(nemu?{nemu:nemu.evidence}:{}),...(tsuchikage?{tsuchikage:tsuchikage.evidence}:{}),...(kimimaro?{kimimaro:kimimaro.evidence}:{}),...(jiraiya?{jiraiya:jiraiya.evidence}:{}),...(soifon?{soifon:soifon.evidence}:{}),...(rangiku?{rangiku:rangiku.evidence}:{}),...(yamamoto?{yamamoto:yamamoto.evidence}:{}),...(padipata?{padipata:padipata.evidence}:{}),...(temari?{temari:temari.evidence}:{}),...(yoruichi?{yoruichi:yoruichi.evidence}:{}),...(halibel?{halibel:halibel.evidence}:{}),...(hinata?{hinata:hinata.evidence}:{}),...(ino?{ino:ino.evidence}:{}),...(stake?{stake:stake.evidence}:{}),...(yin?{yin:yin.evidence}:{}),...(grimmjow?{grimmjow:grimmjow.evidence}:{}),
    kon:kon?signed(konReceipts,kon.evidence,owner.resources):null,
    garra:garra?signed(garraReceipts,garra.evidence,owner.resources):null,
    dash:signedDash(dash,owner.resources,owner.dashPack),...(ichigoDash?{ichigoDash:signedDash(ichigoDash,owner.resources,owner.dashPack)}:{}),
    ...(sequential?{assistAdmission:admission(conflict?null:reservationSeat,deniedSeats)}:{})});
  return freeze({state,receipt});
}
