// Original #435 native defenseType0, signed own guard frames and shared rules.
import {isOriginalYinReactions} from "./original-stock-yin.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {YIN_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isYinDefenseEntry=e=>e?.id==="yin"&&isOriginalYinReactions(e.reactions)&&isOriginalStockLightSlashGuard(e.yinGuardFx);
export const yinDefense=createTrainingLightGuard({profile:YIN_GUARD_PROFILE,valid:isYinDefenseEntry,hurt:938});
export const isYinGuard=a=>a?.id==="yin"&&a.actorSymbol===435&&["yin-guard","yin-guard-break"].includes(a.active);
export const hasYinDefenseGrant=a=>isYinGuard(a)&&yinDefense.hasGrant(a);
export const clearYinDefense=a=>isYinGuard(a)?{guardProfile:null,yinDefenseGrant:null,yinDefenseBreak:null,yinDefenseResume:false,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{};
