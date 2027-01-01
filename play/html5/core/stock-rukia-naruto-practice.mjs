import {stepRukiaGhost} from "./stock-rukia-ghost.mjs";
import {createTrainingGarraLane,beginTrainingGarraWall} from "./stock-training-garra-lane.mjs";
import {isVerifiedStockBattleResources,verifyStockTeamAssistMedia} from "./stock-loading-fighter-executor.mjs";
import {createTrainingKonLane,beginTrainingKonWall} from "./stock-training-kon-lane.mjs";
import {startRukiaBurst,stepStockEnergyBurst,resolveRukiaBurstContact} from "./stock-rukia-burst-lane.mjs";
import {beginStockNarutoRukiaBurstFly} from "./stock-naruto-ground-u-fly.mjs";
import {enterStockRukiaLandingJ} from "./stock-rukia-landing-j.mjs";
import {enterStockRukiaAirU,stepStockRukiaAirU} from "./stock-rukia-air-u.mjs";
import {resolveStockRukiaPracticeAirUContact,applyStockRukiaPracticeAirURecoil,pushStockRukiaPracticeAirUPair} from "./stock-rukia-practice-air-u.mjs";
import {enterStockRukiaAirJ,stepStockRukiaAirJ} from "./stock-rukia-air-j.mjs";
import {resolveStockRukiaPracticeAirJContact,applyStockRukiaPracticeAirJRecoil,beginStockNarutoPracticeAirJHurt,stepStockNarutoPracticeAirJHurt,pushStockRukiaPracticeAirJPair} from "./stock-rukia-practice-air-j.mjs";
import {enterStockRukiaShikaiGuard,stepStockRukiaShikaiGuard,isStockRukiaShikaiGuardReturn,resolveStockRukiaShikaiGuardContact,applyStockRukiaShikaiGuardContact,pushStockRukiaShikaiGuard} from "./stock-rukia-shikai-guard.mjs";
import {pollStockRukiaShikaiSuperBisha,stepStockRukiaShikaiSuperBisha,pushStockRukiaShikaiSuperBisha,isStockRukiaShikaiSuperBishaReturn,resolveStockRukiaShikaiSuperBishaHit,applyStockRukiaShikaiSuperBishaRecoil,applyStockRukiaShikaiSuperSteelHit,readStockRukiaShikaiSuperBishaBody,stockShikaiSuperBishaNarutoHurt,readStockShikaiSuperBishaHurtOwner} from "./stock-rukia-shikai-super-bisha.mjs";
import {pollStockRukiaShikaiUpperBisha,stepStockRukiaShikaiUpperBisha,pushStockRukiaShikaiUpperBisha,isStockRukiaShikaiUpperBishaReturn,resolveStockRukiaShikaiUpperBishaHit,applyStockRukiaShikaiUpperBishaRecoil,applyStockRukiaShikaiUpperSteelHit,readStockRukiaShikaiUpperBishaBody} from "./stock-rukia-shikai-upper-bisha.mjs";
import {pollStockRukiaShikaiGroundBisha,stepStockRukiaShikaiGroundBisha,pushStockRukiaShikaiGroundBisha,isStockRukiaShikaiGroundBishaReturn,resolveStockRukiaShikaiGroundBishaHit,applyStockRukiaShikaiBishaRecoil} from "./stock-rukia-shikai-ground-bisha.mjs";
import {pollStockRukiaShikaiUpJ,stepStockRukiaShikaiUpJ,pushStockRukiaShikaiUpJ,isStockRukiaShikaiUpJReturn,resolveStockRukiaShikaiUpJContact,stockShikaiUpJNarutoHurt,readStockShikaiUpJHurtOwner,applyStockRukiaShikaiUpJRecoil} from "./stock-rukia-shikai-up-j.mjs";
import {pollStockRukiaShikaiDownJ,stepStockRukiaShikaiDownJ,pushStockRukiaShikaiDownJ,isStockRukiaShikaiDownJReturn,resolveStockRukiaShikaiDownJContact,stockShikaiDownJNarutoHurt,readStockShikaiDownJHurtOwner,applyStockRukiaShikaiDownJRecoil} from "./stock-rukia-shikai-down-j.mjs";
import {pollStockRukiaShikaiUpU,stepStockRukiaShikaiUpU,pushStockRukiaShikaiUpU,isStockRukiaShikaiUpUReturn,resolveStockRukiaShikaiUpUContact,stockShikaiUpUNarutoHurt,applyStockRukiaShikaiUpURecoil} from "./stock-rukia-shikai-up-u.mjs";
import {pollStockRukiaShikaiDownU,stepStockRukiaShikaiDownU,pushStockRukiaShikaiDownU,isStockRukiaShikaiDownUReturn,resolveStockRukiaShikaiDownUContact} from "./stock-rukia-shikai-down-u.mjs";
import {pollStockRukiaShikaiGroundU,stepStockRukiaShikaiGroundU,isStockRukiaShikaiGroundUReturn,pushStockRukiaShikaiGroundU,spawnStockRukiaShikaiBullet,stepStockRukiaShikaiBullet,resolveStockRukiaShikaiBullet} from "./stock-rukia-shikai-ground-u.mjs";
import {isStockRukiaShikaiNeutralAir,readStockRukiaShikaiJumpBody,acceptStockRukiaShikaiAirDashFall,acceptStockRukiaShikaiUpUFall,enterStockRukiaShikaiEdgeFall,enterStockRukiaShikaiJump,stepStockRukiaShikaiJump,isStockRukiaShikaiJump,isStockRukiaShikaiAirJ,isStockRukiaShikaiAirAttack,pollsStockRukiaShikaiAirJ,pollsStockRukiaShikaiAirU,pushStockRukiaShikaiAirAttack,recoilStockRukiaShikaiAirJ} from "./stock-rukia-shikai-jump.mjs";
import {enterStockRukiaShikaiAirDash,stepStockRukiaShikaiAirDash,isStockRukiaShikaiAirDashFall,enterStockRukiaShikaiDash,isStockRukiaShikaiDashReturn,readStockRukiaShikaiDashBody,pushStockRukiaShikaiDash,enterStockRukiaDash,stepStockRukiaDash,enterStockRukiaAirDash,stepStockRukiaAirDash,pushStockRukiaDashPair,dashCanReceiveAttack} from "./stock-rukia-dash.mjs";
import {enterStockRukiaThrow,stepStockRukiaThrow,sampleStockThrowButton,applyStockRukiaThrowRecoil,applyStockRukiaThrowPush} from "./stock-rukia-throws.mjs";
import {resolveStockRukiaThrowHit,beginStockNarutoThrowHeld,stepStockNarutoThrowHeld,pushStockNarutoThrowHeld,stockThrowJReaction,stockThrowMidReaction} from "./stock-rukia-throw-hit.mjs";
import {beginStockNarutoThrowFly} from "./stock-naruto-ground-u-fly.mjs";
import {readStockRukiaSuperBishaSteelBody,applyStockRukiaSuperBishaSteelHit,enterStockRukiaSuperBisha,stepStockRukiaSuperBisha,applyStockRukiaSuperBishaWallKick,pushStockRukiaSuperBishaPair} from "./stock-rukia-super-bisha.mjs";
import {resolveStockRukiaSuperBishaHit} from "./stock-rukia-super-bisha-hit.mjs";
import {enterStockRukiaAirBisha,stepStockRukiaAirBisha,applyStockRukiaAirBishaWallKick,pushStockRukiaAirBishaPair} from "./stock-rukia-air-bisha.mjs";
import {resolveStockRukiaAirBishaHit} from "./stock-rukia-air-bisha-hit.mjs";
import {beginStockNarutoPracticeAirUHeavyDown,beginStockNarutoAirBishaHeavyDown,stepStockNarutoAirUHeavyDown,applyStockNarutoHeavyDownPush} from "./stock-naruto-air-u-heavy-down.mjs";
import {enterStockRukiaGroundBisha,stepStockRukiaGroundBisha,applyStockRukiaBishaWallKick,pushStockRukiaBishaPair} from "./stock-rukia-ground-bisha.mjs";
import {resolveStockRukiaGroundBishaHit} from "./stock-rukia-ground-bisha-hit.mjs";
import {readStockRukiaPush} from "./stock-rukia-body-pair.mjs";
import {applyStockNarutoSuperBishaGuard,isStockNarutoGuardResumed,applyStockNarutoGuardPush,stepStockNarutoPracticeGuard,resolveStockRukiaJ1GuardContact,applyStockRukiaJ1GuardContact,resolveStockRukiaJ2GuardContact,applyStockRukiaJ2GuardContact,resolveStockRukiaJ3GuardContact,applyStockRukiaJ3GuardContact,applyStockNarutoGroundUGuard,applyStockNarutoGroundDirectionalGuard} from "./stock-rukia-j1-guard.mjs";
import {stepStockGuardEnergyAnimation} from "./stock-guard.mjs";
// Sequential two-seat practice. The original neutral J1→J2→J3 handoffs are opt-in
// for training. Naruto stays planted outside his J1 and hurt displacement.
import {createStockTrainingRestoreState,stepStockTrainingRestore} from "./stock-training-restore.mjs";
import {applyStockRukiaWalkPush,createStockRukiaWalk,stepStockRukiaWalk} from "./stock-rukia-walk.mjs";
import {stepStockJumpPhysics} from "./stock-jump.mjs";
import {isStockRukiaNeutralAir,enterStockRukiaFreeFallJump,admitsStockRukiaJumpFloor,createStockRukiaJump,stepStockRukiaJump} from "./stock-rukia-jump.mjs";
import {isStockRukiaLandingJ1,applyStockRukiaJ1GuardWallRecoil,applyStockRukiaJ1Push,enterStockRukiaJ1,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "./stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2,resolveStockRukiaJ2Contact,STOCK_RUKIA_J2,applyStockRukiaJ2Push,applyStockRukiaJ2GuardWallRecoil} from "./stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3,resolveStockRukiaJ3Contact,applyStockRukiaJ3Push,applyStockRukiaJ3GuardWallRecoil} from "./stock-rukia-j3.mjs";
import {enterStockRukiaPracticeGroundU,enterStockRukiaPracticeGroundUFromJ,stepStockRukiaGroundU,applyStockRukiaGroundUGuardWallRecoil} from "./stock-rukia-ground-u.mjs";
import {readStockRukiaPracticeGroundUContact,resolveStockRukiaGroundUGuardContact} from "./stock-rukia-ground-u-contact.mjs";
import {beginStockNarutoShikaiSuperBishaFly,beginStockNarutoShikaiUpperBishaFly,beginStockNarutoShikaiGroundBishaFly,beginStockNarutoShikaiUpUFly,beginStockNarutoShikaiGroundUFly,beginStockNarutoSuperBishaFly,beginStockNarutoGroundBishaFly,beginStockNarutoGroundUFly,beginStockNarutoUpUFly,applyStockNarutoFlyBodyPush,stepStockNarutoGroundUFly} from "./stock-naruto-ground-u-fly.mjs";
import {downJClearOfCatch,enterStockRukiaDownJ,stepStockRukiaDownJ,resolveStockRukiaDownJContact,
  beginStockNarutoDownJHurt,applyStockNarutoDownJBodyPush,stepStockNarutoDownJHurt,applyStockRukiaDownJWallRecoil} from "./stock-rukia-down-j.mjs";
import {enterStockRukiaUpJ,stepStockRukiaUpJ,enterStockRukiaPlatformFall,pushStockRukiaUpJPair,resolveStockRukiaUpJContact,
  applyStockNarutoUpJBodyPush,beginStockNarutoUpJHurt,stepStockNarutoUpJHurt,applyStockRukiaUpJWallRecoil} from "./stock-rukia-up-j.mjs";
import {enterStockRukiaUpU,stepStockRukiaUpU,resolveStockRukiaUpUContact,pushStockRukiaUpUBody,applyStockRukiaUpUWallRecoil} from "./stock-rukia-up-u.mjs";
import {enterStockRukiaDownU,stepStockRukiaDownU,resolveStockRukiaDownUContact,pushStockRukiaDownUPair,
  downUClearOfCatch,beginStockNarutoDownUHurt,beginStockNarutoShikaiDownUHurt,applyStockNarutoDownUHurtPush,stepStockNarutoDownUHurt} from "./stock-rukia-down-u.mjs";
import {createStockWalk,stepStockWalk} from "./stock-walk.mjs";
import {stepStockNarutoJ1Hurt} from "./first-j-preview-state.mjs";
import {enterStockRukiaGuardPose,stepStockRukiaGuardPose,enterStockGuardNarutoJ1,stepStockGuardNarutoJ1,pushStockGuardNarutoJ1,
  resolveStockRukiaGuardPoseContact,applyStockRukiaGuardPoseContact} from "./stock-rukia-guard.mjs";
import {STOCK_NARUTO_J_RUKIA_HURT as N} from "./stock-naruto-j-rukia-hurt-source.mjs";
import {STOCK_RUKIA_WALK as R} from "./stock-rukia-walk.mjs";
import {readStockFirstJFrame} from "./stock-first-j.mjs";
import {stockSecondJIntersection,stockSecondJWorldRect} from "./stock-second-j.mjs";
import {XIANSHI_STAGE,constrainStagePosition} from "./xianshi-stage.mjs";

const stage=XIANSHI_STAGE,H=N.hurt;
const mode40StandingJHurt=Symbol("training standing original ground-J hurt");
const owners=new WeakSet(),narutoAttacks=new WeakSet(),receipts=new WeakSet(),seatActors=new WeakMap();
import {pollStockRukiaWanKai,stepStockRukiaWanKai,isStockRukiaWanKaiHandoff} from "./stock-rukia-wankai.mjs";
import {pollStockRukiaShikaiJ1,stepStockRukiaShikaiJ1,isStockRukiaShikaiJ1Return,isStockRukiaShikaiLandingJ1,shikaiChainIndex,applyStockRukiaShikaiJ1Recoil,applyStockRukiaShikaiJ1Push} from "./stock-rukia-shikai-j1.mjs";
import {resolveStockRukiaShikaiJ1Hit,stockShikaiJ1NarutoHurt,stockShikaiChainNarutoHurt,readShikaiChainHurtOwner} from "./stock-rukia-shikai-j1-hit.mjs";
import {acceptStockRukiaShikaiBurstIdle,createStockRukiaSelectedShikai,acceptStockRukiaShikaiThrowReturn,acceptStockRukiaShikaiGuardReturn,acceptStockRukiaShikaiDashReturn,acceptStockRukiaShikaiSuperBishaReturn,acceptStockRukiaShikaiUpperBishaReturn,acceptStockRukiaShikaiGroundBishaReturn,acceptStockRukiaShikaiUpJReturn,acceptStockRukiaShikaiDownJReturn,acceptStockRukiaShikaiDownUReturn,acceptStockRukiaShikaiGroundUReturn,acceptStockRukiaShikaiJ1Return,acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,applyStockRukiaShikaiPush,readStockRukiaShikaiBody,enterStockRukiaShikaiHurt} from "./stock-rukia-shikai-host.mjs";
const stand=Object.freeze({x:R.bounds.x,y:R.bounds.y,width:R.bounds.w,height:R.bounds.h});
const unsupported=["left","right","up","down","dash","skill","super","assist"];
const clamp=(a,camera)=>constrainStagePosition(stage,{...a,isFighter:true},camera).x;
const event=(type,seat,data={})=>Object.freeze({...data,type,seat});
const freeze=o=>Object.freeze(o);
const steps=freeze({j1:stepStockRukiaJ1,j2:stepStockRukiaJ2,j3:stepStockRukiaJ3});
// Read live resolver bindings on first dispatch, not while ES modules are
// initializing: the standalone J1 validators consult this match's pair proof.
let contactTable;
function contactFor(mode){return (contactTable??=freeze({"shikai-j1":resolveStockRukiaShikaiJ1Hit,"shikai-jump":resolveStockRukiaShikaiJ1Hit,"shikai-down-u":resolveStockRukiaShikaiDownUContact,"shikai-up-u":resolveStockRukiaShikaiUpUContact,"shikai-down-j":resolveStockRukiaShikaiDownJContact,"shikai-up-j":resolveStockRukiaShikaiUpJContact,"shikai-bisha":resolveStockRukiaShikaiGroundBishaHit,"shikai-upper-bisha":resolveStockRukiaShikaiUpperBishaHit,"shikai-super-bisha":resolveStockRukiaShikaiSuperBishaHit,throw:resolveStockRukiaThrowHit,j1:resolveStockRukiaJ1Contact,j2:resolveStockRukiaJ2Contact,j3:resolveStockRukiaJ3Contact,"air-j":resolveStockRukiaPracticeAirJContact,"air-u":resolveStockRukiaPracticeAirUContact,"down-j":resolveStockRukiaDownJContact,"up-j":resolveStockRukiaUpJContact,"up-u":resolveStockRukiaUpUContact,"down-u":resolveStockRukiaDownUContact,"super-bisha":resolveStockRukiaSuperBishaHit,"air-bisha":resolveStockRukiaAirBishaHit,"ground-bisha":resolveStockRukiaGroundBishaHit}))[mode];}
function own(set,value){freeze(value);set.add(value);return value;}
function lab(p1,fields){
  // Training can restore HP during Naruto's fly or next attack. Publish the
  // authoritative HP without replacing either fighter's signed motion state.
  const p2=fields.allowJ1GuardBreak?freeze({...fields.p2,hp:fields.p2Hp,energy:fields.p2Energy,energyCooldown:fields.p2EnergyCooldown}):fields.p2.hp===fields.p2Hp?fields.p2:freeze({...fields.p2,hp:fields.p2Hp});
  const publicState=own(owners,{...fields,p2,p1:freeze({...p1,hp:fields.p1Hp,energy:fields.p1Energy})});
  seatActors.set(publicState,[p1,fields.p2]);
  return publicState;
}

