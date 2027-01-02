import {ownsArcadeSakuraZhao2AirJTarget} from "./stock-arcade-candidate-strike.mjs";
import {ownsArcadeSasukeDownJ} from "./stock-arcade-sasuke-down-j.mjs";
import {ownsArcadeSasukeBisha,ownsArcadeSasukeBishaVictim} from "./stock-arcade-sasuke-bisha-host.mjs";
import {ownsArcadeSakuraBisha,ownsArcadeSakuraBishaVictim} from "./stock-arcade-sakura-bisha-host.mjs";
import {isArcadeSakuraIdleHurtResume,takeArcadeSakuraIdleHurtResume,isArcadeSakuraInterruptedHurt} from "./stock-arcade-candidate-hurt.mjs";
import {isOriginalArcadeCandidateEntry} from "./original-arcade-candidate-entry.mjs";
import {isOriginalStockSakuraGuard} from "./original-stock-sakura-guard.mjs";
const hurtResumeCommands=new WeakMap(),guardZhao2Commands=new WeakMap(),sasukeWalkSkillCommands=new WeakMap(),sasukeDownJCommands=new WeakMap(),sakuraNativeAirJCommands=new WeakMap();
function nativeSakuraAirJPair(a,v,mission,map){
 const j=a?.jumpTrack?.jumpState;
 return a?.id==="sakura"&&a.actorSymbol===629&&a.slot==="p2"&&a.active==="jump"&&a.pose==="jump"&&
  a.alive===true&&a.inAir===true&&!a.grounded&&a.isTouchSide===false&&a.frame===53&&a.cachedBodyFrame===53&&a.actionState===14&&a.facing===-1&&
  a.vecX===0&&a.vecY<0&&!a.vec2X&&!a.vec2Y&&!a.airJSpent&&!a.steel&&!a.defending&&!a.hurtOverride&&a.hitGap===0&&a.isAllowBeHit===true&&
  ownsArcadeTieredJumpTrack(a.jumpTrack,a,map)&&j.phase==="rise"&&j.jumpDelay===0&&j.jumpTimes===1&&j.airHitTimes!==0&&
  ownsArcadeSakuraZhao2AirJTarget(v,mission,map)&&v.x<a.x&&a.y<v.y;
}
export function takeArcadeSakuraNativeAirJGrant(a,v,command,mission,map){
 const r=sakuraNativeAirJCommands.get(command);
 if(!r||r.mission!==mission||r.map!==map||command.action!=="attackAIR"||!nativeSakuraAirJPair(a,v,mission,map)||
   r.track!==a.jumpTrack||r.x!==a.x||r.y!==a.y||r.hp!==a.hp||r.qi!==a.qi||r.v!==v.sakuraLift||r.targetHp!==v.hp)return false;
 sakuraNativeAirJCommands.delete(command);return true;
}
function warmIdle(a,id,slot,symbol,map){
 return a?.id===id&&a.slot===slot&&a.actorSymbol===symbol&&a.active==="move"&&a.pose==="idle"&&a.actionState===0&&a.frame===1&&a.cachedBodyFrame===1&&
   a.alive===true&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&a.isTouchSide===false&&a.y===map.stage.playerBottom&&
   [1,-1].includes(a.facing)&&a.vecX===0&&a.vecY===0&&!(a.vec2X??0)&&!(a.vec2Y??0)&&a.hitGap===0&&a.isAllowBeHit===true&&
   !a.defending&&!a.steel&&!a.hurtOverride&&[a.x,a.hp,a.qi,a.energy].every(Number.isFinite);
}
const downJPair=(a,v,map)=>warmIdle(a,"sasuke","p2",548,map)&&warmIdle(v,"ichigo","p1",642,map)&&a.facing===-v.facing&&Math.sign(v.x-a.x)===a.facing;
export function takeArcadeSasukeDownJGrant(a,v,command,mission,map){
 const r=sasukeDownJCommands.get(command);
 if(!r||r.mission!==mission||r.map!==map||command.action!=="skill1"||!downJPair(a,v,map)||
   a.x!==r.x||a.facing!==r.facing||a.hp!==r.hp||a.qi!==r.qi||a.energy!==r.energy||v.x!==r.targetX||v.hp!==r.targetHp||v.facing!==r.targetFacing)return false;
 sasukeDownJCommands.delete(command);return true;
}
function warmWalk(a,id,slot,symbol,speed,loopFrame,map,wall=false){
 return a?.id===id&&a.actorSymbol===symbol&&a.slot===slot&&a.active==="move"&&a.pose==="walk"&&a.actionState===0&&
   a.frame>=10&&a.frame<loopFrame&&a.cachedBodyFrame===a.frame&&a.alive===true&&a.grounded===true&&!a.inAir&&a.isTouchBottom===true&&a.isTouchSide===wall&&
   a.y===map.stage.playerBottom&&[1,-1].includes(a.facing)&&a.vecX===speed*a.facing&&a.vecY===0&&!(a.vec2X??0)&&!(a.vec2Y??0)&&
   a.hitGap===0&&a.isAllowBeHit===true&&!a.defending&&!a.steel&&!a.hurtOverride&&[a.x,a.hp].every(Number.isFinite);
}
function sasukeWalkSkillPair(a,v,map,action){return warmWalk(a,"sasuke","p2",548,8,23,map)&&warmWalk(v,"ichigo","p1",642,6,26,map)&&
   Math.sign(v.x-a.x)===a.facing&&(a.facing===v.facing||action==="zhao3"&&a.facing===-v.facing);}
// The true right wall clamps before the player's owed +3 walk step; a
// close signed body push then moves only the non-wall opponent. Capture
// that exact post-actor source position, never infer a permitted movement.
function rightwallZhao3Pair(a,v,map,action){
 return action==="zhao3"&&warmWalk(a,"sasuke","p2",548,8,23,map)&&warmWalk(v,"ichigo","p1",642,6,26,map,true)&&
   a.facing===1&&v.facing===1&&!a.isCross&&!v.isCross&&v.x===map.stage.right-7&&a.x<v.x;
}
function rightwallZhao3Push(a,v,map,action,entry){
 if(!rightwallZhao3Pair(a,v,map,action)||!isOriginalArcadeCandidateEntry(entry,"sasuke"))return null;
 const body=readIchigoNarutoJ1TargetBody(v.frame),other=entry.movement.bodyArea(a.frame,a.x,a.y,a.facing);
 const props=(q,b)=>({...q,body:b,fighterId:q.id,destroyed:false,isCross:!!q.isCross,heavy:3,speedPlus:.5});
 const push=body&&other&&resolveStockVillageBodyPush(props(v,world(body,v)),props(a,other),{renderHit:true,gameSpeedPlus:.5},entry);
 return push&&push.xA===v.x&&push.xB<a.x?push:null;
}
export function takeArcadeSasukeWalkSkill(a,v,command,mission,map,action){
 const r=sasukeWalkSkillCommands.get(command);if(!r||r.mission!==mission||r.map!==map||r.action!==action||command.action!==action||
   !(r.rightwall?rightwallZhao3Pair(a,v,map,action):sasukeWalkSkillPair(a,v,map,action))||
   a.x!==r.x||a.frame!==r.frame||a.facing!==r.facing||a.hp!==r.hp||a.qi!==r.qi||a.energy!==r.energy||v.hp!==r.targetHp||v.facing!==r.targetFacing||
   Math.abs(v.x-(r.targetX+(r.rightwall?0:3*r.targetFacing)))>1e-8)return false;
 sasukeWalkSkillCommands.delete(command);return true;
}
function warmSakuraGuardZhao2(a,map){
 return a?.id==="sakura"&&a.actorSymbol===629&&a.slot==="p2"&&isStockArcadeEnemyGuard(a)&&a.pose==="guard"&&
   a.frame===ARCADE_ENEMY_GUARD_PROFILES.sakura.hold&&a.cachedBodyFrame===a.frame&&a.alive===true&&a.grounded===true&&!a.inAir&&
   a.y===map.stage.playerBottom&&a.isTouchBottom===true&&a.isTouchSide===false&&a.defenseActive===true&&a.defending===true&&
   a.isDefensing===true&&a.defenseHiting===false&&a.defenseHold===0&&a.guardAdvance===0&&a.hitGap===0&&a.isAllowBeHit===true&&
   !a.steel&&!a.hurtOverride&&a.defenseRate===1&&a.flatDefense===0&&a.vecX===0&&a.vecY===0&&!(a.vec2X??0)&&!(a.vec2Y??0);
}
export function takeArcadeSakuraGuardZhao2(a,command,mission,entry){
 const lease=guardZhao2Commands.get(command);if(!lease||lease.mission!==mission||command.action!=="zhao2"||
   !isOriginalArcadeCandidateEntry(entry,"sakura")||!isOriginalStockSakuraGuard(entry.sakuraGuard)||!warmSakuraGuardZhao2(a,lease.map)||
   a.x!==lease.x||a.y!==lease.y||a.facing!==lease.facing||a.energy!==lease.energy||a.qi!==lease.qi||a.hp!==lease.hp)return false;
 guardZhao2Commands.delete(command);return true;
}

