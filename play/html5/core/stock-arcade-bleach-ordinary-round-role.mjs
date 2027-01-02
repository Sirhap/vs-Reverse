// Source roles for the existing opposite-faction ground encounters.
// Registration does not grant battle/result authority. The actual loader,
// mission, actor and one-shot contact owner still must be consumed in the
// common result runtime before it can issue a series or claim a clock.
import {isArcadeRenjiSecondRoundEnrollment} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {isStockArcadeBankaiThirdStage} from "./stock-arcade-bleach-third-ordinary.mjs";
import {ICHIGO_WANJIE_SOURCE,isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {ownsStockBattleLoadingReceipts,isVerifiedStockArcadeUryuuLoadingReceipt} from "./stock-loading-fighter-executor.mjs";
import {isStockArcadeOppositeWinnerFourthStage} from "./stock-arcade-winner-flow.mjs";
import {readStockArcadeOppositeWinnerSource} from "./stock-arcade-opposite-stage-source.mjs";
import {isOriginalKenpachiReactions} from "./original-stock-kenpachi.mjs";
import {isVerifiedOriginalMode40ZoulangPack} from "./original-mode40-zoulang-resources.mjs";
import {isTrainingYachiruAssistResources} from "./original-training-yachiru-assist-resources.mjs";
import {enterKenpachiFirstJ,stepKenpachiFirstJ} from "./stock-kenpachi-first-j.mjs";
import {isStockArcadeOppositeWinnerFifthStage} from "./stock-arcade-winner-flow.mjs";
import {ICHIGO_XUHUA_SOURCE,isOriginalIchigoXuhuaEncounter} from "./original-stock-ichigo-xuhua.mjs";
import {isVerifiedOriginalMode40ShihunjietongdaoPack} from "./original-mode40-shihunjietongdao-resources.mjs";
import {isOriginalArcadeOrihime} from "./original-arcade-orihime-resources.mjs";
import {enterIchigoXuhuaFirstJ,stepIchigoXuhuaFirstJ} from "./stock-ichigo-xuhua-first-j.mjs";
import {isStockArcadeOppositeWinnerSixthStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalToushirouWanjieReactions} from "./original-stock-toushirou-wanjie.mjs";
import {isVerifiedOriginalMode40ShuangjiPack} from "./original-mode40-shuangji-resources.mjs";
import {isTrainingKenpachiAssistResources} from "./original-training-kenpachi-assist-resources.mjs";
import {enterToushirouWanjieFirstJ,stepToushirouWanjieFirstJ} from "./stock-toushirou-wanjie-first-j.mjs";
import {isStockArcadeOppositeWinnerSeventhStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalYinReactions} from "./original-stock-yin.mjs";
import {isVerifiedOriginalMode40JingyantinPack} from "./original-mode40-jingyantin-resources.mjs";
import {isTrainingGrimmjowAssistResources} from "./original-training-grimmjow-assist-resources.mjs";
import {enterYinFirstJ,stepYinFirstJ} from "./stock-yin-first-j.mjs";
import {isStockArcadeOppositeWinnerEighthStage} from "./stock-arcade-winner-flow.mjs";
import {isOriginalAizenReactions} from "./original-stock-aizen.mjs";
import {isTrainingYinAssistResources} from "./original-training-yin-assist-resources.mjs";
import {enterAizenFirstJ,stepAizenFirstJ} from "./stock-aizen-first-j.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
const f=Object.freeze;
const k1=(power,hurtTime,first,hitx=2,hitType=1)=>f({frames:f([first,first+1]),vo:f({id:"k1",power,hitType,hitx,hity:0,hurtTime,hurtType:0,isBreakDef:false})});
let roles;
function sourceRoles(){
 if(roles)return roles;
 // Source shapes are exact original root placements (not image dimensions).
 const renji=f({id:"renji",index:1,map:"xianshi",assist:"kon",k1:k1(20,400,135),
   death:f({actorSymbol:696,heavy:3,hurt:1035,hurtShape:f([603,603,605,605,607,607,607,607]),bounce:1063,bounceShape:622,down:1072,downShape:624,deathVoiceId:1,win:f({first:1205,stop:1227})}),
   winner:f({start:1205,stop:1227,sound:1208,children:4,childrenFrom:1227})});
 const b=ICHIGO_WANJIE_SOURCE;
 const bankai=f({id:b.id,index:2,map:"liuhunjie",assist:"uryuu",k1:k1(30,300,148),
   death:f({actorSymbol:b.actor,heavy:b.heavy,hurt:b.hurt.first,hurtShape:f([1055,1055,1057,1057,1059,1059,1059,1059]),bounce:b.hurt.bounce,bounceShape:1075,down:b.hurt.down,downShape:1077,deathVoiceId:4,win:f({first:b.win.start,stop:b.win.stop})}),
   winner:f({start:b.win.start,stop:b.win.stop,sound:994,children:36,childrenFrom:b.win.stop})});
 const kenpachi=f({id:"kenpachi",index:3,map:"zoulang",assist:"yachiru",k1:k1(40,200,137,3),
   motion:f({symbol:503,hurt:1060,heavy:5,energy:100,enter:enterKenpachiFirstJ,step:stepKenpachiFirstJ,
     neutral:f([18,136,142,147,149,f(["zhao1"]),f([])]),dash:f([23,26,30,35])}),
   death:f({actorSymbol:503,heavy:5,hurt:1060,hurtShape:f([472,472,472,474,474,476,476,476]),bounce:1089,bounceShape:478,down:1096,downShape:482,
     deathVoiceId:1,win:f({first:1202,stop:1220})}),
   winner:f({start:1202,stop:1220,sound:1206,children:0})});
 const h=ICHIGO_XUHUA_SOURCE;
 const full=f({id:h.id,index:4,map:"shihunjietongdao",assist:"orihime",k1:k1(30,250,128,5),
   motion:f({symbol:h.actor,hurt:h.hurt.first,heavy:h.heavy,energy:100,enter:enterIchigoXuhuaFirstJ,step:stepIchigoXuhuaFirstJ,
     neutral:f([h.walk.last,126,132,139,139,f([]),f([])]),dash:f([h.dash.start,h.dash.launch,h.dash.brake,h.dash.idle])}),
   death:f({actorSymbol:h.actor,heavy:h.heavy,hurt:h.hurt.first,hurtShape:f([2252,2252,2254,2254,2256,2256,2256,2256]),bounce:h.hurt.bounce,bounceShape:2270,down:h.hurt.down,downShape:2272,
     deathVoiceId:4,win:f({first:h.win.start,stop:h.win.stop})}),
   winner:f({start:h.win.start,stop:h.win.stop,sound:null,children:36,childrenFrom:h.win.stop})});
 const ice=f({id:"toushirou_wanjie",index:5,map:"shuangji",assist:"kenpachi",
   k1:f({...k1(30,400,152,3),frames:f([152,153,154,155])}),
   motion:f({symbol:894,hurt:1039,heavy:4,energy:100,enter:enterToushirouWanjieFirstJ,step:stepToushirouWanjieFirstJ,
     neutral:f([15,150,158,163,167,f([]),f([])]),dash:f([20,21,27,30])}),
   death:f({actorSymbol:894,heavy:4,hurt:1039,hurtShape:f([870,870,872,872,874,874,874,874]),bounce:1067,bounceShape:493,down:1076,downShape:506,
     deathVoiceId:2,win:f({first:1206,stop:1230})}),
   winner:f({start:1206,stop:1230,sound:1212,children:6,childrenFrom:1212})});
 const yin=f({id:"yin",index:6,map:"jingyantin",assist:"grimmjow",k1:k1(20,300,153,5,2),
   motion:f({symbol:435,hurt:938,heavy:2,energy:100,enter:enterYinFirstJ,step:stepYinFirstJ,
     neutral:f([23,151,156,162,171,f([]),f([])]),dash:f([30,31,42,45])}),
   death:f({actorSymbol:435,heavy:2,hurt:938,hurtShape:f([409,409,411,411,413,413,413,413]),bounce:966,bounceShape:419,down:975,downShape:421,
     deathVoiceId:1,win:f({first:1106,stop:1128})}),
   winner:f({start:1106,stop:1128,sound:1108,children:0})});
 const aizen=f({id:"aizen",index:7,map:"shuangji",assist:"yin",k1:k1(30,300,180,3),
   motion:f({symbol:638,hurt:1464,heavy:3,energy:100,enter:enterAizenFirstJ,step:stepAizenFirstJ,
     neutral:f([27,177,185,191,196,f([]),f([])]),dash:f([39,40,45,48])}),
   death:f({actorSymbol:638,heavy:3,hurt:1464,hurtShape:f([586,586,588,588,588,588,588,588]),bounce:1492,bounceShape:592,down:1501,downShape:602,
     deathVoiceId:1,win:f({first:1627,stop:1672})}),
   winner:f({start:1627,stop:1672,sound:1630,children:0})});
 return roles=f({aizen,renji,[bankai.id]:bankai,kenpachi,[full.id]:full,[ice.id]:ice,[yin.id]:yin});
}
export const readStockArcadeBleachOrdinaryRoundSource=id=>Object.hasOwn(sourceRoles(),id)?sourceRoles()[id]:null;

export function isStockArcadeKenpachiFourthStage(mission){
 return isStockArcadeOppositeWinnerFourthStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter==="kenpachi"&&mission.p2.assister==="yachiru"&&
   mission.map==="zoulang"&&mission.attackRate===1&&mission.hpRate===1&&!!readStockArcadeOppositeWinnerSource(mission);
}

export function isStockArcadeFullHollowFifthStage(mission){
 return isStockArcadeOppositeWinnerFifthStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter===ICHIGO_XUHUA_SOURCE.id&&mission.p2.assister==="orihime"&&
   mission.map==="shihunjietongdao"&&mission.attackRate===1&&mission.hpRate===1&&!!readStockArcadeOppositeWinnerSource(mission);
}

export function isStockArcadeToushirouSixthStage(mission){
 return isStockArcadeOppositeWinnerSixthStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter==="toushirou_wanjie"&&mission.p2.assister==="kenpachi"&&
   mission.map==="shuangji"&&mission.attackRate===1&&mission.hpRate===1&&!!readStockArcadeOppositeWinnerSource(mission);
}
export function isStockArcadeYinSeventhStage(mission){
 return isStockArcadeOppositeWinnerSeventhStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter==="yin"&&mission.p2.assister==="grimmjow"&&
   mission.map==="jingyantin"&&mission.attackRate===1&&mission.hpRate===1&&!!readStockArcadeOppositeWinnerSource(mission);
}
export function isStockArcadeAizenEighthStage(mission){
 return isStockArcadeOppositeWinnerEighthStage(mission)&&mission.mode===20&&mission.phase==="ready"&&
   mission.p1.fighter==="naruto"&&mission.p1.assister==="kon"&&mission.p2.fighter==="aizen"&&mission.p2.assister==="yin"&&
   mission.map==="shuangji"&&mission.attackRate===1&&mission.hpRate===1&&!!readStockArcadeOppositeWinnerSource(mission);
}
export function readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts}={}){
 if(isArcadeRenjiSecondRoundEnrollment(mission,entry,resources,receipts))return sourceRoles().renji;
 if(isStockArcadeAizenEighthStage(mission)){
  if(resources?.mode!==20||resources.mission!==mission||resources.p2?.stageTwo!==entry||
    !isOriginalArcadeSecondFighter(entry,"aizen")||!isOriginalAizenReactions(entry.reactions)||
    !isVerifiedOriginalMode40ShuangjiPack(resources.map)||resources.map.scene!=="shuangji"||resources.map.stage.id!=="shuangji"||
    !ownsStockBattleLoadingReceipts(resources,receipts)||receipts[3]?.id!=="yin"||receipts[3].seat!==2||
    !isTrainingYinAssistResources(resources.enemyYin)||!resources.kon?.actor||!resources.enemyYin.actor||
    resources.kon.actor===resources.enemyYin.actor)return null;
  return sourceRoles().aizen;
 }
 if(isStockArcadeYinSeventhStage(mission)){
  if(resources?.mode!==20||resources.mission!==mission||resources.p2?.stageTwo!==entry||
    !isOriginalArcadeSecondFighter(entry,"yin")||!isOriginalYinReactions(entry.reactions)||
    !isVerifiedOriginalMode40JingyantinPack(resources.map)||resources.map.scene!=="jingyantin"||resources.map.stage.id!=="jingyantin"||
    !ownsStockBattleLoadingReceipts(resources,receipts)||receipts[3]?.id!=="grimmjow"||receipts[3].seat!==2||
    !isTrainingGrimmjowAssistResources(resources.enemyGrimmjow)||!resources.kon?.actor||!resources.enemyGrimmjow.actor||
    resources.kon.actor===resources.enemyGrimmjow.actor)return null;
  return sourceRoles().yin;
 }
 if(isStockArcadeToushirouSixthStage(mission)){
  if(resources?.mode!==20||resources.mission!==mission||resources.p2?.stageTwo!==entry||
    !isOriginalArcadeSecondFighter(entry,"toushirou_wanjie")||!isOriginalToushirouWanjieReactions(entry.reactions)||
    !isVerifiedOriginalMode40ShuangjiPack(resources.map)||resources.map.scene!=="shuangji"||resources.map.stage.id!=="shuangji"||
    !ownsStockBattleLoadingReceipts(resources,receipts)||receipts[3]?.id!=="kenpachi"||receipts[3].seat!==2||
    !isTrainingKenpachiAssistResources(resources.enemyKenpachi)||!resources.kon?.actor||!resources.enemyKenpachi.actor||
    resources.kon.actor===resources.enemyKenpachi.actor)return null;
  return sourceRoles().toushirou_wanjie;
 }
 if(isStockArcadeFullHollowFifthStage(mission)){
  if(resources?.mode!==20||resources.mission!==mission||resources.p2?.stageTwo!==entry||
    !isOriginalArcadeSecondFighter(entry,ICHIGO_XUHUA_SOURCE.id)||!isOriginalIchigoXuhuaEncounter(entry.reactions)||
    !isVerifiedOriginalMode40ShihunjietongdaoPack(resources.map)||resources.map.scene!=="shihunjietongdao"||resources.map.stage.id!=="shihunjietongdao"||
    !ownsStockBattleLoadingReceipts(resources,receipts)||receipts[3]?.id!=="orihime"||receipts[3].seat!==2||
    !isOriginalArcadeOrihime(resources.enemyOrihime)||!resources.kon?.actor||!resources.enemyOrihime.actor||
    resources.kon.actor===resources.enemyOrihime.actor)return null;
  return sourceRoles()[ICHIGO_XUHUA_SOURCE.id];
 }
 if(isStockArcadeKenpachiFourthStage(mission)){
  if(resources?.mode!==20||resources.mission!==mission||resources.p2?.stageTwo!==entry||
    !isOriginalArcadeSecondFighter(entry,"kenpachi")||!isOriginalKenpachiReactions(entry.reactions)||
    !isVerifiedOriginalMode40ZoulangPack(resources.map)||resources.map.scene!=="zoulang"||resources.map.stage.id!=="zoulang"||
    !ownsStockBattleLoadingReceipts(resources,receipts)||receipts[3]?.id!=="yachiru"||receipts[3].seat!==2||
    !isTrainingYachiruAssistResources(resources.enemyYachiru)||!resources.kon?.actor||!resources.enemyYachiru.actor||
    resources.kon.actor===resources.enemyYachiru.actor)return null;
  return sourceRoles().kenpachi;
 }
 if(!isStockArcadeBankaiThirdStage(mission)||resources?.mode!==20||resources.mission!==mission||
   resources.p2?.stageTwo!==entry||!isOriginalArcadeSecondFighter(entry,"ichigo_wanjie")||!isOriginalIchigoWanjieEncounter(entry.reactions)||
   !isVerifiedOriginalMode40LiuhunjiePack(resources.map)||resources.map.scene!=="liuhunjie"||resources.map.stage.id!=="liuhunjie"||
   !ownsStockBattleLoadingReceipts(resources,receipts)||!isVerifiedStockArcadeUryuuLoadingReceipt(receipts[3])||
   !resources.kon?.actor||!resources.enemyUryuu?.actor||resources.kon.actor===resources.enemyUryuu.actor)return null;
 return sourceRoles().ichigo_wanjie;
}
const sameHit=(actual,source)=>Object.keys(source).every(k=>Object.hasOwn(actual??{},k)&&actual[k]===source[k]);

