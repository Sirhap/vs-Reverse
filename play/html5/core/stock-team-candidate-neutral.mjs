// Mode12 Level6 candidate neutral sample from the same original FighterAILogic
// table as base Naruto. Use exact signed per-fighter marker ranges, NOT an
// Arcade Level1 mission or a substituted fighter. Only neutral same-floor
// ordinary J/pursuit is admitted; high-Qi/other skills report boundaries.
import {isStockTeamExtraBasePair} from "./stock-team-ichigo-mirror.mjs";
import {readOriginalNarutoNeutralRange} from "./stock-cpu-opening-trial.mjs";
import {stockNarutoJRukiaStandingBody} from "./stock-naruto-j-rukia-hurt-source.mjs";
import {ownsStockTeamRukia} from "./stock-team-rukia-cpu.mjs";
import {ownsStockTeamReadyReceipt} from "./stock-team-loading.mjs";
import {isTrainingCandidateEntry} from "./stock-training-candidate-lane.mjs";
import {readArcadeCandidateNeutralGrant,readArcadeBleachFirstNeutralGrant,readArcadeBleachSecondNeutralGrant,readArcadeBleachThirdNeutralGrant,readArcadeBleachFourthNeutralGrant,readArcadeBleachSixthNeutralGrant,readArcadeBleachSeventhNeutralGrant,readArcadeBleachEighthNeutralGrant,readArcadeForestNeutralGrant,readArcadeRooftopNeutralGrant,readArcadeWaterfallNeutralGrant,readArcadeUchihaNeutralGrant,readArcadeHotSpringsNeutralGrant,readArcadeFiveKageNeutralGrant,readArcadeMadaraNeutralGrant,readStockTeamExtraNeutralGrant} from "./stock-arcade-candidate-ai.mjs";
import {traceStockLevel6Neutral} from "./stock-level6-neutral.mjs";
import {readStockTeamCpuPursuit,advanceStockTeamCpuPursuit} from "./stock-team-cpu-pursuit.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {intersectStockBodies} from "./stock-body-push.mjs";
const f=Object.freeze,idle=f({left:false,right:false,attack:false}),roles=f(["sasuke","chad","sakura","lee","neji","kakashi","renji","ichigo_zero","gaara","temari","killerbee","sasuke_xz","karin","juggo","itachi","naruto_xianren","jiraiya","orochimaru","pain","konan","madara","ichigo_wanjie","byakuya","kenpachi","ikkaku","toushirou","toushirou_wanjie","byakuya_wanjie","mayuri","ulquiorra","yin","aizen","didala","grimmjow","soifon","ichigo_neixu","ichigo_xuhua_half","kenshin","kakashi_sw","naruto_yw","sasuke_zy","obito","orihime","uryuu"]);
const keys=f(["attack","skill1","skill2","zhao1","zhao2","zhao3"]);
const grant=(id,key)=>readArcadeCandidateNeutralGrant(id,key)??readArcadeBleachFirstNeutralGrant(id,key)??readArcadeBleachSecondNeutralGrant(id,key)??readArcadeBleachThirdNeutralGrant(id,key)??readArcadeBleachFourthNeutralGrant(id,key)??readArcadeBleachSixthNeutralGrant(id,key)??readArcadeBleachSeventhNeutralGrant(id,key)??readArcadeBleachEighthNeutralGrant(id,key)??readArcadeForestNeutralGrant(id,key)??readArcadeRooftopNeutralGrant(id,key)??readArcadeWaterfallNeutralGrant(id,key)??readArcadeUchihaNeutralGrant(id,key)??readArcadeHotSpringsNeutralGrant(id,key)??readArcadeFiveKageNeutralGrant(id,key)??readArcadeMadaraNeutralGrant(id,key)??readStockTeamExtraNeutralGrant(id,key);
const place=(rect,a)=>rect&&({x:(a.renderX??a.x)+(a.facing===1?rect.x:-rect.x-rect.width),y:(a.renderY??a.y)+rect.y,width:rect.width,height:rect.height});
const ready=a=>a?.alive===true&&a.actionState===0&&!a.inAir&&a.grounded===true&&["idle","walk"].includes(a.pose)&&(a.hitGap??0)===0&&
  Number.isFinite(a.x)&&Number.isFinite(a.renderX)&&a.cachedBodyFrame===a.frame&&a.y===570;
const snapshot=a=>({state:a.actionState,pose:a.pose,alive:a.alive,inAir:a.inAir===true,x:a.renderX,y:a.renderY,
 facing:a.facing,energy:a.energy,qi:a.qi??0});
