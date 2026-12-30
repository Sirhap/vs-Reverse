// Signed ordinary #437 guard and common native defenseType=0 rules.
import {isOriginalIkkakuReactions} from "./original-stock-ikkaku.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {IKKAKU_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isIkkakuDefenseEntry=e=>e?.id==="ikkaku"&&isOriginalIkkakuReactions(e.reactions)&&isOriginalStockLightSlashGuard(e.ikkakuGuardFx);
export const ikkakuGuard=createTrainingLightGuard({profile:IKKAKU_GUARD_PROFILE,valid:isIkkakuDefenseEntry,hurt:859});
export const isIkkakuGuard=a=>a?.id==="ikkaku"&&a.actorSymbol===437&&["ikkaku-guard","ikkaku-guard-break"].includes(a.active);
export const hasIkkakuGuardGrant=a=>isIkkakuGuard(a)&&ikkakuGuard.hasGrant(a);
export const clearIkkakuGuard=a=>isIkkakuGuard(a)?{guardProfile:null,ikkakuDefenseGrant:null,ikkakuDefenseBreak:null,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:null;
