import {readStockArcadeBleachOrdinaryRoundRole,readStockArcadeBleachOrdinaryRoundSource,qualifyStockArcadeBleachOrdinaryGroundK1} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {isArcadeRenjiSecondRoundEnrollment} from "./stock-arcade-bleach-second-round-enrollment.mjs";
import {ownsBattleTimeout} from "./battle-clock.mjs";
import {ownsStockNormalJKo} from "./stock-normal-j-ko.mjs";
// Paint only the verified fighter's result rows. Ordinary KOs retain their down cel;
// doLose (state 62) and living getup are NOT called by GameEndCtrl on a round loss.
import {ownsStockTeamFinalRenji} from "./stock-team-battle-world.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isRoundCandidate,isForestRoundCandidate} from "./stock-arcade-round-candidate.mjs";
const win=Object.freeze({
  uryuu:{start:1149,stop:1176,sound:1152,children:0,ko:[985,992,1013,1022]},
  chad:{start:1021,stop:1140,sound:1029,children:0,ko:[859,866,887,896]},
  ichigo_zero:{start:767,stop:789,sound:772,children:12,childrenFrom:767,ko:[604,611,632,641]},
  madara:{start:1114,stop:1148,sound:1116,children:15,childrenFrom:1114,ko:[935,942,963,972]},
  pain:{start:1323,stop:1345,sound:1323,children:0,ko:[1151,1158,1179,1188]},
  konan:{start:1117,stop:1186,sound:1120,children:0,ko:[946,953,974,983]},
  naruto_xianren:{start:1241,stop:1276,sounds:[1248,1257],children:0,ko:[1091,1098,1119,1128]},
  jiraiya:{start:1198,stop:1220,sound:1200,children:0,ko:[1001,1008,1029,1038]},
  orochimaru:{start:1220,stop:1253,sound:1223,children:0,ko:[1022,1029,1050,1059]},
  itachi:{start:1140,stop:1162,sound:1143,children:0,ko:[968,975,996,1005]},
  karin:{start:1150,stop:1219,sounds:[1167,1183],children:0,ko:[989,996,1018,1025]},
  sasuke_xz:{start:1521,stop:1543,sound:1523,children:4,childrenFrom:1526,ko:[1312,1319,1340,1349]},
  juggo:{start:1258,stop:1280,sound:1261,children:0,ko:[1085,1092,1114,1121]},
  gaara:{start:1192,stop:1214,sound:1195,children:6,ko:[1005,1012,1034,1041]},
  temari:{start:1141,stop:1178,sounds:[1158,1172],children:0,ko:[978,985,1006,1015]},
  killerbee:{start:1182,stop:1204,sound:1184,children:0,ko:[1018,1025,1046,1055]},
  renji:{start:1205,stop:1227,sound:1208,children:4,childrenFrom:1227,ko:[1035,1042,1063,1072]},
  lee:{start:1158,stop:1180,sound:1161,children:0,ko:[987,994,1015,1024]},
  kakashi:{start:1329,stop:1351,sound:null,children:4,ko:[1164,1171,1193,1200]},
  neji:{start:1158,stop:1172,sound:1161,children:8,ko:[962,969,990,999]},
  sakura:{start:1097,stop:1119,sound:1100},sasuke:{start:969,stop:991,sound:972},
});
const poses=new WeakMap();
function profileFor(id){
 const source=readStockArcadeBleachOrdinaryRoundSource(id);
 return win[id]??(source?{...source.winner,ko:[source.death.hurt,source.death.hurt+7,source.death.bounce,source.death.down]}:null);
}
function own(entry,state){const s=Object.freeze(state);poses.set(s,entry);return s;}
export function createCandidateRoundWinner(entry,{seat=2,resources=null,member=null,teamSwap=null}={}){
  if(["ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"].includes(entry?.id)||entry?.id==="renji"&&(seat!==1||!ownsStockTeamFinalRenji(teamSwap,resources)))return null;
  if(seat!==2&&(seat!==1||!["lee","renji"].includes(entry?.id)||!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[0].includes(member)||member.pack.stageTwo!==entry||member.seat!==1))return null;
  if(!isRoundCandidate(entry)||!win[entry.id]||entry.id==="sakura"&&!entry.actor.reactions)return null;
  const first=entry.id==="gaara"?entry.reactions.pose("win",0):{frame:win[entry.id].start,child:["madara","ichigo_zero"].includes(entry.id)?2:0};
  return own(entry,{id:entry.id,seat,actionState:61,...first,sound:entry.id==="pain"?entry.reactions.sound(first.frame):null,...(entry.id==="gaara"?{age:0}:{})});
}
// Renji's original P2 victory may be opened only by the real R2 outcome.
// The older TEAM final-Renji seat1 gate remains unchanged.
export function createArcadeRenjiSecondRoundWinner(entry,{mission,resources,receipts,battle,outcome}={}){
  const role=readStockArcadeBleachOrdinaryRoundRole({mission,entry,resources,receipts});
  if(!role||!["renji","ichigo_wanjie"].includes(role.id)||battle?.mode!==20||
    battle.arcadeMission!==mission||battle.stage!==resources.map.stage||outcome?.winner!==2||outcome.loser!==1||outcome.draw!==false||
    battle.p1?.id!=="naruto"||battle.p2?.id!==role.id||battle.p2.alive!==true||battle.p2.hp<=0)return null;
  const ko=battle.phase==="ko-result"&&outcome.cause==="ko"&&ownsStockNormalJKo(battle.ko,20,mission,entry)&&battle.ko.result.winner===2&&battle.p1.hp===0&&battle.p1.alive===false;
  const time=battle.phase==="time-over"&&outcome.cause==="time-over"&&battle.ordinaryTimeoutWorld===true&&
    ownsBattleTimeout(battle.clock,battle.result)&&battle.result.round===battle.clock.snapshot().round&&
    battle.result.outcome?.winner===2&&battle.result.outcome.loser===1&&battle.result.outcome.draw===false&&
    battle.p1.alive===true&&battle.p1.hp>0&&battle.p2.hp>battle.p1.hp;
  if(!ko&&!time)return null;
  return own(entry,{id:role.id,seat:2,actionState:61,frame:role.winner.start,child:0,sound:null});
}
export function advanceCandidateRoundWinner(entry,pose,animation){
  if(!isRoundCandidate(entry)||poses.get(pose)!==entry)return null;
  if(!animation)return pose.sound?own(entry,{...pose,sound:null}):pose;
  const p=profileFor(entry.id);
  if(entry.id==="gaara"){
    const age=pose.age+1,frame=entry.reactions.pose("win",age);
    if(!frame)return null;
    return own(entry,{...pose,...frame,age,sound:frame.frame===p.sound&&frame.frame!==pose.frame?entry.reactions.sound(frame.frame):null});
  }
  const frame=Math.min(p.stop,pose.frame+1);
  const count=p.children??4;
  return own(entry,{...pose,frame,child:!count||frame<(p.childrenFrom??p.stop)?0:pose.frame<(p.childrenFrom??p.stop)?2:pose.child%count+1,
    sound:frame!==p.sound&&!p.sounds?.includes(frame)?null:isForestRoundCandidate(entry)?(entry.id==="neji"?entry.reactions.sounds(frame)[0]:entry.reactions.sound(frame)):entry.sound(frame)});
}
export function drawCandidateRoundActor(entry,ctx,a){
  if(!isRoundCandidate(entry,a?.id)||!a)return false;
  const {timeline,visualFrame:frame,childFrame=0}=a,p=profileFor(entry.id);
  if(!p)return false;
  const ko=p.ko??(entry.id==="sakura"?[932,939,961,968]:[798,805,826,835]);
  if(!(timeline==="victory"&&frame>=p.start&&frame<=p.stop||
    timeline==="hurt"&&frame>=ko[0]&&frame<=ko[1]||timeline==="ko-actor"&&(frame===ko[2]||frame===ko[3])))return false;
  const x=a.renderX??a.x,y=a.renderY??a.y,child=timeline==="victory"?childFrame:0;
  if(timeline==="victory"&&frame===p.stop&&(p.children===0?child!==0:!Number.isInteger(child)||child<1||child>(p.children??4)))return false;
  if(isForestRoundCandidate(entry))return entry.reactions.draw(ctx,frame,x,y,a.facing,entry.id==="neji"||entry.id==="gaara"?child:Math.max(0,child-1));
  return entry.id==="sakura"?entry.actor.draw(ctx,{frame,child,x,y,facing:a.facing}):
    entry.actor.draw(ctx,frame,x,y,a.facing,child?child-1:0);
}