export const supportsStockTeamCandidateCpuId=id=>roles.includes(id)&&keys.every(key=>grant(id,key)!==null);
export const supportsStockTeamCandidateCpu=entry=>isTrainingCandidateEntry(entry)&&supportsStockTeamCandidateCpuId(entry.id);
export function createStockTeamCandidateCpu(entry,{rng=Math.random,pursuit=null}={}){
 return supportsStockTeamCandidateCpu(entry)?createNeutral(entry.id,rng,"ichigo",null,pursuit):null;
}
export function createStockTeamBasePairCpu(resources,opponent,{rng=Math.random,pursuit=null}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[1].includes(opponent)||!isStockTeamExtraBasePair(resources.teams[0][0].id,opponent.id))return null;
 return createNeutral(opponent.id,rng,resources.teams[0][0].id,null,pursuit);
}
export function createStockTeamRukiaCpu(resources,member,{rng=Math.random,pursuit=null}={}){
 if(!ownsStockTeamReadyReceipt(resources,resources?.receipt)||!resources.teams[1].includes(member))return null;
 const player=resources.teams[0][0];
 if(ownsStockTeamRukia(player)&&member.id==="naruto")return createNeutral(member.id,rng,player.id,stockNarutoJRukiaStandingBody,pursuit);
 if(!ownsStockTeamRukia(member)||!keys.every(k=>grant(member.id,k)))return null;
 return createNeutral(member.id,rng,"ichigo",null,pursuit);
}
function createNeutral(id,rng,playerId="ichigo",selectedPlayerBody=null,pursuit=null){
 let commands=idle,commandsUsed=idle,moveFrame=0,lastDecision=null,contacts=0,phase="waiting";
 const ranges=Object.fromEntries(keys.map(k=>[k,id==="naruto"?{body:readOriginalNarutoNeutralRange(k),breaks:k==="skill1"}:grant(id,k)]));
 return f({next({enabled}){if(!enabled||pursuit&&readStockTeamCpuPursuit(pursuit)===null)commands=idle;commandsUsed=commands;return commandsUsed;},
  afterWorld(state,previous,enabled){
   if(!enabled||state.tick===previous.tick||state.phase!=="battle"||pursuit&&readStockTeamCpuPursuit(pursuit,state.p2)===null){commands=idle;return;}
   if(state.contacts.some(c=>c.attacker==="p2"&&c.target==="p1"))contacts++;
   if(state.freeze>0){commands=idle;return;}
   const a=state.p1,b=state.p2;
   if(!state.animation)return;
   if(a.id!==playerId||b.id!==id||state.mode!==12||!(ready(a)&&ready(b))||a.facing!==-b.facing||b.facing!==Math.sign(a.x-b.x)){
     commands=idle;phase="waiting";return;
   }
   if((b.qi??0)>=100){commands=idle;phase="unsupported-high-qi";lastDecision=f({boundary:"candidate-high-qi",id:b.id,qi:b.qi,commands});return;}
   const target=place(selectedPlayerBody??readStockFirstJFrame(a.id,a.frame)?.body??readStockFirstJFrame(a.id,1)?.body,a);
   if(!target){commands=idle;phase="waiting";return;}
   const inRange=Object.fromEntries(keys.map(k=>[k,Boolean(ranges[k].body&&intersectStockBodies(place(ranges[k].body,b),target))]));
   const breaksDefense=Object.fromEntries(keys.map(k=>[k,ranges[k].breaks]));
   const moveFrameBefore=pursuit?readStockTeamCpuPursuit(pursuit,b):moveFrame;
   const result=traceStockLevel6Neutral({cpu:snapshot(b),target:snapshot(a),moveFrame:moveFrameBefore,rng,
     fixture:{level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,inRange,breaksDefense}});
   commands=result?.commands??idle;
   // A detached-arrow J can be granted while the pursuer is still outside
   // the 40px keep range. FighterMcCtrler dispatches the granted J before
   // directional movement; do not make that source attack a rejected walk.
   if(id==="uryuu"&&commands.attack)commands=f({...commands,left:false,right:false});
   if(result){if(pursuit)advanceStockTeamCpuPursuit(pursuit,b,result);else moveFrame=result.nextMoveFrame;}
   phase=result?.boundary?"unsupported-decision":result?"neutral":"waiting";
   lastDecision=result?f({type:"source-level6-candidate-neutral",id:b.id,tick:state.outerTick,
     moveFrameBefore,moves:result.nextMoveFrame,target:playerId,inAttackRange:inRange.attack,draws:result.draws,boundary:result.boundary,commands}):null;
  },
  read:()=>f({scope:"bounded-team-level6-candidate",id,target:playerId,sourceLevel:6,sourcePursuit:pursuit?readStockTeamCpuPursuit(pursuit):moveFrame,controlledTape:false,aiCertified:false,phase,commandsUsed,contacts,lastDecision})});
}