// Pure ground-shape qualification; intentionally does not claim strike/KO or
// create a completion receipt. Wall/air/guard/skill and lethal simultaneous
// paths stay distinct. Reuse the enrolled role, never a caller-supplied copy.
export function qualifyStockArcadeBleachOrdinaryGroundK1({role,mode,stage,attacker:a,victim:b,hit,autoEndRoundAble,endLocked,isTimerOver,simultaneous=false,counterContact=false}={}){
 if(!role||role!==readStockArcadeBleachOrdinaryRoundSource(role.id)||mode!==20||stage?.id!==role.map||
   autoEndRoundAble!==true||endLocked!==false||isTimerOver!==false||simultaneous||counterContact||
   !a||!b||!hit||hit.detached||hit.detachedArrow||hit.hpAfter!==0||hit.hpBefore!==b.hp||
   !(b.hp>0)||a.actionState!==10||a.actionLabel!=="砍1"||
   b.defenseActive||b.actionState===20||b.steel||b.canBeHit!==true||(b.hitGap??0)!==0)return null;
 const p1=a.id==="naruto"&&b.id===role.id&&a.slot==="p1"&&b.slot==="p2",p2=a.id===role.id&&b.id==="naruto"&&a.slot==="p2"&&b.slot==="p1";
 if(!p1&&!p2||![a,b].every(v=>v.actorSymbol===(v.id==="naruto"?737:role.death.actorSymbol)&&
   v.heavy===(v.id==="naruto"?3:role.death.heavy)&&v.attackRate===1&&v.alive===true&&v.grounded===true&&v.inAir===false&&v.isTouchBottom===true&&!v.isTouchSide&&
   v.y===stage.playerBottom&&v.x>stage.left&&v.x<stage.right&&[1,-1].includes(v.facing)&&v.cachedBodyFrame===v.frame))return null;
 const vo=p1?readStockFirstJHitVO("naruto"):role.k1.vo,frames=p1?[132,133]:role.k1.frames,rect=hit.hitRect,pushX=vo.hitx*a.facing;
 if(b.hp>vo.power||!sameHit(hit.hitVO,vo)||hit.frame!==a.frame||!frames.includes(hit.frame)||
   !rect||![rect.x,rect.y,rect.width,rect.height].every(Number.isFinite)||rect.width<=0||rect.height<=0||
   (p1?(a.active!=="attack"||hit.attacker!=="naruto"||hit.target!==role.id||hit.power!==vo.power||hit.pushX!==pushX):
     (a.active!=="candidate-j"||hit.attacker!=="p2"||hit.target!=="p1"||hit.hitType!==vo.hitType||hit.hurtVelocity?.x!==pushX||hit.hurtVelocity?.y!==0)))return null;
 return f({seat:p1?1:2,pushX});
}