export function takeArcadeSakuraHurtResumeZhao2(a,command,mission,entry){
 const lease=hurtResumeCommands.get(command);
 if(!lease||lease.hurt!==a?.hurt||lease.mission!==mission||command.action!=="zhao2"||!takeArcadeSakuraIdleHurtResume(a,mission,entry))return false;
 hurtResumeCommands.delete(command);return true;
}
import {ownsArcadeSasukeUpJFly} from "./stock-arcade-sasuke-up-j-fly.mjs";
import {ownsArcadeSasukeZhao1,ownsArcadeSasukeZhao3,ownsArcadeSasukeZhao1Fly} from "./stock-arcade-sasuke-zhao1.mjs";
import {ownsArcadeIchigoAirU,ownsArcadeIchigoAirUShot,ownsArcadeIchigoAirUHurt} from "./stock-arcade-ichigo-air-u.mjs";
import {ownsArcadeIchigoGroundBisha,ownsArcadeIchigoBishaHurt,ownsArcadeIchigoGroundBishaShot} from "./stock-arcade-ichigo-ground-bisha.mjs";
import {readIchigoDownJBody} from "./stock-ichigo-down-j.mjs";
import {ownsArcadeIchigoUpJHurt} from "./stock-arcade-ichigo-up-j.mjs";
import {readIchigoUpJBody} from "./stock-ichigo-up-j.mjs";
import {selectUryuuSkill2NativeJumpAction} from "./stock-uryuu-ground.mjs";
import {ownsArcadeIchigoAirJ,ownsArcadeIchigoAirJHurt} from "./stock-arcade-ichigo-air-j.mjs";
import {ownsArcadeIchigoFloorDash,ownsArcadeIchigoAirDash} from "./stock-ground-dash.mjs";
import {readIchigoThirdJBody} from "./stock-ichigo-third-j.mjs";
import {ownsArcadeIchigoJ3Lift} from "./stock-arcade-ichigo-j3.mjs";
import {ownsArcadeIchigoDownJStrike,ownsArcadeIchigoUpJStrike,ownsArcadeIchigoJ3Strike,ownsArcadeSakuraSpecial,ownsArcadeSakuraLift,ownsArcadeSakuraJ2Strike,ownsArcadeSakuraJ3Strike,ownsArcadeSasukeJ2Strike,ownsArcadeSasukeJ3Strike,ownsArcadeSasukeUpJ} from "./stock-arcade-candidate-strike.mjs";
import {ownsArcadeRenjiZhao3Actor} from "./stock-arcade-renji-zhao3.mjs";
import {isStockArcadeKenpachiFourthStage,isStockArcadeFullHollowFifthStage,isStockArcadeToushirouSixthStage,isStockArcadeYinSeventhStage,isStockArcadeAizenEighthStage,readStockArcadeBleachOrdinaryRoundRole,readStockArcadeBleachOrdinaryRoundSource} from "./stock-arcade-bleach-ordinary-round-role.mjs";
import {isStockArcadeBankaiThirdStage,STOCK_ARCADE_BANKAI_ORDINARY} from "./stock-arcade-bleach-third-ordinary.mjs";
import {isVerifiedOriginalMode40LiuhunjiePack} from "./original-mode40-liuhunjie-resources.mjs";
import {isRenjiGuardLive} from "./stock-renji-guard.mjs";
import {ownsOneTailAirDash} from "./stock-arcade-naruto-four-tail-dash.mjs";
import {ownsOneTailAirJ,ownsOneTailAirU} from "./stock-arcade-naruto-one-tail-native-air.mjs";
import {ownsOneTailAirI} from "./stock-arcade-naruto-one-tail-air-i.mjs";
import {ownsFourTailAirU} from "./stock-arcade-naruto-four-tail-air-u.mjs";
import {ownsFourTailAirJ} from "./stock-arcade-naruto-four-tail-air-j.mjs";
import {isFourTailIBullet} from "./stock-arcade-naruto-four-tail-i.mjs";
import {isFourTailGroundShot} from "./stock-arcade-naruto-four-tail-u.mjs";
import {arcadeSourceDifficultyThreshold} from "./stock-arcade-difficulty-thresholds.mjs";
import {isArcadeNarutoDownShot,isNarutoDownShotActive} from "./stock-arcade-naruto-down-u.mjs";
import {ownsBleachArcadeTarget,isArcadeBleachJ4Fall,isArcadeBleachNativeJump,isArcadeUryuuGuard,isArcadeUryuuZhao1,isArcadeUryuuSkill1,isArcadeUryuuSkill2} from "./stock-arcade-bleach-naruto-strike.mjs";
import {isArcadeNarutoGroundShot} from "./stock-arcade-naruto-ground-u.mjs";
import {source as bleachFourthSource} from "./original-arcade-bleach-fourth-ai-data.mjs";
import {source as bleachFifthSource} from "./original-arcade-bleach-fifth-ai-data.mjs";
import {source as bleachSixthSource} from "./original-arcade-bleach-sixth-ai-data.mjs";
import {source as bleachSeventhSource} from "./original-arcade-bleach-seventh-ai-data.mjs";
import {source as bleachEighthSource} from "./original-arcade-bleach-eighth-ai-data.mjs";
import {source as bleachSecondSource} from "./original-arcade-bleach-second-ai-data.mjs";
import {source as bleachThirdSource} from "./original-arcade-bleach-third-ai-data.mjs";
import {source as bleachFirstSource} from "./original-arcade-bleach-first-ai-data.mjs";
import {isStockArcadeOppositeWinnerSecondStage} from "./stock-arcade-winner-flow.mjs";
import {isVerifiedOriginalMode21XianshiPack} from "./original-mode21-xianshi-resources.mjs";
import {isVerifiedOriginalMode40JianchangPack} from "./original-mode40-jianchang-resources.mjs";
import {isStockArcadeBleachFirstStage,isStockArcadeCandidateFirstStage} from "./stock-arcade-mission.mjs";
import {isVerifiedOriginalMode40MuyecunPack} from "./original-mode40-muyecun-resources.mjs";
import {isArcadeNarutoPlayer,isArcadeNarutoPlayerJump,isArcadeNarutoPlayerUryuuFly,isArcadeNarutoPlayerZhao3,isArcadeNarutoPlayerInterrupted,isArcadeNarutoPlayerOrdinaryAirHurt,isArcadeNarutoPlayerAirJ,isArcadeNarutoPlayerAirU,readArcadeNarutoPlayerBody} from "./stock-arcade-naruto-player.mjs";
// Grounded neutral first-form CPU vs base Ichigo, with signed candidate ranges and mission difficulty.
// Reports an original command or an explicit unsupported action. Does not start a game.
import {isVerifiedOriginalMode40LoudingPack} from "./original-mode40-louding-resources.mjs";
import {isVerifiedOriginalMode40WuyingcunPack} from "./original-mode40-wuyingcun-resources.mjs";
import {isVerifiedOriginalMode40WenquanPack} from "./original-mode40-wenquan-resources.mjs";
import {isVerifiedOriginalMode40YuzhibocunPack} from "./original-mode40-yuzhibocun-resources.mjs";
import {isVerifiedOriginalMode40PubuPack} from "./original-mode40-pubu-resources.mjs";
import {isVerifiedOriginalMode40SenlinPack} from "./original-mode40-senlin-resources.mjs";
import {source as teamExtraSource} from "./original-stock-team-extra-ai-data.mjs";
import {source as forestSource} from "./original-arcade-forest-ai-data.mjs";
import {source} from "./original-arcade-candidate-ai-data.mjs";
import {source as fiveKageSource} from "./original-arcade-five-kage-ai-data.mjs";
import {source as madaraSource} from "./original-arcade-madara-ai-data.mjs";
import {source as hotSpringsSource} from "./original-arcade-hot-springs-ai-data.mjs";
import {source as uchihaSource} from "./original-arcade-uchiha-ai-data.mjs";
import {source as waterfallSource} from "./original-arcade-waterfall-ai-data.mjs";
import {source as rooftopSource} from "./original-arcade-rooftop-ai-data.mjs";
import {ownsArcadeTieredJumpTrack,readArcadeTieredSurface} from "./stock-arcade-tiered-movement.mjs";
import {STOCK_JUMP_PROFILES} from "./stock-jump.mjs";
import {readIchigoNarutoJ1TargetBody} from "./stock-naruto-j.mjs";
import {STOCK_ICHIGO_GROUND_U,isStockGroundProjectile} from "./stock-ichigo-ground-u.mjs";
import {readStockGuardBody,ICHIGO_GUARD_PROFILE,ARCADE_ENEMY_GUARD_PROFILES,isStockArcadeEnemyGuard} from "./stock-guard.mjs";
import {intersectStockBodies,resolveStockVillageBodyPush} from "./stock-body-push.mjs";
const f=Object.freeze, roles=new Map(), teamRoles=new Map(), stationary=["skill1","skill2","zhao1","zhao2","zhao3"], moving=["skill2","zhao1","zhao3"];
const point=([a,b,c,d,tx,ty],[x,y])=>[tx+(a*x+c*y)/65536,ty+(b*x+d*y)/65536];
// Team ground-only records may name a fighter that already has richer
// signed Arcade grants. Normalize separately so no narrower record replaces
// an existing super/air marker (including present-but-blank source geometry).
for(const [catalog,destination] of [[{...source,...forestSource,...rooftopSource,...waterfallSource,...uchihaSource,...hotSpringsSource,...fiveKageSource,...madaraSource,...bleachFirstSource,...bleachSecondSource,...bleachThirdSource,...bleachFourthSource,...bleachFifthSource,...bleachSixthSource,...bleachSeventhSource,...bleachEighthSource},roles],[teamExtraSource,teamRoles]])for(const [id,role] of Object.entries(catalog)){
  const all={};
  for(const [key,g] of Object.entries(role.skills)){
    if(g.matrix===null){all[key]=f({frame:g.frame,breaks:g.breaks,body:null});continue;}
    // MovieClip.getBounds(_fighterDisplay): child marker -> AImain -> F2 mc.
    const pts=[[0,0],[1319,0],[1319,810],[0,810]].map(p=>point(role.outer,point(role.inner,point(g.matrix,p))).map(q=>q/20));
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x=Math.min(...xs),y=Math.min(...ys);
    all[key]=f({frame:g.frame,breaks:g.breaks,body:f({x,y,width:Math.max(...xs)-x,height:Math.max(...ys)-y})});
  }
  destination.set(id,f(all));
}
export const readStockTeamExtraNeutralGrant=(id,key)=>Object.hasOwn(teamExtraSource,id)?teamRoles.get(id)[key]??null:null;
export const readArcadeCandidateNeutralGrant=(id,key)=>Object.hasOwn(source,id)?roles.get(id)[key]??null:null;
export const readArcadeFiveKageNeutralGrant=(id,key)=>Object.hasOwn(fiveKageSource,id)?roles.get(id)[key]??null:null;
export const readArcadeMadaraNeutralGrant=(id,key)=>Object.hasOwn(madaraSource,id)?roles.get(id)[key]??null:null;
export const readArcadeHotSpringsNeutralGrant=(id,key)=>Object.hasOwn(hotSpringsSource,id)?roles.get(id)[key]??null:null;
export const readArcadeUchihaNeutralGrant=(id,key)=>Object.hasOwn(uchihaSource,id)?roles.get(id)[key]??null:null;
export const readArcadeWaterfallNeutralGrant=(id,key)=>Object.hasOwn(waterfallSource,id)?roles.get(id)[key]??null:null;
export const readArcadeRooftopNeutralGrant=(id,key)=>Object.hasOwn(rooftopSource,id)?roles.get(id)[key]??null:null;
export const readArcadeForestNeutralGrant=(id,key)=>Object.hasOwn(forestSource,id)?roles.get(id)[key]??null:null;
// walk end, first J, actual follow grant, endAct, idle, and extra grants inside that window.
export const readArcadeBleachFirstNeutralGrant=(id,key)=>Object.hasOwn(bleachFirstSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachSecondNeutralGrant=(id,key)=>Object.hasOwn(bleachSecondSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachThirdNeutralGrant=(id,key)=>Object.hasOwn(bleachThirdSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachFourthNeutralGrant=(id,key)=>Object.hasOwn(bleachFourthSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachFifthNeutralGrant=(id,key)=>Object.hasOwn(bleachFifthSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachSixthNeutralGrant=(id,key)=>Object.hasOwn(bleachSixthSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachSeventhNeutralGrant=(id,key)=>Object.hasOwn(bleachSeventhSource,id)?roles.get(id)[key]??null:null;
export const readArcadeBleachEighthNeutralGrant=(id,key)=>Object.hasOwn(bleachEighthSource,id)?roles.get(id)[key]??null:null;
const dashBands={renji:[31,32,43,46],uryuu:[30,31,38,43],chad:[32,33,44,47],ichigo_zero:[28,29,38,43],pain:[25,27,34,36],konan:[26,30,36,40],madara:[27,29,32,36],naruto_xianren:[30,31,38,42],jiraiya:[25,28,32,40],orochimaru:[27,30,37,42],itachi:[25,27,34,36],sasuke_xz:[20,23,28,30],karin:[22,25,32,36],juggo:[26,27,36,40],gaara:[25,28,35,40],temari:[26,32,38,43],killerbee:[20,24,27,35],sakura:[28,29,40,43],sasuke:[32,33,44,47],kakashi:[28,29,36,39],lee:[27,28,35,38],neji:[26,29,33,40]};
const bands={renji:[26,131,137,143,147,["skill2"],[]],uryuu:[26,144,161,161,167,[],[]],chad:[26,162,169,174,176,["zhao1"],[]],ichigo_zero:[25,98,106,110,110,["zhao1"],[]],pain:[22,169,177,181,185,["zhao1"],["bisha"]],konan:[22,161,169,175,178,[],[]],madara:[16,115,121,127,127,["zhao1"],[]],naruto_xianren:[24,147,152,156,159,[],[]],jiraiya:[22,133,138,143,147,["zhao1"],["bisha"]],orochimaru:[22,164,169,174,179,[],[]],itachi:[22,136,144,148,152,["skill1","zhao2"],[]],sasuke_xz:[13,179,185,188,192,[],[]],karin:[18,165,171,176,179,[],[]],juggo:[22,120,126,131,134,["skill2"],[]],gaara:[22,126,132,137,141,[],[]],temari:[22,178,184,191,199,["zhao1"],[]],killerbee:[16,146,150,156,156,["zhao1"],["bisha"]],kakashi:[23,140,148,153,157,["zhao1"],["bisha"]],lee:[22,148,154,160,163,[],[]],neji:[22,122,128,133,137,["zhao1","zhao2"],[]],
             sakura:[23,158,164,170,173,["zhao1"],[]],sasuke:[22,161,169,175,178,[],["bisha"]]};
function samplePlatform(args,source,ownsMap){
 const {map,cpu,target}=args;
 if(!ownsMap(map)||!Object.hasOwn(source,cpu?.id))return null;
 const floor=cpu.pose==="ground-u-fly"?cpu.flyFloor:cpu.platformContact;
 if(!( ["idle","walk","j1","dash"].includes(cpu.pose)||isStockArcadeEnemyGuard(cpu)||["hurt","ground-u-fly"].includes(cpu.pose)&&["idle","walk","j1","dash","guard","guard-recovery"].includes(cpu.retainedGrant)&&Number.isInteger(cpu.retainedGrantFrame))||!floor||!map.stage.floors.includes(floor)||target?.platformContact!==floor||
   ![cpu,target].every(a=>a.isTouchBottom===false&&(a.y===floor.y||a.pose==="ground-u-fly"&&Math.abs(a.y-floor.y)<=12)&&a.x>floor.xFrom&&a.x<floor.xTo))return null;
 return sampleNeutral(args,true,source);
}
// Pubu starts on separately authored platforms; neither being elevated nor a
// different contact surface can alone invalidate a source grounded AI draw.
function sampleTiered(args,roster,ownsMap){
 const {map,cpu,target}=args;
 if(!ownsMap(map)||!Object.hasOwn(roster,cpu?.id)||!target)return null;
 if(![cpu,target].every(a=>readArcadeTieredSurface(a,map)||waterfallJump(a)&&a.inAir))return null;
 return sampleNeutral(args,true,roster,true);
}
export function sampleArcadeWaterfallNeutral(args={}){return sampleTiered(args,waterfallSource,isVerifiedOriginalMode40PubuPack);}
export function sampleArcadeUchihaNeutral(args={}){return sampleTiered(args,uchihaSource,isVerifiedOriginalMode40YuzhibocunPack);}
export function sampleArcadeFiveKageNeutral(args={}){return sampleTiered(args,fiveKageSource,isVerifiedOriginalMode40WuyingcunPack);}
export function sampleArcadeHotSpringsNeutral(args={}){return sampleTiered(args,hotSpringsSource,isVerifiedOriginalMode40WenquanPack);}
export function sampleArcadeMadaraNeutral(args={}){return samplePlatform(args,madaraSource,isVerifiedOriginalMode40SenlinPack);}
export function sampleArcadeForestNeutral(args={}){return samplePlatform(args,forestSource,isVerifiedOriginalMode40SenlinPack);}
export function sampleArcadeRooftopNeutral(args={}){return samplePlatform(args,rooftopSource,isVerifiedOriginalMode40LoudingPack);}
export function sampleArcadeCandidateNeutral(args={}){
 const {mission,map,cpu,target,level}=args;
 if(!Object.hasOwn(source,cpu?.id))return null;
 // Keep the historical source-level Level 1 oracle, with no mission claim.
 if(level===1&&mission===undefined)return sampleNeutral(args,false);
 if(!isStockArcadeCandidateFirstStage(mission)||mission.attackRate!==1||mission.hpRate!==1||level!==mission.aiLevel||
    !isVerifiedOriginalMode40MuyecunPack(map)||cpu.id!==mission.p2.fighter||cpu.slot!=="p2"||target?.slot!=="p1")return null;
 const prior=args.resumePrior;
 if(prior&&cpu.pose==="idle"&&cpu.justHurtResume&&isArcadeSakuraInterruptedHurt(cpu,mission)&&prior.hurt===cpu.hurt&&prior.pose==="hurt"&&prior.actionState===21&&prior.frame===939&&prior.cachedBodyFrame===939&&prior.age+1===cpu.age&&prior.hitGap===0)
   return sampleNeutral({...args,cpu:{...cpu,pose:"hurt",actionState:21,frame:prior.frame}},false,source,false,false,true,false,true);
 // FighterMcCtrler.renderAnimate calls AI before hurtResume/idle. On the
 // signed final ordinary-J hurt callback its former idle grant is still
 // installed; state21 is authoritative for this draw, not the newly lit F1.
 if(prior&&isArcadeSakuraIdleHurtResume(cpu,mission)&&prior.hurt===cpu.hurt&&prior.pose==="hurt"&&prior.actionState===21&&prior.frame===939&&prior.cachedBodyFrame===939&&prior.hitGap===0&&prior.age+1===cpu.age&&prior.retainedGrant==="idle"&&prior.retainedGrantFrame===1){
   const command=sampleNeutral({...args,cpu:{...cpu,pose:"hurt",actionState:21,frame:prior.frame}},false,source,false,false,true,true);
   if(command?.action==="zhao2")hurtResumeCommands.set(command,{hurt:cpu.hurt,mission});
   return command;
 }
 const command=sampleNeutral(args,false,source,false,false,true);
 // setDefenseAction installs 招2 and renderFloorAction checks it before
 // defense. Only the current, non-hit F911 and actual sampled command are
 // leased here; a raw/synthetic command from a matching pose is not enough.
 if(level===1&&command?.action==="zhao2"&&warmSakuraGuardZhao2(cpu,map)&&
   target?.id==="ichigo"&&target.actorSymbol===642&&target.actionState===0&&["idle","walk"].includes(target.pose)&&
   target.alive===true&&target.grounded===true&&!target.inAir&&target.y===map.stage.playerBottom&&target.isTouchSide===false&&
   target.facing===-cpu.facing&&Math.sign(target.x-cpu.x)===cpu.facing){
   guardZhao2Commands.set(command,{mission,map,x:cpu.x,y:cpu.y,facing:cpu.facing,energy:cpu.energy,qi:cpu.qi,hp:cpu.hp});
 }
 // Source setMoveAction installs skill2 and zhao3. Both use the same
 // walking lease, bound to the original sampled action rather than a flag.
 const walkSkill=command?.action;
 if(level===1&&walkSkill==="attackAIR"&&command.inRange.attackAIR&&command.draws.some(r=>r.key==="attack"&&r.pass)&&nativeSakuraAirJPair(cpu,target,mission,map))
   sakuraNativeAirJCommands.set(command,{mission,map,track:cpu.jumpTrack,x:cpu.x,y:cpu.y,hp:cpu.hp,qi:cpu.qi,v:target.sakuraLift,targetHp:target.hp});
 if(level===1&&walkSkill==="skill1"&&command.inRange.skill1&&command.draws.some(r=>r.key==="skill1"&&r.pass)&&downJPair(cpu,target,map))
   sasukeDownJCommands.set(command,{mission,map,x:cpu.x,facing:cpu.facing,hp:cpu.hp,qi:cpu.qi,energy:cpu.energy,targetX:target.x,targetHp:target.hp,targetFacing:target.facing});
 if(level===1&&["skill2","zhao3"].includes(walkSkill)&&command.inRange[walkSkill]&&command.draws.some(r=>r.key===walkSkill&&r.pass)){
   const rightwall=rightwallZhao3Push(cpu,target,map,walkSkill,args.entry);
   if(rightwall||sasukeWalkSkillPair(cpu,target,map,walkSkill))
     sasukeWalkSkillCommands.set(command,{mission,map,action:walkSkill,x:rightwall?.xB??cpu.x,frame:cpu.frame,facing:cpu.facing,energy:cpu.energy,qi:cpu.qi,hp:cpu.hp,
       targetX:rightwall?.xA??target.x,targetFacing:target.facing,targetHp:target.hp,rightwall:!!rightwall});
 }
 return command;
}
export function sampleArcadeBleachFirstNeutral(args={}){
 const {mission,map,cpu,target}=args;
 if(!isStockArcadeBleachFirstStage(mission)||args.level!==mission.aiLevel||!isVerifiedOriginalMode40JianchangPack(map)||!Object.hasOwn(bleachFirstSource,cpu?.id)||cpu.id!==mission.p2.fighter||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachFirstSource,false,true);
}
export function sampleArcadeBleachSecondNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeOppositeWinnerSecondStage(mission)||mission.p2.fighter!=="renji"||cpu?.id!=="renji"||args.level!==mission.aiLevel||
   !isVerifiedOriginalMode21XianshiPack(map)||resources?.map!==map||!ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2?.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral({...args,renjiZhao3:ownsArcadeRenjiZhao3Actor(cpu,{resources,receipts})?cpu.renjiGroundU:null},false,bleachSecondSource,false,true);
}
export function sampleArcadeBleachThirdNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeBankaiThirdStage(mission)||cpu?.id!=="ichigo_wanjie"||args.level!==mission.aiLevel||
   !isVerifiedOriginalMode40LiuhunjiePack(map)||resources?.map!==map||!ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2?.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachThirdSource,false,true);
}
export function sampleArcadeBleachFourthNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeKenpachiFourthStage(mission)||cpu?.id!=="kenpachi"||args.level!==mission.aiLevel||
   resources?.map!==map||readStockArcadeBleachOrdinaryRoundRole({mission,entry:resources?.p2?.stageTwo,resources,receipts})?.id!=="kenpachi"||
   !ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachFourthSource,false,true);
}
export function sampleArcadeBleachFifthNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeFullHollowFifthStage(mission)||cpu?.id!=="ichigo_xuhua"||args.level!==mission.aiLevel||
   resources?.map!==map||readStockArcadeBleachOrdinaryRoundRole({mission,entry:resources?.p2?.stageTwo,resources,receipts})?.id!=="ichigo_xuhua"||
   !ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachFifthSource,false,true);
}
export function sampleArcadeBleachSixthNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeToushirouSixthStage(mission)||cpu?.id!=="toushirou_wanjie"||args.level!==mission.aiLevel||
   resources?.map!==map||readStockArcadeBleachOrdinaryRoundRole({mission,entry:resources?.p2?.stageTwo,resources,receipts})?.id!=="toushirou_wanjie"||
   !ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachSixthSource,false,true);
}
export function sampleArcadeBleachSeventhNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeYinSeventhStage(mission)||cpu?.id!=="yin"||args.level!==mission.aiLevel||
   resources?.map!==map||readStockArcadeBleachOrdinaryRoundRole({mission,entry:resources?.p2?.stageTwo,resources,receipts})?.id!=="yin"||
   !ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachSeventhSource,false,true);
}
export function sampleArcadeBleachEighthNeutral(args={}){
 const {mission,map,cpu,target,resources,receipts}=args;
 if(!isStockArcadeAizenEighthStage(mission)||cpu?.id!=="aizen"||args.level!==mission.aiLevel||
   resources?.map!==map||readStockArcadeBleachOrdinaryRoundRole({mission,entry:resources?.p2?.stageTwo,resources,receipts})?.id!=="aizen"||
   !ownsBleachArcadeTarget(cpu,{mission,entry:resources.p2.stageTwo,resources,receipts})||!isArcadeNarutoPlayer(target,mission))return null;
 return sampleNeutral(args,false,bleachEighthSource,false,true);
}
const world=(body,a)=>({...body,x:a.x+body.x*a.facing-(a.facing<0?body.width:0),y:a.y+body.y});
function waterfallJump(a){
 const j=a?.jumpTrack?.jumpState,F=STOCK_JUMP_PROFILES[a?.id]?.frames;
 return !!(a?.pose==="jump"&&j&&F&&j.fighter===a.id&&j.frame===a.frame&&j.actionState===a.actionState&&
   ["windup","rise","midair","descent","fall","drop","landing"].includes(j.phase)&&
   (a.frame===F.windup||a.frame===F.launch||a.frame===F.midair||a.frame===F.fall||a.frame>=F.land&&a.frame<F.landIdleCallback));
}
function base(a,waterfall){return a&&a.alive===true&&(a.inAir===false||a.pose==="ground-u-fly"||waterfall&&waterfallJump(a))&&[a.x,a.y].every(Number.isFinite)&&[1,-1].includes(a.facing);}
function targetBodyFrame(a,waterfall,mission){
  // Original Ichigo F54/59/64/69/74..78 retain the exact F1 bdmn placement.
  if(waterfall&&waterfallJump(a)||ownsArcadeIchigoGroundBisha(a,null,mission)||ownsArcadeIchigoFloorDash(a,null,mission)||ownsArcadeIchigoAirDash(a,null,mission)||(ownsArcadeIchigoAirJ(a,null,mission)||ownsArcadeIchigoAirU(a,null,mission)))return true;
  if(a.pose==="idle"&&a.actionState===0&&a.frame===1||a.pose==="walk"&&a.actionState===0&&a.frame>=10&&a.frame<=25||
    a.pose==="attack"&&a.actionLabel==="砍1"&&a.actionState===10&&a.frame>=127&&a.frame<=138||
    a.pose==="attack"&&a.actionLabel==="砍2"&&a.frame>=144&&a.frame<=161&&a.actionState===(a.frame<160?10:40)||
    a.pose==="ground-u"&&a.actionLabel==="招1"&&a.frame>=274&&a.frame<=298&&a.actionState===(a.frame<284?11:40)||
    a.active==="guard"&&a.actionState===20&&a.guardProfile===ICHIGO_GUARD_PROFILE&&(a.pose==="guard"&&a.frame>=753&&a.frame<=756||a.pose==="guard-recovery"&&a.frame===759)||
    a.pose==="hurt"&&a.actionState===21&&a.frame>=777&&a.frame<=784)return true;
  return false;
}
// #696 renderAirAction checks attack, skill, second jump, then dash.
// No AIR bisha frame is present. Source doDashAir costs 30 and requires a
// remaining jump; an insufficient overloaded meter cannot consume it.
export function selectArcadeRenjiJumpAction({jumpState,airAttack,skillAIR,landingAttack,jump,dash,energy,energyOverLoad}={}){
 if(!jumpState)return null;
 const airHit=(jumpState.airHitTimes??1)>0,times=jumpState.jumpTimes>0;
 if(airHit&&airAttack)return "attackAIR";
 if(airHit&&skillAIR)return "skillAIR";
 if(landingAttack)return "landing-j";
 if(jump&&jumpState.jumpGranted&&times)return "jump";
 if(jumpState.inAir&&dash&&times&&(energy>=30||!energyOverLoad))return "air-dash";
 return "jump-motion";
}
function sampleNeutral({mission,map,level,cpu,target,moveFrame,otherTargets,defenseWasHeld,renjiZhao3=null,rng=Math.random},forest,roster=source,waterfall=false,bleach=false,villageDifficulty=false,retainedIdleResume=false,interruptedResume=false){
  const jumpGeometry=waterfall||villageDifficulty;
  const interruptedHurt=!forest&&(interruptedResume||isArcadeSakuraInterruptedHurt(cpu,mission));
  const onVillageSurface=a=>villageDifficulty&&(waterfallJump(a)||readArcadeTieredSurface(a,map)||ownsArcadeIchigoAirDash(a,null,mission)||(ownsArcadeIchigoAirJ(a,null,mission)||ownsArcadeIchigoAirU(a,null,mission))||ownsArcadeIchigoAirJHurt(a,mission)||ownsArcadeIchigoAirUHurt(a,null,mission)||ownsArcadeIchigoBishaHurt(a,mission));
  const airJHurt=villageDifficulty&&(ownsArcadeIchigoAirJHurt(cpu,mission)||ownsArcadeIchigoBishaHurt(cpu,mission));
  const sasukeBisha=!forest&&ownsArcadeSasukeBisha(cpu,mission),sasukeBishaVictim=!forest&&ownsArcadeSasukeBishaVictim(target,mission),sakuraBisha=!forest&&ownsArcadeSakuraBisha(cpu,mission),sakuraBishaVictim=!forest&&ownsArcadeSakuraBishaVictim(target,mission);
  const uryuuSkill1=bleach&&isArcadeUryuuSkill1(cpu,mission),uryuuSkill2=bleach&&isArcadeUryuuSkill2(cpu,mission),sakuraSpecial=!forest&&ownsArcadeSakuraSpecial(cpu,mission),sakuraZhao2=sakuraSpecial&&cpu.active==="sakura-zhao2",sakuraZhao1=sakuraSpecial&&cpu.active==="sakura-zhao1",sakuraNativeAirJ=sakuraSpecial&&cpu.active==="sakura-air-j",sakuraSkill2=sakuraSpecial&&!sakuraZhao2&&!sakuraZhao1&&!sakuraNativeAirJ,sakuraLift=!forest&&ownsArcadeSakuraLift(target,mission);
  const sasukeDownJ=!forest&&ownsArcadeSasukeDownJ(cpu,mission),sasukeUpJ=!forest&&ownsArcadeSasukeUpJ(cpu,mission),sasukeU=!forest&&ownsArcadeSasukeZhao1(cpu,mission),sasukeZhao3=!forest&&ownsArcadeSasukeZhao3(cpu,mission),sasukeUFly=!forest&&(ownsArcadeSasukeZhao1Fly(target,mission)||ownsArcadeSasukeUpJFly(target,mission)||sasukeBishaVictim);
  const downJTarget=!forest&&ownsArcadeIchigoDownJStrike(target,mission),upJTarget=!forest&&ownsArcadeIchigoUpJStrike(target,mission),j3Target=!forest&&ownsArcadeIchigoJ3Strike(target,mission),j3Lift=!forest&&(ownsArcadeIchigoJ3Lift(cpu,mission)||ownsArcadeIchigoUpJHurt(cpu,mission)),j3Fall=j3Lift&&cpu.inAir&&cpu.frame===63,j3Landing=j3Lift&&cpu.frame>=69&&cpu.frame<74;
  const sakuraAirSkill=sakuraSkill2&&cpu.inAir&&cpu.frame>=336&&cpu.frame<347,sakuraFall=(sakuraSkill2||sakuraNativeAirJ)&&cpu.inAir&&cpu.frame===63,sakuraLanding=(sakuraSkill2||sakuraNativeAirJ)&&cpu.frame>=69&&cpu.frame<74;
  const role=roles.get(cpu?.id),bleachJump=bleach&&(isArcadeNarutoPlayerUryuuFly(target,mission)||isArcadeNarutoPlayerJump(target,mission)||ownsOneTailAirI(target,mission)||ownsOneTailAirDash(target,mission)||ownsOneTailAirJ(target,mission)||ownsOneTailAirU(target,mission)||isArcadeNarutoPlayerZhao3(target,mission)||isArcadeNarutoPlayerInterrupted(target,mission)||isArcadeNarutoPlayerOrdinaryAirHurt(target,mission)||isArcadeNarutoPlayerAirJ(target,mission)||isArcadeNarutoPlayerAirU(target,mission)||target.active==="naruto-sw-air-j"&&ownsFourTailAirJ(target,mission)||target.active==="naruto-sw-air-u"&&ownsFourTailAirU(target,mission)||target.active==="naruto-sw-hurt"&&target.formAirHurt&&target.inAir&&target.move?.jumpState?.fighter==="naruto_sw"||target.active==="naruto-yw-hurt"&&target.actorSymbol===1302&&target.formAirHurt&&target.inAir&&target.move?.jumpState?.fighter==="naruto_yw"),bleachFall=bleach&&(isArcadeBleachJ4Fall(cpu,mission)||isArcadeBleachNativeJump(cpu,mission));
  if((level!==1&&(!bleach&&!villageDifficulty||!Number.isInteger(level)||level<2||level>6||level!==mission?.aiLevel))||!role||cpu.actorSymbol!==roster[cpu.id].actor||!base(cpu,jumpGeometry)&&!bleachFall&&!uryuuSkill1&&!uryuuSkill2&&!sakuraSpecial&&!sakuraBisha&&!sasukeBisha&&!sasukeU&&!sasukeUpJ&&!sasukeDownJ&&!sasukeZhao3&&!j3Lift&&!airJHurt||!base(target,jumpGeometry)&&!bleachJump&&!sakuraLift&&!sasukeUFly&&!sakuraBishaVictim&&!(ownsArcadeIchigoAirDash(target,null,mission)||ownsArcadeIchigoAirJ(target,null,mission)||ownsArcadeIchigoAirU(target,null,mission))||(bleach?!isArcadeNarutoPlayer(target,mission):target.id!=="ichigo"||target.actorSymbol!==642||!targetBodyFrame(target,jumpGeometry,mission)&&!sakuraLift&&!sasukeUFly&&!sakuraBishaVictim&&!j3Target&&!upJTarget&&!downJTarget)||typeof target.isAllowBeHit!=="boolean"||(!forest&&!bleachFall&&!uryuuSkill1&&!uryuuSkill2&&!sakuraSpecial&&!sasukeU&&!sasukeUpJ&&!sasukeDownJ&&!sasukeZhao3&&!j3Lift&&!airJHurt&&cpu.isTouchBottom!==true&&cpu.pose!=="ground-u-fly"&&!onVillageSurface(cpu))||(!waterfall&&!(villageDifficulty&&onVillageSurface(cpu)&&(onVillageSurface(target)||target.isTouchBottom===true))&&!bleachFall&&!bleachJump&&!uryuuSkill1&&!uryuuSkill2&&!sakuraSpecial&&!sasukeU&&!sasukeUpJ&&!sasukeDownJ&&!sasukeZhao3&&!j3Lift&&!airJHurt&&!sakuraLift&&!sasukeUFly&&!sakuraBishaVictim&&cpu.y!==target.y&&!(cpu.pose==="ground-u-fly"&&Math.abs(cpu.y-target.y)<=12))||
     !(Number.isFinite(cpu.qi)&&cpu.qi>=0&&cpu.qi<=300&&Number.isFinite(cpu.energy)&&cpu.energy>=0)||
     !Number.isInteger(moveFrame)||moveFrame<0||moveFrame>60||!(otherTargets===0||Array.isArray(otherTargets)&&otherTargets.every(s=>bleach?(isArcadeNarutoGroundShot(s)||isArcadeNarutoDownShot(s)||isFourTailGroundShot(s)||isFourTailIBullet(s,mission)):(isStockGroundProjectile(s)&&s.profile===STOCK_ICHIGO_GROUND_U.projectile&&s.owner==="p1"||ownsArcadeIchigoAirUShot(s,null,mission)||ownsArcadeIchigoGroundBishaShot(s,mission))))||typeof defenseWasHeld!=="boolean"||typeof rng!=="function")return null;
  const ordinary=cpu.id==="ichigo_wanjie"?STOCK_ARCADE_BANKAI_ORDINARY:["kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"].includes(cpu.id)?readStockArcadeBleachOrdinaryRoundSource(cpu.id)?.motion:null;
  const cid=["hurt","ground-u-fly"].includes(cpu.pose)?cpu.retainedGrant:cpu.pose,sakuraJ2=cpu.id==="sakura"&&cid==="j2",sakuraJ3=cpu.id==="sakura"&&cid==="j3",sasukeJ2=cpu.id==="sasuke"&&cid==="j2",sasukeJ3=cpu.id==="sasuke"&&cid==="j3";
  if(sasukeJ3&&cpu.pose==="j3"&&(mission===undefined||!ownsArcadeSasukeJ3Strike(cpu.strike,mission,cpu.frame))||sakuraJ3&&cpu.pose==="j3"&&(mission===undefined||!ownsArcadeSakuraJ3Strike(cpu.strike,mission,cpu.frame))||sakuraJ2&&cpu.pose==="j2"&&mission!==undefined&&!ownsArcadeSakuraJ2Strike(cpu.strike,mission,cpu.frame)||sasukeJ2&&cpu.pose==="j2"&&(mission===undefined||!ownsArcadeSasukeJ2Strike(cpu.strike,mission,cpu.frame)))return null;
  const [walkLast,jStart,jFollow,jEnd,jIdle,extraSkills,extraSupers]=sasukeJ3?[22,224,233,240,247,["skill1"],["bisha"]]:sakuraJ3?[23,210,225,236,243,["skill1","zhao2","zhao1"],["bisha","bishaSuper"]]:sakuraJ2?[23,182,188,194,198,["skill2"],[]]:sasukeJ2?[22,187,203,210,213,["skill2","zhao1"],["bishaSuper"]]:ordinary?.neutral??bands[cpu.id];
  const [dashFirst,dashLaunch,dashBrake,dashIdle]=ordinary?.dash??dashBands[cpu.id];
  const free=cid==="idle"||cid==="walk",j1=cid==="j1"||sakuraJ2||sasukeJ2,dashRole=cid==="dash",at=cpu.frame;
  const recoveryRole=cpu.id==="naruto_xianren"&&cid==="recover"&&([45,46].includes(at)&&cpu.actionState===0||cpu.pose==="hurt"&&[45,46].includes(cpu.retainedGrantFrame)&&cpu.actionState===21);
  const jumpRole=bleachFall||jumpGeometry&&waterfallJump(cpu),jumpState=bleachFall?(cpu.nativeJump??cpu.j4Jump):jumpRole?cpu.jumpTrack.jumpState:null;
  const sourceUryuuAir=uryuuSkill2&&cpu.inAir&&cpu.uryuuUpJ.phase==="attack"&&cpu.uryuuUpJ.airGrant===true;
  const uryuuFall=uryuuSkill2&&cpu.inAir&&cpu.uryuuUpJ.phase==="fall"&&cpu.frame===63,uryuuLanding=uryuuSkill2&&cpu.uryuuUpJ.phase==="land"&&cpu.frame>=69&&cpu.frame<71;
  const liftFall=sakuraFall||uryuuFall||j3Fall,liftLanding=sakuraLanding||uryuuLanding||j3Landing,liftCastAir=sakuraAirSkill||sourceUryuuAir;
  const airGrant=sourceUryuuAir||liftFall||jumpRole&&!cpu.chadAirSpent&&["fall","rise","midair","descent"].includes(jumpState.phase)&&jumpState.jumpDelay===0;
  const landingGrant=liftLanding||jumpRole&&jumpState.phase==="landing"&&jumpState.landingAttackGranted;
  const guardRole=bleach&&isArcadeUryuuGuard(cpu,mission)||bleach&&cpu.id==="renji"&&isStockArcadeOppositeWinnerSecondStage(mission)&&isRenjiGuardLive(cpu)||(cid==="guard"||cid==="guard-recovery")&&!!ARCADE_ENEMY_GUARD_PROFILES[cpu.id]&&cpu.guardProfile===ARCADE_ENEMY_GUARD_PROFILES[cpu.id]&&
    (isStockArcadeEnemyGuard(cpu)||["hurt","ground-u-fly"].includes(cpu.pose));
  const uryuuZhao1=bleach&&isArcadeUryuuZhao1(cpu,mission);
  if(!free&&!j1&&!sakuraJ3&&!sasukeJ3&&!dashRole&&!guardRole&&!jumpRole&&!recoveryRole&&!renjiZhao3&&!uryuuZhao1&&!uryuuSkill1&&!uryuuSkill2&&!sakuraSpecial&&!sakuraBisha&&!sasukeBisha&&!sasukeU&&!sasukeUpJ&&!sasukeDownJ&&!sasukeZhao3&&!j3Lift&&!airJHurt&&!interruptedHurt||cpu.pose==="dash"&&(at<dashFirst||at>=dashIdle||cpu.actionState!==(at<dashBrake?15:0))||cpu.pose==="hurt"&&cpu.actionState!==21||cpu.pose==="idle"&&(at!==1||cpu.actionState!==0)||
    cpu.pose==="walk"&&(!(at>=10&&at<=walkLast)||cpu.actionState!==0)||(cpu.pose==="j1"||(sakuraJ3||sasukeJ3)&&cpu.pose==="j3"||(sakuraJ2||sasukeJ2)&&cpu.pose==="j2")&&(at<jStart||at>=jIdle||
      cpu.actionState!==(at<jEnd?10:40)))return null;
  const cache=Object.hasOwn(target,"cachedBodyFrame")?target.cachedBodyFrame:target.frame;
  const local=!bleach&&cache===target.frame?(target.active==="guard"?readStockGuardBody(target.frame,ICHIGO_GUARD_PROFILE):downJTarget?readIchigoDownJBody(target.frame):upJTarget?readIchigoUpJBody(target.frame):j3Target?readIchigoThirdJBody(target.frame):readIchigoNarutoJ1TargetBody(target.pose==="ground-u"||ownsArcadeIchigoGroundBisha(target,null,mission)||ownsArcadeIchigoFloorDash(target,null,mission)||ownsArcadeIchigoAirDash(target,null,mission)||(ownsArcadeIchigoAirJ(target,null,mission)||ownsArcadeIchigoAirU(target,null,mission))||jumpGeometry&&target.pose==="jump"?1:target.active==="shikamaru-bind"&&target.frame===777?778:target.frame)):null;
  const narutoBody=bleach?readArcadeNarutoPlayerBody(target,mission):null;
  const targetBody=bleach?(narutoBody?{x:narutoBody.left,y:narutoBody.top,width:narutoBody.right-narutoBody.left,height:narutoBody.bottom-narutoBody.top}:null):local?world(local,target):null,draws=[],inRange={};
  for(const [k,g] of Object.entries(role))inRange[k]=!!g.body&&!!intersectStockBodies(world(g.body,cpu),targetBody);
  const sample=(key,threshold)=>{const roll=rng();if(typeof roll!=="number"||!(roll>=0&&roll<1))throw RangeError("Unexpected AI draw");
    const pass=roll*10<threshold;draws.push(f({key,threshold,roll,pass}));return pass;};
  const targJ=target.actionState===10,targU=target.actionState===11,targHurt=target.actionState===21,targGuard=target.actionState===20,cont=cpu.actionState===10||(!!renjiZhao3||uryuuZhao1||uryuuSkill1||uryuuSkill2||sakuraSpecial||sasukeU||sasukeUpJ||sasukeDownJ)&&cpu.actionState===11;
  const index=["hurt","ground-u-fly"].includes(cpu.pose)?cpu.retainedGrantFrame:at;
  const follow=j1&&index>=jFollow&&index<jEnd,sakuraJ3Grant=sakuraJ3&&index>=jFollow&&index<jEnd,sasukeJ3Grant=sasukeJ3&&index>=jFollow&&index<jEnd;
  const dist=Math.abs(cpu.x-target.x),deltaY=jumpGeometry||bleach||sakuraSpecial||sasukeU||sakuraLift||sasukeUFly||j3Lift?cpu.y-target.y:0;
  // The established Level1 route keeps its signed historical draw order. For
  // other levels require an authenticated first-stage mission. Both source
  // factions use the same table; unconnected actual actions still reject.
  const prob=(key,legacy,extra={})=>level===1?legacy:arcadeSourceDifficultyThreshold(key,{level,state:target.actionState,cont,dist,deltaY,energy:cpu.energy,opposite:cpu.facing!==target.facing,toward:cpu.facing===(target.x>cpu.x?1:-1),...extra});
  const dash=sample("dash",prob("dash",!targJ&&!targU&&cpu.energy>=40&&dist>200&&cpu.facing!==target.facing?.5:0));
  const attackRoll=(free||follow||airGrant||landingGrant)&&target.isAllowBeHit&&sample("attack",prob("attack",targU?0:targGuard?.5:cont&&!targJ?1:.5));
  const attack=attackRoll&&(free||follow||landingGrant)&&(cont||inRange.attack);
  const airAttack=attackRoll&&airGrant&&!(sakuraFall&&cpu.skill2.read().airJStarted)&&cpu.y<target.y&&inRange.attackAIR,grants=new Set();
  const zhao2Follow=sakuraZhao2&&at>=429;
  const available=sasukeU?(at>=384?["zhao3"]:[]):sakuraZhao1&&at>=380&&at<391?["skill1"]:zhao2Follow?["zhao3"]:airGrant||sakuraAirSkill?(role.skillAIR?["skillAIR"]:[]):free?(cid==="walk"?moving:stationary):guardRole?["skill1","zhao2"]:(follow||sakuraJ3Grant||sasukeJ3Grant)?extraSkills:[];
  for(const k of available)if(sample(k,prob("skill",targJ||targU?0:targGuard?(role[k].breaks&&!cont?.1:0):role[k].breaks?(cont?.1:0):(cont?0:.1),{breaks:role[k].breaks}))&&target.isAllowBeHit&&inRange[k])grants.add(k);
  const supers=zhao2Follow?["bishaUp","bishaSuper"]:renjiZhao3?(renjiZhao3.bishaGrant?["bisha"]:[]):airGrant||sakuraAirSkill?role.bishaAIR?["bishaAIR"]:[]:dashRole&&!["temari","sasuke_xz"].includes(cpu.id)&&index>=dashLaunch&&index<dashBrake?["bisha","bishaUp","bishaSuper"]:free?["bisha","bishaUp",...(cid==="idle"?["bishaSuper"]:[])]:guardRole?["bishaSuper"]:(follow||sakuraJ3Grant||sasukeJ3Grant)?extraSupers:[];
  for(const k of supers)if(role[k]&&cpu.qi>=(k==="bishaSuper"?300:100)){
    const threshold=prob("super",targJ||targU?0:role[k].breaks?(cont?0:.1):targHurt||targGuard?.2:(cont?0:.2),{breaks:role[k].breaks});
    if(sample(k,threshold)&&target.isAllowBeHit&&inRange[k])grants.add(k);
  }
  let catch1=false,catch2=false;
  if(!targHurt&&!((sakuraBishaVictim||sasukeBishaVictim)&&[22,23].includes(target.actionState))){catch1=sample("catch1",prob("catch",targGuard?1:0))&&target.isAllowBeHit;catch2=sample("catch2",prob("catch",targGuard?1:0))&&target.isAllowBeHit;}sample("assist",prob("assist",0));
  // ContOrder removes lower-ranked catch flags when ordinary J was selected.
  if(attack||airAttack){catch1=false;catch2=false;}else if(catch1)catch2=false;
  let left=false,right=false,nextMoveFrame=moveFrame;
  if(cpu.actionState===20){
    const turn=sample("guardTurn",prob("guardTurn",1));
    left=turn&&cpu.x>target.x+1;right=turn&&cpu.x<target.x-1;
  }else{
    const pursue=moveFrame<60||sample("move",prob("move",targJ||targU?2:3)),keep=catch1||catch2?15:40;
    left=pursue&&cpu.x>target.x+keep;right=pursue&&cpu.x<target.x-keep;
    nextMoveFrame=left||right?(moveFrame<60?moveFrame+1:0):60;
    if(!left&&!right&&cpu.facing===target.facing){left=cpu.x>target.x;right=!left;}
  }
  const jump=sample("jump",prob("jump",cont?(targHurt?0:1):deltaY>50?2:.01));const drop=sample("jumpDown",prob("jumpDown",deltaY< -50?2:.01));sample("downJump",prob("downJump",0));
  let defense=(defenseWasHeld&&sample("heldDefense",prob("heldDefense",targHurt?0:targJ||targU||targGuard?10:target.actionState===40?5:2)))||sample("defense",prob("defense",targU?1:targJ?.5:0));
  if(!defense&&Array.isArray(otherTargets))for(const shot of otherTargets){if((shot.phase==="flight"||bleach&&isNarutoDownShotActive(shot))&&sample("bulletDefense",prob("bulletDefense",2,{bulletDx:Math.abs(shot.x-cpu.x),bulletDy:Math.abs(shot.y-cpu.y)}))){defense=true;break;}}
  if(cpu.pose==="hurt"&&cpu.qi>=150&&cpu.hp<=cpu.hpMax*.6)sample("specialSkill",prob("specialSkill",0));
  if(cpu.qi>=200&&cpu.actionState===10&&dist<=80&&(!jumpGeometry||Math.abs(deltaY)<=80))sample("ghostStep",prob("ghostStep",0));
  const jumpAction=jumpRole?(bleach&&cpu.id==="uryuu"&&cpu.uryuuSkill2Jump===true&&isArcadeBleachNativeJump(cpu,mission)?selectUryuuSkill2NativeJumpAction({state:jumpState,airGrant,landingGrant,attack,airAttack,skillAIR:grants.has("skillAIR"),bishaAIR:grants.has("bishaAIR"),jump,dash,energy:cpu.energy,energyOverLoad:cpu.energyOverLoad}):bleach&&cpu.id==="renji"&&isStockArcadeOppositeWinnerSecondStage(mission)?
    selectArcadeRenjiJumpAction({jumpState,airAttack,skillAIR:grants.has("skillAIR"),landingAttack:landingGrant&&attack,jump,dash:airGrant&&dash,energy:cpu.energy,energyOverLoad:cpu.energyOverLoad}):
    grants.has("bishaAIR")?"bishaAIR":grants.has("skillAIR")?"skillAIR":airAttack?"attackAIR":
    landingGrant&&attack?"landing-j":airGrant&&dash?"air-dash":jump&&jumpState.jumpGranted&&jumpState.jumpTimes>0?"jump":"jump-motion"):null;
  // Original renderAir ordering: J, U, I, jump, dash, horizontal move.
  // The active cast and source idle→fall have distinct grants; the latter
  // also admits a first normal J only after touchFloor's one-frame callback.
  const liftAction=(liftFall||sourceUryuuAir)&&airAttack?"attackAIR":(liftFall||liftCastAir)&&grants.has("skillAIR")?"skillAIR":(liftFall||liftCastAir)&&grants.has("bishaAIR")?"bishaAIR":liftFall&&jump?"jump":liftFall&&dash&&(cpu.energy>=30||!cpu.energyOverLoad)?"air-dash":liftLanding&&attack?"landing-j":liftFall&&(left||right)?"air-move":null;
  const zhao2Action=zhao2Follow&&(["bishaSuper","bishaUp","zhao3"].find(k=>grants.has(k))||
    dash&&(cpu.energy>=20||!cpu.energyOverLoad)&&"dash");
  const baseAction=sasukeBisha?"sasuke-bisha-active":sasukeDownJ?"sasuke-down-j-active":sasukeUpJ?"sasuke-up-j-active":sasukeZhao3?"sasuke-zhao3-active":sakuraBisha?"sakura-bisha-active":sasukeU?(grants.has("zhao3")?"zhao3":"sasuke-zhao1-active"):sakuraZhao1?(grants.has("skill1")?"skill1":"sakura-zhao1-active"):sakuraZhao2?zhao2Action||"sakura-zhao2-active":sakuraNativeAirJ?liftAction??"sakura-air-j-active":airJHurt?"hurt":j3Lift?(cpu.pose==="hurt"?"hurt":liftAction??cpu.active):sakuraSkill2||uryuuSkill2?liftAction??(sakuraSkill2?"sakura-skill2-active":"skill2-active"):uryuuSkill1?"skill1-active":uryuuZhao1?"zhao1-active":renjiZhao3?(grants.has("bisha")?"bisha":renjiZhao3.dashGrant&&dash&&(cpu.energy>=20||!cpu.energyOverLoad)?"dash":renjiZhao3.jumpGrant&&jump?"jump":"zhao3-active"):jumpRole?jumpAction:!retainedIdleResume&&["hurt","ground-u-fly"].includes(cpu.pose)?"hurt":recoveryRole?"recover":(["bishaSuper","bishaUp","bisha","skill2","skill1","zhao3","zhao2",...(attack?["attack"]:[]),"zhao1"].find(k=>k==="attack"||grants.has(k))??
    (guardRole?forest&&drop?"jump-down":"guard":dashRole?"dashing":sakuraJ3?sakuraJ3Grant&&dash&&(cpu.energy>=20||!cpu.energyOverLoad)?"follow-dash":"j3":sasukeJ3?"j3":follow&&dash&&["konan","madara"].includes(cpu.id)?"follow-dash":j1?"j1":defense?"defense":dash?"dash":jump?"jump":(forest||villageDifficulty)&&drop&&!cpu.isTouchBottom&&!left&&!right&&cid==="idle"?"jump-down":left||right?"walk":"idle"));
  const action=!j3Lift&&!airJHurt&&free&&(retainedIdleResume||!["hurt","ground-u-fly"].includes(cpu.pose))&&(catch1||catch2)?catch1?"catch1":"catch2":baseAction;
  return f({id:cpu.id,action:action==="attack"&&j1?"follow-j":action,frame:role[action]?.frame??null,...(action!==baseAction?{afterCatch:baseAction}:{}),nextMoveFrame,left,right,defense,inRange:f(inRange),draws:f(draws)});
}
