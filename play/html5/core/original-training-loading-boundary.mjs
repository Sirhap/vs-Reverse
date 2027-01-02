import {loadOriginalArcadeIchigoPacks} from "./original-arcade-ground-u.mjs";
import {loadOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {loadOriginalArcadeShikamaru} from "./original-arcade-shikamaru-resources.mjs";
import {loadOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {loadOriginalArcadeObito} from "./original-arcade-obito-resources.mjs";
import {loadOriginalArcadeTsunate} from "./original-arcade-tsunate-resources.mjs";
import {loadOriginalArcadeItachiAssist} from "./original-arcade-itachi-assist-resources.mjs";
import {loadOriginalArcadeSuigetsu} from "./original-arcade-suigetsu-resources.mjs";
import {loadTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {loadTrainingShishioAssistResources} from "./original-training-shishio-assist-resources.mjs";
import {loadTrainingMinatoAssistResources} from "./original-training-minato-assist-resources.mjs";
import {loadTrainingWhite2AssistResources} from "./original-training-white2-assist-resources.mjs";
import {loadTrainingByakuyaAssistResources} from "./original-training-byakuya-assist-resources.mjs";
import {loadTrainingMadaraAssistResources} from "./original-training-madara-assist-resources.mjs";
import {loadTrainingNemuAssistResources} from "./original-training-nemu-assist-resources.mjs";
import {loadTrainingTsuchikageAssistResources} from "./original-training-tsuchikage-assist-resources.mjs";
import {loadTrainingKimimaroAssistResources} from "./original-training-kimimaro-assist-resources.mjs";
import {loadTrainingJiraiyaAssistResources} from "./original-training-jiraiya-assist-resources.mjs";
import {loadTrainingSoifonAssistResources} from "./original-training-soifon-assist-resources.mjs";
import {loadTrainingRangikuAssistResources} from "./original-training-rangiku-assist-resources.mjs";
import {loadTrainingYamamotoAssistResources} from "./original-training-yamamoto-assist-resources.mjs";
import {loadTrainingPadipataAssistResources} from "./original-training-padipata-assist-resources.mjs";
import {loadTrainingTemariAssistResources} from "./original-training-temari-assist-resources.mjs";
import {loadTrainingYoruichiAssistResources} from "./original-training-yoruichi-assist-resources.mjs";
import {loadTrainingHalibelAssistResources} from "./original-training-halibel-assist-resources.mjs";
import {loadTrainingHinataAssistResources} from "./original-training-hinata-assist-resources.mjs";
import {loadTrainingInoAssistResources} from "./original-training-ino-assist-resources.mjs";
import {loadTrainingStakeAssistResources} from "./original-training-stake-assist-resources.mjs";
import {loadTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {loadTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {loadTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {loadTrainingUryuuAssistResources} from "./original-training-uryuu-assist-resources.mjs";
import {loadTrainingOrihimeAssistResources} from "./original-training-orihime-assist-resources.mjs";
import {loadTrainingObitoAssistResources} from "./original-training-obito-assist-resources.mjs";
import {loadTrainingTsunateAssistResources} from "./original-training-tsunate-assist-resources.mjs";
import {loadTrainingItachiAssistResources} from "./original-training-itachi-assist-resources.mjs";
import {loadOriginalSuigetsu} from "./original-stock-suigetsu.mjs";
import {loadOriginalShikamaru} from "./original-stock-shikamaru.mjs";
import {loadOriginalTenten} from "./original-stock-tenten.mjs";
import {loadOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {loadTrainingSaiResources,loadArcadeEnemySaiResources} from "./original-training-sai-resources.mjs";
import {loadOriginalRukiaTrainingResource} from "./original-rukia-training-resources.mjs";
// Source-backed Mode40 loading pipeline. This bounded verified fixture has
// no battle build authority and never substitutes unsupported roster choices.
import * as assets from "./original-loading-chrome.mjs";
import * as panels from "./original-loading-selection-panels.mjs";
import * as catalog from "./original-loading-catalog.mjs";
import * as audioSource from "./original-loading-audio.mjs";
import * as motionApi from "./original-loading-motion.mjs";
import * as transitions from "./original-settlement-transition.mjs";
import * as state from "./stock-initial-loading-state.mjs";
import * as transfer from "./stock-selection-loading-transfer.mjs";
import {createStockLoadingAudio} from "./stock-loading-audio.mjs";
import {drawStockLoadingEntrance} from "./stock-loading-entrance-paint.mjs";
import {createStockLoadingFighterExecutor} from "./stock-loading-fighter-executor.mjs";
import {loadOriginalMode21FighterPacks} from "./original-mode21-fighter-resources.mjs";
import {loadOriginalMode21KonPacks} from "./original-mode21-kon-resources.mjs";
import {loadOriginalMode21GarraPacks} from "./original-mode21-garra-resources.mjs";
import {loadOriginalMode21XianshiPack} from "./original-mode21-xianshi-resources.mjs";
import {loadOriginalMode40ZoulangPack} from "./original-mode40-zoulang-resources.mjs";
import {loadOriginalMode40ShihunjietongdaoPack} from "./original-mode40-shihunjietongdao-resources.mjs";
import {loadOriginalMode40ShuangjiPack} from "./original-mode40-shuangji-resources.mjs";
import {loadOriginalMode40JingyantinPack} from "./original-mode40-jingyantin-resources.mjs";
import {loadOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {loadOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {loadOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {loadOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {loadOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {loadOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {loadOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {loadOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {loadOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {loadOriginalFightBgmTrack} from "./original-stock-fight-bgm.mjs";

const trainingMapLoaders=new Map([["xianshi",loadOriginalMode21XianshiPack],["liuhunjie",loadOriginalMode40LiuhunjiePack],["muyecun",loadOriginalMode40MuyecunPack],["jianchang",loadOriginalMode40JianchangPack],["senlin",loadOriginalMode40SenlinPack],["louding",loadOriginalMode40LoudingPack],["pubu",loadOriginalMode40PubuPack],["yuzhibocun",loadOriginalMode40YuzhibocunPack],["wenquan",loadOriginalMode40WenquanPack],["wuyingcun",loadOriginalMode40WuyingcunPack],["zoulang",loadOriginalMode40ZoulangPack],["shihunjietongdao",loadOriginalMode40ShihunjietongdaoPack],["shuangji",loadOriginalMode40ShuangjiPack],["jingyantin",loadOriginalMode40JingyantinPack]]);
function admitChoice(choice,{allowRukia,admitVillage,allowSai}){
  return choice?.mode===40&&choice.fighters?.length===2&&
    (choice.fighters[0]==="ichigo"||(allowRukia&&["rukia","rukia_shijie"].includes(choice.fighters[0])))&&(choice.fighters[1]==="naruto"||allowSai&&choice.fighters[0]==="ichigo"&&["sasuke","lee","neji","kakashi","sakura","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(choice.fighters[1])&&choice.mapId==="xianshi"&&choice.assists?.[0]==="kon")&&
    (choice.mapId==="xianshi"||(admitVillage&&choice.fighters[0]==="ichigo"&&["liuhunjie","muyecun","jianchang","senlin","louding","pubu","yuzhibocun","wenquan","wuyingcun","zoulang","shihunjietongdao","shuangji","jingyantin"].includes(choice.mapId)))&&
    choice.assists?.length===2&&(choice.assists[0]==="kon"||allowSai&&["sai","tenten","shikamaru","suigetsu","itachi","tsunate","obito","orihime","uryuu","yachiru","kenpachi","byakuya","ichigo_white2","minato","shishio","madara","nemu","tsuchikage","kimimaro","jiraiya","soifon","rangiku","yamamoto","ichigo_padipata","temari","yoruichi","halibel","hinata","ino","stake","yin","grimmjow"].includes(choice.assists[0])&&choice.fighters[0]==="ichigo"&&choice.mapId==="xianshi")&&choice.assists[1]==="garra";
}
export async function loadOriginalTrainingLoadingBoundary(ctx,{allowRukia=false,admitVillage=false,allowSai=false,arcade=false,allowIchigoGroundU=false}={}){
  const [chrome,labels,model,sound,transition]=await Promise.all([
    assets.loadOriginalLoadingChrome(),panels.loadOriginalLoadingSelectionPanels(),catalog.loadOriginalLoadingCatalog(),
    audioSource.loadOriginalLoadingAudio(),transitions.loadStockSettlementTransition(transitions.TRANSITION_PIN),
  ]);
  let motion=null;
  const dispose=()=>{
    for(const o of [chrome,labels,motion])o?.dispose?.();
    if(!transition?.dispose)for(const b of Object.values(transition?.images??{}))b.close?.();
    else transition.dispose();
  };
  if(!assets.isVerifiedOriginalLoadingChrome(chrome)||!panels.isVerifiedOriginalLoadingSelectionPanels(labels)||
     !catalog.isVerifiedOriginalLoadingCatalog(model)||!audioSource.isVerifiedOriginalLoadingAudio(sound)||
     !transitions.isVerifiedStockSettlementTransition(transition)){dispose();return null;}
  motion=await motionApi.loadOriginalLoadingMotion(chrome);
  if(!motionApi.isVerifiedOriginalLoadingMotion(motion)){dispose();return null;}
  const audio=createStockLoadingAudio(sound);
  async function loadMain(job){
    if(!arcade||job.id!=="ichigo")return loadOriginalMode21FighterPacks({...job,ichigoGroundU:allowIchigoGroundU&&!arcade,ichigoGroundUContact:allowIchigoGroundU&&!arcade,ichigoThrow:!arcade});
    return loadOriginalArcadeIchigoPacks(job);
  }
  return Object.freeze({
    chrome,panels:labels,catalog:model,state,transfer,motion,audio,freshAudio:()=>createStockLoadingAudio(sound),...(arcade?{arcadeMusic:audioSource.originalLoadingAudioBuffer(sound),arcadeTransition:transition}:{}),admitChoice:choice=>admitChoice(choice,{allowRukia,admitVillage,allowSai}),
    resources:Object.freeze({create:createStockLoadingFighterExecutor,loadTenten:arcade?loadOriginalTenten:allowSai?job=>loadOriginalTenten({...job,training:true}):null,loadShikamaru:allowSai&&!arcade?loadOriginalShikamaru:null,loadSuigetsu:allowSai&&!arcade?loadOriginalSuigetsu:null,loadItachi:allowSai&&!arcade?loadTrainingItachiAssistResources:null,loadTsunate:allowSai&&!arcade?loadTrainingTsunateAssistResources:null,loadObito:allowSai&&!arcade?loadTrainingObitoAssistResources:null,loadOrihime:allowSai&&!arcade?loadTrainingOrihimeAssistResources:null,loadUryuu:allowSai&&!arcade?loadTrainingUryuuAssistResources:null,loadYachiru:allowSai&&!arcade?loadTrainingYachiruAssistResources:null,loadKenpachi:allowSai&&!arcade?loadTrainingKenpachiAssistResources:null,loadByakuya:allowSai&&!arcade?loadTrainingByakuyaAssistResources:null,loadWhite2:allowSai&&!arcade?loadTrainingWhite2AssistResources:null,loadMinato:allowSai&&!arcade?loadTrainingMinatoAssistResources:null,loadShishio:allowSai&&!arcade?loadTrainingShishioAssistResources:null,loadMadara:allowSai&&!arcade?loadTrainingMadaraAssistResources:null,loadNemu:allowSai&&!arcade?loadTrainingNemuAssistResources:null,loadTsuchikage:allowSai&&!arcade?loadTrainingTsuchikageAssistResources:null,loadKimimaro:allowSai&&!arcade?loadTrainingKimimaroAssistResources:null,loadJiraiya:allowSai&&!arcade?loadTrainingJiraiyaAssistResources:null,loadSoifon:allowSai&&!arcade?loadTrainingSoifonAssistResources:null,loadRangiku:allowSai&&!arcade?loadTrainingRangikuAssistResources:null,loadYamamoto:allowSai&&!arcade?loadTrainingYamamotoAssistResources:null,loadPadipata:allowSai&&!arcade?loadTrainingPadipataAssistResources:null,loadTemari:allowSai&&!arcade?loadTrainingTemariAssistResources:null,loadYoruichi:allowSai&&!arcade?loadTrainingYoruichiAssistResources:null,loadHalibel:allowSai&&!arcade?loadTrainingHalibelAssistResources:null,loadHinata:allowSai&&!arcade?loadTrainingHinataAssistResources:null,loadIno:allowSai&&!arcade?loadTrainingInoAssistResources:null,loadStake:allowSai&&!arcade?loadTrainingStakeAssistResources:null,loadYin:allowSai&&!arcade?loadTrainingYinAssistResources:null,loadGrimmjow:allowSai&&!arcade?loadTrainingGrimmjowAssistResources:null,loadArcadeShikamaru:arcade?loadOriginalArcadeShikamaru:null,loadArcadeSuigetsu:arcade?loadOriginalArcadeSuigetsu:null,loadArcadeItachi:arcade?loadOriginalArcadeItachiAssist:null,loadArcadeTsunate:arcade?loadOriginalArcadeTsunate:null,loadArcadeObito:arcade?loadOriginalArcadeObito:null,loadArcadeOrihime:arcade?loadOriginalArcadeOrihime:null,load:async job=>(arcade&&["uryuu","chad","ichigo_zero","kakashi","lee","neji","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara"].includes(job.id)||allowSai&&["lee","neji","kakashi","temari","killerbee","gaara","karin","sasuke_xz","sasuke_zy","juggo","itachi","naruto_xianren","orochimaru","jiraiya","pain","konan","madara","uryuu","chad","ichigo_zero","aizen","didala","grimmjow","ikkaku","toushirou","toushirou_wanjie","yin","orihime","naruto_yw","obito","renji","byakuya","mayuri","ulquiorra","soifon","kakashi_sw","byakuya_wanjie","ichigo_wanjie","ichigo_xuhua_half","ichigo_neixu","kenshin","kenpachi"].includes(job.id)&&job.seat===2)?{stageTwo:await loadOriginalArcadeSecondFighter({...job,training:!arcade&&allowSai})}:(arcade&&["sakura","sasuke"].includes(job.id)||allowSai&&["sasuke","sakura"].includes(job.id)&&job.seat===2)?{candidate:await loadOriginalArcadeCandidateEntry({...job,combat:true,arcadeGuard:arcade&&job.id==="sakura",groundChain:!arcade&&job.id==="sasuke",training:!arcade&&allowSai})}:["rukia","rukia_shijie"].includes(job.id)?loadOriginalRukiaTrainingResource(job):loadMain(job),loadKon:loadOriginalMode21KonPacks,loadSai:arcade?loadArcadeEnemySaiResources:allowSai?loadTrainingSaiResources:null,
      loadGarra:loadOriginalMode21GarraPacks,loadMap:args=>trainingMapLoaders.get(args.id)?.(args),loadBgm:loadOriginalFightBgmTrack}),
    draw:drawStockLoadingEntrance,
    paintTransition(overlay){
      const r=transitions.findStockSettlementTransition(transition,overlay.direction,overlay.frame);
      if(!r||r.blank)return;
      ctx.drawImage(transition.images[overlay.direction],r.sx,r.sy,r.sw,r.sh,r.x,r.y,r.width,r.height);
    },
    dispose(){audio.destroy();dispose();},
  });
}