// The only low-HP permission is this synchronous, owned Mode40 pair. Neither
// a mode number nor a copied public receipt can grant it to another resolver.
const trainingPairs=freeze({throw:new WeakMap(),"super-bisha":new WeakMap(),"air-bisha":new WeakMap(),"ground-bisha":new WeakMap(),j1:new WeakMap(),j2:new WeakMap(),j3:new WeakMap(),"air-j":new WeakMap(),"air-u":new WeakMap(),"ground-u":new WeakMap(),"down-j":new WeakMap(),"up-j":new WeakMap(),"up-u":new WeakMap(),"down-u":new WeakMap(),"incoming-guard":new WeakMap(),"shikai-u":new WeakMap(),"shikai-up-u":new WeakMap(),"shikai-down-j":new WeakMap(),"shikai-up-j":new WeakMap(),"shikai-bisha":new WeakMap(),"shikai-upper-bisha":new WeakMap(),"shikai-super-bisha":new WeakMap(),"shikai-guard":new WeakMap()});
const matchesPair=(map,a,v)=>map.has(a)&&map.get(a)===v;
export const isStockRukiaMode40ThrowPair=(a,v)=>matchesPair(trainingPairs.throw,a,v);
export const isStockRukiaMode40SuperBishaPair=(a,v)=>matchesPair(trainingPairs["super-bisha"],a,v);
export const isStockRukiaMode40AirBishaPair=(a,v)=>matchesPair(trainingPairs["air-bisha"],a,v);
export const isStockRukiaMode40BishaPair=(a,v)=>matchesPair(trainingPairs["ground-bisha"],a,v);
export const isStockRukiaMode40J1Pair=(a,v)=>matchesPair(trainingPairs.j1,a,v);
export const isStockRukiaMode40J2Pair=(a,v)=>matchesPair(trainingPairs.j2,a,v);
export const isStockRukiaMode40J3Pair=(a,v)=>matchesPair(trainingPairs.j3,a,v);
export const isStockRukiaMode40AirUPair=(a,v)=>matchesPair(trainingPairs["air-u"],a,v);
export const isStockRukiaMode40AirJPair=(a,v)=>matchesPair(trainingPairs["air-j"],a,v);
export const isStockRukiaMode40GroundUPair=(a,v)=>matchesPair(trainingPairs["ground-u"],a,v);
export const isStockRukiaMode40DownJPair=(a,v)=>matchesPair(trainingPairs["down-j"],a,v);
export const isStockRukiaMode40UpJPair=(a,v)=>matchesPair(trainingPairs["up-j"],a,v);
export const isStockRukiaMode40UpUPair=(a,v)=>matchesPair(trainingPairs["up-u"],a,v);
export const isStockRukiaMode40IncomingGuardPair=(a,v)=>matchesPair(trainingPairs["incoming-guard"],a,v);
export const isStockRukiaMode40ShikaiGuardPair=(a,v)=>matchesPair(trainingPairs["shikai-guard"],a,v);
export const isStockRukiaMode40ShikaiSuperBishaPair=(a,v)=>matchesPair(trainingPairs["shikai-super-bisha"],a,v);
export const isStockRukiaMode40ShikaiUpperBishaPair=(a,v)=>matchesPair(trainingPairs["shikai-upper-bisha"],a,v);
export const isStockRukiaMode40ShikaiBishaPair=(a,v)=>matchesPair(trainingPairs["shikai-bisha"],a,v);
export const isStockRukiaMode40ShikaiUpJPair=(a,v)=>matchesPair(trainingPairs["shikai-up-j"],a,v);
export const isStockRukiaMode40ShikaiDownJPair=(a,v)=>matchesPair(trainingPairs["shikai-down-j"],a,v);
export const isStockRukiaMode40ShikaiUpUPair=(a,v)=>matchesPair(trainingPairs["shikai-up-u"],a,v);
export const isStockRukiaMode40ShikaiBulletPair=(b,v)=>matchesPair(trainingPairs["shikai-u"],b,v);
export const isStockRukiaMode40DownUPair=(a,v)=>matchesPair(trainingPairs["down-u"],a,v);
function resolveForMatch(old,move,a,v,run){
  const allowed=move==="shikai-u"||move==="shikai-up-u"||move==="shikai-down-j"||move==="shikai-up-j"||move==="shikai-bisha"||move==="shikai-upper-bisha"||move==="shikai-super-bisha"?old.allowWanKai:move==="throw"?old.allowThrows:(move==="j1"||move==="j2"||move==="j3")?old.allowMode40J1Hp:(move==="incoming-guard"||move==="shikai-guard")?old.allowGuard:move==="super-bisha"?old.allowSuperBisha:move==="air-bisha"?old.allowAirBisha:move==="ground-bisha"?old.allowGroundBisha:move==="air-u"?old.allowAirU:move==="air-j"?old.allowAirJ:move==="ground-u"?old.allowGroundU:move==="down-j"?old.allowDownJ:move==="up-j"?old.allowUpJ:move==="up-u"?old.allowUpU:move==="down-u"&&old.allowMode40DownUHp;
  if(!allowed||!old.restore||v.hp>(move==="shikai-guard"?20:move==="incoming-guard"?20:move==="throw"?150:move==="super-bisha"?450:move==="air-bisha"?240:move==="ground-bisha"?280:(move==="shikai-u"||move==="shikai-up-u")?90:move==="shikai-super-bisha"?150:move==="shikai-upper-bisha"?300:move==="shikai-bisha"?280:move==="shikai-up-j"?60:move==="shikai-down-j"?70:move==="j1"?60:move==="j3"?80:move==="air-u"?120:move==="air-j"?40:move==="ground-u"?100:move==="down-j"||move==="up-j"?60:move==="up-u"?130:move==="down-u"?50:30))return run();
  const pairs=trainingPairs[move];pairs.set(a,v);
  try{return run();}finally{pairs.delete(a);}
}
const trainingSeat=(hp,qi,mode,actionState=mode==="hurt"?21:0,fzqi=100)=>({hp,hpMax:1000,qi,fzqi,actionState});
const konOwners=new WeakMap(),konReceipts=new WeakMap(),garraReceipts=new WeakMap();
export const isStockRukiaTrainingKonReceipt=(receipt,resources)=>konReceipts.get(receipt)===resources&&isVerifiedStockBattleResources(resources);
export const isStockRukiaTrainingGarraReceipt=(receipt,resources)=>garraReceipts.get(receipt)===resources&&isVerifiedStockBattleResources(resources);
function konOwner(p,mode,hp,qi,fzqi){
 const standing=mode==="walk"||mode==="shikai"&&["idle","walk"].includes(p.phase);
 const guarding=mode==="guard"||mode==="shikai-guard";
 return {...p,slot:"p1",id:p.actorSymbol===952?"rukia_shijie":"rukia",actorSymbol:p.actorSymbol??499,
  hp,qi,fzqi,alive:true,grounded:(standing||guarding)&&!p.inAir,actionState:standing?0:guarding?20:p.actionState??-1};
}
function konVictim(p,mode,hp,qi,warm){
 return {...p,slot:"p2",id:"naruto",hp,qi,alive:p.alive===true,active:mode==="idle"?"move":mode,
  grounded:(mode==="idle"||mode==="guard")&&!p.inAir,cachedBodyFrame:warm&&mode==="idle"?p.frame:null};
}

export function createStockRukiaNarutoPractice({initialPortrait,initialDefinition,burstPack=null,konResources=null,idleChildFrame=1,allowGuard=false,training=false,allowWanKai=false,allowThrows=false,allowDash=false,allowAirJump=false,allowAirJ=false,allowAirU=false,allowAirDash=false,allowSuperBisha=false,allowAirBisha=false,allowGroundBisha=false,allowChain=false,allowFinisher=false,allowGroundU=false,allowDownJ=false,allowUpJ=false,allowUpU=false,allowDownU=false,allowJ1Guard=false,allowJ1GuardBreak=false,allowMode40J1Hp=false,allowMode40DownUHp=false}={}){
  const y=stage.playerBottom;
  const direct=initialPortrait!==undefined;
  const p1=direct?createStockRukiaSelectedShikai({portrait:initialPortrait,definition:initialDefinition,x:stage.p1pos.x,y,facing:1})?.state:createStockRukiaWalk({x:stage.p1pos.x,y,facing:1,idleChildFrame});
  if(!p1||direct&&(!training||!allowWanKai))throw TypeError("Signed Mode40 selected Shijie required");
  const p2=freeze({...createStockWalk("naruto",{x:stage.p2pos.x,y,facing:-1}),hp:1000,alive:true,
    inAir:false,actionState:0,actionLabel:"站立"});
  const recovery=training?createStockTrainingRestoreState({p1:trainingSeat(1000,0),p2:trainingSeat(1000,0)}):null;
  if(konResources&&(!training||!isVerifiedStockBattleResources(konResources)||konResources.mode!==40||
     konResources.p1.rukia.id!==(direct?"rukia_shijie":"rukia")||!verifyStockTeamAssistMedia("kon",konResources.kon)||!verifyStockTeamAssistMedia("garra",konResources.garra)))throw TypeError("Signed Mode40 Rukia Kon match required");
  const state=lab(p1,{p2,...(konResources?{kon:createTrainingKonLane(),garra:createTrainingGarraLane(),p1Fz:100,p2Fz:100,p1HitRate:1}:{}),burstPack:training?burstPack:null,p1Burst:null,burstGap:0,allowWanKai:training&&allowWanKai===true,allowThrows:training&&allowThrows===true,allowAirJump:training&&allowAirJump===true,allowAirJ:training&&allowAirJ===true,allowAirU:training&&allowAirU===true,allowAirDash:training&&allowDash===true&&allowAirDash===true,allowDash:training&&allowDash===true,p1Overload:false,allowSuperBisha:training&&allowSuperBisha===true,allowAirBisha:training&&allowAirBisha===true,allowGroundBisha:training&&allowGroundBisha===true,restore:recovery?.state??null,p1Hp:1000,p2Hp:1000,allowGuard:allowGuard===true,
    allowChain:training&&allowChain===true,allowFinisher:training&&allowChain===true&&allowFinisher===true,
    allowMode40DownUHp:training&&allowDownU===true&&allowMode40DownUHp===true,allowMode40J1Hp:training&&allowMode40J1Hp===true,allowJ1GuardBreak:training&&allowJ1Guard===true&&allowJ1GuardBreak===true,allowJ1Guard:training&&allowJ1Guard===true,p2Energy:100,p2EnergyCooldown:0,allowDownU:training&&allowDownU===true,allowUpU:training&&allowUpU===true,allowUpJ:training&&allowUpJ===true,allowDownJ:training&&allowDownJ===true,allowGroundU:training&&allowGroundU===true,p2Qi:recovery?.receipt.seats.p2.qi??0,
    p1Energy:100,p1Qi:recovery?.receipt.seats.p1.qi??0,p1EnergyCooldown:0,p1GuardGrace:0,p1Mode:direct?"shikai":"walk",p2Mode:"idle",p1Warm:false,p2Warm:false,
    p1JustResumed:false,p1J:false,p1K:false,p1U:false,p2J:false,shikaiBullets:freeze([]),shikaiBulletSerial:0,freeze:0,tick:0});
  if(konResources)konOwners.set(state,konResources);return state;
}
export const isStockRukiaNarutoPracticeReceipt=row=>receipts.has(row);

const shikaiIncoming=new WeakMap();
export const ownsShikaiIncomingContact=(hit,victim)=>shikaiIncoming.has(hit)&&shikaiIncoming.get(hit)===victim;
const steelFistFx=Object.freeze({...N.effect,soundClass:"snd_hit11",soundId:31,swfSamples:30848,seekSamples:1672,freezeMs:400,defaultFreezeCounter:24,shine:Object.freeze({color:0xffffff,alpha:.2})});
const gigaiIncomingSteel=new WeakMap();
export const ownsGigaiIncomingSteelContact=(hit,victim)=>gigaiIncomingSteel.has(hit)&&gigaiIncomingSteel.get(hit)===victim;
function gigaiSteelJReceived(a,v,hp,animation,energy,overLoad){
 if(!narutoAttacks.has(a)||!animation||!a.j1Active||![132,133].includes(a.frame)||!v.allowBeHit||v.hitGap!==0||hp<0)return null;
 const body=readStockRukiaSuperBishaSteelBody(v);if(!body)return null;
 const hitRect=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("naruto",a.frame).attack,a),stockSecondJWorldRect(body,v));if(!hitRect)return null;
 const hpAfter=Math.max(0,hp-N.hitVO.power*.3),cost=N.hitVO.power*.2;
 const hit=freeze({kind:"steel",superSteel:true,energyBefore:energy,energyAfter:Math.max(0,energy-cost),energyCost:cost,
  energyOverLoad:overLoad||energy<cost,hitGap:4,sourceActor:737,targetActor:499,sourceFrame:a.frame,victimFrame:v.frame,hitType:2,hitVO:N.hitVO,
  hpBefore:hp,hpAfter,hpLost:hp-hpAfter,hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
  hurtVelocity:freeze({x:a.facing*N.hitVO.hitx,y:0}),effect:steelFistFx,attackerQiGain:3.4,victimQiGain:1.6,attackerSeat:2,targetSeat:1});
 gigaiIncomingSteel.set(hit,v);return hit;
}
function shikaiJReceived(a,v,hp,animation,steelEnergy=null,energyOverLoad=false){
 const air=isStockRukiaShikaiNeutralAir(v);
 if(!narutoAttacks.has(a)||!animation||!a.j1Active||!(a.frame===132||a.frame===133)||(!air&&!v.allowBeHit)||v.casterOnly||hp<0)return null;
 const body=(air?readStockRukiaShikaiJumpBody(v):null)??readStockRukiaShikaiBody(v)??readStockRukiaShikaiDashBody(v)??(steelEnergy!==null&&v.steel&&(readStockRukiaShikaiUpperBishaBody(v)??readStockRukiaShikaiSuperBishaBody(v)));if(!body)return null;
 const hitRect=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("naruto",a.frame).attack,a),{left:body.x,top:body.y,right:body.x+body.width,bottom:body.y+body.height});
 if(!hitRect)return null;
 const steel=steelEnergy!==null&&v.steel===true&&(v.superSteel||!energyOverLoad);
 const damage=N.hitVO.power*(steel?(v.superSteel ? .3 : .65):1),cost=steel?N.hitVO.power*(v.superSteel ? .2 : .4):0;
 const hpAfter=Math.max(0,hp-damage),hit=freeze({...(steel?{kind:"steel",superSteel:v.superSteel,energyBefore:steelEnergy,energyAfter:Math.max(0,steelEnergy-cost),energyCost:cost,energyOverLoad:energyOverLoad||steelEnergy<cost,hitGap:4}:steelEnergy!==null?{kind:"steel-break"}:{}),sourceActor:737,targetActor:952,sourceFrame:a.frame,victimFrame:v.frame,hitType:2,hitVO:N.hitVO,hpBefore:hp,hpAfter,hpLost:hp-hpAfter,airHurt:air,
   hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),hurtVelocity:freeze({x:a.facing*N.hitVO.hitx,y:air?-3:0}),effect:steel?steelFistFx:N.effect,
   attackerQiGain:3.4,victimQiGain:1.6,attackerSeat:2,targetSeat:1});
 shikaiIncoming.set(hit,v);return hit;
}
function narutoHit(attacker,rukia,hp,warm,animation,training){
  const air=training&&isStockRukiaNeutralAir(rukia);
  if(!narutoAttacks.has(attacker)||!(attacker.frame===N.sourceContactFrame||(dashCanReceiveAttack(rukia)||air)&&attacker.frame===133)||!animation||
     !(warm&&rukia.pose==="idle"&&rukia.frame===1||dashCanReceiveAttack(rukia)||air)||hp<0||!training&&hp<=N.hitVO.power)return null;
  const hitRect=stockSecondJIntersection(stockSecondJWorldRect(readStockFirstJFrame("naruto",attacker.frame).attack,attacker),
    stockSecondJWorldRect(stand,rukia));
  if(!hitRect)return null;
  return freeze({hitVO:N.hitVO,hitType:N.hitVO.hitType,sourceFrame:attacker.frame,airHurt:air,victimFrame:rukia.frame,
    hitRect,hitCenter:freeze({x:hitRect.x+hitRect.width/2,y:hitRect.y+hitRect.height/2}),
    hpBefore:hp,hpAfter:Math.max(0,hp-N.hitVO.power),hpLost:Math.min(hp,N.hitVO.power),
    hurtVelocity:freeze({x:attacker.facing*N.hitVO.hitx,y:air?-3:0}),effect:N.effect});
}