// Only living unequal ordinary idle leads may finish the zero world callback.
// This is a source shape gate, not a clock receipt or result. The enrolled
// stage and actual actors must still be validated by the host/result owner.
export function qualifyStockArcadeBleachOrdinaryTimeout({role,mode,stage,p1:a,p2:b}={}){
 if(role!==readStockArcadeBleachOrdinaryRoundSource("ichigo_wanjie")||mode!==20||stage?.id!==role.map||
   a?.id!=="naruto"||a.slot!=="p1"||b?.id!==role.id||b.slot!=="p2"||
   !Number.isFinite(a.hp)||!Number.isFinite(b.hp)||a.hp<=0||b.hp<=0||a.hp===b.hp)return false;
 return [a,b].every(v=>v.actorSymbol===(v.id==="naruto"?737:role.death.actorSymbol)&&v.alive===true&&
   v.heavy===(v.id==="naruto"?3:role.death.heavy)&&v.attackRate===1&&v.grounded===true&&v.inAir===false&&
   v.isTouchBottom===true&&!v.isTouchSide&&v.y===stage.playerBottom&&v.x>stage.left&&v.x<stage.right&&
   v.active==="move"&&v.pose==="idle"&&v.actionState===0&&v.frame===1&&v.cachedBodyFrame===1&&
   v.vecX===0&&v.vecY===0&&!v.vec2X&&!v.vec2Y&&!v.candidateJ);
}
