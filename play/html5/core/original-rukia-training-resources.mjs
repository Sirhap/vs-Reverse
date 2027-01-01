import {loadOriginalStockGhostStepFx} from "./stock-ghost-step-fx.mjs";
import {loadOriginalStockEnergyBurst} from "./original-stock-energy-burst.mjs";
import {loadOriginalRukiaTrainingAirU} from "./original-rukia-training-air-u.mjs";
import {loadOriginalRukiaTrainingAirJ} from "./original-rukia-training-air-j.mjs";
import {loadOriginalRukiaSteelHitAudio} from "./original-stock-rukia-steel-hit.mjs";
import {loadOriginalStockRukiaShikaiHurt} from "./original-stock-rukia-shikai-hurt.mjs";
import {loadOriginalStockRukiaShikaiJ1} from "./original-stock-rukia-shikai-j1.mjs";
import {loadOriginalStockRukiaShikaiJump} from "./original-stock-rukia-shikai-jump.mjs";
import {loadOriginalStockRukiaShikaiWalk} from "./original-stock-rukia-shikai-walk.mjs";
import {loadOriginalStockWalkSounds} from "./original-stock-walk-sounds.mjs";
import {loadOriginalStockRukiaWankai} from "./original-stock-rukia-wankai.mjs";
import {loadOriginalStockRukiaShikaiDefinition} from "./original-stock-rukia-shikai-definition.mjs";
import {loadOriginalAirDashClip} from "./stock-ground-dash-fx.mjs";
import {loadOriginalStockRukiaDash} from "./original-stock-rukia-dash.mjs";
import {loadOriginalStockRukiaThrows} from "./original-stock-rukia-throws.mjs";
import {loadOriginalStockRukiaSuperBisha} from "./original-stock-rukia-super-bisha.mjs";
import {loadOriginalStockRukiaSuperBishaAudio} from "./original-stock-rukia-super-bisha-audio.mjs";
import {loadOriginalStockRukiaSuperEffects} from "./original-stock-rukia-super-effects.mjs";
import {loadOriginalStockRukiaAirBisha} from "./original-stock-rukia-air-bisha.mjs";
import {loadOriginalRukiaAirUFloorEffects} from "./original-stock-rukia-air-u-floor-effects.mjs";
import {loadOriginalStockHeavyFloorAudio} from "./original-stock-rukia-air-u-contact-audio.mjs";
import {loadOriginalStockBishaCutIn} from "./original-stock-bisha-cut-in.mjs";
import {loadOriginalStockRukiaGroundBisha} from "./original-stock-rukia-ground-bisha.mjs";
import {loadOriginalStockRukiaDownU} from "./original-stock-rukia-down-u.mjs";
import {loadOriginalStockRukiaUpU} from "./original-stock-rukia-up-u.mjs";
import {loadOriginalStockRukiaUpJ} from "./original-stock-rukia-up-j.mjs";
import {loadOriginalRukiaTrainingDownJ} from "./original-rukia-training-down-j.mjs";
import {loadOriginalRukiaTrainingSkill} from "./original-rukia-training-skill.mjs";
import {loadOriginalRukiaTrainingFinisher} from "./original-rukia-training-finisher.mjs";
// Each actor sheet is verified against original Rukia F2 / #499, not a portrait or interchangeable skin.
import {loadOriginalStockRukiaWalk,loadOriginalStockRukiaGuard,loadOriginalStockRukiaJ1,loadOriginalStockRukiaJ2,loadOriginalStockRukiaJump,loadOriginalStockRukiaHurt} from "./original-stock-rukia-walk.mjs";
import {loadOriginalStockRukiaHudPortrait} from "./original-stock-rukia-hud-portrait.mjs";
import {loadOriginalStockGroundJumpFx} from "./original-stock-ground-jump-fx.mjs";
const owners=new WeakSet();
export const isOriginalRukiaTrainingResource=(pack,id)=>owners.has(pack)&&(id===undefined||pack.id===id);
export async function loadOriginalRukiaTrainingResource({id,seat,signal}){
  if(!["rukia","rukia_shijie"].includes(id)||seat!==1||signal?.aborted)return null;
  const burstPack=await loadOriginalStockEnergyBurst({signal});
  const shikaiAttack=loadOriginalStockRukiaShikaiJ1({signal});
  const airU=id==="rukia"?loadOriginalRukiaTrainingAirU({signal}):null;
  const airJ=id==="rukia"?loadOriginalRukiaTrainingAirJ({signal}):null;
  const superVoice=loadOriginalStockRukiaSuperBishaAudio({signal});
  const [walk,guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superAudio,superEffects,heavyFloor,cutIn,jump,hurt,portrait,cue,jumpFx,heavyAudio,steelAudio]=await Promise.all([
    loadOriginalStockRukiaWalk(),loadOriginalStockRukiaGuard(),loadOriginalStockRukiaJ1(),loadOriginalStockRukiaJ2(),loadOriginalRukiaTrainingFinisher({signal,heavyGuardNeeded:id==="rukia"}),loadOriginalRukiaTrainingSkill({signal,guardNeeded:id==="rukia"}),loadOriginalRukiaTrainingDownJ({signal}),loadOriginalStockRukiaUpJ({signal}),loadOriginalStockRukiaUpU({signal}),loadOriginalStockRukiaDownU({signal}),loadOriginalStockRukiaDash({signal}),loadOriginalAirDashClip({signal}),loadOriginalStockRukiaThrows({signal}),loadOriginalStockRukiaWankai({signal,superAudio:superVoice}),loadOriginalStockRukiaShikaiDefinition({signal}),loadOriginalStockRukiaShikaiWalk({signal}),loadOriginalStockRukiaShikaiHurt({signal}),shikaiAttack,loadOriginalStockWalkSounds({signal}),loadOriginalStockRukiaGroundBisha({signal}),loadOriginalStockRukiaAirBisha({signal}),loadOriginalStockRukiaSuperBisha({signal}),superVoice,loadOriginalStockRukiaSuperEffects({signal}),loadOriginalRukiaAirUFloorEffects(),loadOriginalStockBishaCutIn({signal}),loadOriginalStockRukiaJump(),loadOriginalStockRukiaHurt(),
    loadOriginalStockRukiaHudPortrait(id),shikaiAttack.then(p=>p?.cue(952,154)),loadOriginalStockGroundJumpFx(),loadOriginalStockHeavyFloorAudio(),loadOriginalRukiaSteelHitAudio({signal}),
  ]);
  const [shikaiJump,ghostStepFx]=await Promise.all([loadOriginalStockRukiaShikaiJump({signal,groundFx:jumpFx}),loadOriginalStockGhostStepFx()]);
  const [gigaiAirJ,gigaiAirU]=await Promise.all([airJ,airU]);
  let closed=false;
  function dispose(){
    if(closed)return;closed=true;owners.delete(rukia);
    for(const x of [burstPack,gigaiAirJ,gigaiAirU,walk,guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiJump,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superEffects,heavyFloor,cutIn,jump,hurt,portrait,steelAudio,ghostStepFx])x?.dispose?.();
    for(const image of Object.values(jumpFx?.images??{}))image.close();
  }
  const rukia=Object.freeze({id,burstPack,gigaiAirJ,gigaiAirU,walk,guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiJump,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superAudio,superEffects,heavyFloor,cutIn,jump,hurt,portrait,cue,jumpFx,heavyAudio,steelAudio,ghostStepFx,dispose});
  if(signal?.aborted||!burstPack||id==="rukia"&&(!gigaiAirJ||!gigaiAirU)||![walk,guard,attack,secondJ,finisher,groundU,downJ,upJ,upU,downU,dash,airDash,throwsMedia,wankai,shikai,shikaiWalk,shikaiJump,shikaiHurt,shikaiJ1,stepSounds,bisha,airBisha,superArt,superAudio,superEffects,heavyFloor,cutIn,jump,hurt,portrait,cue,jumpFx,heavyAudio,steelAudio].every(Boolean)){dispose();return null;}
  owners.add(rukia);return Object.freeze({rukia});
}