export function stepStockRukiaNarutoPractice(old,{p1:in1={},p2:in2={}}={},{
  animation=false,effectAnimation=animation,worldRan=true,enabled=true,camera,speedPlus=.5,
}={}){
  if(!owners.has(old))throw new TypeError("Expected owned two-seat Rukia/Naruto practice");
  let [p1,p2]=seatActors.get(old);
  // Ordinary attack/skill/defense and super predicates do not read L.
  // Retain its real held value for the later dash slot in renderFloorAction.
  const rawKeys=in1;
  // allowWanKai is owned by Mode40, where checkFighterDie returns false even at zero HP.
  const transform=old.allowWanKai&&worldRan&&old.freeze<=1&&!p1.casterOnly&&!old.kon?.actor?.cinematic&&!old.garra?.actor?.cinematic&&
    pollStockRukiaWanKai(p1,rawKeys,{enabled,qi:old.p1Qi,animation,constrainedX:clamp(p1,camera),speedPlus});
  // checkDoWankai returns before floor controls, even on insufficient qi.
  // Remember the physical holds below, but never charge a lower-priority move.
  if(transform?.consumed)in1={};
  const dashHeld=old.allowDash&&in1.dash===true;
  if(dashHeld)in1={...in1,dash:false};
  let {p1Hp,p2Hp,p1Mode,p2Mode,p1Warm,p2Warm,p1JustResumed,p1Energy,p1Qi,p1EnergyCooldown,p1GuardGrace}=old;
  let {p1Overload,p2Qi,p2Energy,p2EnergyCooldown}=old;
  const p1U=in1.skill===true,reqU=(old.allowGroundU||old.allowUpU&&in1.up||old.allowDownU&&in1.down)&&enabled&&p1U&&!old.p1U;
  const p1J=in1.attack===true,p1K=in1.jump===true,p2J=in2.attack===true;
  const req1=enabled&&p1J&&!old.p1J,req2=enabled&&p2J&&!old.p2J,reqK=enabled&&p1K&&!old.p1K;
  let shikaiBullets=[...old.shikaiBullets],shikaiBulletSerial=old.shikaiBulletSerial,shikaiUHit=null,shikaiDownUHit=null,shikaiUpUHit=null,shikaiDownJHit=null,shikaiUpJHit=null,shikaiBishaHit=null,shikaiUpperBishaHit=null,shikaiSuperBishaHit=null,gigaiGuardContact=null,shikaiGuardContact=null,shikaiSteelContact=null,gigaiSteelContact=null;
  let shikaiHit=null,freezeCount=old.freeze,throwContact=null,contact=null,heavyContact=null,j1GuardContact=null,j2GuardContact=null,j3GuardContact=null,downUContact=null,upUContact=null,upJContact=null,airJContact=null,airUContact=null,downJContact=null,groundUContact=null,groundUGuardContact=null,superContact=null,airBishaContact=null,bishaContact=null,motion=null,footstepFrame=null,spend=0;
  if(worldRan&&freezeCount>0)freezeCount--;
  const cinematic=(p1Mode==="wankai"||p1Mode==="shikai"||p1Mode==="super-bisha"||p1Mode==="ground-bisha"||p1Mode==="air-bisha"||p1Mode==="shikai-super-bisha"||p1Mode==="shikai-upper-bisha"||p1Mode==="shikai-bisha")&&p1.casterOnly;
  let burst=old.p1Burst,burstContact=null,burstGap=old.burstGap??0;
  if(worldRan&&animation&&freezeCount===0&&burst?.hold===0&&burstGap>0)burstGap--;
  const launch=worldRan&&enabled&&freezeCount===0&&!old.kon?.actor?.cinematic&&!old.garra?.actor?.cinematic&&!burst&&!p1.airHurt&&(old.p1Mode==="hurt"||old.p1Mode==="shikai"&&p1.phase==="hurt")&&old.burstPack?startRukiaBurst(old.burstPack,{...p1,x:clamp(p1,camera)+(p1.vecX+(p1.vec2X??0))*speedPlus},rawKeys,{qi:p1Qi,energy:p1Energy,overload:p1Overload}):null;
  const burstHold=!!(launch||burst?.hold>0);
  if(launch){burst=launch;p1=p1.actorSymbol===952?stepStockRukiaShikaiHost(p1,{animation:false,constrainedX:clamp(p1,camera),speedPlus}).state:freeze({...p1,x:launch.x});p1Qi=launch.paidQi;p1Energy=launch.paidEnergy;p1EnergyCooldown=24;p1Overload=launch.overload;}
  else if(burst&&worldRan)burst=stepStockEnergyBurst(old.burstPack,burst,{effectAnimation,fighterAnimation:animation&&freezeCount===0&&!cinematic&&!old.kon?.actor?.cinematic&&!old.garra?.actor?.cinematic});
  const konResources=konOwners.get(old);
  // EffectCtrl may advance Kon while the ordinary world is held. The
  // normal source summon is polled before ground actions, never in hurt.
  const konLane=konResources?beginTrainingKonWall(old.kon,{input:rawKeys,independent:true,representativeRukia:true,paused:!worldRan,effectAnimation}):null;
  const garraLane=konResources?beginTrainingGarraWall(old.garra,{input:in2,independent:true,representativeRukia:true,paused:!worldRan,effectAnimation}):null;
  const assistPaused=konLane?.pauseWorld===true||garraLane?.pauseWorld===true;
  const ghost=konResources&&old.allowDash&&worldRan&&freezeCount===0&&!cinematic&&!burstHold&&!assistPaused?
    stepRukiaGhost(p1,p2,p1Mode,rawKeys,{qi:p1Qi,energy:p1Energy,energyCooldown:p1EnergyCooldown,overload:p1Overload,fzqi:old.p1Fz,camera,
      animation:effectAnimation,canStart:enabled&&!transform?.consumed&&!old.kon?.actor?.cinematic&&!old.garra?.actor?.cinematic}):null;
  const running=worldRan&&freezeCount===0&&!cinematic&&!burstHold&&!assistPaused&&!ghost, events=[];
  let p1Fz=old.p1Fz??100,p2Fz=old.p2Fz??100;
  if(konLane){
    if(ghost){
      konLane.renderExclusiveOwner(ghost.ghost);
      p1Fz=ghost.ghost.fzqi;
    }else if(running){
      let owner=konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz);
      owner=konLane.beforeActor(owner,p2,rawKeys,{allowSummon:enabled&&!transform?.consumed});
      p1Fz=konLane.afterActor(owner,animation).fzqi;
      if(konLane.spawned)in1={...in1,assist:false};
    }else if(cinematic&&worldRan){
      // Original bisha/wanKai registers justRenderAnimate, not justRender:
      // FZ is animated but FighterBuffCtrler.render is not called.
      p1Fz=konLane.afterActor(konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz),animation).fzqi;
    }
  }

  if(garraLane&&running){
    let owner={...konVictim(p2,p2Mode,p2Hp,p2Qi,p2Warm),fzqi:p2Fz};
    owner=garraLane.beforeActor(owner,konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz),in2,{allowSummon:enabled});
    p2Fz=garraLane.afterActor(owner,animation).fzqi;
  }
  if(launch)events.push(event("hurt-resume",1,{frame:p1.frame,hp:p1Hp,burst:true}));
  const pollThrow=running&&old.allowThrows&&enabled&&(p1Mode==="walk"||p1Mode==="shikai"&&["idle","walk"].includes(p1.phase));
  const catchJ=old.allowThrows?sampleStockThrowButton(old.catchJ,p1J,{poll:pollThrow}):null,catchU=old.allowThrows?sampleStockThrowButton(old.catchU,p1U,{poll:pollThrow}):null;
  function applyFormMotion(next,chain){
    p1=next.state;p1Mode=chain;p1Warm=false;
    for(const e of next.receipt?.events??[]){
      events.push(event(e.type,1,{...e,chain}));
      if(e.type==="wankai-request"||e.type==="shikai-bisha-request"||e.type==="shikai-upper-bisha-request"||e.type==="shikai-super-bisha-request")p1Qi=e.qiAfter;
      if(e.type==="shikai-u-qi"||e.type==="shikai-down-u-qi"||e.type==="shikai-up-u-qi"||e.type==="shikai-down-j-qi"||e.type==="shikai-up-j-qi")p1Qi=Math.min(300,p1Qi+e.gain);
      if(e.type==="shikai-u-fire"){const b=spawnStockRukiaShikaiBullet(e,++shikaiBulletSerial);if(!b)throw Error("Unsigned projectile birth");shikaiBullets.push(b);}
      if(e.type==="shikai-step")footstepFrame=e.frame;
    }
    if(isStockRukiaShikaiSuperBishaReturn(p1))applyFormMotion(acceptStockRukiaShikaiSuperBishaReturn(p1),"shikai");
    if(isStockRukiaShikaiUpperBishaReturn(p1))applyFormMotion(acceptStockRukiaShikaiUpperBishaReturn(p1),"shikai");
    if(isStockRukiaShikaiGroundBishaReturn(p1))applyFormMotion(acceptStockRukiaShikaiGroundBishaReturn(p1),"shikai");
    if(isStockRukiaShikaiUpJReturn(p1))applyFormMotion(acceptStockRukiaShikaiUpJReturn(p1),"shikai");
    if(isStockRukiaShikaiDownJReturn(p1))applyFormMotion(acceptStockRukiaShikaiDownJReturn(p1),"shikai");
    if(isStockRukiaShikaiUpUReturn(p1))applyFormMotion(acceptStockRukiaShikaiUpUFall(p1),"shikai-jump");
    if(isStockRukiaShikaiDownUReturn(p1))applyFormMotion(acceptStockRukiaShikaiDownUReturn(p1),"shikai");
    if(isStockRukiaShikaiGroundUReturn(p1))applyFormMotion(acceptStockRukiaShikaiGroundUReturn(p1),"shikai");
    if(isStockRukiaShikaiJ1Return(p1))applyFormMotion(acceptStockRukiaShikaiJ1Return(p1),"shikai");
    if(isStockRukiaWanKaiHandoff(p1))applyFormMotion(acceptStockRukiaShikaiHandoff(p1),"shikai");
  }
  if(ghost){
    p1=ghost.state;p1Mode=ghost.mode;p1Warm=false;p1JustResumed=false;p1GuardGrace=0;
    p1Qi=ghost.ghost.qi;p1Energy=ghost.ghost.energy;p1EnergyCooldown=ghost.ghost.energyCooldown;p1Overload=ghost.ghost.energyOverLoad;
    if(old.p1Mode!=="ghost-step")events.push(event("ghost-start",1,{frame:p1.frame}));
    if(ghost.ghost.ghostStep.phase==="ended")events.push(event("ghost-end",1,{frame:p1.frame}));
  }else if(running){
    if(transform?.reason)events.push(event("wankai-rejected",1,{chain:"wankai",reason:transform.reason,qi:p1Qi}));
    const p1Wall=(old.allowDash||old.allowSuperBisha||old.allowAirBisha||old.allowGroundBisha||old.allowJ1Guard||old.allowUpJ||old.allowUpU||old.allowDownU)&&constrainStagePosition(stage,{...p1,isFighter:true},camera).isTouchSide;
    const p2Wall=constrainStagePosition(stage,{...p2,isFighter:true},camera).isTouchSide;
    const edge=old.allowUpJ&&p1Mode==="walk"&&p1.y!==stage.playerBottom&&
      enterStockRukiaPlatformFall(p1,{held:enabled?in1:{},camera,animation,speedPlus});
    const p1Free=p1Mode==="walk"&&!edge, p2Free=p2Mode==="idle";
    // Classic controls poll J before U. The admitted attack clears both grants;
    // a J held without an attack grant (J3) does not preempt neutral U.
    const jHeld=old.allowGroundU&&old.allowChain&&p1U&&p1J?{...in1,skill:false}:in1;
    const neutral1=!unsupported.some(k=>jHeld[k]),neutral2=!unsupported.some(k=>in2[k])&&!in2.jump;
    const enterThrow=old.allowThrows&&(p1Free||p1Mode==="shikai"&&["idle","walk"].includes(p1.phase))&&!req2&&(p2Free||p2Mode==="guard")&&enterStockRukiaThrow(p1,p2,in1,{
      attackBuffer:catchJ,skillBuffer:catchU,enabled,ownerWarm:p1Warm||old.throwWalkWarm||p1Mode==="shikai"&&p1.bodyWarm,targetWarm:p2Warm||p2Mode==="guard"&&p2.cachedBodyFrame===p2.frame,
      animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus});
    // Original renderFloorAction continues to ordinary attack/zhao1 if doCatch returns
    // without a catch grant. Horizontal held input does not disqualify those two
    // keys; the original pose/facing and previously spent vector are retained.
    const horizontalFallback=old.allowThrows&&!enterThrow&&(p1Free||p1Mode==="shikai")&&(in1.left||in1.right);
    const fallbackJ=horizontalFallback&&!unsupported.some(k=>k!=="left"&&k!=="right"&&jHeld[k]);
    const floorUInput=horizontalFallback?{...in1,left:false,right:false}:in1;
    const start1=!enterThrow&&p1Free&&(p2Free||old.allowJ1Guard&&p2Mode==="guard")&&req1&&!req2&&(neutral1||fallbackJ)&&!p1K;
    // S+I owns the world only from F801. An already-started opposing J1
    // must keep its frame through that cut-in and resume after F868.
    const shikaiSteelPunch=!p1.casterOnly&&(p1Mode==="shikai-upper-bisha"&&p1.steel||
      p1Mode==="shikai-super-bisha"&&(p1.frame<801||p1.steel));
    const gigaiSteelPunch=p1Mode==="super-bisha"&&!p1.casterOnly&&(p1.frame<729||p1.superSteel);
    const start2=(p1Free||old.allowAirJump&&(p1Mode==="shikai-jump"&&isStockRukiaShikaiNeutralAir(p1)||p1Mode==="jump"&&isStockRukiaNeutralAir(p1))||gigaiSteelPunch||old.allowWanKai&&(p1Mode==="shikai"||p1Mode==="shikai-dash"||p1Mode==="shikai-guard"||shikaiSteelPunch)||old.allowDash&&p1Mode==="dash"||old.allowGuard&&p1Mode==="guard")&&p2Free&&req2&&!req1&&!reqU&&neutral2&&!p1K;
    const dropChord=old.allowAirJump&&old.allowGuard&&p2Free&&enabled&&p1K&&in1.down&&
      !req2&&!["attack","skill","super","dash","assist","left","right","up"].some(k=>in1[k])&&p1.vecX===0&&
      (p1Free&&p1.pose==="idle"||p1Mode==="guard"&&["guard","guard-recovery"].includes(p1.pose)&&!p1.defenseHiting);
    const drop=dropChord&&p1.y!==stage.playerBottom&&admitsStockRukiaJumpFloor(clamp(p1,camera),p1.y,true);
    const movingK=old.allowAirJump&&p1.pose==="walk"&&Math.abs(p1.vecX)===R.speed&&
      !unsupported.some(k=>k!=="left"&&k!=="right"&&in1[k]);
    const startK=p1Free&&(p2Free||old.allowAirJ&&p2Mode==="guard")&&reqK&&!p1J&&!req2&&(neutral1&&p1.pose==="idle"&&p1.vecX===0||movingK)&&
      admitsStockRukiaJumpFloor(clamp(p1,camera),p1.y,old.allowAirJump);
    const enterNext=p1Mode==="j1"&&old.allowChain?enterStockRukiaJ2:
      p1Mode==="j2"&&old.allowFinisher?enterStockRukiaJ3:null;
    const chain=enterNext?.(p1,jHeld,{
      enabled,preempted:req1&&req2,constrainedX:clamp(p1,camera)});
    const pollU=old.allowGroundU&&enabled&&p1U&&!req2;
    const linkU=pollU&&old.allowChain&&!chain&&(p1Mode==="j1"||p1Mode==="j3")&&
      enterStockRukiaPracticeGroundUFromJ(p1,in1,{qi:p1Qi,animation,constrainedX:clamp(p1,camera),tick:old.tick});
    const startU=p1Free&&p1.y===stage.playerBottom&&(p2Free||old.allowJ1Guard&&p2Mode==="guard")&&pollU&&!p1JustResumed&&
      !["left","right","up","down","attack","jump","dash","super","assist"].some(k=>floorUInput[k]);
    const downUTarget=p2Free||p2Mode==="guard"||p2Mode==="down-u-hurt"||p2Mode==="hurt";
    const downUThrow=old.allowDownU&&in1.down&&p1U&&p1Free&&downUTarget&&!downUClearOfCatch(p1,in1,p2,clamp(p1,camera),speedPlus);
    const skillGuardTarget=p2Free||old.allowJ1Guard&&p2Mode==="guard";
    const floorThrow=downUThrow||((old.allowDownJ&&in1.down||old.allowUpJ&&in1.up)&&p1J||old.allowUpU&&in1.up&&p1U)&&p1Free&&skillGuardTarget&&(in1.left||in1.right)&&
      !downJClearOfCatch(p1,in1,p2,clamp(p1,camera),speedPlus);
    const enterDown=!floorThrow&&old.allowDownJ&&enabled&&p1J&&in1.down&&!req2&&!p1JustResumed&&
      (skillGuardTarget&&(p1Free||p1Mode==="guard")||p1Mode==="j3")&&
      enterStockRukiaDownJ(p1,{...in1,...(old.allowDownU&&p1U?{skill:false}:{}),...(old.allowUpJ&&(p1Mode==="guard"||p1Mode==="j3")?{up:false}:{})},{animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus,target:p2});
    const enterUp=!floorThrow&&old.allowUpJ&&enabled&&p1J&&in1.up&&!req2&&!p1JustResumed&&
      (p1Free&&skillGuardTarget||p1Mode==="j2")&&
      enterStockRukiaUpJ(p1,in1,{animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus,target:p2});
    const enterUpU=old.allowUpU&&enabled&&in1.up&&p1U&&!req2&&!enterUp&&!enterDown&&!floorThrow&&!p1JustResumed&&
      (p1Free&&(skillGuardTarget||p2Mode==="down-j-hurt"||p2Mode==="hurt")||p1Mode==="down-j")&&
      enterStockRukiaUpU(p1,in1,{animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus,target:p2});
    const enterDownU=old.allowDownU&&enabled&&in1.down&&p1U&&downUTarget&&!req2&&!p1JustResumed&&!floorThrow&&
      !enterDown&&!enterUp&&!enterUpU&&(p1Free||p1Mode==="guard")&&
      enterStockRukiaDownU(p1,in1,{animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus,target:p2});
    // Active walk grants defense and not skill1 (setMoveAction). The old
    // velocity survives doDefense, then damps on the next world's spend.
    const movingForDownU=old.allowDownU&&old.allowGuard&&enabled&&p1Free&&downUTarget&&p1.pose==="walk"&&p1U&&in1.down&&
      !req2&&!["up","jump","dash","super","assist"].some(k=>in1[k])&&!floorThrow&&!enterUp&&!enterUpU;
    const movingGuard=movingForDownU||old.allowDownJ&&old.allowGuard&&enabled&&p1Free&&p2Free&&p1.pose==="walk"&&p1J&&in1.down&&
      !req2&&!["up","skill","jump","dash","super","assist"].some(k=>in1[k])&&!floorThrow;
    // FighterKeyCtrl.bisha excludes only vertical directions. Catch1/2 poll
    // before super; J/U, ordinary jump and dash poll after a successful cast.
    const possibleCatch=enterThrow||old.allowGroundBisha&&in1.super&&p1Free&&(p1J&&!old.p1J||p1U&&!old.p1U)&&(in1.left||in1.right)&&
      !downJClearOfCatch(p1,in1,p2,clamp(p1,camera),speedPlus);
    const cast=old.allowGroundBisha&&!possibleCatch&&enabled&&in1.super&&!req2&&!p1JustResumed&&
      (p1Free&&p2Free||(p1Mode==="dash"||p1Mode==="air-dash")&&p2Free||p1Mode==="j3"||p1Mode==="down-j")&&p2Mode!=="guard"&&
      enterStockRukiaGroundBisha(p1,{...in1,attack:false,skill:false,jump:false,dash:false},{animation,qi:p1Qi,constrainedX:clamp(p1,camera),speedPlus});
    const superCast=old.allowSuperBisha&&enabled&&in1.super&&in1.down&&!possibleCatch&&!req2&&!p1JustResumed&&
      (p1Free||p1Mode==="guard"||p1Mode==="dash"||p1Mode==="air-dash"||p1Mode==="j3")&&(p2Free||p2Mode==="guard"||p2Mode==="hurt")&&
      enterStockRukiaSuperBisha(p1,in1,{qi:p1Qi,animation,constrainedX:clamp(p1,camera),speedPlus});
    const landingJ=old.allowAirJ&&p1J&&enabled&&!req2&&enterStockRukiaLandingJ(p1,p1Mode,rawKeys,{enabled,camera,speedPlus});
    const airJ=old.allowAirJ&&["jump","air-dash","up-j","platform-fall"].includes(p1Mode)&&p1J&&enabled&&!req2&&enterStockRukiaAirJ(p1,rawKeys,{enabled,animation,camera,practice:true,speedPlus});
    const airU=old.allowAirU&&!airJ&&p1U&&enabled&&!req2&&["jump","up-j","air-dash","platform-fall"].includes(p1Mode)&&enterStockRukiaAirU(p1,rawKeys,{enabled,animation,camera,practice:true,speedPlus,qi:p1Qi});
    const airCast=old.allowAirBisha&&!airJ&&!airU&&enabled&&in1.super&&!req2&&
      ((p1Mode==="jump"||p1Mode==="air-dash"||p1Mode==="platform-fall")&&p2Free||p1Mode==="up-j"&&(p2Free||p2Mode==="up-j-hurt"||p2Mode==="hurt"))&&
      enterStockRukiaAirBisha(p1,in1,{qi:p1Qi,animation,camera,speedPlus});
    // Classic key mode polls held L every running world. Both throws, skills,
    // ordinary attacks and defense are earlier than dash; jump and walk are later.
    const dash=!enterThrow&&dashHeld&&enabled&&p1Free&&!p1JustResumed&&(p2Free||p2Mode==="guard"||p2Mode==="j1")&&
      !floorThrow&&!start1&&!superCast&&!cast&&!enterDown&&!enterUp&&!enterDownU&&!enterUpU&&!startU&&!in1.assist&&
      enterStockRukiaDash(p1,{...in1,dash:true},{energy:p1Energy,energyOverLoad:p1Overload,animation,constrainedX:clamp(p1,camera),speedPlus});
    const fallK=old.allowAirJump&&!airJ&&!airU&&!airCast&&!req2&&(p1Mode==="up-j"||p1Mode==="platform-fall")&&p1K&&enabled&&enterStockRukiaFreeFallJump(p1,rawKeys,{enabled,animation,camera,speedPlus});
    const airDash=old.allowAirDash&&dashHeld&&!fallK&&(p1Mode==="jump"||p1Mode==="up-j"||p1Mode==="platform-fall")&&p2Free&&!req2&&enabled&&!airCast&&!airJ&&!airU&&
      enterStockRukiaAirDash(p1,{...in1,dash:true},{energy:p1Energy,energyOverLoad:p1Overload,animation,camera,speedPlus});
    const shikaiAirDash=old.allowAirDash&&p1Mode==="shikai-jump"&&dashHeld&&enabled&&p2Free&&!req2&&enterStockRukiaShikaiAirDash(p1,rawKeys,{enabled,animation,camera,speedPlus,energy:p1Energy,energyOverLoad:p1Overload});
    const shikaiGuard=old.allowGuard&&p1Mode==="shikai"&&enabled&&in1.down===true&&!["attack","skill","jump","super","dash","assist","up"].some(k=>rawKeys[k])&&enterStockRukiaShikaiGuard(p1,{hp:p1Hp,energy:p1Energy,qi:p1Qi,energyCooldown:p1EnergyCooldown,energyOverLoad:p1Overload});
    const shikaiDash=old.allowDash&&(p1Mode==="shikai"||p1Mode==="shikai-down-j")&&dashHeld&&enabled&&enterStockRukiaShikaiDash(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,energy:p1Energy,energyOverLoad:p1Overload});
    const shikaiSuperBisha=(p1Mode==="shikai"||p1Mode==="shikai-dash"||p1Mode==="shikai-guard"||p1Mode==="shikai-up-j"||p1Mode==="shikai-j1")&&old.allowSuperBisha&&enabled&&!req2&&(p2Free||p1Mode==="shikai-up-j"||p1Mode==="shikai-j1")&&pollStockRukiaShikaiSuperBisha(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,qi:p1Qi});
    const shikaiUpperBisha=(p1Mode==="shikai"||p1Mode==="shikai-dash"||p1Mode==="shikai-down-j"||p1Mode==="shikai-up-j")&&old.allowGroundBisha&&enabled&&!req2&&(p2Free||p1Mode==="shikai-down-j"||p1Mode==="shikai-up-j")&&pollStockRukiaShikaiUpperBisha(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,qi:p1Qi});
    const shikaiBisha=(p1Mode==="shikai"||p1Mode==="shikai-dash"||p1Mode==="shikai-j1")&&old.allowGroundBisha&&enabled&&!req2&&(p2Free||p1Mode==="shikai-j1")&&pollStockRukiaShikaiGroundBisha(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,qi:p1Qi});
    const shikaiGuardDrop=old.allowAirJump&&p1Mode==="shikai-guard"&&p2Free&&p1K&&enabled&&!req2&&in1.down&&
      enterStockRukiaShikaiJump(p1,rawKeys,{animation,enabled,camera,constrainedX:clamp(p1,camera),speedPlus});
    const shikaiUpJ=(p1Mode==="shikai"||p1Mode==="shikai-j1")&&p1J&&enabled&&!req2&&(p2Free||p1Mode==="shikai-j1")&&pollStockRukiaShikaiUpJ(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,target:p2});
    const shikaiDownJ=(p1Mode==="shikai"||p1Mode==="shikai-guard"||p1Mode==="shikai-up-j"||p1Mode==="shikai-j1")&&p1J&&enabled&&!req2&&pollStockRukiaShikaiDownJ(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,qi:p1Qi});
    const shikaiUpU=(p1Mode==="shikai"||p1Mode==="shikai-down-j"||p1Mode==="shikai-up-j"||p1Mode==="shikai-j1")&&p1U&&enabled&&!req2&&pollStockRukiaShikaiUpU(p1,rawKeys,{enabled,animation,camera,speedPlus});
    const shikaiDownU=(p1Mode==="shikai"||p1Mode==="shikai-guard")&&p1U&&enabled&&!req2&&pollStockRukiaShikaiDownU(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,qi:p1Qi});
    const shikaiU=(p1Mode==="shikai"||p1Mode==="shikai-j1"||p1Mode==="shikai-up-j")&&p1U&&enabled&&!req2&&pollStockRukiaShikaiGroundU(p1,horizontalFallback?{...rawKeys,left:false,right:false}:rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus});
    const shikaiLandingSlash=old.allowAirJump&&p1Mode==="shikai-jump"&&p1J&&(p2Free||p2Mode==="shikai-chain-hurt"&&p2.phase==="hurt"&&stockShikaiChainNarutoHurt.air.ownsVictim(p2))&&!req2&&pollStockRukiaShikaiJ1(p1,rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus,camera});
    const slash=p1Mode==="shikai"&&(p2Free||old.allowJ1Guard&&p2Mode==="guard")&&req1&&!req2&&pollStockRukiaShikaiJ1(p1,horizontalFallback?{...rawKeys,left:false,right:false}:rawKeys,{enabled,animation,constrainedX:clamp(p1,camera),speedPlus});
    const blockedReason=p2Mode==="guard"?(old.allowJ1Guard?"p2-guard-response-outside-j1-and-down-u":"p2-guard-response-outside-down-u"):"unsupported-or-busy";
    if(reqU&&!airU&&!shikaiU&&!shikaiDownU&&!shikaiUpU&&!pollsStockRukiaShikaiAirU(p1,rawKeys,enabled)&&!enterThrow&&!superCast&&!airCast&&!cast&&!startU&&!linkU&&!chain&&!start1&&!enterUp&&!enterDown&&!enterUpU&&!enterDownU&&!movingGuard)events.push(event("blocked",1,{reason:blockedReason}));
    if(req1&&!landingJ&&!airJ&&!slash&&!shikaiLandingSlash&&!shikaiDownJ&&!pollsStockRukiaShikaiAirJ(p1,rawKeys,enabled)&&!enterThrow&&!superCast&&!airCast&&!cast&&!start1&&!chain&&!linkU&&!enterDown&&!enterUp&&!enterUpU&&!enterDownU&&!movingGuard)events.push(event("blocked",1,{reason:req2?"simultaneous-j":blockedReason}));
    if(req2&&!start2)events.push(event("blocked",2,{reason:req1?"simultaneous-j":"unsupported-or-busy"}));
    // Normal aerial K precedes aerial shunpo and the horizontal air movement slot.
    const airK=old.allowAirJump&&p1Mode==="jump"&&p1K&&!req2&&enabled&&p1.inAir&&p1.jumpGranted&&p1.jumpTimes>0&&
      !["attack","skill","super","assist","up","down"].some(k=>in1[k]);
    if(reqK&&!fallK&&!airJ&&!airU&&!shikaiGuardDrop&&!dropChord&&!airK&&!enterThrow&&!dash&&!airDash&&!shikaiAirDash&&!superCast&&!airCast&&!cast&&!startK)events.push(event("blocked",1,{reason:"not-settled-central-floor-or-busy"}));

    const movingForSuper=old.allowSuperBisha&&p1Free&&p1.pose==="walk"&&in1.down&&in1.super&&enabled&&!req2&&!possibleCatch&&!enterDown&&!enterDownU;
    const startGuard=movingGuard||movingForSuper||old.allowGuard&&p1Free&&p1.pose==="idle"&&p1.vecX===0&&!p1JustResumed&&
      enabled&&in1.down===true&&!in1.left&&!in1.right&&!p1J&&(!p1K||dropChord)&&
      !["up","dash","skill","super","assist"].some(key=>in1[key]);
    if(dash||airDash||shikaiDash||shikaiAirDash){const pay=(dash||airDash||shikaiDash||shikaiAirDash).events[0];p1Energy=pay.energyAfter;p1EnergyCooldown=24;p1Overload=pay.energyOverLoad;}
    if((old.allowGuard||old.allowDash)&&p1Mode!=="guard"&&p1Mode!=="shikai-guard"&&!startGuard&&!shikaiGuard){
      if(p1GuardGrace>0)p1GuardGrace--;
      if(animation){
        const energy=stepStockGuardEnergyAnimation({energy:p1Energy,energyMax:100,energyCooldown:p1EnergyCooldown,energyOverLoad:p1Overload,actionState:superCast?13:cast?12:p1.actionState??0});
        p1Energy=energy.energy;p1EnergyCooldown=energy.energyCooldown;p1Overload=energy.energyOverLoad;
      }
    }
    if(transform?.motion||p1Mode==="wankai"){
      applyFormMotion(transform?.motion??stepStockRukiaWanKai(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"wankai");
    }else if(enterThrow&&p1Mode==="shikai"){
      motion=enterThrow;p1=motion.state;p1Mode="throw";p1Warm=false;
      for(const e of motion.receipt.events){events.push(event(e.type,1,{...e,chain:"throw"}));if(e.type==="qi")p1Qi=Math.min(300,p1Qi+e.gain);}
    }else if(shikaiGuardDrop){
      applyFormMotion(shikaiGuardDrop,"shikai-jump");
    }else if((shikaiGuard||p1Mode==="shikai-guard")&&!shikaiSuperBisha&&!shikaiDownJ&&!shikaiDownU){
      const next=stepStockRukiaShikaiGuard(shikaiGuard||p1,in1,{animation,enabled,camera,speedPlus,hp:p1Hp});p1=next.state;p1Mode="shikai-guard";p1Warm=false;
      for(const e of next.events)events.push(event(e.type,1,{...e,chain:"shikai-guard"}));
      p1Energy=p1.energy;p1Overload=!!p1.energyOverLoad;p1EnergyCooldown=p1.energyCooldown;p1Qi=p1.qi;
      if(isStockRukiaShikaiGuardReturn(p1))applyFormMotion(acceptStockRukiaShikaiGuardReturn(p1),"shikai");
    }else if(shikaiAirDash||p1Mode==="shikai-air-dash"){
      const next=shikaiAirDash||stepStockRukiaShikaiAirDash(p1,{animation,camera,speedPlus});p1=next.state;p1Mode="shikai-air-dash";p1Warm=false;
      for(const e of next.events)events.push(event(e.type,1,{...e,chain:"shikai-dash"}));
      if(isStockRukiaShikaiAirDashFall(p1))applyFormMotion(acceptStockRukiaShikaiAirDashFall(p1),"shikai-jump");
    }else if(shikaiDash||p1Mode==="shikai-dash"&&!shikaiBisha&&!shikaiUpperBisha&&!shikaiSuperBisha){
      const next=shikaiDash||stepStockRukiaDash(p1,{animation,constrainedX:clamp(p1,camera),speedPlus});p1=next.state;p1Mode="shikai-dash";p1Warm=false;
      for(const e of next.events)events.push(event(e.type,1,{...e,chain:"shikai-dash"}));
      if(isStockRukiaShikaiDashReturn(p1))applyFormMotion(acceptStockRukiaShikaiDashReturn(p1),"shikai");
    }else if(shikaiSuperBisha||p1Mode==="shikai-super-bisha"){
      if(shikaiSuperBisha&&p1Mode==="shikai-guard")events.push(event("shikai-guard-cancel",1,{chain:"shikai-guard",frame:p1.frame,into:"shikai-super-bisha"}));
      if(shikaiSuperBisha&&p1Mode==="shikai-dash")events.push(event("shikai-dash-cancel",1,{chain:"shikai-dash",frame:p1.frame,into:"shikai-super-bisha"}));
      applyFormMotion(shikaiSuperBisha||stepStockRukiaShikaiSuperBisha(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-super-bisha");
    }else if(shikaiUpperBisha||p1Mode==="shikai-upper-bisha"){
      if(shikaiUpperBisha&&p1Mode==="shikai-dash")events.push(event("shikai-dash-cancel",1,{chain:"shikai-dash",frame:p1.frame,into:"shikai-upper-bisha"}));
      applyFormMotion(shikaiUpperBisha||stepStockRukiaShikaiUpperBisha(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-upper-bisha");
    }else if(shikaiBisha||p1Mode==="shikai-bisha"){
      if(shikaiBisha&&p1Mode==="shikai-dash")events.push(event("shikai-dash-cancel",1,{chain:"shikai-dash",frame:p1.frame,into:"shikai-bisha"}));
      applyFormMotion(shikaiBisha||stepStockRukiaShikaiGroundBisha(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-bisha");
    }else if(shikaiUpJ||p1Mode==="shikai-up-j"&&!shikaiDownJ&&!shikaiUpU&&!shikaiU){
      applyFormMotion(shikaiUpJ||stepStockRukiaShikaiUpJ(p1,{animation,constrainedX:clamp(p1,camera),speedPlus,target:p2}),"shikai-up-j");
    }else if(shikaiDownJ||p1Mode==="shikai-down-j"&&!shikaiUpU){
      applyFormMotion(shikaiDownJ||stepStockRukiaShikaiDownJ(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-down-j");
    }else if(shikaiUpU||p1Mode==="shikai-up-u"){
      applyFormMotion(shikaiUpU||stepStockRukiaShikaiUpU(p1,{animation,camera,speedPlus}),"shikai-up-u");
    }else if(shikaiDownU||p1Mode==="shikai-down-u"){
      applyFormMotion(shikaiDownU||stepStockRukiaShikaiDownU(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-down-u");
    }else if(shikaiU||p1Mode==="shikai-u"){
      applyFormMotion(shikaiU||stepStockRukiaShikaiGroundU(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-u");
    }else if(shikaiLandingSlash){
      applyFormMotion(shikaiLandingSlash,"shikai-j1");
    }else if(p1Mode==="shikai-j1"){
      applyFormMotion(stepStockRukiaShikaiJ1(p1,{held:enabled?in1:{},animation,constrainedX:clamp(p1,camera),speedPlus}),"shikai-j1");
    }else if(p1Mode==="shikai"||p1Mode==="shikai-jump"){
      const opts={animation,enabled,constrainedX:clamp(p1,camera),camera,speedPlus};
      const burstIdle=p1Mode==="shikai"&&burst?.idleNow?acceptStockRukiaShikaiBurstIdle(stepStockRukiaShikaiHost(p1,{...opts,animation:false}).state,old.burstPack,burst):null;
      const jumped=!burstIdle&&(p1Mode==="shikai-jump"?stepStockRukiaShikaiJump(p1,rawKeys,opts):enterStockRukiaShikaiEdgeFall(p1,rawKeys,opts)??enterStockRukiaShikaiJump(p1,rawKeys,opts));
      if(burstIdle)applyFormMotion(burstIdle,"shikai");else if(jumped)applyFormMotion(jumped,isStockRukiaShikaiJump(jumped.state)?"shikai-jump":"shikai");
      else if(slash)applyFormMotion(slash,"shikai-j1");
      else applyFormMotion(stepStockRukiaShikaiHost(p1,{...opts,left:enabled&&in1.left,right:enabled&&in1.right,targetX:p2.x}),"shikai");
    }else if(enterThrow||p1Mode==="throw"){
      motion=enterThrow||stepStockRukiaThrow(p1,{animation,constrainedX:clamp(p1,camera),speedPlus});p1=motion.state;p1Mode="throw";p1Warm=false;
      for(const e of motion.receipt.events){events.push(event(e.type,1,{...e,chain:"throw"}));if(e.type==="qi")p1Qi=Math.min(300,p1Qi+e.gain);}
      if(p1.phase==="idle"){if(p1.actorSymbol===952)applyFormMotion(acceptStockRukiaShikaiThrowReturn(p1),"shikai");else{p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}}
    }else if(superCast||p1Mode==="super-bisha"){
      motion=superCast||stepStockRukiaSuperBisha(p1,{animation,constrainedX:clamp(p1,camera),speedPlus});
      p1=motion.state;p1Mode="super-bisha";p1Warm=false;if(superCast)p1Qi=p1.qi;
      for(const e of motion.receipt.events)events.push(event(e.type,1,{...e,chain:p1Mode}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(fallK){
      const from=p1Mode;p1=fallK.state;p1Mode="jump";p1Warm=false;events.push(event("fall-air-k",1,{from,frame:63}),...fallK.receipt.events.map(e=>event(e.type,1,e)));
    }else if(landingJ){
      const from=p1Mode,grantFrame=p1.frame;
      p1=stepStockRukiaJ1(landingJ,{animation});p1Mode="j1";p1Warm=false;
      events.push(event("landing-j",1,{from,grantFrame,frame:149}),event("attack-request",1,{frame:149}));
    }else if(airU||p1Mode==="air-u"){
      motion=airU||stepStockRukiaAirU(p1,{animation,camera,speedPlus,held:enabled?in1:{}});p1=motion.state;p1Mode="air-u";p1Warm=false;
      for(const e of motion.receipt.events){if(e.type==="qi")p1Qi=e.after;events.push(event(e.type,1,{...e,chain:"air-u"}));}
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(airJ||p1Mode==="air-j"){
      motion=airJ||stepStockRukiaAirJ(p1,{animation,camera,speedPlus});p1=motion.state;p1Mode="air-j";p1Warm=false;
      for(const e of motion.receipt.events)events.push(event(e.type,1,{...e,chain:"air-j"}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(airCast||p1Mode==="air-bisha"){
      motion=airCast||stepStockRukiaAirBisha(p1,{animation,camera,speedPlus,held:enabled?in1:{}});
      p1=motion.state;p1Mode="air-bisha";p1Warm=false;
      if(airCast)p1Qi=p1.qi;
      for(const e of motion.receipt.events)events.push(event(e.type,1,{...e,chain:p1Mode}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(cast||p1Mode==="ground-bisha"){
      motion=cast||stepStockRukiaGroundBisha(p1,{animation,constrainedX:clamp(p1,camera),speedPlus});
      p1=motion.state;p1Mode="ground-bisha";p1Warm=false;
      if(cast)p1Qi=p1.qi;
      for(const e of motion.receipt.events)events.push(event(e.type,1,{...e,chain:p1Mode}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(!airDash&&(enterDownU||p1Mode==="down-u"||edge||enterUp||enterDown||enterUpU||p1Mode==="up-u"||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="platform-fall")){
      const downU=enterDownU||p1Mode==="down-u",upU=enterUpU||p1Mode==="up-u",falling=edge||p1Mode==="platform-fall",up=falling||enterUp||p1Mode==="up-j";
      motion=enterDownU||edge||enterUp||enterDown||enterUpU||(downU?stepStockRukiaDownU(p1,{animation,constrainedX:clamp(p1,camera)}):upU?stepStockRukiaUpU(p1,{animation,constrainedX:clamp(p1,camera),speedPlus}):up?stepStockRukiaUpJ(p1,{animation,camera,speedPlus,held:enabled?in1:{}}):
        stepStockRukiaDownJ(p1,{animation,target:p2,constrainedX:clamp(p1,camera),speedPlus}));
      p1=motion.state;p1Mode=downU?"down-u":upU?"up-u":falling?"platform-fall":up?"up-j":"down-j";p1Warm=false;
      for(const e of motion.receipt.events){
        if(e.type==="qi")p1Qi=e.after;
        if(e.type==="down-j-request"||e.type==="up-j-request"||e.type==="platform-fall"||e.type==="up-u-request"||e.type==="down-u-request")spend=e.spend;
        events.push(event(e.type,1,{...e,chain:p1Mode}));
      }
      if(p1.phase==="idle"){
        p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;
      }
    }else if(airDash||p1Mode==="air-dash"){
      const d=airDash||stepStockRukiaAirDash(p1,{animation,camera,speedPlus,held:enabled?in1:{}});p1=d.state;p1Mode="air-dash";p1Warm=false;
      for(const e of d.events)events.push(event(e.type,1,{...e,chain:"air-dash"}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(dash||p1Mode==="dash"){
      const d=dash||stepStockRukiaDash(p1,{animation,constrainedX:clamp(p1,camera),speedPlus});p1=d.state;p1Mode="dash";p1Warm=false;
      for(const e of d.events)events.push(event(e.type,1,{...e,chain:"dash"}));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;}
    }else if(drop){
      const start=createStockRukiaJump({x:clamp(p1,camera),y:p1.y,facing:p1.facing,stageTraining:true});
      const next=stepStockRukiaJump(start,{down:true,jump:true},{animation,allowAirJump:true,camera,speedPlus});
      p1=next.state;p1Mode="jump";p1Warm=false;events.push(...next.receipt.events.map(e=>event(e.type,1,e)));
    }else if(p1Mode==="guard"||startGuard){
      if(startGuard){
        p1=enterStockRukiaGuardPose(p1,{hp:p1Hp,energy:p1Energy,qi:p1Qi,energyCooldown:p1EnergyCooldown,energyOverLoad:p1Overload,
          justDefenseFrames:p1GuardGrace,movingDownJ:movingGuard||movingForSuper,guardFacing:!!in1.left===!!in1.right?p1.facing:in1.left?-1:1});
        p1Mode="guard";p1Warm=false;
      }
      const next=stepStockRukiaGuardPose(p1,{animation,down:in1.down===true,enabled,camera,hp:p1Hp});
      p1=next.state;events.push(...next.events.map(e=>event(e.type,1,e)));
      p1Energy=p1.energy;p1Overload=!!p1.energyOverLoad;p1EnergyCooldown=p1.energyCooldown;p1Qi=p1.qi;p1GuardGrace=p1.justDefenseFrames;
      if(p1.pose==="idle"){
        p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing,idleChildFrame:p1.idleChildFrame});
        p1Mode="walk";
      }
    }else if(p1Mode==="hurt"){
      if(burst?.idleNow){p1=createStockRukiaWalk({x:clamp(p1,camera)+p1.vecX*.5,y:p1.y,facing:p1.facing});p1Mode="walk";p1Warm=false;p1JustResumed=true;p1GuardGrace=6;}
      else{
      let age=p1.hurtAge,frame=p1.frame,hitGap=p1.hitGap,cachedBodyFrame=p1.cachedBodyFrame;
      const physics=p1.airHurt?stepStockJumpPhysics(p1,{camera,speedPlus}):p1;
      const x=p1.airHurt?physics.x:clamp(p1,camera)+p1.vecX*.5,vecX=p1.airHurt?physics.vecX:Math.sign(p1.vecX)*Math.max(0,Math.abs(p1.vecX)-H.dampingX);
      if(animation){
        age++;
        frame=H.entry+Math.min(7,age);cachedBodyFrame=frame;hitGap=Math.max(0,H.gap-age);
      }
      if(age===(p1.hurtHold??H.resumeCallback)){
        p1=createStockRukiaWalk({x,y:physics.y,facing:p1.facing});p1Mode="walk";p1Warm=false;p1JustResumed=true;p1GuardGrace=6;
        events.push(event("hurt-resume",1,{frame:1,hp:p1Hp}));
      }else p1=freeze({...physics,x,vecX,frame,hurtAge:age,hitGap,cachedBodyFrame,canBeHit:hitGap===0});}
    }else if(p1Mode==="jump"){
      const next=stepStockRukiaJump(p1,{jump:airK,left:in1.left,right:in1.right},{animation,enabled,camera,speedPlus,allowAirJump:old.allowAirJump});
      p1=next.state;events.push(...next.receipt.events.map(e=>event(e.type,1,e)));
      if(p1.phase==="idle"){p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1Warm=false;p1GuardGrace=6;}
    }else if(linkU||startU||p1Mode==="ground-u"){
      if(linkU){
        motion=linkU;spend=linkU.state.chainEntrySpend;p1Mode="ground-u";p1Warm=false;
      }else if(startU){
        const ready=stepStockRukiaWalk(p1,{constrainedX:clamp(p1,camera)});
        spend=ready.receipt.spend;
        motion=enterStockRukiaPracticeGroundU(ready.state,floorUInput,{qi:p1Qi,animation});
        p1Mode="ground-u";p1Warm=false;
      }else motion=stepStockRukiaGroundU(p1,{animation,constrainedX:clamp(p1,camera)});
      p1=motion.state;
      for(const e of motion.receipt.events){
        if(e.type==="qi")p1Qi=e.after;
        events.push(event(e.type,1,{...e,chain:"ground-u"}));
      }
      if(p1.phase==="idle"){
        p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1GuardGrace=6;
      }
    }else if(steps[p1Mode]){
      const previousMode=p1Mode;
      if(chain){
        spend=chain.chainEntrySpend;p1Mode=previousMode==="j1"?"j2":"j3";
        p1=steps[p1Mode](chain,{animation});
        events.push(event("attack-request",1,{frame:chain.frame,chain:p1Mode}));
      }else{
        spend=p1.vecX*.5;p1=steps[p1Mode](p1,{animation,constrainedX:clamp(p1,camera)});
      }
      if(p1.pose==="idle"){
        p1=createStockRukiaWalk({x:p1.x,y:p1.y,facing:p1.facing});p1Mode="walk";p1Warm=false;p1GuardGrace=6;
        events.push(event("attack-idle",1,{frame:1,...(previousMode!=="j1"?{chain:previousMode}:{})}));
      }
    }else if(start1){
      const ready=stepStockRukiaWalk(p1,{constrainedX:clamp(p1,camera)});
      spend=ready.receipt.spend;
      const attack=enterStockRukiaJ1(ready.state,{attack:true},{grounded:true,alive:true});
      p1=stepStockRukiaJ1(attack,{animation});p1Mode="j1";p1Warm=false;
      events.push(event("attack-request",1,{frame:149}));
    }else if(startK){
      const jump=createStockRukiaJump({x:clamp(p1,camera),y:p1.y,facing:p1.facing,stageTraining:old.allowAirJump,vecX:movingK?p1.vecX:0});
      const next=stepStockRukiaJump(jump,{jump:true},{animation,speedPlus,camera});
      p1=next.state;p1Mode="jump";p1Warm=false;
      events.push(...next.receipt.events.map(e=>event(e.type,1,e)));
    }else{
      const next=stepStockRukiaWalk(p1,{left:!floorThrow&&in1.left,right:!floorThrow&&in1.right,animate:animation,
        actionEnabled:enabled,constrainedX:clamp(p1,camera),targetX:p2.x});
      p1=next.state;spend=next.receipt.spend;footstepFrame=next.receipt.footstepFrame;
      if(animation)p1JustResumed=false;
      p1Warm=p1.pose==="idle"&&!p1JustResumed&&(animation||p1Warm);
    }

    // A delay-to-idle after hurt sets _justHurtResume, unlike guard recovery.
    // It rearms before the following actual animator (not on an interleaved wall).
    if((old.allowJ1GuardBreak||old.allowMode40J1Hp||old.allowMode40DownUHp)&&animation&&p2Mode==="idle"&&p2.justGuardHurtResumed)
      p2=freeze({...p2,justGuardHurtResumed:false,canBeHit:true});
    let guardStepped=false;
    const p2GuardInput=(old.allowDownU||old.allowJ1Guard)&&enabled&&in2.down&&!["up","jump","dash","super","skill","attack","assist"].some(k=>in2[k]);
    const p2GuardSupported=p1Mode==="shikai"||p1Mode==="shikai-down-u"||p1Mode==="shikai-j1"||p1Mode==="throw"||p1Mode==="dash"||p1Mode==="super-bisha"||p1Mode==="walk"||p1Mode==="guard"||p1Mode==="down-u"||old.allowJ1Guard&&(p1Mode==="j1"||p1Mode==="j2"||p1Mode==="j3"||p1Mode==="ground-u"||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="up-u"||p1Mode==="jump"&&(old.allowAirJ||old.allowAirU)||p1Mode==="air-j"||p1Mode==="air-u");
    if(p2Mode==="idle"&&p2GuardInput&&!p2GuardSupported&&!old.p2Down)
      events.push(event("blocked",2,{reason:old.allowJ1Guard?"p2-guard-response-outside-j1-and-down-u":"p2-guard-response-outside-down-u"}));
    if(p2Mode==="guard"||p2Mode==="idle"&&!start2&&(p2GuardInput&&p2GuardSupported||old.allowJ1Guard&&isStockNarutoGuardResumed(p2))){
      const was=p2.pose;
      const g=stepStockNarutoPracticeGuard(p2,in2,{enabled,hp:p2Hp,qi:p2Qi,animation,isTouchSide:p2Wall,idleWarm:p2Warm,constrainedX:clamp(p2,camera),speedPlus,energy:p2Energy,energyCooldown:p2EnergyCooldown});
      if(g){
        guardStepped=true;p2=g;p2Energy=g.energy;p2EnergyCooldown=g.energyCooldown;p2Warm=p2.pose==="idle"&&p2.cachedBodyFrame===1;p2Mode=p2.pose==="idle"?"idle":"guard";
        if(was!==p2.pose)events.push(event("guard-pose",2,{frame:p2.frame,pose:p2.pose}));
      }
    }else if(p2Mode==="throw-held"){
      p2=stepStockNarutoThrowHeld(p2,animation);if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="throw-j-hurt"||p2Mode==="throw-mid-hurt"||p2Mode==="throw-u-fly"){
      const moving=(p2Mode==="throw-j-hurt"?stockThrowJReaction.step:p2Mode==="throw-mid-hurt"?stockThrowMidReaction.step:stepStockNarutoGroundUFly)(p2,{animation,camera,speedPlus});p2=moving.state;
      events.push(...moving.receipt.events.map(e=>event(e.type,2,{...e,chain:"throw"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-super-bisha-hurt"){
      const owner=readStockShikaiSuperBishaHurtOwner(p2);if(!owner)throw Error("Missing signed #952 super bisha target");const rx=owner.step(p2,{animation,camera,speedPlus});p2=rx.state;events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-super-bisha"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-up-j-hurt"){
      const owner=readStockShikaiUpJHurtOwner(p2);if(!owner)throw Error("Missing signed #952 up J target");const rx=owner.step(p2,{animation,camera,speedPlus});p2=rx.state;events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-up-j"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-down-j-hurt"){
      const owner=readStockShikaiDownJHurtOwner(p2);if(!owner)throw Error("Missing signed #952 down J target");const rx=owner.step(p2,{animation,camera,speedPlus});p2=rx.state;events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-down-j"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-up-u-hurt"){
      const rx=stockShikaiUpUNarutoHurt.step(p2,{animation,camera,speedPlus});p2=rx.state;events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-up-u"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-chain-hurt"){
      const reaction=readShikaiChainHurtOwner(p2);if(!reaction)throw Error("Invalid transformed chain hurt");
      const rx=reaction.step(p2,{animation,camera,speedPlus});p2=rx.state;
      events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-j1"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="down-u-hurt"){
      p2=stepStockNarutoDownUHurt(p2,{animation});
      if(p2.phase==="idle"){
        if(old.allowMode40DownUHp)p2=freeze({...p2,justGuardHurtResumed:true});
        p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));
      }
    }else if(p2Mode==="air-j-hurt"){
      const next=stepStockNarutoPracticeAirJHurt(p2,{animation,camera,speedPlus});p2=next.state;
      events.push(...next.receipt.events.map(e=>event(e.type,2,{...e,chain:"air-j"})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="air-bisha-heavy"||p2Mode==="air-u-heavy"){
      const victimChain=p2Mode==="air-u-heavy"?"air-u":"air-bisha";
      const next=stepStockNarutoAirUHeavyDown(p2,{animation,camera,speedPlus});p2=next.state;
      events.push(...next.receipt.events.map(e=>event(e.type,2,{...e,chain:victimChain})));
      if(p2.phase==="idle"){p2Mode="idle";p2Warm=false;p2=freeze({...p2,justGuardHurtResumed:true});events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else if(p2Mode==="shikai-super-bisha-fly"||p2Mode==="shikai-upper-bisha-fly"||p2Mode==="shikai-bisha-fly"||p2Mode==="shikai-up-u-fly"||p2Mode==="shikai-u-fly"||p2Mode==="super-bisha-fly"||p2Mode==="ground-u-fly"||p2Mode==="ground-bisha-fly"||p2Mode==="up-u-fly"||p2Mode==="down-j-hurt"||p2Mode==="up-j-hurt"){
      const down=p2Mode==="down-j-hurt",up=p2Mode==="up-j-hurt";
      const next=(up?stepStockNarutoUpJHurt:down?stepStockNarutoDownJHurt:stepStockNarutoGroundUFly)(p2,{animation,camera,speedPlus});
      p2=next.state;
      events.push(...next.receipt.events.map(e=>event(e.type,2,{...e,chain:up?"up-j":down?"down-j":p2Mode==="shikai-super-bisha-fly"?"shikai-super-bisha":p2Mode==="shikai-upper-bisha-fly"?"shikai-upper-bisha":p2Mode==="shikai-bisha-fly"?"shikai-bisha":p2Mode==="shikai-up-u-fly"?"shikai-up-u":p2Mode==="shikai-u-fly"?"shikai-u":p2Mode==="super-bisha-fly"?"super-bisha":p2Mode==="up-u-fly"?"up-u":p2Mode==="ground-bisha-fly"?"ground-bisha":"ground-u"})));
      if(p2.phase==="idle"){
        p2Mode="idle";p2Warm=false;
        events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));
      }
    }else if(p2Mode==="hurt"){
      const hurt=stepStockNarutoJ1Hurt({...p2,x:clamp(p2,camera)},animation,speedPlus);
      if(p2.superGap!==undefined||p2[mode40StandingJHurt]||old.allowJ1Guard&&p2.guardBodyMask!==undefined){
        const gap=hurt.pose==="idle"?0:Math.max(0,(p2.superGap??4)-hurt.hurtAge);
        Object.assign(hurt,{hitGap:gap,canBeHit:gap===0,cachedBodyFrame:hurt.hurtAge>0?hurt.frame:null,
          ...(hurt.pose==="idle"?{justDefenseFrames:6,...(old.allowMode40J1Hp?{alive:true,canBeHit:false,justGuardHurtResumed:true}:{}),...(old.allowJ1GuardBreak&&p2.hurtHold===42?
            {justGuardHurtResumed:true,canBeHit:false,alive:true,guardBodyMask:p2.guardBodyMask}:{})}:{})});
      }
      p2=freeze(hurt);
      if(p2.pose==="idle"){p2Mode="idle";p2Warm=false;events.push(event("hurt-resume",2,{frame:1,hp:p2Hp}));}
    }else{
      if(start2){
        const action=enterStockGuardNarutoJ1(p2);
        if(action){
          p2=own(narutoAttacks,action);p2Mode="j1";p2Warm=false;
          events.push(event("attack-request",2,{frame:128}));
        }
      }
      if(p2Mode==="j1"){
        p2=own(narutoAttacks,stepStockGuardNarutoJ1(p2,{animation,camera}));
        if(p2.pose==="idle"){p2Mode="idle";events.push(event("attack-idle",2,{frame:1}));}
      }else{
        if((old.allowDownU||old.allowJ1Guard)&&p2.justDefenseFrames>0)p2=freeze({...p2,justDefenseFrames:p2.justDefenseFrames-1});
        if(animation)p2Warm=true;
        if(animation&&(old.allowDownJ||old.allowUpJ||old.allowUpU||old.allowDownU||old.allowJ1Guard))p2=freeze(stepStockWalk({...p2,idleFacingTicks:p2.idleFacingTicks??1},{animate:true,targetX:p1.x}));
      }
    }

    if(old.allowJ1Guard&&animation&&!guardStepped){
      const e=stepStockGuardEnergyAnimation({energy:p2Energy,energyCooldown:p2EnergyCooldown,energyMax:100,actionState:p2.actionState??0});
      p2Energy=e.energy;p2EnergyCooldown=e.energyCooldown;
    }
    if(old.allowJ1Guard&&p2Mode==="guard"&&(p1Mode==="j1"||p1Mode==="j2"||p1Mode==="j3"||p1Mode==="walk")){
      const walkWarm=p1Mode==="walk"&&(animation||p1.pose===old.p1.pose&&p1.frame===old.p1.frame);
      const push=readStockRukiaPush(p1,p2,{walkWarm,p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(push){
        p1=(p1Mode==="walk"?applyStockRukiaWalkPush:p1Mode==="j2"?applyStockRukiaJ2Push:p1Mode==="j3"?applyStockRukiaJ3Push:applyStockRukiaJ1Push)(p1,push);
        p2=applyStockNarutoGuardPush(p2,push);
      }
    }
    if((p1Mode==="shikai"||p1Mode==="shikai-j1"||p1Mode==="shikai-u"||p1Mode==="shikai-down-u"||p1Mode==="shikai-up-u"||p1Mode==="shikai-super-bisha"||p1Mode==="shikai-upper-bisha"||p1Mode==="shikai-bisha"||p1Mode==="shikai-up-j"||p1Mode==="shikai-down-j"||isStockRukiaShikaiAirAttack(p1))&&p1.bodyWarm&&!p1.casterOnly){
      const push=readStockRukiaPush(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(push){p1=p1Mode==="shikai-j1"?applyStockRukiaShikaiJ1Push(p1,push):p1Mode==="shikai-u"?pushStockRukiaShikaiGroundU(p1,push):p1Mode==="shikai-down-u"?pushStockRukiaShikaiDownU(p1,push):p1Mode==="shikai-up-u"?pushStockRukiaShikaiUpU(p1,push):p1Mode==="shikai-super-bisha"?pushStockRukiaShikaiSuperBisha(p1,push):p1Mode==="shikai-upper-bisha"?pushStockRukiaShikaiUpperBisha(p1,push):p1Mode==="shikai-bisha"?pushStockRukiaShikaiGroundBisha(p1,push):p1Mode==="shikai-up-j"?pushStockRukiaShikaiUpJ(p1,push):p1Mode==="shikai-down-j"?pushStockRukiaShikaiDownJ(p1,push):isStockRukiaShikaiAirAttack(p1)?pushStockRukiaShikaiAirAttack(p1,push):applyStockRukiaShikaiPush(p1,push);
        p2=p2Mode==="down-u-hurt"?applyStockNarutoDownUHurtPush(p2,push):(p2Mode==="shikai-u-fly"||p2Mode==="shikai-up-u-fly"||p2Mode==="shikai-bisha-fly"||p2Mode==="shikai-upper-bisha-fly"||p2Mode==="shikai-super-bisha-fly")?applyStockNarutoFlyBodyPush(p2,push):p2Mode==="shikai-up-u-hurt"?stockShikaiUpUNarutoHurt.withBodyPush(p2,push):p2Mode==="shikai-super-bisha-hurt"?readStockShikaiSuperBishaHurtOwner(p2).withBodyPush(p2,push):p2Mode==="shikai-up-j-hurt"?readStockShikaiUpJHurtOwner(p2).withBodyPush(p2,push):p2Mode==="shikai-down-j-hurt"?readStockShikaiDownJHurtOwner(p2).withBodyPush(p2,push):p2Mode==="shikai-chain-hurt"?readShikaiChainHurtOwner(p2).withBodyPush(p2,push):p2Mode==="guard"?applyStockNarutoGuardPush(p2,push):narutoAttacks.has(p2)?own(narutoAttacks,pushStockGuardNarutoJ1(p2,push)):freeze({...p2,x:push.xB});
        events.push(event("shikai-body-push",1,{...push,frame:p1.frame}));}
    }
    if(p1Mode==="shikai-guard"&&p1.bodyWarm){
      const push=readStockRukiaPush(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(push){p1=pushStockRukiaShikaiGuard(p1,push);p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,push):p2Mode==="j1"?own(narutoAttacks,pushStockGuardNarutoJ1(p2,push)):freeze({...p2,x:push.xB});
        events.push(event("shikai-guard-body-push",1,{...push,frame:p1.frame}));}
    }
    if(p1Mode==="shikai-dash"&&!p1.cross&&p1.bodyWarm){
      const push=readStockRukiaPush(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(push){p1=pushStockRukiaShikaiDash(p1,push);p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,push):p2Mode==="j1"?own(narutoAttacks,pushStockGuardNarutoJ1(p2,push)):freeze({...p2,x:push.xB});
        events.push(event("shikai-dash-body-push",1,{...push,frame:p1.frame}));}
    }
    if(p1Mode==="dash"){
      const pair=pushStockRukiaDashPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):p2Mode==="j1"?own(narutoAttacks,pushStockGuardNarutoJ1(p2,pair.push)):freeze({...p2,x:pair.push.xB});
        events.push(event("dash-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="air-u"){
      const pair=pushStockRukiaPracticeAirUPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):p2Mode==="air-u-heavy"?applyStockNarutoHeavyDownPush(p2,pair.push):p2Mode==="up-j-hurt"?applyStockNarutoUpJBodyPush(p2,pair.push):p2Mode==="down-j-hurt"?applyStockNarutoDownJBodyPush(p2,pair.push):freeze({...p2,x:pair.push.xB});
        events.push(event("air-u-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="air-j"){
      const pair=pushStockRukiaPracticeAirJPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):pair.p2;
        events.push(event("air-j-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="up-j"||p1Mode==="platform-fall"){
      const pair=pushStockRukiaUpJPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):pair.p2;events.push(event(p1Mode+"-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="down-u"){
      const pair=pushStockRukiaDownUPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=pair.p2;events.push(event("down-u-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="throw"){
      const push=readStockRukiaPush(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(push){p1=applyStockRukiaThrowPush(p1,push);
        p2=p2Mode==="throw-held"?pushStockNarutoThrowHeld(p2,push):p2Mode==="throw-j-hurt"?stockThrowJReaction.withBodyPush(p2,push):p2Mode==="throw-mid-hurt"?stockThrowMidReaction.withBodyPush(p2,push):
          p2Mode==="throw-u-fly"?applyStockNarutoFlyBodyPush(p2,push):p2Mode==="guard"?applyStockNarutoGuardPush(p2,push):freeze({...p2,x:push.xB});
        events.push(event("throw-body-push",1,{...push,frame:p1.frame}));}
    }
    if(p1Mode==="super-bisha"&&!p1.casterOnly){
      const pair=pushStockRukiaSuperBishaPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="super-bisha-fly"?applyStockNarutoFlyBodyPush(p2,pair.push):
        p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):freeze({...p2,x:pair.push.xB});
        events.push(event("super-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="air-bisha"&&!p1.casterOnly){
      const pair=pushStockRukiaAirBishaPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){p1=pair.p1;p2=p2Mode==="air-bisha-heavy"?applyStockNarutoHeavyDownPush(p2,pair.push):
        p2Mode==="up-j-hurt"?applyStockNarutoUpJBodyPush(p2,pair.push):freeze({...p2,x:pair.push.xB});
        events.push(event("air-bisha-body-push",1,{...pair.push,frame:p1.frame}));}
    }
    if(p1Mode==="ground-bisha"&&!p1.casterOnly){
      const pair=pushStockRukiaBishaPair(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){
        p1=pair.p1;p2=p2Mode==="ground-bisha-fly"?applyStockNarutoFlyBodyPush(p2,pair.push):
          p2Mode==="down-j-hurt"?applyStockNarutoDownJBodyPush(p2,pair.push):freeze({...p2,x:pair.push.xB});
        events.push(event("bisha-body-push",1,{...pair.push,frame:p1.frame}));
      }
    }
    if(p1Mode==="up-u"){
      const pair=pushStockRukiaUpUBody(p1,p2,{p2Mode,p2Warm,p1Wall,p2Wall,speedPlus});
      if(pair){
        p1=pair.p1;
        p2=p2Mode==="guard"?applyStockNarutoGuardPush(p2,pair.push):p2Mode==="up-u-fly"?applyStockNarutoFlyBodyPush(p2,pair.push):applyStockNarutoDownJBodyPush(p2,pair.push);
        events.push(event("up-u-body-push",1,{...pair.push,frame:p1.frame}));
      }
    }
    if((p1Mode==="j1"||p1Mode==="j2")&&p1.swingSoundId)
      events.push(event("swing",1,{frame:p1.frame,soundId:p1.swingSoundId,...(p1Mode==="j2"?{chain:"j2"}:{})}));
    if(p1Mode==="j3")for(const soundId of p1.swingSoundIds)
      events.push(event("swing",1,{frame:p1.frame,soundId,chain:"j3"}));
    if(p2Mode==="j1"&&p2.swingSoundId)events.push(event("swing",2,{frame:p2.frame,soundId:p2.swingSoundId}));
    if(burst?.hitFrames>0){
      burstContact=resolveRukiaBurstContact(old.burstPack,burst,p2,{animation,warm:p2Mode==="j1"?narutoAttacks.has(p2):p2Warm,mode:p2Mode,hp:p2Hp,actorSymbol:p1.actorSymbol??499});
      if(burstContact){const rx=beginStockNarutoRukiaBurstFly(p2,burstContact);if(!rx)throw Error("Unsigned burst fly");p2=rx.state;p2Mode="ground-u-fly";p2Hp=burstContact.hpAfter;p2Warm=false;p1Qi=Math.min(300,p1Qi+8.5);p2Qi=Math.min(300,p2Qi+4);freezeCount=24;
        events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"energy-burst"})));}
    }
    const resolve=contactFor(p1Mode),hurtTarget=(isStockRukiaLandingJ1(p1)||p1Mode==="air-u"||p1Mode==="air-j"||p1Mode==="j2"||p1Mode==="j3"||isStockRukiaShikaiAirJ(p1)||p1Mode==="shikai-j1"&&shikaiChainIndex(p1)>1||
      (p1Mode==="super-bisha"||p1Mode==="air-bisha"||p1Mode==="ground-bisha"||p1Mode==="ground-u"&&p1.grantFrame!==undefined||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="up-u"||p1Mode==="down-u"||p1Mode==="shikai-down-u"))&&p2Mode==="hurt";
    const launcherGuard=(p1Mode==="air-u"||p1Mode==="air-j"||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="up-u")&&old.allowJ1Guard&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2))&&p2Hp===p2.hp;
    const heldOrGuard=launcherGuard||p1Mode==="throw"&&(p2Mode==="throw-held"||p2Mode==="guard"||p2Mode==="throw-mid-hurt")&&p2Hp===p2.hp||p1Mode==="super-bisha"&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2))&&p2Hp===p2.hp||(p1Mode==="down-u"||p1Mode==="shikai-down-u")&&(p2Mode==="guard"||p2Mode==="down-u-hurt")&&p2Hp===p2.hp;
    const repeat=isStockRukiaLandingJ1(p1)&&p2Mode==="air-j-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="air-u"&&["up-j-hurt","air-j-hurt","down-j-hurt"].includes(p2Mode)&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="air-j"&&p2Mode==="air-j-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="shikai-super-bisha"&&p2Mode==="shikai-super-bisha-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="shikai-up-j"&&p2Mode==="shikai-up-j-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="shikai-down-j"&&p2Mode==="shikai-down-j-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="shikai-up-u"&&p2Mode==="shikai-up-u-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||(isStockRukiaShikaiAirJ(p1)||p1Mode==="shikai-j1"&&shikaiChainIndex(p1)>1||isStockRukiaShikaiLandingJ1(p1)&&stockShikaiChainNarutoHurt.air.ownsVictim(p2))&&p2Mode==="shikai-chain-hurt"&&p2.phase==="hurt"&&p2Hp===p2.hp||p1Mode==="air-bisha"&&p2Mode==="up-j-hurt"&&p2Hp===p2.hp||(p1Mode==="up-j"&&p2Mode==="up-j-hurt"||p1Mode==="up-u"&&p2Mode==="down-j-hurt")&&p2.phase==="hurt"&&p2Hp===p2.hp;
    const j1Guard=old.allowJ1Guard&&(p1Mode==="j1"||p1Mode==="shikai-j1"&&shikaiChainIndex(p1)===1)&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2));
    const j2Guard=old.allowJ1Guard&&p1Mode==="j2"&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2));
    const j3Guard=old.allowJ1Guard&&p1Mode==="j3"&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2));
    const groundUGuard=old.allowJ1Guard&&p1Mode==="ground-u"&&(p2Mode==="guard"||isStockNarutoGuardResumed(p2));
    if(!j1Guard&&!j2Guard&&!j3Guard&&!groundUGuard&&(resolve||p1Mode==="ground-u")&&(p2Mode==="idle"&&p2Warm||hurtTarget||repeat||heldOrGuard)){
      // Hurt age counts actual animation callbacks (held hitstop never warms the body).
      const hitGap=hurtTarget?Math.max(0,(p2.superGap??STOCK_RUKIA_J2.narutoHurt.gap)-p2.hurtAge):0;
      const victim=repeat||heldOrGuard?p2:{...p2,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,isTouchSide:p2Wall,
        actionState:hurtTarget?21:0,actionLabel:hurtTarget?"被打":"站立",
        cachedBodyFrame:hurtTarget&&p2.hurtAge===0?null:p2.frame,hitGap,canBeHit:hitGap===0,
        allowLoseHP:true,defending:false,steel:false,hurtOverride:false,
        defenseRate:1,flatDefense:0,hpMax:1000,hp:p2Hp};
      const args={attacker:p1,receipt:motion?.receipt,victim,animationTick:animation,opposingPair:true,counterContact:false,allowBreak:old.allowJ1GuardBreak};
      const hit=p1Mode==="air-u"||p1Mode==="air-j"||p1Mode==="throw"||p1Mode==="super-bisha"||p1Mode==="air-bisha"||p1Mode==="ground-bisha"||p1Mode==="ground-u"||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="up-u"||p1Mode==="j1"||p1Mode==="j2"||p1Mode==="j3"||p1Mode==="shikai-j1"||isStockRukiaShikaiAirJ(p1)||p1Mode==="down-u"||p1Mode==="shikai-down-u"||p1Mode==="shikai-up-u"||p1Mode==="shikai-down-j"||p1Mode==="shikai-up-j"||p1Mode==="shikai-bisha"||p1Mode==="shikai-upper-bisha"||p1Mode==="shikai-super-bisha"?resolveForMatch(old,p1Mode==="shikai-j1"||isStockRukiaShikaiAirJ(p1)?"j1":p1Mode==="shikai-down-u"?"down-u":p1Mode,p1,victim,()=>(resolve??readStockRukiaPracticeGroundUContact)(args)):
        (resolve??readStockRukiaPracticeGroundUContact)(args);
      if(hit){
        if(p1Mode==="j3")heavyContact=hit; // Preserve the resolver's original identity for the heavy FX owner.
        contact=freeze({...hit,hitType:hit.hitVO.hitType,attackerSeat:1,targetSeat:2,sourceFrame:p1.frame,...(p1Mode!=="j1"?{chain:p1Mode}:{})});
        p2Hp=hit.hpAfter;p2Warm=false;
        if(p1Mode==="shikai-j1"||isStockRukiaShikaiAirJ(p1)){
          shikaiHit=hit;
          if(hit.airSlash)p1=recoilStockRukiaShikaiAirJ(p1,hit);
          else p1=applyStockRukiaShikaiJ1Recoil(p1,hit);
          p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          if(hit.chainIndex===1){const hurt=stockShikaiJ1NarutoHurt.begin(victim,hit);p2=freeze({...hurt.state,hurtHold:12,superGap:4});p2Mode="hurt";}
          else{const hurt=stockShikaiChainNarutoHurt[hit.airSlash?"air":hit.chainIndex].begin(victim,hit);if(!hurt)throw Error("Unowned transformed chain hit");p2=hurt.state;p2Mode="shikai-chain-hurt";events.push(...hurt.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-j1"})));}
        }else if(p1Mode==="throw"){
          throwContact=hit;p1=applyStockRukiaThrowRecoil(p1,hit);p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          if(hit.hitType===11){p2=beginStockNarutoThrowHeld(victim,hit);p2Mode="throw-held";}
          else{const ordinary=hit.hitVO.id==="sh12",mid=hit.hitVO.id==="sh21",rx=(ordinary?stockThrowJReaction.begin:mid?stockThrowMidReaction.begin:beginStockNarutoThrowFly)(victim,hit);
            p2=rx.state;p2Mode=ordinary?"throw-j-hurt":mid?"throw-mid-hurt":"throw-u-fly";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"throw"})));}
        }else if(p1Mode==="super-bisha"){
          superContact=hit;p1=applyStockRukiaSuperBishaWallKick(p1,hit);p2Qi=Math.min(300,p2Qi+hit.victimQiGain);
          if(hit.kind==="block"){p2=applyStockNarutoSuperBishaGuard(p2,hit);p2Mode="guard";p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;}
          else if(hit.kind==="hit"&&hit.hitVO.id==="cbs"){
            const reaction=beginStockNarutoSuperBishaFly(victim,hit);p2=reaction.state;p2Mode="super-bisha-fly";
            events.push(...reaction.receipt.events.map(e=>event(e.type,2,{...e,chain:p1Mode})));
          }else{
            const broken=hit.kind==="break";if(broken){p2Energy=hit.energyAfter;p2EnergyCooldown=24;}
            p2=freeze({...p2,id:"naruto",hp:hit.hpAfter,frame:1033,pose:"hurt",hurtAge:0,hurtHold:broken?42:4,superGap:hit.hitGap,
              hitGap:hit.hitGap,canBeHit:false,cachedBodyFrame:null,actionState:21,actionLabel:"被打",defenseActive:false,defenseHiting:false,
              ...(broken?{energy:p2Energy,energyCooldown:24,energyOverLoad:false}:{}),vecX:broken?hit.vectorX:hit.hurtVelocity.x,vecY:0});p2Mode="hurt";
          }
        }else if(p1Mode==="air-bisha"){
          airBishaContact=hit;p1=applyStockRukiaAirBishaWallKick(p1,hit);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const reaction=beginStockNarutoAirBishaHeavyDown(victim,hit);p2=reaction.state;p2Mode="air-bisha-heavy";
          events.push(...reaction.receipt.events.map(e=>event(e.type,2,{...e,chain:p1Mode})));
        }else if(p1Mode==="ground-bisha"){
          bishaContact=hit;p1=applyStockRukiaBishaWallKick(p1,hit);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const reaction=beginStockNarutoGroundBishaFly(victim,hit);p2=reaction.state;p2Mode="ground-bisha-fly";
          events.push(...reaction.receipt.events.map(e=>event(e.type,2,{...e,chain:p1Mode})));
        }else if(p1Mode==="shikai-super-bisha"){
          shikaiSuperBishaHit=hit;p1=applyStockRukiaShikaiSuperBishaRecoil(p1,hit);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=hit.superCel===3?beginStockNarutoShikaiSuperBishaFly(victim,hit):stockShikaiSuperBishaNarutoHurt[hit.superCel].begin(victim,hit);if(!rx)throw Error("Unsigned transformed S+I reaction");
          p2=rx.state;p2Mode=hit.superCel===3?"shikai-super-bisha-fly":"shikai-super-bisha-hurt";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-super-bisha"})));
        }else if(p1Mode==="shikai-upper-bisha"){
          shikaiUpperBishaHit=hit;p1=applyStockRukiaShikaiUpperBishaRecoil(p1,hit);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=beginStockNarutoShikaiUpperBishaFly(victim,hit);if(!rx)throw Error("Unsigned transformed W+I reaction");
          p2=rx.state;p2Mode="shikai-upper-bisha-fly";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-upper-bisha"})));
        }else if(p1Mode==="shikai-bisha"){
          shikaiBishaHit=hit;p1=applyStockRukiaShikaiBishaRecoil(p1,hit);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=beginStockNarutoShikaiGroundBishaFly(victim,hit);if(!rx)throw Error("Unsigned transformed I reaction");
          p2=rx.state;p2Mode="shikai-bisha-fly";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-bisha"})));
        }else if(p1Mode==="shikai-up-j"){
          shikaiUpJHit=hit;p1=applyStockRukiaShikaiUpJRecoil(p1,hit);p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=stockShikaiUpJNarutoHurt[hit.upJCel].begin(victim,hit);if(!rx)throw Error("Unsigned transformed up J hurt");
          p2=rx.state;p2Mode="shikai-up-j-hurt";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-up-j"})));
        }else if(p1Mode==="shikai-down-j"){
          shikaiDownJHit=hit;p1=applyStockRukiaShikaiDownJRecoil(p1,hit);p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=stockShikaiDownJNarutoHurt[hit.downJCel].begin(victim,hit);if(!rx)throw Error("Unsigned transformed down J hurt");
          p2=rx.state;p2Mode="shikai-down-j-hurt";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-down-j"})));
        }else if(p1Mode==="shikai-up-u"){
          shikaiUpUHit=hit;p1=applyStockRukiaShikaiUpURecoil(p1,hit);p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          const rx=hit.upUCel===1?stockShikaiUpUNarutoHurt.begin(victim,hit):beginStockNarutoShikaiUpUFly(victim,hit);if(!rx)throw Error("Unsigned transformed up U reaction");
          p2=rx.state;p2Mode=hit.upUCel===1?"shikai-up-u-hurt":"shikai-up-u-fly";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-up-u"})));
        }else if(p1Mode==="shikai-down-u"){
          shikaiDownUHit=hit;p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          p2=beginStockNarutoShikaiDownUHurt(victim,hit);if(!p2)throw Error("Unsigned transformed catch reaction");p2Mode="down-u-hurt";
        }else if(p1Mode==="down-u"){
          downUContact=hit;
          p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          p2=beginStockNarutoDownUHurt(victim,hit);p2Mode="down-u-hurt";
        }else if(p1Mode==="ground-u"||p1Mode==="down-j"||p1Mode==="up-j"||p1Mode==="up-u"||p1Mode==="air-j"||p1Mode==="air-u"){
          const down=p1Mode==="down-j",up=p1Mode==="up-j",upU=p1Mode==="up-u",air=p1Mode==="air-j",airU=p1Mode==="air-u";
          if(airU){airUContact=hit;p1=applyStockRukiaPracticeAirURecoil(p1,hit);}
          else if(air){airJContact=hit;p1=applyStockRukiaPracticeAirJRecoil(p1,hit);}
          else if(upU){upUContact=hit;p1=applyStockRukiaUpUWallRecoil(p1,hit);}
          else if(up){upJContact=hit;p1=applyStockRukiaUpJWallRecoil(p1,hit);}
          else if(down){downJContact=hit;p1=applyStockRukiaDownJWallRecoil(p1,hit);}else groundUContact=hit;
          p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
          if((up||down||upU||air||airU)&&hit.kind==="block"){p2=applyStockNarutoGroundDirectionalGuard(victim,hit);if(!p2)throw Error("Unsigned original ground launcher guard");p2Mode="guard";p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;}
          else if((up||down||upU||air||airU)&&hit.kind==="break"){
            p2Energy=hit.energyAfter;p2EnergyCooldown=24;
            p2=freeze({...p2,id:"naruto",hp:hit.hpAfter,frame:1033,pose:"hurt",hurtAge:0,hurtHold:42,superGap:hit.hitGap,
              hitGap:hit.hitGap,canBeHit:false,cachedBodyFrame:null,actionState:21,actionLabel:"被打",defenseActive:false,defenseHiting:false,
              energy:p2Energy,energyCooldown:24,energyOverLoad:false,vecX:hit.vectorX,vecY:0});p2Mode="hurt";
          }else{
            const reaction=(airU?beginStockNarutoPracticeAirUHeavyDown:air?beginStockNarutoPracticeAirJHurt:upU?beginStockNarutoUpUFly:up?beginStockNarutoUpJHurt:down?beginStockNarutoDownJHurt:beginStockNarutoGroundUFly)(victim,hit);
            p2=reaction.state;p2Mode=airU?"air-u-heavy":air?"air-j-hurt":upU?"up-u-fly":up?"up-j-hurt":down?"down-j-hurt":"ground-u-fly";
            events.push(...reaction.receipt.events.map(e=>event(e.type,2,{...e,chain:p1Mode})));
          }
        }else{
          p2Mode="hurt";
          const nativeGroundJ=old.allowMode40J1Hp&&(p1Mode==="j1"||p1Mode==="j2"||p1Mode==="j3");
          if(nativeGroundJ){
            p1Qi=Math.min(300,p1Qi+hit.hitVO.power*.17);p2Qi=Math.min(300,p2Qi+hit.hitVO.power*.08);
          }
          p2=freeze({...p2,...(old.allowMode40J1Hp?{[mode40StandingJHurt]:nativeGroundJ}:{}),
            ...(nativeGroundJ?{alive:true,hitGap:4,canBeHit:false,cachedBodyFrame:null}:{}),pose:"hurt",frame:1033,hurtAge:0,hurtHold:hit.hurt?.initialHold??12,hp:p2Hp,
            actionState:21,actionLabel:"被打",vecX:hit.hurtVelocity.x,vecY:hit.hurtVelocity.y});
        }
      }
    }else if(groundUGuard){
      const c=resolveForMatch(old,"ground-u",p1,p2,()=>resolveStockRukiaGroundUGuardContact({attacker:p1,receipt:motion?.receipt,victim:p2,
        animationTick:animation,opposingPair:true,counterContact:false,allowBreak:old.allowJ1GuardBreak}));
      if(c){
        groundUGuardContact=c;contact=freeze({...c,attackerSeat:1,targetSeat:2,chain:"ground-u"});p2Hp=c.hpAfter;
        p1=applyStockRukiaGroundUGuardWallRecoil(p1,p2,c);p2Warm=false;p1Qi=Math.min(300,p1Qi+c.ownerQiDelta);p2Qi=Math.min(300,p2Qi+c.targetQiDelta);
        if(c.kind==="block"){p2=applyStockNarutoGroundUGuard(p2,c);p2Mode="guard";p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;}
        else if(c.kind==="break"){
          p2Energy=c.energyAfter;p2EnergyCooldown=24;
          p2=freeze({...p2,id:"naruto",hp:c.hpAfter,frame:1033,pose:"hurt",hurtAge:0,hurtHold:42,superGap:c.hitGap,
            hitGap:c.hitGap,canBeHit:false,cachedBodyFrame:null,actionState:21,actionLabel:"被打",defenseActive:false,defenseHiting:false,
            energy:p2Energy,energyCooldown:24,energyOverLoad:false,vecX:c.vectorX,vecY:0});p2Mode="hurt";
        }else{
          const reaction=beginStockNarutoGroundUFly(p2,c);if(!reaction)throw Error("Unsigned original U guard bypass ordinary fly");
          groundUContact=c;p2=reaction.state;p2Mode="ground-u-fly";events.push(...reaction.receipt.events.map(e=>event(e.type,2,{...e,chain:"ground-u"})));
        }
      }
    }else if(j3Guard){
      const c=resolveForMatch(old,"j3",p1,p2,()=>resolveStockRukiaJ3GuardContact(p1,p2,{animation,opposingPair:true,counterContact:false,allowBreak:old.allowJ1GuardBreak,
        onDeferred:reason=>events.push(event("blocked",2,{reason}))}));
      if(c){
        j3GuardContact=c;contact=freeze({...c,attackerSeat:1,targetSeat:2,chain:"j3"});p2Hp=c.hpAfter;
        p1=applyStockRukiaJ3GuardWallRecoil(p1,p2,c);p2=applyStockRukiaJ3GuardContact(p2,c);p2Mode=c.kind==="block"?"guard":"hurt";p2Warm=false;
        p1Qi=Math.min(300,p1Qi+c.attackerQiGain);p2Qi=Math.min(300,p2Qi+c.victimQiGain);
        p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;
      }
    }else if(j2Guard){
      const c=resolveForMatch(old,"j2",p1,p2,()=>resolveStockRukiaJ2GuardContact(p1,p2,{animation,opposingPair:true,counterContact:false,allowBreak:old.allowJ1GuardBreak,
        onDeferred:reason=>events.push(event("blocked",2,{reason}))}));
      if(c){
        j2GuardContact=c;contact=freeze({...c,attackerSeat:1,targetSeat:2,chain:"j2"});p2Hp=c.hpAfter;
        p1=applyStockRukiaJ2GuardWallRecoil(p1,p2,c);p2=applyStockRukiaJ2GuardContact(p2,c);p2Mode=c.kind==="block"?"guard":"hurt";p2Warm=false;
        p1Qi=Math.min(300,p1Qi+c.attackerQiGain);p2Qi=Math.min(300,p2Qi+c.victimQiGain);
        p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;
      }
    }else if(j1Guard){
      const resolveGuard=()=>resolveStockRukiaJ1GuardContact(p1,p2,{animation,opposingPair:true,counterContact:false,allowBreak:old.allowJ1GuardBreak,
        onDeferred:reason=>events.push(event("blocked",2,{reason}))});
      const c=resolveForMatch(old,"j1",p1,p2,resolveGuard);
      if(c){
        j1GuardContact=c;contact=freeze({...c,attackerSeat:1,targetSeat:2});p2Hp=c.hpAfter;
        p1=p1Mode==="shikai-j1"?applyStockRukiaShikaiJ1Recoil(p1,c,p2):applyStockRukiaJ1GuardWallRecoil(p1,p2,c);
        p2=applyStockRukiaJ1GuardContact(p2,c);p2Mode=c.kind==="block"?"guard":"hurt";p2Warm=false;
        p1Qi=Math.min(300,p1Qi+c.attackerQiGain);p2Qi=Math.min(300,p2Qi+c.victimQiGain);
        p2Energy=p2.energy;p2EnergyCooldown=p2.energyCooldown;
      }
    }else if(p2Mode==="j1"&&p1Mode==="shikai-guard"){
      const c=resolveForMatch(old,"shikai-guard",p2,p1,()=>resolveStockRukiaShikaiGuardContact(p2,p1,{animation}));
      if(c){shikaiGuardContact=contact=c;p1Hp=c.hpAfter;p2Qi=Math.min(300,p2Qi+c.attackerQiGain);p1Qi=Math.min(300,p1Qi+c.victimQiGain);
        if(c.kind==="block"){p1=applyStockRukiaShikaiGuardContact(p1,c);p1Energy=p1.energy;p1EnergyCooldown=p1.energyCooldown;}
        else{if(c.kind==="break"){p1Energy=c.energyAfter;p1EnergyCooldown=24;p1Overload=false;}applyFormMotion(enterStockRukiaShikaiHurt(p1,c),"shikai");}
      }
    }else if(p2Mode==="j1"&&p1Mode==="super-bisha"&&p1.superSteel){
      const c=gigaiSteelJReceived(p2,p1,p1Hp,animation,p1Energy,p1Overload);
      if(c){
        gigaiSteelContact=contact=c;p1Hp=c.hpAfter;p1Qi=Math.min(300,p1Qi+c.victimQiGain);p2Qi=Math.min(300,p2Qi+c.attackerQiGain);
        p1Energy=c.energyAfter;p1Overload=c.energyOverLoad;p1EnergyCooldown=24;
        p1=applyStockRukiaSuperBishaSteelHit(p1,c);
      }
    }else if(p2Mode==="j1"&&(p1Mode==="shikai-upper-bisha"||p1Mode==="shikai-super-bisha")&&p1.steel){
      const c=shikaiJReceived(p2,p1,p1Hp,animation,p1Energy,p1Overload);
      if(c){
        shikaiSteelContact=contact=c;p1Hp=c.hpAfter;p1Qi=Math.min(300,p1Qi+c.victimQiGain);p2Qi=Math.min(300,p2Qi+c.attackerQiGain);
        if(c.kind==="steel"){
          p1Energy=c.energyAfter;p1Overload=c.energyOverLoad;p1EnergyCooldown=24;
          p1=p1Mode==="shikai-upper-bisha"?applyStockRukiaShikaiUpperSteelHit(p1,c):applyStockRukiaShikaiSuperSteelHit(p1,c);
        }else applyFormMotion(enterStockRukiaShikaiHurt(p1,c),"shikai");
      }
    }else if(p2Mode==="j1"&&!burst?.hitFrames&&!burstGap&&(p1Mode==="shikai"||p1Mode==="shikai-dash"||p1Mode==="shikai-jump"&&isStockRukiaShikaiNeutralAir(p1))){
      const hit=shikaiJReceived(p2,p1,p1Hp,animation);
      if(hit&&burst?.steelFrames){
        const hpAfter=Math.max(0,p1Hp-N.hitVO.power*.3),cost=N.hitVO.power*.2,energyAfter=Math.max(0,p1Energy-cost);
        const c=freeze({...hit,kind:"steel",superSteel:true,energyBefore:p1Energy,energyAfter,energyCost:cost,energyOverLoad:p1Overload||p1Energy<cost,
          hitGap:4,hpAfter,hpLost:p1Hp-hpAfter,effect:steelFistFx});
        shikaiIncoming.set(c,p1);shikaiSteelContact=contact=c;p1Hp=hpAfter;p1Qi=Math.min(300,p1Qi+c.victimQiGain);p2Qi=Math.min(300,p2Qi+c.attackerQiGain);
        p1Energy=energyAfter;p1Overload=c.energyOverLoad;p1EnergyCooldown=24;burstGap=4;
      }else if(hit){contact=hit;
        if(p1Mode==="shikai-dash")events.push(event("shikai-dash-hurt",1,{chain:"shikai-dash",frame:p1.frame}));
        p1Hp=hit.hpAfter;p1Qi=Math.min(300,p1Qi+hit.victimQiGain);p2Qi=Math.min(300,p2Qi+hit.attackerQiGain);
        applyFormMotion(enterStockRukiaShikaiHurt(p1,hit),"shikai");
      }
    }else if(p2Mode==="j1"&&p1Mode==="guard"){
      const c=resolveForMatch(old,"incoming-guard",p2,p1,()=>resolveStockRukiaGuardPoseContact(p2,p1,{animation}));
      if(c){
        // Keep the owned receipt for native impact playback, including rear and break.
        gigaiGuardContact=c;contact=freeze({...c,attackerSeat:2,targetSeat:1});
        p1Hp=c.hpAfter;p2Qi=Math.min(300,p2Qi+c.attackerQiGain);
        if(c.kind==="block"){
          p1=applyStockRukiaGuardPoseContact(p1,c);p1Energy=p1.energy;p1EnergyCooldown=p1.energyCooldown;p1Qi=p1.qi;
        }else{
          p1Qi=Math.min(300,p1Qi+c.victimQiGain);
          if(c.kind==="break"){p1Energy=c.energyAfter;p1EnergyCooldown=24;p1Overload=false;}
          p1Mode="hurt";p1Warm=false;p1GuardGrace=0;
          p1=freeze({...p1,pose:"hurt",frame:H.entry,hurtAge:0,hurtHold:c.kind==="break"?43:H.resumeCallback,hitGap:H.gap,canBeHit:false,
            defenseActive:false,defenseHiting:false,cachedBodyFrame:null,idleChildFrame:null,actionState:21,actionLabel:"被打",vecX:c.hurtVelocity.x,vecY:0});
        }
      }
    }else if(p2Mode==="j1"&&!burst?.hitFrames&&!burstGap&&(p1Mode==="walk"||p1Mode==="dash"||p1Mode==="jump"&&isStockRukiaNeutralAir(p1))){
      const hit=narutoHit(p2,p1,p1Hp,p1Warm,animation,!!old.restore);
      if(hit&&burst?.steelFrames){
        const hpAfter=Math.max(0,p1Hp-N.hitVO.power*.3),cost=N.hitVO.power*.2,energyAfter=Math.max(0,p1Energy-cost);
        const c=freeze({...hit,kind:"steel",superSteel:true,energyBefore:p1Energy,energyAfter,energyCost:cost,energyOverLoad:p1Overload||p1Energy<cost,
          hitGap:4,sourceActor:737,targetActor:499,victimFrame:p1.frame,hpAfter,hpLost:p1Hp-hpAfter,effect:steelFistFx,attackerQiGain:3.4,victimQiGain:1.6,attackerSeat:2,targetSeat:1});
        gigaiIncomingSteel.set(c,p1);gigaiSteelContact=contact=c;p1Hp=hpAfter;p1Energy=energyAfter;p1Overload=c.energyOverLoad;p1EnergyCooldown=24;
        p1Qi=Math.min(300,p1Qi+1.6);p2Qi=Math.min(300,p2Qi+3.4);burstGap=4;
      }else if(hit){
        contact=freeze({...hit,attackerSeat:2,targetSeat:1});
        if(p1Mode==="dash")events.push(event("dash-hurt",1,{chain:"dash",frame:p1.frame}));
        p1Hp=hit.hpAfter;p1Mode="hurt";p1Warm=false;
        p1=freeze({...p1,burstHistory:freeze([hit.hitVO]),pose:"hurt",frame:H.entry,hurtAge:0,hitGap:H.gap,canBeHit:false,
          cachedBodyFrame:null,idleChildFrame:null,actionState:21,actionLabel:"被打",vecX:hit.hurtVelocity.x,vecY:hit.hurtVelocity.y,airHurt:hit.airHurt,...(hit.airHurt?{dampingX:.1,dampingY:.5,gravity:0}:{})});
      }
    }
    // The detached projectile persists independently of the caster's later
    // action and is stepped in the actor-world, not in presentation.
    shikaiBullets=shikaiBullets.flatMap(b=>{
      const next=stepStockRukiaShikaiBullet(b,{animation,speedPlus});
      if(next.event)events.push(event("shikai-u-bullet-"+next.event,1,{chain:"shikai-u",id:b.id,x:next.x,y:next.y,...(b.air?{air:true}:{} )}));
      return next.bullet?[next.bullet]:[];
    });
    if(!contact&&animation&&shikaiBullets.length&&(p2Mode==="idle"&&p2Warm||p2Mode==="hurt"&&p2.hurtAge>0)){
      const hurt=p2Mode==="hurt",gap=hurt?Math.max(0,(p2.superGap??STOCK_RUKIA_J2.narutoHurt.gap)-p2.hurtAge):0;
      const v={...p2,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,actionState:hurt?21:0,actionLabel:hurt?"被打":"站立",
       cachedBodyFrame:p2.frame,hitGap:gap,canBeHit:gap===0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000,hp:p2Hp};
      for(let i=0;i<shikaiBullets.length;i++){
        const b=shikaiBullets[i],r=resolveForMatch(old,"shikai-u",b,v,()=>resolveStockRukiaShikaiBullet(b,v,{animation}));if(!r)continue;
        shikaiBullets[i]=r.bullet;shikaiUHit=r.contact;
        contact=freeze({...shikaiUHit,attackerSeat:1,targetSeat:2,chain:"shikai-u"});
        p2Hp=shikaiUHit.hpAfter;p2Warm=false;p1Qi=Math.min(300,p1Qi+shikaiUHit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+shikaiUHit.targetQiDelta);
        const rx=beginStockNarutoShikaiGroundUFly(v,shikaiUHit);if(!rx)throw Error("Unsigned original fire reaction");
        p2=rx.state;p2Mode="shikai-u-fly";events.push(...rx.receipt.events.map(e=>event(e.type,2,{...e,chain:"shikai-u"})));break;
      }
    }
    if(contact){
      if(contact.kind==="block"||contact.kind==="break"){
        freezeCount=Math.trunc((contact.breakFx??contact.guardFx).freezeMs/1000*60);
        events.push(event("block",contact.targetSeat,{...contact,soundId:contact.guardFx.soundId}));
      }else{
        freezeCount=contact.effect.defaultFreezeCounter;
        events.push(event("contact",contact.attackerSeat,contact));
      }
    }
  }else if(cinematic&&worldRan){
    // EffectCtrl.justRenderAnimate invokes the FighterMain, not just its MC:
    // caster stamina advances before the timeline; P2 and training stay held.
    if(animation){
      const e=stepStockGuardEnergyAnimation({energy:p1Energy,energyMax:100,energyCooldown:p1EnergyCooldown,energyOverLoad:p1Overload,actionState:p1.actionState});
      p1Energy=e.energy;p1EnergyCooldown=e.energyCooldown;p1Overload=e.energyOverLoad;
    }
    if(p1Mode==="shikai-super-bisha"){applyFormMotion(stepStockRukiaShikaiSuperBisha(p1,{worldRan:false,animation,speedPlus}),p1Mode);
    }else if(p1Mode==="shikai-upper-bisha"){applyFormMotion(stepStockRukiaShikaiUpperBisha(p1,{worldRan:false,animation,speedPlus}),p1Mode);
    }else if(p1Mode==="shikai-bisha"){applyFormMotion(stepStockRukiaShikaiGroundBisha(p1,{worldRan:false,animation,speedPlus}),p1Mode);
    }else if(p1Mode==="wankai"||p1Mode==="shikai"){
      applyFormMotion((p1Mode==="wankai"?stepStockRukiaWanKai:stepStockRukiaShikaiHost)(p1,{worldRan:false,animation,speedPlus}),p1Mode);
    }else{
    motion=(p1Mode==="super-bisha"?stepStockRukiaSuperBisha:p1Mode==="air-bisha"?stepStockRukiaAirBisha:stepStockRukiaGroundBisha)(p1,{worldRan:false,animation,speedPlus});p1=motion.state;
    for(const e of motion.receipt.events)events.push(event(e.type,1,{...e,chain:p1Mode}));
    }
  }else{
    if(req1||reqK||reqU)events.push(event("blocked",1,{reason:worldRan?"hitstop":"world-stopped"}));
    if(req2)events.push(event("blocked",2,{reason:worldRan?"hitstop":"world-stopped"}));
  }

  let konContact=null;
  if(konLane&&running){
    const owner=konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz);
    const victim=konVictim(p2,p2Mode,p2Hp,p2Qi,p2Warm);
    konLane.beforeContacts({p1:owner,p2:victim},{animation});
    const hit=konLane.standingContact(victim,{animation},!!contact||!!burstContact);konContact=hit;
    if(hit){
      p2Hp=hit.hpAfter;p1Qi=Math.min(300,p1Qi+hit.ownerQiDelta);p2Qi=Math.min(300,p2Qi+hit.targetQiDelta);
      p2=freeze({...p2,[mode40StandingJHurt]:true,alive:true,hitGap:4,canBeHit:false,cachedBodyFrame:null,pose:"hurt",frame:1033,hurtAge:0,hurtHold:12,hp:p2Hp,
        actionState:21,actionLabel:"被打",vecX:hit.hurtVelocity.x,vecY:hit.hurtVelocity.y});
      p2Mode="hurt";p2Warm=false;freezeCount=hit.freeze;
    }
  }
  if(garraLane&&running){
    const owner={...konVictim(p2,p2Mode,p2Hp,p2Qi,p2Warm),fzqi:p2Fz};
    const bodyWarm=p1.actorSymbol===952?p1.bodyWarm:p1Warm;
    const standing=p1Mode==="walk"||p1Mode==="shikai"&&p1.phase==="idle";
    const victim={...konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz),active:standing&&p1.pose==="idle"?"move":p1Mode,
      cachedBodyFrame:bodyWarm&&p1.frame===1?1:null,canBeHit:!burst?.steelFrames&&!burstGap&&(p1.actorSymbol===952?p1.allowBeHit:!p1JustResumed),
      isTouchSide:constrainStagePosition(stage,{...p1,isFighter:true},camera).isTouchSide};
    garraLane.beforeContacts({p1:victim,p2:owner},{animation});
    const hit=garraLane.standingContact(victim,{animation},!!contact||!!burstContact||!!konContact,p1);
    if(hit){
      p1Hp=hit.hpAfter;p2Qi=Math.min(300,p2Qi+hit.ownerQiDelta);p1Qi=Math.min(300,p1Qi+hit.targetQiDelta);
      if(p1.actorSymbol===952){
        shikaiIncoming.set(hit,p1);const reply=enterStockRukiaShikaiHurt(p1,hit);if(!reply)throw Error("Unsigned Garra transformed hurt");
        p1=reply.state;p1Mode="shikai";events.push(...reply.receipt.events);
      }else{
        p1=freeze({...p1,burstHistory:freeze([hit.hitVO]),pose:"hurt",frame:H.entry,hurtAge:0,hurtHold:hit.hurtCallbacks,
          hitGap:H.gap,canBeHit:false,cachedBodyFrame:null,idleChildFrame:null,actionState:21,actionLabel:"被打",vecX:0,vecY:0,airHurt:false});
        p1Mode="hurt";
      }
      p1Warm=false;freezeCount=hit.freeze;
    }
  }
  const kon=konLane?.finish(konOwner(p1,p1Mode,p1Hp,p1Qi,p1Fz)),garra=garraLane?.finish();
  // HitVO.power is unchanged for authored Qi/reaction, but getDamage()
  // truncates base * owner.attackRate. Keep the signed subordinate hit
  // receipt intact; the match's public receipt records the actual debit.
  // The owner and its buff survive a source form change. The new root
  // defineAction calls replace HitVOs with default powerRate=1, however.
  // Only another attackRate setter (a fresh Kon F69 grant or expiry) writes
  // the current form's registered hit table.
  let rate=old.p1HitRate??1;
  if((old.p1.actorSymbol??499)!==(p1.actorSymbol??499))rate=1;
  if(kon?.evidence.events.some(e=>e.type==="kon-owner-power"))rate=kon.state.buff.attackRate;
  if(kon?.state.buff?.finished!==false)rate=1;
  if(running&&rate!==1&&contact?.attackerSeat===1&&contact.targetSeat===2&&
     contact.kind!=="block"&&contact.kind!=="break"&&Number.isFinite(contact.hitVO?.power)&&
     Number.isFinite(contact.hpBefore)&&p2Hp===Math.max(0,contact.hpBefore-contact.hitVO.power)){
    const damage=Math.trunc(contact.hitVO.power*rate);
    p2Hp=Math.max(0,contact.hpBefore-damage);
    // The ordinary hurt timeline is a plain snapshot; keep its actual HP
    // coherent. The other original signed reaction owners keep identity.
    if(p2Mode==="hurt")p2=freeze({...p2,hp:p2Hp});
    contact=freeze({...contact,hpAfter:p2Hp,hpLost:contact.hpBefore-p2Hp,rawDamage:damage,ownerAttackRate:rate});
    const i=events.findLastIndex(e=>e.type==="contact"&&e.seat===1);if(i>=0)events[i]=event("contact",1,contact);
  }
  const recovery=old.restore?stepStockTrainingRestore(old.restore,{
    p1:trainingSeat(p1Hp,p1Qi,p1Mode,(p1Mode==="shikai"||p1Mode==="throw"&&p1.actorSymbol===952||p1Mode==="shikai-guard"||p1Mode==="shikai-dash"||p1Mode==="shikai-air-dash"||p1Mode==="shikai-u"||p1Mode==="shikai-down-u"||p1Mode==="shikai-up-u"||p1Mode==="shikai-super-bisha"||p1Mode==="shikai-upper-bisha"||p1Mode==="shikai-bisha"||p1Mode==="shikai-up-j"||p1Mode==="shikai-down-j"||p1Mode==="air-j"||p1Mode==="air-u"||isStockRukiaShikaiAirAttack(p1))?p1.actionState:undefined,p1Fz),p2:trainingSeat(p2Hp,p2Qi,p2Mode,(p2Mode==="guard"||p2Mode==="shikai-super-bisha-hurt"||p2Mode==="shikai-up-j-hurt"||p2Mode==="shikai-down-j-hurt"||p2Mode==="shikai-up-u-hurt"||p2Mode==="shikai-super-bisha-fly"||p2Mode==="shikai-upper-bisha-fly"||p2Mode==="shikai-bisha-fly"||p2Mode==="shikai-up-u-fly"||p2Mode==="shikai-u-fly"||p2Mode==="shikai-chain-hurt"||p2Mode==="throw-held"||p2Mode==="throw-j-hurt"||p2Mode==="throw-mid-hurt"||p2Mode==="throw-u-fly"||p2Mode==="down-u-hurt"||p2Mode==="air-bisha-heavy"||p2Mode==="super-bisha-fly"||p2Mode==="ground-u-fly"||p2Mode==="ground-bisha-fly"||p2Mode==="up-u-fly"||p2Mode==="down-j-hurt"||p2Mode==="up-j-hurt"||p2Mode==="air-j-hurt"||p2Mode==="air-u-heavy")?p2.actionState:undefined,p2Fz),
  },{worldRan:running}):null;
  if(recovery){
    p1Hp=recovery.receipt.seats.p1.hp;p1Qi=recovery.receipt.seats.p1.qi;
    p2Hp=recovery.receipt.seats.p2.hp;p2Qi=recovery.receipt.seats.p2.qi;p1Fz=recovery.receipt.seats.p1.fzqi;p2Fz=recovery.receipt.seats.p2.fzqi;
  }
  const throwWalkWarm=old.allowThrows&&p1Mode==="walk"&&(running&&animation||old.p1Mode==="walk"&&old.p1.frame===p1.frame&&old.throwWalkWarm)===true;
  if(burst&&!burst.steelFrames&&!burst.fx)burst=null;
  const s=lab(p1,{p2,...(kon?{kon:kon.state,garra:garra.state,p1Fz,p2Fz,p1HitRate:rate}:{}),burstPack:old.burstPack,p1Burst:burst,burstGap,allowWanKai:old.allowWanKai,allowThrows:old.allowThrows,catchJ,catchU,throwWalkWarm,allowAirJump:old.allowAirJump,allowAirJ:old.allowAirJ,allowAirU:old.allowAirU,allowAirDash:old.allowAirDash,allowDash:old.allowDash,p1Overload,allowSuperBisha:old.allowSuperBisha,allowAirBisha:old.allowAirBisha,allowGroundBisha:old.allowGroundBisha,restore:recovery?.state??null,p1Hp,p2Hp,p1Mode,p2Mode,p1Warm,p2Warm,p1JustResumed,p1J:rawKeys.attack===true,p1K:rawKeys.jump===true,p1U:rawKeys.skill===true,p2J,p2Down:in2.down===true,p2Qi,
    allowMode40DownUHp:old.allowMode40DownUHp,allowMode40J1Hp:old.allowMode40J1Hp,allowJ1GuardBreak:old.allowJ1GuardBreak,allowJ1Guard:old.allowJ1Guard,p2Energy,p2EnergyCooldown,allowDownU:old.allowDownU,allowUpU:old.allowUpU,allowUpJ:old.allowUpJ,allowDownJ:old.allowDownJ,allowGroundU:old.allowGroundU,allowGuard:old.allowGuard,allowChain:old.allowChain,allowFinisher:old.allowFinisher,p1Energy,p1Qi,p1EnergyCooldown,p1GuardGrace,
    shikaiBullets:freeze(shikaiBullets),shikaiBulletSerial,freeze:freezeCount,tick:old.tick+1});
  if(konResources){konOwners.set(s,konResources);konReceipts.set(kon.evidence,konResources);garraReceipts.set(garra.evidence,konResources);}
  const receipt=own(receipts,{...(kon?{kon:kon.evidence,garra:garra.evidence}:{}),type:"stock-rukia-naruto-practice",tick:s.tick,worldRan:running,freeze:s.freeze,
    p1:freeze({...(ghost?{ghostStep:ghost.ghost.ghostStep,ghostCross:ghost.ghost.isCross===true,ghostCanBeHit:ghost.ghost.isAllowBeHit!==false,ghostOverload:ghost.ghost.energyOverLoad,ghostVy:ghost.ghost.vecY,ghostDampingY:ghost.ghost.dampingY??0,ghostJumpChild:ghost.ghost.ghostChildFrame??0}:{}),...(old.allowWanKai?{fighterId:p1.fighterId??"rukia",actorSymbol:p1.actorSymbol??499,outerFrame:p1.actorSymbol===952?3:2,actionState:p1.actionState??0,casterOnly:!!p1.casterOnly}:{}),x:p1.x,y:p1.y,facing:p1.facing,mode:p1Mode,frame:p1.frame,pose:p1.pose??p1.phase,hp:p1Hp,
      idleChildFrame:p1.idleChildFrame??null,...((p1Mode==="shikai-jump"||p1Mode==="shikai-air-dash")?{jumpTimes:p1.jumpTimes,bodyWarm:p1.bodyWarm,isApplyG:p1.isApplyG}:{}),...(p1Mode==="shikai-jump"||p1Mode==="shikai-air-dash"||p1Mode==="up-j"||p1Mode==="platform-fall"?{childFrame:p1.childFrame,inAir:p1.inAir}:{}),vecX:p1.vecX,vecY:p1.vecY??0,hitGap:p1.hitGap??0,
      energy:p1Energy,energyCooldown:p1EnergyCooldown,defenseActive:p1.defenseActive===true}),
    p2:freeze({...((old.allowMode40J1Hp||old.allowMode40DownUHp)&&typeof p2.alive==="boolean"?{alive:p2.alive}:{}),...(old.allowDownU||old.allowJ1Guard?{energy:p2Energy,defenseActive:p2.defenseActive===true,hitGap:p2.hitGap??0}:{}),x:p2.x,y:p2.y,facing:p2.facing,mode:p2Mode,frame:p2.frame,pose:p2.pose,hp:p2Hp,vecX:p2.vecX,
      vecY:p2.vecY??0,inAir:p2.inAir===true,phase:p2.phase??p2.pose,childFrame:p2.childFrame??null}),
    contact,...(burstContact?{burstContact}:{}),...(burst?{burst:freeze({hold:burst.hold,hitFrames:burst.hitFrames,steelFrames:burst.steelFrames,fx:burst.fx,playSound:burst.playSound})}:{}),...(gigaiGuardContact?{gigaiGuardContact}:{}),...(shikaiDownJHit?{shikaiDownJHit}:{}),...(shikaiUpJHit?{shikaiUpJHit}:{}),...(shikaiBishaHit?{shikaiBishaHit}:{}),...(shikaiUpperBishaHit?{shikaiUpperBishaHit}:{}),...(shikaiSuperBishaHit?{shikaiSuperBishaHit}:{}),...(shikaiGuardContact?{shikaiGuardContact}:{}),...(shikaiSteelContact?{shikaiSteelContact}:{}),...(gigaiSteelContact?{gigaiSteelContact}:{}),...(shikaiUpUHit?{shikaiUpUHit}:{}),...(shikaiDownUHit?{shikaiDownUHit}:{}),...(shikaiUHit?{shikaiUHit}:{}),...(shikaiHit?{shikaiHit}:{}),...(throwContact?{throwContact}:{}),...(superContact?{superContact}:{}),...(airBishaContact?{airBishaContact}:{}),...(bishaContact?{bishaContact}:{}),...(j1GuardContact?{j1GuardContact}:{}),...(j2GuardContact?{j2GuardContact}:{}),...(j3GuardContact?{j3GuardContact}:{}),...(downUContact?{downUContact}:{}),...(upUContact?{upUContact}:{}),...(upJContact?{upJContact}:{}),...(airJContact?{airJContact}:{}),...(airUContact?{airUContact}:{}),...(downJContact?{downJContact}:{}),...(groundUContact?{groundUContact}:{}),...(groundUGuardContact?{groundUGuardContact}:{}),...(heavyContact?{heavyContact}:{}),footstepFrame,spend,...(recovery?{restore:recovery.receipt}:{}),events:freeze(events)});
  return freeze({state:s,receipt});
}
