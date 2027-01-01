// Source roles for the two existing opposite-faction ground encounters.
// Registration does not grant battle/result authority. The actual loader,
// mission, actor and one-shot contact owner still must be consumed in the
// common result runtime before it can issue a series or claim a clock.
import {isArcadeRenjiSecondRoundEnrollment} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {isStockArcadeBankaiThirdStage} from "./stock-arcade-bleach-third-ordinary.mjs";
import {ICHIGO_WANJIE_SOURCE,isOriginalIchigoWanjieEncounter} from "./original-stock-ichigo-wanjie.mjs";
import {isOriginalArcadeSecondFighter} from "./original-arcade-second-stage.mjs";
import {isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {ownsStockBattleLoadingReceipts,isVerifiedStockArcadeUryuuLoadingReceipt} from "./stock-loading-fighter-executor.mjs";
import {readStockFirstJHitVO} from "./stock-first-j.mjs";
const f=Object.freeze;
const k1=(power,hurtTime,first)=>f({frames:f([first,first+1]),vo:f({id:"k1",power,hitType:1,hitx:2,hity:0,hurtTime,hurtType:0,isBreakDef:false})});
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
 return roles=f({renji,[bankai.id]:bankai});
}
export const readStockArcadeBleachOrdinaryRoundSource=id=>Object.hasOwn(sourceRoles(),id)?sourceRoles()[id]:null;

export function readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts}={}){
 if(isArcadeRenjiSecondRoundEnrollment(mission,entry,resources,receipts))return sourceRoles().renji;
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
