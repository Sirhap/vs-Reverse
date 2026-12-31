// Original normal #612 guard: no new actor art; use the signed reactions
// and common defenseType0 (blade) effect, not the transformed #894.
import {isOriginalToushirouReactions} from "./original-stock-toushirou.mjs";
import {isOriginalStockLightSlashGuard} from "./original-stock-light-slash-guard.mjs";
import {TOUSHIROU_GUARD_PROFILE} from "./stock-guard.mjs";
import {createTrainingLightGuard} from "./stock-training-light-guard.mjs";
export const isToushirouDefenseEntry=e=>e?.id==="toushirou"&&isOriginalToushirouReactions(e.reactions)&&isOriginalStockLightSlashGuard(e.toushirouGuardFx);
export const toushirouDefense=createTrainingLightGuard({profile:TOUSHIROU_GUARD_PROFILE,valid:isToushirouDefenseEntry,hurt:873});
export const isToushirouGuard=a=>a?.id==="toushirou"&&a.actorSymbol===612&&["toushirou-guard","toushirou-guard-break"].includes(a.active);
export const hasToushirouDefenseGrant=a=>isToushirouGuard(a)&&toushirouDefense.hasGrant(a);
export const clearToushirouDefense=a=>isToushirouGuard(a)?{guardProfile:null,toushirouDefenseGrant:null,toushirouDefenseBreak:null,toushirouDefenseResume:false,defending:false,defenseActive:false,isDefensing:false,defenseHiting:false,defenseHold:0,defenseHit:null}:{};
